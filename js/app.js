// โครงหน้า เส้นทาง และส่วนเรียนรู้
(function () {
  const K = KK, $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)], app = $('#app');
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  let tt; const toast = m => { const t = $('#toast'); t.textContent = m; t.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => t.classList.remove('on'), 3200); };
  const starsHTML = c => [1, 2, 3].map(i => ART.star(i <= c)).join('');
  // เสียง
  let ac; const beep = (f, d = .14, t = 0, type = 'triangle') => { if (!K.db.sound) return; try { ac ||= new (window.AudioContext || webkitAudioContext)(); ac.resume(); const o = ac.createOscillator(), g = ac.createGain(), T = ac.currentTime + t; o.type = type; o.frequency.value = f; g.gain.setValueAtTime(.16, T); g.gain.exponentialRampToValueAtTime(.001, T + d); o.connect(g).connect(ac.destination); o.start(T); o.stop(T + d); } catch { } };
  const sfx = { ok: () => { beep(660); beep(990, .2, .09); }, no: () => beep(170, .3, 0, 'sawtooth'), win: () => [523, 659, 784, 1047].forEach((f, i) => beep(f, .28, i * .13)), tick: () => beep(880, .05) };
  let talking = 0, voice; const hush = () => { talking++; voice?.pause(); };
  const speak = async (...keys) => { const id = ++talking; voice?.pause(); for (const k of keys) { if (id !== talking) return; const a = voice = new Audio(`media/say/${k}.mp3`); await new Promise(r => { a.onended = a.onerror = a.onpause = r; a.play().catch(r); }); } return id === talking; };

  const NAV = [['home', 'แผนที่'], ['learn', 'เรียน'], ['practice', 'ฝึก'], ['games', 'เกม'], ['rewards', 'รางวัล'], ['teacher', 'ครู']];
  const group = { flash: 'practice', choice: 'practice', speed: 'practice', listen: 'practice', balloon: 'games', race: 'games', duel: 'games', boss: 'games', team: 'games', test: 'teacher' };
  const drawTop = () => { const v = (location.hash.slice(1) || 'home').split('/')[0], on = group[v] || v, s = K.has() ? K.me() : null;
    $('#top').innerHTML = `<a class="logo" href="#home">ถามปุ๊บ ตอบปั๊บ</a><nav aria-label="เมนูหลัก">${NAV.map(([h, t]) => `<a href="#${h}"${on === h ? ' aria-current="page"' : ''}>${t}</a>`).join('')}</nav>${s ? `<div class="who"><span>${ART.coin}${s.coins}</span><a href="#rewards">${esc(s.name)}</a></div>` : ''}`; };
  const views = {}; let leave = [];
  const onLeave = f => leave.push(f);
  const route = () => { leave.forEach(f => f()); leave = []; hush(); const [v, ...a] = (location.hash.slice(1) || 'home').split('/'); drawTop(); app.innerHTML = ''; (views[v] || views.home)(app, ...a); scrollTo(0, 0); app.focus({ preventScroll: true }); };
  const foot = `<footer class="band"><p>ถามปุ๊บ ตอบปั๊บ ฝึกสูตรคูณแม่ 2 ถึงแม่ 25 ข้อมูลความก้าวหน้าเก็บไว้ในเครื่องนี้เท่านั้น เสียงพูดและเพลงสร้างด้วยคอมพิวเตอร์</p><p class="noprint"><a href="#guide">วิธีเล่นสำหรับนักเรียน</a> <a href="#teacher/guide">คู่มือครู</a></p></footer>`;

  const land = `<svg class="land" viewBox="0 0 1200 400" preserveAspectRatio="none" aria-hidden="true"><path d="M0 190Q180 40 400 150T820 110t380 60v230H0z" fill="#a9dcc0"/><path d="M0 260Q260 110 560 230t640-30v200H0z" fill="#8fd07a"/><path d="M0 330q320-90 640-20t560-30v120H0z" fill="#bfe6a6"/></svg>`;
  views.home = el => {
    const s = K.has() ? K.me() : null, nx = s ? K.next(s) : 2, st = s ? K.stage(s) : 0;
    const stop = n => { const p = s && K.passed(s, n), o = s ? K.open(s, n) : n === 2, t = s ? K.table(s, n) : { pct: 0 }; return `<a class="stop${p ? ' pass' : ''}${n === nx ? ' next' : ''}" href="#learn/${n}" aria-label="แม่ ${n}"><b>${n}</b>${o || p ? '' : ART.lock}${p ? starsHTML(s.stars[n]) : ''}<small>${p ? 'คล่อง ' + t.pct + '%' : n === nx ? 'ไปต่อที่แม่นี้' : o ? 'สู้บอสได้' : 'ดูบทเรียนได้'}</small></a>`; };
    el.innerHTML = `<section class="hero band">${land}<div class="in"><div class="say"><h1>${s ? 'พร้อมไหม ' + esc(s.name) : 'ถามปุ๊บ ตอบได้ปั๊บ'}</h1><p>${s ? (nx ? `ผ่านแล้ว ${K.count(s)} จาก 24 แม่ ต่อไปคือแม่ ${nx}` : 'ผ่านครบทุกแม่แล้ว เก่งที่สุด') : 'ฝึกสูตรคูณแม่ 2 ถึงแม่ 25 ด้วยเทคนิคจำ วิดีโอ เพลง และเกม'}</p>
    ${s ? `<p class="row"><a class="btn hot" href="#learn/${nx || 25}">เรียนแม่ ${nx || 25}</a><a class="btn" href="#listen/${nx || 25}">ฟังแล้วตอบ</a></p>` : `<form id="hello" class="row"><input id="nm" name="nm" required maxlength="60" placeholder="ชื่อเล่นของหนู" aria-label="ชื่อเล่น" autocomplete="off"><button class="hot">เริ่มเล่น</button><a class="btn plain" href="#guide">วิธีเล่น</a></form>`}
    <div class="ele">${ART.elephant(st)}</div></div><div class="live" id="live"></div></div></section>
    <section class="band lv1"><div class="lvh"><h2>เลเวล 1 แม่ 2 ถึงแม่ 12</h2><p>จำด้วยเทคนิคและจังหวะ</p></div><div class="path">${K.L1.map(stop).join('')}</div></section>
    <section class="band lv2"><div class="lvh"><h2>เลเวล 2 แม่ 13 ถึงแม่ 25</h2><p>แตกเลข แล้วใช้แม่ที่จำได้จากเลเวล 1</p></div><div class="path">${K.L2.map(stop).join('')}</div></section>${foot}`;
    $('#hello')?.addEventListener('submit', e => { e.preventDefault(); const v = $('#nm').value.trim(); if (!v) return; const x = K.newStudent(v); K.db.students.push(x); K.db.cur = x.id; K.save(); route(); });
    const L = $('#live'); const ask = () => { if (!L.isConnected) return; const [n, k] = K.pickSafe(s, nx ? [nx, ...(s ? K.ALL.filter(m => K.passed(s, m)) : [3, 5])] : K.ALL), t0 = performance.now(); let miss = false;
      L.innerHTML = `<p class="q">${n} × ${k}</p><div class="opts">${K.choices(n, k).map(v => `<button data-v="${v}">${v}</button>`).join('')}</div><p class="fb" role="status"></p>`;
      $$('button', L).forEach(b => b.onclick = () => { const ok = +b.dataset.v === n * k, sec = (performance.now() - t0) / 1000; if (!miss && s) K.record(n, k, ok, sec); const f = $('.fb', L); if (ok) { b.className = 'ok'; sfx.ok(); f.className = 'fb good'; f.textContent = miss ? 'ถูกแล้ว จำไว้นะ' : `ถูกต้อง ใช้เวลา ${sec.toFixed(1)} วินาที`; $$('button', L).forEach(x => x.disabled = true); setTimeout(ask, 1100); } else { miss = true; b.className = 'no'; b.disabled = true; sfx.no(); f.className = 'fb bad'; f.textContent = 'ลองคิดแบบนี้: ' + K.T[n].steps(k)[0][0]; } }); };
    ask();
  };
  K.pickSafe = (s, t) => s ? K.pick(t) : (() => { const n = t[Math.floor(Math.random() * t.length)]; return [n, 2 + Math.floor(Math.random() * 8)]; })();

  views.learn = (el, a) => a && K.T[a] ? lesson(el, +a) : tableView(el);
  // ตารางสูตรคูณแบบกดดูภาพ
  function tableView(el) {
    let lv = 1, at = [3, 4];
    const draw = () => { const L = lv === 1 ? K.L1 : K.L2, [n, k] = at;
      el.innerHTML = `<section class="band sun"><h1>กดช่องไหนก็ได้ แล้วดูว่าคำตอบมาจากไหน</h1><div class="tabs">${[1, 2].map(l => `<button class="${l === lv ? '' : 'plain'}" data-l="${l}">เลเวล ${l}</button>`).join('')}</div>
      <div class="cols"><div class="scroll"><table class="grid" aria-label="ตารางสูตรคูณ" style="min-width:${lv === 1 ? 470 : 560}px"><tr><th>×</th>${L.map(x => `<th scope="col">${x}</th>`).join('')}</tr>${K.KS.map(q => `<tr><th scope="row">${q}</th>${L.map(x => `<td><button data-n="${x}" data-k="${q}" aria-label="${x} คูณ ${q}" class="${x === n && q === k ? 'at' : (x === n && q < k) || (q === k && x < n) ? 'hl' : ''}">${x * q}</button></td>`).join('')}</tr>`).join('')}</table></div>
      <div><h2>${n} × ${k} = ${n * k}</h2><p>เทคนิค: ${K.T[n].title}</p>${ART.dots(n, k)}<p class="row"><a class="btn" href="#learn/${n}">เปิดบทเรียนแม่ ${n}</a><button class="plain" id="hear">ฟังเสียง</button></p></div></div></section>
      <section class="band"><h2>บทเรียนทั้ง 24 แม่</h2><div class="menu">${K.ALL.map(x => `<a href="#learn/${x}"><svg viewBox="0 0 74 74" aria-hidden="true"><circle cx="37" cy="37" r="36" fill="${x > 12 ? '#2a2270' : '#ffc21a'}"/><text x="37" y="49" text-anchor="middle" font-family="Mali" font-weight="700" font-size="33" fill="${x > 12 ? '#fff' : '#231a4b'}">${x}</text></svg><span><h3>${K.T[x].title}</h3><p>${K.T[x].why}</p></span></a>`).join('')}</div></section>${foot}`;
      $$('[data-l]', el).forEach(b => b.onclick = () => { lv = +b.dataset.l; at = lv === 1 ? [3, 4] : [13, 7]; draw(); });
      $$('[data-n]', el).forEach(b => b.onclick = () => { at = [+b.dataset.n, +b.dataset.k]; const y = scrollY, x = $('.scroll', el).scrollLeft; draw(); scrollTo(0, y); $('.scroll', el).scrollLeft = x; $(`[data-n="${at[0]}"][data-k="${at[1]}"]`, el).focus({ preventScroll: true }); });
      $('#hear').onclick = () => speak(n, 'koon', k, n * k); };
    draw();
  }
  function lesson(el, n) {
    const T = K.T[n], s = K.has() ? K.me() : null, op = s ? K.open(s, n) : n === 2, i = K.ALL.indexOf(n);
    el.innerHTML = `<section class="band lead${n > 12 ? ' night' : ''}"><div class="leadg"><div class="big">${n}</div><div><h1>${T.title}</h1><p>${T.why}</p><p class="row"><a class="btn plain" href="#flash/${n}">แฟลชการ์ด</a><a class="btn plain" href="#speed/${n}">ตอบไว</a>${op ? `<a class="btn hot" href="#boss/${n}">สู้บอสแม่ ${n}</a>` : `<span class="row">${ART.lock} ชนะบอสแม่ ${n - 1} ก่อน แล้วจะสู้บอสแม่นี้ได้</span>`}</p></div></div></section>
    ${n === 9 ? `<section class="band sun"><h2>กดนิ้วที่ต้องการพับ</h2><div class="cols"><div id="hands"></div><div id="hs"></div></div></section>` : ''}
    <section class="band"><h2>ลองเปลี่ยนตัวคูณ แล้วดูภาพ</h2><div class="chips" role="group" aria-label="ตัวคูณ">${K.KS.map(k => `<button data-k="${k}">${k}</button>`).join('')}</div><div class="cols" style="margin-top:20px"><div id="pic"></div><div id="stp"></div></div></section>
    <section class="band wash"><div class="cols"><div><h2>วิดีโอสอนเทคนิค</h2><video controls preload="metadata" playsinline poster="media/videos/${n}.jpg" src="media/videos/${n}.mp4"></video></div><div><h2>เพลงแม่ ${n}</h2><p>รอบแรกฟังและร้องตาม รอบสองเพลงจะเว้นคำตอบไว้ให้หนูร้องเอง</p><audio id="song" controls preload="none" src="media/songs/${n}.mp3"></audio><div class="kara">${K.KS.map(k => `<div data-r="${k}"><span>${n} × ${k}</span><b>${n * k}</b></div>`).join('')}</div></div></div></section>
    <section class="band"><div class="row" style="justify-content:space-between">${i ? `<a class="btn plain" href="#learn/${K.ALL[i - 1]}">แม่ ${K.ALL[i - 1]}</a>` : '<span></span>'}${i < 23 ? `<a class="btn" href="#learn/${K.ALL[i + 1]}">ต่อไป แม่ ${K.ALL[i + 1]}</a>` : ''}</div></section>${foot}`;
    const show = k => { $$('[data-k]', el).forEach(b => b.setAttribute('aria-pressed', +b.dataset.k === k)); $('#pic').innerHTML = ART.dots(n, k); $('#stp').innerHTML = `<h3>${n} × ${k} = ${n * k}</h3><ol class="steps">${T.steps(k).map(([e, l]) => `<li><small>${l}</small><b>${e}</b></li>`).join('')}</ol>`; };
    $$('[data-k]', el).forEach(b => b.onclick = () => show(+b.dataset.k)); show(n === 9 ? 6 : 7);
    if (n === 9) { const hd = k => { $('#hands').innerHTML = ART.hands(k); $('#hs').innerHTML = `<ol class="steps"><li><small>พับนิ้วที่ ${k}</small><b>9 × ${k}</b></li><li><small>นิ้วด้านซ้ายเหลือ ${k - 1} เป็นหลักสิบ</small><b style="color:var(--coral)">${(k - 1) * 10}</b></li><li><small>นิ้วด้านขวาเหลือ ${10 - k} เป็นหลักหน่วย</small><b style="color:var(--blue)">${10 - k}</b></li><li><small>คำตอบ</small><b>${9 * k}</b></li></ol>`; $$('.finger', el).forEach(f => { const go = () => hd(+f.dataset.f); f.onclick = go; f.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } }; }); }; hd(4); }
    const au = $('#song'), vd = $('video', el), g = K.song(n); au.onplay = () => vd.pause(); vd.onplay = () => au.pause();
    let raf; const tick = () => { const t = au.currentTime, r2 = t >= g.r2, base = r2 ? g.r2 : g.r1, k = t < g.r1 ? 0 : Math.floor((t - base) / g.bar) + 1; $$('.kara div', el).forEach(d => { const on = +d.dataset.r === k; d.classList.toggle('on', on); d.classList.toggle('ask', on && r2 && (t - base) % g.bar < g.bar * .86); }); raf = requestAnimationFrame(tick); }; tick(); onLeave(() => { cancelAnimationFrame(raf); au.pause(); vd.pause(); });
  }

  views.rewards = el => { const s = K.me(), c = K.count(s), st = K.stage(s), N = [0, 1, 5, 11, 17, 24], names = ['ตัวน้อย', 'ผ้าพันคอ', 'หมวกแก๊ป', 'ฮีโร่', 'ดาวเด่น', 'ราชาสูตรคูณ'];
    el.innerHTML = `<section class="band lead"><div class="leadg"><div style="width:clamp(130px,24vw,270px)">${ART.elephant(st)}</div><div><h1>${esc(s.name)}</h1><p>ผ่าน ${c} จาก 24 แม่ ตอบได้ทันที ${K.fluent(s)} จาก 288 ข้อ มี ${s.coins} เหรียญ</p><p class="row"><button class="plain" id="send">บันทึกไฟล์ผลส่งครู</button><button class="plain" id="snd">${K.db.sound ? 'ปิด' : 'เปิด'}เสียงเอฟเฟกต์</button></p></div></div></section>
    <section class="band"><h2>น้องคูณโตขึ้นเมื่อหนูผ่านแม่ใหม่</h2><div class="grow">${N.map((x, i) => `<div class="${i > st ? 'off' : ''}">${ART.elephant(i)}<b>${names[i]}</b><br>ผ่าน ${x} แม่</div>`).join('')}</div></section>
    <section class="band sun"><h2>ป้ายรางวัล ${s.badges.length} จาก ${K.BADGES.length}</h2><div class="badges">${K.BADGES.map(([id, nm, how], i) => `<div><span class="${s.badges.includes(id) ? '' : 'off'}"><svg viewBox="0 0 92 92" aria-hidden="true"><path d="M30 56l-10 32 14-6 9 9 6-28zM62 56l10 32-14-6-9 9-6-28z" fill="#e8443a"/><circle cx="46" cy="38" r="35" fill="#e39a00"/><circle cx="46" cy="36" r="32" fill="${['#ffc21a', '#5a9bf5', '#2b9c78', '#8a62e8'][i % 4]}"/><g transform="translate(22 11) scale(2)">${ART.star(true).replace(/<\/?svg[^>]*>/g, '').replace('#ffc21a', '#fff')}</g></svg></span><b>${nm}</b><small>${how}</small></div>`).join('')}</div></section>
    <section class="band"><h2>เปลี่ยนผู้เล่น</h2><div class="row">${K.db.students.map(x => `<button class="${x.id === s.id ? '' : 'plain'}" data-id="${esc(x.id)}">${esc(x.name)}</button>`).join('')}</div><form id="add" class="row" style="margin-top:16px"><input id="nn" required maxlength="60" placeholder="ชื่อผู้เล่นใหม่" aria-label="ชื่อผู้เล่นใหม่" autocomplete="off"><button>เพิ่มผู้เล่น</button></form></section>${foot}`;
    $$('[data-id]', el).forEach(b => b.onclick = () => { K.db.cur = b.dataset.id; K.save(); route(); });
    $('#add').onsubmit = e => { e.preventDefault(); const v = $('#nn').value.trim(); if (!v) return; const x = K.newStudent(v); K.db.students.push(x); K.db.cur = x.id; K.save(); route(); };
    $('#snd').onclick = () => { K.db.sound = !K.db.sound; K.save(); route(); };
    $('#send').onclick = () => K.download(`ผลถามปุ๊บตอบปั๊บ-${s.name}.json`, JSON.stringify({ app: 'koonklong', students: [s] })); };
  K.download = (name, text, type = 'application/json') => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type })); a.download = name.replace(/[\\/:*?"<>|]/g, '_'); a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); };
  Object.assign(K, { $, $$, esc, toast, sfx, speak, hush, views, onLeave, route, foot, drawTop, starsHTML, start: () => { addEventListener('hashchange', route); route(); } });
})();
