'use strict';
const VERSION = '/*VERSION*/', DATE = '/*DATE*/', KEY = 'hagina-v1';
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)], app = $('#app');
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
/* ---------- saved progress: only on this device ---------- */
const whole = (v, max) => Math.max(0, Math.min(max, Math.trunc(Number(v) || 0))), only = (l, ok) => Array.isArray(l) ? ok.filter(x => l.includes(x)) : [];
const clean = d => ({done: LEVELS.map((l, i) => Math.max(0, Math.min(4, Math.trunc(Number(d && Array.isArray(d.done) && d.done[i]) || 0)))), th: d && d.th === 'garden' ? 'garden' : 'train',
  ab: only(d && d.ab, Object.keys(AB)), nk: only(d && d.nk, Object.keys(NIK)), fr: [0, 1].map(i => whole(d && Array.isArray(d.fr) && d.fr[i], 12)), g: Object.fromEntries(['sort', 'build', 'quest', 'pairs'].map(k => [k, whole(d && d.g && d.g[k], 99)]))});
let D; try { D = clean(JSON.parse(localStorage.getItem(KEY))); } catch { D = clean(); }
const save = () => { if (window.Vault) Vault.changed(); try { localStorage.setItem(KEY, JSON.stringify(D)); } catch { toast('ההתקדמות לא נשמרה: אין מקום פנוי בטלפון, או שהדפדפן חוסם שמירה.'); } };
/* ---------- a personal voice file (greeting and praise by name): loaded by the parent, kept only on this device ---------- */
const VKEY = 'hagina-voice', span = c => Array.isArray(c) && c.length === 2 && c.every(Number.isFinite) && c[0] >= 0 && c[1] > c[0] && c[1] < 60;
const voiceOf = j => j && j.app === VKEY && span(j.hello) && Array.isArray(j.praise) && j.praise.length > 0 && j.praise.length < 9 && j.praise.every(span) && typeof j.audio === 'string' && j.audio.length < 1.4e6 && /^[A-Za-z0-9+/]+=*$/.test(j.audio) ? {app: VKEY, v: 1, hello: j.hello, praise: j.praise, audio: j.audio} : null;
const bytes = v => Uint8Array.from(atob(v.audio), c => c.charCodeAt(0)).buffer;
let V = null, vSaved = false; try { V = voiceOf(JSON.parse(localStorage.getItem(VKEY))); vSaved = !!V; } catch {} V = V || voiceOf(window.VOICE);
const mine = id => V && id === 'me_hello' ? ['me', ...V.hello] : V && /^me_p\d$/.test(id) && V.praise[id[4]] ? ['me', ...V.praise[id[4]]] : null;
function setVoice(v) { if (v) localStorage.setItem(VKEY, JSON.stringify(v)); else localStorage.removeItem(VKEY); vSaved = !!v; V = v || voiceOf(window.VOICE); bufs.me = null; }
/* ---------- narration ---------- */
let AC, tok = 0, cur; const bufs = {};
const load = f => bufs[f] || (bufs[f] = (f === 'me' ? Promise.resolve(V).then(bytes) : fetch(`audio/${f}.mp3`).then(r => { if (!r.ok) throw 0; return r.arrayBuffer(); })).then(b => AC.decodeAudioData(b)).catch(e => { bufs[f] = null; throw e; }));
const hush = () => { tok++; try { cur && cur.stop(); } catch {} };
const wait = ms => new Promise(r => setTimeout(r, ms));
// plays clips one after another; resolves true only if nothing interrupted it
const isLine = id => /^([gtdrLEQN]_|me_|p\d|almost|answer|same)/.test(id || '');
async function say(ids, onPart) {
  hush(); const my = tok; AC = AC || new (window.AudioContext || window.webkitAudioContext)(); AC.resume();
  try {
    for (const [n, id] of ids.entries()) {
      const c = CLIPS[id] || mine(id); if (!c) continue;
      const [f, a, z] = c, b = await load(f); if (my !== tok) return false;
      onPart && onPart(n);
      await new Promise(r => { const s = AC.createBufferSource(); s.buffer = b; s.connect(AC.destination); s.onended = r; cur = s; s.start(0, a, z - a); });
      await wait(isLine(id) || isLine(ids[n + 1]) ? 280 : 90); if (my !== tok) return false; // a breath between sentences, a short gap between the parts of a word
    }
  } catch { if (my === tok) toast('הקול לא נטען. כדאי לבדוק את החיבור לאינטרנט וללחוץ שוב על הרמקול.'); }
  return my === tok;
}
document.addEventListener('visibilitychange', () => { if (document.hidden) hush(); });
/* ---------- drawings ---------- */
const pic = n => `<svg viewBox="0 0 32 32" aria-hidden="true">${PICS[n]}</svg>`;
const ico = d => `<svg viewBox="0 0 24 24" class="ln" aria-hidden="true">${d}</svg>`;
const I = {
  spk: ico('<path d="M11 5 6 9H2v6h4l5 4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M19 5a10 10 0 0 1 0 14"/>'), home: ico('<path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1z"/>'),
  right: ico('<path d="M5 12h14M12 5l7 7-7 7"/>'), left: ico('<path d="M19 12H5M12 19l-7-7 7-7"/>'),
  adult: ico('<circle cx="9" cy="7" r="4"/><path d="M2 21v-2a4 4 0 0 1 4-4h6a4 4 0 0 1 4 4v2M16 3.1a4 4 0 0 1 0 7.8M22 21v-2a4 4 0 0 0-3-3.9"/>')};
const FC = ['#f0564a', '#ffb52e', '#b86bd6', '#ff7fb0', '#4aa3e0', '#f0564a', '#ffb52e'];
const petals = (c, r = 17) => [0, 60, 120, 180, 240, 300].map(a => `<ellipse cx="25" cy="${25 - r * .85}" rx="${r * .5}" ry="${r * .72}" fill="${c}" transform="rotate(${a} 25 25)"/>`).join('') + `<circle cx="25" cy="25" r="${r * .45}" fill="#fff3b0"/>`;
const flower = (c, cls = '') => `<svg viewBox="0 0 50 100" preserveAspectRatio="xMidYMax meet" class="${cls}" aria-hidden="true"><path d="M25 30V100" stroke="#1f6b3a" stroke-width="6"/><path d="M25 78c14 0 18-9 18-15-12 0-18 6-18 15z" fill="#2b8340"/>${petals(c)}</svg>`;
const sprout = `<svg viewBox="0 0 50 100" preserveAspectRatio="xMidYMax meet" aria-hidden="true"><path d="M25 70V100" stroke="#1f6b3a" stroke-width="5"/><ellipse cx="25" cy="66" rx="8" ry="12" fill="#2b8340"/></svg>`;
const LOCO = '<path d="M6 104V44h40V10h40v94z" fill="#d92f25"/><rect x="40" y="0" width="56" height="13" rx="6" fill="#a8221a"/><rect x="54" y="22" width="24" height="25" rx="5" fill="#fff1b8"/><path d="M14 44V18h20v26z" fill="#3b2a4a"/><rect y="82" width="96" height="22" fill="#a8221a"/><circle cx="24" cy="106" r="14" fill="#3b2a4a"/><circle cx="24" cy="106" r="6" fill="#ffe27a"/><circle cx="70" cy="106" r="14" fill="#3b2a4a"/><circle cx="70" cy="106" r="6" fill="#ffe27a"/>';
const loco = `<svg viewBox="0 0 96 120" aria-hidden="true">${LOCO}</svg>`;
const CC = [['#1c82bf', '#146091'], ['#d9531f', '#a83d12'], ['#8d4fb0', '#693886'], ['#2b8340', '#1f6b3a']];
const wagon = (x, i, txt = '') => `<g transform="translate(${x} 0)"><rect x="4" y="34" width="84" height="66" rx="13" fill="${CC[i % 4][0]}"/><path d="M4 80h84v7a13 13 0 0 1-13 13H17A13 13 0 0 1 4 87z" fill="${CC[i % 4][1]}"/><rect x="86" y="90" width="14" height="7" fill="#3b2a4a"/>${[25, 67].map(q => `<circle cx="${q}" cy="106" r="14" fill="#3b2a4a"/><circle cx="${q}" cy="106" r="6" fill="#ffe27a"/>`).join('')}<text x="46" y="73" font-size="36" font-family="Fredoka,Arial" font-weight="600" fill="#fff" text-anchor="middle">${txt}</text></g>`;
const ghost = x => `<rect x="${x + 6}" y="36" width="80" height="62" rx="13" fill="#ffffff66" stroke="#3b2a4a" stroke-width="4" stroke-dasharray="9 8"/>`;
// a train with room for n wagons; the first `full` of them are already there
const train = (n, full, txt = []) => `<svg viewBox="-2 -2 ${98 * n + 102} 122" aria-hidden="true">${Array.from({length: n}, (_, i) => { const x = 98 * (n - 1 - i); return i < full ? wagon(x, i, txt[i]) : ghost(x); }).join('')}<g transform="translate(${98 * n} 0)">${LOCO}</g></svg>`;
const POT = (c, txt) => `<path d="M50 60V112" stroke="#1f6b3a" stroke-width="8"/><g transform="translate(-2 -8) scale(2.08)">${petals(c)}</g><path d="M8 106h84v16H8z" fill="#a34a26"/><path d="M14 122h72l-9 54a7 7 0 0 1-7 6H30a7 7 0 0 1-7-6z" fill="#b8562e"/><text x="50" y="165" font-size="36" font-family="Fredoka,Arial" font-weight="600" fill="#fff" text-anchor="middle">${txt}</text>`;
const pots = `<svg viewBox="0 -14 340 198" aria-hidden="true">${['אָ', 'בָּ', 'גָּ'].map((t, i) => `<g transform="translate(${236 - i * 116} 0)">${POT(FC[i], t)}</g>`).join('')}</svg>`;
const mini = (i, on, cls = '') => `<svg viewBox="0 0 50 62" class="${cls}" aria-hidden="true">${on ? `<rect x="4" y="22" width="42" height="28" rx="7" fill="${CC[i % 4][0]}" stroke="#fff" stroke-width="2.5"/><circle cx="15" cy="51" r="7" fill="#3b2a4a"/><circle cx="35" cy="51" r="7" fill="#3b2a4a"/>` : '<rect x="6" y="24" width="38" height="26" rx="7" fill="none" stroke="#1f4f48" stroke-width="3" stroke-dasharray="6 5"/>'}</svg>`;
/* The two worlds. The child picks one; nothing from one appears in the other. */
const WORLDS = {
  train: {name: 'רכבת', home: 'הרכבת שלי', pick: 'picksta', tap: 'tapcars', one: 'wagon', all: 'fulltrain', oneT: 'קרון חדש לרכבת!', allT: 'הרכבת מלאה!', unit: 'קרונות', art: () => train(2, 2, ['אָ', 'בָּ']), small: `<svg viewBox="-4 -4 104 128" aria-hidden="true">${LOCO}</svg>`,
    slots: (l, n) => train(4, n), dot: mini, fin: (l, k) => `<div class="bigt come">${train(k + 1, k + 1)}</div>`},
  garden: {name: 'גינה', home: 'הגינה שלי', pick: 'pickbed', tap: 'tappots', one: 'flower', all: 'bed', oneT: 'פרח חדש בגינה!', allT: 'כל הערוגה פורחת!', unit: 'פרחים', art: () => pots, small: `<svg viewBox="4 2 42 46" aria-hidden="true">${petals('#f0564a')}</svg>`,
    slots: (l, n) => [0, 1, 2, 3].map(k => k < n ? flower(FC[(l + k) % 5]) : sprout).join(''), dot: (i, on, cls) => on ? flower(FC[i % 7], cls) : sprout, fin: (l, k) => `<div class="bigf">${flower(FC[(l + k) % 5], 'grow')}</div>`},
};
const w = () => WORLDS[D.th];
const scene = id => { const [, a, b, how] = S[id], n = (p, x, y, s) => `<svg x="${x}" y="${y}" width="${s}" height="${s}" viewBox="0 0 32 32">${PICS[p]}</svg>`;
  return `<svg viewBox="0 0 100 100" aria-hidden="true">${how === 'on' ? n(b, 14, 30, 70) + n(a, 27, 2, 46) : how === 'up' ? n(a, 0, 26, 74) + n(b, 58, 0, 42) : n(a, 0, 6, 70) + n(b, 54, 50, 46)}</svg>`; };
const written = id => W[id][0].map(p => p[0]).join('');
const pictureOf = id => S[id] ? scene(id) : pic(W[id][1]);
const letters = s => s.replace(/[\u0591-\u05C7]/g, '').length;
const fit = s => { const n = letters(s); return n <= 2 ? 42 : n === 3 ? 34 : n === 4 ? 28 : n === 5 ? 23 : 20; };
/* ---------- screens and the phone's back button ---------- */
let view = 'start', R = null, dlg = null, idle, back = null;
const show = (v, html, up) => { view = v; back = up || home; sel = null; clearTimeout(idle); app.className = v === 'start' || v === 'par' ? '' : D.th; app.innerHTML = html; };
let guardActive = false; // a history entry pushed during a tap (browsers honour those)
function pushGuard() { try { history.pushState({hagina: 1}, ''); } catch {} }
const onUser = () => { if (!guardActive) { pushGuard(); guardActive = true; } };
document.addEventListener('pointerdown', onUser, true); document.addEventListener('keydown', onUser, true);
window.addEventListener('popstate', () => {
  guardActive = false;
  if (dlg) { closeDlg(); pushGuard(); return; }
  if (view !== 'home' && view !== 'start') { back === home ? home() : back(true); pushGuard(); return; }
  toast('כדי לצאת יש ללחוץ שוב "הקודם"', null, 2000);
  setTimeout(() => { if (!guardActive) pushGuard(); }, 2200);
});
let tt; function toast(msg, undo, ms = 5000) {
  clearTimeout(tt); $$('.toast').forEach(t => t.remove());
  const t = document.createElement('div'); t.className = 'toast'; t.setAttribute('role', 'status'); t.innerHTML = `<span>${esc(msg)}</span>${undo ? '<button>ביטול</button>' : ''}`;
  if (undo) t.querySelector('button').onclick = () => { t.remove(); undo(); };
  document.body.append(t); tt = setTimeout(() => t.remove(), ms);
}
function openDlg(html, acts) { closeDlg(); dlg = document.createElement('div'); dlg.className = 'dlg'; dlg.innerHTML = `<div role="dialog" aria-modal="true">${html}</div>`;
  dlg.onclick = e => { const b = e.target.closest('[data-a]'); if (e.target === dlg || b) { closeDlg(); if (b && acts && acts[b.dataset.a]) acts[b.dataset.a](); } }; document.body.append(dlg); }
function closeDlg() { if (dlg) dlg.remove(); dlg = null; }
/* ---------- first screen and garden ---------- */
const need = r => { const o = []; if (r.meet) r.meet.forEach(s => o.push(s, LIKE[s])); (r.letters || []).forEach(n => o.push(n)); if (r.vow) o.push(...r.vow); if (r.sounds) r.sounds.forEach(c => o.push(...'iou'.split('').map(v => c + v), c + 'e'));
  (r.words || []).forEach(w => o.push(w, ...W[w][0].map(p => p[1]).filter(p => p !== '='))); (r.sent || []).forEach(s => o.push(s, ...S[s][0].split(' ').map((w, i) => s + '_' + i))); return o; };
const ready = LEVELS.map(l => l.rides.every(r => need(r).every(c => CLIPS[c])));
const nextLevel = () => { const i = D.done.findIndex((n, k) => n < 4 && ready[k]); return i < 0 ? 0 : i; };
function start() {
  show('start', `<div class="start"><h1>מתחילים לקרוא</h1>${Object.entries(WORLDS).map(([k, x]) => `<button class="world ${k}" data-w="${k}"><span class="art">${x.art()}</span><span class="big">${x.name} ${I.left}</span></button>`).join('')}</div>`);
  $$('[data-w]').forEach(b => b.onclick = () => { D.th = b.dataset.w; save(); home(true); });
}
function home(hello) {
  hush(); R = null; const nx = nextLevel(), t = w(), other = D.th === 'train' ? 'garden' : 'train';
  show('home', `<div class="top"><h1>${t.home}</h1><span class="sp"></span><button class="ic" id="swap" aria-label="מעבר ל${WORLDS[other].name}">${WORLDS[other].small}</button><button class="ic" id="adult" aria-label="אזור להורים, לחיצה ארוכה">${I.adult}</button></div>
  <div class="doors"><button id="abc"><b>אבג</b><span>אותיות</span></button><button id="gms">${I2.play}<span>משחקים</span></button></div>
  <div class="beds">${LEVELS.map((l, i) => `<button class="bed${i === nx ? ' next' : ''}" data-l="${i}" style="order:${2 - (i >> 1)}" ${ready[i] ? '' : 'disabled'} aria-label="רמה ${i + 1}: ${l.name}, ${D.done[i]} ${t.unit} מתוך 4"><span class="fl">${t.slots(i, D.done[i])}</span><span class="soil"><b>${l.glyph}</b><span>${ready[i] ? l.name : 'בקרוב'}</span></span></button>`).join('')}</div>
  <button class="cont" id="cont" aria-label="להמשיך לקרוא">${t.art()}<span class="ic red">${I.left}</span></button>`);
  $$('[data-l]').forEach(b => b.onclick = () => ride(+b.dataset.l)); $('#cont').onclick = () => ride(nx); $('#abc').onclick = lettersHome; $('#gms').onclick = games;
  $('#swap').onclick = () => { D.th = other; save(); home(); say([w().pick]); };
  const a = $('#adult'); let h; const off = () => clearTimeout(h);
  a.onpointerdown = () => { h = setTimeout(() => { h = 0; parents(); }, 900); }; a.onpointerup = a.onpointerleave = a.onpointercancel = off;
  a.onclick = e => { if (e.detail === 0) return parents(); if (view === 'home') toast('אזור להורים: לחיצה ארוכה', null, 2200); };
  if (hello === true) say([V ? 'me_hello' : 'hello', t.pick]);
}
/* ---------- building a ride ---------- */
const clash = (a, b) => CLASH.some(c => c.includes(a) && c.includes(b)) || (W[a] && W[b] && (W[a][1] === W[b][1]));
function pick3(id, pool) { const o = [id]; for (const x of shuffle(pool)) { if (o.length === 3) break; if (!o.includes(x) && !o.some(y => clash(x, y))) o.push(x); } return shuffle(o); }
function build(l, k) {
  const r = LEVELS[l].rides[k], t = (r.letters || []).map(id => ({k: 'letter', id})), all = p => LEVELS[l].rides.flatMap(q => q[p] || []);
  if (r.meet) { const seen = LEVELS[l].rides.slice(0, k + 1).flatMap(q => q.meet), m = shuffle(r.meet);
    r.meet.forEach(id => t.push({k: 'meet', id}));
    t.push({k: 'sound', id: m[0], o: pick3(m[0], seen)}, {k: 'sound', id: m[1], o: pick3(m[1], seen)}, {k: 'first', id: m[2], o: pick3(m[2], seen)}); }
  if (r.signs) t.push({k: 'signs'});
  if (r.vow) { r.vow.forEach(id => t.push({k: 'meet', id})); shuffle(r.vow).slice(0, 3).forEach(id => t.push({k: 'sound', id, o: pick3(id, r.vow)})); }
  if (r.sounds) r.sounds.forEach((c, i) => { const v = ['i', 'o', 'u', 'e'].map(x => c + x), id = v[(Math.random() * 2 | 0) + i * 2]; t.push({k: 'sound', id, o: pick3(id, v)}); });
  if (r.words) { const w = shuffle(r.words), p = all('words'), T = id => ({k: 'train', id}), H = id => ({k: 'hear', id, o: pick3(id, p)}), P = id => ({k: 'read', id, o: pick3(id, p)});
    t.push(...(w.length === 4 && !r.sounds ? [T(w[0]), T(w[1]), H(w[0]), P(w[1]), H(w[2]), P(w[3]), P(w[2])] : w.length > 2 ? [T(w[0]), T(w[1]), T(w[2]), H(w[w.length - 1]), P(w[0])] : [T(w[0]), T(w[1]), H(w[0]), P(w[1]), P(w[0])])); }
  if (r.sent) { const p = all('sent'); r.sent.forEach(id => t.push({k: 'train', id})); shuffle(r.sent).forEach(id => t.push({k: 'read', id, o: pick3(id, p)})); }
  t.push(r.meet ? {k: 'sort', ids: r.meet} : {k: 'build', id: shuffle(r.words || r.sent || ['ima'])[0]});
  return t;
}
function ride(l) { const k = D.done[l] < 4 ? D.done[l] : Math.random() * 4 | 0; R = {l, k, t: build(l, k), i: 0, ok: new Set()}; task(true); }
/* ---------- one task ---------- */
const parts = id => S[id] ? S[id][0].split(' ').map((w, i) => [w, id + '_' + i]) : W[id][0];
const clipOf = (id, p) => p[1] === '=' ? id : p[1];
const PRAISE = ['p1', 'p2', 'p3', 'p4', 'p5', 'p6']; let lastP;
// by name about once in four times, never twice in a row
const praise = () => lastP = V && !/^me/.test(lastP) && Math.random() < .3 ? 'me_p' + (Math.random() * V.praise.length | 0) : shuffle(PRAISE.filter(p => p !== lastP))[0];
function task(first) {
  const t = R.t[R.i], solved = R.ok.has(R.i);
  if (t.k === 'sort' || t.k === 'build') { const at = R, end = () => { R = at; R.ok.add(R.i); next(); }; return t.k === 'sort' ? sortGame(rideSort(t.ids), {end, inRide: true}) : buildGame(t.id, {end, inRide: true}); }
  const LT = t.k === 'letter' && (t.id[0] === 'f' ? Object.values(AB).find(a => a[4] === t.id) : AB[t.id]), fin = LT && t.id[0] === 'f', gl = LT ? (fin ? LT[5] : LT[0]) : SYL[t.id], lw = LT ? (fin ? LT[6] : LT[3]) : LIKE[t.id];
  const car = (txt, i, x) => `<button class="car c${i}" ${x}>${D.th === 'garden' ? `<span class="bud">${sprout}</span><span class="blo">${flower(FC[i])}</span>` : ''}<i></i><b style="font-size:${fit(txt)}px">${txt}</b></button>`;
  let stage = '', cars = '', join = '';
  if (t.k === 'meet' || LT) stage = `<div class="meetbox"><button class="glyph pulse" id="g">${gl}</button><div class="pic" id="mp"></div></div>`;
  if (t.k === 'meet' || LT) cars = car(gl, 0, 'data-g');
  if (t.k === 'signs') cars = car('אַ', 0, 'data-g') + car('אָ', 1, 'data-g');
  if (t.k === 'signs') stage = `<div class="meetbox"><button class="glyph pulse" id="g">אַ&nbsp;&nbsp;אָ</button></div>`;
  if (t.k === 'first') stage = `<button class="pic" id="re" aria-label="לשמוע את המילה">${pic(W[LIKE[t.id]][1])}</button>`;
  if (t.k === 'sound' || t.k === 'hear') stage = `<button class="ic red pulse" id="re" style="width:132px;height:132px" aria-label="לשמוע שוב">${I.spk.replace('class="ln"', 'class="ln" style="width:68px;height:68px"')}</button>`;
  if (t.k === 'train') stage = '<div class="pic" id="mp"></div>';
  if (t.k === 'read') stage = `<div class="opts">${t.o.map(o => `<button data-o="${o}" aria-label="תמונה"><span class="pic">${pictureOf(o)}</span></button>`).join('')}</div>`;
  if (t.k === 'sound' || t.k === 'first') cars = t.o.map((o, i) => car(SYL[o], i, `data-o="${o}"`)).join('');
  if (t.k === 'hear') cars = t.o.map((o, i) => car(written(o), i, `data-o="${o}"`)).join('');
  if (t.k === 'train' || t.k === 'read') { cars = parts(t.id).map((p, i) => car(p[0], i, `data-p="${i}"`)).join(''); if (t.k === 'read') join = ' join'; }
  show('ride', `<div class="ride"><div class="top"><button class="ic red" id="spk" aria-label="לשמוע שוב">${I.spk}</button><button class="ic" id="hm" aria-label="למסך הבית">${I.home}</button></div>
  <div class="stage">${stage}</div><div class="land">${D.th === 'train' ? `<div class="loco come">${loco}</div>` : ''}<div class="cars come${join}">${cars}</div></div>
  <div class="ground"><div class="word${S[t.id] ? ' s' : ''}" id="word"></div><div class="bar"><button class="ic" id="pv" aria-label="הקודם" ${R.i ? '' : 'disabled'}>${I.right}</button><div class="prog" aria-label="${R.ok.size} מתוך ${R.t.length}">${R.t.map((x, i) => w().dot(i, R.ok.has(i))).join('')}</div><button class="ic" id="nx" aria-label="הבא" ${solved ? '' : 'disabled'}>${I.left}</button></div></div></div>`);
  $('#hm').onclick = home; $('#pv').onclick = () => { R.i--; task(); }; $('#nx').onclick = next;
  const st = {err: 0, heard: new Set(), done: false}; R.st = st;
  const target = t.k === 'first' ? LIKE[t.id] : t.id;
  const ask = {meet: ['tapletter'], letter: ['tapletter'], signs: ['tapletter'], sound: [target, 'r_sound'], first: [target, 'r_first'], hear: [target, 'r_word'], train: [w().tap], read: [S[t.id] ? 'readsent' : 'readpick']}[t.k];
  const lead = first && R.k === 0 ? ['i' + (R.l + 1)] : [];
  const again = () => { arm(); say(ask); };
  let n = 0; const arm = () => { clearTimeout(idle); if (n++ < 3) idle = setTimeout(() => { if (view === 'ride' && !st.done && !dlg) again(); }, 14000); };
  $('#spk').onclick = again; if ($('#re')) $('#re').onclick = again;
  const jump = el => { if (!el) return; el.classList.remove('say'); void el.offsetWidth; el.classList.add('say'); };
  const win = async talk => { st.done = true; clearTimeout(idle); const at = R, i = R.i; R.ok.add(i); $$('.prog svg')[i].outerHTML = w().dot(i, true, 'grow'); $('#nx').disabled = false; $('#nx').classList.add('pulse');
    if (await say([...talk, praise()])) { await wait(450); if (R === at && R.i === i && view === 'ride' && !dlg) next(); } };
  $$('[data-g]').forEach(b => b.onclick = () => $('#g').click());
  if ($('#g')) $('#g').onclick = () => { $$('[data-g]').forEach(b => b.classList.add('open')); $('#g').classList.remove('pulse'); jump($('#g')); if (t.k === 'signs') return win(['same']); if (lw) { $('#mp').innerHTML = pic(W[lw][1]); $('#mp').classList.add('grow'); }
    const sen = [LT ? (fin ? 'E_' : 'L_') + t.id : lw ? 'L_' + nameOf(bases(gl)[0]) : t.id]; if (LT) $('#word').textContent = spell(lw);
    if (!st.done) win(LT || lw ? sen : [t.id, t.id]); else say(sen); };
  const full = () => { $('#word').textContent = S[t.id] ? S[t.id][0] : written(t.id); $('#word').classList.add('grow'); };
  $$('[data-p]').forEach(b => b.onclick = async () => { const i = +b.dataset.p, p = parts(t.id)[i]; jump(b); arm();
    if (t.k !== 'train' || st.done) { say([clipOf(t.id, p)]); return; }
    if (p[1] === '=' && !st.heard.has(0)) { $$('[data-p]')[0].classList.add('hint'); say([w().tap]); return; }
    st.heard.add(i); b.classList.remove('hint'); b.classList.add('open'); const all = st.heard.size === parts(t.id).length;
    if (!all) { say([clipOf(t.id, p)]); return; }
    st.done = true; const at = R, idx = R.i; if (p[1] !== '=' && !await say([p[1]])) { if (R === at && R.i === idx && view === 'ride') st.done = false; return; }
    $('.cars').classList.add('join'); full(); $('#mp').innerHTML = pictureOf(t.id); $('#mp').classList.add('grow'); win([t.id]); });
  $$('[data-o]').forEach(b => b.onclick = () => { if (st.done) return; const o = b.dataset.o; arm();
    if (o === t.id) { b.classList.remove('hint'); b.classList.add('yes', 'open'); $$('[data-o]').forEach(x => x !== b && x.classList.add('off')); if (t.k === 'hear' || t.k === 'read') full(); win(t.k === 'first' ? [t.id, target] : [t.id]); return; }
    st.err++; b.classList.remove('no'); void b.offsetWidth; b.classList.add('no');
    const spell = t.k === 'read' ? parts(t.id).map(p => clipOf(t.id, p)) : [target];
    if (st.err === 1) say(['almost', ...spell], q => { if (t.k === 'read' && q) jump($$('[data-p]')[q - 1]); });
    else { $$('[data-o]').forEach(x => x.classList.add(x.dataset.o === t.id ? 'hint' : 'off')); say(['answer', ...(t.k === 'read' ? [t.id] : [target])]); } });
  arm(); say([...lead, ...ask]);
}
function next() { if (!R) return; if (R.i < R.t.length - 1) { R.i++; task(); return; } finish(); }
function finish() {
  const {l, k} = R, isNew = D.done[l] === k; if (isNew) { D.done[l]++; save(); }
  const bed = isNew && D.done[l] === 4; R = null;
  show('fin', `<div class="fin"><h1>${bed ? w().allT : w().oneT}</h1>${w().fin(l, k)}<div class="row"><button class="go big" id="more">קוראים עוד ${I.left}</button><button class="ic home" id="hm" aria-label="למסך הבית">${I.home}</button></div></div>`);
  $('#hm').onclick = home; $('#more').onclick = () => ride(bed ? nextLevel() : l);
  say([bed ? w().all : w().one, 'more']);
}
/*GAMES*/
/* ---------- parents ---------- */
let swReg = null, waiting = null, updating = false, upMsg = '';
function parents() {
  hush(); show('par', `<div class="par"><header><button class="ic" id="bk" aria-label="הקודם">${I.right}</button><h1>להורים</h1></header>
  <div id="up"></div>
  <p>בפתיחה בוחרים עולם: רכבת או גינה. המשימות זהות, וההתקדמות משותפת. כל סיבוב נמשך כמה דקות, ובסופו משחק קצר שמוסיף קרון לרכבת או פרח לגינה. בכל רמה ארבעה סיבובים. הרמה המסומנת במסגרת היא ההמשך המומלץ, אבל כל הרמות פתוחות.</p>
  <h2>איך עוזרים לה</h2><ul><li>כדאי סיבוב אחד או שניים ביום, ולעצור כשעוד כיף.</li><li>אומרים גם את שם האות (מֵם) וגם את הצליל שלה (מַ).</li><li>אחרי טעות אחת האפליקציה חוזרת על הצליל, ואחרי השנייה היא מראה את התשובה. אין ניקוד ואין פסילות.</li><li>במשחקים אפשר לגרור, או לגעת בתמונה ואז במקום שלה.</li><li>הרמקול האדום חוזר על ההוראה בכל רגע.</li></ul>
  <h2>ההתקדמות</h2>${LEVELS.map((x, i) => `<div class="lv"><div><b>${i + 1}. ${x.name}</b><span>${x.about}</span></div><em>${D.done[i]} מתוך 4</em></div>`).join('')}
  <div class="lv"><div><b>אותיות</b><span>צובעים כל אות באצבע ושומעים את שמה ואת הצליל שלה, כולל אותיות סופיות</span></div><em>${D.ab.length} מתוך ${Object.keys(AB).length}</em></div>
  <div class="lv"><div><b>סימני ניקוד</b><span>גוררים סימן אל האות ושומעים איך הצליל משתנה</span></div><em>${D.nk.length} מתוך ${Object.keys(NIK).length}</em></div>
  <div class="lv"><div><b>משחקים</b><span>מיון לפי אות, בניית מילה, חיפוש אות וזוגות. המשחקים נעשים קשים יותר בהדרגה</span></div><em>${Object.values(D.g).reduce((a, b) => a + b, 0)} הושלמו</em></div>
  <h2>על מה זה מבוסס</h2><p>על מסמכי משרד החינוך לגיל 5–6 (רכישת הקריאה והכתיבה): שם האות, צלילה וצורתה נלמדים יחד, מפרקים ומחברים מילים, ומזהים צליל פותח וצליל סוגר, הכול דרך משחק.</p><p>אותיות סופיות וכל סימני הניקוד הם יעד של כיתה א. כאן הם לגילוי ולסקרנות, ואין צורך לתרגל אותם. האפליקציה לא נבדקה בידי איש מקצוע, והיא תרגול ולא תחליף להוראה.</p>
  <h2>גיבוי</h2><p>ההתקדמות נשמרת במכשיר הזה, ומגובה לבד פעמיים: עותק נעול בגיטהאב וקובץ במכשיר.</p>${window.Vault ? `<p>${esc(Vault.state().gh)}<br>${esc(Vault.state().file)}</p>${Vault.connected() ? '<button class="btn" id="av">שחזור מהגיבוי האוטומטי</button>' : '<a class="btn" href="../attendance/">לחיבור, באפליקציית הנוכחות</a>'}${Vault.fileHtml('btn')}` : ''}<button class="btn" id="bu">שמירת גיבוי לקובץ</button><button class="btn" id="rs">שחזור מגיבוי</button><input type="file" id="rf" accept=".json,application/json" hidden><button class="btn warn" id="rz">התחלה מחדש</button>
  <h2>קול אישי</h2><p>${V ? 'קובץ קול אישי טעון: הברכה בפתיחה וחלק מהמחמאות נאמרות בשם.' : 'אפשר לטעון קובץ קול שבו הברכה וחלק מהמחמאות נאמרות בשם.'} הקובץ נשמר רק במכשיר הזה, ולא נכלל בקובץ הגיבוי.</p><button class="btn" id="vl">טעינת קובץ קול</button><input type="file" id="vf" accept=".json,application/json" hidden>${vSaved ? '<button class="btn warn" id="vx">הסרת הקול האישי</button>' : ''}
  <h2>גרסה</h2><p>גרסה ${VERSION}, ${DATE}. <span id="um">${esc(upMsg)}</span></p><button class="btn" id="ck">בדיקת עדכון</button><button class="btn" id="hi">היסטוריית גרסאות</button>
  <h2>פרטיות</h2><p>אין הרשמה, אין פרסומות ואין איסוף נתונים. מהמכשיר יוצא רק גיבוי נעול, למאגר הפרטי של ההורה.</p>
  <h2>תודות</h2><p>הקריינות הופקה ב־ElevenLabs (elevenlabs.io). התמונות: Fluent Emoji של Microsoft, ברישיון MIT. הגופנים: Fredoka ו־Noto Sans Hebrew, ברישיון OFL.</p></div>`);
  $('#bk').onclick = home; $('#ck').onclick = () => checkUpdate(true); $('#hi').onclick = versions; upCard();
  $('#rz').onclick = () => openDlg('<h2>להתחיל מחדש?</h2><p>כל הקרונות, הפרחים, האותיות והחברים שנאספו יימחקו.</p><button class="btn warn" data-a="y">מחיקת ההתקדמות</button><button class="btn" data-a="n">להשאיר</button>', {y() { const old = D; D = clean({th: D.th}); save(); parents(); toast('ההתקדמות נמחקה.', () => { D = old; save(); if (view === 'par') parents(); }, 9000); }});
  $('#bu').onclick = () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify({app: 'hagina', v: 1, saved: new Date().toISOString(), ...D})], {type: 'application/json'})); a.download = 'reading-backup.json'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); toast('קובץ הגיבוי נשלח לתיקיית ההורדות.'); };
  $('#rs').onclick = () => $('#rf').click(); $('#vl').onclick = () => $('#vf').click();
  $('#vf').onchange = async e => { const f = e.target.files[0]; e.target.value = ''; if (!f) return; let v;
    try { if (f.size > 1.5e6) throw 0; v = voiceOf(JSON.parse(await f.text())); if (!v) throw 0; await new OfflineAudioContext(1, 1, 44100).decodeAudioData(bytes(v)); } catch { return toast('זה לא קובץ קול של האפליקציה. שום דבר לא השתנה.'); }
    try { setVoice(v); } catch { return toast('הקול לא נשמר: אין מקום פנוי בטלפון, או שהדפדפן חוסם שמירה.'); } parents(); toast('הקול האישי נטען.'); say(['me_hello']); };
  if ($('#vx')) $('#vx').onclick = () => openDlg('<h2>להסיר את הקול האישי?</h2><p>הברכה והמחמאות יישמעו בלי שם. אפשר לטעון את הקובץ שוב.</p><button class="btn warn" data-a="y">הסרה</button><button class="btn" data-a="n">להשאיר</button>', {y() { const old = V; setVoice(null); parents(); toast('הקול האישי הוסר.', () => { try { setVoice(old); } catch {} if (view === 'par') parents(); }, 9000); }});
  if ($('#av')) $('#av').onclick = async () => { let l; toast('מחפש גיבויים…');
    try { l = await Vault.list(); } catch { return toast('לא הצלחתי לקרוא את הגיבויים. כדאי לבדוק את החיבור לאינטרנט.'); }
    if (!l.length) return toast('עוד אין גיבוי אוטומטי בגיטהאב.');
    openDlg(`<h2>שחזור מהגיבוי האוטומטי</h2>${l.map((x, i) => `<button class="btn" data-a="v${i}">${esc(x.label)}</button>`).join('')}<button class="btn" data-a="n">ביטול</button>`,
      Object.fromEntries(l.map((x, i) => ['v' + i, async () => { let j; try { j = await Vault.unlock(x.file); } catch { return toast('הגיבוי הזה ננעל בסיסמה אחרת.'); } offer(j); }]))); };
  $('#rf').onchange = async e => { const f = e.target.files[0]; e.target.value = ''; if (!f) return; let j; try { if (f.size > 1e5) throw 0; j = JSON.parse(await f.text()); if (j.app !== 'hagina' || !Array.isArray(j.done)) throw 0; } catch { return toast('זה לא קובץ גיבוי של האפליקציה. שום דבר לא השתנה.'); }
    offer(j); };
  const offer = j => { const nw = clean(j), sum = d => d.done.reduce((a, b) => a + b, 0), when = new Date(j.saved);
    openDlg(`<h2>לשחזר את הגיבוי?</h2><p>${isNaN(when) ? '' : `הגיבוי מתאריך ${when.toLocaleDateString('he-IL')}. `}בגיבוי הושלמו ${sum(nw)} סיבובים ונצבעו ${nw.ab.length} אותיות, ובמכשיר ${sum(D)} סיבובים ו־${D.ab.length} אותיות.</p><button class="btn main" data-a="y">שחזור</button><button class="btn" data-a="n">ביטול</button>`, {y() { const old = D; D = nw; save(); parents(); toast('הגיבוי שוחזר.', () => { D = old; save(); if (view === 'par') parents(); }, 9000); }}); };
}
/* ---------- updates ---------- */
const upCard = () => { const u = $('#up'); if (u) u.innerHTML = waiting ? '<button class="btn main" id="ug">יש גרסה חדשה. לעדכן עכשיו</button>' : ''; if ($('#ug')) $('#ug').onclick = () => { updating = true; waiting.postMessage('skip-waiting'); }; };
const setMsg = m => { upMsg = m; if ($('#um')) $('#um').textContent = m; };
const gotUpdate = w => { waiting = w; setMsg('יש גרסה חדשה.'); upCard(); };
async function checkUpdate(tell) {
  setMsg('בודק…');
  try { const r = await fetch('version.json', {cache: 'no-store'}); if (!r.ok) throw 0; const v = await r.json();
    if (v.version === VERSION) setMsg('זו הגרסה האחרונה.'); else { setMsg('יש גרסה חדשה.'); if (swReg) await swReg.update(); }
  } catch { setMsg('אין חיבור, לא נבדק.'); }
  if (tell) toast(upMsg);
}
async function versions() { let h = []; try { h = await (await fetch('changelog.json')).json(); } catch {}
  openDlg(`<h2>היסטוריית גרסאות</h2>${h.length ? h.map(v => `<p><b>גרסה ${esc(v.version)}</b>, ${esc(v.date)}</p><ul>${v.notes.map(n => `<li>${esc(n)}</li>`).join('')}</ul>`).join('') : '<p>הרשימה לא נטענה.</p>'}<button class="btn" data-a="n">סגירה</button>`); }
if (!window.TRIAL && 'serviceWorker' in navigator) {
  navigator.serviceWorker.register('sw.js').then(reg => { swReg = reg; if (reg.waiting && navigator.serviceWorker.controller) gotUpdate(reg.waiting);
    reg.addEventListener('updatefound', () => { const w = reg.installing; w && w.addEventListener('statechange', () => { if (w.state === 'installed' && navigator.serviceWorker.controller) gotUpdate(w); }); }); }).catch(() => {});
  let re = false; navigator.serviceWorker.addEventListener('controllerchange', () => { if (updating && !re) { re = true; location.reload(); } });
}
if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
document.addEventListener('gesturestart', e => e.preventDefault());
document.addEventListener('touchmove', e => { if (e.touches.length > 1) e.preventDefault(); }, {passive: false});
document.addEventListener('contextmenu', e => e.preventDefault());
if (window.Vault && !window.TRIAL) Vault.init({app: 'kriya', name: 'מתחילים לקרוא', quiet: true, sig: () => JSON.stringify(D), say: t => toast(t), redraw: () => { if (view === 'par') parents(); },
  measure: f => [...(f.done || []), ...(f.fr || []), ...Object.values(f.g || {})].reduce((n, x) => n + (+x || 0), (f.ab || []).length + (f.nk || []).length),
  get: () => D.ab.length || D.nk.length || [...D.done, ...D.fr, ...Object.values(D.g)].some(Boolean) ? {app: 'hagina', v: 1, saved: new Date().toISOString(), ...D} : null});
start(); checkUpdate();
