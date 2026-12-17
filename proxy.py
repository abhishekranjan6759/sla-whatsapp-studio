"""SLA WhatsApp Studio: local server + AI proxy (standard library only).

    py proxy.py            -> opens http://127.0.0.1:8787

Serves the app and forwards AI requests to NVIDIA or OpenRouter, so the API keys stay in .env on this
computer and never reach the browser or GitHub. NVIDIA's API does not accept calls straight from a web page,
which is why it needs this proxy. Keys are never printed.

Keys come from .env next to this file. If NVIDIA is not set there, the NVIDIA settings of the SLA Local AI
(..\\SLA_Local_AI\\.env, SLA_NVIDIA_*) are read (read only, never changed).
"""
import json
import os
import re
import sys
import urllib.error
import urllib.request
import webbrowser
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer

HERE = os.path.dirname(os.path.abspath(__file__))
PORT = int(os.environ.get("SLA_STUDIO_PORT", "8787"))
STATIC = {"index.html", "styles.css", "app.js", "ai.js", "templates.js", "favicon.svg"}
# Only these pages may use the AI proxy (so no other website can use your keys). Add more in .env: STUDIO_ORIGINS=https://a,https://b
ALLOWED = {f"http://127.0.0.1:{PORT}", f"http://localhost:{PORT}"}


def read_env(path):
    out = {}
    try:
        with open(path, encoding="utf-8") as f:
            for line in f:
                line = line.strip()
                if line and not line.startswith("#") and "=" in line:
                    k, v = line.split("=", 1)
                    out[k.strip()] = v.strip().strip('"').strip("'")
    except OSError:
        pass
    return out


def settings():
    own = read_env(os.path.join(HERE, ".env"))
    sla = read_env(os.environ.get("SLA_LOCAL_AI_ENV", os.path.join(HERE, "..", "SLA_Local_AI", ".env")))
    nv_key = own.get("NVIDIA_API_KEY") or sla.get("SLA_NVIDIA_API_KEY", "")
    nv_main = own.get("NVIDIA_MODEL") or sla.get("SLA_NVIDIA_MODEL", "nvidia/nemotron-3-ultra-550b-a55b")
    nv_backup = own.get("NVIDIA_BACKUP_MODELS") or sla.get("SLA_NVIDIA_BACKUP_MODELS", "")
    return {
        "nv_url": (own.get("NVIDIA_BASE_URL") or sla.get("SLA_NVIDIA_BASE_URL") or "https://integrate.api.nvidia.com/v1").rstrip("/"),
        "nv_key": nv_key,
        "nv_models": [nv_main] + [m.strip() for m in nv_backup.split(",") if m.strip()],
        "nv_vision": [m.strip() for m in (own.get("NVIDIA_VISION_MODELS") or "nvidia/nemotron-3.5-super-vl-120b-a12b,moonshotai/kimi-k3.1-pro").split(",") if m.strip()],
        "or_key": own.get("OPENROUTER_API_KEY", ""),
        "or_model": own.get("OPENROUTER_MODEL", "openrouter/auto"),
    }


def post_json(url, key, body, extra_headers=None, timeout=120):
    headers = {"Content-Type": "application/json", "Authorization": "Bearer " + key}
    headers.update(extra_headers or {})
    req = urllib.request.Request(url, data=json.dumps(body).encode("utf-8"), method="POST", headers=headers)
    try:
        with urllib.request.urlopen(req, timeout=timeout) as r:
            return json.loads(r.read().decode("utf-8"))
    except urllib.error.HTTPError as e:
        raise RuntimeError(f"HTTP {e.code}: {e.read().decode('utf-8', 'replace')[:160]}")
    except Exception as e:  # timeout, DNS, ...
        raise RuntimeError(str(e)[:160])


def answer_text(data):
    text = ((data.get("choices") or [{}])[0].get("message") or {}).get("content") or ""
    return re.sub(r"<think>.*?</think>", "", text, flags=re.S).strip()


def ask(provider, model, messages):
    s = settings()
    if provider == "openrouter":
        if not s["or_key"]:
            raise RuntimeError("No OPENROUTER_API_KEY in .env (copy .env.example to .env and add it).")
        m = model or s["or_model"]
        data = post_json("https://openrouter.ai/api/v1/chat/completions", s["or_key"],
                         {"model": m, "messages": messages, "temperature": 0.7, "max_tokens": 2000},
                         {"X-Title": "SLA WhatsApp Studio"})
        return answer_text(data), "OpenRouter · " + (data.get("model") or m)
    if not s["nv_key"]:
        raise RuntimeError("No NVIDIA key found (.env NVIDIA_API_KEY, or SLA_Local_AI .env).")
    errors = []
    vision = any(isinstance(m.get("content"), list) and any(p.get("type") == "image_url" for p in m["content"]) for m in messages)
    order = ([model] if model else []) + [x for x in (s["nv_vision"] if vision else s["nv_models"]) if x != model]
    for m in order:
        body = {"model": m, "messages": messages, "temperature": 0.7, "top_p": 0.9, "max_tokens": 2000}
        if "nemotron" in m:
            body["chat_template_kwargs"] = {"enable_thinking": False}
        try:
            text = answer_text(post_json(s["nv_url"] + "/chat/completions", s["nv_key"], body, timeout=40 if m == model else 120))  # picked model: 40 s, then defaults
            if text:
                return text, "NVIDIA · " + m
            errors.append(m + ": empty answer")
        except RuntimeError as e:  # busy model -> try the next one
            errors.append(m + ": " + str(e)[:80])
    raise RuntimeError("All NVIDIA models failed. " + " | ".join(errors))


SKIP = ("embed", "guard", "safety", "clip", "detector", "retriever", "pii", "translate", "calibration", "decider", "decision", "reason2", "gemma-3")
VISION = re.compile(r"(-vl-|omni|kimi|vision)")


def model_list():
    s = settings()
    out = {"nvidia": [], "main": s["nv_models"][0], "vision": s["nv_vision"][0],
           "openrouter": [s["or_model"]] if s["or_key"] else []}
    if s["nv_key"]:
        req = urllib.request.Request(s["nv_url"] + "/models", headers={"Authorization": "Bearer " + s["nv_key"]})
        with urllib.request.urlopen(req, timeout=30) as r:
            ids = sorted(m["id"] for m in json.loads(r.read().decode("utf-8"))["data"])
        out["nvidia"] = [{"id": i, "vision": bool(VISION.search(i))} for i in ids if not any(w in i.lower() for w in SKIP)]
    return out


class Handler(SimpleHTTPRequestHandler):
    def __init__(self, *a, **kw):
        super().__init__(*a, directory=HERE, **kw)

    def log_message(self, fmt, *args):  # quiet, and never logs request bodies
        if args and "/api/" in str(args[0]):
            sys.stderr.write("%s\n" % (fmt % args))

    def _json(self, code, obj):
        raw = json.dumps(obj).encode("utf-8")
        self.send_response(code)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(raw)))
        if self._origin_ok() and self.headers.get("Origin"):
            self.send_header("Access-Control-Allow-Origin", self.headers["Origin"])
            self.send_header("Access-Control-Allow-Private-Network", "true")
        self.send_header("Access-Control-Allow-Headers", "Content-Type")
        self.end_headers()
        self.wfile.write(raw)

    def _origin_ok(self):
        origin = self.headers.get("Origin")
        extra = {o.strip().rstrip("/") for o in read_env(os.path.join(HERE, ".env")).get("STUDIO_ORIGINS", "").split(",") if o.strip()}
        return origin is None or origin in ALLOWED or origin in extra

    def do_OPTIONS(self):
        self._json(204, {})

    def do_GET(self):
        path = self.path.split("?")[0]
        if path == "/api/health":
            s = settings()
            return self._json(200, {"ok": True, "nvidia": bool(s["nv_key"]), "openrouter": bool(s["or_key"])})
        if path == "/api/models":
            if not self._origin_ok():
                return self._json(403, {"error": "Not allowed"})
            try:
                return self._json(200, model_list())
            except Exception as e:
                return self._json(502, {"error": str(e)[:200]})
        name = path.lstrip("/") or "index.html"
        if name not in STATIC:  # serve only the app files, never .env or anything else
            return self.send_error(404)
        self.path = "/" + name
        return super().do_GET()

    def do_POST(self):
        if self.path != "/api/chat":
            return self.send_error(404)
        if not self._origin_ok():
            return self._json(403, {"error": "This page is not allowed to use the local AI proxy. Add it to STUDIO_ORIGINS in .env."})
        try:
            body = json.loads(self.rfile.read(int(self.headers.get("Content-Length", "0") or 0)) or b"{}")
            text, model = ask(body.get("provider", "nvidia"), body.get("model", ""), body.get("messages") or [])
            self._json(200, {"text": text, "model": model})
        except Exception as e:
            self._json(500, {"error": str(e)})


if __name__ == "__main__":
    server = ThreadingHTTPServer(("127.0.0.1", PORT), Handler)
    url = f"http://127.0.0.1:{PORT}/"
    s = settings()
    print(f"SLA WhatsApp Studio running at {url}   (NVIDIA key: {'yes' if s['nv_key'] else 'no'}, OpenRouter key: {'yes' if s['or_key'] else 'no'})")
    print("Keep this window open while you use the app. Close it to stop.")
    if "--no-browser" not in sys.argv:
        webbrowser.open(url)
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        pass
