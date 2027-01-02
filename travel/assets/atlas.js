/* 旅遊頁「全球」的地圖（掛 AIR.atlas）：世界 → 國家。切到全球時 timeline.js 才載這支與 travel/map/ 的資料。
   travel/map/world.json 是世界（每國一塊），travel/map/<CC>.json 是一國（海岸線、鄰國、一級行政區界線），都由 trip-materials `npm run site -- --map` 產生；
   國家圖上的位置用檔裡的 k、t 換算（麥卡托）。標籤是真的連結，疊在 SVG 上面；標題列與清單在 timeline.js。樣式在 travel.css（.tv-at*）。 */
(() => {
  'use strict';
  const A = window.AIR;
  const { el, pageOf } = A.picks;
  const REGIONS = { europe: '歐洲', asia: '亞洲', africa: '非洲', 'north-america': '北美洲', 'south-america': '南美洲', oceania: '大洋洲' };
  const MANY = 14;    // 手機上超過這麼多國，最密的洲先合成一個標籤；還擠就再合下一洲（桌機放不下也一樣）
  const FAR = 124;    // 標籤離圓點超過這麼遠就認不出是誰的，當成放不下
  const PHONE = 520;
  const SCREEN = 2240; // 手機一個畫面最多放這麼寬的世界（圖上單位），再寬就左右滑
  const PAD = [4, 9];  // 標籤之間至少留的空隙
  const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const sv = (tag, attrs, ...kids) => { const n = document.createElementNS('http://www.w3.org/2000/svg', tag); for (const [k, v] of Object.entries(attrs)) if (v) n.setAttribute(k, v); n.append(...kids); return n; };

  let world = null;
  const lands = {};
  const load = async () => { world ??= await A.getJSON('map/world.json'); };
  const loadLand = (cc) => (lands[cc] ??= A.getJSON(`map/${cc}.json`).catch((e) => { delete lands[cc]; throw e; }));
  /** 那一國在哪一洲（網址 #map/<洲>） */
  const regionOf = (cc) => world.at[cc]?.[6] ?? '';

  // ── 標籤找空位 ──
  const RINGS = [8, 18, 30, 46, 66, 92, 124, 160, 200].flatMap((r) => Array.from({ length: 16 }, (_, k) => [r, (k * Math.PI) / 8]));
  const over = (a, b, px = 0, py = 0) => Math.max(0, Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x) + px) * Math.max(0, Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y) + py);
  function crosses(a, b) {
    const side = (p, q, z) => Math.sign((q[0] - p[0]) * (z[1] - p[1]) - (q[1] - p[1]) * (z[0] - p[0]));
    const a1 = [a.ax, a.ay], a2 = [a.x + a.w / 2, a.y + a.h / 2], b1 = [b.ax, b.ay], b2 = [b.x + b.w / 2, b.y + b.h / 2];
    return side(a1, a2, b1) !== side(a1, a2, b2) && side(b1, b2, a1) !== side(b1, b2, a2);
  }
  /** 每個標籤從圓點旁邊往外找：不壓別的標籤與圓點、線不交叉、不出自己的範圍（lo～hi、0～H）；擠的先排，來回幾輪。回傳有沒有全部放好 */
  function place(nodes, H) {
    const crowd = (n) => nodes.reduce((t, m) => t + (m === n ? 0 : 1 / (20 + Math.hypot(m.ax - n.ax, m.ay - n.ay))), 0);
    const order = [...nodes].sort((a, b) => crowd(b) - crowd(a));
    for (let pass = 0; pass < 6; pass++) for (const n of order) {
      let best = null;
      for (const [r, t] of RINGS) {
        const c = { ...n, r, x: n.ax + Math.cos(t) * (r + n.w / 2) - n.w / 2, y: n.ay + Math.sin(t) * (r + n.h / 2) - n.h / 2 };
        if (c.x < n.lo + 6 || c.y < 6 || c.x + c.w > n.hi - 6 || c.y + c.h > H - 6) continue;
        let cost = r * 1.2 + (Math.abs(Math.sin(t)) > 0.3 && Math.abs(Math.cos(t)) > 0.3 ? 5 : 0);
        for (const m of nodes) {
          if (m !== n && m.x != null) cost += over(c, m, ...PAD) * 4 + (crosses(c, m) ? 160 : 0);
          cost += over(c, { x: m.ax - 5, y: m.ay - 5, w: 10, h: 10 }, 2, 2) * 6;
        }
        if (!best || cost < best.cost) best = { cost, x: c.x, y: c.y, r };
      }
      Object.assign(n, best ?? { x: Math.max(n.lo + 6, Math.min(n.hi - n.w - 6, n.ax - n.w / 2)), y: Math.max(6, Math.min(H - n.h - 6, n.ay + 10)), r: 20 });
    }
    return nodes.every((n, i) => nodes.every((m, j) => (j <= i || !over(n, m)) && (m.ax <= n.x || m.ax >= n.x + n.w || m.ay <= n.y || m.ay >= n.y + n.h)));
  }

  const pen = document.createElement('canvas').getContext('2d');
  function ruler(stage) {
    const css = getComputedStyle(stage), tx = Number(css.getPropertyValue('--tx')) || 1;
    return { tx, width: (text, px, weight = 600) => { pen.font = `${weight} ${px * tx}px ${css.fontFamily}`; return Math.ceil(pen.measureText(text).width); } };
  }
  /** 圓點、離得遠的連線、標籤；n.make() 回那個連結 */
  function labels(into, nodes, W, H) {
    const lines = sv('svg', { class: 'tv-atlines', viewBox: `0 0 ${W} ${H}`, 'aria-hidden': 'true' });
    const box = el('div', { class: 'tv-atlabels' });
    for (const n of nodes) if (n.r > 12) lines.append(sv('path', { d: `M${n.ax} ${n.ay}L${Math.max(n.x, Math.min(n.x + n.w, n.ax))} ${Math.max(n.y, Math.min(n.y + n.h, n.ay))}` }));
    for (const n of nodes) {
      lines.append(sv('circle', { cx: n.ax, cy: n.ay, r: 4.5, class: n.wait ? 'is-wait' : '' }));
      const a = n.make();
      a.style.cssText = `left:${n.x}px;top:${n.y}px;width:${n.w}px;height:${n.h}px`;
      box.append(a);
    }
    into.append(lines, box);
    return box;
  }

  // ── 世界 ──
  /** 畫面放世界的哪一段：s＝一單位幾 px、ox／oy＝左上角位移、IW＝整張多寬（比畫面寬就左右滑）、left＝開頁捲到哪 */
  function frame(W, H, at, region) {
    if (region) { // 一洲：剛好放得下那幾國
      const xs = at.map((a) => a[0]), ys = at.map((a) => a[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
      const s = Math.min((W * 0.7) / Math.max(x1 - x0, 120), (H * 0.7) / Math.max(y1 - y0, 120));
      return { s, IW: W, ox: W / 2 - ((x0 + x1) / 2) * s, oy: H / 2 - ((y0 + y1) / 2) * s, left: 0 };
    }
    const full = Math.min(W / world.w, H / world.h);
    if (W >= PHONE || !at.length) return { s: full, IW: W, ox: (W - world.w * full) / 2, oy: (H - world.h * full) / 2, left: 0 };
    const lo = Math.max(0, Math.min(...at.map((a) => a[2])) - 100), hi = Math.min(world.w, Math.max(...at.map((a) => a[4])) + 100);
    const s = Math.min(H / world.h, Math.max(W / SCREEN, W / (hi - lo)));
    const fits = (l) => at.filter((a) => a[0] * s > l + 24 && a[0] * s < l + W - 24);
    const starts = [((lo + hi) / 2) * s - W / 2, ...at.map((a) => a[0] * s - 40)];
    const most = starts.map((l) => fits(l)).reduce((a, b) => (b.length > a.length ? b : a)).map((a) => a[0] * s); // 開頁對準放得下最多國的那一段
    const mid = most.length === at.length || !most.length ? ((lo + hi) / 2) * s : (Math.min(...most) + Math.max(...most)) / 2;
    return { s, IW: world.w * s, ox: 0, oy: (H - world.h * s) / 2, left: Math.max(0, Math.min(world.w * s - W, mid - W / 2)) };
  }
  function drawWorld(stage, groups, region, go) {
    const W = stage.clientWidth, H = stage.clientHeight, on = groups.filter((g) => world.at[g.cc]);
    const f = frame(W, H, on.map((g) => world.at[g.cc]), region), { s, IW, ox, oy } = f;
    const svg = sv('svg', { class: 'tv-atsvg', viewBox: `${-ox / s} ${-oy / s} ${IW / s} ${H / s}`, 'aria-hidden': 'true' }, sv('path', { class: 'tv-atgrat', d: world.grat }));
    const has = new Set(on.map((g) => g.cc));
    for (const [cc, d] of Object.entries(world.land)) if (!has.has(cc)) svg.append(sv('path', { d }));
    for (const cc of has) { const p = sv('path', { class: 'is-on', d: world.land[cc], 'data-cc': cc }); p.addEventListener('click', () => go(cc)); svg.append(p); }
    const pan = el('div', { class: 'tv-atpan', style: `width:${IW}px` }, svg), scr = el('div', { class: 'tv-atscr' }, pan);
    stage.replaceChildren(scr);
    scr.scrollLeft = f.left;
    const L = scr.scrollLeft;
    return { pan, svg, IW, H, W, L, s, ox, oy, on, view: [(L - ox) / s, -oy / s, W / s, H / s] };
  }
  function worldNodes(stage, groups, w, region) {
    const { tx, width } = ruler(stage), px = w.W < PHONE ? 14 : 14.5, h = Math.round(30 * tx);
    const node = (ax, ay, text, num, href, said) => {
      const inside = ax > w.L + 12 && ax < w.L + w.W - 12; // 開頁看得到的，標籤也要在這一段裡
      return { ax, ay, h, w: width(text, px) + width(num, 14) + Math.round(34 * tx), lo: inside ? w.L : 0, hi: inside ? w.L + w.W : w.IW, make: () => el('a', { class: 'tv-atpill', href, 'aria-label': said }, text, el('span', {}, num)) };
    };
    const merged = new Set();
    for (;;) {
      const nodes = [], parts = {};
      for (const g of w.on) {
        const [x, y, , , , , r] = world.at[g.cc], ax = x * w.s + w.ox, ay = y * w.s + w.oy;
        (parts[r] ??= []).push({ ax, ay, n: g.items.length });
        if (!merged.has(r)) nodes.push(node(ax, ay, g.country, String(g.items.length), `#map/${g.cc}`, `${g.country}，${g.items.length} 件`));
      }
      const avg = (xs, k) => xs.reduce((t, x) => t + x[k], 0) / xs.length;
      for (const r of merged) nodes.push(node(avg(parts[r], 'ax'), avg(parts[r], 'ay'), REGIONS[r], `${parts[r].length} 國`, `#map/${r}`, `${REGIONS[r]}，${parts[r].length} 個國家`));
      const clear = place(nodes, w.H);
      if (region) return clear ? nodes : null;
      if (clear && nodes.every((n) => n.r <= FAR) && (w.W >= PHONE || nodes.length <= MANY || merged.size)) return nodes;
      const size = (xs) => Math.hypot(Math.max(...xs.map((p) => p.ax)) - Math.min(...xs.map((p) => p.ax)), Math.max(...xs.map((p) => p.ay)) - Math.min(...xs.map((p) => p.ay)));
      const dense = Object.entries(parts).filter(([r, xs]) => !merged.has(r) && xs.length > 2).sort(([, a], [, b]) => b.length / (20 + size(b)) - a.length / (20 + size(a)))[0];
      if (!dense) return nodes;
      merged.add(dense[0]);
    }
  }

  // ── 國家 ──
  /** 從世界放大到那一國，約 0.7 秒；寬度用等比變化，速度看起來才平均 */
  function zoom(stage, w, cc) {
    w.svg.querySelector(`[data-cc="${cc}"]`)?.classList.add('is-pick');
    w.svg.setAttribute('viewBox', w.view.join(' '));
    stage.replaceChildren(w.svg);
    const a = w.view, [, , x0, y0, x1, y1] = world.at[cc], r = a[3] / a[2];
    const wide = Math.max(x1 - x0, (y1 - y0) / r) * 1.2, b = [(x0 + x1) / 2 - wide / 2, (y0 + y1) / 2 - (wide * r) / 2];
    const ease = (t) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);
    return new Promise((done) => {
      const t0 = performance.now();
      const step = (now) => {
        const t = Math.max(0, Math.min(1, (now - t0) / 720)), k = a[2] * (wide / a[2]) ** ease(t), f = a[2] === wide ? 1 : (a[2] - k) / (a[2] - wide);
        w.svg.setAttribute('viewBox', [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, k, k * r].join(' '));
        if (t < 1 && stage.isConnected) requestAnimationFrame(step); else done();
      };
      requestAnimationFrame(step);
    });
  }
  function drawLand(stage, map, group, fade) {
    const W = stage.clientWidth, H = stage.clientHeight, small = W < PHONE, { tx, width } = ruler(stage);
    const spots = group.items.flatMap((x) => x.e.spots.map((p, i) => ({ x, i, name: p.name, X: map.k * p.lon * Math.PI / 180 + map.t[0], Y: map.t[1] - map.k * Math.log(Math.tan(Math.PI / 4 + p.lat * Math.PI / 360)) })));
    // 本土放滿；活動在框外的島（馬祖）就放寬到看得見
    const [x0, y0, x1, y1] = spots.reduce((b, p) => [Math.min(b[0], p.X), Math.min(b[1], p.Y), Math.max(b[2], p.X), Math.max(b[3], p.Y)], map.f);
    const s = Math.min((W - 40) / (x1 - x0), (H - 40) / (y1 - y0)), ox = W / 2 - ((x0 + x1) / 2) * s, oy = H / 2 - ((y0 + y1) / 2) * s;
    const svg = sv('svg', { class: 'tv-atsvg tv-atcc', viewBox: `${-ox / s} ${-oy / s} ${W / s} ${H / s}`, 'aria-hidden': 'true' },
      sv('path', { d: map.near }), sv('path', { class: 'is-me', d: map.me }), sv('path', { class: 'is-adm', d: map.adm }));
    const old = [...stage.children], clear = () => old.forEach((n) => n.remove());
    stage.append(svg);
    if (fade) svg.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 260, easing: 'ease-out' }).onfinish = clear; else clear();
    const nodes = [];
    for (const p of spots) {
      const ax = p.X * s + ox, ay = p.Y * s + oy;
      if (p.i && nodes.some((n) => n.x0 === p.x && Math.hypot(n.ax - ax, n.ay - ay) < 26)) continue; // 同一件在同一個城市的好幾個地點只標一個
      const text = p.i ? p.name : p.x.e.name, px = (small ? 15 : 16) - (p.i ? 1.5 : 0);
      nodes.push({ x0: p.x, ax, ay, lo: 0, hi: W, h: Math.round(28 * tx), w: width(text, px) + 12, wait: !p.x.sure,
        make: () => el('a', { class: `tv-atpin${p.i ? ' is-sub' : ''}`, href: pageOf(p.x.e.id), 'aria-label': `${p.x.e.name}，${p.name}，${p.x.when}` }, text) });
    }
    place(nodes, H);
    const box = labels(stage, nodes, W, H);
    if (fade) box.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 240, delay: 160, fill: 'backwards' });
  }

  // ── 接 timeline.js ──
  let now = null; // 現在這張圖；換外觀、字級、轉向時重畫
  async function paint(job, from) {
    const { stage, groups, cc, region, go } = job;
    if (!cc) {
      stage.style.height = '';
      let w = drawWorld(stage, groups, region, go), nodes = worldNodes(stage, groups, w, region);
      while (!nodes && w.H < 900) { // 一洲擠不下：地圖加高
        stage.style.height = `${w.H + 110}px`;
        w = drawWorld(stage, groups, region, go);
        nodes = worldNodes(stage, groups, w, region);
      }
      if (nodes) labels(w.pan, nodes, w.IW, w.H);
      return;
    }
    const land = loadLand(cc), moving = from && !calm() && world.at[cc];
    if (moving) await zoom(stage, drawWorld(stage, from.groups, from.region, go), cc);
    const map = await land;
    if (now === job && stage.isConnected) drawLand(stage, map, groups.find((g) => g.cc === cc), moving);
  }
  /** stage＝畫在哪；groups＝AIR.trip.countries()（一洲時只有那幾國）；cc、region 擇一；from＝從哪張世界圖放大過來（{ groups, region }），沒有就直接畫 */
  async function draw(job) {
    now = job;
    await load();
    if (now !== job || !job.stage.isConnected) return;
    job.width = job.stage.clientWidth;
    await paint(job, job.from);
    if (now !== job) return;
    const ro = new ResizeObserver(() => {
      if (now !== job || !job.stage.isConnected) { ro.disconnect(); return; }
      if (job.stage.clientWidth !== job.width) { job.width = job.stage.clientWidth; paint(job); }
    });
    ro.observe(job.stage);
  }
  new MutationObserver(() => { if (now?.stage.isConnected && world) paint(now); }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-look', 'data-size'] });

  A.atlas = { load, draw, regionOf, REGIONS };
})();
