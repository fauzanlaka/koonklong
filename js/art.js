// ภาพวาดทั้งหมดเป็น SVG
(function (g) {
  // น้องคูณ ช้างน้อยที่โตขึ้น 6 ขั้น
  const elephant = (stage = 0, mood = 'happy') => {
    const s = [.72, .8, .87, .93, .97, 1][stage];
    const eye = mood === 'sad'
      ? '<path d="M196 118q8-8 16 0M150 118q7-7 14 0" fill="none" stroke="#231a4b" stroke-width="5" stroke-linecap="round"/>'
      : '<circle cx="204" cy="116" r="7.5" fill="#231a4b"/><circle cx="158" cy="116" r="7" fill="#231a4b"/><circle cx="207" cy="113" r="2.6" fill="#fff"/><circle cx="161" cy="113" r="2.4" fill="#fff"/>';
    const wear = [
      '',
      '<path d="M112 176q50 34 108 10l4 16q-60 26-118-8z" fill="#ff5a4e"/><path d="M128 190l-14 34 22-6 8-22z" fill="#d93f3a"/>',
      '<path d="M112 176q50 34 108 10l4 16q-60 26-118-8z" fill="#ff5a4e"/><path d="M128 190l-14 34 22-6 8-22z" fill="#d93f3a"/><path d="M138 62q34-22 72 0l-4 12q-32-14-64 0z" fill="#3b7de0"/><path d="M144 62q4-34 32-34t32 34q-34-16-64 0z" fill="#5a9bf5"/><circle cx="176" cy="28" r="7" fill="#ffc21a"/>',
      '<path d="M84 182q-40 40-44 96h70z" fill="#ff5a4e"/><path d="M112 176q50 34 108 10l4 16q-60 26-118-8z" fill="#ffc21a"/><circle cx="170" cy="204" r="13" fill="#fff" stroke="#e39a00" stroke-width="5"/>',
      '<path d="M84 182q-40 40-44 96h70z" fill="#6c3fd1"/><path d="M112 176q50 34 108 10l4 16q-60 26-118-8z" fill="#ffc21a"/><path d="M176 20l9 19 21 3-15 14 4 21-19-10-19 10 4-21-15-14 21-3z" fill="#ffc21a"/>',
      '<path d="M84 182q-46 40-52 100h80z" fill="#6c3fd1"/><path d="M84 182q-46 40-52 100h22q2-60 50-94z" fill="#8a62e8"/><path d="M112 176q50 34 108 10l4 16q-60 26-118-8z" fill="#ffc21a"/><path d="M136 66l-8-46 26 20 22-30 22 30 26-20-8 46q-40-14-80 0z" fill="#ffc21a"/><path d="M136 66q40-14 80 0l-2 10q-38-12-76 0z" fill="#e39a00"/><circle cx="176" cy="44" r="6" fill="#ff5a4e"/>'
    ][stage];
    const cape = stage >= 3 ? wear.slice(0, wear.indexOf('<path d="M112')) : '';
    const front = wear.slice(cape.length);
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 320" width="300" height="320" role="img" aria-label="น้องคูณ ช้างน้อย"><ellipse cx="142" cy="302" rx="${104 * s}" ry="12" fill="#231a4b" opacity=".16"/><g transform="translate(${150 - 150 * s} ${302 - 302 * s}) scale(${s})">
<path d="M52 214q-26 6-26 34" fill="none" stroke="#6f8fd0" stroke-width="8" stroke-linecap="round"/>
<path d="M46 232q0-62 74-62t92 60v64q0 8-8 8h-28q-8 0-8-8v-22h-56v22q0 8-8 8H62q-8 0-8-8z" fill="#8fb0ee"/>
<path d="M46 232q0-30 18-46 0 50 40 62t108 0v20h-44v4h-56v22q0 8-8 8H62q-8 0-8-8z" fill="#7597dc"/>
<path d="M60 292h38v10H62q-6 0-2-10zM172 292h38q2 10-6 10h-28q-6 0-4-10z" fill="#fff" opacity=".85"/>${cape}
<path d="M122 66Q60 34 40 92t42 88q34 8 50-26z" fill="#8fb0ee"/><path d="M114 80Q74 62 62 100t30 58q20 2 30-20z" fill="#ffb3b8"/>
<path d="M108 122q0-66 70-66t70 64q0 34-24 50t-58 16q-58-8-58-64z" fill="#a5c1f6"/>
<path d="M248 120q0 34-24 50t-58 16q-28-4-42-20 44 14 78-6t30-76q16 14 16 36z" fill="#8fb0ee"/>
${front}<path d="M186 128q-14 60 14 84t54-4q10-14-4-18-10 0-14 8-12 8-18-8-6-20 6-58z" fill="#a5c1f6"/><path d="M194 160q12 4 24 0M196 178q10 4 20 0M204 196q8 2 16-4" stroke="#7597dc" stroke-width="4" fill="none" stroke-linecap="round"/>
<circle cx="140" cy="140" r="10" fill="#ff9aa2" opacity=".8"/><circle cx="230" cy="138" r="9" fill="#ff9aa2" opacity=".8"/>${eye}</g></svg>`;
  };
  // บอสประจำแม่ รูปร่างต่างกันตามเลข
  const boss = (n, hit) => {
    const c = [['#ff7a59', '#d9502f'], ['#6c3fd1', '#4b2799'], ['#1fa38a', '#127562'], ['#e64a8b', '#b02a66'], ['#3b7de0', '#2456a8']][n % 5];
    const eyes = n % 3 + 1, horn = n % 2;
    const xs = [[120], [92, 148], [74, 120, 166]][eyes - 1], r = [30, 23, 18][eyes - 1];
    const body = ['M28 236V118q0-90 92-90t92 90v118l-31-22-30 22-31-22-31 22-30-22z', 'M20 232q-10-60 18-120T120 30t84 80 16 122q-50 14-100 14T20 232z', 'M36 56l40 22q44-20 88 0l40-22-4 74q20 100-80 108Q16 230 40 130z'][n % 3];
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 260" role="img" aria-label="บอสแม่ ${n}"><ellipse cx="120" cy="248" rx="90" ry="10" fill="#000" opacity=".25"/>
${horn ? `<path d="M66 60Q40 40 46 8q26 10 48 34zM174 60q26-20 20-52-26 10-48 34z" fill="#ffe3a3"/>` : ''}
<path d="${body}" fill="${c[0]}"/><path d="M120 246q-60 0-92-14 60-6 110-40t66-100q22 60 16 140-50 14-100 14z" fill="${c[1]}" opacity=".55" ${n % 3 === 1 ? '' : 'display="none"'}/>
${xs.map(x => hit ? `<path d="M${x - r * .6} ${112 - r * .6}l${r * 1.2} ${r * 1.2}m0-${r * 1.2}l-${r * 1.2} ${r * 1.2}" stroke="#fff" stroke-width="8" stroke-linecap="round"/>` : `<circle cx="${x}" cy="112" r="${r}" fill="#fff"/><circle cx="${x + 3}" cy="116" r="${r * .5}" fill="#231a4b"/><circle cx="${x + 7}" cy="110" r="${r * .17}" fill="#fff"/>`).join('')}
<path d="${hit ? 'M88 178q32-24 64 0' : 'M76 160q44 44 88 0z'}" fill="${hit ? 'none' : '#231a4b'}" stroke="#231a4b" stroke-width="7" stroke-linejoin="round"/>${hit ? '' : '<path d="M92 166l8 14 9-10zM131 170l9 10 8-14z" fill="#fff"/>'}
<text x="120" y="222" text-anchor="middle" font-family="Mali,sans-serif" font-weight="700" font-size="34" fill="#fff">${n}</text></svg>`;
  };
  const star = on => `<svg viewBox="0 0 24 24" class="star${on ? ' lit' : ''}" aria-hidden="true"><path d="M12 2l3 6.6 7.1.8-5.300 4.900 1.500 7L12 17.700 5.700 21.300l1.500-7L1.900 9.400 9 8.600z" fill="${on ? '#ffc21a' : '#d9d4ea'}" stroke="${on ? '#e39a00' : '#c4bddb'}" stroke-width="1.200" stroke-linejoin="round"/></svg>`;
  const coin = '<svg viewBox="0 0 24 24" class="coin" aria-hidden="true"><circle cx="12" cy="12" r="10.500" fill="#e39a00"/><circle cx="12" cy="11.200" r="9" fill="#ffc21a"/><path d="M8.500 7.700l7 7m0-7l-7 7" stroke="#a86a00" stroke-width="2.600" stroke-linecap="round"/></svg>';
  const lock = '<svg viewBox="0 0 24 24" class="lock" aria-hidden="true"><path d="M7 11V8a5 5 0 0 1 10 0v3" fill="none" stroke="currentColor" stroke-width="2.600"/><rect x="4.500" y="10.500" width="15" height="11" rx="3" fill="currentColor"/></svg>';
  // มือสำหรับเทคนิคแม่ 9: พับนิ้วที่ k
  const hands = k => {
    const F = [[30, 92, 26, 88], [72, 48, 27, 130], [116, 30, 28, 148], [160, 44, 27, 134], [214, 112, 30, 80]];
    const R = F.map(([x, y, w, h]) => [600 - x - w, y, w, h]).reverse();
    const fs = [...F, ...R].map(([x, y, w, h], i) => {
      const f = i + 1, down = f === k, col = k ? (f < k ? '#ff5a4e' : '#3b7de0') : '#f2b98c';
      return `<g data-f="${f}" class="finger" tabindex="0" role="button" aria-label="นิ้วที่ ${f}">${down
        ? `<rect x="${x}" y="164" width="${w}" height="34" rx="13" fill="#d99866"/>`
        : `<rect x="${x}" y="${y}" width="${w}" height="${h + 20}" rx="14" fill="#f2b98c"/><rect x="${x + 5}" y="${y + 5}" width="${w - 10}" height="20" rx="8" fill="#ffe0c7"/>`}
<rect x="${x - 6}" y="20" width="${w + 12}" height="180" fill="transparent"/><circle cx="${x + w / 2}" cy="${down ? 140 : y - 16}" r="13" fill="${down ? '#d9d4ea' : col}"/><text x="${x + w / 2}" y="${(down ? 140 : y - 16) + 5}" text-anchor="middle" font-size="14" font-weight="700" font-family="Mali,sans-serif" fill="${down ? '#231a4b' : '#fff'}">${f}</text></g>`;
    }).join('');
    const palm = x => `<path d="M${x} 176q0-10 10-10h198q14 0 14 14 0 74-70 100v34H${x + 62}v-34Q${x} 246 ${x} 176z" fill="#f2b98c"/>`;
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 320" width="600" height="320" class="hands" aria-label="มือสองข้าง">${palm(26)}<g transform="translate(600 0) scale(-1 1)">${palm(26)}</g>${fs}</svg>`;
  };
  // ภาพแบ่งชุด: n แถว k คอลัมน์
  const COL = ['#ff5a4e', '#3b7de0', '#1fa38a', '#6c3fd1'];
  const model = (n, k, W, H) => {
    const bands = KK.T[n].bands, rows = bands.reduce((a, b) => a + b[0], 0), many = rows > 30;
    const cw = many ? Math.min(W / k, 60) : Math.min(W / k, H / rows, 46), ch = many ? H / rows : cw;
    const w = cw * k, h = ch * rows, x0 = (W - w) / 2, y0 = (H - h) / 2; let y = y0;
    return bands.map(([r, ghost], i) => { const b = { x: x0, y, w, h: ch * r, r, ghost, cw, ch, many, col: COL[i] }; y += ch * r; return b; });
  };
  const dots = (n, k) => {
    const W = 480, H = 420, m = model(n, k, W - 90, H);
    return `<svg viewBox="0 0 ${W} ${H}" class="dots" role="img" aria-label="${n} แถว แถวละ ${k}">${m.map(b => {
      let d = '';
      if (b.many) for (let q = 0; q < k; q++) d += `<rect x="${b.x + q * b.cw + 2}" y="${b.y + 2}" width="${b.cw - 4}" height="${b.h - 5}" rx="8" fill="${b.ghost ? '#ece8f7' : b.col}"/><text x="${b.x + (q + .5) * b.cw}" y="${b.y + b.h / 2 + 6}" text-anchor="middle" font-size="${Math.min(18, b.cw * .5)}" font-weight="700" font-family="Mali,sans-serif" fill="${b.ghost ? '#6d6591' : '#fff'}">25</text>`;
      else for (let r = 0; r < b.r; r++) for (let c = 0; c < k; c++) d += `<circle cx="${(b.x + (c + .5) * b.cw).toFixed(1)}" cy="${(b.y + (r + .5) * b.ch).toFixed(1)}" r="${(b.cw * .39).toFixed(1)}" fill="${b.ghost ? '#ece8f7' : b.col}"${b.ghost ? ' stroke="#b9b0d6" stroke-dasharray="3 3"' : ''}/>`;
      return d + `<text x="${b.x + b.w + 8}" y="${b.y + b.h / 2 + 6}" font-size="17" font-weight="700" font-family="Mali,sans-serif" fill="${b.ghost ? '#6d6591' : b.col}">${b.ghost ? 'เอาออก' : b.r + ' ชุด'}</text>`;
    }).join('')}</svg>`;
  };
  g.ART = { elephant, boss, star, coin, lock, hands, model, dots, COL };
})(globalThis);
