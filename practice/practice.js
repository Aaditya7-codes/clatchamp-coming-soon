// Free practice without an account.
// Uses the five starter sets the portal already serves publicly (/app/practice-data.js),
// so guests see real CLAT Champ questions. Nothing here is saved or sent anywhere.
(() => {
  const SECTIONS = [
    { slug: 'legal', name: 'Legal Reasoning', colour: '#ede9ff' },
    { slug: 'english', name: 'English Language', colour: '#ffefd6' },
    { slug: 'gk', name: 'Current Affairs & GK', colour: '#dff7f0' },
    { slug: 'logical', name: 'Logical Reasoning', colour: '#ffebf1' },
    { slug: 'quant', name: 'Quantitative Techniques', colour: '#e5efff' },
  ];
  const LETTERS = 'ABCD';
  const paper = document.getElementById('paper');
  const modal = document.getElementById('finish');
  const byId = (id) => document.getElementById(id);
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  let sets = [];        // one starter set per section, in SECTIONS order
  let set = null;       // the set being attempted
  let answers = [];
  let flags = [];
  let pos = 0;
  let running = false;
  const history = [];

  const put = (html) => { paper.innerHTML = html; };
  const toTop = () => window.scrollTo(0, 0);
  const btn = (label, go, cls = 'btn-primary') => `<button class="${cls}" data-go="${go}">${label}</button>`;
  const answered = () => answers.filter((a) => a >= 0).length;

  function home() {
    running = false;
    put(`<section class="dash">
      <p class="kicker">CLAT UG · Free practice</p>
      <h1>Try a CLAT set now. No sign-up.</h1>
      <p>Pick a section and work through one passage with five questions, in the style of the CLAT UG paper. Every answer comes with an explanation. Take as long as you need.</p>
    </section>
    <h2>Choose a section</h2>
    <div class="training">${sets.map((s, i) => `<button data-go="set${i}" style="background:${SECTIONS[i].colour}">
      <span class="sec">${esc(SECTIONS[i].name)}</span><b>${esc(s.title)}</b><span>${s.questions.length} questions · untimed</span></button>`).join('')}</div>
    <h2>Full-length mock tests</h2>
    <p>Ten mocks, each with 120 questions in two hours, marked like CLAT: +1 for a correct answer and −0.25 for a wrong one. Mocks need a free account so your attempt is saved if you leave part-way.</p>
    <p><a class="btn-quiet" href="/app/#/mocks">Sign in to take a mock</a></p>
    ${history.length ? `<h2>This session</h2>${history.map((h) => `<p>${esc(h)}</p>`).join('')}<p class="dim">These scores are not saved. They disappear when you leave this page.</p>` : ''}`);
    toTop();
  }

  function start(i) {
    set = sets[i];
    pos = 0;
    answers = set.questions.map(() => -1);
    flags = set.questions.map(() => false);
    running = true;
    show();
  }

  function show() {
    const q = set.questions[pos];
    const last = pos === set.questions.length - 1;
    put(`<div class="strip"><strong>${esc(set.section)}</strong><span class="dim">Question ${pos + 1} of ${set.questions.length}</span><span class="dim">Untimed</span></div>
    <div id="jumps" class="modes"></div>
    <p class="dim">Green means answered. A gold line marks a question for review.</p>
    <div class="run">
      <article class="readbox"><div class="kicker">${esc(set.title)}</div>${set.paragraphs.map((p) => `<p>${esc(p)}</p>`).join('')}</article>
      <article class="choices"><h3>${esc(q.text)}</h3>
        ${q.options.map((o, i) => btn(`${LETTERS[i]}. ${esc(o)}`, `pick${i}`, 'ans')).join('')}
        <div class="strip">${btn('Clear answer', 'clear', 'small')}${btn('Mark for review', 'flag', 'small')}</div>
      </article>
    </div>
    <div class="strip">${pos ? btn('Previous', 'prev', 'btn-quiet') : '<span></span>'}${btn('Finish set', 'end', last ? 'btn-primary' : 'small')}${last ? '' : btn('Next question', 'next')}</div>`);
    refresh();
    toTop();
  }

  function refresh() {
    byId('jumps').innerHTML = set.questions.map((_, i) =>
      `<button class="jump ${answers[i] >= 0 ? 'filled ' : ''}${flags[i] ? 'flag' : ''}" aria-current="${i === pos}" aria-label="Question ${i + 1}${answers[i] >= 0 ? ', answered' : ''}${flags[i] ? ', marked for review' : ''}" data-go="jump${i}">${i + 1}</button>`).join('');
    paper.querySelectorAll('.ans').forEach((b, i) => b.setAttribute('aria-pressed', answers[pos] === i));
    const flag = paper.querySelector('[data-go=flag]');
    flag.setAttribute('aria-pressed', flags[pos]);
    flag.textContent = flags[pos] ? 'Remove review mark' : 'Mark for review';
  }

  function finish() {
    if (!running) return;
    running = false;
    modal.close();
    const qs = set.questions;
    const right = qs.filter((q, i) => answers[i] === q.correct).length;
    const skipped = answers.filter((a) => a < 0).length;
    const wrong = qs.length - right - skipped;
    const score = right - wrong * 0.25;
    history.unshift(`${set.section} · ${score} / ${qs.length} marks`);
    put(`<section class="dash">
      <p class="kicker">${esc(set.section)} · Completed</p>
      <h1>${score} / ${qs.length} marks</h1>
      <p>${right} correct · ${wrong} incorrect · ${skipped} skipped. CLAT gives +1 for a correct answer and −0.25 for a wrong one.</p>
      <div class="modes">${btn('Review your answers', 'review')}${btn('Try another section', 'home', 'btn-quiet')}</div>
    </section>
    <section class="save">
      <h2>Keep your progress</h2>
      <p>This score is not saved. With a free account, every set you finish is saved, your mistakes go to a revision list, and you can take all ten full-length mocks.</p>
      <a class="btn-primary" href="/app/">Create a free account</a>
    </section>
    <h2 id="review">Review your answers</h2>
    ${qs.map((q, i) => {
      const a = answers[i];
      const status = a < 0 ? 'Skipped' : a === q.correct ? 'Correct' : 'Incorrect';
      return `<article class="solution">
        <p class="${a === q.correct ? 'win' : 'miss'}">${status}${flags[i] ? ' · Marked for review' : ''}</p>
        <h3>${i + 1}. ${esc(q.text)}</h3>
        <p>Your answer: ${a < 0 ? 'Skipped' : esc(q.options[a])}<br><b>Correct answer: ${esc(q.options[q.correct])}</b></p>
        <p>${esc(q.why)}</p>
      </article>`;
    }).join('')}
    <details class="solution"><summary>Read the passage again</summary>${set.paragraphs.map((p) => `<p>${esc(p)}</p>`).join('')}</details>`);
    toTop();
  }

  paper.addEventListener('click', (e) => {
    const go = e.target.closest('button')?.dataset.go;
    if (!go) return;
    if (go === 'home') home();
    else if (go === 'review') byId('review').scrollIntoView({ behavior: 'smooth' });
    else if (go.startsWith('set')) start(Number(go.slice(3)));
    else if (go === 'end') {
      byId('status').textContent = `${answered()} of ${set.questions.length} answered. ${flags.filter(Boolean).length} marked for review.`;
      modal.showModal();
    } else if (go === 'prev' || go === 'next' || go.startsWith('jump')) {
      pos = go === 'prev' ? pos - 1 : go === 'next' ? pos + 1 : Number(go.slice(4));
      show();
    } else {
      if (go === 'flag') flags[pos] = !flags[pos];
      else answers[pos] = go === 'clear' ? -1 : Number(go.slice(-1));
      refresh();
    }
  });
  byId('submit').onclick = finish;
  byId('cancel').onclick = () => modal.close();

  // Warn before leaving with unsaved answers.
  window.addEventListener('beforeunload', (e) => {
    if (running && answered() > 0) { e.preventDefault(); e.returnValue = ''; }
  });

  function load() {
    const all = globalThis.CLATPracticeSets || [];
    sets = SECTIONS.map((s) => all.find((x) => x.section === s.name && x.questions?.[0]?.text));
    if (sets.some((s) => !s)) {
      put('<h1>Free practice</h1><p>The practice sets could not load. Please refresh, or <a href="/app/">open the practice portal</a>.</p>');
      return;
    }
    const wanted = new URLSearchParams(location.search).get('section');
    const i = SECTIONS.findIndex((s) => s.slug === wanted);
    if (i >= 0) start(i); else home();
  }

  const src = document.createElement('script');
  src.src = '/app/practice-data.js';
  src.onload = load;
  src.onerror = load;
  document.head.appendChild(src);
})();
