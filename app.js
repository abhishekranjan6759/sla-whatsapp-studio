/* SLA WhatsApp Studio: fill templates with today's class details, copy, paste into WhatsApp. */
(function () {
  'use strict';

  var $ = function (s, el) { return (el || document).querySelector(s); };
  var $$ = function (s, el) { return Array.prototype.slice.call((el || document).querySelectorAll(s)); };
  var NUM = ['1️⃣', '2️⃣', '3️⃣', '4️⃣', '5️⃣', '6️⃣', '7️⃣', '8️⃣', '9️⃣', '🔟'];

  /* ---------- settings fields (Class details) ---------- */
  var SECTIONS = [
    { id: 'class', title: 'Class & Zoom', open: true, fields: [
      ['batch', 'Batch name', 'text', 'Batch 3'],
      ['d1', 'Day 1 date', 'date', '2026-12-20'],
      ['d2', 'Day 2 date', 'date', '2026-12-21'],
      ['d3', 'Day 3 date', 'date', '2026-12-23'],
      ['start', 'Class starts', 'time', '19:00'],
      ['duration', 'Class length (min)', 'number', '60'],
      ['openBefore', 'Zoom opens (min before)', 'number', '15'],
      ['zoom', 'Zoom link', 'url', '', 'wide private'],
      ['meeting_id', 'Meeting ID', 'text', '', 'private'],
      ['passcode', 'Passcode', 'text', '', 'private']
    ] },
    { id: 'rec', title: 'Recordings & YouTube', fields: [
      ['rec1', 'Day 1 recording link', 'url', '', 'wide private'], ['rec1_pass', 'Day 1 recording passcode', 'text', '', 'private'],
      ['rec2', 'Day 2 recording link', 'url', '', 'wide private'], ['rec2_pass', 'Day 2 recording passcode', 'text', '', 'private'],
      ['rec3', 'Day 3 recording link', 'url', '', 'wide private'], ['rec3_pass', 'Day 3 recording passcode', 'text', '', 'private'],
      ['yt1', 'YouTube Day 1', 'url', 'https://youtu.be/zcdBLYjMCqI'],
      ['yt2', 'YouTube Day 2', 'url', 'https://youtu.be/6Z4AtDywnd8'],
      ['yt3', 'YouTube Day 3', 'url', 'https://youtu.be/aF_CMls76Lg'],
      ['yt_channel', 'YouTube channel', 'url', 'https://www.youtube.com/@superlearneracademy']
    ] },
    { id: 'topics', title: 'Day topics, checklist & assignments', fields: [
      ['s1', 'Day 1 in one line', 'text', 'memory basics + the *20 Peg system*', 'wide'],
      ['s2', 'Day 2 in one line', 'text', '*Linking system*, *LTL method* + basics of *speed reading*', 'wide'],
      ['s3', 'Day 3 in one line', 'text', 'speed reading + smart revision, and your 🎓 *Certificate of Participation*', 'wide'],
      ['topics1', 'Day 1 topics (one per line)', 'area', 'Memory basics: how memory really works\nThe *20 Peg (Hook) system*: recall a list in any order'],
      ['topics2', 'Day 2 topics (one per line)', 'area', 'The *Linking system*: remember a list in order\nThe *LTL method* (Live the Lesson)\nBasics of *speed reading*'],
      ['topics3', 'Day 3 topics (one per line)', 'area', 'Quick review games: *Linking + Peg systems*\n*Speed reading*: find your own reading speed (WPM)\nThe correct way to *revise*\n🎓 Your *Certificate of Participation*'],
      ['check1', 'Day 1 checklist (one per line)', 'area', 'Keep a *pen and notebook* ready\nKeep a *glass of warm water* with you\nJoin on a *laptop* if you can\n*Class 4 or below?* Join with your parent 👨‍👩‍👧\nDo the small *assignment* after class (mandatory)'],
      ['check2', 'Day 2 checklist (one per line)', 'area', 'Complete your *Day 1 assignment (mandatory)*\nKeep a *pen and notebook* ready\nKeep a *glass of warm water* with you\nJoin on a *laptop* if you can\n*Class 4 or below?* Join with your parent 👨‍👩‍👧'],
      ['check3', 'Day 3 checklist (one per line)', 'area', 'Complete your *Day 1 + Day 2 assignments (mandatory)*\nKeep *a book* ready for speed-reading practice 📖\nKeep a *pen and notebook* ready\nKeep a *glass of warm water* with you\nJoin on a *laptop* if you can\n*Class 4 or below?* Join with your parent 👨‍👩‍👧'],
      ['assign1', 'Day 1 assignment', 'area', 'Write your *20 pegs* in your notebook and recall them in order, forward and backward. Be ready to share it on Day 2.'],
      ['assign2', 'Day 2 assignment', 'area', 'Remember *20 objects* using the *Linking method*, then recall them in order (forward and backward). Keep it in your notebook and be ready to share it on Day 3.']
    ] },
    { id: 'links', title: 'Links, price & names', fields: [
      ['coach', 'Coach name', 'text', 'Abhishek Ranjan'],
      ['name', 'Person\'s first name (1-to-1)', 'text', ''],
      ['price', 'Workshop price', 'text', '₹51'],
      ['old_price', 'Regular price (struck)', 'text', '₹199'],
      ['site', 'Website', 'url', 'https://www.superlearneracademy.in'],
      ['wa', 'WhatsApp link', 'url', 'https://wa.me/918986058408'],
      ['cert_link', 'Certificate page', 'url', 'https://www.superlearneracademy.in/get-certificate.html'],
      ['trustpilot', 'Trustpilot review link', 'url', 'https://www.trustpilot.com/evaluate/superlearneracademy.in']
    ] },
    { id: 'offer', title: 'Paid course offer (Day 3)', fields: [
      ['course', 'Course name', 'text', ''], ['course_price', 'Course fee', 'text', ''],
      ['course_start', 'Course starts', 'text', ''], ['deadline', 'Real deadline', 'text', ''],
      ['pay_link', 'Payment link', 'url', '', 'wide'], ['upi', 'UPI ID', 'text', '']
    ] }
  ];
  var FIELD = {};
  SECTIONS.forEach(function (s) { s.fields.forEach(function (f) { FIELD[f[0]] = { label: f[1], type: f[2], def: f[3], cls: f[4] || '' }; }); });
  var PRIVATE_KEYS = Object.keys(FIELD).filter(function (k) { return FIELD[k].cls.indexOf('private') >= 0; });

  /* ---------- storage ---------- */
  var store = {
    get: function (k, d) { try { var v = localStorage.getItem('sla_' + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
    set: function (k, v) { localStorage.setItem('sla_' + k, JSON.stringify(v)); }
  };
  var S = store.get('settings', {});
  Object.keys(FIELD).forEach(function (k) { if (S[k] == null) S[k] = FIELD[k].def; });
  var overrides = store.get('overrides', {});
  var custom = store.get('custom', []);
  var sent = store.get('sent', {});
  var state = { group: store.get('group', 'day1'), day: store.get('day', 0), query: '' };

  /* ---------- dates & times ---------- */
  function parseDate(s) { var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s || ''); return m ? new Date(+m[1], +m[2] - 1, +m[3]) : null; }
  function addDays(d, n) { var x = new Date(d); x.setDate(x.getDate() + n); return x; }
  var WD = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  var WDL = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  var MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  var MONL = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  function dShort(d) { return d ? WD[d.getDay()] + ' ' + d.getDate() + ' ' + MON[d.getMonth()] : ''; }
  function dLong(d) { return d ? WDL[d.getDay()] + ' ' + d.getDate() + ' ' + MONL[d.getMonth()] : ''; }
  function startMin() { var m = /^(\d{1,2}):(\d{2})/.exec(S.start || '19:00'); return m ? +m[1] * 60 + +m[2] : 1140; }
  function fmtTime(min) {
    min = ((min % 1440) + 1440) % 1440;
    var h = Math.floor(min / 60), m = min % 60, ap = h >= 12 ? 'PM' : 'AM', h12 = h % 12 || 12;
    return h12 + ':' + (m < 10 ? '0' : '') + m + ' ' + ap;
  }
  function dayDate(n) { return parseDate(S['d' + n]); }
  function schedule() {
    var a = [1, 2, 3].map(dayDate);
    if (a.some(function (x) { return !x; })) return '';
    var same = a[0].getMonth() === a[2].getMonth();
    var p = a.map(function (d, i) { return WD[d.getDay()] + ' ' + d.getDate() + (same && i < 2 ? '' : ' ' + MON[d.getMonth()]); });
    return p[0] + ', ' + p[1] + ' & ' + p[2];
  }
  function guessToday() {
    var t = new Date(); t.setHours(0, 0, 0, 0);
    for (var n = 1; n <= 3; n++) { var d = dayDate(n); if (d && d.getTime() === t.getTime()) return n; }
    return 0;
  }

  /* ---------- placeholders ---------- */
  function lines(s) { return String(s || '').split('\n').map(function (x) { return x.trim(); }).filter(Boolean); }
  function numbered(s) { return lines(s).map(function (x, i) { return NUM[i] + ' ' + x; }).join('\n'); }
  var MISSING_LABEL = { zoom: 'Zoom link', zoom_block: 'Zoom link', name: 'First name', course: 'Course name', course_price: 'Course fee', course_start: 'Start date',
    deadline: 'Deadline', pay_link: 'Payment link', upi: 'UPI ID', recording_req: 'Recording link', yt1: 'YouTube Day 1', yt2: 'YouTube Day 2', yt3: 'YouTube Day 3' };
  var OPTIONAL = { recording: 1, meeting_id: 1, passcode: 1 };

  function values(t) {
    var day = t.day === 0 ? (state.day || 1) : t.day;
    var date = null;
    if (t.dayOffset != null) date = addDays(dayDate(t.dayOffsetFrom || 1) || new Date(), t.dayOffset);
    else if (day) date = dayDate(day);
    var st = startMin(), dur = +S.duration || 60, ob = +S.openBefore || 15;
    var v = {};
    Object.keys(FIELD).forEach(function (k) { v[k] = S[k]; });
    v.day = day ? 'Day ' + day : '';
    v.date = dShort(date); v.date_long = dLong(date);
    [1, 2, 3].forEach(function (n) {
      var d = dayDate(n);
      v['d' + n] = dShort(d); v['d' + n + '_long'] = dLong(d); v['d' + n + '_weekday'] = d ? WDL[d.getDay()] : '';
      v['topics' + n + '_inline'] = S['s' + n];
    });
    v.schedule = schedule();
    v.time = fmtTime(st); v.end = fmtTime(st + dur); v.open = fmtTime(st - ob);
    v.topics = numbered(S['topics' + (day || 1)]);
    v.topics_inline = S['s' + (day || 1)];
    v.topics_all = [1, 2, 3].map(function (n) { return NUM[n - 1] + ' *Day ' + n + ':* ' + S['s' + n]; }).join('\n');
    v.checklist = numbered(S['check' + (day || 1)]);
    v.assignment = S['assign' + (day || 1)] || '';
    if (day && day < 3) { v.next_date_long = dLong(dayDate(day + 1)); v.next_topics = numbered(S['topics' + (day + 1)]); }
    var zl = [];
    if (S.zoom) {
      zl.push('Join Zoom Meeting', S.zoom);
      var id = S.meeting_id || ((/\/j\/(\d{9,12})/.exec(S.zoom) || [])[1] || '').replace(/^(\d{3})(\d{3,4})(\d{4})$/, '$1 $2 $3');
      if (id) zl.push('Meeting ID: ' + id);
      if (S.passcode) zl.push('Passcode: ' + S.passcode);
    }
    v.zoom_block = zl.join('\n');
    var rl = S['rec' + (day || 1)], rp = S['rec' + (day || 1) + '_pass'];
    var rec = rl ? '🎥 *Missed something? Watch the ' + (v.day || 'class') + ' recording*\n' + rl + (rp ? '\n🔑 Passcode: ' + rp : '') : '';
    v.recording = rec; v.recording_req = rec;
    return v;
  }

  // returns { text, missing[] }  (missing values become [Label] in the text)
  function fill(t, raw) {
    var v = values(t), missing = [];
    var out = String(raw).replace(/\{([a-z0-9_]+)\}/g, function (m, k) {
      if (!(k in v)) return m;
      var val = v[k];
      if (val == null || val === '') {
        if (OPTIONAL[k]) return '';
        var label = MISSING_LABEL[k] || (FIELD[k] ? FIELD[k].label : k);
        if (missing.indexOf(label) < 0) missing.push(label);
        return '[' + label + ']';
      }
      return val;
    });
    out = out.replace(/[ \t]+\n/g, '\n').replace(/\n{3,}/g, '\n\n').trim();
    return { text: out, missing: missing };
  }

  /* ---------- templates ---------- */
  function allTemplates() {
    var base = window.SLA_TEMPLATES.map(function (t) {
      var o = Object.assign({}, t); o.builtin = true;
      if (overrides[t.id] != null) { o.text = overrides[t.id]; o.edited = true; }
      return o;
    });
    return base.concat(custom.map(function (c) { return Object.assign({ custom: true }, c); }));
  }
  function findT(id) { return allTemplates().filter(function (t) { return t.id === id; })[0]; }
  function sendAt(t) {
    if (t.at == null) return null;
    var date = t.dayOffset != null ? addDays(dayDate(t.dayOffsetFrom || 1) || new Date(), t.dayOffset) : dayDate(t.day === 0 ? (state.day || 1) : t.day);
    var min = typeof t.at === 'string' ? (function (m) { return +m[1] * 60 + +m[2]; })(/^(\d{1,2}):(\d{2})/.exec(t.at)) : startMin() + t.at;
    var when = date ? new Date(date.getFullYear(), date.getMonth(), date.getDate(), 0, min) : null;
    return { min: min, date: date, when: when, label: fmtTime(min) + (date ? ' · ' + dShort(date) : '') };
  }
  function visible() {
    var q = state.query.toLowerCase();
    return allTemplates().filter(function (t) {
      if (q) return (t.title + ' ' + t.text + ' ' + t.group).toLowerCase().indexOf(q) >= 0;
      if (state.group === 'hourly') return t.hourly;
      return t.group === state.group;
    });
  }

  /* ---------- WhatsApp-style preview ---------- */
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function waHtml(s) {
    var h = esc(s);
    h = h.replace(/(^|[\s(])\*([^*\n]+)\*(?=[\s).,!?:]|$)/g, '$1<b>$2</b>')
         .replace(/(^|[\s(])_([^_\n]+)_(?=[\s).,!?:]|$)/g, '$1<i>$2</i>')
         .replace(/(^|[\s(])~([^~\n]+)~(?=[\s).,!?:]|$)/g, '$1<s>$2</s>')
         .replace(/(https?:\/\/[^\s<]+)/g, '<a href="$1" target="_blank" rel="noopener">$1</a>')
         .replace(/\[([A-Za-z0-9 '().-]+)\]/g, '<mark>[$1]</mark>');
    return h;
  }

  /* ---------- render ---------- */
  function renderNav() {
    var all = allTemplates();
    $('#groups').innerHTML = window.SLA_GROUPS.map(function (g) {
      var n = all.filter(function (t) { return g.id === 'hourly' ? t.hourly : t.group === g.id; }).length;
      return '<button class="grp' + (state.group === g.id && !state.query ? ' on' : '') + '" data-g="' + g.id + '"><span>' + g.icon + '</span>' + esc(g.name) + (g.id === 'chat' ? '' : '<em>' + n + '</em>') + '</button>';
    }).join('');
  }

  function renderDetails() {
    $('#details').innerHTML = SECTIONS.map(function (sec) {
      return '<details class="sec"' + (sec.open ? ' open' : '') + '><summary>' + esc(sec.title) +
        (sec.id === 'class' ? '<span class="hint">🔒 Zoom details stay in this browser only</span>' : '') + '</summary><div class="fields">' +
        sec.fields.map(function (f) {
          var k = f[0], d = FIELD[k], val = esc(S[k] == null ? '' : S[k]);
          var input = d.type === 'area'
            ? '<textarea data-k="' + k + '" rows="4">' + val + '</textarea>'
            : '<input data-k="' + k + '" type="' + (d.type === 'url' ? 'text' : d.type) + '" value="' + val + '"' + (d.type === 'url' ? ' placeholder="https://…"' : '') + (k === 'passcode' || /_pass$/.test(k) ? ' autocomplete="off"' : '') + '>';
          return '<label class="f ' + d.cls + (d.type === 'area' ? ' wide' : '') + '"><span>' + esc(d.label) + '</span>' + input + '</label>';
        }).join('') +
        (sec.id === 'class' ? '<div class="f wide row"><button class="btn ghost" id="pasteInvite">📋 Paste full Zoom invite</button><button class="btn ghost" id="clearZoom">🧹 Clear Zoom &amp; recording details</button></div>' : '') +
        '</div></details>';
    }).join('');
  }

  function renderDaybar() {
    $('#daybar').innerHTML = '<span>Today is</span>' + [1, 2, 3].map(function (n) {
      return '<button class="chip' + ((state.day || 1) === n ? ' on' : '') + '" data-day="' + n + '">Day ' + n + '<small>' + esc(dShort(dayDate(n))) + '</small></button>';
    }).join('') + '<span class="muted">(used by "Good morning" and "Recording" messages)</span>';
  }

  function renderList() {
    var chatMode = state.group === 'chat' && !state.query;
    $('#details').hidden = chatMode;
    if (chatMode) { renderChat(); return; }
    var list = visible(), now = Date.now();
    var g = window.SLA_GROUPS.filter(function (x) { return x.id === state.group; })[0];
    $('#title').textContent = state.query ? 'Search: "' + state.query + '"' : (g ? g.icon + ' ' + g.name : '');
    if (state.group === 'hourly' && !state.query) list.sort(function (a, b) { return (a.day - b.day) || (a.at - b.at); });
    var nextId = null;
    list.forEach(function (t) { var s = sendAt(t); if (!nextId && s && s.when && s.when.getTime() > now - 10 * 60000 && !sent[t.id + '@' + s.label]) nextId = t.id; });
    var lastSection = null, html = '';
    if (!list.length) html = '<p class="empty">' + (state.group === 'custom' ? 'No templates yet. Click <b>+ New template</b> to add your own.' : 'Nothing here.') + '</p>';
    list.forEach(function (t) {
      var sec = state.query ? null : (state.group === 'hourly' ? 'Day ' + t.day : t.section);
      if (sec && sec !== lastSection) { html += '<h3 class="sub">' + esc(sec) + '</h3>'; lastSection = sec; }
      var f = fill(t, t.text), s = sendAt(t), key = t.id + '@' + (s ? s.label : '');
      var isSent = !!sent[key], past = s && s.when && s.when.getTime() < now - 10 * 60000;
      html += '<article class="card' + (t.id === nextId ? ' next' : '') + (isSent ? ' sent' : '') + '" data-id="' + esc(t.id) + '">' +
        '<header><div><h4>' + esc(t.title) + (t.edited ? ' <span class="tag">edited</span>' : '') + (t.custom ? ' <span class="tag mine">mine</span>' : '') + '</h4>' +
        (s ? '<span class="when' + (past ? ' past' : '') + '">🕒 Send ' + esc(s.label) + (t.id === nextId ? ' <b>· up next</b>' : '') + '</span>' : '') + '</div>' +
        '<label class="sentbox" title="Mark as sent"><input type="checkbox" data-sent="' + esc(key) + '"' + (isSent ? ' checked' : '') + '> Sent</label></header>' +
        '<div class="bubble">' + waHtml(f.text) + '<span class="len' + (f.text.length > 1024 ? ' over' : '') + '">' + f.text.length + ' chars' + (f.text.length > 1024 ? ' · too long for an image caption' : '') + '</span></div>' +
        (f.missing.length ? '<p class="warn">⚠️ Fill in: ' + esc(f.missing.join(', ')) + '</p>' : '') +
        '<footer><button class="btn primary" data-act="copy">📋 Copy</button><button class="btn" data-act="wa">🟢 Open in WhatsApp</button>' +
        '<button class="btn" data-act="edit">✏️ Edit</button><button class="btn" data-act="ai">✨ AI</button></footer></article>';
    });
    $('#list').innerHTML = html;
    $('#daybar').hidden = !(state.group === 'greetings' || state.group === 'recordings' || state.query);
  }

  function renderAll() { renderNav(); renderDaybar(); renderList(); }

  /* ---------- helpers ---------- */
  function toast(msg) { var t = $('#toast'); t.textContent = msg; t.classList.add('show'); clearTimeout(toast.t); toast.t = setTimeout(function () { t.classList.remove('show'); }, 2200); }
  function copyText(s) {
    if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(s);
    var ta = document.createElement('textarea'); ta.value = s; document.body.appendChild(ta); ta.select(); document.execCommand('copy'); ta.remove();
    return Promise.resolve();
  }
  function saveSettings() { store.set('settings', S); }
  function openModal(id) { $(id).hidden = false; }
  function closeModals() { $$('.modal').forEach(function (m) { m.hidden = true; }); }

  function parseInvite(txt) {
    var link = (/https?:\/\/[^\s]*zoom\.us\/[^\s]+/i.exec(txt) || [])[0];
    var id = (/Meeting ID:\s*([\d ]{9,14})/i.exec(txt) || [])[1];
    var pc = (/Passcode:\s*(\S+)/i.exec(txt) || [])[1];
    if (link) S.zoom = link.trim();
    if (id) S.meeting_id = id.trim();
    if (pc) S.passcode = pc.trim();
    return !!(link || id || pc);
  }

  /* ---------- editor ---------- */
  var editing = null;
  function openEditor(t) {
    editing = t || null;
    $('#edTitle').value = t ? t.title : '';
    $('#edText').value = t ? t.text : '';
    $('#edGroup').innerHTML = window.SLA_GROUPS.filter(function (g) { return !g.virtual; }).map(function (g) {
      return '<option value="' + g.id + '"' + ((t ? t.group : (state.group === 'hourly' ? 'custom' : state.group)) === g.id ? ' selected' : '') + '>' + esc(g.name) + '</option>';
    }).join('');
    $('#edDay').value = t && t.day != null ? String(t.day) : '';
    $('#edAt').value = t && t.at != null ? String(t.at) : '';
    var builtin = t && t.builtin;
    $('#edGroup').disabled = $('#edDay').disabled = $('#edAt').disabled = !!builtin;
    $('#edTitle').disabled = !!builtin;
    $('#edReset').hidden = !(builtin && t.edited);
    $('#edDelete').hidden = !(t && t.custom);
    $('#edHead').textContent = t ? (builtin ? 'Edit template (your copy)' : 'Edit my template') : 'New template';
    var keys = ['day', 'date', 'date_long', 'time', 'end', 'open', 'batch', 'schedule', 'd1', 'd2', 'd3', 'zoom_block', 'zoom', 'topics', 'topics_inline', 'checklist', 'assignment', 'recording', 'name', 'coach', 'site', 'price', 'old_price', 'trustpilot', 'cert_link', 'wa', 'yt1', 'yt2', 'yt3'];
    $('#edChips').innerHTML = keys.map(function (k) { return '<button class="chip sm" data-ins="{' + k + '}">{' + k + '}</button>'; }).join('');
    edPreview();
    openModal('#editor');
    $('#edText').focus();
  }
  function edPreview() {
    var t = { day: $('#edDay').value === '' ? null : +$('#edDay').value };
    $('#edPrev').innerHTML = waHtml(fill(t, $('#edText').value).text);
  }
  function saveEditor() {
    var text = $('#edText').value;
    if (editing && editing.builtin) { overrides[editing.id] = text; store.set('overrides', overrides); }
    else {
      var at = $('#edAt').value.trim();
      var rec = { id: editing ? editing.id : 'my-' + Date.now().toString(36), group: $('#edGroup').value, title: $('#edTitle').value.trim() || 'My template', text: text,
        day: $('#edDay').value === '' ? null : +$('#edDay').value, at: at === '' ? null : (/^-?\d+$/.test(at) ? +at : at) };
      rec.hourly = rec.day != null && typeof rec.at === 'number';
      var i = custom.findIndex(function (c) { return c.id === rec.id; });
      if (i >= 0) custom[i] = rec; else custom.push(rec);
      store.set('custom', custom);
      state.group = rec.group;
    }
    closeModals(); renderAll(); toast('Saved');
  }

  /* ---------- AI ---------- */
  var aiFor = null;
  function openAI(t) {
    aiFor = t || null;
    $('#aiHead').textContent = t ? '✨ AI: ' + t.title : '✨ Write a new template with AI';
    $('#aiSrc').value = t ? t.text : '';
    $('#aiSrcWrap').hidden = !t;
    $('#aiActions').hidden = !t;
    $('#aiBriefWrap').hidden = !!t;
    $('#aiOut').value = '';
    $('#aiStatus').textContent = window.SLA_AI.describe();
    $('#aiUse').hidden = !t;
    openModal('#ai');
  }
  function runAI(kind) {
    var src = $('#aiSrc').value, extra = $('#aiCustom').value.trim(), brief = $('#aiBrief').value.trim();
    var prompt = aiFor ? window.SLA_AI.prompt(kind, src, extra) : window.SLA_AI.prompt('new', brief, extra);
    if (!aiFor && !brief) { toast('Write what the message is for'); return; }
    $('#aiStatus').textContent = '⏳ Writing…';
    $$('#ai button').forEach(function (b) { b.disabled = true; });
    window.SLA_AI.chat(prompt).then(function (r) {
      $('#aiOut').value = r.text; $('#aiStatus').textContent = '✅ Written by ' + r.model;
    }).catch(function (e) {
      $('#aiStatus').textContent = '❌ ' + e.message;
    }).then(function () { $$('#ai button').forEach(function (b) { b.disabled = false; }); });
  }

  /* ---------- AI settings ---------- */
  function openAISettings() {
    var c = window.SLA_AI.config();
    $('#cfgProvider').value = c.provider; $('#cfgProxy').value = c.proxy; $('#cfgKey').value = c.orKey;
    $('#cfgPass').value = c.pass; $('#cfgOnline').value = c.online;
    $('#cfgOrModel').value = c.orModel; $('#cfgNvModel').value = c.nvModel;
    openModal('#aiSettings');
    window.SLA_AI.health().then(function (h) {
      var online = c.provider.indexOf('online-') === 0;
      $('#cfgHealth').textContent = h ? (online ? 'Online AI found' : 'Local proxy found') + ' · NVIDIA key: ' + (h.nvidia ? 'yes' : 'no') + ' · OpenRouter key: ' + (h.openrouter ? 'yes' : 'no')
        : (online ? 'Online AI not reachable. Check the address.' : 'Local proxy not running (start it with start.bat). The online options work without it.');
    });
  }

  /* ---------- Ask anything (AI chat) ---------- */
  var chat = store.get('chat', []), chatBusy = false;
  var chatModel = store.get('chatModel', 'auto'), modelInfo = null, modelErr = '';
  function nice(id) { return id.split('/').pop().replace(/-/g, ' '); }
  function loadModels(force) {
    if (modelInfo && !force) return;
    modelInfo = { loading: true };
    window.SLA_AI.models().then(function (d) { modelInfo = d; modelErr = ''; })
      .catch(function (e) { modelInfo = null; modelErr = e.message; })
      .then(function () { if (state.group === 'chat') renderModelPick(); });
  }
  function modelOptions() {
    var opts = '<option value="auto">⚡ Auto (best model; picture model when you add an image)</option>', d = modelInfo || {};
    if (d.nvidia && d.nvidia.length) {
      opts += '<optgroup label="NVIDIA (free)">' + d.nvidia.map(function (m) {
        var v = 'nvidia:' + m.id;
        return '<option value="' + esc(v) + '">' + (m.vision ? '👁 ' : '') + esc(nice(m.id)) + (m.id === d.main ? ' (default)' : m.id === d.vision ? ' (default for images)' : '') + '</option>';
      }).join('') + '</optgroup>';
    }
    if (d.openrouter && d.openrouter.length) opts += '<optgroup label="OpenRouter">' + d.openrouter.map(function (id) { return '<option value="openrouter:' + esc(id) + '">' + esc(id) + '</option>'; }).join('') + '</optgroup>';
    if (chatModel !== 'auto' && opts.indexOf('value="' + esc(chatModel) + '"') < 0) opts += '<option value="' + esc(chatModel) + '">' + esc(nice(chatModel.split(':').slice(1).join(':'))) + '</option>';
    return opts;
  }
  function renderModelPick() {
    var el = $('#chatModel'); if (!el) return;
    el.innerHTML = modelOptions(); el.value = chatModel;
    $('#modelNote').textContent = modelInfo && modelInfo.loading ? 'Loading models…' : modelErr ? '⚠️ ' + modelErr : '👁 = can read images';
  }
  var pending = [];      // images waiting to be sent: { full, thumb }
  var fullImgs = {};     // chat index -> full-size images (memory only; the chat history keeps small thumbnails)
  function shrink(file, max, q) {
    return new Promise(function (ok, fail) {
      var url = URL.createObjectURL(file), img = new Image();
      img.onload = function () {
        var k = Math.min(1, max / Math.max(img.width, img.height)), c = document.createElement('canvas');
        c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
        var g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(img, 0, 0, c.width, c.height);
        URL.revokeObjectURL(url); ok(c.toDataURL('image/jpeg', q));
      };
      img.onerror = function () { URL.revokeObjectURL(url); fail(new Error('Not an image')); };
      img.src = url;
    });
  }
  function addImages(files) {
    files = Array.prototype.filter.call(files || [], function (f) { return /^image\//.test(f.type); });
    if (!files.length) return false;
    files.slice(0, 4 - pending.length).forEach(function (f) {
      Promise.all([shrink(f, 1280, 0.82), shrink(f, 320, 0.7)]).then(function (r) {
        if (pending.length >= 4) return;
        pending.push({ full: r[0], thumb: r[1] }); renderChat();
      }).catch(function () { toast('Could not read that image'); });
    });
    if (pending.length + files.length > 4) toast('Up to 4 images at a time');
    return true;
  }
  function saveChat() {
    try { store.set('chat', chat); }
    catch (e) {   // browser storage full: drop old thumbnails, keep the text
      chat.forEach(function (m, i) { if (i < chat.length - 2) delete m.images; });
      try { store.set('chat', chat); } catch (e2) { /* still full: keep in memory only */ }
    }
  }
  var IDEAS = ['Explain the Feynman technique in simple words', 'Give me 5 fun memory games for children aged 8 to 12',
    'Write a short Instagram caption about smart revision', 'How can a student stay focused while studying at home?',
    'Translate into Hindi: "See you in class at 7 PM"', 'Make a 7-day study timetable for exam revision'];
  /* answers → text / code / table pieces, so each code block or table can be downloaded as a file */
  var EXT = { csv: 'csv', tsv: 'tsv', json: 'json', html: 'html', htm: 'html', css: 'css', js: 'js', javascript: 'js', ts: 'ts', typescript: 'ts',
    python: 'py', py: 'py', markdown: 'md', md: 'md', xml: 'xml', svg: 'svg', sql: 'sql', yaml: 'yaml', yml: 'yaml', bash: 'sh', sh: 'sh',
    powershell: 'ps1', ps1: 'ps1', bat: 'bat', java: 'java', c: 'c', cpp: 'cpp', php: 'php', txt: 'txt', text: 'txt', plain: 'txt' };
  var MIME = { csv: 'text/csv', tsv: 'text/tab-separated-values', json: 'application/json', html: 'text/html', svg: 'image/svg+xml', xml: 'application/xml', md: 'text/markdown' };
  function pieces(s) {
    var out = [], re = /```([^\n`]*)\n([\s\S]*?)(?:```|$)/g, last = 0, m, n = 0;   // an unclosed block runs to the end
    function text(t) {   // split out markdown tables (lines starting with |)
      var lines = t.split('\n'), buf = [], tab = [];
      function flush() { if (buf.length) { out.push({ type: 'text', v: buf.join('\n') }); buf = []; } }
      function flushTab() {
        var rows = tab.filter(function (l) { return !/^\s*\|?[\s:|-]+\|?\s*$/.test(l); })
          .map(function (l) { return l.trim().replace(/^\||\|$/g, '').split('|').map(function (c) { return c.trim().replace(/\*\*/g, ''); }); });
        if (rows.length > 1) { flush(); out.push({ type: 'table', rows: rows, n: n++ }); } else buf = buf.concat(tab);
        tab = [];
      }
      lines.forEach(function (l) { if (/^\s*\|.*\|\s*$/.test(l)) tab.push(l); else { if (tab.length) flushTab(); buf.push(l); } });
      if (tab.length) flushTab();
      flush();
    }
    while ((m = re.exec(s))) {
      text(s.slice(last, m.index));
      var lang = m[1].trim().toLowerCase(), before = s.slice(Math.max(0, m.index - 240), m.index);
      var names = before.match(/[\wऀ-ॿ-]+\.(csv|tsv|txt|md|html?|json|py|js|ts|css|xml|svg|sql|ya?ml|sh|ps1|bat)\b/gi);
      out.push({ type: 'code', lang: lang, v: m[2].replace(/\n$/, ''), name: names ? names[names.length - 1] : '', n: n++ });
      last = re.lastIndex;
      if (last >= s.length) break;
    }
    text(s.slice(last));
    return out;
  }
  function inline(t) {
    return esc(t)
      .replace(/^#{1,6} +(.+)$/gm, '<b class="h">$1</b>')
      .replace(/\*\*([^*\n]+)\*\*/g, '<b>$1</b>')
      .replace(/(^|[\s(])\*([^*\n]+)\*(?=[\s).,!?:]|$)/g, '$1<b>$2</b>')
      .replace(/(^|[\s(])_([^_\n]+)_(?=[\s).,!?:]|$)/g, '$1<i>$2</i>')
      .replace(/`([^`\n]+)`/g, '<code>$1</code>')
      .replace(/^\s*[-*] +/gm, '• ')
      .replace(/(https?:\/\/[^\s<]+)/g, '<a href="$1" target="_blank" rel="noopener">$1</a>');
  }
  function fileOf(p) {
    if (p.type === 'table') {
      var csv = p.rows.map(function (r) { return r.map(function (c) { return /[",\n]/.test(c) ? '"' + c.replace(/"/g, '""') + '"' : c; }).join(','); }).join('\r\n');
      return { name: 'table-' + (p.n + 1) + '.csv', text: csv, ext: 'csv' };
    }
    var ext = (p.name && p.name.split('.').pop().toLowerCase()) || EXT[p.lang] || 'txt';
    if (ext === 'htm') ext = 'html';
    return { name: p.name || 'file-' + (p.n + 1) + '.' + ext, text: p.v, ext: ext };
  }
  function download(name, text, ext) {
    var bom = ext === 'csv' || ext === 'tsv' || ext === 'txt' ? '﻿' : '';   // so Excel / Notepad show Hindi and emojis
    var a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([bom + text], { type: (MIME[ext] || (ext === 'doc' ? 'application/msword' : 'text/plain')) + ';charset=utf-8' }));
    a.download = name; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 4000);
    toast('Downloaded ' + name);
  }
  function mdHtml(s, mi) {
    return pieces(String(s)).map(function (p) {
      if (p.type === 'text') return inline(p.v);
      var f = fileOf(p), bar = mi == null ? '' : '<div class="filebar"><span>📄 ' + esc(f.name) + '</span><button class="link" data-file="' + mi + ':' + p.n + '">⬇️ Download</button>' +
        '<button class="link" data-copyblock="' + mi + ':' + p.n + '">📋 Copy</button></div>';
      if (p.type === 'table') {
        return '<div class="filebox">' + bar + '<div class="tablewrap"><table>' + p.rows.map(function (r, i) {
          return '<tr>' + r.map(function (c) { return i ? '<td>' + inline(c) + '</td>' : '<th>' + inline(c) + '</th>'; }).join('') + '</tr>';
        }).join('') + '</table></div></div>';
      }
      return '<div class="filebox">' + bar + '<pre>' + esc(p.v) + '</pre></div>';
    }).join('');
  }
  function answerFiles(mi, kind) {
    var m = chat[mi], stamp = new Date().toISOString().slice(0, 10), base = 'ai-answer-' + stamp;
    if (kind === 'doc') {
      download(base + '.doc', '<html><head><meta charset="utf-8"><style>body{font-family:Calibri,Arial,sans-serif;font-size:11pt;white-space:pre-wrap}table{border-collapse:collapse}td,th{border:1px solid #999;padding:4px 8px}pre{background:#f3f3f3;padding:8px}</style></head><body>' + mdHtml(m.content) + '</body></html>', 'doc');
    } else download(base + '.' + kind, m.content, kind);
  }
  function renderChat() {
    $('#title').textContent = '🤖 Ask anything';
    $('#daybar').hidden = true;
    var log = chat.length ? chat.map(function (m, i) {
      var imgs = m.images && m.images.length ? '<div class="imgs">' + m.images.map(function (u) { return '<img src="' + u + '" alt="image">'; }).join('') + '</div>' : '';
      return '<div class="msg ' + (m.role === 'user' ? 'me' : 'bot' + (m.error ? ' err' : '')) + '">' + imgs + (m.content || !imgs ? '<div class="txt">' + (m.role === 'user' ? esc(m.content) : mdHtml(m.content, i)) + '</div>' : '') +
        (m.role !== 'user' && !m.error ? '<div class="meta">' + esc(m.model || '') + ' <button class="link" data-copy-msg="' + i + '">📋 Copy</button><button class="link" data-ans="' + i + ':txt">⬇️ .txt</button><button class="link" data-ans="' + i + ':doc">⬇️ Word</button><button class="link" data-ans="' + i + ':md">⬇️ .md</button></div>' : '') + '</div>';
    }).join('') : '<div class="chat-empty"><p>Ask me anything: ideas, explanations, captions, translations, study tips…<br>📎 You can also paste (Ctrl+V), drop or attach an image and ask about it.</p><div class="chips">' +
      IDEAS.map(function (q) { return '<button class="chip" data-ask="' + esc(q) + '">' + esc(q) + '</button>'; }).join('') + '</div></div>';
    if (chatBusy) log += '<div class="msg bot"><div class="txt typing"><span></span><span></span><span></span></div></div>';
    var keep = $('#chatInput') ? $('#chatInput').value : '';
    $('#list').innerHTML = '<section class="chat"><div class="chat-log" id="chatLog">' + log + '</div>' +
      (pending.length ? '<div class="pending">' + pending.map(function (p, i) { return '<span><img src="' + p.thumb + '" alt=""><button class="rm" data-rm="' + i + '" title="Remove">✕</button></span>'; }).join('') + '</div>' : '') +
      '<div class="chat-in"><button class="btn attach" id="chatAttach" title="Attach image (or paste with Ctrl+V)">📎</button><input type="file" id="chatFile" accept="image/*" multiple hidden>' +
      '<textarea id="chatInput" rows="2" placeholder="Ask anything… (Enter to send, Shift+Enter for a new line, Ctrl+V to paste an image)"></textarea>' +
      '<button class="btn primary" id="chatSend"' + (chatBusy ? ' disabled' : '') + '>Send ➤</button></div>' +
      '<div class="chat-foot"><label class="modelpick">🧠 Model <select id="chatModel"></select></label><button class="link" id="modelReload" title="Reload model list">↻</button>' +
      '<span class="muted" id="modelNote"></span><span class="grow"></span><button class="btn ghost small" id="chatNew">🗑️ New chat</button></div></section>';
    $('#chatInput').value = keep;
    renderModelPick(); loadModels();
    var el = $('#chatLog'); el.scrollTop = el.scrollHeight;
    if (!chatBusy) $('#chatInput').focus();
  }
  function sendChat() {
    var q = $('#chatInput').value.trim();
    if ((!q && !pending.length) || chatBusy) return;
    $('#chatInput').value = '';
    var msg = { role: 'user', content: q };
    if (pending.length) {
      msg.images = pending.map(function (p) { return p.thumb; });
      fullImgs[chat.length] = pending.map(function (p) { return p.full; });
      pending = [];
    }
    chat.push(msg);
    chatBusy = true; saveChat(); renderChat();
    var history = [];
    chat.forEach(function (m, i) {
      if (m.error) return;
      var h = { role: m.role, content: m.content };
      if (m.images && m.images.length) h.images = fullImgs[i] || m.images;
      history.push(h);
    });
    window.SLA_AI.ask(history, chatModel).then(function (r) {
      chat.push({ role: 'assistant', content: r.text, model: r.model });
    }).catch(function (err) {
      chat.push({ role: 'assistant', content: '❌ ' + err.message, error: true });
    }).then(function () {
      chatBusy = false; saveChat();
      if (state.group === 'chat') renderChat();
    });
  }

  /* ---------- events ---------- */
  document.addEventListener('click', function (e) {
    var b = e.target.closest('button, [data-close]'); if (!b) return;
    if (b.dataset.close != null || b.classList.contains('x')) { closeModals(); return; }
    if (b.dataset.g) { state.group = b.dataset.g; state.query = ''; $('#search').value = ''; store.set('group', state.group); renderAll(); window.scrollTo(0, 0); return; }
    if (b.dataset.day) { state.day = +b.dataset.day; store.set('day', state.day); renderAll(); return; }
    if (b.dataset.ins) { var ta = $('#edText'), p = ta.selectionStart; ta.setRangeText(b.dataset.ins, p, ta.selectionEnd, 'end'); ta.focus(); edPreview(); return; }
    if (b.dataset.ai) { runAI(b.dataset.ai); return; }
    if (b.dataset.file || b.dataset.copyblock) {
      var ref = (b.dataset.file || b.dataset.copyblock).split(':'), piece = pieces(chat[+ref[0]].content).filter(function (p) { return p.n === +ref[1]; })[0];
      if (piece) { var fl = fileOf(piece); if (b.dataset.file) download(fl.name, fl.text, fl.ext); else copyText(fl.text).then(function () { toast('Copied ✔'); }); }
      return;
    }
    if (b.dataset.ans) { var a2 = b.dataset.ans.split(':'); answerFiles(+a2[0], a2[1]); return; }
    if (b.dataset.rm != null) { pending.splice(+b.dataset.rm, 1); renderChat(); return; }
    if (b.dataset.ask) { $('#chatInput').value = b.dataset.ask; sendChat(); return; }
    if (b.dataset.copyMsg != null) { copyText(chat[+b.dataset.copyMsg].content).then(function () { toast('Copied ✔'); }); return; }
    var card = b.closest('.card');
    if (card && b.dataset.act) {
      var t = findT(card.dataset.id), f = fill(t, t.text);
      if (b.dataset.act === 'copy') copyText(f.text).then(function () { toast(f.missing.length ? 'Copied, but still missing: ' + f.missing.join(', ') : 'Copied ✔ Paste it in WhatsApp'); });
      if (b.dataset.act === 'wa') window.open('https://wa.me/?text=' + encodeURIComponent(f.text), '_blank', 'noopener');
      if (b.dataset.act === 'edit') openEditor(t);
      if (b.dataset.act === 'ai') openAI(t);
      return;
    }
    switch (b.id) {
      case 'newT': openEditor(null); break;
      case 'aiNew': openAI(null); break;
      case 'aiCfg': openAISettings(); break;
      case 'edSave': saveEditor(); break;
      case 'edReset': delete overrides[editing.id]; store.set('overrides', overrides); closeModals(); renderAll(); toast('Back to the original'); break;
      case 'edDelete': if (confirm('Delete this template?')) { custom = custom.filter(function (c) { return c.id !== editing.id; }); store.set('custom', custom); closeModals(); renderAll(); } break;
      case 'pasteInvite':
        e.preventDefault();
        var txt = prompt('Paste the full Zoom invitation text (or just the link):');
        if (txt && parseInvite(txt)) { saveSettings(); renderDetails(); renderAll(); toast('Zoom details filled'); } else if (txt) toast('No Zoom link found');
        break;
      case 'clearZoom':
        e.preventDefault();
        PRIVATE_KEYS.forEach(function (k) { S[k] = ''; }); saveSettings(); renderDetails(); renderAll(); toast('Zoom and recording details cleared');
        break;
      case 'aiUse': if (aiFor && $('#aiOut').value.trim()) { $('#aiSrc').value = $('#aiOut').value; closeModals(); openEditor(Object.assign({}, aiFor, { text: $('#aiOut').value })); } break;
      case 'aiSaveNew':
        var out = $('#aiOut').value.trim(); if (!out) break;
        custom.push({ id: 'my-' + Date.now().toString(36), group: aiFor && !aiFor.virtual ? aiFor.group : (state.group === 'hourly' ? 'custom' : state.group), title: (aiFor ? aiFor.title + ' (AI)' : 'AI: ' + $('#aiBrief').value.trim().slice(0, 40)), text: out, day: aiFor ? aiFor.day : null, at: null });
        store.set('custom', custom); closeModals(); renderAll(); toast('Saved in this group');
        break;
      case 'aiCopy': var o = $('#aiOut').value; if (o) copyText(fill(aiFor || {}, o).text).then(function () { toast('Copied ✔'); }); break;
      case 'cfgSave':
        window.SLA_AI.save({ provider: $('#cfgProvider').value, proxy: $('#cfgProxy').value.trim(), online: $('#cfgOnline').value.trim(), pass: $('#cfgPass').value, orKey: $('#cfgKey').value.trim(), orModel: $('#cfgOrModel').value.trim(), nvModel: $('#cfgNvModel').value.trim() });
        modelInfo = null; closeModals(); toast('AI settings saved'); if (state.group === 'chat') renderChat();
        break;
      case 'exportB':
        var data = { app: 'sla-whatsapp-studio', v: 1, overrides: overrides, custom: custom, settings: {} };
        Object.keys(S).forEach(function (k) { if (PRIVATE_KEYS.indexOf(k) < 0) data.settings[k] = S[k]; });
        var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }));
        a.download = 'sla-whatsapp-templates-backup.json'; a.click(); toast('Backup saved (Zoom details left out)');
        break;
      case 'importB': $('#importFile').click(); break;
      case 'chatSend': e.preventDefault(); sendChat(); break;
      case 'chatNew': if (!chat.length || confirm('Start a new chat? This one will be cleared.')) { chat = []; fullImgs = {}; pending = []; store.set('chat', chat); renderChat(); } break;
      case 'modelReload': loadModels(true); renderModelPick(); break;
      case 'chatAttach': $('#chatFile').click(); break;
      case 'resetSent': sent = {}; store.set('sent', sent); renderAll(); toast('All "Sent" ticks cleared'); break;
    }
  });

  document.addEventListener('input', function (e) {
    var k = e.target.dataset.k;
    if (k) {
      S[k] = e.target.value;
      saveSettings(); renderDaybar(); renderList();
      return;
    }
    if (e.target.id === 'search') { state.query = e.target.value.trim(); renderNav(); renderList(); }
    if (e.target.id === 'edText' || e.target.id === 'edDay') edPreview();
  });
  document.addEventListener('change', function (e) {
    if (e.target.id === 'chatModel') { chatModel = e.target.value; store.set('chatModel', chatModel); toast('Model: ' + (chatModel === 'auto' ? 'Auto' : nice(chatModel))); return; }
    if (e.target.id === 'chatFile') { addImages(e.target.files); e.target.value = ''; return; }
    if (e.target.dataset.sent) { if (e.target.checked) sent[e.target.dataset.sent] = Date.now(); else delete sent[e.target.dataset.sent]; store.set('sent', sent); renderList(); }
    if (e.target.id === 'importFile' && e.target.files[0]) {
      e.target.files[0].text().then(function (txt) {
        var d = JSON.parse(txt);
        if (d.app !== 'sla-whatsapp-studio') throw new Error('Not a backup from this app');
        overrides = d.overrides || {}; custom = d.custom || [];
        Object.keys(d.settings || {}).forEach(function (k) { if (FIELD[k] && PRIVATE_KEYS.indexOf(k) < 0) S[k] = d.settings[k]; });
        store.set('overrides', overrides); store.set('custom', custom); saveSettings();
        renderDetails(); renderAll(); toast('Backup loaded');
      }).catch(function (err) { toast('Could not load: ' + err.message); });
      e.target.value = '';
    }
  });
  function chatOpen() { return state.group === 'chat' && !state.query && $$('.modal').every(function (m) { return m.hidden; }); }
  document.addEventListener('paste', function (e) {
    if (!chatOpen() || !e.clipboardData) return;
    var files = Array.prototype.map.call(e.clipboardData.items || [], function (it) { return it.kind === 'file' ? it.getAsFile() : null; }).filter(Boolean);
    if (addImages(files)) e.preventDefault();
  });
  document.addEventListener('dragover', function (e) { if (chatOpen()) { e.preventDefault(); var c = $('.chat'); if (c) c.classList.add('drop'); } });
  document.addEventListener('dragleave', function (e) { if (!e.relatedTarget) { var c = $('.chat'); if (c) c.classList.remove('drop'); } });
  document.addEventListener('drop', function (e) {
    if (!chatOpen()) return;
    e.preventDefault(); var c = $('.chat'); if (c) c.classList.remove('drop');
    if (!addImages(e.dataTransfer && e.dataTransfer.files)) toast('Drop an image file');
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') closeModals();
    if (e.target.id === 'chatInput' && e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); sendChat(); }
  });

  /* ---------- start ---------- */
  if (!state.day) state.day = guessToday() || 1;
  var today = guessToday();
  if (today && !store.get('group', null)) state.group = 'day' + today;
  var hashG = location.hash.slice(1);
  if (window.SLA_GROUPS.some(function (g) { return g.id === hashG; })) state.group = hashG;  // e.g. …/#chat
  renderDetails();
  renderAll();

  window.SLA_APP = { fill: fill, allTemplates: allTemplates, values: values, settings: S };
})();
