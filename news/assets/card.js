/* 新聞卡頁（news/card.html#<編號>）：讀 cards/<Y>/W<ww>/<NNNN>.json 畫一張新聞卡；hashchange 換卡重畫。
   由上而下：特殊狀態 → 記號　分類・事件時間 → 標題 → 跳轉標籤 → 摘要 → 補充 → AI 解讀 → 領域欄位 → 事件串區塊 → 來源 →
   基本標籤（直接列）＋「其他標籤」（加值標籤，收合）→ 記號說明 → 編號。
   分類與事件時間取那張卡的輕量條目（週索引，沒有再找 recent.json）；標重複的卡條目的 categories 是空的，不列分類、照常打得開。
   事件串區塊讀卡上的 tags.thread（套 threads.json）與 cards/thread-index.json，同一條事件串其他卡的標題與時間依編號讀週索引（每份只讀一次）。
   依賴 A.bar、A.rows（*_html 淨化與分段、編號、列記號、分類名，全站一份）；A.tags、A.look 選用。
   跳轉標籤用按鈕捲動、不用 #錨點（網址的 # 是編號，改了會觸發換卡）。樣式在 card.css（.cd-*）；內文用 report.css 的 .row-sum、.row-dive、.dive-label，標籤用 .tg-*。 */
(() => {
  'use strict';
  const A = window.AIR;
  const h = A.h;
  const B = A.bar;
  const app = document.getElementById('app');
  const root = document.documentElement;
  const WEEK = '日一二三四五六';
  const TAIPEI_MS = 8 * 3600 * 1000;
  const DAY_MS = 86400000;
  const LIFE_DAYS = 7; // 契約 CARD_LIFE_DAYS：新增滿 7 天封存
  const SRC_FIRST = 5; // 來源先列幾家，其餘收合
  const TL_SIDE = 2; // 事件串區塊只列這張前後各幾張
  // 資料裡的值拿來查表一律用 Map（物件查 toString、constructor 會撞到原型）。媒體類不標
  const KIND = new Map([['official', '官方'], ['community', '社群'], ['aggregator', '彙整']]);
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

  // ── 編號 → 卡檔路徑（rows.js；格式不對、週不存在、流水號 0000 → null）；*_html 的淨化與分段也用 rows.js 的（全站一份）──
  const R = A.rows;
  const { cardPath, rich, prose, dive } = R;
  // 那張卡所在的週索引（編號含週）
  const weekPath = (id) => (cardPath(id) ? cardPath(id).replace(/\d{4}\.json$/, 'index.json') : null);
  function hashId() {
    try { return decodeURIComponent(location.hash.slice(1)).trim(); } catch (e) { return ''; }
  }

  // ── 時間（台北；新聞卡頁寫 M/D（週）HH:MM，不寫多久前）──
  const pad = (n) => String(n).padStart(2, '0');
  const taipei = (iso) => {
    const ms = typeof iso === 'string' ? Date.parse(iso) : NaN;
    return Number.isNaN(ms) ? null : new Date(ms + TAIPEI_MS);
  };
  const thisYear = () => new Date(Date.now() + TAIPEI_MS).getUTCFullYear();
  const md = (t) => `${t.getUTCFullYear() === thisYear() ? '' : `${t.getUTCFullYear()}/`}${t.getUTCMonth() + 1}/${t.getUTCDate()}`;
  const hm = (t) => `${pad(t.getUTCHours())}:${pad(t.getUTCMinutes())}`;
  const mdw = (t) => `${md(t)}（${WEEK[t.getUTCDay()]}）${hm(t)}`;
  const mdhm = (t) => `${md(t)} ${hm(t)}`;
  const dayOf = (t) => (t ? t.toISOString().slice(0, 10) : '');
  // <time>：fmt 是寫法（預設 M/D（週）HH:MM；其他寫法滑過看完整時間）；解析不出來 → null
  function stamp(iso, fmt = mdw, cls = null) {
    const t = taipei(iso);
    return t ? h('time', { class: cls, datetime: iso, title: fmt === mdw ? null : mdw(t) }, [fmt(t)]) : null;
  }

  const isWeb = (u) => typeof u === 'string' && /^https?:\/\//i.test(u); // 外部連結只收 http(s)

  // ── 資料：index.json（分類名、排）、別名表；索引每份只抓一次（失敗不留，下次換卡重抓）──
  const indexDoc = A.getJSON('index.json').catch(() => null);
  const aliasDoc = A.getJSON('aliases.json').catch(() => null);
  const docs = new Map();
  function once(path) {
    if (!docs.has(path)) {
      docs.set(path, A.getJSON(path).catch(() => {
        docs.delete(path);
        return null;
      }));
    }
    return docs.get(path);
  }
  const findIn = (doc, id) => list(doc && doc.cards).find((e) => e && e.id === id) || null;
  // 那張卡的輕量條目：週索引（收該週全部卡），找不到再看 recent.json
  async function entryOf(id) {
    return findIn(await once(weekPath(id)), id) || findIn(await once('cards/recent.json'), id);
  }
  // 事件時間：輕量條目的 event_at；讀不到條目（週索引、recent.json 抓不到）就照同一個規則自己算
  // （來源最早的發布時間 first_reported_at；沒有或比新增晚才用新增時間 born_at）
  const eventAt = (card, e) => {
    if (str(e && e.event_at)) return e.event_at;
    const first = Date.parse(str(card.first_reported_at));
    return !Number.isNaN(first) && !(first >= Date.parse(str(card.born_at))) ? card.first_reported_at : str(card.born_at);
  };

  // 加值標籤的機構、人物套別名表（aliases.json；卡檔原文不改，讀不到照原樣）
  function aliased(extra, table) {
    if (!extra || typeof extra !== 'object' || !table) return extra;
    const out = { ...extra };
    ['org', 'person'].forEach((k) => {
      const map = table[k] && typeof table[k] === 'object' ? table[k] : null;
      if (map && Array.isArray(out[k])) out[k] = [...new Set(out[k].map((v) => (typeof map[v] === 'string' ? map[v] : v)))];
    });
    return out;
  }

  // ── 報頭工具列（bar.js）：新聞首頁（連本日焦點）　右邊一組：分類｜事件串｜版面；新聞卡頁不標 aria-current ──
  let vwBox = null;
  let cmBox; // 「分類」下拉：index 到了建一次（undefined＝還沒建）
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

  // ── 事件串 ──
  const threadHref = (name) => `thread.html#${encodeURIComponent(name)}`;
  // 卡上的事件串（tags.thread）套 threads.json 後的路徑陣列 [上層…, 子事件串]。tags.js 載入失敗（A.tags 不在）→ 照原名、不套對照表
  function threadPaths(card) {
    const raw = list(card.tags && card.tags.thread).filter((v) => typeof v === 'string' && v.trim());
    return A.tags ? A.tags.threadPaths(raw) : [...new Set(raw)].map((n) => [n]);
  }
  // 每條路徑選一層放事件串區塊：最具體那層；那層除了這張沒有別張就往上，到頂都沒有就不放。
  // 路徑頂端在 thread-index 還有 parent 時接著往上（tags.js 缺時路徑只有一段）。同名只放一次。回傳 [{ name, thread, path }]
  function threadPicks(card, paths, byName) {
    const out = [];
    paths.forEach((path) => {
      const chain = [...path].reverse();
      for (let i = 0; i < chain.length && i < 6; i++) {
        const s = byName.get(chain[i]);
        const up = s && str(s.parent);
        if (i === chain.length - 1 && up && !chain.includes(up)) chain.push(up);
        if (s && list(s.cards).some((id) => id !== card.id)) {
          if (!out.some((o) => o.name === chain[i])) out.push({ name: chain[i], thread: s, path });
          return;
        }
      }
    });
    return out;
  }
  // 同一條事件串的卡依事件時間排、只取這張前後各 TL_SIDE 張。thread-index 依新增時間排（事件時間＝來源最早的發布時間，多半只早幾小時），
  // 只讀這張前後幾張所在的週索引：事件串再長也只抓兩三份。讀不到的卡不列
  async function timeline(card, thread, ev) {
    const ids = list(thread.cards).filter((id) => cardPath(id));
    let at = ids.indexOf(card.id);
    if (at < 0) { // 索引還沒收這張：當它排在最後
      ids.push(card.id);
      at = ids.length - 1;
    }
    const weeks = [...new Set(ids.slice(Math.max(0, at - TL_SIDE), at + TL_SIDE + 1).map(weekPath))];
    const found = new Map();
    (await Promise.all(weeks.map(once))).forEach((doc) => list(doc && doc.cards).forEach((e) => {
      if (e && typeof e.id === 'string') found.set(e.id, e);
    }));
    const items = ids.filter((id) => id !== card.id && found.has(id) && str(found.get(id).title))
      .map((id) => ({ id, title: found.get(id).title, at: str(found.get(id).event_at) || str(found.get(id).born_at) }));
    items.push({ id: card.id, here: true, at: ev });
    const ms = (x) => Date.parse(x.at) || 0;
    items.sort((a, b) => ms(a) - ms(b) || (a.id < b.id ? -1 : 1));
    const p = items.findIndex((x) => x.here);
    return items.slice(Math.max(0, p - TL_SIDE), p + TL_SIDE + 1);
  }
  let uid = 0;
  function threadBox(pick, items) {
    const id = `cd-th-${++uid}`;
    return h('section', { class: 'cd-box cd-thread', 'aria-labelledby': id }, [
      h('div', { class: 'cd-box-h' }, [
        h('h2', { class: 'cd-box-t', id }, [`事件串　〈${pick.name}〉`]),
        h('a', { class: 'cd-box-a', href: threadHref(pick.name) }, [
          '看整條事件串', h('span', { class: 'visually-hidden' }, [`〈${pick.name}〉`]), h('span', { 'aria-hidden': 'true' }, [' →']),
        ]),
      ]),
      h('ol', { class: 'cd-tl', role: 'list' }, items.map((x) => h('li', { class: `cd-tl-it${x.here ? ' is-here' : ''}`, 'aria-current': x.here ? 'page' : null }, [
        stamp(x.at, md, 'cd-tl-d') || h('span', { class: 'cd-tl-d' }),
        x.here ? h('span', { class: 'cd-tl-here' }, ['這張']) : h('a', { class: 'cd-tl-a', href: `card.html#${x.id}` }, [x.title]),
      ]))),
    ]);
  }

  // ── 報頭各列 ──
  // 封存日：新增滿 7 天那天；寫入時就封存的（最早報導已超過 7 天的 late 卡、最新的來源也超過 7 天）用新增那天
  function archivedOn(card) {
    const born = Date.parse(str(card.born_at));
    if (Number.isNaN(born)) return null;
    const life = born + LIFE_DAYS * DAY_MS;
    const times = list(card.sources).map((s) => Date.parse(str(s && s.time))).filter((t) => !Number.isNaN(t));
    const atWrite = life > Date.now() || (times.length > 0 && Math.max(...times) < born - LIFE_DAYS * DAY_MS);
    return atWrite ? born : life;
  }
  // 特殊狀態（標題上方一行框線說明）：已封存、重複、網路討論
  function flags(card, ctx) {
    const out = [];
    const flag = (cls, kids) => out.push(h('p', { class: `cd-flag ${cls}` }, kids));
    if (card.archived === true) {
      const on = archivedOn(card);
      const day = on == null ? null : h('time', { datetime: new Date(on).toISOString() }, [md(new Date(on + TAIPEI_MS))]);
      const names = ctx.archiveThreads;
      flag('cd-arch', [
        '已封存', ...(day ? ['（', day, '）'] : []),
        ...(names.length ? ['：之後的發展看事件串', ...names.flatMap((n, i) => [i ? '、' : null, h('a', { href: threadHref(n) }, [`〈${n}〉`])])] : []),
      ]);
    }
    if (ctx.dup) flag('cd-dup', ['這件事已併入另一張新聞卡：', h('a', { href: `card.html#${ctx.dup}` }, [`〈${ctx.dupTitle || ctx.dup}〉`])]);
    if (card.online_only === true) flag('cd-online', [h('span', { class: 'cd-flag-ico', html: B.ICON.warn }), '網路討論，未經媒體證實']);
    return out;
  }
  // 記號（rows.js marks，同列表列：緊急／遭利用、重要、熱門、切身、形式）　分類（排色、連到分類頁）・事件時間。
  // 記號讀輕量條目（有 heat_rank、exploited）；沒有條目用卡檔的 tags 與 heat
  function metaLine(cats, ev, card, entry) {
    const tg = card.tags && typeof card.tags === 'object' ? card.tags : {};
    const mk = R.marks({ weight: tg.weight, urgency: tg.urgency, relevance: tg.relevance, form: tg.form, heat: card.heat, ...(entry || {}) });
    const kids = cats.flatMap((c, i) => [
      i ? h('span', { class: 'cd-sep' }, ['、']) : null,
      h('a', { class: 'cd-ty', href: `./?c=${encodeURIComponent(c.id)}`, 'data-row': c.row }, [c.title]),
    ]).filter(Boolean);
    const t = stamp(ev, mdw, 'cd-tm');
    if (t && kids.length) kids.push(h('span', { class: 'cd-sep', 'aria-hidden': 'true' }, ['・']));
    if (t) kids.push(t);
    if (mk.length) kids.unshift(h('span', { class: 'cd-mks' }, mk));
    return kids.length ? h('p', { class: 'cd-mt' }, kids) : null;
  }
  // 跳轉標籤：按了捲到那一段、焦點移過去（目標有 tabindex=-1）；捲動照 prefers-reduced-motion
  function jumps(targets) {
    const btns = targets.filter((t) => t.el).map((t) => {
      const b = h('button', { type: 'button', class: `cd-jump${t.cls ? ` ${t.cls}` : ''}`, 'aria-label': t.name }, [
        t.label, h('span', { 'aria-hidden': 'true' }, ['↓']),
      ]);
      b.addEventListener('click', () => {
        const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
        t.el.focus({ preventScroll: true });
        t.el.scrollIntoView({ behavior: still ? 'auto' : 'smooth', block: 'start' });
      });
      return b;
    });
    return btns.length ? h('div', { class: 'cd-jumps' }, btns) : null;
  }

  // ── 內文 ──
  // 補充段落（依時間）：左側色線＋「更新 M/D HH:MM」；更正用紅線與「更正 M/D HH:MM」（另有字，不只靠顏色）。
  // 改了標題的那段寫出原標題；原文不改（更正段開頭的「更正：」已由標示說了，顯示時不重寫）。回傳 { el, latest：最新一段補充 }
  function adds(card) {
    let latest = null;
    const items = list(card.log).filter((e) => e && (e.kind === 'supplement' || e.kind === 'correction')).map((e) => {
      const fix = e.kind === 'correction';
      const t = taipei(e.at);
      const mark = h('span', { class: 'cd-add-k' }, [fix ? '更正' : '更新', ...(t ? [' ', h('time', { datetime: e.at, title: mdw(t) }, [mdhm(t)])] : [])]);
      const text = (fix ? (s) => s.replace(/^\s*更正[：:]\s*/, '') : (s) => s)(str(e.html) || str(e.update));
      const body = prose('row-sum cd-add-body', text) || h('div', { class: 'row-sum cd-add-body' }, [h('p')]);
      body.firstChild.prepend(mark);
      const li = h('li', { class: `cd-add${fix ? ' is-fix' : ''}` }, [
        body,
        str(e.old_title) ? h('p', { class: 'cd-old' }, ['原標題：', e.old_title]) : null,
        dive(str(e.dive_html)),
      ]);
      if (!fix) latest = li;
      return li;
    });
    if (latest) {
      latest.id = 'cd-latest';
      latest.tabIndex = -1;
    }
    return { el: items.length ? h('ol', { class: 'cd-adds', role: 'list', 'aria-label': '更新與更正' }, items) : null, latest };
  }

  // 領域欄位（資安的影響範圍與處置、財經的關鍵數據…）
  function fields(card) {
    const rows = list(card.fields).filter((f) => f && str(f.name) && str(f.html));
    if (!rows.length) return null;
    return h('dl', { class: 'cd-fields' }, rows.map((f) => h('div', { class: 'cd-field' }, [h('dt', null, [f.name]), rich('dd', null, f.html)])));
  }

  // 來源：依報導時間；先列 SRC_FIRST 家（媒體名、類型、地區、時刻、↗），其餘收進 <details>（頁內尋找照樣找得到）。
  // 媒體名用 family（同一家出現多次改用 name，再撞名加篇次）；時刻跟事件時間不同天時加日期
  function sourcesBox(card, ev) {
    const srcs = list(card.sources).filter((s) => s && typeof s === 'object')
      .map((s, i) => ({ s, i, t: Date.parse(str(s.time)) }))
      .sort((a, b) => (Number.isNaN(a.t) ? 1 : 0) - (Number.isNaN(b.t) ? 1 : 0) || a.t - b.t || a.i - b.i)
      .map((x) => x.s);
    if (!srcs.length) return null;
    const fam = (s) => str(s.family) || str(s.name) || '來源';
    const famCount = new Map();
    srcs.forEach((s) => famCount.set(fam(s), (famCount.get(fam(s)) || 0) + 1));
    const used = new Map();
    const named = srcs.map((s) => {
      const base = famCount.get(fam(s)) > 1 ? (str(s.name) || fam(s)) : fam(s);
      const n = (used.get(base) || 0) + 1;
      used.set(base, n);
      return { s, name: n > 1 ? `${base}（第 ${n} 篇）` : base };
    });
    const evDay = dayOf(taipei(ev));
    const item = ({ s, name }) => {
      const t = taipei(s.time);
      const kids = [
        h('span', { class: 'cd-src-nm' }, [name]),
        KIND.has(s.kind) ? h('span', { class: 'cd-src-k' }, [KIND.get(s.kind)]) : null,
        str(s.region) ? h('span', { class: 'cd-src-rg' }, [s.region]) : null,
        t ? h('time', { class: 'cd-src-t', datetime: s.time, title: mdw(t) }, [dayOf(t) === evDay ? hm(t) : mdhm(t)]) : null,
      ];
      return h('li', { class: 'cd-src' }, [
        isWeb(s.url)
          ? h('a', { class: 'cd-src-a', href: s.url, target: '_blank', rel: 'noopener' }, [...kids, h('span', { class: 'cd-src-go', 'aria-hidden': 'true' }, ['↗'])])
          : h('span', { class: 'cd-src-a' }, kids),
        isWeb(s.hn_url) ? h('a', { class: 'cd-src-hn', href: s.hn_url, target: '_blank', rel: 'noopener' }, ['HN 討論', h('span', { 'aria-hidden': 'true' }, [' ↗'])]) : null,
      ]);
    };
    const ul = (xs) => h('ul', { class: 'cd-srcs', role: 'list' }, xs.map(item));
    const rest = named.slice(SRC_FIRST);
    const word = [...famCount.values()].some((n) => n > 1) ? '則' : '家'; // 同一家多篇時「家」數不準
    const regions = new Set(srcs.map((s) => str(s.region)).filter(Boolean));
    return h('section', { class: 'cd-box cd-srcbox', id: 'cd-src', tabindex: '-1', 'aria-labelledby': 'cd-src-t' }, [
      h('div', { class: 'cd-box-h' }, [h('h2', { class: 'cd-box-t', id: 'cd-src-t' }, [regions.size ? `來源　${regions.size} 個地區` : '來源'])]),
      ul(named.slice(0, SRC_FIRST)),
      rest.length ? h('details', { class: 'cd-more' }, [
        h('summary', null, [
          h('span', { class: 'cd-more-c' }, [`顯示其餘 ${rest.length} ${word}`]), h('span', { class: 'cd-more-o' }, [`收起其餘 ${rest.length} ${word}`]),
        ]),
        ul(rest),
      ]) : null,
    ]);
  }

  // 這張卡在哪些分類頁：輕量條目 categories 的鍵（照 index 順序）→ { id, title, row }（row＝排色 data-row）
  function catsOf(entry, index) {
    const rowOf = new Map(B.categories(index).map((c) => [c.id, B.rowKey(c.row)]));
    return R.catIds(entry).map((id) => ({ id, title: R.catName(id), row: rowOf.get(id) || null }));
  }
  // 標籤：基本標籤直接列（小標「基本標籤」），加值標籤收進「其他標籤」開關。頁上已寫的分類名、事件串（區塊或封存提示）、
  // 來源媒體不重列（tags.js 去重；兩組共用 seen，加值不重列基本列過的字）。沒有 A.tags 或兩組都沒有可列的 → null
  function tagsBox(card, ctx, cats, shown) {
    if (!A.tags) return null;
    const c = {
      title: card.title,
      src: list(card.sources).map((s) => s && (str(s.family) || str(s.name))).join('、'),
      links: true,
    };
    c.seen = A.tags.seen({ skip: [...cats.map((x) => x.title), ...shown.map((p) => p.join(' › '))] });
    const basic = A.tags.basic(card, c);
    const fx = A.tags.fold('其他標籤', [A.tags.extra({ extra: aliased(card.extra, ctx.aliases) }, c)]);
    if (!basic && !fx) return null;
    return h('section', { class: 'cd-tags', 'aria-labelledby': basic ? 'cd-tags-t' : null, 'aria-label': basic ? null : '其他標籤' }, [
      basic ? h('h2', { class: 'tg-sec-h', id: 'cd-tags-t' }, ['基本標籤']) : null,
      basic,
      fx ? A.tags.bar(fx.toggle) : null,
      fx ? fx.panel : null,
    ]);
  }

  // ── 一張卡 ──
  // ctx：entry（輕量條目或 null）、index（index.json）、dup、dupTitle、aliases、paths（事件串路徑）、picks＋lines（事件串區塊）
  function cardPage(card, ctx) {
    const ev = eventAt(card, ctx.entry);
    const cats = catsOf(ctx.entry, ctx.index);
    // 封存提示的事件串：有區塊用區塊那層，沒有用各路徑最具體那層
    const archiveThreads = ctx.picks.length ? ctx.picks.map((p) => p.name) : ctx.paths.map((p) => p[p.length - 1]);
    const log = adds(card);
    const src = sourcesBox(card, ev);
    const outlets = card.heat && Number.isInteger(card.heat.outlets) && card.heat.outlets > 0 ? card.heat.outlets : 0;
    const head = h('header', { class: 'masthead cd-head' }, [
      ...flags(card, { ...ctx, archiveThreads }),
      metaLine(cats, ev, card, ctx.entry),
      h('h1', { class: 'cd-title', tabindex: '-1' }, [card.title]),
      jumps([
        { label: '更新', name: '更新：跳到最新一段補充', cls: 'is-up', el: log.latest },
        { label: outlets ? `${outlets} 家報導` : '來源', name: outlets ? `${outlets} 家報導：跳到來源` : '跳到來源', el: src },
      ]),
    ]);
    // 頁上已寫的事件串（區塊、封存提示）；標籤裡其餘的事件串連到事件串頁（只有一張卡、沒有區塊的事件串從這裡點進去）
    const shown = ctx.picks.length ? ctx.picks.map((p) => p.path) : (card.archived === true ? ctx.paths : []);
    const main = h('main', { id: 'main', class: 'cd' }, [
      prose('row-sum', str(card.summary_html)),
      log.el,
      dive(str(card.dive_html)),
      fields(card),
      ...ctx.picks.map((p, i) => threadBox(p, ctx.lines[i])),
      src,
      tagsBox(card, ctx, cats, shown),
      // 記號說明：只列記號（更新、更正、網路討論在這頁另有寫法）；沒有左緣色線，記號後面接分類與事件時間
      R.legend({ cards: false, line: false, after: '分類與事件時間' }),
      h('footer', { class: 'cd-foot' }, ['編號 ', h('span', { class: 'cd-id' }, [card.id])]),
    ].filter(Boolean));
    return [toolbar(), head, main];
  }

  function missing(id) {
    return [
      toolbar(),
      h('header', { class: 'masthead cd-head' }, [h('h1', { class: 'cd-title', tabindex: '-1' }, ['找不到這張新聞卡'])]),
      h('main', { id: 'main', class: 'cd' }, [h('p', { class: 'cd-miss' }, [
        id ? `編號 ${id} 沒有對應的新聞卡。` : '網址裡的新聞卡編號不完整或格式不對。',
        h('a', { class: 'cd-back', href: './' }, ['回本日焦點']),
      ])]),
    ];
  }

  // 抓檔失敗與畫頁出錯共用；h1 讓換卡時焦點有地方落
  function failed(err) {
    const why = err instanceof SyntaxError ? '資料格式不對' : (err && err.message) || String(err);
    return [
      toolbar(),
      h('header', { class: 'masthead cd-head' }, [h('h1', { class: 'cd-title', tabindex: '-1' }, ['新聞卡載入失敗'])]),
      h('main', { id: 'main', class: 'cd' }, [h('p', { class: 'load-error', role: 'alert' }, [
        `原因：${why}。重新整理再試一次。`, h('a', { class: 'cd-back', href: './' }, ['回本日焦點']),
      ])]),
    ];
  }

  // ── 畫頁：換卡時捲回頂端、焦點移到標題（首次開頁不搶焦點）；較晚發出的請求才算數 ──
  let ticket = 0;
  function show(kids, title, moved) {
    const focused = document.activeElement;
    app.replaceChildren(...kids);
    document.title = `${title}｜AI Reports`;
    if (moved) {
      window.scrollTo(0, 0);
      const h1 = app.querySelector('h1');
      if (h1) h1.focus({ preventScroll: true });
    } else if (focused && focused.isConnected && focused !== document.activeElement) {
      focused.focus({ preventScroll: true }); // 版面面板隨工具列重建搬家
    }
  }

  async function load(moved) {
    const my = ++ticket;
    const id = hashId();
    const path = cardPath(id);
    const index = await indexDoc;
    if (cmBox === undefined) {
      R.setIndex(index);
      cmBox = B.categoryMenu(index, null);
    }
    if (!path) {
      if (my === ticket) show(missing(''), '找不到這張新聞卡', moved);
      return;
    }
    let card;
    try {
      card = await A.getJSON(path);
    } catch (err) {
      if (my !== ticket) return;
      if (/^HTTP 404$/.test(err.message)) show(missing(id), '找不到這張新聞卡', moved);
      else show(failed(err), '新聞卡載入失敗', moved);
      return;
    }
    // 檔案內容要是這張卡（防手改壞、部署到一半）
    if (!card || typeof card !== 'object' || card.id !== id || !str(card.title)) {
      if (my === ticket) show(missing(id), '找不到這張新聞卡', moved);
      return;
    }
    // 事件串對照表、別名表、原卡標題、輕量條目、事件串索引並行抓，畫前等它們（讀不到照原樣、少那一塊）。
    // 標了重複的卡不放事件串區塊（thread-index 不收它；頁面只導向原卡）
    const dup = str(card.dup_of) && str(card.dup_of) !== id && cardPath(card.dup_of) ? card.dup_of : '';
    const [, aliases, dupDoc, entry, threadDoc] = await Promise.all([
      A.tags ? A.tags.load() : null,
      aliasDoc,
      dup ? A.getJSON(cardPath(dup)).catch(() => null) : null,
      entryOf(id),
      str(card.dup_of) ? null : once('cards/thread-index.json'),
    ]);
    if (my !== ticket) return;
    const paths = threadPaths(card);
    const byName = new Map(list(threadDoc && threadDoc.threads).filter((s) => s && typeof s.name === 'string').map((s) => [s.name, s]));
    const picks = str(card.dup_of) ? [] : threadPicks(card, paths, byName);
    const lines = await Promise.all(picks.map((p) => timeline(card, p.thread, eventAt(card, entry))));
    if (my !== ticket) return;
    const dupTitle = dupDoc && dupDoc.id === dup ? str(dupDoc.title) : '';
    show(cardPage(card, { entry, index, dup, dupTitle, aliases, paths, picks, lines }), card.title, moved);
  }

  // 畫頁出錯：換成錯誤畫面（不能停在「載入中…」或留著上一張）；已有較晚的請求就不蓋掉它
  function run(moved) {
    const pending = load(moved);
    const my = ticket; // load() 同步就已領號
    pending.catch((err) => {
      console.error('新聞卡顯示失敗', err);
      if (my !== ticket) return;
      try {
        show(failed(err), '新聞卡載入失敗', moved);
      } catch (e) { // 錯誤頁也畫不出來 → 至少換掉畫面
        app.textContent = '新聞卡顯示失敗，重新整理再試一次。';
      }
    });
  }

  layoutPanel();
  window.addEventListener('hashchange', () => run(true));
  run(false);
})();
