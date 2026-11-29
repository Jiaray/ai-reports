/* 頁面地圖（news/map.html；可帶 #<分類代號>）：哪些是一頁、每一頁收什麼、裡面怎麼分。入口只有分類面板最下面一行與分類頁頁尾。
   讀 index.json（規則文字：common、rows、categories[].include／exclude／zones[].rule／order_text）與 cards/recent.json（張數）。
   網站不另寫收卡規則：每頁的卡用分類頁同一份 A.category.cards(doc, 代號)（近 7 天、不收標重複，其餘照分類頁），
   所以總覽與各段的張數一定等於分類頁報頭「近 7 天・N 張」，分區張數等於分類頁那一區列出的數量（社群一張卡可在幾區）。
   各段標題列另接「・近 24 小時 M 張」：M 用分類面板同一個算法（A.bar.categoryCounts：不收標重複、late、封存，新增或 refocus 在 24 小時內），
   一定等於分類面板那一頁的數字。
   - 報頭「頁面地圖」＋一句說明。共通規則：第一句程式算（近 7 天 N 張；一張卡平均在幾頁；只在一頁的幾張；沒有任何一頁收的幾張），後面接 common。
   - 總覽表：排｜頁｜頁內分區｜近 7 天張數，最後三列固定頁（本日焦點、事件串、新聞卡）；手機隱藏「排」欄（map.css）。
   - 每排一段（排名＋說明），每頁一個 <details id="<代號>">（標題列「頁名　近 7 天 N 張・近 24 小時 M 張」）：收、不收、分區（非 multi_zone 加「一張卡只進第一個符合的區。」）、
     排序、實際抽到（主題前 10、形式、台灣關聯）、跟別頁重疊（連到那一段）、「打開這一頁 ›」。
   - #<代號>：打開那一段並捲過去（hashchange 也一樣）；不認得的 hash 不理。
   工具列照共用（新聞首頁｜分類｜事件串｜版面），分類面板標「頁面地圖」為目前位置；不放記號說明（沒有列表列）。
   依賴 A.bar、A.rows、A.category；A.look 選用。樣式在 map.css（.mp／.mp-*）。所有文字當純文字（A.h 的字串子節點）。 */
(() => {
  'use strict';
  const A = window.AIR;
  const h = A.h;
  const B = A.bar;
  const app = document.getElementById('app');
  const root = document.documentElement;
  const TITLE = '頁面地圖';
  const str = (v) => (typeof v === 'string' ? v : '');
  const list = (v) => (Array.isArray(v) ? v : []);

  // ── 外觀：新聞各頁共用（air-news-look）；沒有 A.look 就不列「一般」 ──
  const KEY_LOOK = 'air-news-look';
  const LOOKS = [['blueprint', '藍圖'], ['atlas', '地圖'], ...(A.look ? [['standard', '一般']] : [])];
  let look = LOOKS[0][0];
  try {
    const v = localStorage.getItem(KEY_LOOK);
    if (LOOKS.some((x) => x[0] === v)) look = v;
  } catch (e) { /* 讀不到：用預設 */ }
  root.setAttribute('data-look', look);

  // ── 報頭工具列（bar.js）：新聞首頁　右邊一組：分類｜事件串｜版面；工具列不標目前位置，分類面板標「頁面地圖」 ──
  let cmBox = null;
  let vwBox = null;
  const toolbar = () => B.toolbar([
    B.navLink('新聞首頁', 'front', './', null),
    cmBox,
    B.threadLink(null),
    vwBox,
  ]);
  function layoutPanel() {
    const setLook = (v) => {
      look = v;
      try { localStorage.setItem(KEY_LOOK, v); } catch (e) { /* 存不了：只套用本頁 */ }
      const swap = () => root.setAttribute('data-look', v);
      if (!document.startViewTransition) return swap();
      document.startViewTransition(swap).ready.catch(() => {}); // 快速連切被跳過時不報錯
      return null;
    };
    const groups = [
      ['外觀', LOOKS, () => look, setLook],
      ['配色', A.THEMES, A.getTheme, A.setTheme, A.themeLabel],
    ].map(([label, opts, get, set, labelOf], gi) => {
      const buttons = opts.map(([value, text]) => {
        const b = h('button', { type: 'button' }, [text]);
        b.addEventListener('click', () => {
          if (value !== get()) set(value);
          sync();
        });
        return [b, value];
      });
      const el = h('div', { class: 'vw-group', role: 'group', 'aria-labelledby': `vw-label-${gi}` }, [
        h('span', { class: 'vw-label', id: `vw-label-${gi}` }, [label]),
        h('div', { class: 'vw-seg' }, buttons.map((x) => x[0])),
      ]);
      return { el, buttons, get, labelOf };
    });
    function sync() {
      groups.forEach((g) => g.buttons.forEach(([b, value]) => {
        b.setAttribute('aria-pressed', String(value === g.get()));
        if (g.labelOf) b.textContent = g.labelOf(value);
      }));
    }
    document.addEventListener('air-theme', sync);
    sync();
    // id 用 vw-panel：bar.js 手機功能鈕認得它
    vwBox = B.dropdown({
      cls: 'vw', id: 'vw-panel', title: '版面設定', closeLabel: '關閉版面設定',
      toggleKids: [h('span', { class: 'dd-ico', html: B.ICON.sliders }), h('span', null, ['版面'])],
      body: groups.map((g) => g.el),
      pick: (panel) => panel.querySelector('[aria-pressed=true]'),
    });
  }

  // ── 數字 ──
  // 一批卡裡某個欄位（字串或清單）各值的張數，多到少
  function tally(items, key) {
    const m = new Map();
    items.forEach(({ c }) => (Array.isArray(c[key]) ? c[key] : [c[key]]).forEach((v) => {
      if (typeof v === 'string' && v) m.set(v, (m.get(v) || 0) + 1);
    }));
    return [...m].sort((a, b) => b[1] - a[1]);
  }
  // 「AI 12、資安 8、其他 5」：前 n 個，其餘加總
  function pairs(a, n) {
    if (!a.length) return '—';
    const rest = a.slice(n).reduce((t, x) => t + x[1], 0);
    return a.slice(0, n).map(([k, v]) => `${k} ${v}`).concat(rest ? [`其他 ${rest}`] : []).join('、');
  }
  const ul = (items) => h('ul', { class: 'mp-ul' }, items.map((x) => h('li', null, [x])));

  // ── 一頁一段（<details id="<代號>">）：ctx＝{ per（代號 → 這頁的卡）, member（代號 → 卡編號集合）, pagesOf, cats,
  //    day（代號 → 近 24 小時張數；bar.js categoryCounts，同分類面板） } ──
  function detail(cat, row, ctx) {
    const items = ctx.per.get(cat.id);
    const zones = list(cat.zones).filter((z) => z && str(z.id));
    const dl = [];
    const add = (term, kids) => dl.push(h('dt', null, [term]), h('dd', null, kids));
    add('收', [ul(list(cat.include).map(str).filter(Boolean))]);
    const exc = list(cat.exclude).map(str).filter(Boolean);
    add('不收', [exc.length ? ul(exc) : '沒有排除條件']);
    add('分區', zones.length ? [
      h('ol', { class: 'mp-ul' }, zones.map((z) => h('li', null, [
        h('b', null, [str(z.title) || z.id]),
        `（${items.filter((x) => x.zones.includes(z.id)).length} 張）：${str(z.rule)}`,
      ]))),
      cat.multi_zone ? null : '一張卡只進第一個符合的區。',
    ] : ['不分區']);
    add('排序', [str(cat.order_text)]);
    add('實際抽到', items.length ? [
      `主題：${pairs(tally(items, 'topic'), 10)}`, h('br'),
      `形式：${pairs(tally(items, 'form'), 5)}`, h('br'),
      `台灣關聯：${pairs(tally(items, 'taiwan'), 3)}`,
    ] : [`近 ${A.category.DAYS} 天沒有卡。`]);
    const only = items.filter((x) => ctx.pagesOf(x.c).length === 1).length;
    const ov = ctx.cats.filter((o) => o.id !== cat.id)
      .map((o) => [o, items.filter((x) => ctx.member.get(o.id).has(x.c.id)).length])
      .filter((x) => x[1]).sort((a, b) => b[1] - a[1]);
    const also = [];
    ov.forEach(([o, n], i) => also.push(i ? '、' : '', h('a', { href: `#${encodeURIComponent(o.id)}` }, [o.title || o.id]), ` ${n}`));
    add('跟別頁重疊', [`只在這一頁的 ${only} 張。`, ...(ov.length ? ['同時也在：', ...also] : [])]);
    return h('details', { class: 'mp-cat', id: cat.id, 'data-row': B.rowKey(row.id) }, [
      h('summary', { class: 'mp-cs' }, [
        h('span', { class: 'mp-cs-t' }, [cat.title || cat.id]),
        h('span', { class: 'mp-n' }, [`近 ${A.category.DAYS} 天 ${items.length} 張・近 24 小時 ${ctx.day.get(cat.id) || 0} 張`]),
      ]),
      h('dl', { class: 'mp-dl' }, dl),
      h('p', { class: 'mp-open' }, [h('a', { href: `./?c=${encodeURIComponent(cat.id)}` }, ['打開這一頁 ›'])]),
    ]);
  }

  // 總覽表：每排一個 tbody（排名跨列）；最後一個 tbody 是固定頁
  function overview(rows, ctx) {
    const th = (text, cls) => h('th', { scope: 'col', class: cls || null }, [text]);
    const bodies = rows.map((r) => h('tbody', null, r.cats.map((cat, i) => {
      const zones = list(cat.zones).filter((z) => z && str(z.id));
      return h('tr', null, [
        i ? null : h('th', { scope: 'rowgroup', rowspan: String(r.cats.length), class: 'mp-rw' }, [r.title || r.id]),
        h('th', { scope: 'row', class: 'mp-pg' }, [h('a', { href: `#${encodeURIComponent(cat.id)}` }, [cat.title || cat.id])]),
        h('td', null, [zones.length ? zones.map((z) => str(z.title) || z.id).join('｜') : '不分區']),
        h('td', { class: 'mp-num' }, [`${ctx.per.get(cat.id).length} 張`]),
      ]);
    })));
    const fixed = [
      [h('a', { href: './' }, ['本日焦點']), '最重要的 10 張｜三排各分類最重要的 3 張'],
      [h('a', { href: 'thread.html' }, ['事件串']), '目錄｜每條事件串一頁，時間由舊到新'],
      ['新聞卡', '摘要、AI 解讀、來源、基本標籤；其他標籤收起來'],
    ];
    bodies.push(h('tbody', null, fixed.map(([pg, what], i) => h('tr', null, [
      i ? null : h('th', { scope: 'rowgroup', rowspan: String(fixed.length), class: 'mp-rw' }, ['固定']),
      h('th', { scope: 'row', class: 'mp-pg' }, [pg]),
      h('td', null, [what]),
      h('td', { class: 'mp-num' }),
    ]))));
    return h('table', { class: 'mp-table', 'aria-labelledby': 'mp-h-sum' }, [
      h('thead', null, [h('tr', null, [th('排', 'mp-rw'), th('頁'), th('頁內分區'), th(`近 ${A.category.DAYS} 天`, 'mp-num')])]),
      ...bodies,
    ]);
  }

  function page(index, doc) {
    const rows = B.rowsOf(index);
    const cats = rows.flatMap((r) => r.cats);
    const per = new Map(cats.map((cat) => [cat.id, A.category.cards(doc, cat.id)]));
    const member = new Map(cats.map((cat) => [cat.id, new Set(per.get(cat.id).map((x) => x.c.id))]));
    const pagesOf = (c) => cats.filter((cat) => member.get(cat.id).has(c.id));
    const ctx = { per, member, pagesOf, cats, day: B.categoryCounts(doc, Date.now()) };
    const all = A.category.cards(doc, null);
    const n = all.map((x) => pagesOf(x.c).length);
    const first = all.length
      ? `全部 ${all.length} 張卡（近 ${A.category.DAYS} 天）。一張卡可以在好幾頁，平均 ${(n.reduce((a, b) => a + b, 0) / all.length).toFixed(2)} 頁；`
        + `只在一頁的 ${n.filter((k) => k === 1).length} 張；沒有任何一頁收的 ${n.filter((k) => k === 0).length} 張。`
      : `近 ${A.category.DAYS} 天沒有新聞卡。`;
    return [
      h('header', { class: 'masthead mp-head' }, [
        h('h1', { class: 'mast-title' }, [TITLE]),
        h('p', { class: 'mp-sub' }, ['哪些是一頁、每一頁收什麼、裡面怎麼分']),
      ]),
      h('main', { id: 'main', class: 'mp' }, [
        h('section', { class: 'mp-sec', 'aria-labelledby': 'mp-h-common' }, [
          h('h2', { class: 'mp-h', id: 'mp-h-common' }, ['共通規則']),
          ul([first, ...list(index.common).map(str).filter(Boolean)]),
        ]),
        h('section', { class: 'mp-sec', 'aria-labelledby': 'mp-h-sum' }, [
          h('h2', { class: 'mp-h', id: 'mp-h-sum' }, ['總覽']),
          overview(rows, ctx),
        ]),
        ...rows.map((r) => h('section', { class: 'mp-sec', 'aria-labelledby': `mp-h-${r.id}` }, [
          h('h2', { class: 'mp-h', id: `mp-h-${r.id}` }, [r.title || r.id]),
          r.note ? h('p', { class: 'mp-note' }, [r.note]) : null,
          ...r.cats.map((cat) => detail(cat, r, ctx)),
        ])),
      ]),
    ];
  }

  // #<代號>：打開那一段、捲過去、焦點移到它的標題列；不認得（或解不開）的 hash 不理
  function go() {
    let id = '';
    try { id = decodeURIComponent(location.hash.slice(1)); } catch (e) { return; }
    const el = id && app.querySelector(`details.mp-cat[id="${CSS.escape(id)}"]`);
    if (!el) return;
    el.open = true;
    el.scrollIntoView({ block: 'start' });
    el.querySelector('summary').focus({ preventScroll: true });
  }

  const fail = (text) => app.replaceChildren(toolbar(), h('main', { id: 'main' }, [h('p', { class: 'load-error', role: 'alert' }, [text])]));
  const why = (err) => (err instanceof SyntaxError ? '資料格式不對' : err.message);

  async function main() {
    layoutPanel();
    document.title = `${TITLE}｜AI Reports`;
    let index;
    try {
      index = await A.getJSON('index.json');
    } catch (err) {
      fail(`分類清單載入失敗（${why(err)}），重新整理再試一次。`);
      return;
    }
    cmBox = B.categoryMenu(index, 'map');
    let doc;
    try {
      doc = await A.getJSON('cards/recent.json');
      if (!doc || typeof doc !== 'object') throw new SyntaxError('recent.json 不是物件');
    } catch (err) {
      fail(`新聞卡清單載入失敗（${why(err)}），重新整理再試一次。`);
      return;
    }
    app.replaceChildren(toolbar(), ...page(index, doc));
    requestAnimationFrame(go); // 等 bar.js 量好工具列高度（--bar-h，scroll-padding-top 用）再捲
    window.addEventListener('hashchange', go);
  }
  main().catch((err) => { // 出錯也不能停在「載入中…」
    console.error('頁面地圖顯示失敗', err);
    app.textContent = '頁面顯示失敗，重新整理再試一次。';
  });
})();
