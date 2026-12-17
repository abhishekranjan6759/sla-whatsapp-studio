/* SLA WhatsApp Studio: online AI proxy (Cloudflare Worker).
   The public page (GitHub Pages) calls this; the NVIDIA / OpenRouter keys are Worker secrets and never reach the browser.
   Protection: only ALLOWED_ORIGINS may call it, and every call needs the app password (secret STUDIO_PASSWORD).

   Secrets (wrangler secret put NAME):  NVIDIA_API_KEY, OPENROUTER_API_KEY (optional), STUDIO_PASSWORD
   Vars (wrangler.toml):                ALLOWED_ORIGINS, NVIDIA_MODEL, NVIDIA_BACKUP_MODELS, OPENROUTER_MODEL */

const MAX_CHARS = 14000;
const MAX_IMAGE = 1500000;   // data URL characters (~1.1 MB image)

export default {
  async fetch(req, env) {
    const origin = req.headers.get('Origin') || '';
    const allowed = (env.ALLOWED_ORIGINS || '').split(',').map((s) => s.trim().replace(/\/$/, '')).filter(Boolean);
    const originOk = allowed.includes(origin);
    const cors = originOk
      ? { 'Access-Control-Allow-Origin': origin, 'Access-Control-Allow-Headers': 'Content-Type, X-Studio-Key',
          'Access-Control-Allow-Methods': 'GET, POST, OPTIONS', 'Access-Control-Max-Age': '86400', Vary: 'Origin' }
      : { Vary: 'Origin' };
    const json = (status, obj) => new Response(JSON.stringify(obj), { status, headers: { ...cors, 'Content-Type': 'application/json; charset=utf-8' } });

    if (req.method === 'OPTIONS') return new Response(null, { status: originOk ? 204 : 403, headers: cors });
    const path = new URL(req.url).pathname;
    if (path === '/api/health') return json(200, { ok: true, nvidia: !!env.NVIDIA_API_KEY, openrouter: !!env.OPENROUTER_API_KEY });
    if (path !== '/api/chat' && path !== '/api/models') return json(404, { error: 'Not found' });
    if (!originOk) return json(403, { error: 'This page is not allowed to use the AI.' });
    if (!env.STUDIO_PASSWORD || req.headers.get('X-Studio-Key') !== env.STUDIO_PASSWORD) {
      return json(401, { error: 'Wrong or missing app password. Open ⚙️ AI and enter it.' });
    }
    if (path === '/api/models') {
      try { return json(200, await modelList(env)); } catch (e) { return json(502, { error: String(e.message || e) }); }
    }
    if (req.method !== 'POST') return json(405, { error: 'POST only' });

    let body;
    try { body = await req.json(); } catch (e) { return json(400, { error: 'Bad request' }); }
    const messages = (Array.isArray(body.messages) ? body.messages : [])
      .filter((m) => m && ['system', 'user', 'assistant'].includes(m.role) && (typeof m.content === 'string' || Array.isArray(m.content)));
    if (!messages.length) return json(400, { error: 'No message' });
    let chars = 0, images = 0;
    for (const m of messages) {
      if (typeof m.content === 'string') { chars += m.content.length; continue; }
      m.content = m.content.filter((p) => p && (p.type === 'text' || p.type === 'image_url'));
      for (const p of m.content) {
        if (p.type === 'text') chars += String(p.text || '').length;
        else {
          const u = p.image_url && p.image_url.url;
          if (typeof u !== 'string' || !/^data:image\/(jpeg|png|webp);base64,/.test(u) || u.length > MAX_IMAGE) return json(413, { error: 'Image too big or not supported.' });
          images++;
        }
      }
    }
    if (chars > MAX_CHARS) return json(413, { error: 'Text too long. Shorten it.' });
    if (images > 4) return json(413, { error: 'Up to 4 images at a time.' });
    body.vision = images > 0;

    try {
      const r = body.provider === 'openrouter' ? await openrouter(env, body.model, messages) : await nvidia(env, body.model, messages, body.vision);
      return json(200, r);
    } catch (e) {
      return json(502, { error: String(e.message || e).slice(0, 300) });
    }
  }
};

function clean(t) { return String(t || '').replace(/<think>[\s\S]*?<\/think>/g, '').trim(); }

async function post(url, key, payload, extra, ms) {
  const r = await fetch(url, {
    method: 'POST', signal: AbortSignal.timeout(ms || 90000),
    headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + key, ...(extra || {}) },
    body: JSON.stringify(payload)
  });
  const txt = await r.text();
  if (!r.ok) throw new Error('HTTP ' + r.status + ': ' + txt.slice(0, 140));
  const d = JSON.parse(txt);
  return { text: clean(d.choices && d.choices[0] && d.choices[0].message && d.choices[0].message.content), model: d.model };
}

async function nvidia(env, model, messages, vision) {
  if (!env.NVIDIA_API_KEY) throw new Error('NVIDIA key is not set on the server.');
  const list = (vision
    ? [model, env.NVIDIA_VISION_MODEL || 'nvidia/nemotron-3.5-super-vl-120b-a12b'].concat((env.NVIDIA_VISION_BACKUP_MODELS || '').split(','))
    : [model, env.NVIDIA_MODEL || 'nvidia/nemotron-3-ultra-550b-a55b'].concat((env.NVIDIA_BACKUP_MODELS || '').split(',')))
    .map((s) => (s || '').trim())
    .filter((m, i, a) => m && a.indexOf(m) === i);
  const errors = [];
  for (const m of list) {
    const payload = { model: m, messages, temperature: 0.7, top_p: 0.9, max_tokens: 2000 };
    if (m.includes('nemotron')) payload.chat_template_kwargs = { enable_thinking: false };
    try {
      const r = await post('https://integrate.api.nvidia.com/v1/chat/completions', env.NVIDIA_API_KEY, payload, null, m === model ? 40000 : 90000);  // a picked model gets 40 s, then the defaults
      if (r.text) return { text: r.text, model: 'NVIDIA · ' + m };
      errors.push(m + ': empty answer');
    } catch (e) { errors.push(m + ': ' + (e.name === 'TimeoutError' ? 'busy (timed out)' : String(e.message).slice(0, 80))); }
  }
  throw new Error('All NVIDIA models failed. ' + errors.join(' | '));
}

async function openrouter(env, model, messages) {
  if (!env.OPENROUTER_API_KEY) throw new Error('OpenRouter key is not set on the server. Use NVIDIA, or add the key.');
  const m = model || env.OPENROUTER_MODEL || 'openrouter/auto';
  const r = await post('https://openrouter.ai/api/v1/chat/completions', env.OPENROUTER_API_KEY,
    { model: m, messages, temperature: 0.7, max_tokens: 2000 }, { 'X-Title': 'SLA WhatsApp Studio' });
  if (!r.text) throw new Error('OpenRouter sent an empty answer.');
  return { text: r.text, model: 'OpenRouter · ' + (r.model || m) };
}

const SKIP = ['embed', 'guard', 'safety', 'clip', 'detector', 'retriever', 'pii', 'translate', 'calibration', 'decider', 'decision', 'reason2', 'gemma-3'];
const VISION = /(-vl-|omni|kimi|vision)/;
async function modelList(env) {
  const r = await fetch('https://integrate.api.nvidia.com/v1/models', { headers: { Authorization: 'Bearer ' + env.NVIDIA_API_KEY } });
  if (!r.ok) throw new Error('NVIDIA model list: HTTP ' + r.status);
  const ids = (await r.json()).data.map((m) => m.id).filter((id) => !SKIP.some((w) => id.toLowerCase().includes(w))).sort();
  return {
    nvidia: ids.map((id) => ({ id, vision: VISION.test(id) })),
    main: env.NVIDIA_MODEL || 'nvidia/nemotron-3-ultra-550b-a55b',
    vision: env.NVIDIA_VISION_MODEL || 'nvidia/nemotron-3.5-super-vl-120b-a12b',
    openrouter: env.OPENROUTER_API_KEY ? [env.OPENROUTER_MODEL || 'openrouter/auto'] : []
  };
}
