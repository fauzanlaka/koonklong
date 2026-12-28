// สร้างเสียงอ่าน เพลง และวิดีโอ: node tools/make-media.mjs <voices.json: {"num0":"ไฟล์.wav","v2+v3":"ไฟล์.wav"}> <three.module.js> [audio|songs|video|stills] [แม่,...]
import { createRequire } from 'module'; import fs from 'fs'; import http from 'http'; import os from 'os'; import path from 'path'; import { spawn, spawnSync } from 'child_process';
const require = createRequire(import.meta.url), { script, numBatches, th } = require('./narration.js'), KK = globalThis.KK;
const [, , voiceFile, threeFile, what = 'all', only] = process.argv, SR = 44100, ROOT = path.resolve(import.meta.dirname, '..');
const list = only ? only.split(',').map(Number) : KK.ALL, voice = JSON.parse(fs.readFileSync(voiceFile)), refs = JSON.parse(fs.readFileSync(path.join(path.dirname(voiceFile), 'refs.json')));
const ff = (args, input) => { const r = spawnSync('ffmpeg', ['-v', 'error', '-y', ...args], { input, maxBuffer: 1 << 30 }); if (r.status) throw Error(r.stderr.toString()); return r.stdout; };
const f32 = b => new Float32Array(b.buffer.slice(b.byteOffset, b.byteOffset + (b.length & ~3)));
const enc = (a, file, rate = '72k') => ff(['-f', 'f32le', '-ar', SR, '-ac', 1, '-i', 'pipe:0', '-b:a', rate, file].map(String), Buffer.from(a.buffer, a.byteOffset, a.byteLength));
// ตัดเสียงเป็นท่อนตามช่วงเงียบที่ยาวที่สุด
const cache = {}, sizeOf = id => id === 'word' ? 6 : id[0] === 'v' ? script(+id.slice(1)).length : numBatches[+id.slice(3)].length;
const textsOf = id => id === 'word' ? null : id[0] === 'v' ? script(+id.slice(1)).map(x => x.say) : numBatches[+id.slice(3)].map(th);
function split(id) {
  const key = Object.keys(voice).find(k => k.split('+').includes(id)), ids = key.split('+'), at = ids.slice(0, ids.indexOf(id)).reduce((a, x) => a + sizeOf(x), 0);
  return (cache[key] ??= cutFile(key, ids.reduce((a, x) => a + sizeOf(x), 0), ids.flatMap(textsOf))).slice(at, at + sizeOf(id));
}
// เลือกจุดตัดที่ทำให้ความยาวแต่ละท่อนใกล้เคียงกับที่คาดไว้ที่สุด และตัดตรงช่วงเงียบยาว
function cutFile(id, N, texts) {
  const a = f32(ff(['-i', voice[id], '-f', 'f32le', '-ar', String(SR), '-ac', '1', 'pipe:1'])), h = 441, e = [];
  for (let i = 0; i + h < a.length; i += h) { let s = 0; for (let j = 0; j < h; j++) s += a[i + j] ** 2; e.push(Math.sqrt(s / h)); }
  const thr = Math.max(...e) * .035, f = e.findIndex(x => x > thr), l = e.findLastIndex(x => x > thr), G = []; let st = -1;
  for (let i = f; i <= l; i++) { if (e[i] < thr) { if (st < 0) st = i; } else if (st >= 0) { if (i - st >= 14) G.push([st, i]); st = -1; } }
  const ref = texts?.[0] ? texts.map(t => refs[t]) : Array(N).fill(1), S = [f, ...G.map(g => g[1])], E = [...G.map(g => g[0]), l + 1], M = S.length, gl = G.map(g => (g[1] - g[0]) / 100), cg = [0]; gl.forEach(x => cg.push(cg.at(-1) + x));
  const speech = (l - f) / 100 - gl.reduce((x, y) => x + y, 0), sc = speech / ref.reduce((x, y) => x + y, 0), W = texts?.[0] ? 1 : 0;
  // ต้นทุนของการให้ช่วง p..q-1 เป็นท่อน i
  const cost = (i, p, q) => { const inner = cg[q - 1] - cg[p], d = (E[q - 1] - S[p]) / 100 - inner; return W * 6 * Math.log((d + .2) / (ref[i] * sc + .2)) ** 2 + inner * 2.5; };
  const D = Array.from({ length: N + 1 }, () => Array(M + 1).fill(Infinity)), P = D.map(r => r.slice()); D[0][0] = 0;
  for (let i = 0; i < N; i++) for (let q = i + 1; q <= M; q++) for (let p = Math.max(i, q - 9); p < q; p++) { const c = D[i][p] + cost(i, p, q); if (c < D[i + 1][q]) { D[i + 1][q] = c; P[i + 1][q] = p; } }
  const B = []; for (let i = N, q = M; i > 0; i--) { const p = P[i][q]; B.unshift([p, q]); q = p; }
  const bad = B.map(([p, q], i) => [i, cost(i, p, q)]).filter(x => x[1] > 2.2).map(([i, c]) => `#${i} ${texts?.[i] ?? ''} (${((E[B[i][1] - 1] - S[B[i][0]]) / 100).toFixed(2)}s คาด ${(ref[i] * sc).toFixed(2)}s)`);
  console.log(id, 'ท่อน', N, 'ช่วง', M, bad.length ? '\n   ตรวจ: ' + bad.join('\n         ') : 'ผ่าน');
  return B.map(([p, q]) => { const s = a.slice(Math.max(0, (S[p] - 4) * h), (E[q - 1] + 7) * h); let pk = 0; for (const x of s) pk = Math.max(pk, Math.abs(x)); for (let j = 0; j < s.length; j++) s[j] *= .85 / pk * Math.min(1, j / 200, (s.length - j) / 900); return s; });
}
const mix = (d, s, t, g = 1) => { const o = Math.round(t * SR); for (let i = 0; i < s.length && o + i < d.length; i++) d[o + i] += s[i] * g; };
const say = {};
const loadWords = () => { numBatches.forEach((b, i) => split('num' + i).forEach((s, j) => say[b[j]] = s)); split('word').forEach((s, i) => say[['koon', 'q', 'good', 'great', 'again', 'you'][i]] = s); };
// เครื่องดนตรีสังเคราะห์
const pluck = (f, d = .5) => Float32Array.from({ length: d * SR }, (_, i) => { const t = i / SR; return Math.min(1, i / 60) * Math.exp(-t * 8) * (Math.sin(6.2832 * f * t) + .35 * Math.exp(-t * 20) * Math.sin(6.2832 * f * 4 * t)); });
const bass = (f, d = .5) => Float32Array.from({ length: d * SR }, (_, i) => { const t = i / SR; return Math.min(1, i / 200) * Math.exp(-t * 4) * (Math.sin(6.2832 * f * t) + .3 * Math.sin(12.566 * f * t)); });
const kick = Float32Array.from({ length: .22 * SR }, (_, i) => { const t = i / SR; return Math.exp(-t * 18) * Math.sin(6.2832 * (50 * t + 5 * (1 - Math.exp(-t * 35)))); });
let sd = 7; const noise = () => (sd = (sd * 16807) % 2147483647) / 1073741823 - 1;
const hat = Float32Array.from({ length: .05 * SR }, (_, i) => noise() * Math.exp(-i / SR * 90)), clap = Float32Array.from({ length: .16 * SR }, (_, i) => noise() * Math.exp(-i / SR * 28));
const hz = m => 440 * 2 ** ((m - 69) / 12);
function band(d, bars, bar, n, g = 1, drums = true) {
  const prog = [[0, 7, 9, 5], [0, 9, 5, 7], [5, 7, 0, 9], [0, 5, 7, 0]][n % 4], key = [0, 2, -3, 5, -1][n % 5], b = bar / 4;
  for (let i = 0; i < bars; i++) { const r = prog[i % 4], tri = r === 9 ? [0, 3, 7, 12] : [0, 4, 7, 12], T = i * bar, last = i === bars - 1;
    if (last) { tri.forEach(x => mix(d, pluck(hz(60 + key + x), 1.4), T, .13 * g)); mix(d, bass(hz(36 + key), 1.4), T, .3 * g); break; }
    [0, 2, 1, 2, 3, 2, 1, 2].forEach((x, j) => mix(d, pluck(hz(60 + key + r % 12 + tri[(x + n) % 4])), T + j * b / 2, (j % 2 ? .07 : .11) * g));
    [0, 1.5, 2, 3.5].forEach((x, j) => mix(d, bass(hz(36 + key + r + (j === 3 ? 7 : 0)), b * .9), T + x * b, .26 * g));
    if (drums) { [0, 2, 2.5].forEach(x => mix(d, kick, T + x * b, .42 * g)); [1, 3].forEach(x => mix(d, clap, T + x * b, .13 * g)); for (let j = 0; j < 8; j++) mix(d, hat, T + j * b / 2, .06 * g); } }
}
const limit = a => { for (let i = 0; i < a.length; i++) a[i] = Math.tanh(a[i] * 1.05) * .92; return a; };
const squeeze = (s, max) => { const d = s.length / SR; if (d <= max) return s; const r = Math.min(1.9, d / max); return f32(ff(['-f', 'f32le', '-ar', String(SR), '-ac', '1', '-i', 'pipe:0', '-af', `atempo=${r}`, '-f', 'f32le', 'pipe:1'], Buffer.from(s.buffer, s.byteOffset, s.byteLength))); };

if (['all', 'audio', 'songs'].includes(what)) loadWords();
if (what === 'check') { for (const k in voice) split(k.split('+')[0]); process.exit(); }
if (['all', 'audio'].includes(what)) for (const k in say) enc(say[k], `${ROOT}/media/say/${k}.mp3`, '48k');
if (['all', 'songs'].includes(what)) for (const n of list) {
  const g = KK.song(n), b = g.bar / 4, d = new Float32Array(Math.ceil((g.end + 1.5) * SR)); band(d, 30, g.bar, n, .8);
  const N = squeeze(say[n], b * .95);
  for (const k of KK.KS) { const K = squeeze(say[k], b * .95), A = squeeze(say[n * k], b * 1.95), t1 = g.r1 + (k - 1) * g.bar, t2 = g.r2 + (k - 1) * g.bar; mix(d, N, t1); mix(d, K, t1 + b); mix(d, A, t1 + 2 * b); mix(d, N, t2); mix(d, K, t2 + b); }
  mix(d, squeeze(say.you, g.bar * .95), g.r2 - g.bar); mix(d, say.great, g.end - 2 * g.bar + g.bar * .1); enc(limit(d), `${ROOT}/media/songs/${n}.mp3`); console.log('เพลง', n);
}
if (['all', 'video', 'stills'].includes(what)) {
  const FPS = 25, tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'koon-')), job = [];
  for (const n of list) { const S = script(n), v = split('v' + n); let t = .5; const segs = S.map((s, i) => { const d = v[i].length / SR, at = i ? t : 0, sayAt = t; t += d + (s.kind === 'quiz' && s.i === 0 ? 3.3 : s.kind === 'ex' && s.i < 0 ? .5 : .45); return { ...s, t: at, sayAt, d: d + (i ? 0 : .5) }; });
    const len = t + 1.6, a = new Float32Array(Math.ceil(len * SR)); band(a, Math.floor(len / 2.5), 2.5, n, .26, false); v.forEach((s, i) => mix(a, s, segs[i].sayAt)); const q = segs.find(s => s.kind === 'quiz'); [0, 1, 2].forEach(j => mix(a, pluck(hz(72), .3), q.sayAt + v[segs.indexOf(q)].length / SR + .2 + j, .3)); mix(a, pluck(hz(84), .8), segs.find(s => s.kind === 'quiz' && s.i === 1).t, .3);
    const wav = `${tmp}/${n}.wav`; enc(limit(a), wav); const P = { n, segs, len, fps: FPS, wav }; if (what === 'stills') P.only = segs.map(s => s.t + Math.max(.3, s.d - .1)); job.push(P); }
  const enc264 = {}, T0 = Date.now();
  const getEnc = P => enc264[P.n] ??= what === 'stills' ? spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'image2pipe', '-c:v', 'mjpeg', '-i', '-', '-vf', 'scale=480:-1,tile=4x4', '-frames:v', '1', `${tmp}/still-${P.n}.jpg`]) :
    spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'image2pipe', '-framerate', FPS, '-c:v', 'mjpeg', '-i', '-', '-i', P.wav, '-c:v', 'libx264', '-preset', 'medium', '-crf', '26', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '96k', '-movflags', '+faststart', '-shortest', `${ROOT}/media/videos/${P.n}.mp4`].map(String), { stdio: ['pipe', 'inherit', 'inherit'] });
  const srv = http.createServer(async (q, r) => {
    const u = new URL(q.url, 'http://x'), P = job.find(j => j.n === +u.searchParams.get('n'));
    if (u.pathname === '/job') return r.end(JSON.stringify(job));
    if (u.pathname === '/frames') { const e = getEnc(P); for await (const c of q) if (!e.stdin.write(c)) await new Promise(z => e.stdin.once('drain', z)); return r.end(); }
    if (u.pathname === '/end') { const e = getEnc(P); const done = new Promise(z => e.on('close', z)); e.stdin.end(); await done; console.log('วิดีโอ', P.n, P.len.toFixed(1) + 's', ((Date.now() - T0) / 1000).toFixed(0) + 's'); return r.end(); }
    if (u.pathname === '/done') { r.end(); chrome.kill(); srv.close(); console.log('เสร็จ', tmp); return setTimeout(() => process.exit(), 500); }
    const f = u.pathname === '/three.module.js' ? threeFile : path.join(ROOT, u.pathname); if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.statusCode = 404; return r.end(); }
    r.setHeader('content-type', f.endsWith('.html') ? 'text/html' : 'text/javascript'); fs.createReadStream(f).pipe(r);
  }).listen(0, '127.0.0.1');
  await new Promise(z => srv.once('listening', z));
  var chrome = spawn('/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', ['--headless=new', '--use-angle=metal', '--enable-logging=stderr', '--no-first-run', '--disable-background-timer-throttling', `--user-data-dir=${tmp}/chrome`, `http://127.0.0.1:${srv.address().port}/tools/render.html`]);
  chrome.stderr.on('data', d => { const s = d.toString(); if (/CONSOLE/.test(s)) console.log(s.trim()); });
}
