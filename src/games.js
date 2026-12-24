/* ---------- letters, vowel signs and the four games ---------- */
const HE = 'אבגדהוזחטיכלמנסעפצקרשתךםןףץ', isMark = c => c >= '\u0591' && c <= '\u05C7';
const spell = id => TXT[id] || written(id);
const bases = s => [...s].filter(c => HE.includes(c));
const firstL = id => bases(spell(id))[0], lastL = id => bases(spell(id)).pop();
const nameOf = ch => { for (const [n, a] of Object.entries(AB)) { if (a[0] === ch) return n; if (a[5] === ch) return a[4]; } return ''; };
const chOf = n => n[0] === 'f' ? Object.values(AB).find(a => a[4] === n)[5] : AB[n][0];
const near = (a, b, sets) => sets.some(s => s.includes(a) && s.includes(b));
const some = (a, n) => shuffle(a).slice(0, n);
// a word with one of its letters marked in colour (the letter takes its vowel sign along)
const marked = (txt, last) => { const g = []; for (const c of txt) { if (isMark(c) && g.length) g[g.length - 1] += c; else g.push(c); } const k = last ? g.length - 1 : 0; return g.map((x, i) => i === k ? `<em>${x}</em>` : x).join(''); };
const I2 = {grid: ico('<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>'),
  play: ico('<path d="M19.4 13a2 2 0 1 0 0-4H18V6a1 1 0 0 0-1-1h-3.500V4a2 2 0 1 0-4 0v1H6a1 1 0 0 0-1 1v3.500h1a2 2 0 1 1 0 4H5V18a1 1 0 0 0 1 1h11a1 1 0 0 0 1-1v-5z"/>'), again: ico('<path d="M3 12a9 9 0 1 0 3-6.700L3 8"/><path d="M3 3v5h5"/>')};
/* ---------- dragging: works with a finger drag, or by tapping an item and then its place ---------- */
let sel = null;
function draggable(el, {pick, targets, drop}) {
  let x0, y0, on = false, moved = false;
  const end = () => { on = false; el.classList.remove('drag'); el.style.translate = ''; $$('.over').forEach(x => x.classList.remove('over')); };
  const closest = (x, y) => { let best = null, d = 1e9; for (const t of targets()) { const r = t.getBoundingClientRect(), dx = Math.max(r.left - x, 0, x - r.right), dy = Math.max(r.top - y, 0, y - r.bottom), q = Math.hypot(dx, dy); if (q < d) { d = q; best = t; } } return d < 46 ? best : null; };
  el.addEventListener('pointerdown', e => { if (el.disabled || on) return; on = true; moved = false; x0 = e.clientX; y0 = e.clientY; try { el.setPointerCapture(e.pointerId); } catch {} });
  el.addEventListener('pointermove', e => { if (!on) return; const dx = e.clientX - x0, dy = e.clientY - y0; if (!moved && Math.hypot(dx, dy) < 9) return;
    if (!moved) { moved = true; choose(null); el.classList.add('drag'); pick(true); }
    el.style.translate = `${dx}px ${dy}px`; const c = closest(e.clientX, e.clientY); $$('.over').forEach(x => x !== c && x.classList.remove('over')); if (c) c.classList.add('over'); });
  el.addEventListener('pointerup', e => { if (!on) return; const was = moved, t = was && closest(e.clientX, e.clientY); end(); if (was) { if (t) drop(t); } });
  el.addEventListener('pointercancel', end);
  el.addEventListener('click', () => { if (moved) { moved = false; return; } if (el.disabled) return; const same = sel && sel.el === el; choose(same ? null : {el, drop}); pick(false); });
}
function choose(s) { if (sel) sel.el.classList.remove('sel'); sel = s; if (s) s.el.classList.add('sel'); $('#app').classList.toggle('placing', !!s); }
const place = (t, idleTap) => t.addEventListener('click', () => { if (sel) { const s = sel; choose(null); s.drop(t); } else if (idleTap) idleTap(); });
/* ---------- all the letters ---------- */
const letterIds = Object.keys(AB);
function lettersHome(quiet) {
  hush(); R = null;
  show('letters', `<div class="top"><h1>${D.th === 'train' ? 'קרונות האותיות' : 'גינת האותיות'}</h1><span class="sp"></span><button class="ic" id="hm" aria-label="למסך הבית">${I.home}</button></div>
  <div class="abc">${letterIds.map((n, i) => `<button data-n="${n}" class="tile${D.ab.includes(n) ? ' got' : ''}" style="--c:${tint(i)}" aria-label="${AB[n][0]}"><b>${AB[n][0]}${AB[n][5] ? `<small>${AB[n][5]}</small>` : ''}</b></button>`).join('')}
  <button class="tile nik${D.nk.length === Object.keys(NIK).length ? ' got' : ''}" id="nik" style="--c:#8d4fb0" aria-label="סימני הניקוד"><b>אָ אִ אוּ</b></button></div>`, home);
  $('#hm').onclick = home; $('#nik').onclick = nikud; $$('[data-n]').forEach(b => b.onclick = () => letterPage(b.dataset.n));
  if (quiet !== true) say(['g_letters']);
}
const TINT = ['#1c6fa8', '#b8441a', '#7d43a0', '#2b7a3d'], tint = i => TINT[i % 4];
function letterPage(n) {
  hush(); const i = letterIds.indexOf(n), a = AB[n], c = tint(i);
  show('letter', `<div class="lp" style="--c:${c}"><div class="top"><button class="ic red" id="spk" aria-label="לשמוע שוב">${I.spk}</button><button class="ic" id="gr" aria-label="לכל האותיות">${I2.grid}</button></div>
  <div class="sheet"><canvas id="cv" width="560" height="560" role="img" aria-label="האות ${a[0]}, לצביעה באצבע"></canvas></div>
  <div class="show" id="sh"></div>
  <div class="bar"><button class="ic" id="pv" aria-label="הקודם" ${i ? '' : 'disabled'}>${I.right}</button><span class="sp"></span><button class="ic" id="nx" aria-label="הבא" ${i < letterIds.length - 1 ? '' : 'disabled'}>${I.left}</button></div></div>`, lettersHome);
  $('#gr').onclick = () => lettersHome(true); $('#pv').onclick = () => letterPage(letterIds[i - 1]); $('#nx').onclick = () => letterPage(letterIds[i + 1]);
  const intro = () => say(done ? tell() : [n, 'g_paint']), tell = () => ['L_' + n];
  let done = false; $('#spk').onclick = intro;
  const card = (id, fin) => `<div class="ex grow"><span class="pic">${pictureOf(id)}</span><span class="w">${marked(spell(id), fin)}</span></div>`;
  const finish = async () => {
    if (done) return; done = true; const isNew = !D.ab.includes(n); if (isNew) { D.ab.push(n); save(); }
    $('#sh').innerHTML = card(a[3]); const at = $('#cv');
    let ok = await say(tell());
    if (ok && a[5] && $('#cv') === at) { $('#sh').insertAdjacentHTML('beforeend', `<div class="ex fin2 grow"><b>${a[5]}</b><span class="pic">${pictureOf(a[6])}</span><span class="w">${marked(spell(a[6]), true)}</span></div>`); ok = await say(['E_' + a[4]]); }
    if (!ok || $('#cv') !== at) return;
    if (isNew && D.ab.length === letterIds.length) { friend(lettersHome); return; }
    say([praise()]); $('#nx') && $('#nx').classList.add('pulse');
  };
  const cv = $('#cv'); document.fonts.load('600 400px Fredoka', 'א').catch(() => {}).then(() => { if ($('#cv') === cv) painter(cv, a[0], c, finish); }); intro();
}
// the child fills the letter with colour; most of the letter has to be covered
function painter(cv, ch, color, finish) {
  const S = cv.width, x = cv.getContext('2d'), mk = () => { const c = document.createElement('canvas'); c.width = c.height = S; return c; };
  const shape = mk(), sx = shape.getContext('2d'); const F = z => `600 ${z}px Fredoka,Arial`; sx.font = F(600); sx.textAlign = 'center'; let m = sx.measureText(ch); const fs = 600 * Math.min(1, 470 / (m.actualBoundingBoxLeft + m.actualBoundingBoxRight), 470 / (m.actualBoundingBoxAscent + m.actualBoundingBoxDescent)); sx.font = F(fs); m = sx.measureText(ch); const y = S / 2 + (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2, cx = S / 2 + (m.actualBoundingBoxLeft - m.actualBoundingBoxRight) / 2; sx.fillText(ch, cx, y);
  const paint = mk(), px = paint.getContext('2d'); px.lineCap = px.lineJoin = 'round'; px.lineWidth = 104; px.strokeStyle = px.fillStyle = color;
  const data = sx.getImageData(0, 0, S, S).data, pts = []; for (let v = 6; v < S; v += 12) for (let u = 6; u < S; u += 12) if (data[(v * S + u) * 4 + 3] > 128) pts.push([u, v, 0]);
  let last = null, over = false;
  const draw = () => { x.clearRect(0, 0, S, S); x.font = F(fs); x.textAlign = 'center'; x.lineJoin = 'round'; x.lineWidth = 16; x.strokeStyle = color; if (!over) x.setLineDash([24, 18]); x.strokeText(ch, cx, y); x.setLineDash([]); x.fillStyle = '#efe9f3'; x.fillText(ch, cx, y);
    const t = mk(), tx = t.getContext('2d'); tx.drawImage(shape, 0, 0); tx.globalCompositeOperation = 'source-in'; tx.drawImage(paint, 0, 0); x.drawImage(t, 0, 0); };
  const at = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * S / r.width, (e.clientY - r.top) * S / r.height]; };
  const hit = ([u, v]) => { for (const p of pts) if (!p[2] && Math.hypot(p[0] - u, p[1] - v) < 56) p[2] = 1; };
  const step = p => { const q = last || p, n = Math.max(1, Math.ceil(Math.hypot(p[0] - q[0], p[1] - q[1]) / 20)); for (let i = 1; i <= n; i++) hit([q[0] + (p[0] - q[0]) * i / n, q[1] + (p[1] - q[1]) * i / n]); px.beginPath(); px.moveTo(...q); px.lineTo(p[0] + .1, p[1]); px.stroke(); last = p;
    if (!over && pts.filter(p => p[2]).length > pts.length * .88) { over = true; px.fillRect(0, 0, S, S); cv.classList.add('yes'); finish(); } draw(); };
  cv.onpointerdown = e => { try { cv.setPointerCapture(e.pointerId); } catch {} last = null; step(at(e)); }; cv.onpointermove = e => { if (last) step(at(e)); }; cv.onpointerup = cv.onpointercancel = () => { last = null; };
  draw();
}
/* ---------- the vowel signs ---------- */
// each sign is drawn under (or next to) a dashed square that stands for "any letter"
const signPic = id => { const d = (x, y) => `<circle cx="${x}" cy="${y}" r="4.500"/>`, bar = (x = 0) => `<rect x="${20 + x}" y="50" width="24" height="7" rx="2"/>`, sh = d(12, 52) + d(12, 64), tri = (x = 0) => d(24 + x, 52) + d(40 + x, 52) + d(32 + x, 64);
  const s = {n_kamats: bar() + '<rect x="28.500" y="50" width="7" height="18" rx="2"/>', n_patah: bar(), n_hirik: d(32, 56), n_holam: '', n_shuruk: '', n_kubuts: d(22, 52) + d(32, 59) + d(42, 66), n_tsere: d(24, 56) + d(40, 56), n_segol: tri(), n_shva: d(32, 52) + d(32, 65), n_hpatah: sh + bar(5), n_hkamats: sh + bar(5) + '<rect x="33.500" y="50" width="7" height="18" rx="2"/>', n_hsegol: sh + tri(6)}[id];
  const vav = id === 'n_holam' || id === 'n_shuruk', sq = x => `<rect x="${x}" y="12" width="28" height="28" rx="6" fill="none" stroke="#a08fb0" stroke-width="3" stroke-dasharray="5 5"/>`;
  return `<svg viewBox="0 0 64 74" aria-hidden="true">${vav ? sq(32) + `<path d="M10 14h11v36h-7V21h-4z"/>${id === 'n_holam' ? d(14, 6) : d(4, 33)}` : sq(18) + s}</svg>`; };
const signed = (L, id) => { const [m] = NIK[id]; return L + m; };
function nikud() {
  hush(); let L = 'מ', cur = null, dot = 0, owed = false;
  show('nikud', `<div class="np"><div class="top"><button class="ic red" id="spk" aria-label="לשמוע שוב">${I.spk}</button><button class="ic" id="gr" aria-label="לכל האותיות">${I2.grid}</button></div>
  <div class="nbig"><button class="glyph" id="big">מ</button><div class="ex" id="nx2"></div></div>
  <div class="lets">${Object.keys(NL).map(x => `<button data-l="${x}">${x}</button>`).join('')}</div>
  <div class="signs">${Object.keys(NIK).map(id => `<button data-s="${id}" class="${D.nk.includes(id) ? 'got' : ''}">${signPic(id)}</button>`).join('')}${Object.entries(DOT).map(([k, v]) => `<button data-d="${k}" class="dt">${v[0][0].replace(/[\u05B6\u05B7]/g, '')}</button>`).join('')}</div></div>`, lettersHome);
  const big = $('#big'), ex = $('#nx2'), draw = t => { big.textContent = t; big.classList.remove('say'); void big.offsetWidth; big.classList.add('say'); }, mark = () => { $$('.lets button').forEach(b => b.classList.toggle('on', !DOT[cur] && b.dataset.l === L)); };
  const two = `<span class="duo"><span class="pic">${pic('ant')}</span><span class="w">${marked(TXT.nemala)}</span></span><span class="duo"><span class="pic">${pic('KING')}</span><span class="w">${marked(TXT.melekh, true)}</span></span>`;
  // the whole sentence about the sign when it is dragged, only the sound when the letter is tapped again
  const speak = short => { ex.innerHTML = cur === 'n_shva' ? two : '';
    if (!cur) return say(['g_nikud']);
    if (DOT[cur]) return say([DOT[cur][dot][1]]);
    if (cur === 'n_shva') return say(['N_n_shva']);
    return say([...(short === true ? [] : ['N_' + cur]), NL[L][NIK[cur][1]]]); };
  const put = async (id, short) => { if (id && NIK[id]) { cur = id; if (NIK[id][2]) L = 'א'; else if (id === 'n_shva' && L === 'א') L = 'מ'; draw(signed(L, id)); mark(); const b = $(`[data-s="${id}"]`); b.classList.add('got');
    const isNew = !D.nk.includes(id); if (isNew) { D.nk.push(id); save(); owed = D.nk.length === Object.keys(NIK).length; } const ok = await speak(short); if (ok && view === 'nikud' && owed) { owed = false; friend(lettersHome); } } };
  $$('[data-s]').forEach(b => { draggable(b, {pick() {}, targets: () => [big], drop: () => put(b.dataset.s)}); b.addEventListener('click', () => { if (sel) { choose(null); put(b.dataset.s); } }); });
  $$('[data-l]').forEach(b => b.onclick = () => { L = b.dataset.l; if (cur && NIK[cur] && !NIK[cur][2] && !(cur === 'n_shva' && L === 'א')) put(cur, true); else { cur = null; draw(L); say([nameOf(L)]); } mark(); });
  $$('[data-d]').forEach(b => b.onclick = () => { cur = b.dataset.d; dot = 0; draw(DOT[cur][0][0]); mark(); ex.innerHTML = ''; say([DOT[cur][0][1], 'g_dot']); });
  big.onclick = () => { if (DOT[cur]) { dot = 1 - dot; draw(DOT[cur][dot][0]); } speak(true); };
  $('#gr').onclick = () => lettersHome(true); $('#spk').onclick = () => speak(); mark(); speak();
}
/* ---------- the games menu, with the friends who joined ---------- */
const GAMES = {sort: ['נוסעים', 'עציצים'], build: ['מסילה', 'שביל'], quest: ['פחם', 'השקיה'], pairs: ['זוגות', 'זוגות']};
const gi = () => D.th === 'train' ? 0 : 1;
const gameArt = k => { const T = !gi(), at = (p, x, y, s) => `<svg x="${x}" y="${y}" width="${s}" height="${s}" viewBox="0 0 32 32">${PICS[p]}</svg>`, tile = (x, y, t, c) => `<rect x="${x}" y="${y}" width="34" height="34" rx="8" fill="${c}"/><text x="${x + 17}" y="${y + 25}" font-size="22" font-family="Fredoka,Arial" font-weight="600" fill="#fff" text-anchor="middle">${t}</text>`;
  const small = (s, x, y, z) => `<g transform="translate(${x} ${y}) scale(${z})">${s}</g>`;
  return `<svg viewBox="0 0 120 80" aria-hidden="true">${k === 'sort' ? (T ? small(wagon(0, 0, 'ס'), 34, 22, .5) : small(POT(FC[1], 'ס'), 44, 12, .36)) + at('old-man', 4, 2, 30) + at('basket', 86, 2, 30)
    : k === 'build' ? (T ? small(LOCO, 84, 26, .36) : at('snail', 82, 26, 38)) + `<rect x="44" y="50" width="34" height="14" rx="4" fill="${T ? '#8a5a3c' : '#9aa5a8'}"/><rect x="5" y="51" width="32" height="12" rx="4" fill="none" stroke="#3b2a4a" stroke-width="2.500" stroke-dasharray="5 4"/>` + at('house', 4, 6, 34)
    : k === 'quest' ? (T ? small(LOCO, 66, 24, .46) + `<g fill="#3b2a4a"><circle cx="24" cy="52" r="13"/><circle cx="42" cy="56" r="10"/></g>` : small(POT(FC[0], ''), 68, 4, .4) + `<path d="M28 22c10 14 14 20 14 27a14 14 0 0 1-28 0c0-7 4-13 14-27z" fill="#2f9bd6"/>`) + `<text x="28" y="60" font-size="18" font-family="Fredoka,Arial" font-weight="600" fill="#fff" text-anchor="middle">מ</text>`
    : tile(64, 22, 'ד', TINT[0]) + `<rect x="22" y="22" width="34" height="34" rx="8" fill="#fff" stroke="#3b2a4a" stroke-width="2"/>` + at('tropical-fish', 26, 26, 26)}</svg>`; };
const crowd = () => { const f = FRIENDS[D.th].slice(0, D.fr[gi()]); return `<div class="crowd" aria-label="${f.length} חברים מתוך 12">${FRIENDS[D.th].map((p, i) => `<span class="${i < f.length ? '' : 'no-one'}">${i < f.length ? pic(p) : ''}</span>`).join('')}</div>`; };
function games(quiet) {
  hush(); R = null;
  show('games', `<div class="top"><h1>${gi() ? 'משחקים בגינה' : 'משחקים ברכבת'}</h1><span class="sp"></span><button class="ic" id="hm" aria-label="למסך הבית">${I.home}</button></div>
  ${crowd()}<div class="gm">${Object.entries(GAMES).map(([k, v]) => `<button data-g2="${k}"><span class="art">${gameArt(k)}</span><b>${v[gi()]}</b></button>`).join('')}</div>`, home);
  $('#hm').onclick = home; $$('[data-g2]').forEach(b => b.onclick = () => startGame(b.dataset.g2)); if (quiet !== true) say(['g_games']);
}
const wonGame = k => { D.g[k] = Math.min(99, D.g[k] + 1); save(); };
// a new friend comes along after a finished game, until all twelve are here
function friend(next, k) {
  const s = gi(), isNew = D.fr[s] < FRIENDS[D.th].length; if (isNew) { D.fr[s]++; save(); }
  const p = FRIENDS[D.th][D.fr[s] - 1];
  show('friend', `<div class="fin"><h1>${isNew ? 'חבר חדש הצטרף!' : 'כל הכבוד!'}</h1><div class="bigp grow">${pic(p)}</div><div class="row">${k ? `<button class="go big" id="more">שוב ${I2.again}</button>` : `<button class="go big" id="more">ממשיכים ${I.left}</button>`}<button class="ic home" id="hm" aria-label="${k ? 'לכל המשחקים' : 'למסך הבית'}">${k ? I2.grid : I.home}</button></div></div>`, k ? games : home);
  $('#more').onclick = () => k ? startGame(k) : next(); $('#hm').onclick = k ? games : home; say([isNew ? 'g_friend' : praise(), ...(k ? ['more'] : [])]);
}
function startGame(k) {
  const lv = D.g[k], end = () => { wonGame(k); friend(games, k); };
  if (k === 'sort') return sortGame(sortSet(lv), {end});
  if (k === 'pairs') return pairsGame(lv, end);
  if (k === 'quest') return questGame(lv, end);
  const open = Math.max(...LEVELS.map((l, i) => D.done[i] ? i : 0), 1), pool = shuffle([...new Set(LEVELS.slice(1, Math.min(open, 4) + 1).flatMap(l => l.rides.flatMap(r => r.words || [])))]);
  const list = pool.slice(0, 3); let n = 0; const go = () => buildGame(list[n], {extra: lv > 2 ? 2 : 1, step: [n, 3], first: !n, end: () => { n++; n < 3 ? go() : end(); }}); go();
}
/* ---------- the frame every game is played in ---------- */
function frame({name, stage, land, step, inRide, ask}) {
  choose(null); const at = R && inRide;
  show(inRide ? 'ride' : 'game', `<div class="ride game ${name}"><div class="top"><button class="ic red" id="spk" aria-label="לשמוע שוב">${I.spk}</button><button class="ic" id="hm" aria-label="${at ? 'למסך הבית' : 'לכל המשחקים'}">${at ? I.home : I2.grid}</button></div>
  <div class="stage">${stage}</div><div class="land">${land}</div><div class="ground">${name === 'build' ? '<div class="tray" id="tray"></div>' : ''}<div class="bar">${at ? `<button class="ic" id="pv" aria-label="הקודם" ${R.i ? '' : 'disabled'}>${I.right}</button><div class="prog">${R.t.map((x, i) => w().dot(i, R.ok.has(i))).join('')}</div><button class="ic" id="nx" aria-label="הבא" ${R.ok.has(R.i) ? '' : 'disabled'}>${I.left}</button>` : `<div class="prog">${Array.from({length: step ? step[1] : 0}, (_, i) => w().dot(i, i < step[0])).join('')}</div>`}</div></div></div>`, at ? home : games);
  $('#hm').onclick = at ? home : games; if (at) { $('#pv').onclick = () => { R.i--; task(); }; $('#nx').onclick = next; }
  let n = 0; const root = $('.game'), live = () => $('.game') === root;
  const nudge = () => { clearTimeout(idle); if (n++ < 3) idle = setTimeout(() => { if (live() && !dlg) { say(ask()); nudge(); } }, 16000); };
  $('#spk').onclick = () => { say(ask()); nudge(); }; nudge();
  return {live, nudge, stop: () => clearTimeout(idle), dot: i => { const d = $$('.prog svg')[i]; if (d) d.outerHTML = w().dot(i, true, 'grow'); }};
}
const bounce = el => { el.classList.remove('no'); void el.offsetWidth; el.classList.add('no'); };
/* ---------- game 1: sort the pictures by first (or last) letter ---------- */
const HEARD = ['saba', 'aba', 'para', 'lama', 'khala', 'banana', 'matana', 'batata', 'ima', 'pitsa', 'sira', 'oto', 'uga', 'kafe', 'bua', 'betsa', 'dag', 'sal', 'tut', 'sus', 'yad', 'ets', 'ner', 'af', 'pil', 'levw', 'kof', 'shen', 'tsav', 'kos', 'har', 'khut', 'kadur', 'balon', 'perakh', 'khatul', 'kelev', 'shaon', 'shemesh', 'limon', 'gezer', 'sefer', 'kise', 'arnav', 'parpar', 'gamal', 'nakhash', 'mayim', 'bayit', 'layla', 'tapuakh', 'karnaf', 'vered', 'zebra', 'tavas', 'melekh', 'rakevet'];
const noClash = l => l.every((a, i) => l.every((b, j) => i >= j || !clash(a, b)));
const byLetter = last => { const o = {}; HEARD.forEach(id => { if (last && /[הא]$/.test(bases(spell(id)).join(''))) return; const c = last ? lastL(id) : firstL(id); (o[c] = o[c] || []).push(id); }); return o; };
function sortSet(lv) {
  const last = lv > 2 && lv % 2 === 1, by = byLetter(last), n = lv < 2 ? 2 : 3, per = n === 2 ? 3 : 2, ok = Object.keys(by).filter(c => by[c].length >= per && (!last || 'לןסרשםב'.includes(c)));
  for (;;) { const c = some(ok, n); if (c.some((a, i) => c.some((b, j) => i < j && (near(a, b, SOUND) || (lv < 4 && near(a, b, LOOK)))))) continue; const items = c.map(x => some(by[x], per)); if (noClash(items.flat())) return {last, bins: c, items: shuffle(items.flatMap((l, i) => l.map(id => [id, c[i]])))}; }
}
function rideSort(ids) { // the closing game of a round in the first level: its own letters
  const by = byLetter(false); let bins = ids.map(s => bases(SYL[s])[0]); if (bins.length > 3) bins = some(bins, 3);
  for (;;) { const items = bins.map(c => some(by[c], Math.min(by[c].length, 2))); if (noClash(items.flat())) return {last: false, bins, items: shuffle(items.flatMap((l, i) => l.map(id => [id, bins[i]])))}; }
}
function sortGame(set, {end, inRide}) {
  const T = !gi(), ask = () => [set.last ? (T ? 't_sortend' : 'd_sortend') : T ? 't_sort' : 'd_sort'];
  const F = frame({name: 'sort', inRide, ask, stage: `<div class="wait n${set.items.length}">${set.items.map(([id, c], i) => `<button data-i="${i}" aria-label="תמונה"><span class="pic">${pic(W[id][1])}</span></button>`).join('')}</div>`,
    land: `${T ? `<div class="loco come">${loco}</div>` : ''}<div class="cars come">${set.bins.map((c, i) => `<button class="car c${i}" data-b="${c}" aria-label="האות ${c}">${T ? '' : `<span class="bud">${sprout}</span><span class="blo">${flower(FC[i])}</span>`}<span class="in"></span><i></i><b style="font-size:46px">${c}</b></button>`).join('')}</div>`});
  let left = set.items.length; const err = {};
  $$('[data-b]').forEach(b => place(b, () => say([nameOf(b.dataset.b)])));
  $$('[data-i]').forEach(b => { const [id, c] = set.items[+b.dataset.i];
    draggable(b, {targets: () => $$('[data-b]'), pick: () => { say([id]); F.nudge(); }, drop: async t => { if (b.disabled) return; F.nudge();
      if (t.dataset.b !== c) { bounce(b); err[id] = (err[id] || 0) + 1; const good = $(`[data-b="${c}"]`); if (err[id] > 1) good.classList.add('hint'); say(err[id] > 1 ? [id, set.last ? 'g_last' : 'g_first'] : ['almost']); return; }
      b.disabled = true; b.classList.add('gone'); t.classList.remove('hint'); t.querySelector('.in').insertAdjacentHTML('beforeend', `<span class="grow">${pic(W[id][1])}</span>`); left--;
      if (!T && $$(`[data-i]`).every((x, i) => set.items[i][1] !== c || x.disabled)) t.classList.add('open');
      const ok = await say([nameOf(c)]); if (left || !F.live() || F.over) return; F.over = true; F.stop(); if (T) $('.land').classList.add('leave'); await say([T ? 't_go' : 'd_go']); await wait(ok ? 300 : 0); if (F.live()) end(); }}); });
  say(ask());
}
// make the text smaller until it fits its box
const snug = el => { let z = parseFloat(getComputedStyle(el).fontSize); while (el.scrollWidth > el.clientWidth && z > 12) el.style.fontSize = --z + 'px'; };
/* ---------- game 2: put the parts in order, so the train or the snail can cross ---------- */
function buildGame(id, {end, inRide, extra = 1, step}) {
  const T = !gi(), P = parts(id), isS = !!S[id], ask = () => [isS ? 'g_sent' : T ? 't_build' : 'd_build', id];
  const pool = isS ? shuffle(Object.keys(S).filter(x => x !== id).flatMap(x => parts(x))) : shuffle(Object.keys(W).filter(x => x !== id && W[x][0].length).flatMap(x => parts(x)));
  const used = P.map(p => p[0]), bad = []; for (const p of pool) { if (bad.length === (isS ? 0 : Math.min(extra, 5 - P.length))) break; if (used.includes(p[0]) || P.some(q => (q[1] !== '=' && q[1] === p[1]) || near(bases(q[0])[0], bases(p[0])[0], [...SOUND, ...LOOK])) || letters(p[0]) > 3 || letters(p[0]) !== Math.min(3, letters(P[bad.length % P.length][0]))) continue; bad.push(p); used.push(p[0]); }
  const F = frame({name: 'build', inRide, step, ask, stage: `<button class="pic" id="goal" aria-label="לשמוע את המילה">${pictureOf(id)}</button>`,
    land: `<div class="mover">${T ? loco : pic('snail')}</div><div class="slots">${P.map((p, i) => `<button class="slot" data-k="${i}" aria-label="מקום ${i + 1}"></button>`).join('')}</div><div class="shore">${pic(T ? 'house' : 'mushroom')}</div>`});
  let got = 0, errs = 0; $('#goal').onclick = () => { say([id]); F.nudge(); };
  const all = shuffle([...P.map((p, i) => [...p, i]), ...bad.map(p => [...p, -1])]); if (all.every((p, i) => p[2] === i)) all.push(all.shift());
  $('#tray').innerHTML = all.map((p, i) => `<button class="part" data-q="${i}" style="font-size:${fit(p[0])}px">${p[0]}</button>`).join(''); $$('.part').forEach(snug);
  $$('[data-k]').forEach(t => place(t));
  $$('[data-q]').forEach(b => { const p = all[+b.dataset.q], sound = () => p[1] === '=' ? [nameOf(bases(p[0])[0])] : [p[1]];
    draggable(b, {targets: () => $$('[data-k]').filter(x => !x.classList.contains('full')), pick: () => { say(sound()); F.nudge(); }, drop: async t => { if (b.disabled || !t || t.classList.contains('full')) return; const k = +t.dataset.k; F.nudge();
      if (P[k][0] !== p[0]) { bounce(b); errs++; if (errs > 1) { const need = $$('[data-k]').findIndex(x => !x.classList.contains('full')); $$('[data-k]')[need].classList.add('hint'); $$('[data-q]').forEach(x => { if (!x.disabled && all[+x.dataset.q][0] === P[need][0]) x.classList.add('hint'); }); } say(['almost', ...P.map(q => clipOf(id, q)).filter((c, i, l) => c !== id || i === l.length - 1)]); return; }
      t.classList.add('full', 'grow'); t.classList.remove('hint'); t.textContent = p[0]; t.style.fontSize = fit(p[0]) + 'px'; snug(t); b.disabled = true; b.classList.add('gone'); $$('[data-q]').forEach(x => x.classList.remove('hint')); errs = 0; got++;
      if (got < P.length) { say(sound()); return; }
      F.stop(); await say(sound()); if (!F.live()) return; $('.land').classList.add('cross'); await say([id]); if (F.live()) await say([T ? 't_bridge' : 'd_bridge']); await wait(500); if (F.live()) end(); }}); });
  say(step && step[0] ? [id] : ask());
}
/* ---------- game 3: bring the right letter five times ---------- */
function questGame(lv, end) {
  const T = !gi(), known = shuffle(letterIds), pick5 = known.slice(0, 5); if (lv > 1) { const f = some(letterIds.filter(n => AB[n][5]), 1)[0]; if (!pick5.includes(f)) pick5[4] = f; }
  let n = 0;
  const round = () => { const base = pick5[n], fin = lv > 1 && n === 4 && AB[base][5], name = fin ? AB[base][4] : base, c = chOf(name), byWord = !fin && lv > 0 && n % 2 === 1, word = AB[base][3];
    const short = () => byWord ? [word, 'g_first'] : ['Q_' + name], ask = () => n ? short() : [T ? 't_coal' : 'd_water', ...short()];
    const cand = shuffle([...letterIds.map(x => AB[x][0]), ...(fin ? ['ך', 'ם', 'ן', 'ף', 'ץ'] : [])]).filter(x => x !== c && !near(x, c, SOUND) && !(fin && x === AB[base][0])), alike = cand.filter(x => near(x, c, LOOK)), other = cand.filter(x => !near(x, c, LOOK));
    const o = shuffle([c, ...(lv > 1 ? alike.slice(0, 2) : []), ...other].slice(0, 6));
    const F = frame({name: 'quest', step: [n, 5], ask, stage: `<div class="lumps">${o.map((x, i) => `<button data-c="${x}" style="translate:0 ${[0, 14, -6, 10, -8, 6][i]}px" aria-label="${x}"><b>${x}</b></button>`).join('')}</div>`,
      land: T ? `<div class="loco">${loco}</div><button class="car c0" data-t aria-label="הקרון של הפחם"><span class="coal">${'<u></u>'.repeat(n)}</span><i></i><b></b></button>` : `<button class="plant" data-t aria-label="הפרח" style="--g:${.34 + n * .14}">${n > 3 ? flower(FC[0]) : `<svg viewBox="0 0 50 100" aria-hidden="true"><path d="M25 40V100" stroke="#1f6b3a" stroke-width="6"/><path d="M25 78c14 0 18-9 18-15-12 0-18 6-18 15z" fill="#2b8340"/><path d="M25 88c-14 0-18-9-18-15 12 0 18 6 18 15z" fill="#2b8340"/><ellipse cx="25" cy="34" rx="10" ry="15" fill="#2b8340"/></svg>`}</button>`});
    let err = 0; const tg = $('[data-t]'); place(tg, () => say(short()));
    $$('[data-c]').forEach(b => draggable(b, {targets: () => [tg], pick: () => F.nudge(), drop: async () => { if (F.over) return; F.nudge();
      if (b.dataset.c !== c) { bounce(b); err++; if (err > 1) $(`[data-c="${c}"]`).classList.add('hint'); say(err > 1 ? short() : ['almost', ...short()]); return; }
      F.over = true; F.stop(); b.classList.add('gone'); if (T) $('.coal').insertAdjacentHTML('beforeend', '<u class="grow"></u>'); else tg.style.setProperty('--g', n > 3 ? 1.05 : .34 + (n + 1) * .14); F.dot(n); n++;
      await say(byWord ? ['L_' + base] : n < 5 ? [praise()] : []); if (!F.live()) return; if (n < 5) return round(); if (T) $('.land').classList.add('leave'); await say([T ? 't_arr' : 'd_arr']); if (F.live()) end(); }}));
    say(ask()); };
  round();
}
/* ---------- game 4: find the pairs ---------- */
function pairsGame(lv, end) {
  const fin = lv > 0 && lv % 2 === 1, n = lv < 2 ? 3 : 4; let ids;
  do ids = some(fin ? letterIds.filter(x => AB[x][5]) : letterIds, n); while (!noClash(ids.map(x => AB[x][3])) || ids.some((a, i) => ids.some((b, j) => i < j && near(AB[a][0], AB[b][0], SOUND))));
  const cards = shuffle(ids.flatMap(x => [[x, 0], [x, 1]])), ask = () => [fin ? 'g_memfin' : 'g_memory'];
  const F = frame({name: 'pairs', ask, stage: `<div class="cards m${cards.length}">${cards.map(([x, s], i) => `<button data-m="${i}" aria-label="קלף ${i + 1}"><span class="back">${gi() ? `<svg viewBox="-2 -4 54 58">${petals(FC[2])}</svg>` : `<svg viewBox="-4 -4 104 128">${LOCO}</svg>`}</span><span class="face">${!s ? `<b>${AB[x][0]}</b>` : fin ? `<b>${AB[x][5]}</b>` : `<span class="pic">${pictureOf(AB[x][3])}</span>`}</span></button>`).join('')}</div>`, land: ''});
  let up = [], busy = false, left = n; const voice = ([x, s]) => !s ? x : fin ? AB[x][4] : AB[x][3];
  $$('[data-m]').forEach(b => b.onclick = async () => { const c = cards[+b.dataset.m]; if (busy || b.classList.contains('up')) return; F.nudge(); b.classList.add('up'); up.push([b, c]); if (up.length === 1) { say([voice(c)]); return; }
    busy = true; const [p, q] = up; up = []; await say([voice(c)]); if (!F.live()) return;
    if (p[1][0] === q[1][0]) { p[0].classList.add('pair', 'yes'); q[0].classList.add('pair', 'yes'); left--; busy = false; if (fin || left) { if (!left) { busy = true; F.stop(); await say(['g_pairs']); if (F.live()) end(); return; } say(fin ? [praise()] : ['L_' + p[1][0]]); return; }
      busy = true; F.stop(); await say(['L_' + p[1][0], 'g_pairs']); if (F.live()) end(); return; }
    await wait(650); if (!F.live()) return; p[0].classList.remove('up'); q[0].classList.remove('up'); busy = false; });
  say(ask());
}
