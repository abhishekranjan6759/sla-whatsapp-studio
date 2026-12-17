/* Built-in WhatsApp templates for Super Learner Academy.
   {placeholders} are filled from "Class details" (see FIELDS in app.js).
   No Zoom link, meeting ID or passcode is ever stored in this file: they are typed in the app and stay in your browser.

   group : sidebar group          day : 1 / 2 / 3 (uses that day's date, topics, checklist), or omitted
   at    : minutes from class start (-240 = 4 hours before; "09:00" = fixed clock time)  */

window.SLA_GROUPS = [
  { id: 'chat', name: 'Ask anything (AI chat)', icon: '🤖', virtual: true },
  { id: 'greetings', name: 'Greetings & welcome', icon: '👋' },
  { id: 'countdown', name: 'Before Day 1', icon: '⏳' },
  { id: 'day1', name: 'Day 1', icon: '1️⃣' },
  { id: 'day2', name: 'Day 2', icon: '2️⃣' },
  { id: 'day3', name: 'Day 3', icon: '3️⃣' },
  { id: 'hourly', name: 'Hourly updates (all days)', icon: '⏰', virtual: true },
  { id: 'recordings', name: 'Recordings', icon: '🎥' },
  { id: 'gap', name: 'Gap day', icon: '📅' },
  { id: 'reviews', name: 'Certificate & reviews', icon: '⭐' },
  { id: 'payment', name: 'Payment & offer', icon: '💳' },
  { id: 'enquiry', name: 'Enquiry replies', icon: '💬' },
  { id: 'custom', name: 'My templates', icon: '📝' }
];

(function () {
  var T = [];
  function add(t) { T.push(t); }

  /* ---------------- Greetings & welcome ---------------- */
  add({ id: 'welcome-batch', group: 'greetings', title: 'Batch welcome (pin this)', at: null, text:
`🎉 *Hello Super Learners, welcome to {batch}!*

You've taken a great step: learning *how* to learn. 🙌
Your *3-Day LIVE workshop on Memory, Focus & Speed Reading* starts on *{d1_long}*.

📅 *Schedule* ({time}–{end} IST, LIVE on Zoom)
1️⃣ *{d1} · Day 1:* {topics1_inline}
2️⃣ *{d2} · Day 2:* {topics2_inline}
3️⃣ *{d3} · Day 3:* {topics3_inline}

✅ *For every class:*
1️⃣ Keep a *pen and notebook* ready
2️⃣ Keep a *glass of warm water* with you
3️⃣ Join on a *laptop* if you can
4️⃣ *Class 4 or below?* Join with your parent 👨‍👩‍👧
5️⃣ Do the small *assignment* after each class (it's mandatory, it's how the methods stick)

🔗 The Zoom link will be shared in this group before the class. Zoom opens at *{open}*.

🙋 *Let's get to know you!* Reply with your *name, city* and *class or work*.

See you on {d1_weekday} at {time}! 🙂
{coach}, Super Learner Academy` });

  add({ id: 'welcome-forward', group: 'greetings', title: 'Forward message (share with friends)', at: null, text:
`🧠 *Want to remember what you study?*
Join the *3-Day LIVE workshop on Memory, Focus & Speed Reading* by Super Learner Academy.

✅ Memory techniques: Peg + Linking systems, LTL method
✅ Basics of speed reading + smart revision
✅ Certificate of Participation
🗣️ Class in Hindi + English, LIVE on Zoom

📅 *{batch}: {schedule}, {time} IST*
👉 Book your seat: {site}` });

  add({ id: 'welcome-new-member', group: 'greetings', title: 'Welcome a new member (1-to-1)', at: null, text:
`Hi {name}! 😊 Welcome to *Super Learner Academy*.

Your seat for *{batch}* is confirmed. 🎉
📅 {schedule} · {time}–{end} IST · LIVE on Zoom

📒 Keep a pen and notebook ready. The Zoom link will be shared in the group before each class.

Any question, just reply here. 🙂
{coach}` });

  add({ id: 'good-morning', group: 'greetings', title: 'Good morning (class day)', day: 0, at: '09:00', text:
`🌞 *Good morning, Super Learners!*

Today is our *{day}* 🧠
🕖 Class today at *{time}* · Zoom opens *{open}*

✅ *Before class, please:*
{checklist}

{zoom_block}

See you in class today at *{time}*! 🙂

{coach}
Super Learner Academy` });

  /* ---------------- Before Day 1 (countdown, no Zoom link yet) ---------------- */
  var before = [
    ['cd-4days', '4 days to go', -4, '⏳ *4 days to go!* 🧠✨', '👉 *Block your calendar now* so you don\'t miss it.\n\n*In this workshop, you\'ll learn:*\n✅ How to remember what you read for longer\n✅ How to stay focused while studying'],
    ['cd-3days', '3 days to go', -3, '⏳ *3 days to go!* 🧠', '*Please keep ready:*\n📒 A notebook and pen\n🤫 A quiet, noise-free place'],
    ['cd-2days', '2 days to go', -2, '⏳ *2 days to go!* 🧠', '👉 Calendar blocked? Set a phone reminder too.\n\n*Please keep ready:*\n📒 A notebook and pen\n🍵 A glass of warm water (stay hydrated)'],
    ['cd-tomorrow', 'Tomorrow', -1, '🔔 *Tomorrow, {time}!* 🚀', '*Please keep ready:*\n📒 Notebook and pen\n🍵 Warm water\n🤫 A quiet, noise-free place']
  ];
  before.forEach(function (b) {
    add({ id: b[0], group: 'countdown', title: b[1], dayOffset: b[2], at: '10:00', text:
b[3] + `

📅 *{d1_long}*
⏰ *{time} (IST)*
🗓️ 3-day workshop: {schedule}
💻 Online, LIVE on Zoom
🔗 The Zoom link will be shared in this group.

` + b[4] + `

🙌 *Share with your friends and family.*
_Team Super Learner Academy_` });
  });

  /* ---------------- Day 1 / 2 / 3: morning, hourly, after class ---------------- */
  [1, 2, 3].forEach(function (d) {
    var g = 'day' + d;
    var last = d === 3 ? ', our *LAST DAY*,' : '';

    add({ id: g + '-morning', group: g, day: d, section: 'Morning', title: 'Morning message with Zoom link', at: '09:00', text:
`🌞 *Good morning, Super Learners!*

Today is *Day ${d}*${d === 3 ? ', the last day of the workshop 🎓' : ' of our workshop 🧠'}
📅 *{date_long}*
🕖 Class at *{time}–{end} IST* · Zoom opens *{open}*

🧠 *Today we will learn:*
{topics}

✅ *Before class, please:*
{checklist}

{zoom_block}

💙 Share with your friends and family: *{site}*

See you at *{time}*! 🙂

{coach}
Super Learner Academy` });

    var hourly = [
      [-240, '4 hours to go', '⏰ *4 hours to go!*', 'Today you\'ll learn:\n{topics}'],
      [-180, '3 hours to go', '⏰ *3 hours to go!*', d === 1 ? '📒 Find a quiet place for 1 hour today. You will write a lot!' : '📝 *Assignment check:* revise your assignment once, we\'ll use it in class 😊'],
      [-120, '2 hours to go', '⏰ *2 hours to go!*', d === 3 ? '👏 Well done to everyone who finished their assignments!\nToday is the last day, so come with your questions too ✋' : '🧠 Today: {topics_inline}'],
      [-60, '1 hour to go', '⏰ *Just 1 hour to go!*', '📒 Notebook ✅ 🥛 Warm water ✅ 🤫 Quiet place ✅' + (d === 3 ? '\n📖 Keep a book ready: today you\'ll find your *reading speed* 🚀' : '')],
      [-15, 'Zoom is open', '🔓 *Zoom is open! Join now.*', '{day} starts at *{time} sharp*. Join early and settle in 😊'],
      [0, 'We are LIVE', '🔴 *{day} is LIVE now!*', 'Join now, we\'re starting 🚀\n📒 Bring your notebook and pen.'],
      [5, 'Started 5 min ago, join now', '⏰ *Class started 5 minutes ago! You can still join now.*', '{batch} · {day} is LIVE 🔴\nCome in quickly, you won\'t feel lost. 🙌']
    ];
    hourly.forEach(function (h) {
      var showChecklist = h[0] < 0 && h[0] !== -15 ? '\n\n✅ *Before class:*\n{checklist}' : '';
      add({ id: g + '-h' + (h[0] < 0 ? 'm' + -h[0] : 'p' + h[0]), group: g, day: d, section: 'Hourly', hourly: true, title: h[1], at: h[0], text:
h[2] + `
{batch} · *{day}*${last} · Today *{time}* · Zoom opens *{open}*

` + h[3] + showChecklist + `

{zoom_block}` });
    });

    add({ id: g + '-thanks', group: g, day: d, section: 'After class', title: 'Thank you + recap + assignment' + (d < 3 ? '' : ' + certificate'), at: 75, text:
d < 3 ?
`🙏 *Thank you for attending Day ${d}!* You did great today.

✅ *Today we learnt*
{topics}

📝 *Day ${d} assignment (mandatory)*
{assignment}

{recording}

📅 *Day ${d + 1}: {next_date_long}, {time}–{end} IST*
{next_topics}

🔗 The Day ${d + 1} Zoom link will be shared here before class. See you there! 🙂

{coach}
Super Learner Academy`
:
`🙏 *Thank you for 3 amazing days!* You were a wonderful batch. 💛

✅ *In 3 days you learnt*
{topics_all}

🎓 *Download your certificate:*
{cert_link}

{recording}

⭐ *Please share your honest review on Trustpilot* (1 minute, good or bad, it helps other parents and students):
{trustpilot}

💌 Share with your friends and family who want to remember better: {site}

Keep practising 10 minutes a day! 💪

{coach}
Super Learner Academy` });
  });

  /* ---------------- Recordings ---------------- */
  add({ id: 'rec-day', group: 'recordings', title: 'Recording of today\'s class', day: 0, at: null, text:
`🎥 *{day} recording is here!*
Missed the class, or want to revise? Watch it here 👇

{recording_req}

💡 *Tip:* watch with a pen and notebook, pause, and do every activity with us. Doing it is what makes it stick!

{coach}
Super Learner Academy` });

  add({ id: 'rec-youtube', group: 'recordings', title: 'All 3 days on YouTube', at: null, text:
`Hey Super Learners! 👋🧠

🎉 *Watch all 3 days of our workshop on YouTube* 👇

📺 *Day 1*
{yt1}

📺 *Day 2*
{yt2}

📺 *Day 3*
{yt3}

💡 *Tip:* watch with a pen and notebook, pause, and do every activity with us. Doing it is what makes it stick!

🔔 Please *Subscribe* & tap the bell so you don't miss new videos:
{yt_channel}

👍 Like the videos and share them with friends & family who want to learn better.

Happy learning! 🚀
*Team Super Learner Academy*` });

  /* ---------------- Gap day ---------------- */
  add({ id: 'gap-day', group: 'gap', title: 'No class today (between Day 2 and Day 3)', at: '10:00', dayOffsetFrom: 2, dayOffset: 1, text:
`🙏 *Thank you for joining Day 1 and Day 2!* You did really well, Super Learners. 💛

📅 *Today there is no class.* It's your gap day, so use it well:

1️⃣ *Revise:* go through your pegs and your Linking chain once more
2️⃣ *Complete your assignments:* they are *mandatory*
3️⃣ *Record a 30-second video:* share your experience of the workshop so far, right here in this group 🎥

What did you find most useful? What surprised you? Tell us in your own words. 😊

🎓 *Day 3, our final class: {d3_long}, {time}–{end} IST*
{topics3_inline}

🔗 We'll share the Zoom link here before class.

{coach}
Super Learner Academy` });

  /* ---------------- Certificate & reviews ---------------- */
  add({ id: 'rev-group', group: 'reviews', title: 'Group: certificate + honest review', at: null, text:
`🎓 *Got your certificate?*

Congratulations to everyone who completed the 3-day LIVE class! 🎉
Please take *1 minute* to share your *honest review* on Trustpilot. Good or bad, write what's true. It helps other students and parents decide, and helps us improve. 🙏

⭐ *Review link:* {trustpilot}

Haven't downloaded your certificate yet? 👉 {cert_link}

_Team Super Learner Academy_` });

  add({ id: 'rev-personal', group: 'reviews', title: '1-to-1 review request (first name only)', at: null, text:
`Hi {name}, congratulations on your certificate! 🎓 How was the class for you? If you have 1 minute, please share your honest review on Trustpilot. Good or bad, every opinion helps.

⭐ {trustpilot}

Thank you! _Team Super Learner Academy_` });

  add({ id: 'rev-parent', group: 'reviews', title: 'Parent version (child\'s certificate)', at: null, text:
`Hello! 🙏 We hope {name} enjoyed the class. 🎓
Please share your honest review as a parent, good or bad. It takes 1 minute and helps other parents.

⭐ {trustpilot}
_Team Super Learner Academy_` });

  add({ id: 'rev-reminder', group: 'reviews', title: 'One gentle reminder (send once)', at: null, text:
`🙏 A small reminder: if you get a minute, we'd value your honest review.
⭐ {trustpilot}` });

  /* ---------------- Payment & offer ---------------- */
  add({ id: 'pay-group', group: 'payment', title: 'Group: right after Day 3', at: null, text:
`Thank you for 3 amazing days! 🙏🧠

If you want to keep going, *{course}* is the next step.

💰 Fee: *{course_price}*
🗓️ Starts: {course_start}

*How to pay* 👇
💳 Card / UPI / Net Banking: {pay_link}
📲 Direct GPay / PhonePe / Paytm: *{upi}*
_(Paid by UPI? Send the screenshot to me here: {wa})_

⏰ This fee is open till *{deadline}*.` });

  add({ id: 'pay-reminder', group: 'payment', title: 'Group: next-morning reminder', at: null, text:
`Good morning! ☀️

Quick reminder: the *{course}* fee of *{course_price}* is open till *{deadline}*.

💳 {pay_link}
📲 GPay / PhonePe / Paytm: *{upi}*

Any question about the course? Just reply here or message me. 🙂` });

  add({ id: 'pay-how', group: 'payment', title: '1-to-1: "How do I pay?"', at: null, text:
`Hi {name}! 😊 Happy you want to join *{course}*.

You can pay in 2 ways:
1️⃣ Card / UPI / Net Banking: {pay_link}
2️⃣ Direct GPay / PhonePe / Paytm: *{upi}*

If you pay by UPI, please send me the screenshot here and I'll add you to the course group.` });

  add({ id: 'pay-received', group: 'payment', title: '1-to-1: payment received', at: null, text:
`Payment received, thank you {name}! 🎉

Welcome to *{course}*. 🧠
🗓️ First class: {course_start}, {time} IST on Zoom

See you there!` });

  add({ id: 'pay-zoom-chat', group: 'payment', title: 'Zoom chat: short reminder', at: null, text:
`📌 {course}: {course_price}

💳 Card / UPI / Net Banking 👉 {pay_link}
📲 Direct GPay / PhonePe / Paytm 👉 {upi}

Paid by UPI? Send the screenshot to WhatsApp {wa}
⏰ Open till {deadline}` });

  /* ---------------- Enquiry replies ---------------- */
  add({ id: 'enq-english', group: 'enquiry', title: 'Enquiry reply (English)', at: null, text:
`Hi {name}! 😊 Thanks for your interest in *Super Learner Academy*.

We run a *3-Day LIVE workshop on Memory, Focus & Speed Reading* on Zoom:
🧠 Day 1: {topics1_inline}
📌 Day 2: {topics2_inline}
📖 Day 3: {topics3_inline}

📅 Next batch: {schedule} · {time}–{end} IST (1 hour each)
🗣️ Class in Hindi + English, LIVE with coach {coach}
💰 Fee: ~{old_price}~ *{price}* for all 3 days

👥 Open to students, college learners, working professionals and parents. Class 4 or younger? Join with a parent.

👉 Book your seat: {site}

Any questions, just reply here. Happy to help! 🙂` });

  add({ id: 'enq-hinglish', group: 'enquiry', title: 'Enquiry reply (Hinglish)', at: null, text:
`Hi {name}! 😊 *Super Learner Academy* mein interest dikhane ke liye thank you.

Hum Zoom par *3 din ka LIVE workshop* karte hain: *Memory, Focus & Speed Reading*
🧠 Day 1: {topics1_inline}
📌 Day 2: {topics2_inline}
📖 Day 3: {topics3_inline}

📅 Next batch: {schedule} · {time}–{end} (IST)
🗣️ Class Hindi + English mein, coach {coach} ke saath LIVE
💰 Fee: ~{old_price}~ sirf *{price}*, teeno din ke liye

👥 Students, college learners, working professionals aur parents sab join kar sakte hain. Class 4 ya usse chhote bachche parent ke saath join karein.

👉 Seat book karein: {site}

Koi bhi sawaal ho toh yahin reply karein. 🙂` });

  window.SLA_TEMPLATES = T;
})();
