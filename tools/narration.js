// บทพูดของวิดีโอ และรายการคำอ่านตัวเลขสำหรับเพลงกับโหมดฟังแล้วตอบ
require('../js/data.js');
const { T, ALL, KS } = globalThis.KK;
const D = ['ศูนย์', 'หนึ่ง', 'สอง', 'สาม', 'สี่', 'ห้า', 'หก', 'เจ็ด', 'แปด', 'เก้า'];
function th(n) {
  if (n < 10) return D[n];
  let s = '';
  if (n >= 1000) { s += D[Math.floor(n / 1000)] + 'พัน'; n %= 1000; }
  if (n >= 100) { s += D[Math.floor(n / 100)] + 'ร้อย'; n %= 100; }
  if (n >= 10) { const t = Math.floor(n / 10); s += (t === 1 ? '' : t === 2 ? 'ยี่' : D[t]) + 'สิบ'; n %= 10; if (n === 1) return s + 'เอ็ด'; }
  else if (n === 1 && s) return s + 'เอ็ด';
  return s + (n ? D[n] : '');
}
const read = s => s.replace(/\d+/g, m => th(+m)).replace(/×/g, 'คูณ').replace(/\+/g, 'บวก').replace(/−/g, 'ลบ').replace(/÷/g, 'หาร').replace(/=/g, 'ได้');
const ks = n => [[6, 4, 8], [7, 3, 6], [8, 6, 7]][n % 3];
// แต่ละบท: รายการท่อน { kind, k, i, say }
function script(n) {
  const [a, b, q] = ks(n), S = [];
  S.push({ kind: 'title', say: `แม่ ${n} ใช้เทคนิค ${T[n].title}` });
  if (n === 9) S.push({ kind: 'hand', k: 0, say: 'กางนิ้วออกทั้งสิบนิ้ว' }, { kind: 'hand', k: 4, i: 0, say: '9 คูณ 4 ให้พับนิ้วที่ 4 ลง' }, { kind: 'hand', k: 4, i: 1, say: 'ด้านซ้ายเหลือ 3 นิ้ว ด้านขวาเหลือ 6 นิ้ว คำตอบคือ 36' });
  S.push({ kind: 'ex', k: a, i: -1, say: `ตัวอย่าง ${n} คูณ ${a}` });
  T[n].steps(a).forEach(([e, l], i) => S.push({ kind: 'ex', k: a, i, say: `${l} ${e}` }));
  S.push({ kind: 'ex', k: b, i: -1, say: `ข้อต่อไป ${n} คูณ ${b}` });
  T[n].steps(b).forEach(([e], i) => S.push({ kind: 'ex', k: b, i, say: e }));
  S.push({ kind: 'quiz', k: q, i: 0, say: `ลองตอบเอง ${n} คูณ ${q} ได้เท่าไร` }, { kind: 'quiz', k: q, i: 1, say: `คำตอบคือ ${n * q}` });
  S.push({ kind: 'end', say: `เก่งมาก ฝึกแม่ ${n} บ่อยๆ แล้วจะตอบได้ทันที` });
  return S.map(s => ({ ...s, say: read(s.say) }));
}
const nums = [...new Set([...Array(25).keys()].map(i => i + 1).concat(ALL.flatMap(n => KS.map(k => n * k))))].sort((a, b) => a - b);
const numBatches = [];
for (let i = 0; i < nums.length; i += 30) numBatches.push(nums.slice(i, i + 30));
module.exports = { th, read, script, nums, numBatches };
if (require.main === module) {
  const P = ' <long pause> ';
  const jobs = [
    ...numBatches.map((b, i) => ({ id: 'num' + i, text: b.map(th).join('...' + P) })),
    { id: 'word', text: ['คูณ', 'ได้เท่าไร', 'ถูกต้อง', 'เก่งมาก', 'ลองใหม่อีกครั้ง', 'รอบนี้หนูตอบเองนะ'].join('...' + P) },
    ...ALL.map(n => ({ id: 'v' + n, text: script(n).map(s => s.say).join('.' + P) })),
  ];
  require('fs').writeFileSync(process.argv[2], JSON.stringify(jobs));
  console.log(jobs.length, nums.length, jobs.map(j => j.text.length).join(' '));
  console.log(jobs.find(j => j.id === 'v9').text, '\n', jobs.find(j => j.id === 'v25').text);
}
