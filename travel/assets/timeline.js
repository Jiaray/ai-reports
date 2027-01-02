/* 旅遊頁的主體（掛 AIR.timeline，travel.js 叫用）：切換列（類型、看法）與下面那一塊——
   時間＝時間軸：月份列（點了跳到那個月）、中間一條樹幹由上往下走 12 個月，一件一片葉子（照片在一邊、文字在對面，左右交錯）；
   熱門＝照熱門程度排的清單；全球＝地圖（切過去才載 atlas.js 與 travel/map/）加各國清單，點國家換成那一國的地圖與清單。還沒公布日期的（等下一屆）照片變灰、枝是虛線、圓點空心。點一件開內容頁 event.html#<代號>（event.js）。
   資料讀 travel/events.json；分月、排序、每行的字由 search.js 的 AIR.trip 算，這裡只畫。日期一律台北日期。樣式在 travel.css（.tv-pk*、.tv-tl*、.tv-leaf、.tv-hot*、.tv-at*）。 */
(() => {
  'use strict';
  const A = window.AIR;
  const T = A.trip;
  const { el, between, pageOf, image, credit, keepTrail, CROP } = A.picks;
  const VIEWS = ['時間', '熱門', '全球'];
  const SELF = document.currentScript.src; // atlas.js 跟這支同一個資料夾、同一個 ?v=
  const EAGER = 3; // 開頁就看得到的前幾張不延後載
  const shortDay = (d) => `${Number(d.slice(5, 7))}/${Number(d.slice(8, 10))}`;
  const branch = (d) => `<svg viewBox="0 0 40 64" preserveAspectRatio="none" aria-hidden="true" focusable="false"><path d="${d}" vector-effect="non-scaling-stroke"/></svg>`;
  const TO_RIGHT = branch('M0 62C2 34 14 14 40 4');
  const TO_LEFT = branch('M40 62C38 34 26 14 0 4');

  /** 葉形照片；名稱就在旁邊，圖不另外報讀。載不到留一片空葉子 */
  function leaf(e, eager) {
    const box = el('span', { class: 'tv-leaf' });
    const img = image(e.photo, { eager, gone: () => img.remove() });
    if (img) box.append(img);
    return box;
  }
  const waits = (x) => (x.sure ? '' : ' is-wait');

  // ── 時間軸 ──
  const twig = (x, right, eager) => el('li', { class: `tv-tli ${right ? 'is-r' : 'is-l'}${waits(x)}` }, el('a', { href: pageOf(x.e.id) },
    leaf(x.e, eager), el('span', { class: 'tv-tlb', html: right ? TO_RIGHT : TO_LEFT }), el('span', { class: 'tv-tldot' }),
    el('span', { class: 'tv-tlt' }, el('span', { class: 'tv-when2' }, x.when), el('b', { class: 'tv-tlname' }, x.e.name),
      el('span', { class: 'tv-tls' }, x.e.country), x.side ? el('span', { class: 'tv-tls' }, x.side) : '', el('span', { class: 'tv-tlline' }, x.e.line))));

  function month(m, first, today, nth) {
    const id = `tm-${m.ym}`;
    return el('section', { class: `tv-tlm${m.items.length ? '' : ' is-empty'}`, 'aria-labelledby': id },
      el('h2', { class: 'tv-tlh', id, tabindex: '-1' }, el('span', { class: 'tv-tln' }, String(Number(m.ym.slice(5)))), '月', m.year ? el('small', {}, m.year) : ''),
      first ? el('p', { class: 'tv-tlnow' }, `今天 ${shortDay(today)}`) : '',
      m.going.length ? el('p', { class: 'tv-tlgo' }, '還在進行：', ...between('、', m.going.map((g) => el('a', { href: pageOf(g.e.id) }, g.e.name, el('span', { class: 'tv-nb' }, `（到 ${g.to}）`))))) : '',
      m.items.length ? el('ol', { class: 'tv-tll', role: 'list' }, ...m.items.map((x, i) => twig(x, (nth + i) % 2, nth + i < EAGER)))
        : m.going.length ? '' : el('p', { class: 'tv-tlnone' }, '還沒收到'));
  }

  // 捲動時標出現在看到哪個月；換了看法，spy 就換掉
  let spy = () => {};
  let tick = 0;
  window.addEventListener('scroll', () => { tick ||= requestAnimationFrame(() => { tick = 0; spy(); }); }, { passive: true });

  function axis(months, today) {
    let nth = 0;
    const secs = months.map((m, i) => { const s = month(m, !i, today, nth); nth += m.items.length; return s; });
    let aimed = 0; // 剛點的月份；頁尾那幾個月捲不到最上面，靠它標
    const rail = el('nav', { class: 'tv-tlrail', 'aria-label': '跳到月份' }, ...months.slice(0, 12).map((m, i) => {
      const n = Number(m.ym.slice(5));
      const b = el('button', { type: 'button', class: m.items.length ? null : 'is-zero', 'aria-label': `${n} 月，${m.items.length} 件` }, String(n));
      b.addEventListener('click', () => {
        aimed = i;
        secs[i].querySelector('h2').focus({ preventScroll: true });
        secs[i].scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
        spy();
      });
      return b;
    }));
    spy = () => {
      const line = rail.getBoundingClientRect().bottom + 48;
      let cur = 0;
      secs.forEach((s, i) => { if (s.getBoundingClientRect().top <= line) cur = i; });
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2) cur = Math.max(cur, aimed);
      [...rail.children].forEach((b, i) => b.setAttribute('aria-current', String(i === cur % 12)));
    };
    return [rail, el('div', { class: 'tv-tl' }, ...secs)];
  }

  // ── 熱門 ──
  const row = (x, i) => el('li', { class: `tv-hoti${waits(x)}` }, el('a', { href: pageOf(x.e.id) }, leaf(x.e, i < EAGER),
    el('span', { class: 'tv-hott' }, el('b', {}, x.e.name), el('span', { class: 'tv-when2' }, x.when), el('span', { class: 'tv-tls' }, [x.e.country, x.side].filter(Boolean).join('，')))));
  const hot = (xs) => [xs.length ? el('ol', { class: 'tv-hot', role: 'list', 'aria-label': '照熱門程度' }, ...xs.map(row)) : el('p', { class: 'tv-pknone', role: 'status' }, '這一類目前沒有')];

  // ── 全球 ──
  let atlasJs = null;
  const needAtlas = () => (atlasJs ??= new Promise((ok, no) => {
    const s = el('script', { src: SELF.replace('timeline.js', 'atlas.js') });
    s.onload = ok;
    s.onerror = () => no(new Error('讀不到地圖程式'));
    document.head.append(s);
  }).then(() => A.atlas.load()).catch((err) => { atlasJs = null; throw err; }));
  const isRegion = (at) => /^[a-z]/.test(at); // #map/europe；國家是兩碼大寫
  const count = (groups) => groups.reduce((n, g) => n + g.items.length, 0);
  /** at＝''（世界）、國碼或洲；from＝剛才那張世界圖，從那裡放大過來 */
  function globe(groups, at, from) {
    const here = isRegion(at) ? '' : groups.find((g) => g.cc === at);
    const stage = el('div', { class: `tv-at${here ? ' is-cc' : ''}`, role: 'group', 'aria-label': here ? `${here.country}的活動地圖` : '世界地圖，選一個國家' });
    const title = here ? here.country : at ? A.atlas.REGIONS[at] : `${groups.length} 個國家`;
    const go = (cc) => { location.hash = `map/${cc}`; };
    needAtlas().then(() => A.atlas.draw({ stage, groups, cc: here && at, region: here ? '' : at, from, go }))
      .catch((err) => stage.replaceWith(el('p', { class: 'load-error', role: 'alert' }, `地圖載入失敗（${err.message}），下面的清單照樣能用。`)));
    return [
      el('div', { class: 'tv-athead' }, at ? el('a', { class: 'tv-atback', href: '#map' }, '‹ 全球') : '', el('h2', { tabindex: '-1' }, title),
        el('span', {}, here || !at ? `${count(here ? [here] : groups)} 件` : `${groups.length} 個國家，${count(groups)} 件`)),
      stage,
      here ? el('ol', { class: 'tv-hot', role: 'list', 'aria-label': `${here.country}的活動` }, ...here.items.map(row))
        : el('ol', { class: 'tv-atlist', role: 'list', 'aria-label': '各國' }, ...groups.map((g) => el('li', {}, el('a', { href: `#map/${g.cc}` },
          el('b', {}, g.country), el('span', { class: 'tv-atnum' }, `${g.items.length} 件`), el('span', { class: 'tv-atnext' }, `${g.items[0].when}　${g.items[0].e.name}`))))),
    ];
  }

  // ── 清單下面：幾件、更新日、照片出處（授權要求寫作者、授權與有改動）──
  /** bare＝這一頁沒有放照片 */
  function tail(xs, today, bare) {
    const sure = xs.filter((x) => x.sure).length;
    const line = [`${sure} 件有日期${xs.length > sure ? `，${xs.length - sure} 件還沒公布` : ''}`, T.updatedLine(data, today)].filter(Boolean).join('。');
    return [el('p', { class: 'tv-pkfoot' }, line),
      xs.length && !bare ? el('details', { class: 'tv-cr' }, el('summary', {}, '照片出處'), el('ul', {}, ...xs.map(({ e }) => el('li', {}, `${e.name}：`, ...credit(e.photo)))), el('p', {}, `${CROP}。`)) : ''];
  }

  let data = null;
  /** saved：從內容頁按上一頁回來時的 state()；onView：按了哪種看法；onOpen：點進一件、離開這頁之前叫；onLost：那一國沒有這一類，退回世界 */
  function create({ box, saved, onView, onOpen, onLost }) {
    let error = '';
    let view = VIEWS[0];
    let at = '';    // 全球看的是哪一國、哪一洲
    let shown = null; // 現在畫著的世界圖 { groups, region }；點國家時從它放大
    let { type = '' } = saved || {}; // 只留在這次開頁
    let key = '';   // 下面那一塊畫的是什麼；沒變就不重建，否則每分鐘重畫會重載照片
    let order = []; // 畫面上由上而下的代號

    // ── 切換列：留著不重建，重畫只改 aria-pressed，焦點留在被按的那顆 ──
    const views = VIEWS.map((v) => {
      const b = el('button', { class: 'tv-pkt', type: 'button', 'data-v': v }, v);
      b.addEventListener('click', () => { if (v !== view) onView(v); });
      return b;
    });
    const typeRow = el('div', { class: 'tv-pktypes', role: 'group', 'aria-label': '類型' });
    const bar = el('div', { class: 'tv-pkbar' }, typeRow, el('div', { class: 'tv-pksort', role: 'group', 'aria-label': '看法' }, ...views));
    const area = el('div', { class: 'tv-pkarea' });
    area.addEventListener('click', (ev) => {
      if (!ev.target.closest('a[href^="event.html#"]')) return;
      keepTrail('「什麼時候去哪」', order);
      onOpen();
    });

    function drawTypes(today) {
      const list = ['', ...T.rankTypes(data, today)];
      if (!list.includes(type)) list.push(type); // 開著頁過了幾天，選著的類型可能已經沒有事；留著才按得掉
      if ([...typeRow.children].map((b) => b.dataset.v).join() !== list.join()) {
        const focused = typeRow.contains(document.activeElement);
        typeRow.replaceChildren(...list.map((t) => {
          const b = el('button', { class: 'tv-pkt', type: 'button', 'data-v': t }, t || '全部');
          b.addEventListener('click', () => { type = t; draw(); });
          return b;
        }));
        if (focused) [...typeRow.children].find((b) => b.dataset.v === type).focus();
      }
      for (const b of typeRow.children) b.setAttribute('aria-pressed', String(b.dataset.v === type));
      for (const b of views) b.setAttribute('aria-pressed', String(b.dataset.v === view));
    }

    /** a：全球看哪裡（'' 世界、國碼、洲） */
    function render(v, a = '') {
      const turned = key && (v !== view || a !== at), moved = key && v === view && a !== at;
      view = v;
      at = a;
      if (error) { box.replaceChildren(el('p', { class: 'load-error', role: 'alert' }, error)); return; }
      if (!data) return;
      const today = T.taipeiDay(Date.now());
      if (bar.parentNode !== box) box.replaceChildren(bar, area);
      drawTypes(today);
      const k = JSON.stringify([today, view, at, type]);
      if (k === key) return;
      if (isRegion(at) && !A.atlas) { // 直接開一洲的網址：哪一國在哪一洲要等地圖資料
        area.replaceChildren(el('p', { class: 'loading', role: 'status' }, '載入中…'));
        needAtlas().then(draw, (err) => area.replaceChildren(el('p', { class: 'load-error', role: 'alert' }, `地圖載入失敗（${err.message}），重新整理再試一次。`)));
        return;
      }
      key = k;
      spy = () => {};
      let xs, parts;
      if (view === '全球') {
        const all = T.countries(data, today, type);
        let groups = isRegion(at) ? all.filter((g) => A.atlas.regionOf(g.cc) === at) : all;
        if (at && (isRegion(at) ? !groups.length : !all.some((g) => g.cc === at))) { groups = all; at = ''; onLost(); key = JSON.stringify([today, view, at, type]); }
        const one = groups.find((g) => g.cc === at);
        xs = one ? one.items : groups.flatMap((g) => g.items);
        parts = xs.length ? globe(groups, at, one && moved ? shown : null) : hot([]);
        shown = one ? null : { groups, region: at };
      } else {
        const months = view === '時間' ? T.timeline(data, today, type) : null;
        xs = months ? months.flatMap((m) => m.items) : T.hotList(data, today, type);
        parts = months ? axis(months, today) : hot(xs);
        shown = null;
      }
      order = xs.map((x) => x.e.id);
      area.replaceChildren(...parts, ...tail(xs, today, Boolean(shown)).filter(Boolean));
      if (moved) area.querySelector('.tv-athead h2')?.focus({ preventScroll: true });
      if (turned && bar.getBoundingClientRect().top < 0) bar.scrollIntoView(); // 換看法時已經往下捲的，拉回切換列
      spy();
    }
    const draw = () => render(view, at);

    /** 抓資料；失敗記下來，等 render 才畫 */
    async function load() {
      try {
        const d = await A.getJSON('events.json');
        if (!d || d.schema !== 2 || !Array.isArray(d.events) || !Array.isArray(d.breaks)) throw new Error('資料不完整');
        data = d;
      } catch (err) {
        error = `活動載入失敗（${err.message}），重新整理再試一次。`;
      }
    }
    const state = () => ({ type });
    return { load, render, state };
  }

  A.timeline = { create };
})();
