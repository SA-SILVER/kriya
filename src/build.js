// Builds ../index.html (one file: fonts, pictures, code). `--trial <dir>` also writes a copy without service worker.
const fs = require('fs'), path = require('path'), crypto = require('crypto'), root = path.join(__dirname, '..');
const [,, fontDir, picFile, flag, trialDir, voiceFile] = process.argv, rd = f => fs.readFileSync(path.join(__dirname, f), 'utf8');
const {W, S, FRIENDS, EXTRA} = require('./data.js'), icons = JSON.parse(fs.readFileSync(picFile, 'utf8')).icons, clips = fs.readFileSync(root + '/audio/clips.json', 'utf8');
// the king is a man with a crown
const part = (n, t) => `<g transform="${t}">${icons[n].body}</g>`; icons.KING = {body: part('man-beard', 'translate(2.5 6) scale(.82)') + part('crown', 'translate(7.2 -1.500) scale(.55)')};
const names = [...new Set([...EXTRA, ...Object.values(FRIENDS).flat(), ...Object.values(W).map(w => w[1]), ...Object.values(S).flatMap(s => [s[1], s[2]])])].sort();
const pics = Object.fromEntries(names.map(n => { if (!icons[n]) throw Error('no picture ' + n); return [n, icons[n].body]; }));
const F = [['Fredoka', 'fredoka', 600], ['Noto', 'noto-sans-hebrew', 500], ['Noto', 'noto-sans-hebrew', 800]];
const css = F.flatMap(([n, p, w]) => ['hebrew', 'latin'].map(s => `@font-face{font-family:${n};font-weight:${w};${s === 'latin' ? 'unicode-range:U+20-7E;' : ''}src:url(data:font/woff2;base64,${fs.readFileSync(`${fontDir}/x-fontsource-${p}-5.3.1.tgz/package/files/${p}-${s}-${w}-normal.woff2`).toString('base64')})}`)).join('\n');
const v = JSON.parse(fs.readFileSync(root + '/version.json', 'utf8')), [y, m, d] = v.date.split('-');
const js = `{const CLIPS=${clips},PICS=${JSON.stringify(pics)};\n${rd('data.js').replace(/^if \(typeof module.*$/m, '')}\n${rd('app.js').replace('/*GAMES*/', () => rd('games.js')).replace("'use strict';", '').replace('/*VERSION*/', v.version).replace('/*DATE*/', `${+d}.${+m}.${y}`)}}`;
const page = (head, code) => rd('shell.html').replace('<!--HEAD-->', () => head).replace('/*FONTS*/', () => css).replace('/*STYLE*/', () => rd('style.css')).replace('/*SCRIPT*/', () => code);
const hash = crypto.createHash('sha256').update(js).digest('base64');
fs.writeFileSync(root + '/index.html', page(`<meta http-equiv="Content-Security-Policy" content="default-src 'self'; script-src 'self' 'sha256-${hash}'; style-src 'self' 'unsafe-inline'; font-src data:; img-src 'self' data:; connect-src 'self' https://api.github.com; object-src 'none'; base-uri 'none'; form-action 'none'">
<meta name="referrer" content="no-referrer"><meta name="theme-color" content="#ffffff"><link rel="manifest" href="manifest.json"><link rel="icon" href="icon-192.png"><link rel="apple-touch-icon" href="icon-192.png">`, js));
if (flag === '--trial') fs.writeFileSync(trialDir + '/index.html', page('<meta name="claude:search" content="משחק לימוד קריאה בעברית לגיל הגן, עם הוראות קוליות בלשון נקבה. בוחרים עולם, רכבת או גינה, ומתקדמים בשש רמות מצלילים ועד משפטים קצרים. יש גם מסך לצביעת האותיות, מסך סימני ניקוד וארבעה משחקים עם מטרה.">', 'window.TRIAL=1;' + (voiceFile ? `window.VOICE=${fs.readFileSync(voiceFile, 'utf8')};` : '') + js));
console.log('pictures', names.length, 'index', fs.statSync(root + '/index.html').size);
