# SLA WhatsApp Studio

All Super Learner Academy WhatsApp messages in one page, sorted by group:
greetings, before Day 1, Day 1, Day 2, Day 3 (morning, hourly, after class), hourly updates for all days,
recordings, gap day, certificate and reviews, payment, enquiry replies and your own templates.

Type the batch, dates, class time and Zoom link once. Every message fills itself in.
Then press **Copy** and paste it in WhatsApp (or **Open in WhatsApp**: you still choose the chat and press send yourself).

Plain HTML, CSS and JavaScript. No build step, no login.

## Start

- **Online (works anywhere, with AI):** https://abhishekranjan6759.github.io/sla-whatsapp-studio/
  First time: ⚙️ AI → enter the app password (it is in `.env` on the main PC as STUDIO_PASSWORD).

- **With AI (NVIDIA / OpenRouter):** double-click `start.bat` (runs `py proxy.py`). It opens http://127.0.0.1:8787
- **Without AI:** open `index.html` in the browser.

## How to use

1. **Class & Zoom:** batch name, Day 1/2/3 dates, class time, Zoom link (or *Paste full Zoom invite* to fill link, meeting ID and passcode).
2. Pick a group on the left. Hourly messages show when to send them (e.g. *Send 3:00 PM · Sun 20 Dec*); the next one is highlighted.
3. **Copy** → paste in WhatsApp. Tick **Sent** to keep track.
4. **Edit** changes any template (your copy is saved; *Back to original* undoes it). **＋ New template** adds your own in any group.
5. **✨ AI** rewrites, shortens, or translates a template to Hindi / Hinglish / English, or writes a new one.
6. **Backup / Load** saves your edited and new templates to a file (Zoom details are left out).

Yellow `[...]` in a message means a detail is still empty (e.g. `[Zoom link]`).
Messages over 1024 characters are flagged: WhatsApp cuts image captions there.

## Privacy

- Zoom links, meeting IDs, passcodes and recording links are typed in the app and saved **only in this browser** (localStorage). They are never in this repo and never sent to the AI.
- API keys live in `.env` on this computer (ignored by git). `proxy.py` keeps them there, serves only the app files, and only answers this app's own page.
- *Open in WhatsApp* uses the normal wa.me share link. Nothing is sent automatically.

## AI setup

- **NVIDIA (free):** if `..\SLA_Local_AI\.env` has `SLA_NVIDIA_API_KEY`, it just works. Or copy `.env.example` to `.env` and set `NVIDIA_API_KEY`.
- **OpenRouter:** set `OPENROUTER_API_KEY` in `.env`, or choose *OpenRouter · key saved in this browser* in ⚙️ AI and paste a key.

## Online AI (Cloudflare Worker)

`worker/worker.js` runs at https://sla-whatsapp-ai.superlearneracademy.workers.dev and holds the keys as Cloudflare secrets.
It answers only the GitHub Pages page and localhost, and every call needs the app password.

```
cd worker
npx wrangler deploy                                  # after changing worker.js
npx wrangler secret put NVIDIA_API_KEY               # change the NVIDIA key
npx wrangler secret put OPENROUTER_API_KEY           # optional: enable OpenRouter online
npx wrangler secret put STUDIO_PASSWORD              # change the app password
```

## Files

| File | What |
|---|---|
| `index.html`, `styles.css` | the page |
| `templates.js` | all built-in messages and groups (edit here to change the defaults for everyone) |
| `app.js` | fills placeholders, groups, copy, edit, backup |
| `ai.js` | AI actions and calls |
| `proxy.py`, `start.bat` | local server + AI proxy (keys from `.env`) |

### Placeholders

`{batch} {day} {date} {date_long} {time} {end} {open} {schedule} {d1} {d2} {d3} {zoom_block} {zoom} {topics} {topics_inline} {checklist} {assignment} {recording} {name} {coach} {site} {price} {old_price} {trustpilot} {cert_link} {wa} {yt1} {yt2} {yt3}`
Day topics, checklists and assignments are edited once in *Day topics, checklist & assignments*.
