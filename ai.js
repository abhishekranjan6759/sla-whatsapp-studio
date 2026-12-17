/* AI writing helper: NVIDIA (free) or OpenRouter.
   - "proxy" providers go through proxy.py on this computer; the keys stay in .env and never reach the browser.
   - "openrouter-browser" calls OpenRouter straight from the page with a key you paste (saved only in this browser).
   Only the template text with {placeholders} is sent, never your Zoom link, passcode or recording links. */
(function () {
  'use strict';
  var KEY = 'sla_ai';
  var ONLINE_URL = 'https://sla-whatsapp-ai.superlearneracademy.workers.dev';  // Cloudflare Worker (worker/worker.js)
  var LOCAL = /^(localhost|127\.0\.0\.1)$/.test(location.hostname) && location.protocol.indexOf('http') === 0;
  var DEF = { provider: LOCAL ? 'nvidia' : 'online-nvidia', proxy: '', online: ONLINE_URL, pass: '', orKey: '', orModel: 'openrouter/auto', nvModel: '' };

  function config() {
    var c = {}; try { c = JSON.parse(localStorage.getItem(KEY) || '{}'); } catch (e) {}
    c = Object.assign({}, DEF, c);
    if (!c.proxy) c.proxy = LOCAL ? location.origin : 'http://127.0.0.1:8787';
    if (!c.online) c.online = ONLINE_URL;
    return c;
  }
  function save(c) { localStorage.setItem(KEY, JSON.stringify(c)); }

  var SYSTEM = [
    'You write WhatsApp messages for Super Learner Academy: a 3-day LIVE Zoom workshop on memory techniques, focus and speed reading, run by coach Abhishek Ranjan.',
    'Rules:',
    '- Keep every {placeholder} in curly braces exactly as written. Never fill them in or invent links, dates, times or prices.',
    '- Keep WhatsApp formatting: *bold*, _italic_, ~strike~, emojis, line breaks. Keep every URL unchanged.',
    '- Warm, simple, friendly words that students and parents in India understand.',
    '- No fake urgency, no marks/rank/job promises, no "10x", no invented numbers or testimonials, no school subject names.',
    '- Reply with the finished message only: no notes, no quotes around it, no explanation.'
  ].join('\n');

  var ACTIONS = {
    rewrite: 'Rewrite this message with fresh wording. Same meaning, same parts, similar length.',
    shorter: 'Make this message shorter and punchier (under 600 characters). Keep the key details and placeholders.',
    friendly: 'Make this message warmer and more encouraging, same length.',
    grammar: 'Fix grammar, spelling and flow only. Change as little as possible.',
    hindi: 'Translate this message into simple Hindi (Devanagari). Keep technique names (Peg system, Linking system, LTL method, speed reading, Zoom) in English.',
    hinglish: 'Translate this message into Hinglish (Hindi in Roman letters, as people type on WhatsApp). Keep technique names in English.',
    english: 'Translate this message into simple English.',
    bilingual: 'Make it bilingual: the Hindi (Devanagari) version first, then *English* and the English version. Placeholders only once, at the end.'
  };

  function prompt(kind, text, extra) {
    if (kind === 'new') {
      return 'Write a new WhatsApp message for this purpose:\n' + text +
        '\n\nYou may use these placeholders where they fit: {batch} {day} {date} {date_long} {time} {end} {open} {schedule} {zoom_block} {topics} {checklist} {assignment} {recording} {name} {coach} {site} {price} {old_price} {trustpilot} {cert_link}.' +
        (extra ? '\nAlso: ' + extra : '');
    }
    var job = kind === 'custom' ? (extra || 'Improve this message.') : ACTIONS[kind] + (extra ? '\nAlso: ' + extra : '');
    return job + '\n\nMESSAGE:\n' + text;
  }

  function clean(t) { return String(t || '').replace(/<think>[\s\S]*?<\/think>/g, '').replace(/^```[a-z]*\n?|```$/g, '').trim(); }

  function chat(userPrompt) {
    return send([{ role: 'system', content: SYSTEM }, { role: 'user', content: userPrompt }]);
  }

  // free chat ("Ask anything"): history = [{role:'user'|'assistant', content}]
  var CHAT_SYSTEM = 'You are a helpful, friendly assistant. Answer any question clearly and correctly. Use short paragraphs, ' +
    'bullet points and **bold** where it helps. Reply in the language the user writes in (English, Hindi or Hinglish). If you are not sure, say so. ' +
    'You cannot attach or send files and must never pretend to (no fake download links). When the user asks for a file (CSV/Excel, text, HTML, code, etc.), ' +
    'write the line "Filename: name.ext" and then the COMPLETE file content in ONE fenced code block with the right language (```csv, ```html, ```python …). ' +
    'Always close the code block with ```. The app shows a Download button on that block. For Excel/spreadsheet requests use CSV and wrap EVERY field in double quotes. For tables in normal answers use markdown tables.';
  // history items: { role, content, images?: [dataUrl] }. Only the latest message with images sends them again.
  function ask(history, choice) {
    var lastImg = -1;
    history.forEach(function (m, i) { if (m.images && m.images.length) lastImg = i; });
    var keep = [], n = 0;
    for (var i = history.length - 1; i >= 0; i--) {   // newest first, up to ~10k characters of text
      var m = history[i];
      n += m.content.length;
      if (n > 10000 && keep.length) break;
      var content = m.content.slice(-10000);
      if (i === lastImg) {
        content = [{ type: 'text', text: content || 'Please look at this image.' }].concat(m.images.map(function (u) { return { type: 'image_url', image_url: { url: u } }; }));
      } else if (m.images && m.images.length) content = (content ? content + '\n' : '') + '[image shared earlier]';
      keep.unshift({ role: m.role, content: content });
    }
    return send([{ role: 'system', content: CHAT_SYSTEM }].concat(keep), choice);
  }

  // choice: '' / 'auto' = AI settings; 'nvidia:<model>' or 'openrouter:<model>' = this model for this chat
  function send(messages, choice) {
    var c = config(), pick = /^(nvidia|openrouter):(.+)$/.exec(choice || '');
    if (c.provider === 'openrouter-browser') {
      if (!c.orKey) return Promise.reject(new Error('Paste your OpenRouter key in AI settings first.'));
      return fetch('https://openrouter.ai/api/v1/chat/completions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + c.orKey, 'X-Title': 'SLA WhatsApp Studio' },
        body: JSON.stringify({ model: (pick && pick[1] === 'openrouter' ? pick[2] : c.orModel) || 'openrouter/auto', messages: messages, temperature: 0.7, max_tokens: 2000 })
      }).then(function (r) {
        return r.json().then(function (d) {
          if (!r.ok) throw new Error('OpenRouter: ' + ((d.error && d.error.message) || r.status));
          var t = clean(d.choices && d.choices[0] && d.choices[0].message && d.choices[0].message.content);
          if (!t) throw new Error('OpenRouter sent an empty answer. Try again or pick another model.');
          return { text: t, model: 'OpenRouter · ' + (d.model || c.orModel) };
        });
      });
    }
    var online = c.provider.indexOf('online-') === 0;
    var provider = /openrouter$/.test(c.provider) ? 'openrouter' : 'nvidia';
    var model = provider === 'openrouter' ? c.orModel : c.nvModel;
    if (pick) { provider = pick[1]; model = pick[2]; }
    if (online && !c.pass) return Promise.reject(new Error('Enter the app password in ⚙️ AI first.'));
    var headers = { 'Content-Type': 'application/json' };
    if (online) headers['X-Studio-Key'] = c.pass;
    return fetch((online ? c.online : c.proxy).replace(/\/$/, '') + '/api/chat', {
      method: 'POST', headers: headers,
      body: JSON.stringify({ provider: provider, model: model || '', messages: messages })
    }).catch(function () {
      throw new Error(online ? 'Could not reach the online AI. Check your internet, or the address in ⚙️ AI.'
        : 'Local AI proxy is not running. Double-click start.bat (or run: py proxy.py), then try again.');
    }).then(function (r) {
      return r.json().then(function (d) {
        if (!r.ok || d.error) throw new Error(d.error || ('HTTP ' + r.status));
        var t = clean(d.text);
        if (!t) throw new Error('Empty answer. Try again.');
        return { text: t, model: d.model };
      });
    });
  }

  function health() {
    var c = config();
    return fetch((c.provider.indexOf('online-') === 0 ? c.online : c.proxy).replace(/\/$/, '') + '/api/health').then(function (r) { return r.json(); }).catch(function () { return null; });
  }

  function models() {
    var c = config(), online = c.provider.indexOf('online-') === 0;
    if (c.provider === 'openrouter-browser') return Promise.resolve({ nvidia: [], openrouter: [c.orModel || 'openrouter/auto'] });
    var h = {}; if (online) h['X-Studio-Key'] = c.pass;
    return fetch((online ? c.online : c.proxy).replace(/\/$/, '') + '/api/models', { headers: h })
      .then(function (r) { return r.json(); }).then(function (d) { if (d.error) throw new Error(d.error); return d; });
  }

  function describe() {
    var c = config();
    var name = { 'online-nvidia': 'NVIDIA (free, online)', 'online-openrouter': 'OpenRouter (online)', nvidia: 'NVIDIA (free, via local proxy)', openrouter: 'OpenRouter (via local proxy)', 'openrouter-browser': 'OpenRouter (key in this browser)' }[c.provider];
    return 'Using ' + name + '. Only the template text is sent, never your Zoom or recording details.';
  }

  window.SLA_AI = { config: config, save: save, chat: chat, ask: ask, models: models, prompt: prompt, health: health, describe: describe };
})();
