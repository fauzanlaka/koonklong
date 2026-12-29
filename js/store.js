// ข้อมูลนักเรียน เก็บไว้ในเครื่องนี้เท่านั้น (localStorage)
(function () {
  const KEY = 'koonklong1', K = KK;
  const blank = () => ({ v: 1, students: [], cur: null, openAll: false, sound: true });
  let db; try { db = Object.assign(blank(), JSON.parse(localStorage.getItem(KEY)) || {}); } catch { db = blank(); }
  let warned = false;
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(db)); } catch { if (!warned) { warned = true; K.toast('เครื่องนี้บันทึกข้อมูลไม่ได้ ความก้าวหน้าจะหายเมื่อปิดหน้า'); } } };
  const newStudent = (name, room = '') => ({ id: Date.now().toString(36) + Math.random().toString(36).slice(2, 8), name: name.trim().slice(0, 60), room: room.trim().slice(0, 20), facts: {}, stars: {}, coins: 0, badges: [], tests: [], best: {}, at: Date.now() });
  const me = () => { let s = db.students.find(x => x.id === db.cur); if (!s) { s = db.students[0] || newStudent('ผู้เล่น 1'); if (!db.students.length) db.students.push(s); db.cur = s.id; save(); } return s; };
  const has = () => db.students.some(x => x.id === db.cur);
  const limit = n => n <= 12 ? 3 : 6; // วินาทีที่ถือว่า "ตอบได้ทันที"
  // เก็บ 5 ครั้งล่าสุดของแต่ละข้อ: เวลาเป็นวินาที หรือ -1 เมื่อตอบผิด
  const record = (n, k, ok, sec) => { const s = me(), f = s.facts[n + 'x' + k] ||= []; f.push(ok ? Math.max(.1, Math.round(sec * 10) / 10) : -1); if (f.length > 5) f.shift(); if (ok) s.coins += sec <= limit(n) ? 2 : 1; s.at = Date.now(); badges(s); save(); K.drawTop?.(); };
  // 0 ยังไม่ฝึก, 1 ยังไม่แม่น, 2 ถูกแต่ช้า, 3 คล่อง
  const fact = (s, n, k) => { const f = s.facts[n + 'x' + k]; if (!f?.length) return 0; const l = f.slice(-3); if (l.includes(-1)) return l.length > 1 && l.at(-1) > 0 && l.at(-2) > 0 ? 2 : 1; return l.length >= 2 && l.reduce((a, b) => a + b) / l.length <= limit(n) ? 3 : 2; };
  const table = (s, n) => { const v = K.KS.map(k => fact(s, n, k)), seen = v.filter(Boolean).length; return { pct: Math.round(v.filter(x => x === 3).length / 12 * 100), seen, st: !seen ? 0 : v.filter(x => x === 1).length >= 4 ? 1 : v.filter(x => x === 3).length >= 10 ? 3 : 2 }; };
  const passed = (s, n) => (s.stars[n] || 0) > 0;
  const count = (s, L = K.ALL) => L.filter(n => passed(s, n)).length;
  const open = (s, n) => db.openAll || passed(s, n) || n === 2 || passed(s, n - 1);
  const next = s => K.ALL.find(n => !passed(s, n));
  const stage = s => { const c = count(s); return c >= 24 ? 5 : c >= 17 ? 4 : c >= 11 ? 3 : c >= 5 ? 2 : c >= 1 ? 1 : 0; };
  const fluent = s => K.ALL.reduce((a, n) => a + K.KS.filter(k => fact(s, n, k) === 3).length, 0);
  const BADGES = [
    ['first', 'ก้าวแรก', 'ชนะบอสตัวแรก', s => count(s) >= 1], ['five', 'นักสู้', 'ชนะบอส 5 ตัว', s => count(s) >= 5],
    ['lv1', 'จบเลเวล 1', 'ผ่านแม่ 2 ถึง 12', s => count(s, K.L1) === 11], ['lv2', 'จบเลเวล 2', 'ผ่านแม่ 13 ถึง 25', s => count(s, K.L2) === 13],
    ['fast', 'สายฟ้า', 'ตอบได้ทันที 50 ข้อ', s => fluent(s) >= 50], ['flash', 'คล่องตัวจริง', 'ตอบได้ทันที 132 ข้อ', s => fluent(s) >= 132],
    ['perfect', 'ไร้พ่าย', 'ได้ 3 ดาว 5 แม่', s => Object.values(s.stars).filter(x => x === 3).length >= 5], ['race', 'นักแข่ง', 'แข่งกับเวลาได้ 25 ข้อ', s => (s.best.race || 0) >= 25],
    ['pop', 'มือแม่น', 'ยิงลูกโป่งได้ 20 ลูก', s => (s.best.pop || 0) >= 20], ['ear', 'หูไว', 'ฟังแล้วตอบถูกติดกัน 10 ข้อ', s => (s.best.ear || 0) >= 10],
    ['rich', 'เศรษฐีน้อย', 'สะสม 500 เหรียญ', s => s.coins >= 500], ['test', 'พัฒนาขึ้น', 'หลังเรียนได้มากกว่าก่อนเรียน', s => [1, 2].some(l => { const g = k => s.tests.filter(t => t.level === l && t.kind === k).at(-1)?.score; return g('post') > g('pre'); })]];
  const badges = s => BADGES.forEach(([id, name, , f]) => { if (!s.badges.includes(id) && f(s)) { s.badges.push(id); K.toast('ได้ป้ายรางวัลใหม่: ' + name); } });
  const best = (key, v) => { const s = me(), up = v > (s.best[key] || 0); if (up) s.best[key] = v; badges(s); save(); return up; };
  // เลือกข้อที่ยังไม่แม่นให้ออกบ่อยกว่า
  let lastQ = ''; const pick = (tables, s = me()) => { const all = tables.flatMap(n => K.KS.map(k => [n, k, [3, 6, 4, 1][fact(s, n, k)]])).filter(q => tables.length * 12 < 2 || q[0] + 'x' + q[1] !== lastQ); let r = Math.random() * all.reduce((a, q) => a + q[2], 0); const q = all.find(q => (r -= q[2]) <= 0) || all[0]; lastQ = q[0] + 'x' + q[1]; return [q[0], q[1]]; };
  // ตัวเลือกหลอกมาจากความผิดพลาดที่พบบ่อย
  const choices = (n, k, c = 4) => { const a = n * k, set = new Set([a]), pool = [n * (k + 1), n * (k - 1), (n + 1) * k, (n - 1) * k, a + 10, a - 10, a + 2, a + 1, a - 1].filter(x => x > 0 && x !== a).sort(() => Math.random() - .5); for (const p of pool) { if (set.size >= c) break; set.add(p); } for (let i = 3; set.size < c; i++) set.add(a + i); return shuffle([...set]); };
  const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  // ตรวจข้อมูลนำเข้าก่อนรวม
  const clean = o => { if (!o || typeof o !== 'object' || typeof o.id !== 'string' || typeof o.name !== 'string') return null; const s = newStudent(o.name, String(o.room || '')); s.id = o.id.replace(/[^\w-]/g, '').slice(0, 40); if (!s.id) return null;
    const num = (x, a, b) => Math.min(b, Math.max(a, Number(x) || 0));
    for (const n of K.ALL) { if (num(o.stars?.[n], 0, 3)) s.stars[n] = Math.round(num(o.stars[n], 0, 3)); for (const k of K.KS) { const f = o.facts?.[n + 'x' + k]; if (Array.isArray(f)) s.facts[n + 'x' + k] = f.slice(-5).map(x => x === -1 ? -1 : num(x, .1, 999)); } }
    s.coins = num(o.coins, 0, 1e7); s.badges = BADGES.map(b => b[0]).filter(b => Array.isArray(o.badges) && o.badges.includes(b)); for (const k of ['race', 'pop', 'ear']) if (o.best?.[k]) s.best[k] = num(o.best[k], 0, 9999);
    s.tests = (Array.isArray(o.tests) ? o.tests : []).slice(-60).map(t => ({ kind: t.kind === 'post' ? 'post' : 'pre', level: t.level === 2 ? 2 : 1, score: num(t.score, 0, 20), total: 20, sec: num(t.sec, 0, 9999), at: num(t.at, 0, 9e15) })); s.at = num(o.at, 0, 9e15); return s; };
  const merge = list => { let c = 0; for (const o of list) { const s = clean(o); if (!s) continue; const i = db.students.findIndex(x => x.id === s.id); if (i < 0) db.students.push(s); else if (s.at >= db.students[i].at) db.students[i] = s; else continue; c++; } save(); return c; };
  Object.assign(K, { get db() { return db; }, save, newStudent, me, has, limit, record, fact, table, passed, count, open, next, stage, fluent, BADGES, best, pick, choices, shuffle, merge, badgeCheck: () => { badges(me()); save(); } });
})();
