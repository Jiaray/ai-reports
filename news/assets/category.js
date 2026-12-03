/* 新聞卡分類頁（news/?c=<代號>），掛 AIR.category（介面見檔尾）。
   report.js 讀完 index.json、確定是其中的分類後呼叫 render(ctx)；工具列、「版面」用 report.js 的。
   讀 cards/recent.json，收輕量條目 categories 有這一頁的卡（card_index 照 news-aggregator views.py 算好；標重複的卡是 {}），
   近 7 天（台北日曆日：今天往回 6 天）；條目是 rows.js 的列表列。網站不另寫收卡規則：分區、排法、文字都讀 index.json 的 categories[]。
   - 放哪天：事件時間（event_at）那天；補充過的移到最後補充（supplemented_at）那天，上方小字的時間改寫「報導 M/D」（事件時間那天）；更正、掛來源不移。
   - 報頭一行「分類名　近 7 天・N 張 …… [最新｜重要]」；排序預設最新，存 air-category-sort（所有分類頁共用，不進網址）。
   - 有分區的頁以分區為主（區標題放大，alarm 區紅色）；卡進 categories[代號] 列的區（社群：每個有熱度的平台區各列一次，上方小字加該平台熱度）。
   - 選「最新」：區內依天分組（<details>，每區只展開最新有卡的一天＝今天有卡就是今天，其他天收合），同一天放那天的時刻新到舊（heat:<平台> 區照該平台熱度）；
     選「重要」：不分天，照 zones[].order（importance／vuln／heat:<平台>）。沒有分區的頁同樣直接依天或不分天。
   - 區標題與天的收合列都不黏頂；main 後、頁尾前放記號說明（rows.js legend），頁尾是 summary「這一頁收：…」與頁面地圖的連結。
   回前景重抓 recent.json，built_at 或台北日期變了才重畫（展開中的列、手動開關過的天照原樣）。依賴 A.rows、A.bar（工具列由 report.js 給）；
   樣式在 category.css（.cp／.cp-*）。頁面地圖（map.js）用 cards(doc, id) 取同一批卡算張數。 */
(() => {
  'use strict';
  const A = window.AIR;
  const h = A.h;
  const R = A.rows;
  const DAYS = 7;
  const PATH = 'cards/recent.json';
  const UNIT = { ptt: '推', hn: '分', v2ex: '回覆' }; // 社群熱度的單位（上方小字「85 推」）
  const str = (v) => (typeof v === 'string' ? v : '');
  const list = (v) => (Array.isArray(v) ? v : []);
  const valid = (iso) => typeof iso === 'string' && !Number.isNaN(Date.parse(iso));

  // ── 排序「最新｜重要」：預設最新；存 air-category-sort（所有分類頁共用，不進網址） ──
  const SORT_KEY = 'air-category-sort';
  const ico = (body) => `<svg viewBox="0 0 20 20" width="14" height="14" aria-hidden="true" focusable="false">${body}</svg>`;
  const SORTS = [
    ['new', '最新', ico('<circle cx="10" cy="10" r="7.2" fill="none" stroke="currentColor" stroke-width="1.7"/><path d="M10 5.6V10l3 2" fill="none" stroke="currentColor" stroke-width="1.7"/>')], // 時鐘
    ['imp', '重要', ico('<circle cx="10" cy="4.4" r="2.4" fill="none" stroke="currentColor" stroke-width="1.7"/><path d="M5.4 7.8h9.2l2.6 10.4H2.8z" fill="currentColor"/>')], // 秤砣
  ];
  function readSort() {
    let v = null;
    try { v = localStorage.getItem(SORT_KEY); } catch (e) { /* 讀不到：用預設 */ }
    return SORTS.some((s) => s[0] === v) ? v : SORTS[0][0];
  }
  let sort = readSort();

  let ctx = null; // { app, index, c, toolbar }
  let cat = null; // index.json 的這一頁 { id, title, row, summary, zones, … }
  let doc = null; // recent.json
  let atOf = new Map(); // 卡 → 放那天的時刻（build 時算）
  let drawnKey = ''; // 台北日期｜built_at：回前景時變了才重畫

  // ── 時間：M/D（不是今年加年份） ──
  function md(iso) {
    const k = R.dayOf(iso);
    if (!k) return '';
    return `${k.slice(0, 4) === R.today().slice(0, 4) ? '' : `${k.slice(0, 4)}/`}${+k.slice(5, 7)}/${+k.slice(8, 10)}`;
  }

  // ── 這頁的卡：{ c, ev（事件時間）, at（放那天的時刻）, day, moved, zones（這頁的分區代號） } ──
  // 補充時間比事件時間晚才移（事件時間＝來源最早的發布時間）；比今天晚（裝置時鐘慢）算今天
  function placed(c, id) {
    const ev = R.eventAt(c);
    const sup = valid(c.supplemented_at) && Date.parse(c.supplemented_at) > Date.parse(ev) ? c.supplemented_at : '';
    const at = sup || ev;
    const today = R.today();
    const day = R.dayOf(at) > today ? today : R.dayOf(at);
    return { c, ev, at, day, moved: Boolean(sup) && R.dayOf(sup) !== R.dayOf(ev), zones: id === null ? [] : list(c.categories[id]) };
  }
  const own = (c, id) => c.categories && typeof c.categories === 'object' && !Array.isArray(c.categories)
    && Object.prototype.hasOwnProperty.call(c.categories, id);
  // recent.json（d）裡分類 id 這一頁的卡；id 為 null＝近 7 天、沒標重複的全部卡（頁面地圖算「沒有任何一頁收的」用）。
  // 頁面地圖 map.js 也用這一份（A.category.cards），兩邊的張數才一定相同
  function pageCards(d, id) {
    const first = R.shiftDay(R.today(), -(DAYS - 1));
    const seen = new Set();
    return list(d && d.cards).filter((c) => {
      if (!c || typeof c !== 'object' || !R.cardPath(c.id) || !str(c.title) || c.dup_of || seen.has(c.id)) return false;
      if ((id !== null && !own(c, id)) || !valid(R.eventAt(c))) return false;
      seen.add(c.id);
      return true;
    }).map((c) => placed(c, id)).filter((x) => x.day >= first);
  }
  const heatOf = (c, k) => {
    const n = c.heat && c.heat.community && c.heat.community[k];
    return typeof n === 'number' && Number.isFinite(n) && n > 0 ? n : 0;
  };
  // zones[].order → 平台代號（heat:<平台>）或 null
  const heatKey = (z) => (z && /^heat:/.test(str(z.order)) ? z.order.slice(5) : null);

  // ── 一列（rows.js）；data-k＝區｜編號（重畫後還原展開；社群同卡多列）──
  function rowOf(x, o) {
    const time = x.moved
      ? R.time(x.ev, `報導 ${md(x.ev)}`, R.mdw(x.ev))
      : R.time(x.ev, o.full ? `${md(x.ev)} ${R.hm(x.ev)}` : R.hm(x.ev), R.mdw(x.ev));
    const k = heatKey(o.zone);
    const extra = k ? [`${heatOf(x.c, k).toLocaleString('zh-TW')} ${UNIT[k] || ''}`.trim()] : null;
    const el = R.row(x.c, { page: cat.id, time, tag: 'li', extra });
    if (!el) return null;
    el.dataset.k = `${(o.zone && o.zone.id) || ''}|${x.c.id}`;
    return el;
  }
  const rowsList = (rows) => h('ol', { class: 'cp-list', role: 'list' }, rows.filter(Boolean));

  // 一區（或沒有分區的整頁）的排法：heat:<平台> 區兩種排序都照該平台熱度；最新＝放那天的時刻新到舊；
  // 重要＝vuln（遭利用 → 急迫性 → 重要程度）或 importance（rows.js byImportance：事件分量 → 熱度名次 → 時間）
  function sorter(z) {
    const imp = R.byImportance((c) => atOf.get(c) || R.eventAt(c));
    const ms = (iso) => Date.parse(iso) || 0;
    const k = heatKey(z);
    if (k) return (a, b) => heatOf(b.c, k) - heatOf(a.c, k) || imp(a.c, b.c);
    if (sort === 'new') return (a, b) => ms(b.at) - ms(a.at) || imp(a.c, b.c);
    if (z && z.order === 'vuln') {
      return (a, b) => (b.c.exploited === true) - (a.c.exploited === true) || R.level(a.c.urgency) - R.level(b.c.urgency) || imp(a.c, b.c);
    }
    return (a, b) => imp(a.c, b.c);
  }
  // 選「最新」：依天分組，只展開這區最新有卡的一天（天不會晚於今天，所以今天有卡就是今天；午夜到第一輪之間是前一個有卡的天）；
  // 重畫前手動開關過的天照原樣（畫過的天都照重畫前的開關，新出現的天才用預設）；選「重要」：不分天
  function block(items, z, dayOpen) {
    const cmp = sorter(z);
    if (sort === 'imp') return [rowsList([...items].sort(cmp).map((x) => rowOf(x, { zone: z, full: true })))];
    const days = [...new Set(items.map((x) => x.day))].sort().reverse(); // 新到舊；days[0]＝這區最新有卡的一天
    return days.map((day) => {
      const key = `${(z && z.id) || ''}|${day}`;
      const rows = items.filter((x) => x.day === day).sort(cmp);
      const det = h('details', { class: 'cp-day', 'data-day': key }, [
        h('summary', { class: 'cp-dh' }, [h('span', { class: 'cp-dh-t' }, [R.dayLabel(day)]), h('span', { class: 'cp-n' }, [`${rows.length} 張`])]),
        rowsList(rows.map((x) => rowOf(x, { zone: z }))),
      ]);
      det.open = dayOpen.has(key) ? dayOpen.get(key) : day === days[0];
      return det;
    });
  }

  // ── 整頁 ──
  function build(dayOpen) {
    const all = pageCards(doc, cat.id);
    atOf = new Map(all.map((x) => [x.c, x.at]));
    const zones = list(cat.zones).filter((z) => z && str(z.id));
    if (!zones.length) return { sections: block(all, null, dayOpen), count: all.length };
    const out = zones.map((z) => {
      const items = all.filter((x) => x.zones.includes(z.id));
      if (!items.length) return null;
      const hid = `cp-z-${z.id}`;
      return h('section', { class: `cp-zone${z.alarm ? ' is-alarm' : ''}`, 'data-zone': z.id, 'aria-labelledby': hid }, [
        h('h2', { class: 'cp-zh', id: hid }, [h('span', { class: 'cp-zh-t' }, [str(z.title) || z.id]), h('span', { class: 'cp-n' }, [`${items.length} 張`])]),
        ...block(items, z, dayOpen),
      ]);
    }).filter(Boolean);
    return { sections: out, count: all.length };
  }

  // 沒有卡：分類面板裡的其他分類（三排，照 index.json 的順序；文字前一條排色短線）
  function others() {
    const rows = A.bar.rowsOf(ctx.index).map((r) => ({ ...r, cats: r.cats.filter((c) => c.id !== cat.id) })).filter((r) => r.cats.length);
    if (!rows.length) return null;
    return h('nav', { class: 'cp-go-box', 'aria-label': '其他分類' }, rows.map((r) => h('div', { class: 'cp-go-col' }, [
      h('h2', { class: 'cp-go-h', id: `cp-go-${r.id}` }, [r.title || r.id]),
      h('ul', { class: 'cp-go-list', 'aria-labelledby': `cp-go-${r.id}` }, r.cats.map((c) => h('li', null, [
        h('a', { class: 'cp-go', href: `./?c=${encodeURIComponent(c.id)}`, 'data-row': A.bar.rowKey(r.id) }, [c.title || c.id]),
      ]))),
    ])));
  }

  function show(kids) {
    const focused = document.activeElement;
    ctx.app.replaceChildren(...kids.filter(Boolean));
    // 下拉隨重畫搬家時焦點掉到 body → 放回原按鈕
    if (focused && focused.isConnected && focused !== document.activeElement) focused.focus({ preventScroll: true });
  }

  // 排序鈕（報頭右邊；手機在分類名右邊）：按了存起來、整頁重畫（展開中的列保持展開）、焦點留在這顆
  function sortBar() {
    return h('div', { class: 'cp-sort', role: 'group', 'aria-label': '排序' }, SORTS.map(([v, text, icon]) => {
      const b = h('button', { type: 'button', class: 'cp-sort-b', 'data-v': v, 'aria-pressed': String(sort === v) }, [
        h('span', { class: 'cp-sort-ico', html: icon }), h('span', null, [text]),
      ]);
      b.addEventListener('click', () => {
        if (sort === v) return;
        sort = v;
        try { localStorage.setItem(SORT_KEY, v); } catch (e) { /* 存不了：只套用這次 */ }
        draw();
      });
      return b;
    }));
  }
  // 別的分頁改了排序 → 跟著換
  window.addEventListener('storage', (e) => {
    if ((e.key !== SORT_KEY && e.key !== null) || !ctx || readSort() === sort) return;
    sort = readSort();
    draw();
  });

  // 重畫不打斷閱讀：記下展開中的列、焦點所在的列（或排序鈕）、天的開關，畫完還原（卡檔已在 rows.js 快取）
  function draw() {
    const app = ctx.app;
    const rowOfEl = (el) => (el && el.closest ? el.closest('#main [data-k]') : null);
    const opened = new Set([...app.querySelectorAll('#main [data-k]')].filter((el) => el.querySelector('details.peek[open]')).map((el) => el.dataset.k));
    // 跨過午夜：天的開關回到預設（每區展開最新有卡的一天）
    const sameDay = drawnKey.startsWith(`${R.today()}|`);
    const dayOpen = new Map(sameDay ? [...app.querySelectorAll('#main details.cp-day')].map((d) => [d.dataset.day, d.open]) : []);
    const active = rowOfEl(document.activeElement);
    const activeK = active ? active.dataset.k : null;
    const sortBtn = document.activeElement && document.activeElement.closest ? document.activeElement.closest('.cp-sort-b') : null;
    const title = str(cat.title) || cat.id;
    const { sections, count } = build(dayOpen);
    show([
      ctx.toolbar(),
      // 報頭一行：分類名　近 7 天・N 張 …… [最新｜重要]（手機：分類名＋排序一行，近 7 天・N 張下一行；category.css）
      h('header', { class: 'masthead cp-head' }, [
        h('h1', { class: 'mast-title' }, [title]),
        h('p', { class: 'cp-sub' }, [count ? `近 ${DAYS} 天・${count} 張` : `近 ${DAYS} 天`]),
        count ? sortBar() : null,
      ]),
      h('main', { id: 'main', class: 'cp' }, count ? sections : [
        h('p', { class: 'cp-empty', role: 'status' }, [`近 ${DAYS} 天沒有符合的新聞卡。`]),
        others(),
      ]),
      count ? R.legend() : null, // 記號說明
      h('footer', { class: 'foot cp-foot' }, [h('span', { class: 'foot-left' }, [
        str(cat.summary) ? `這一頁收：${cat.summary}。` : null,
        h('a', { class: 'cp-rule', href: `map.html#${encodeURIComponent(cat.id)}` }, ['看這一頁完整的收卡規則 ›']),
      ])]),
    ]);
    document.title = `${title}｜AI Reports`;
    drawnKey = `${R.today()}|${(doc && doc.built_at) || ''}`;
    const find = (k) => [...app.querySelectorAll('#main [data-k]')].find((el) => el.dataset.k === k);
    opened.forEach((k) => {
      const d = find(k) && find(k).querySelector('details.peek');
      if (d) d.open = true;
    });
    const back = activeK && find(activeK);
    if (back) back.querySelector('summary').focus({ preventScroll: true });
    const again = sortBtn && app.querySelector(`.cp-sort-b[data-v="${sortBtn.dataset.v}"]`);
    if (again) again.focus({ preventScroll: true });
  }

  function problem(text) {
    show([ctx.toolbar(), h('main', { id: 'main' }, [h('p', { class: 'load-error', role: 'alert' }, [text])])]);
    document.title = `${str(cat && cat.title) || ctx.c}｜AI Reports`;
  }

  // recent.json：抓不到或不是物件就丟出（畫成載入失敗）
  async function load() {
    const v = await A.getJSON(PATH);
    if (!v || typeof v !== 'object') throw new SyntaxError('recent.json 不是物件');
    return v;
  }

  // ctx：{ app: #app, index: index.json, c: 分類代號（index.json 裡有的）, toolbar: () => 工具列 }。不會丟出（錯誤畫在頁上）
  async function render(x) {
    ctx = x;
    cat = A.bar.categories(ctx.index).find((c) => c.id === ctx.c);
    try {
      doc = await load();
    } catch (err) {
      problem(`新聞卡清單載入失敗（${err instanceof SyntaxError ? '資料格式不對' : err.message}），重新整理再試一次。`);
      return;
    }
    try {
      draw();
    } catch (err) {
      console.error('分類頁顯示失敗', err);
      problem('分類頁顯示失敗，重新整理再試一次。');
      return;
    }
    document.addEventListener('visibilitychange', refresh);
    window.addEventListener('pageshow', (e) => { if (e.persisted) refresh(); });
  }

  // 回前景（含 bfcache）：重抓；台北日期或 built_at 變了才重畫（跨午夜「今天」「昨天」要換）
  let refreshing = false;
  async function refresh() {
    if (refreshing || document.visibilityState !== 'visible' || !doc) return;
    refreshing = true;
    try {
      const next = await load().catch(() => null);
      if (next) doc = next;
      if (`${R.today()}|${(doc && doc.built_at) || ''}` !== drawnKey) draw();
    } catch (err) {
      console.error('分類頁更新失敗', err);
    } finally {
      refreshing = false;
    }
  }

  A.category = { render, cards: pageCards, DAYS };
})();
