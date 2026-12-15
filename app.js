'use strict';
/* Administracja i zarządzanie — nauka do sesji na iPhonie (PWA, działa offline).
   Pytania (pakiet z iCloud) i postęp są tylko w tym telefonie (localStorage).
   Po każdej zmianie plików podbij VERSION albo BUILD — tu i w sw.js (inaczej iPhone zostanie na starych plikach). */
const VERSION = '1.2.0';
const BUILD = 1;

const K = { pack: 'aiz.pack', prog: 'aiz.progress', set: 'aiz.settings', run: 'aiz.run' };
const IV = [0, 1, 3, 7, 14, 30];      // dni do następnej powtórki według „pudełka” (0 = nowe)
const QUICK_Q = 10, QUICK_C = 3, QUICK_DUE = 6;
const STALE_MS = 6 * 3600e3;           // przerwana sesja starsza niż 6 h nie wraca
const RM = matchMedia('(prefers-reduced-motion: reduce)');

const $ = (s, r = document) => r.querySelector(s);
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
function load(k, def) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : def; } catch (e) { return def; } }
function save(k, v) {
  try { if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, JSON.stringify(v)); return true; }
  catch (e) { toast('Brak miejsca w pamięci telefonu'); return false; }
}

let pack = load(K.pack, null);
let prog = load(K.prog, null) || {};
prog.items = prog.items || {}; prog.days = prog.days || {}; prog.exams = prog.exams || [];
let settings = Object.assign({ examDate: '2027-01-15' }, load(K.set, {}));
let run = load(K.run, null);
const ui = { tab: 'today', stack: [], dir: null, open: {}, exam: { subject: null, n: 20, src: 'all' }, ignoreClickUntil: 0, timer: 0, popScroll: 0 };
let Q = new Map(), C = new Map(), S = new Map(), N = new Map();

/* ——— Daty ——— */
const pad = (n) => String(n).padStart(2, '0');
const dayKey = (d = new Date()) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const dayNum = (key) => { const [y, m, d] = key.split('-').map(Number); return Math.round(Date.UTC(y, m - 1, d) / 864e5); };
const keyOf = (n) => new Date(n * 864e5).toISOString().slice(0, 10);
const today = () => dayNum(dayKey());
const examDay = () => dayNum(settings.examDate);
const MONTHS = ['stycznia', 'lutego', 'marca', 'kwietnia', 'maja', 'czerwca', 'lipca', 'sierpnia', 'września', 'października', 'listopada', 'grudnia'];
const WEEKDAYS = ['niedziela', 'poniedziałek', 'wtorek', 'środa', 'czwartek', 'piątek', 'sobota'];
const longDate = (key, year = true) => { const [y, m, d] = key.split('-').map(Number); return `${d} ${MONTHS[m - 1]}${year ? ' ' + y : ''}`; };
const mmss = (sec) => { sec = Math.max(0, Math.round(sec)); return `${Math.floor(sec / 60)}:${pad(sec % 60)}`; };
function plural(n, one, few, many) {
  const a = Math.abs(n), n10 = a % 10, n100 = a % 100;
  if (a === 1) return one;
  return n10 >= 2 && n10 <= 4 && (n100 < 12 || n100 > 14) ? few : many;
}
const nq = (n) => `${n} ${plural(n, 'pytanie', 'pytania', 'pytań')}`;
const nc = (n) => `${n} ${plural(n, 'fiszka', 'fiszki', 'fiszek')}`;

/* ——— Pakiet pytań ——— */
function indexPack() {
  Q = new Map(); C = new Map(); S = new Map(); N = new Map();
  if (!pack) return;
  for (const n of pack.notes || []) N.set(n.subject + '|' + n.lesson, n);
  for (const s of pack.subjects) S.set(s.id, s);
  for (const q of pack.questions) Q.set(q.id, q);
  for (const c of pack.cards) C.set(c.id, c);
}
function validatePack(p) {
  if (!p || p.format !== 'aiz-pack' || !Array.isArray(p.subjects) || !Array.isArray(p.questions)) throw new Error('To nie jest pakiet pytań');
  const sids = new Set(p.subjects.filter((s) => s && s.id && s.name).map((s) => s.id));
  p.subjects = p.subjects.filter((s) => sids.has(s.id)).map((s) => ({ id: s.id, name: s.name, lessons: s.lessons || {} }));
  p.questions = p.questions.filter((q) => q && q.id && q.q && sids.has(q.subject) && Array.isArray(q.options) && q.options.length >= 2
    && Array.isArray(q.correct) && q.correct.length && q.correct.every((i) => Number.isInteger(i) && i >= 0 && i < q.options.length));
  p.cards = (Array.isArray(p.cards) ? p.cards : []).filter((c) => c && c.id && c.front && c.back && sids.has(c.subject));
  p.notes = (Array.isArray(p.notes) ? p.notes : []).filter((n) => n && n.lesson && typeof n.text === 'string' && n.text && sids.has(n.subject));
  if (!p.questions.length && !p.cards.length) throw new Error('Pakiet jest pusty');
  return p;
}
const lessonName = (sid, les) => (S.get(sid)?.lessons || {})[les] || '';
/* Źródło pytania: „test” = pytanie z testu na platformie (od Grega), reszta = z notatek */
const isTest = (q) => q.source === 'test';
const srcOk = (q, src) => !src || src === 'all' || (src === 'test') === isTest(q);
const testQs = (subj) => (pack ? pack.questions.filter((q) => isTest(q) && (!subj || q.subject === subj)) : []);
const PILL_TEST = '<span class="pill test">Z testu</span>';
const lessonLabel = (les) => (/^\d+$/.test(les) ? `Lekcja ${les}` : les === 'T1' || /^T\d+$/.test(les) ? `Test ${les.slice(1)}` : les);

/* ——— Powtórki (system pudełek) ——— */
const kq = (id) => 'q:' + id, kc = (id) => 'c:' + id;
const isNew = (k) => !prog.items[k];
const isDue = (k) => { const s = prog.items[k]; return !!s && s.d <= today(); };
const isWeak = (k) => { const s = prog.items[k]; return !!s && !!s.lw; };
const isMastered = (k) => { const s = prog.items[k]; return !!s && s.b >= 3 && !s.lw; };

function grade(k, ok, secs) {
  const t = today();
  const s = prog.items[k] || { b: 0, r: 0, w: 0 };
  const again = s.l === t && s.lw;      // dziś już była pomyłka: dobra odpowiedź to tylko „jutro jeszcze raz”
  if (ok) { s.r++; s.b = again ? 1 : Math.min(s.b + 1, IV.length - 1); if (!again) s.lw = false; }   // pomyłka znika po dobrej odpowiedzi innego dnia
  else { s.w++; s.b = 1; s.lw = true; }
  let due = t + (ok ? IV[s.b] : 0);
  const ex = examDay();
  if (ex - t > 1) due = Math.min(due, ex - 1);   // przed sesją wszystko wraca choć raz
  s.d = due; s.l = t;
  prog.items[k] = s;
  const dk = dayKey();
  const day = prog.days[dk] || (prog.days[dk] = { n: 0, ok: 0, s: 0 });
  day.n++; if (ok) day.ok++; day.s += Math.min(Math.max(secs || 0, 0), 180);
  save(K.prog, prog);
}

const byDue = (kf) => (a, b) => {
  const sa = prog.items[kf(a.id)], sb = prog.items[kf(b.id)];
  return (+!!sb.lw - +!!sa.lw) || (sa.d - sb.d) || (sa.b - sb.b);
};
function shuffle(a) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }

function pickQuestions(list, n, maxDue) {
  const due = list.filter((q) => isDue(kq(q.id))).sort(byDue(kq));
  const fresh = list.filter((q) => isNew(kq(q.id)));
  let out = due.slice(0, maxDue);
  out = out.concat(fresh.slice(0, n - out.length));
  if (out.length < n) out = out.concat(due.slice(maxDue, maxDue + n - out.length));
  if (out.length < n) {                  // wszystko powtórzone: ćwiczenie na zapas (najsłabsze, najdawniej widziane)
    const used = new Set(out), st = (q) => prog.items[kq(q.id)] || { b: 0, l: 0 };
    const rest = list.filter((q) => !used.has(q)).sort((a, b) => (st(a).b - st(b).b) || (st(a).l - st(b).l));
    out = out.concat(rest.slice(0, n - out.length));
  }
  return out;
}
function pickCards(list, n) {
  const due = list.filter((c) => isDue(kc(c.id))).sort(byDue(kc));
  const fresh = list.filter((c) => isNew(kc(c.id)));
  return due.concat(fresh).slice(0, n);
}
function stats(subj, les, src) {
  const qs = pack ? pack.questions.filter((q) => (!subj || q.subject === subj) && (!les || q.lesson === les) && srcOk(q, src)) : [];
  const r = { n: qs.length, m: 0, due: 0, fresh: 0, weak: 0 };
  for (const q of qs) {
    const k = kq(q.id);
    if (isNew(k)) { r.fresh++; continue; }
    if (isMastered(k)) r.m++;
    if (isDue(k)) r.due++;
    if (isWeak(k)) r.weak++;
  }
  return r;
}
const weakCards = () => (pack ? pack.cards.filter((c) => isWeak(kc(c.id))) : []);

/* ——— Ikony ——— */
const I = {
  check: '<path d="M3.5 8.5l3 3 6-7"/>',
  x: '<path d="M4.5 4.5l7 7M11.5 4.5l-7 7"/>',
  chev: '<svg class="row-chev" viewBox="0 0 8 13" aria-hidden="true"><path d="M1.5 1.5l5 5-5 5"/></svg>',
  back: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 4.5L7.5 12 15 19.5"/></svg>',
  close: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>',
  okc: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="11" fill="currentColor"/><path d="M7 12.5l3.2 3.2L17 8.8" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  badc: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="11" fill="currentColor"/><path d="M8.2 8.2l7.6 7.6M15.8 8.2l-7.6 7.6" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/></svg>',
  halfc: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="11" fill="currentColor"/><path d="M7.5 12h9" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round"/></svg>',
  redo: '<path d="M4.5 12a7.5 7.5 0 1 0 2.2-5.3"/><path d="M4.5 4v4.5H9"/>',
  cards: '<rect x="4" y="8" width="16" height="12" rx="2.5"/><path d="M7 4.5h10"/>',
  timer: '<circle cx="12" cy="13.5" r="7.5"/><path d="M12 10v3.5l2.5 2M10 2.5h4"/>',
  book: '<path d="M4 5.5c2.6-1.2 5.3-1.2 8 .6 2.7-1.8 5.4-1.8 8-.6v13c-2.6-1.2-5.3-1.2-8 .6-2.7-1.8-5.4-1.8-8-.6z"/><path d="M12 6.1v13"/>',
  doc: '<path d="M7 3h7l4 4v14H7z"/><path d="M14 3v4h4"/>',
  down: '<path d="M12 4v11M7.5 10.5L12 15l4.5-4.5"/><path d="M5 15.5V20h14v-4.5"/>',
  up: '<path d="M12 15V4M7.5 8.5L12 4l4.5 4.5"/><path d="M5 15.5V20h14v-4.5"/>',
  cal: '<rect x="4" y="5" width="16" height="15" rx="2.5"/><path d="M4 10h16M8.5 3v4M15.5 3v4"/>',
  trash: '<path d="M5 7h14M10 7V4.5h4V7M7 7l1 13h8l1-13"/>',
  flag: '<path d="M6 21V4"/><path d="M6 4.5h10.5l-2 4 2 4H6"/>',
  info: '<circle cx="12" cy="12" r="8.5"/><path d="M12 11v5.5M12 7.8v.2"/>',
};
const ic = (path, color) => `<span class="row-ic" style="background:${color}"><svg viewBox="0 0 24 24" aria-hidden="true">${path}</svg></span>`;
const COL = { red: '#C0392B', ochre: '#B9822F', ink: '#1F4FA3', green: '#2B7A37', teal: '#2F7F86', gray: '#8F897C' };

function ring(frac, label, fs = 24) {
  const r = 30, c = 2 * Math.PI * r, f = Math.max(0, Math.min(1, frac || 0));
  return `<svg class="ring" viewBox="0 0 76 76" aria-hidden="true"><circle class="track" cx="38" cy="38" r="${r}"/>`
    + `<circle class="val" cx="38" cy="38" r="${r}" stroke-dasharray="${c.toFixed(2)}" stroke-dashoffset="${c.toFixed(2)}" data-to="${(c * (1 - f)).toFixed(2)}" transform="rotate(-90 38 38)"/>`
    + `<text x="38" y="${(38 + fs * 0.35).toFixed(1)}" text-anchor="middle" style="font-size:${fs}px">${esc(label)}</text></svg>`;
}
function animateRings() {
  const els = document.querySelectorAll('.ring .val[data-to]');
  if (!els.length) return;
  const go = () => els.forEach((el) => { el.style.strokeDashoffset = el.dataset.to; el.removeAttribute('data-to'); });
  if (RM.matches) { els.forEach((el) => { el.style.transition = 'none'; }); go(); } else requestAnimationFrame(() => requestAnimationFrame(go));
}

/* ——— Rysowanie ——— */
function setNav({ title = '', left = '', right = '', always = false, isRun = false, center = null } = {}) {
  const nav = $('#nav');
  nav.className = 'nav' + (always ? ' always' : '') + (isRun ? ' run' : '');
  nav.innerHTML = `<div class="nav-l">${left}</div>${center ?? `<div class="nav-title">${esc(title)}</div>`}<div class="nav-r">${right}</div>`;
  onScroll();
}
function setMain(html) {
  const dir = ui.dir; ui.dir = null;
  const cls = { push: 'in-push', pop: 'in-pop', tab: 'in-fade', next: 'in-next', up: 'in-up' }[dir] || '';
  $('#main').innerHTML = `<div class="view ${cls}">${html}</div>`;
  if (dir === 'pop') window.scrollTo(0, ui.popScroll || 0);
  else if (dir) window.scrollTo(0, 0);
  animateRings();
}
function setBar(html) {
  const b = $('#bar');
  if (!html) { b.classList.add('hidden'); b.innerHTML = ''; return; }
  b.classList.remove('hidden');
  b.innerHTML = `<div class="bar-in">${html}</div>`;
}
function onScroll() { $('#nav').classList.toggle('scrolled', window.scrollY > 34); }
function render() {
  document.body.classList.toggle('running', !!run);
  if (run) return renderRun();
  stopTimer();
  setBar('');
  const top = ui.stack[ui.stack.length - 1];
  if (top) VIEWS[top.v](top); else TABS[ui.tab]();
  document.querySelectorAll('#tabbar button').forEach((b) => {
    const on = b.dataset.tab === ui.tab;
    b.classList.toggle('on', on);
    if (on) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current');
  });
}

/* ——— Karta „Dziś” ——— */
function quickPlan() {
  const qs = pickQuestions(pack.questions, QUICK_Q, QUICK_DUE);
  let rev = 0, nw = 0, ahead = 0;
  for (const q of qs) { const k = kq(q.id); if (isNew(k)) nw++; else if (isDue(k)) rev++; else ahead++; }
  return { rev, nw, ahead, cs: pickCards(pack.cards, QUICK_C).length, total: qs.length };
}
function streak() {
  let t = today(), n = 0;
  if (!prog.days[keyOf(t)]?.n) t--;
  while (prog.days[keyOf(t)]?.n) { n++; t--; }
  return n;
}
function renderToday() {
  const d = new Date(), left = examDay() - today();
  setNav({ title: 'Dziś' });
  let hero;
  const st = stats();
  const mastFrac = st.n ? st.m / st.n : 0;
  if (left > 0) {
    hero = `<div class="hero">${ring(mastFrac, String(left))}<div><div class="hero-big">${left} ${plural(left, 'dzień', 'dni', 'dni')} do sesji</div>`
      + `<div class="hero-sub">${longDate(settings.examDate)}${pack ? `<br>Opanowane ${st.m} z ${st.n}` : ''}</div></div></div>`;
  } else if (left === 0) {
    hero = `<div class="hero">${ring(mastFrac, '0')}<div><div class="hero-big">Sesja dziś</div><div class="hero-sub">Powodzenia!</div></div></div>`;
  } else {
    hero = `<div class="hero">${ring(mastFrac, '–')}<div><div class="hero-big">Sesja minęła</div><div class="hero-sub">Nowa data: Ustawienia</div></div></div>`;
  }
  let main = '';
  if (!pack) {
    main = `<button class="btn btn-primary btn-big" data-a="pick-file"><span class="b1">Wczytaj pytania</span><span class="b2">Plik z iCloud Drive</span></button>`;
  } else {
    const p = quickPlan();
    const parts = [];
    if (p.rev) parts.push(`${p.rev} ${plural(p.rev, 'powtórka', 'powtórki', 'powtórek')}`);
    if (p.nw) parts.push(`${p.nw} ${plural(p.nw, 'nowe', 'nowe', 'nowych')}`);
    if (p.cs) parts.push(nc(p.cs));
    const sub = !p.rev && !p.nw ? 'Wszystko powtórzone · na zapas' : parts.join(' · ');
    main = `<button class="btn btn-primary btn-big" data-a="quick"><span class="b1">Szybkie 10 min</span><span class="b2">${esc(sub)}</span></button>`;
    const weak = stats().weak + weakCards().length;
    const dueCards = pack.cards.filter((c) => isDue(kc(c.id))).length;
    const newCards = pack.cards.filter((c) => isNew(kc(c.id))).length;
    const lastEx = prog.exams[prog.exams.length - 1];
    main += `<div class="sec-h">Nauka</div><div class="group">`
      + `<button class="row" data-a="mistakes">${ic(I.redo, COL.red)}<span class="row-main"><span class="row-t">Powtórki błędów</span><span class="row-s">${weak ? 'Pytania, które ostatnio poszły źle' : 'Brak pomyłek'}</span></span>${weak ? `<span class="badge">${weak}</span>` : ''}${I.chev}</button>`
      + testsRow()
      + `<button class="row" data-a="cards">${ic(I.cards, COL.ochre)}<span class="row-main"><span class="row-t">Fiszki</span><span class="row-s">${dueCards ? `${dueCards} do powtórki` : newCards ? `${newCards} ${plural(newCards, 'nowa', 'nowe', 'nowych')}` : 'Wszystkie powtórzone'}</span></span>${I.chev}</button>`
      + `<button class="row" data-a="exam-setup">${ic(I.timer, COL.ink)}<span class="row-main"><span class="row-t">Egzamin próbny</span><span class="row-s">${lastEx ? `Ostatnio ${Math.round(lastEx.ok / lastEx.n * 100)}% · ${longDate(lastEx.d, false)}` : 'Na czas, wynik na końcu'}</span></span>${I.chev}</button>`
      + `</div>`;
  }
  // tydzień
  const t = today(), mon = t - ((d.getDay() + 6) % 7);
  const letters = ['P', 'W', 'Ś', 'C', 'P', 'S', 'N'];
  let week = '';
  for (let i = 0; i < 7; i++) {
    const n = mon + i, on = !!prog.days[keyOf(n)]?.n;
    week += `<div class="wd${on ? ' on' : ''}${n === t ? ' today' : ''}"><span>${letters[i]}</span><i></i></div>`;
  }
  const td = prog.days[dayKey()], s = streak();
  const todayTxt = td?.n ? `Dziś: ${td.n} ${plural(td.n, 'odpowiedź', 'odpowiedzi', 'odpowiedzi')} · ${Math.max(1, Math.round(td.s / 60))} min` : 'Dziś: jeszcze nic';
  const html = `<h1 class="title-lg">Dziś</h1><p class="lede">${WEEKDAYS[d.getDay()]}, ${longDate(dayKey(), false)}</p>${hero}${main}`
    + `<div class="sec-h">Ten tydzień</div><div class="group"><div class="week" aria-label="Dni nauki w tym tygodniu">${week}</div>`
    + `<div class="week-foot"><span>${todayTxt}</span><span>${s ? `${s} ${plural(s, 'dzień', 'dni', 'dni')} z rzędu` : ''}</span></div></div>`;
  setMain(html);
}

function testsRow(subj) {
  const n = testQs(subj).length;
  if (!n) return '';
  const st = stats(subj, null, 'test');
  const sub = `${nq(n)} · opanowane ${st.m}${st.due ? ` · ${st.due} do powtórki` : ''}`;
  return `<button class="row" data-a="tests"${subj ? ` data-s="${esc(subj)}"` : ''}>${ic(I.flag, COL.green)}<span class="row-main"><span class="row-t">Pytania z testów</span><span class="row-s">${sub}</span></span>${I.chev}</button>`;
}

/* ——— Karta „Przedmioty” ——— */
function renderSubjects() {
  setNav({ title: 'Przedmioty' });
  let html = '<h1 class="title-lg">Przedmioty</h1><div style="height:12px"></div>';
  if (!pack) {
    html += `<div class="empty"><svg viewBox="0 0 24 24">${I.book}</svg><b>Brak pytań</b>Wczytaj pakiet w Ustawieniach.</div>`;
    return setMain(html);
  }
  for (const s of pack.subjects) {
    const st = stats(s.id);
    const pct = st.n ? Math.round(st.m / st.n * 100) : 0;
    html += `<div class="group" style="margin-bottom:12px"><button class="subj" data-a="open-subject" data-id="${esc(s.id)}">`
      + `<div class="subj-name">${esc(s.name)}</div><div class="bar-track"><div class="bar-fill" style="width:${pct}%"></div></div>`
      + `<div class="subj-meta"><span>Opanowane ${st.m} z ${st.n}</span><span>${st.due ? `${st.due} do powtórki` : st.fresh ? `${st.fresh} ${plural(st.fresh, 'nowe', 'nowe', 'nowych')}` : ''}</span></div></button></div>`;
  }
  html += '<p class="sec-f">Opanowane: dobrze co najmniej 3 razy z rzędu.</p>';
  setMain(html);
}
function viewSubject(v) {
  const s = S.get(v.id);
  if (!s) { ui.stack = []; return render(); }
  setNav({ title: s.name, left: backBtn('Przedmioty') });
  const st = stats(s.id);
  const lessons = Object.keys(s.lessons);
  for (const q of pack.questions) if (q.subject === s.id && !lessons.includes(q.lesson)) lessons.push(q.lesson);
  let rows = '';
  for (const les of lessons) {
    const ls = stats(s.id, les);
    const ncards = pack.cards.filter((c) => c.subject === s.id && c.lesson === les).length;
    const nt = stats(s.id, les, 'test').n;
    const hasNote = N.has(s.id + '|' + les);
    if (!ls.n && !ncards && !hasNote) continue;
    rows += `<button class="row" data-a="open-lesson" data-s="${esc(s.id)}" data-l="${esc(les)}"><span class="row-main"><span class="row-t">${esc(lessonLabel(les))}${lessonName(s.id, les) ? ' · ' + esc(lessonName(s.id, les)) : ''}</span>`
      + `<span class="row-s">${hasNote ? 'Notatka · ' : ''}${nq(ls.n)}${nt && nt < ls.n ? ` (${nt} z testu)` : ''}${ncards ? ' · ' + nc(ncards) : ''} · opanowane ${ls.m}</span></span>${I.chev}</button>`;
  }
  const html = `<h1 class="title-lg">${esc(s.name)}</h1><div style="height:12px"></div>`
    + `<div class="stat3"><div class="stat"><b class="num">${st.m}</b><span>opanowane</span></div><div class="stat"><b class="num">${st.due}</b><span>do powtórki</span></div><div class="stat"><b class="num">${st.fresh}</b><span>nowe</span></div></div>`
    + `<div class="actions"><button class="btn btn-tint" data-a="learn" data-s="${esc(s.id)}"><svg viewBox="0 0 24 24">${I.book}</svg>Ucz się</button>`
    + `<button class="btn btn-tint" data-a="cards" data-s="${esc(s.id)}"><svg viewBox="0 0 24 24">${I.cards}</svg>Fiszki</button>`
    + `<button class="btn btn-tint" data-a="exam-setup" data-s="${esc(s.id)}"><svg viewBox="0 0 24 24">${I.timer}</svg>Egzamin</button></div>`
    + (testQs(s.id).length ? `<div class="sec-h">Twoje testy</div><div class="group">${testsRow(s.id)}</div>` : '')
    + `<div class="sec-h">Lekcje</div><div class="group noicon">${rows || '<div class="row"><span class="row-s">Brak lekcji</span></div>'}</div>`;
  setMain(html);
}
function viewLesson(v) {
  const s = S.get(v.s);
  if (!s) { ui.stack = []; return render(); }
  setNav({ title: lessonLabel(v.l), left: backBtn(s.name.length <= 14 ? s.name : 'Wstecz') });
  const qs = pack.questions.filter((q) => q.subject === v.s && q.lesson === v.l);
  const cs = pack.cards.filter((c) => c.subject === v.s && c.lesson === v.l);
  let html = `<h1 class="title-lg">${esc(lessonLabel(v.l))}</h1>${lessonName(v.s, v.l) ? `<p class="lede">${esc(lessonName(v.s, v.l))}</p>` : ''}`
    + `<div class="btn-row" style="margin:0 16px">${qs.length ? `<button class="btn btn-primary" data-a="learn" data-s="${esc(v.s)}" data-l="${esc(v.l)}">Ucz się · ${qs.length}</button>` : ''}`
    + `${cs.length ? `<button class="btn btn-tint" data-a="cards" data-s="${esc(v.s)}" data-l="${esc(v.l)}">Fiszki · ${cs.length}</button>` : ''}</div>`;
  const note = N.get(v.s + '|' + v.l);
  if (note) html += `<div class="sec-h">Notatka</div><article class="note">${mdLite(note.text)}</article>`;
  const groups = [['Pytania z testów', qs.filter(isTest)], ['Pytania z notatek', qs.filter((q) => !isTest(q))]];
  for (const [head, list] of groups) {
    if (!list.length) continue;
    html += `<div class="sec-h">${head} · ${list.length}</div>`;
    for (const q of list) {
      const corr = new Set(q.correct);
      html += `<div class="browse"><div class="browse-q">${esc(q.q)}</div><ul>${q.options.map((o, i) => `<li class="${corr.has(i) ? 'c' : ''}">${esc(o)}</li>`).join('')}</ul>`
        + `${q.explain || q.confidence ? `<div class="ex">${q.confidence ? '<span class="pill warn">Klucz niepewny</span> ' : ''}${esc(q.explain || '')}</div>` : ''}</div>`;
    }
  }
  if (cs.length) {
    html += '<div class="sec-h">Fiszki</div>';
    for (const c of cs) html += `<div class="browse"><div class="browse-q">${esc(c.front)}</div><div class="ex" style="border:0;padding-top:0;margin-top:6px">${esc(c.back)}</div></div>`;
  }
  setMain(html);
}
const backBtn = (label) => `<button class="nav-btn" data-a="back" aria-label="Wstecz: ${esc(label)}">${I.back}<span>${esc(label)}</span></button>`;

/* Notatka lekcji: akapity, listy (- , 1. ) i pogrubienia (**…**); „Zapamiętaj” wyróżnione */
function mdLite(src) {
  const inl = (t) => esc(t).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>');
  let html = '', list = null;
  const close = () => { if (list) { html += `</${list}>`; list = null; } };
  for (const raw of String(src).split('\n')) {
    const line = raw.trim();
    let m;
    if (!line) { close(); continue; }
    if ((m = line.match(/^[-*] (.*)/))) { if (list !== 'ul') { close(); html += '<ul>'; list = 'ul'; } html += `<li>${inl(m[1])}</li>`; continue; }
    if ((m = line.match(/^\d+\. (.*)/))) { if (list !== 'ol') { close(); html += '<ol>'; list = 'ol'; } html += `<li>${inl(m[1])}</li>`; continue; }
    close();
    html += `<p${/^\*\*Zapamiętaj/.test(line) ? ' class="keep"' : ''}>${inl(line)}</p>`;
  }
  close();
  return html;
}

/* ——— Karta „Ustawienia” ——— */
function renderSettings() {
  setNav({ title: 'Ustawienia' });
  const packRow = pack
    ? `<div class="row">${ic(I.doc, COL.ink)}<span class="row-main"><span class="row-t">Pakiet</span><span class="row-s">${nq(pack.questions.length)} · ${nc(pack.cards.length)}${pack.notes && pack.notes.length ? ` · ${pack.notes.length} ${plural(pack.notes.length, 'notatka', 'notatki', 'notatek')}` : ''}${pack.built ? ` · z ${longDate(pack.built, false)}` : ''}</span></span></div>`
    : `<div class="row">${ic(I.doc, COL.gray)}<span class="row-main"><span class="row-t">Brak pakietu</span></span></div>`;
  const html = '<h1 class="title-lg">Ustawienia</h1>'
    + `<div class="sec-h">Pytania</div><div class="group">${packRow}`
    + `<button class="row row-accent" data-a="pick-file">${ic(I.down, COL.ink)}<span class="row-main"><span class="row-t">${pack ? 'Wczytaj nowy pakiet' : 'Wczytaj pakiet'}</span></span></button></div>`
    + `<p class="sec-f">Plik question-pack.json: iCloud Drive › 789 › learning › projects › study-prep › pack</p>`
    + `<div class="sec-h">Sesja</div><div class="group"><label class="row">${ic(I.cal, COL.red)}<span class="row-main"><span class="row-t">Data sesji</span></span>`
    + `<input type="date" class="row-date" id="exam-date" value="${esc(settings.examDate)}" aria-label="Data sesji"></label></div>`
    + `<div class="sec-h">Postęp</div><div class="group">`
    + `<button class="row" data-a="export">${ic(I.up, COL.green)}<span class="row-main"><span class="row-t">Zapisz kopię</span></span>${I.chev}</button>`
    + `<button class="row" data-a="pick-file">${ic(I.down, COL.teal)}<span class="row-main"><span class="row-t">Przywróć z kopii</span></span>${I.chev}</button>`
    + `<button class="row row-danger" data-a="reset">${ic(I.trash, COL.red)}<span class="row-main"><span class="row-t">Wyzeruj postęp</span></span></button></div>`
    + `<div class="sec-h">O aplikacji</div><div class="group"><button class="row" data-a="check-update">${ic(I.info, COL.gray)}<span class="row-main"><span class="row-t">Wersja</span></span><span class="row-v num">${VERSION}</span></button></div>`
    + '<p class="sec-f">Działa bez internetu. Pytania i postęp są tylko na tym iPhonie.</p>';
  setMain(html);
}

const TABS = { today: renderToday, subjects: renderSubjects, settings: renderSettings };
const VIEWS = { subject: viewSubject, lesson: viewLesson };

/* ——— Sesja nauki ——— */
function saveRun() { save(K.run, run); }
function startRun(kind, opts = {}) {
  if (!pack) return pickFile();
  const subj = opts.subject || null, les = opts.lesson || null;
  const f = (x) => (!subj || x.subject === subj) && (!les || x.lesson === les);
  const qs = pack.questions.filter(f), cs = pack.cards.filter(f);
  let items = [], title = '';
  if (kind === 'quick') {
    items = shuffle(pickQuestions(qs, QUICK_Q, QUICK_DUE)).map((q) => ({ t: 'q', id: q.id }));
    pickCards(cs, QUICK_C).forEach((c, i) => items.splice(Math.min(items.length, 3 + i * 4), 0, { t: 'c', id: c.id }));
    title = 'Szybkie 10 min';
  } else if (kind === 'mistakes') {
    items = qs.filter((q) => isWeak(kq(q.id))).sort(byDue(kq)).slice(0, 15).map((q) => ({ t: 'q', id: q.id }));
    cs.filter((c) => isWeak(kc(c.id))).slice(0, 5).forEach((c) => items.push({ t: 'c', id: c.id }));
    title = 'Powtórki błędów';
    if (!items.length) return toast('Brak pomyłek do powtórki');
  } else if (kind === 'tests') {
    items = shuffle(pickQuestions(qs.filter(isTest), QUICK_Q, QUICK_Q)).map((q) => ({ t: 'q', id: q.id }));
    title = 'Pytania z testów';
  } else if (kind === 'learn') {
    items = (les ? qs : shuffle(pickQuestions(qs, QUICK_Q, QUICK_DUE))).map((q) => ({ t: 'q', id: q.id }));
    title = les ? lessonLabel(les) : (S.get(subj)?.name || 'Nauka');
  } else if (kind === 'cards') {
    items = (les ? cs : pickCards(cs, 15)).map((c) => ({ t: 'c', id: c.id }));
    title = 'Fiszki';
    if (!items.length) return toast(cs.length ? 'Fiszki powtórzone — wrócą jutro' : 'Brak fiszek');
  }
  if (!items.length) return toast('Brak pytań');
  closeSheet(true);
  run = { kind, title, items, i: 0, started: Date.now(), last: Date.now(), secs: 0, log: [], again: {}, sel: [], checked: false, flipped: false };
  saveRun();
  ui.dir = 'up';
  window.scrollTo(0, 0);
  render();
}
function elapsed() { const s = Math.min((Date.now() - run.last) / 1000, 180); run.last = Date.now(); run.secs += s; return s; }
function runNav() {
  const done = run.kind === 'exam' ? run.i : run.i + (run.checked || run.finished ? 1 : 0);
  const total = run.items.length;
  const pct = Math.round(Math.min(done / total, 1) * 100);
  const center = run.kind === 'exam'
    ? `<div class="run-timer num" id="timer" role="timer" aria-label="Pozostały czas"></div>`
    : `<div class="run-head"><div class="run-prog" role="progressbar" aria-valuemin="0" aria-valuemax="${total}" aria-valuenow="${done}"><i style="width:${pct}%"></i></div></div>`;
  setNav({
    isRun: true, always: true, center,
    left: `<button class="nav-btn" data-a="quit" aria-label="Zakończ">${I.close}</button>`,
    right: `<span class="run-count num">${Math.min(run.i + 1, total)}/${total}</span>`,
  });
}
function renderRun() {
  if (run.kind === 'exam') return run.finished ? renderExamResult() : renderExamQ();
  if (run.finished) return renderRunDone();
  const it = run.items[run.i];
  runNav();
  if (it.t === 'q') renderQ(it); else renderCard(it);
}
function optsHtml(q, sel, reveal) {
  const corr = new Set(q.correct);
  return q.options.map((o, i) => {
    let cls = '';
    if (reveal) cls = corr.has(i) ? (sel.has(i) ? 'ok-sel' : 'ok-miss') : (sel.has(i) ? 'bad-sel' : 'dim');
    else if (sel.has(i)) cls = 'sel';
    const mark = reveal && !corr.has(i) && sel.has(i) ? I.x : I.check;
    const tag = reveal && corr.has(i) && !sel.has(i) ? '<span class="opt-tag">brakowało</span>' : '';
    return `<button class="opt ${cls}" data-a="opt" data-i="${i}" role="checkbox" aria-checked="${sel.has(i)}"${reveal ? ' aria-disabled="true"' : ''}>`
      + `<span class="mk"><svg viewBox="0 0 16 16" aria-hidden="true">${mark}</svg></span><span class="opt-txt">${esc(o)}</span>${tag}</button>`;
  }).join('');
}
function renderQ(it) {
  const q = Q.get(it.id), s = S.get(q.subject);
  const sel = new Set(run.sel), k = kq(q.id);
  const pills = (it.again ? '<span class="pill again">Jeszcze raz</span>' : !run.checked && !isNew(k) ? '<span class="pill">Powtórka</span>' : '')
    + (isTest(q) ? PILL_TEST : '') + (q.confidence ? '<span class="pill warn">Klucz niepewny</span>' : '');
  let after = '';
  if (run.checked) {
    const corr = new Set(q.correct);
    const ok = run.lastOk;
    const missOnly = !ok && [...sel].every((i) => corr.has(i));
    after = `<div class="verdict ${ok ? 'ok' : 'bad'} in-up">${ok ? I.okc : missOnly ? I.halfc : I.badc}<span>${ok ? 'Dobrze' : missOnly ? 'Niepełna odpowiedź' : 'Źle'}</span></div>`
      + (q.explain ? `<div class="explain in-up" style="animation-delay:60ms">${esc(q.explain)}</div>` : '');
  }
  setMain(`<div class="q-wrap"><div class="q-meta"><span>${esc(s?.name || '')} · ${esc(lessonLabel(q.lesson))}</span>${pills}</div>`
    + `<div class="q-text">${esc(q.q)}</div><div class="q-hint">Zaznacz wszystkie poprawne odpowiedzi</div>`
    + `<div class="opts">${optsHtml(q, sel, run.checked)}</div>${after}</div>`);
  const last = run.i === run.items.length - 1;
  setBar(run.checked
    ? `<button class="btn btn-primary" data-a="next">${last ? 'Zakończ' : 'Dalej'}</button>`
    : `<button class="btn btn-primary" data-a="check" ${sel.size ? '' : 'disabled'}>Sprawdź</button>`);
}
function renderCard(it) {
  const c = C.get(it.id);
  const pills = it.again ? '<span class="pill again">Jeszcze raz</span>' : !isNew(kc(c.id)) ? '<span class="pill">Powtórka</span>' : '';
  setMain(`<div class="q-wrap"><div class="q-meta"><span>Fiszka · ${esc(lessonLabel(c.lesson))}</span>${pills}</div></div>`
    + `<div class="fc-wrap"><div class="fc${run.flipped ? ' flipped' : ''}" id="fc" data-a="flip" role="button" aria-label="Odwróć fiszkę">`
    + `<div class="fc-stamp yes">Umiem</div><div class="fc-stamp no">Nie umiem</div><div class="fc-inner">`
    + `<div class="fc-face fc-front"><div class="fc-label">Pojęcie</div><div class="fc-front-t">${esc(c.front)}</div><div class="fc-tap">Stuknij, aby odwrócić</div></div>`
    + `<div class="fc-face fc-back"><div class="fc-back-h">${esc(c.front)}</div><div class="fc-back-t">${esc(c.back)}</div><div class="fc-tap">‹ Nie umiem · Umiem ›</div></div>`
    + `</div></div></div>`);
  cardBar();
  bindCardDrag();
}
function cardBar() {
  setBar(run.flipped
    ? '<button class="btn btn-danger" data-a="rate" data-ok="0">Nie umiem</button><button class="btn btn-ok" data-a="rate" data-ok="1">Umiem</button>'
    : '<button class="btn btn-primary" data-a="flip">Pokaż odpowiedź</button>');
}
function bindCardDrag() {
  const fc = $('#fc');
  if (!fc) return;
  let x0 = 0, y0 = 0, dx = 0, drag = false, pid = null;
  const stamps = (v) => { fc.querySelector('.yes').style.opacity = Math.min(1, Math.max(0, v)); fc.querySelector('.no').style.opacity = Math.min(1, Math.max(0, -v)); };
  fc.addEventListener('pointerdown', (e) => {
    if (!run || !run.flipped) return;
    pid = e.pointerId; x0 = e.clientX; y0 = e.clientY; dx = 0; drag = false;
    fc.classList.remove('back');
  });
  fc.addEventListener('pointermove', (e) => {
    if (e.pointerId !== pid) return;
    dx = e.clientX - x0;
    if (!drag) {
      if (Math.abs(dx) > 10 && Math.abs(dx) > Math.abs(e.clientY - y0)) { drag = true; try { fc.setPointerCapture(pid); } catch (err) { /* bez przechwycenia */ } }
      else return;
    }
    fc.style.transform = `translateX(${dx}px) rotate(${dx / 24}deg)`;
    stamps(dx / 90);
  });
  const end = (e) => {
    if (e.pointerId !== pid) return;
    pid = null;
    if (!drag) return;
    ui.ignoreClickUntil = Date.now() + 400;
    if (Math.abs(dx) > 90) {
      const dir = Math.sign(dx);
      fc.classList.add('leaving');
      fc.style.transform = `translateX(${dir * window.innerWidth * 1.1}px) rotate(${dir * 16}deg)`;
      fc.style.opacity = '0';
      setTimeout(() => rateCard(dir > 0), RM.matches ? 0 : 240);
    } else {
      fc.classList.add('back');
      fc.style.transform = '';
      stamps(0);
    }
  };
  fc.addEventListener('pointerup', end);
  fc.addEventListener('pointercancel', end);
}
function checkQ() {
  const it = run.items[run.i], q = Q.get(it.id);
  if (!run.sel.length || run.checked) return;
  const ok = run.sel.length === q.correct.length && q.correct.every((i) => run.sel.includes(i));
  grade(kq(q.id), ok, elapsed());
  run.log.push({ t: 'q', id: q.id, ok, sel: run.sel.slice(), again: !!it.again });
  if (!ok && !run.again[q.id]) {
    run.again[q.id] = 1;
    run.items.splice(Math.min(run.items.length, run.i + 4), 0, { t: 'q', id: q.id, again: true });
  }
  run.checked = true; run.lastOk = ok;
  saveRun();
  render();
  const ex = document.querySelector('.explain') || document.querySelector('.verdict');
  if (ex) ex.scrollIntoView({ block: 'nearest', behavior: RM.matches ? 'auto' : 'smooth' });
}
function rateCard(ok) {
  if (!run || run.finished) return;
  const it = run.items[run.i];
  if (it.t !== 'c') return;
  grade(kc(it.id), ok, elapsed());
  run.log.push({ t: 'c', id: it.id, ok, again: !!it.again });
  if (!ok && !run.again['c:' + it.id]) {
    run.again['c:' + it.id] = 1;
    run.items.splice(Math.min(run.items.length, run.i + 4), 0, { t: 'c', id: it.id, again: true });
  }
  nextItem();
}
function nextItem() {
  run.i++; run.sel = []; run.checked = false; run.flipped = false; run.lastOk = undefined; run.last = Date.now();
  if (run.i >= run.items.length) { run.finished = true; run.i = run.items.length - 1; ui.dir = 'up'; }
  else ui.dir = 'next';
  saveRun();
  render();
}
function resItem(q, sel, ok, key) {
  const open = !!ui.open[key], corr = new Set(q.correct), s = new Set(sel || []);
  const icon = ok ? `<span style="color:var(--ok)">${I.okc}</span>` : `<span style="color:var(--bad)">${I.badc}</span>`;
  return `<div class="res-item" role="button" tabindex="0" aria-expanded="${open}" data-a="res-toggle" data-k="${esc(key)}"><div class="res-top">${icon}<div class="res-q">${isTest(q) ? PILL_TEST + ' ' : ''}${esc(q.q)}</div></div>`
    + (open ? `<div class="res-body"><ul>${q.options.map((o, i) => `<li class="${corr.has(i) ? 'c' : s.has(i) ? 'w' : ''}">${esc(o)}</li>`).join('')}</ul>${q.explain ? `<div class="ex">${esc(q.explain)}</div>` : ''}</div>` : '')
    + '</div>';
}
function renderRunDone() {
  const first = run.log.filter((l) => !l.again);
  const n = first.length, ok = first.filter((l) => l.ok).length;
  const mins = Math.max(1, Math.round(run.secs / 60));
  setNav({ title: run.title, always: true });
  const wrongQ = first.filter((l) => l.t === 'q' && !l.ok);
  const wrongC = first.filter((l) => l.t === 'c' && !l.ok);
  let html = `<div class="done">${ring(n ? ok / n : 0, `${n ? Math.round(ok / n * 100) : 0}%`, 19)}`
    + `<h2>${n && ok === n ? 'Bezbłędnie!' : 'Gotowe'}</h2><p>${ok} z ${n} dobrze · ${mins} min</p></div>`;
  if (wrongQ.length || wrongC.length) {
    html += '<div class="sec-h">Do powtórki</div><div class="res">';
    for (const l of wrongQ) { const q = Q.get(l.id); if (q) html += resItem(q, l.sel, false, 'd:' + l.id); }
    for (const l of wrongC) { const c = C.get(l.id); if (c) html += `<div class="res-item"><div class="res-top"><span style="color:var(--bad)">${I.badc}</span><div class="res-q">${esc(c.front)}</div></div><div class="res-body ex">${esc(c.back)}</div></div>`; }
    html += '</div><p class="sec-f">Wrócą w Powtórkach błędów.</p>';
  }
  setMain(html);
  setBar('<button class="btn btn-tint" data-a="again-quick">Jeszcze 10 min</button><button class="btn btn-primary" data-a="done">Gotowe</button>');
}

/* ——— Egzamin próbny ——— */
function examSheet() {
  const subjects = pack.subjects;
  const hasTests = testQs(ui.exam.subject).length > 0;
  if (!hasTests) ui.exam.src = 'all';
  const avail = pack.questions.filter((q) => (!ui.exam.subject || q.subject === ui.exam.subject) && srcOk(q, ui.exam.src)).length;
  const opts = [10, 20, 30].filter((n) => n <= avail);
  if (!opts.length && avail) opts.push(avail);
  if (!opts.includes(ui.exam.n)) ui.exam.n = opts.includes(20) ? 20 : opts[opts.length - 1];
  const chips = subjects.length > 1
    ? `<div class="lbl">Przedmiot</div><div class="chips"><button class="chip${!ui.exam.subject ? ' on' : ''}" data-a="exam-subj" data-s="">Wszystkie</button>${subjects.map((s) => `<button class="chip${ui.exam.subject === s.id ? ' on' : ''}" data-a="exam-subj" data-s="${esc(s.id)}">${esc(s.name)}</button>`).join('')}</div>`
    : '';
  const srcSeg = hasTests
    ? `<div class="lbl">Pytania</div><div class="seg" role="radiogroup">${[['all', 'Wszystkie'], ['test', 'Z testów'], ['note', 'Z notatek']].map(([k, t]) => `<button role="radio" aria-checked="${ui.exam.src === k}" class="${ui.exam.src === k ? 'on' : ''}" data-a="exam-src" data-src="${k}">${t}</button>`).join('')}</div>`
    : '';
  return `<h3>Egzamin próbny</h3><p>Wynik i odpowiedzi na końcu, jak na sesji. Minuta na pytanie.</p>${chips}${srcSeg}`
    + `<div class="lbl">Liczba pytań</div><div class="seg" role="radiogroup">${opts.map((n) => `<button role="radio" aria-checked="${ui.exam.n === n}" class="${ui.exam.n === n ? 'on' : ''}" data-a="exam-n" data-n="${n}">${n}</button>`).join('')}</div>`
    + `<div style="height:20px"></div><button class="btn btn-primary" data-a="exam-go" ${avail ? '' : 'disabled'}>Zacznij · ${ui.exam.n || 0} min</button>`
    + '<button class="btn btn-plain" data-a="sheet-close">Anuluj</button>';
}
function startExam() {
  const qs = pack.questions.filter((q) => (!ui.exam.subject || q.subject === ui.exam.subject) && srcOk(q, ui.exam.src));
  const pick = shuffle(qs.slice()).slice(0, ui.exam.n);
  if (!pick.length) return;
  closeSheet(true);
  run = { kind: 'exam', title: 'Egzamin próbny', items: pick.map((q) => ({ t: 'q', id: q.id })), i: 0, ans: {}, started: Date.now(), limit: pick.length * 60, subject: ui.exam.subject };
  saveRun();
  ui.dir = 'up';
  window.scrollTo(0, 0);
  render();
}
function examLeft() { return run.limit - (Date.now() - run.started) / 1000; }
function tick() {
  if (!run || run.kind !== 'exam' || run.finished) return stopTimer();
  const left = examLeft(), el = $('#timer');
  if (el) { el.textContent = mmss(left); el.classList.toggle('low', left <= 60); }
  if (left <= 0) finishExam(true);
}
function startTimer() { if (!ui.timer) ui.timer = setInterval(tick, 1000); tick(); }
function stopTimer() { if (ui.timer) { clearInterval(ui.timer); ui.timer = 0; } }
function renderExamQ() {
  runNav();
  const it = run.items[run.i], q = Q.get(it.id);
  const sel = new Set(run.ans[q.id] || []);
  setMain(`<div class="q-wrap"><div class="q-meta"><span>Pytanie ${run.i + 1} z ${run.items.length}</span></div>`
    + `<div class="q-text">${esc(q.q)}</div><div class="q-hint">Zaznacz wszystkie poprawne odpowiedzi</div><div class="opts">${optsHtml(q, sel, false)}</div></div>`);
  const last = run.i === run.items.length - 1;
  setBar(`<button class="btn btn-tint btn-sq" data-a="exam-prev" aria-label="Poprzednie pytanie" ${run.i ? '' : 'disabled'}><svg viewBox="0 0 24 24">${'<path d="M15 4.5L7.5 12 15 19.5"/>'}</svg></button>`
    + (last ? '<button class="btn btn-primary" data-a="exam-finish">Zakończ</button>' : '<button class="btn btn-primary" data-a="exam-next">Dalej</button>'));
  startTimer();
}
function finishExam(timeout) {
  if (!run || run.kind !== 'exam' || run.finished) return;
  stopTimer();
  closeSheet(true);
  const sec = Math.min(run.limit, (Date.now() - run.started) / 1000);
  let ok = 0;
  const per = sec / run.items.length;
  for (const it of run.items) {
    const q = Q.get(it.id), a = run.ans[it.id] || [];
    const good = a.length === q.correct.length && q.correct.every((i) => a.includes(i));
    if (good) ok++;
    grade(kq(q.id), good, per);
  }
  run.result = { ok, n: run.items.length, sec, timeout: !!timeout };
  prog.exams.push({ d: dayKey(), n: run.items.length, ok, sec: Math.round(sec), subject: run.subject || null });
  if (prog.exams.length > 50) prog.exams = prog.exams.slice(-50);
  save(K.prog, prog);
  run.finished = true;
  ui.open = {};
  saveRun();
  ui.dir = 'up';
  render();
}
function renderExamResult() {
  const r = run.result, pct = Math.round(r.ok / r.n * 100);
  setNav({ title: 'Wynik', always: true });
  let html = `<div class="done">${ring(r.ok / r.n, `${pct}%`, 19)}<h2>${r.ok} z ${r.n}</h2><p>Czas ${mmss(r.sec)}${r.timeout ? ' · koniec czasu' : ''}</p></div><div class="sec-h">Odpowiedzi</div><div class="res">`;
  for (const it of run.items) {
    const q = Q.get(it.id), a = run.ans[it.id] || [];
    const good = a.length === q.correct.length && q.correct.every((i) => a.includes(i));
    html += resItem(q, a, good, 'e:' + it.id);
  }
  html += '</div>';
  setMain(html);
  setBar((r.ok < r.n ? '<button class="btn btn-tint" data-a="retry-mistakes">Powtórz błędy</button>' : '') + '<button class="btn btn-primary" data-a="done">Gotowe</button>');
}

/* ——— Arkusze, komunikaty ——— */
function openSheet(html) {
  $('#sheet-root').innerHTML = `<div class="sheet-bg" data-a="sheet-close"></div><div class="sheet" role="dialog" aria-modal="true"><div class="grab"></div><div id="sheet-body">${html}</div></div>`;
}
function closeSheet(instant) {
  const root = $('#sheet-root');
  if (!root.firstChild) return;
  if (instant || RM.matches) { root.innerHTML = ''; return; }
  root.querySelectorAll('.sheet, .sheet-bg').forEach((el) => el.classList.add('out'));
  setTimeout(() => { if (root.querySelector('.out')) root.innerHTML = ''; }, 260);
}
function confirmSheet(title, text, btn, action, danger = true) {
  openSheet(`<h3>${esc(title)}</h3><p>${esc(text)}</p><button class="btn ${danger ? 'btn-danger' : 'btn-primary'}" data-a="${action}">${esc(btn)}</button><button class="btn btn-plain" data-a="sheet-close">Anuluj</button>`);
}
let toastT = 0;
function toast(msg) {
  const el = $('#toast');
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(toastT);
  toastT = setTimeout(() => el.classList.remove('show'), 2600);
}

/* ——— Pliki: pakiet, kopia ——— */
function pickFile() { $('#file-input').click(); }
async function onFile(e) {
  const f = e.target.files && e.target.files[0];
  e.target.value = '';
  if (!f) return;
  let data;
  try { data = JSON.parse(await f.text()); } catch (err) { return toast('To nie jest plik z pytaniami'); }
  if (data && data.format === 'aiz-pack') {
    let p;
    try { p = validatePack(data); } catch (err) { return toast(err.message); }
    const before = new Set(pack ? pack.questions.map((q) => q.id) : []);
    const added = p.questions.filter((q) => !before.has(q.id)).length;
    if (!save(K.pack, p)) return;
    pack = p; indexPack();
    if (run && run.items.some((it) => !(it.t === 'q' ? Q.has(it.id) : C.has(it.id)))) { run = null; save(K.run, null); }
    render();
    toast(before.size ? `Wczytano · nowe pytania: ${added}` : `Wczytano ${nq(p.questions.length)}`);
  } else if (data && data.format === 'aiz-backup' && data.progress && data.progress.items) {
    ui.pendingBackup = data;
    confirmSheet('Przywrócić postęp?', `Kopia z ${longDate(data.date || dayKey())}. Obecny postęp zostanie zastąpiony.`, 'Przywróć', 'restore-yes', false);
  } else toast('Wybierz question-pack.json z folderu pack');
}
function exportBackup() {
  const name = `aiz-postep-${dayKey()}.json`;
  const blob = JSON.stringify({ format: 'aiz-backup', version: VERSION, date: dayKey(), progress: prog, settings });
  const file = new File([blob], name, { type: 'application/json' });
  if (navigator.canShare && navigator.canShare({ files: [file] })) { navigator.share({ files: [file] }).catch(() => {}); return; }
  const url = URL.createObjectURL(file), a = document.createElement('a');
  a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}

/* ——— Akcje ——— */
const ACT = {
  tab(el) {
    const t = el.dataset.tab;
    if (t === ui.tab && !ui.stack.length) { window.scrollTo({ top: 0, behavior: RM.matches ? 'auto' : 'smooth' }); return; }
    ui.tab = t; ui.stack = []; ui.dir = 'tab'; render();
  },
  back() { ui.stack.pop(); ui.dir = 'pop'; ui.popScroll = ui.stack.length ? ui.stack[ui.stack.length - 1].scroll || 0 : ui.rootScroll || 0; render(); },
  'open-subject'(el) { pushView({ v: 'subject', id: el.dataset.id }); },
  'open-lesson'(el) { pushView({ v: 'lesson', s: el.dataset.s, l: el.dataset.l }); },
  quick() { startRun('quick'); },
  mistakes() { startRun('mistakes'); },
  tests(el) { startRun('tests', { subject: el.dataset.s }); },
  cards(el) { startRun('cards', { subject: el.dataset.s, lesson: el.dataset.l }); },
  learn(el) { startRun('learn', { subject: el.dataset.s, lesson: el.dataset.l }); },
  'exam-setup'(el) {
    if (!pack) return pickFile();
    ui.exam.subject = el.dataset.s || null;
    openSheet(examSheet());
  },
  'exam-subj'(el) { ui.exam.subject = el.dataset.s || null; $('#sheet-body').innerHTML = examSheet(); },
  'exam-src'(el) { ui.exam.src = el.dataset.src; $('#sheet-body').innerHTML = examSheet(); },
  'exam-n'(el) { ui.exam.n = +el.dataset.n; $('#sheet-body').innerHTML = examSheet(); },
  'exam-go'() { startExam(); },
  opt(el) {
    if (!run || run.finished) return;
    const i = +el.dataset.i;
    if (run.kind === 'exam') {
      const id = run.items[run.i].id, a = new Set(run.ans[id] || []);
      a.has(i) ? a.delete(i) : a.add(i);
      run.ans[id] = [...a].sort((x, y) => x - y);
      saveRun();
      el.classList.toggle('sel', a.has(i)); el.setAttribute('aria-checked', a.has(i));
      return;
    }
    if (run.checked) return;
    const s = new Set(run.sel);
    s.has(i) ? s.delete(i) : s.add(i);
    run.sel = [...s].sort((x, y) => x - y);
    saveRun();
    el.classList.toggle('sel', s.has(i)); el.setAttribute('aria-checked', s.has(i));
    const btn = $('#bar [data-a="check"]');
    if (btn) btn.disabled = !s.size;
  },
  check() { checkQ(); },
  next() { nextItem(); },
  flip() {
    if (!run || run.finished || run.items[run.i].t !== 'c') return;
    run.flipped = !run.flipped;
    saveRun();
    $('#fc')?.classList.toggle('flipped', run.flipped);
    cardBar();
  },
  rate(el) { rateCard(el.dataset.ok === '1'); },
  quit() {
    if (!run) return;
    if (run.kind === 'exam' && !run.finished) return confirmSheet('Przerwać egzamin?', 'Wynik nie zostanie zapisany.', 'Przerwij egzamin', 'quit-yes');
    if (!run.finished && run.log.length) { run.finished = true; ui.dir = 'up'; saveRun(); return render(); }
    ACT.done();
  },
  'quit-yes'() { closeSheet(true); ACT.done(); },
  'exam-prev'() { if (run.i > 0) { run.i--; saveRun(); ui.dir = 'pop'; ui.popScroll = 0; render(); } },
  'exam-next'() { if (run.i < run.items.length - 1) { run.i++; saveRun(); ui.dir = 'next'; render(); } },
  'exam-finish'() {
    const empty = run.items.filter((it) => !(run.ans[it.id] || []).length).length;
    confirmSheet('Zakończyć egzamin?', empty ? `Bez odpowiedzi: ${empty}. Liczą się jako błędne.` : 'Wszystkie pytania mają odpowiedź.', 'Zakończ i pokaż wynik', 'exam-finish-yes', false);
  },
  'exam-finish-yes'() { finishExam(false); },
  'res-toggle'(el) {
    const k = el.dataset.k;
    ui.open[k] = !ui.open[k];
    const y = window.scrollY;
    render();
    window.scrollTo(0, y);
  },
  done() {
    run = null; save(K.run, null); ui.open = {}; ui.dir = 'tab';
    if (ui.pendingReload) return location.reload();
    render();
  },
  'again-quick'() { run = null; save(K.run, null); startRun('quick'); },
  'retry-mistakes'() { run = null; save(K.run, null); startRun('mistakes'); },
  'pick-file'() { pickFile(); },
  export() { exportBackup(); },
  reset() { confirmSheet('Wyzerować postęp?', 'Wyniki i powtórki znikną. Pytania zostaną.', 'Wyzeruj postęp', 'reset-yes'); },
  'reset-yes'() {
    prog = { items: {}, days: {}, exams: [] }; save(K.prog, prog);
    closeSheet(); render(); toast('Postęp wyzerowany');
  },
  'restore-yes'() {
    const d = ui.pendingBackup; ui.pendingBackup = null;
    if (!d) return closeSheet();
    prog = d.progress; prog.items = prog.items || {}; prog.days = prog.days || {}; prog.exams = prog.exams || [];
    save(K.prog, prog);
    if (d.settings && d.settings.examDate) { settings.examDate = d.settings.examDate; save(K.set, settings); }
    closeSheet(); render(); toast('Postęp przywrócony');
  },
  'check-update'() {
    if (!('serviceWorker' in navigator)) return toast(`Wersja ${VERSION}`);
    toast('Sprawdzam…');
    navigator.serviceWorker.getRegistration().then((reg) => {
      if (!reg) return toast(`Wersja ${VERSION}`);
      return reg.update().then(() => toast(reg.installing || reg.waiting ? 'Pobieram nową wersję…' : 'Masz najnowszą wersję'));
    }).catch(() => toast('Brak internetu — spróbuj później'));
  },
  'sheet-close'() { closeSheet(); },
};
function pushView(v) {
  const top = ui.stack[ui.stack.length - 1];
  if (top) top.scroll = window.scrollY; else ui.rootScroll = window.scrollY;
  ui.stack.push(v); ui.dir = 'push'; render();
}

document.addEventListener('click', (e) => {
  const el = e.target.closest('[data-a]');
  if (!el || Date.now() < ui.ignoreClickUntil) return;
  if (el.disabled || el.getAttribute('aria-disabled') === 'true') return;
  const fn = ACT[el.dataset.a];
  if (fn) fn(el, e);
});
document.addEventListener('keydown', (e) => {
  const el = e.target.closest && e.target.closest('[role="button"][data-a]');
  if (el && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); el.click(); }
});
document.addEventListener('change', (e) => {
  if (e.target.id === 'file-input') onFile(e);
  if (e.target.id === 'exam-date' && /^\d{4}-\d{2}-\d{2}$/.test(e.target.value)) {
    settings.examDate = e.target.value; save(K.set, settings); toast(`Sesja: ${longDate(settings.examDate)}`);
  }
});
window.addEventListener('scroll', onScroll, { passive: true });
document.addEventListener('visibilitychange', () => {
  if (document.hidden) return;
  if (run && run.kind === 'exam' && !run.finished) return tick();
  if (!run && !$('#sheet-root').firstChild) render();      // nowy dzień = nowe liczniki
});

/* ——— Start ——— */
function normalizeRun() {
  if (!run) return;
  const broken = !pack || !Array.isArray(run.items) || run.items.some((it) => !(it.t === 'q' ? Q.has(it.id) : C.has(it.id)));
  if (broken || run.finished || (run.kind !== 'exam' && Date.now() - run.last > STALE_MS)) { run = null; save(K.run, null); return; }
  if (run.kind === 'exam' && examLeft() <= 0) finishExam(true);
}
indexPack();
normalizeRun();
render();

if ('serviceWorker' in navigator) {
  const hadController = !!navigator.serviceWorker.controller;
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('sw.js').then((reg) => reg.update().catch(() => {})).catch(() => {});
  });
  let reloading = false;
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (reloading || !hadController) return;
    if (run && !run.finished) { ui.pendingReload = true; return; }
    reloading = true;
    location.reload();
  });
}
