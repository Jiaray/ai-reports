/* 事件串頁與事件串目錄（news/thread.html）。讀 cards/thread-index.json（名稱已套 threads.json 的 alias、parent；子事件串的卡也列進上層）。
   - #<事件串名（encodeURIComponent）>＝事件串頁：網址是 alias 的來源名稱時照 threads.json 換成目標名稱（replaceState，不多一筆歷史）。
     報頭：上層「X ›」、事件串名、狀態・N 張・M/D 起（沉寂、歸檔加多久沒有新卡）、子事件串（兩張以上的才列）、「跳到最新 ↓」。
     時間軸舊到新（事件時間），每張是 rows.js 的列表列（上方小字 M/D（週）HH:MM・N 家，不列分類）；相隔 7 天以上插「⋯ N 天沒有新卡」；
     上層事件串頁的子事件串卡標子事件串名。各卡的輕量條目依編號讀週索引（每份只讀一次）。
   - 不帶 hash＝事件串目錄：進行中、沉寂、歸檔三區（thread-index 的 status），各區依最新一張卡新到舊；只有一張卡的事件串不列；
     子事件串縮排在上層底下（不論自己的狀態）；歸檔依月份收進 <details>。分類篩選標籤用 front.css 的 .fp-fq 元件
     （bar.js 功能鈕的過濾面板照抄它），選擇存 air-thread-filter。
   hashchange 重畫。依賴 A.bar、A.rows；A.tags（alias 換名）、A.look 選用。
   樣式在 thread.css（.th／.th-*）。 */
(() => {
  'use strict';
  const A = window.AIR;
  const h = A.h;
  const B = A.bar;
  const R = A.rows;
  const app = document.getElementById('app');
  const root = document.documentElement;
  const GAP_DAYS = 7; // 相鄰兩張相隔幾天以上插間隔標記
  const ZONES = [['active', '進行中', ''], ['quiet', '沉寂', '7–90 天沒有新卡'], ['archived', '歸檔', '90 天以上沒有新卡']];
  const STATUS = new Map(ZONES.map(([k, name]) => [k, name]));
  const SILENT = new Map([['quiet', '7 天沒有新卡'], ['archived', '90 天以上沒有新卡']]);
  const FILTER_KEY = 'air-thread-filter'; // 事件串目錄選中的分類代號
  const str = (v) => (typeof v === 'string' ? v : '');
  const list = (v) => (Array.isArray(v) ? v : []);
  const valid = (iso) => typeof iso === 'string' && !Number.isNaN(Date.parse(iso));

  // ── 外觀：新聞各頁共用（air-news-look）；沒有 A.look 就不列「一般」。列表列借用本日焦點的 .peek、.row-title 樣式──
  const KEY_LOOK = 'air-news-look';
  const LOOKS = [['blueprint', '藍圖'], ['atlas', '地圖'], ...(A.look ? [['standard', '一般']] : [])];
  let look = LOOKS[0][0];
  try {
    const v = localStorage.getItem(KEY_LOOK);
    if (LOOKS.some((x) => x[0] === v)) look = v;
  } catch (e) { /* 讀不到：用預設 */ }
  root.setAttribute('data-look', look);
  root.setAttribute('data-read', 'scan');
  app.classList.add('th');

  // 壞掉的百分比編碼 → 照原樣
  function hashText() {
    const raw = location.hash.slice(1);
    try { return decodeURIComponent(raw).trim(); } catch (e) { return raw.trim(); }
  }
  const threadHref = (name) => `thread.html#${encodeURIComponent(name)}`;

  // ── 資料：index.json（分類名、排）、thread-index（抓不到或不是物件就丟出，畫成載入失敗）、週索引（每份只抓一次，失敗不留）──
  const indexDoc = A.getJSON('index.json').catch(() => null);
  let index = null;
  let threadDoc = null;
  async function threadIndex() {
    if (threadDoc) return threadDoc;
    const v = await A.getJSON('cards/thread-index.json');
    if (!v || typeof v !== 'object') throw new SyntaxError('thread-index.json 不是物件');
    threadDoc = v;
    return threadDoc;
  }
  const weeks = new Map();
  function week(path) {
    if (!weeks.has(path)) {
      weeks.set(path, A.getJSON(path).catch(() => {
        weeks.delete(path);
        return null;
      }));
    }
    return weeks.get(path);
  }
  // 事件串清單：名稱不重複（先出現的算）
  function threadList(doc) {
    const seen = new Set();
    return list(doc && doc.threads).filter((s) => {
      if (!s || typeof s !== 'object' || !str(s.name).trim() || seen.has(s.name)) return false;
      seen.add(s.name);
      return true;
    });
  }
  const countOf = (s) => (Number.isInteger(s.count) ? s.count : list(s.cards).length);
  // 最新一張卡的事件時間；目錄排序與「最新 M/D」都用它
  const latestAt = (s) => str(s.latest && s.latest.event_at);
  const msOf = (iso) => (valid(iso) ? Date.parse(iso) : -Infinity);
  const newestFirst = (a, b) => msOf(latestAt(b)) - msOf(latestAt(a)) || (a.name < b.name ? -1 : 1);

  // ── 分類（index.json）：名稱、所在的排（篩選標籤的色塊）、順序 ──
  const catInfo = (id) => B.categories(index).find((c) => c.id === id) || {};
  const catRank = (id) => {
    const order = B.categories(index).map((c) => c.id);
    return order.includes(id) ? order.indexOf(id) : order.length;
  };

  // ── 時間：M/D（不是今年加年份）──
  function md(iso) {
    const k = R.dayOf(iso);
    if (!k) return '';
    return `${k.slice(0, 4) === R.today().slice(0, 4) ? '' : `${k.slice(0, 4)}/`}${+k.slice(5, 7)}/${+k.slice(8, 10)}`;
  }
  const dayDiff = (a, b) => Math.round((Date.parse(`${b}T00:00:00Z`) - Date.parse(`${a}T00:00:00Z`)) / 86400000);

  // ── 報頭工具列（bar.js）：新聞首頁（連本日焦點）　右邊一組：分類｜事件串｜版面。「事件串」在事件串目錄 aria-current=page、事件串頁 true ──
  let cmBox; // undefined＝還沒建
  let vwBox = null;
  const toolbar = (current) => B.toolbar([
    B.navLink('新聞首頁', 'front', './', null),
    cmBox,
    B.threadLink(current),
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

  const back = () => h('p', { class: 'th-back' }, [
    h('a', { href: 'thread.html' }, ['看事件串目錄']), h('a', { href: './' }, ['回本日焦點']),
  ]);
  // 報頭：above 在大標題上方（上層事件串），below 在下方；h1 讓換頁時焦點有地方落
  const head = (title, above = null, below = []) => h('header', { class: 'masthead th-head' }, [
    above, h('h1', { class: 'mast-title th-title', tabindex: '-1' }, [title]), ...below,
  ]);

  // ════ 事件串頁 ════
  // 那條路徑 [上層…, 這條事件串]（索引的 parent 鏈；最多 6 層防循環）
  function pathOf(s, byName) {
    const path = [s.name];
    let p = str(s.parent);
    for (let i = 0; p && i < 6 && !path.includes(p); i++) {
      path.unshift(p);
      p = str((byName.get(p) || {}).parent);
    }
    return path;
  }
  // 這條事件串的卡（輕量條目），依事件時間舊到新；讀不到、標重複的不列
  async function entries(ids) {
    const uniq = [...new Set(list(ids).filter((id) => R.cardPath(id)))];
    const paths = [...new Set(uniq.map((id) => R.cardPath(id).replace(/\d{4}\.json$/, 'index.json')))];
    const found = new Map();
    (await Promise.all(paths.map(week))).forEach((d) => list(d && d.cards).forEach((e) => {
      if (e && typeof e.id === 'string') found.set(e.id, e);
    }));
    const got = uniq.map((id) => found.get(id)).filter((e) => e && str(e.title) && !e.dup_of && valid(R.eventAt(e)));
    got.sort((a, b) => msOf(R.eventAt(a)) - msOf(R.eventAt(b)) || (a.id < b.id ? -1 : 1));
    return { got, asked: uniq.length };
  }
  // 時間軸：每張一個 rows.js 列表列（加 .th-row：不用色線，改方點），相隔 GAP_DAYS 天以上插間隔標記；最新一張 #th-latest。
  // labels：編號 → 子事件串名（上層事件串頁）；known：頁面已寫的事件串路徑（展開後的標籤不重列）
  function timeline(items, labels, known) {
    const kids = [];
    let prev = '';
    items.forEach((e) => {
      const ev = R.eventAt(e);
      const day = R.dayOf(ev);
      const gap = prev ? dayDiff(prev, day) : 0;
      if (gap >= GAP_DAYS) kids.push(h('li', { class: 'th-gap' }, [`⋯ ${gap} 天沒有新卡`]));
      prev = day;
      const el = R.row(e, { cats: false, time: R.time(ev, R.mdw(ev)), tag: 'li', known });
      if (!el) return;
      el.classList.add('th-row');
      const names = labels.get(e.id);
      const t = names && el.querySelector('.rw-tm');
      if (t) t.after(...names.map((n) => h('span', { class: 'th-kid' }, [h('span', { class: 'visually-hidden' }, ['子事件串 ']), n])));
      kids.push(el);
    });
    const rows = kids.filter((k) => k.classList.contains('th-row'));
    const last = rows[rows.length - 1];
    if (last) {
      last.classList.add('is-latest');
      last.id = 'th-latest';
    }
    return h('ol', { class: 'th-tl', role: 'list', 'aria-label': '時間軸（舊到新）' }, kids);
  }
  // 「跳到最新 ↓」：網址的 # 是事件串名，用按鈕捲動、焦點移到最新一張的標題列（不用 #錨點）；捲完才移焦點
  function jump() {
    const b = h('button', { type: 'button', class: 'th-jump' }, ['跳到最新', h('span', { 'aria-hidden': 'true' }, [' ↓'])]);
    b.addEventListener('click', async () => {
      const el = document.getElementById('th-latest');
      if (!el) return;
      const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
      await el.scrollIntoView({ behavior: still ? 'auto' : 'smooth', block: 'start' });
      (el.querySelector('summary') || el).focus({ preventScroll: true });
    });
    return b;
  }

  async function threadPage(raw) {
    const [doc] = await Promise.all([threadIndex(), A.tags ? A.tags.load() : null]);
    const all = threadList(doc);
    const byName = new Map(all.map((s) => [s.name, s]));
    // alias 的來源名稱 → 目標名稱；目標不在索引（索引還沒重建）就照原名找
    const canon = A.tags ? A.tags.canonical(raw) : raw;
    const name = canon && byName.has(canon) ? canon : raw;
    const s = byName.get(name);
    if (!s) {
      return {
        title: '找不到這條事件串',
        kids: [head('找不到這條事件串'), h('main', { id: 'main', class: 'th-main' }, [
          h('p', { class: 'th-miss' }, [raw ? `事件串〈${raw}〉沒有對應的新聞卡；可能已改名、合併，或還沒有新聞卡。` : '網址裡的事件串名不完整。']),
          back(),
        ])],
      };
    }
    const path = pathOf(s, byName);
    const up = path.length > 1 && byName.has(path[path.length - 2]) ? path[path.length - 2] : '';
    const children = all.filter((k) => k.parent === s.name && k.name !== s.name).sort(newestFirst);
    // 上層事件串頁：子事件串的卡標子事件串名（只有一張卡的也標；子事件串清單只列兩張以上的）
    const labels = new Map();
    children.forEach((k) => list(k.cards).forEach((id) => labels.set(id, [...(labels.get(id) || []), k.name])));
    const { got, asked } = await entries(s.cards);
    const known = [path.join(' › '), ...children.map((k) => [...path, k.name].join(' › '))];
    const st = STATUS.get(s.status);
    const first = got.length ? R.eventAt(got[0]) : str(s.first);
    const withKids = got.some((e) => labels.has(e.id));
    const sub = [`${got.length} 張${withKids ? '（含子事件串）' : ''}`, md(first) ? `${md(first)} 起` : '', SILENT.get(s.status) || ''].filter(Boolean).join('・');
    const kidsShown = children.filter((k) => countOf(k) >= 2);
    const kidsBox = kidsShown.length ? h('div', { class: 'th-kids' }, [
      h('span', { class: 'th-kids-lab', id: 'th-kids-lab' }, ['子事件串']),
      h('ul', { class: 'th-kids-list', 'aria-labelledby': 'th-kids-lab' }, kidsShown.map((k) => h('li', null, [
        h('a', { class: 'th-kid-a', href: threadHref(k.name) }, [k.name, h('span', { class: 'th-kid-n' }, [`（${countOf(k)}）`])]),
      ]))),
    ]) : null;
    const crumb = up ? h('p', { class: 'th-crumb' }, [
      h('span', { class: 'visually-hidden' }, ['上層事件串：']), h('a', { href: threadHref(up) }, [up]), h('span', { 'aria-hidden': 'true' }, [' ›']),
    ]) : null;
    const main = got.length
      ? [timeline(got, labels, known)]
      : [h('p', { class: 'load-error', role: 'alert' }, [asked ? '這條事件串的新聞卡載入失敗，重新整理再試一次。' : '這條事件串目前沒有新聞卡。'])];
    return {
      title: s.name,
      rename: name !== raw ? name : '', // alias 的來源名稱：畫的時候把網址換成目標名稱（load 確認還是最新的請求才換）
      kids: [
        head(s.name, crumb, [
          h('p', { class: 'th-sub' }, [st ? h('span', { class: `th-tag is-${s.status}` }, [st]) : null, h('span', null, [sub])]),
          kidsBox,
          got.length > 1 ? jump() : null,
        ]),
        h('main', { id: 'main', class: 'th-main' }, main),
        // 記號說明（rows.js；時間軸不用色線、上方小字不列分類）
        got.length ? R.legend({ line: false, after: '時間、報導家數' }) : null,
      ],
    };
  }

  // ════ 事件串目錄 ════
  // ── 分類篩選（bar.js 功能鈕的過濾面板照抄 .fp-chip 的 data-type、.fp-chip-t、.fp-chip-n、aria-pressed，並代按 .fp-fq-clear；
  //    改一邊要改兩邊）。都沒選＝全部；事件串有任一張卡屬於選到的分類就留下（索引的 categories 是所有卡的聯集）──
  const CHECK = '<svg viewBox="0 0 20 20" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2.4" aria-hidden="true" focusable="false"><path d="M4 10.5l4 4 8-9"/></svg>';
  function readFilter() {
    try {
      const v = JSON.parse(localStorage.getItem(FILTER_KEY) || '[]');
      return new Set(Array.isArray(v) ? v.filter((x) => typeof x === 'string') : []);
    } catch (e) {
      return new Set();
    }
  }
  function saveFilter() {
    try {
      if (picked.size) localStorage.setItem(FILTER_KEY, JSON.stringify([...picked]));
      else localStorage.removeItem(FILTER_KEY);
    } catch (e) { /* 存不了：這次照篩，下次不記得 */ }
  }
  let picked = readFilter(); // 含目錄裡沒有的分類；存不進 localStorage 時仍有效
  let fq = null; // { chips, clear, status, sync }；沒有標籤列＝null

  // types：[{ t: 分類代號, n: 事件串數 }]，已排序；分類少於兩個不放。
  // 色塊照分類所在的排（data-row）：關注、世界兩色；視角的灰線當底色對比不夠（選中是白字），不給 data-row、用 front.css 的預設色
  function filterBar(types) {
    fq = null;
    if (types.length < 2) return null;
    const chips = types.map(({ t: id, n }) => {
      const c = catInfo(id);
      const row = c.row ? B.rowKey(c.row) : '';
      const b = h('button', { type: 'button', class: 'fp-chip', 'data-type': id, 'data-row': row && row !== 'lens' ? row : null, 'aria-pressed': 'false' }, [
        h('span', { class: 'fp-chip-mk', html: CHECK }),
        h('span', { class: 'fp-chip-t' }, [str(c.title) || id]),
        h('span', { class: 'fp-chip-n' }, [String(n), h('span', { class: 'visually-hidden' }, [' 個'])]),
      ]);
      b.addEventListener('click', () => {
        if (picked.has(id)) picked.delete(id);
        else picked.add(id);
        saveFilter();
        applyFilter(true);
      });
      return b;
    });
    const clear = h('button', { type: 'button', class: 'fp-fq-clear', 'aria-label': '清除篩選', hidden: true }, ['清除']);
    clear.addEventListener('click', () => {
      picked = new Set();
      saveFilter();
      applyFilter(true);
    });
    const bar = h('div', { class: 'fp-fq', role: 'toolbar', 'aria-label': '依分類篩選', focusgroup: 'toolbar wrap' }, [...chips, clear]);
    const status = h('p', { class: 'visually-hidden', role: 'status' });
    fq = { chips, clear, status, sync: B.roving(bar) };
    return h('div', { class: 'th-fq' }, [bar, status]);
  }

  // 套篩選：每條事件串列各自比對（子事件串列在上層 <li> 裡，上層藏了它也跟著藏）；區、月份的個數改成看得到的數，沒有就整塊藏。
  // announce＝剛按了標籤 → status 唸結果
  function applyFilter(announce) {
    const main = app.querySelector('#main');
    if (!main) return;
    const on = new Set(fq ? fq.chips.map((b) => b.dataset.type).filter((x) => picked.has(x)) : []);
    if (fq) fq.chips.forEach((b) => b.setAttribute('aria-pressed', String(on.has(b.dataset.type))));
    main.querySelectorAll('.th-it').forEach((r) => {
      r.hidden = Boolean(on.size) && !(r.dataset.fq || '').split(' ').some((x) => on.has(x));
    });
    const seen = (box) => [...box.querySelectorAll('.th-it')].filter((r) => !r.closest('.th-it[hidden]')).length;
    main.querySelectorAll('.th-month').forEach((m) => {
      const n = seen(m);
      m.hidden = !n;
      m.querySelector('.th-mn').textContent = `${n} 個`;
    });
    let shown = 0;
    main.querySelectorAll('.th-zone').forEach((z) => {
      const n = seen(z);
      shown += n;
      z.hidden = !n;
      z.querySelector('.th-zn').textContent = `${n} 個`;
    });
    if (fq) {
      const lost = fq.clear.contains(document.activeElement);
      fq.clear.hidden = !on.size;
      fq.sync();
      if (lost && fq.clear.hidden) fq.chips[0].focus(); // 「清除」藏起 → 焦點移到第一個標籤，不掉回頁首
      if (announce) fq.status.textContent = on.size ? `顯示 ${shown} 條事件串` : `顯示全部 ${shown} 條事件串`;
    }
  }
  // 別的分頁改了篩選 → 跟著套（不唸）
  window.addEventListener('storage', (e) => {
    if (e.key !== FILTER_KEY && e.key !== null) return;
    picked = readFilter();
    if (app.querySelector('#main .th-it')) applyFilter(false);
  });

  // 一條事件串一列：名稱（連事件串頁）・N 張・最新 M/D；進行中區的上層事件串第二行灰字是最新一張的標題；
  // 子事件串自己的狀態跟所在區不同時加狀態。子事件串（目錄裡有的）接在下面一層。seen：畫過的（防上層鏈繞圈）
  function threadItem(s, ctx, depth) {
    ctx.seen.add(s.name);
    const kids = depth < 3 ? ctx.kidsOf(s.name).filter((k) => !ctx.seen.has(k.name)) : [];
    const late = latestAt(s);
    const status = depth && s.status !== ctx.zone ? STATUS.get(s.status) : '';
    const info = [`${countOf(s)} 張`, md(late) ? `最新 ${md(late)}` : '', status || ''].filter(Boolean).join('・');
    const two = ctx.zone === 'active' && !depth && s.latest && str(s.latest.title);
    const hit = h('div', { class: 'th-hit' }, [
      h('a', { class: 'th-nm', href: threadHref(s.name) }, [s.name]),
      h('span', { class: 'th-meta' }, [info]),
      two ? h('span', { class: 'th-last' }, [s.latest.title]) : null,
    ]);
    const sub = kids.map((k) => threadItem(k, ctx, depth + 1));
    return h('li', { class: `th-it${depth ? ' is-kid' : ''}`, 'data-fq': list(s.categories).filter((x) => typeof x === 'string').join(' ') }, [
      hit, sub.length ? h('ul', { class: 'th-list', role: 'list' }, sub) : null,
    ]);
  }
  const rowsIn = (el) => el.querySelectorAll('.th-it').length + (el.matches('.th-it') ? 1 : 0);

  function directory(doc) {
    const listed = threadList(doc).filter((s) => countOf(s) >= 2);
    const byName = new Map(listed.map((s) => [s.name, s]));
    const kidsOf = (name) => listed.filter((k) => k.parent === name && k.name !== name).sort(newestFirst);
    const zoneOf = (s) => (STATUS.has(s.status) ? s.status : 'active');
    const seen = new Set();
    // 頂層：上層不在目錄裡的；畫完還沒畫到的（上層鏈繞圈、太深）補成頂層。done：[{ s, li }]，各區依最新一張卡新到舊
    const tops = listed.filter((s) => !byName.has(str(s.parent)) || s.parent === s.name).sort(newestFirst);
    const draw = (s) => ({ s, li: threadItem(s, { zone: zoneOf(s), seen, kidsOf }, 0) });
    const done = tops.map(draw);
    listed.filter((s) => !seen.has(s.name)).sort(newestFirst).forEach((s) => { if (!seen.has(s.name)) done.push(draw(s)); });

    const zones = ZONES.map(([k, name, note]) => {
      const mine = done.filter((x) => zoneOf(x.s) === k);
      if (!mine.length) return null;
      const lis = mine.map((x) => x.li);
      const n = lis.reduce((t, li) => t + rowsIn(li), 0);
      const id = `th-z-${k}`;
      let body;
      if (k === 'archived') {
        // 依最新一張卡的月份分組，預設收合（<details>：頁內尋找找得到收合的內容）
        const months = new Map();
        mine.forEach(({ s, li }) => {
          const key = (R.dayOf(latestAt(s)) || '0000-00').slice(0, 7);
          months.set(key, [...(months.get(key) || []), li]);
        });
        body = [...months.keys()].sort().reverse().map((key) => {
          const group = months.get(key);
          const label = key === '0000-00' ? '時間不明' : `${+key.slice(0, 4)} 年 ${+key.slice(5, 7)} 月`;
          return h('details', { class: 'th-month' }, [
            h('summary', { class: 'th-month-s' }, [
              h('span', { class: 'th-month-t' }, [label]), h('span', { class: 'th-n th-mn' }, [`${group.reduce((t, li) => t + rowsIn(li), 0)} 個`]),
            ]),
            h('ul', { class: 'th-list', role: 'list' }, group),
          ]);
        });
      } else {
        body = [h('ul', { class: `th-list${k === 'active' ? '' : ' is-compact'}`, role: 'list', 'aria-labelledby': id }, lis)];
      }
      return h('section', { class: `th-zone is-${k}`, 'aria-labelledby': id }, [
        h('h2', { class: 'th-zh', id }, [
          h('span', { class: 'th-zh-t' }, [name]),
          h('span', { class: 'th-n' }, [h('span', { class: 'th-zn' }, [`${n} 個`]), note ? `・${note}` : null]),
        ]),
        ...body,
      ]);
    }).filter(Boolean);

    // 篩選標籤：目錄裡出現的分類，照 index.json 的分類順序，後接事件串數
    const count = new Map();
    listed.forEach((s) => new Set(list(s.categories)).forEach((x) => {
      if (typeof x === 'string' && x) count.set(x, (count.get(x) || 0) + 1);
    }));
    const types = [...count].map(([t, n]) => ({ t, n })).sort((a, b) => catRank(a.t) - catRank(b.t) || (a.t < b.t ? -1 : 1));
    return {
      title: '事件串',
      kids: [
        head('事件串', null, [zones.length ? filterBar(types) : null]),
        h('main', { id: 'main', class: 'th-main th-dir' }, zones.length ? zones : [
          h('p', { class: 'th-empty', role: 'status' }, ['目前沒有兩張以上新聞卡的事件串。']),
        ]),
        h('footer', { class: 'foot th-foot' }, [h('span', { class: 'foot-left' }, [
          '只列有兩張以上新聞卡的事件串；上層事件串的張數含子事件串。只有一張卡的事件串從新聞卡的標籤點進去。',
        ])]),
      ],
      filter: true,
    };
  }

  // ── 畫頁：換 hash 時捲回頂端、焦點移到標題（首次開頁不搶焦點）；較晚發出的請求才算數 ──
  let ticket = 0;
  function show(kids, title, moved) {
    const focused = document.activeElement;
    app.replaceChildren(...kids.filter(Boolean));
    document.title = `${title}｜AI Reports`;
    if (moved) {
      window.scrollTo(0, 0);
      const h1 = app.querySelector('h1');
      if (h1) h1.focus({ preventScroll: true });
    } else if (focused && focused.isConnected && focused !== document.activeElement) {
      focused.focus({ preventScroll: true }); // 版面面板隨工具列重建搬家
    }
  }
  const failed = (title, err) => {
    const why = err instanceof SyntaxError ? '資料格式不對' : (err && err.message) || String(err);
    return [head(title), h('main', { id: 'main', class: 'th-main' }, [h('p', { class: 'load-error', role: 'alert' }, [
      `事件串資料載入失敗（${why}），重新整理再試一次。`, h('a', { href: './' }, ['回本日焦點']),
    ])])];
  };

  async function load(moved) {
    const my = ++ticket;
    index = await indexDoc;
    if (cmBox === undefined) {
      R.setIndex(index);
      cmBox = B.categoryMenu(index, null);
    }
    const key = hashText();
    const current = key ? 'true' : 'page';
    let page;
    try {
      page = key ? await threadPage(key) : directory(await threadIndex());
    } catch (err) {
      if (my !== ticket) return;
      console.error('事件串頁顯示失敗', err);
      show([toolbar(current), ...failed(key || '事件串', err)], key || '事件串', moved);
      return;
    }
    if (my !== ticket) return;
    // replaceState 不觸發 hashchange、不多一筆歷史
    if (page.rename) history.replaceState(history.state, '', `#${encodeURIComponent(page.rename)}`);
    show([toolbar(current), ...page.kids], page.title, moved);
    if (page.filter) applyFilter(false);
  }

  layoutPanel();
  window.addEventListener('hashchange', () => {
    load(true).catch((err) => console.error('事件串頁顯示失敗', err));
  });
  load(false).catch((err) => { // 出錯也不能停在「載入中…」
    console.error('事件串頁顯示失敗', err);
    app.textContent = '頁面顯示失敗，重新整理再試一次。';
  });
})();
