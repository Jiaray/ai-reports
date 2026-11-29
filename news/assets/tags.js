/* 新聞卡標籤：新聞卡頁 card.js、列表列 rows.js 共用，掛 window.AIR.tags（介面見檔尾）。分段：1 標籤表 2 事件串對照表 3 去重 4 元件 */
(() => {
  'use strict';
  const A = window.AIR;
  if (!A) return;
  const h = A.h;

  // ── 1. 標籤表 ──
  // 照 news-aggregator tags.py 的 TAGS（基本 8 種）、EXTRA（加值 7 種）：鍵、中文名、順序；第三格 true＝只有一個值、卡上存字串，其他存字串清單
  const TAGS = [
    ['topic', '主題'], ['taiwan', '台灣關聯', true], ['region', '地區'], ['form', '形式', true],
    ['weight', '事件分量', true], ['relevance', '讀者關聯', true], ['urgency', '急迫性', true], ['thread', '事件串'],
  ];
  const EXTRA = [
    ['country', '國家'], ['event', '事件類型'], ['sector', '產業'], ['org', '機構'], ['person', '人物'], ['keyword', '關鍵詞'],
    ['upcoming', '預告', true],
  ];
  // 國家是 ISO 代碼 → Intl 中文國名；不認得照原樣
  let regionName = null;
  try { regionName = new Intl.DisplayNames(['zh-Hant-TW', 'zh-TW'], { type: 'region' }); } catch (e) { /* 不支援：照原樣 */ }
  const country = (code) => {
    if (!regionName || !/^[A-Z]{2}$/.test(code)) return code;
    try { return regionName.of(code) || code; } catch (e) { return code; }
  };
  const ok = (v) => typeof v === 'string' && v.trim() !== '';
  const valuesOf = (group, key, one) => {
    const v = group[key];
    if (one) return ok(v) ? [v] : [];
    return Array.isArray(v) ? v.filter(ok) : [];
  };

  // ── 2. 事件串對照表（threads.json 的 alias 改名合併、parent 上層；卡檔原文不改，讀取時套用）──
  let rules = { alias: new Map(), parent: new Map() };
  let loading = null;
  function load() {
    if (!loading) {
      loading = A.getJSON('threads.json').then((doc) => {
        const next = { alias: new Map(), parent: new Map() };
        const ups = [];
        ((doc && Array.isArray(doc.rules)) ? doc.rules : []).forEach((r) => {
          if (!r || !ok(r.from) || !ok(r.to)) return;
          if (r.type === 'alias') next.alias.set(r.from, r.to);
          else if (r.type === 'parent') ups.push([r.from, r.to]);
        });
        rules = next;
        // parent 兩邊換成改名合併後的名稱（同 news-aggregator 的事件串規則）：子事件串改名後仍掛在原上層；同名先核准的優先
        ups.forEach(([from, to]) => {
          const c = canonical(from);
          const p = canonical(to);
          if (c !== p && !next.parent.has(c)) next.parent.set(c, p);
        });
      }).catch(() => { /* 讀不到：事件串照原樣顯示 */ });
    }
    return loading;
  }
  // alias 追到最後的名稱（最多 10 層防循環）
  function canonical(name) {
    let n = name;
    for (let i = 0; i < 10 && rules.alias.has(n); i++) n = rules.alias.get(n);
    return n;
  }
  // 每條事件串一個路徑陣列 [上層…, 子事件串]（parent）；上層已出現在別條路徑就不單獨列。
  // 要連到各段的呼叫端用陣列（名稱本身可能含「 › 」，接起來再切會拆錯）
  function threadPaths(list) {
    const names = [...new Set(list.filter(ok).map(canonical))];
    const chain = (n) => {
      const path = [n];
      for (let i = 0; i < 5; i++) {
        const up = rules.parent.get(path[0]);
        if (!up || path.includes(up)) break;
        path.unshift(up);
      }
      return path;
    };
    const paths = names.map(chain);
    const covered = new Set(paths.flatMap((p) => p.slice(0, -1)));
    return paths.filter((p) => !(p.length === 1 && covered.has(p[0])));
  }

  // ── 3. 去重 ──
  // ctx：{ title：標題純文字（國名用顯示名比對）, skip：頁面上已有的字（分類名、事件串路徑）, src：來源字串, links：事件串逐段連到事件串頁 }
  const norm = (s) => String(s).toLowerCase().replace(/\s+/g, '');
  const IN_TITLE = new Set(['country', 'org', 'person', 'keyword']); // 標題已寫就不列
  const SCALE = new Set(['weight', 'relevance', 'urgency', 'upcoming']); // 高／中／低、是：配標籤名才有意思，不跨標籤去重
  // 不列的預設值：台灣關聯「無」、形式「新聞」（大多數卡都是，列了只是雜訊）
  const QUIET = { taiwan: '無', form: '新聞' };
  // group：卡的 tags 或 extra；seen 兩組共用（基本列過的字加值不重列）
  function rows(group, dims, ctx, seen) {
    if (!group || typeof group !== 'object' || Array.isArray(group)) return [];
    const title = norm(ctx.title || '');
    const src = norm(ctx.src || '');
    const out = [];
    dims.forEach(([key, label, one]) => {
      const raw = valuesOf(group, key, one);
      if (!raw.length) return;
      const paths = key === 'thread' ? threadPaths(raw) : null;
      let vals = paths ? paths.map((p) => p.join(' › ')) : key === 'country' ? raw.map(country) : raw;
      const keep = vals.map((v) => {
        if (SCALE.has(key)) return true;
        const n = norm(v);
        if (seen.has(n)) return false;
        if (QUIET[key] === v) return false;
        if (key === 'org' && src && src.includes(n)) return false; // 來源媒體已顯示
        if (IN_TITLE.has(key) && title.includes(n)) return false;
        seen.add(n);
        return true;
      });
      vals = vals.filter((v, i) => keep[i]);
      if (vals.length) out.push({ key, label, vals, paths: paths ? paths.filter((p, i) => keep[i]) : null });
    });
    return out;
  }
  const seenOf = (ctx) => new Set((ctx.skip || []).filter(ok).map(norm));

  // ── 4. 元件 ──
  // 事件串逐段連到事件串頁（只有一張卡的事件串不進目錄，從這裡點進去）
  const threadLink = (path) => path.flatMap((n, i) => [
    i ? ' › ' : null, h('a', { class: 'tg-a', href: `thread.html#${encodeURIComponent(n)}` }, [n]),
  ]).filter(Boolean);
  const list = (items, links) => h('dl', { class: 'tg-list' }, items.map((r) => h('div', { class: 'tg-row', 'data-tag': r.key }, [
    h('dt', null, [r.label]),
    h('dd', null, r.vals.map((v, i) => h('span', { class: 'tg-v' }, links && r.paths ? threadLink(r.paths[i]) : [v]))),
  ])));
  // basic(card, ctx)：基本標籤（card.tags）的清單 <dl>，沒有可列的回 null；extra(card, ctx)：加值標籤（card.extra）同上。
  // 兩個一起用時給同一個 ctx.seen（Set），加值不重列基本已列的字
  function basic(card, ctx = {}) {
    const items = rows(card && card.tags, TAGS, ctx, ctx.seen || seenOf(ctx));
    return items.length ? list(items, ctx.links) : null;
  }
  function extra(card, ctx = {}) {
    const items = rows(card && card.extra, EXTRA, ctx, ctx.seen || seenOf(ctx));
    return items.length ? list(items, ctx.links) : null;
  }
  const seen = (ctx = {}) => seenOf(ctx);
  // 開關＋清單：fold(text, kids) → { toggle, panel }；kids 全空回 null。
  // 呼叫端把開關接在某一列尾、清單放該列下方（兩者分開，不用 <details>）。
  // 清單收合時 hidden。.tg-v 間的頓號由 CSS 補
  let uid = 0;
  function fold(text, kids) {
    const body = kids.filter(Boolean);
    if (!body.length) return null;
    const id = `tg-${++uid}`;
    const toggle = h('button', { type: 'button', class: 'tg-tg', 'aria-expanded': 'false', 'aria-controls': id }, [text]);
    const panel = h('div', { class: 'tg-panel', id, role: 'region', 'aria-label': text, hidden: true }, body);
    toggle.addEventListener('click', () => {
      const open = toggle.getAttribute('aria-expanded') !== 'true';
      toggle.setAttribute('aria-expanded', String(open));
      panel.hidden = !open;
    });
    return { toggle, panel };
  }
  // 列表列的「標籤 ▾」：基本、加值兩段，各有一行小標
  function parts(card, ctx = {}) {
    const c = { ...ctx, seen: seenOf(ctx) };
    const sec = (name, dl) => (dl ? h('div', { class: 'tg-sec' }, [h('p', { class: 'tg-sec-h' }, [name]), dl]) : null);
    return fold('標籤', [sec('基本標籤', basic(card, c)), sec('其他標籤', extra(card, c))]);
  }
  // 沒有可併入的那一列時，開關自成一行
  const bar = (toggle) => h('div', { class: 'tg-bar' }, [toggle]);

  // load()：抓 threads.json（各頁第一次要用事件串前呼叫）；canonical(name)、threadPaths(list)：套對照表的名稱與上層路徑；
  // basic、extra、seen、fold、parts、bar：標籤元件（新聞卡頁基本直接列、加值收進 fold('其他標籤', …)；列表列用 parts）
  A.tags = { TAGS, EXTRA, load, canonical, threadPaths, basic, extra, seen, fold, parts, bar };
})();
