/* 全站搜尋面板（每一頁都載，排在 bar.js 後、頁面腳本前），掛 AIR.search：{ open(字), button(), HINT }。
   入口：工具列「搜尋」（bar.js 的 toolbar 放）、首頁搜尋框（home.js）、手機常駐鈕（這裡建）、⌘K／Ctrl K、/。
   找三種素材：活動（travel/events.json）、店家（travel/data.json）、新聞（news/cards/search/ 的週檔）。
   活動、店家的比對用旅遊頁同一份引擎（travel/assets/search.js 的 AIR.trip；沒載的頁打開面板時才載），新聞在這裡比。
   第一次打開才抓資料：旅遊與最近兩週新聞；開始打字再抓其餘的週。一份讀不到寫一行說明，其他照常。
   樣式在 search.css（.sf、.sf-*）。資料都當純文字。 */
(() => {
  'use strict';
  const A = window.AIR;
  const h = (tag, attrs, ...kids) => A.h(tag, attrs, kids.flat().filter((k) => k !== '' && k != null && k !== false));
  const SELF = new URL(document.currentScript.src);
  const at = (path) => new URL(`../${path}`, SELF).href; // 相對網站根目錄，任何深度的頁都對
  const svg = (d, w = 18) => `<svg viewBox="0 0 20 20" width="${w}" height="${w}" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true" focusable="false"><path d="${d}"/></svg>`;
  const ICON = {
    search: svg('M8.75 14.5a5.75 5.75 0 1 1 0-11.5 5.75 5.75 0 0 1 0 11.5zM17 17l-4.2-4.2'),
    close: svg('M5 5l10 10M15 5 5 15'),
    detail: svg('M3 4h4v4H3zM3 12h4v4H3zM10 5h7M10 8h5M10 13h7M10 16h5'),
  };
  const HINT = /Mac|iPhone|iPad/.test(navigator.platform) ? '⌘K' : 'Ctrl K';
  const touch = window.matchMedia('(pointer:coarse)');
  const narrow = window.matchMedia('(max-width:40em)');

  // ── 1. 資料 ──
  const TTL = 10 * 60e3;  // 面板再打開時，超過這麼久的重抓（舊的週檔不重抓）
  const FIRST_WEEKS = 2;
  const files = new Map(); // 路徑 → { at, promise }
  function get(path, keep) {
    const had = files.get(path);
    if (had && (keep || Date.now() - had.at < TTL)) return had.promise;
    const promise = A.getJSON(at(path));
    files.set(path, { at: Date.now(), promise });
    promise.catch(() => files.delete(path)); // 失敗的下次打開再試
    return promise;
  }
  let engine = null;
  function loadEngine() {
    if (A.trip) return Promise.resolve();
    engine ??= new Promise((ok, no) => {
      const s = h('script', { src: at(`travel/assets/search.js${SELF.search}`) });
      s.addEventListener('load', ok);
      s.addEventListener('error', () => { engine = null; s.remove(); no(new Error('搜尋程式讀不到')); });
      document.head.append(s);
    });
    return engine;
  }

  const db = { events: null, stores: null, cats: new Map(), weeks: new Map(), all: [] }; // weeks：週 → { doc, rows }
  const wait = { 活動: false, 店家: false, 新聞: false };   // 還在載
  const fail = { 活動: '', 店家: '', 新聞: '' };           // 讀不到的說明
  let older = [];       // 還沒抓的週
  let fetching = false; // 正在抓較早的週

  /** 比對用的字：正規化（全半形、大小寫、日文新字體），再去掉中文旁的空格——「AI 晶片」「2 月」打成「AI晶片」「2月」也找得到 */
  const ascii = (c) => c !== undefined && c.charCodeAt(0) < 128;
  const flat = (s) => A.trip.norm(s).replace(/\s+/g, (m, i, all) => (ascii(all[i - 1]) && ascii(all[i + m.length]) ? ' ' : ''));

  function addWeek(week, doc) {
    const had = db.weeks.get(week);
    if (had && had.doc === doc) return;
    if (!doc || doc.schema !== 1 || !Array.isArray(doc.cards)) throw new Error('格式不對');
    const rows = doc.cards.map(([no, title, line, day, cat, words]) => {
      const head = flat(title);
      return { id: `${week}-${no}`, title, line, day, cat, words, head, text: `${head}\n${flat(line)}\n${flat(words)}` };
    });
    db.weeks.set(week, { doc, rows });
    db.all = [...db.weeks.values()].flatMap((w) => w.rows).sort((a, b) => (a.day < b.day ? 1 : a.day > b.day ? -1 : a.id < b.id ? 1 : -1));
  }
  const lost = new Set(); // 讀不到的週；再抓到就拿掉
  /** 抓幾週：抓到幾週算幾週；回讀不到的說明（算全部讀不到的，不只這一批） */
  async function loadWeeks(weeks, keep) {
    const got = await Promise.allSettled(weeks.map((w) => get(`news/cards/search/${w}.json`, keep)));
    got.forEach((r, i) => {
      try {
        if (r.status === 'rejected') throw r.reason;
        addWeek(weeks[i], r.value);
        lost.delete(weeks[i]);
      } catch (e) { lost.add(weeks[i]); }
    });
    return lost.size ? `有 ${lost.size} 週的新聞讀不到，其他照常` : '';
  }

  async function part(name, job) {
    wait[name] = true;
    try {
      fail[name] = (await job()) || '';
    } catch (e) { fail[name] = `${name}讀不到（${e.message}），其他照常`; }
    wait[name] = false;
    paint(true);
  }
  let opened = 0; // 上次開始抓的時間
  async function load() {
    if (Date.now() - opened < TTL && !Object.values(fail).some(Boolean)) return;
    opened = Date.now();
    Object.keys(wait).forEach((k) => { wait[k] = true; });
    try { await loadEngine(); } catch (e) {
      opened = 0;
      Object.keys(wait).forEach((k) => { wait[k] = false; });
      fail.新聞 = `${e.message}，重新整理再試一次`;
      paint(true);
      return;
    }
    part('活動', async () => {
      const d = await get('travel/events.json');
      if (!d || !Array.isArray(d.events) || !Array.isArray(d.breaks)) throw new Error('資料不完整');
      db.events = d;
    });
    part('店家', async () => { db.stores = A.trip.createSearch(await get('travel/data.json')); });
    part('新聞', async () => {
      const [index, list] = await Promise.all([get('news/index.json').catch(() => null), get('news/cards/search/index.json')]);
      db.cats = new Map(((index && index.categories) || []).map((c) => [c.id, c.title]));
      older = list.weeks.slice(FIRST_WEEKS).filter((w) => !db.weeks.has(w));
      return loadWeeks(list.weeks.slice(0, FIRST_WEEKS));
    }).then(loadOlder); // 還沒載完就打完字的，這時接著抓
  }
  /** 開始打字才抓其餘的週；全部到齊才重畫一次，清單不會一直跳 */
  async function loadOlder() {
    if (fetching || !older.length || wait.新聞 || !inp.value.trim()) return;
    fetching = true;
    const weeks = older;
    older = [];
    fail.新聞 = await loadWeeks(weeks, true);
    older = weeks.filter((w) => !db.weeks.has(w));
    fetching = false;
    paint(true);
  }

  // ── 2. 比對 ──
  const wordsOf = (q) => A.trip.norm(q).replace(/(\d)\s+月/g, '$1月').split(/\s+/).filter(Boolean);
  /** 數字開頭的詞前面不能還有數字（「2月」不中「12月」）；一兩個英數字的要前後都斷開（「AI」不中「Taipei」） */
  function find(text, w, from = 0) {
    const digit = /^\d/.test(w), short = /^[a-z0-9]{1,2}$/.test(w);
    for (let i = text.indexOf(w, from); i >= 0; i = text.indexOf(w, i + 1)) {
      const prev = text[i - 1] || '', next = text[i + w.length] || '';
      if (digit && /\d/.test(prev)) continue;
      if (short && (/[a-z0-9]/.test(prev) || /[a-z0-9]/.test(next))) continue;
      return i;
    }
    return -1;
  }
  const has = (text, w) => find(text, w) >= 0;

  const isMonth = (w) => /^\d{1,2}月$/.test(w);

  /** 三種素材各自的結果列：{ id, href, crumb, title, line, tags（標題與說明以外也比對的詞）, right, photo? } */
  function searchEvents(q, words, today) {
    if (!db.events) return [];
    const hits = A.trip.searchEvents(db.events, today, q, A.trip.norm);
    // 名稱、國名就符合的排前面，場次名、說明才符合的在後
    const named = ({ e }) => { const text = flat([e.name, e.country, ...e.aka].join('\n')); return words.every((w) => isMonth(w) || has(text, w)); };
    return [...hits.filter(named), ...hits.filter((x) => !named(x))].map(({ e, p }) => ({
      tags: [e.local, ...e.aka, e.place, ...e.types, ...e.sessions.map((x) => x.name)],
      id: e.id, href: at(`travel/event.html#${e.id}`), crumb: e.country, title: e.name, line: e.line, photo: e.photo,
      right: !p ? '等下一屆' : p.s.state === '推估' ? `往年 ${Number(p.from.slice(5, 7))} 月` : p.on ? '進行中' : `${{ 預測: '預測 ', 待官方: '暫定 ' }[p.s.state] || ''}${shortDay(p.from, today)} 起`,
    }));
  }
  function searchStores(q, words) {
    const S = db.stores;
    if (!S) return [];
    const { query } = S.parse(q);
    // 只有時間、條件的不算在找店；月份找的是活動；一兩個英數字會中到地址裡的羅馬字
    if (!(query.areas.length || query.scope || query.kinds.size || query.tags.size || query.ids.length || query.words.length)) return [];
    if (words.some(isMonth) || query.words.some((w) => /^[a-z0-9]{1,2}$/.test(w))) return [];
    const { shown, moment } = S.run(query, Date.now());
    const when = moment.isNow ? '' : `${A.trip.clock(moment.minute)} `;
    const word = (j) => {
      if (j.rank === 0) return when ? `${when}有開` : j.cls === 'soon' ? '快收了' : '營業中';
      if (j.rank === 3) return `${when}還沒開`;
      return j.rank === 5 ? (when ? `${when}沒開` : '休息') : ''; // 營時讀不懂的不寫
    };
    // 店名符合的排前面（「東京鐵塔」也是整圈的代稱，會列出幾十家）
    const named = (j) => { const text = flat(`${j.p.name}\n${j.p.local}`); return words.every((w) => has(text, w)); };
    return [...shown.filter(named), ...shown.filter((j) => !named(j))].map((j) => ({
      id: j.p.id, href: at(`travel/places.html#${encodeURIComponent(S.parse(j.p.name).query.ids.includes(j.p.id) ? j.p.name : j.p.id)}`), crumb: j.p.region, title: j.p.name, line: j.p.tldr, tags: [j.p.local, ...j.p.tags.map((t) => t.replace('#', ''))], right: word(j),
    }));
  }
  function searchNews(words, today) {
    const head = [], rest = [];
    for (const c of db.all) {
      if (!words.every((w) => has(c.text, w))) continue;
      (words.every((w) => has(c.head, w)) ? head : rest).push(c);
    }
    return [...head, ...rest].map((c) => ({
      id: c.id, href: at(`news/card.html#${c.id}`), crumb: db.cats.get(c.cat) || '新聞', title: c.title, line: c.line, tags: c.words.split('、'), right: shortDay(c.day, today),
    }));
  }
  /** M/D；離今天超過半年的加年份 */
  function shortDay(d, today) {
    const md = `${Number(d.slice(5, 7))}/${Number(d.slice(8, 10))}`;
    return Math.abs(Date.parse(d) - Date.parse(today)) > 180 * 864e5 ? `${d.slice(0, 4)}/${md}` : md;
  }

  /** 符合的字標底色。比對用的字和原文不一樣長（全形、空格），逐字對回原文 */
  function mark(text, words) {
    const chars = [...text], from = [];
    let low = '';
    chars.forEach((c, i) => {
      if (/\s/.test(c) && !(ascii(chars[i - 1]) && ascii(chars[i + 1]))) return;
      for (const x of A.trip.norm(c)) { low += x; for (let k = 0; k < x.length; k += 1) from.push(i); }
    });
    const on = new Set();
    for (const w of words) {
      for (let i = find(low, w); i >= 0; i = find(low, w, i + w.length)) for (let c = from[i]; c <= from[i + w.length - 1]; c += 1) on.add(c);
    }
    const out = [];
    for (let i = 0; i < chars.length;) {
      let j = i;
      while (j < chars.length && on.has(j) === on.has(i)) j += 1;
      const s = chars.slice(i, j).join('');
      out.push(on.has(i) ? h('mark', null, s) : s);
      i = j;
    }
    return out;
  }

  // ── 3. 面板 ──
  const KINDS = [['活動', '件', 5], ['店家', '家', 4], ['新聞', '張', 6]]; // 名稱、量詞、「全部」裡先列幾筆
  const PAGE = 60;
  const RECENT = 'air-search-recent';
  const EXAMPLES = ['泰國', '2月', '點燈', '新宿 晚餐'];
  let tab = '全部', limit = PAGE, detail = false;
  let items = [], cur = -1;

  const inp = h('input', {
    type: 'search', class: 'sf-q', placeholder: '活動、店家、新聞', autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false', enterkeyhint: 'search',
    role: 'combobox', 'aria-expanded': 'true', 'aria-controls': 'sf-r', 'aria-autocomplete': 'list', 'aria-label': '搜尋全站',
  });
  const more = h('button', { type: 'button', class: 'sf-b', 'aria-pressed': 'false', 'aria-label': '每筆都顯示說明' }, h('span', { class: 'sf-i', html: ICON.detail }), h('span', { class: 'sf-bt' }, '內文'));
  const shut = h('button', { type: 'button', class: 'sf-b', 'aria-label': '關閉搜尋' }, h('span', { class: 'sf-i', html: ICON.close }));
  const tabs = h('div', { class: 'sf-tabs', role: 'group', 'aria-label': '範圍', hidden: true });
  const res = h('div', { class: 'sf-r', id: 'sf-r', role: 'listbox', 'aria-label': '搜尋結果' });
  const said = h('p', { class: 'visually-hidden', role: 'status' });
  const key = (...k) => k.map((x) => h('kbd', { class: 'sf-kbd' }, x));
  const dlg = h('dialog', { class: 'sf', 'aria-label': '搜尋全站', closedby: 'any' },
    h('div', { class: 'sf-in' }, h('span', { class: 'sf-i', html: ICON.search }), inp, more, shut), tabs, res, said,
    h('div', { class: 'sf-k', 'aria-hidden': 'true' }, h('span', null, key('↑', '↓'), '切換'), h('span', null, key('↵'), '打開'), h('span', null, key('esc'), '關閉')));
  document.body.append(dlg);

  const recent = () => { try { const v = JSON.parse(localStorage.getItem(RECENT) || '[]'); return Array.isArray(v) ? v.filter((x) => typeof x === 'string') : []; } catch (e) { return []; } };
  function keepRecent(q) {
    try { localStorage.setItem(RECENT, JSON.stringify([q, ...recent().filter((x) => x !== q)].slice(0, 5))); } catch (e) { /* 存不了就不記 */ }
  }
  /** 活動頁、新聞卡頁的上一件／下一件：照這次搜尋的順序（格式同 picks.js、rows.js 的 keepTrail） */
  function keepTrail(kind, list, q) {
    const from = `搜尋「${q}」`;
    const [name, items_] = kind === '活動' ? ['air-travel-trail', list.map((x) => x.id)] : ['air-trail', list.map((x) => [x.id, x.title])];
    try { sessionStorage.setItem(name, JSON.stringify({ from, items: items_ })); } catch (e) { /* 存不了：沒有上一件／下一件 */ }
  }

  const leaf = (photo) => {
    const box = h('span', { class: 'sf-leaf' });
    if (photo && /^https:\/\//i.test(photo.thumb)) {
      const img = h('img', { alt: '', decoding: 'async', referrerpolicy: 'no-referrer', style: `object-position:${photo.pos}` });
      img.addEventListener('error', () => img.remove());
      img.src = photo.thumb;
      box.append(img);
    }
    return box;
  };
  function row(kind, x, words, list, q) {
    const head = flat(`${x.crumb}${x.title}`);
    // 名稱裡沒有的詞，看是說明還是其他詞裡有，把那一處帶出來；都沒有的是時間、條件（「晚餐」「2月」），不必交代
    const rest = words.filter((w) => !has(head, w));
    const inLine = rest.some((w) => has(flat(x.line), w));
    const tags = x.tags.filter((t) => rest.some((w) => !has(flat(x.line), w) && has(flat(t), w)));
    const a = h('a', { class: 'sf-o', role: 'option', href: x.href, tabindex: '-1', 'aria-selected': 'false' },
      kind === '活動' ? leaf(x.photo) : '',
      h('span', { class: 'sf-m' },
        h('span', { class: 'sf-t' }, h('span', { class: 'sf-c' }, mark(x.crumb, words), ' › '), h('b', null, mark(x.title, words))),
        x.line && (detail || inLine) ? h('span', { class: 'sf-l' }, mark(x.line, words)) : '',
        tags.length ? h('span', { class: 'sf-l' }, '提到：', mark(tags.join('、'), words)) : ''),
      h('span', { class: 'sf-d' }, x.right));
    a.addEventListener('click', (e) => {
      keepRecent(q);
      if (kind !== '店家') keepTrail(kind, list, q);
      if (!(e.metaKey || e.ctrlKey || e.shiftKey)) dlg.close(); // 另開分頁時留著面板
    });
    return a;
  }
  /** 清單裡的按鈕列：方向鍵也走得到 */
  function act(text, fn) {
    const b = h('button', { type: 'button', class: 'sf-more', role: 'option', tabindex: '-1', 'aria-selected': 'false' }, text);
    b.addEventListener('click', fn);
    return b;
  }
  function setTab(t) {
    tab = t;
    limit = PAGE;
    paint();
    if (!touch.matches) inp.focus(); // 手機不要又彈出鍵盤
  }

  function empty() {
    const chip = (t) => {
      const b = h('button', { type: 'button', class: 'sf-chip' }, t);
      b.addEventListener('click', () => { inp.value = t; typed(); if (!touch.matches) inp.focus(); });
      return b;
    };
    const rs = recent();
    return [
      rs.length ? h('div', { class: 'sf-e' }, h('p', null, '最近搜尋'), rs.map(chip)) : '',
      h('div', { class: 'sf-e' }, h('p', null, '試試'), EXAMPLES.filter((t) => !rs.includes(t)).map(chip)),
    ];
  }

  /** keep：資料到了重畫，選到哪、捲到哪都不動 */
  function paint(keep) {
    if (!dlg.open || composing) return;
    const q = inp.value.trim().replace(/\s+/g, ' ');
    const was = keep && items[cur] ? items[cur].dataset.k : '';
    const top = keep ? res.scrollTop : 0;
    const notes = KINDS.map(([k]) => fail[k]).filter(Boolean).map((t) => h('p', { class: 'sf-note', role: 'alert' }, t));
    items = [];
    if (!q || !A.trip) {
      tabs.hidden = true;
      said.textContent = '';
      res.replaceChildren(...(q ? [notes.length ? '' : h('p', { class: 'sf-note' }, '載入中…')] : empty()).filter(Boolean), ...(q ? notes : []));
      pick(-1);
      return;
    }
    const words = wordsOf(q), today = A.trip.taipeiDay(Date.now());
    const found = { 活動: searchEvents(q, words, today), 店家: searchStores(q, words), 新聞: searchNews(words, today) };
    const total = KINDS.reduce((n, [k]) => n + found[k].length, 0);
    const busy = fetching || KINDS.some(([k]) => wait[k]);
    if (tab !== '全部' && !found[tab].length && !busy) tab = '全部';

    tabs.hidden = !total;
    tabs.replaceChildren(...[['全部', total], ...KINDS.map(([k]) => [k, found[k].length])].map(([t, n]) => {
      const b = h('button', { type: 'button', class: 'sf-tab', 'aria-pressed': String(t === tab), 'aria-disabled': n ? null : 'true' }, t, h('span', null, String(n)));
      b.addEventListener('click', () => { if (n) setTab(t); });
      return b;
    }));

    const sections = KINDS.filter(([k]) => found[k].length && (tab === '全部' || tab === k)).map(([k, unit, few]) => {
      const list = found[k], n = tab === '全部' ? few : limit;
      const rows = list.slice(0, n).map((x) => { const a = row(k, x, words, list, q); a.dataset.k = x.id; return a; });
      if (tab === '全部' && list.length > n) rows.push(act(`看全部 ${list.length} ${unit}${k}`, () => setTab(k)));
      else if (list.length > n) rows.push(act(`再看 ${Math.min(PAGE, list.length - n)} ${unit}`, () => { const i = cur; limit += PAGE; paint(true); pick(Math.max(i, n)); }));
      if (tab === '店家') {
        rows.push(h('a', { class: 'sf-more', role: 'option', tabindex: '-1', 'aria-selected': 'false', href: at(`travel/places.html#${encodeURIComponent(q)}`) }, '在「現在去哪」看營業時間與地圖 ›'));
        rows.at(-1).addEventListener('click', () => { keepRecent(q); dlg.close(); });
      }
      items.push(...rows);
      return h('section', { class: 'sf-g', role: 'group', 'aria-labelledby': `sf-h-${k}` }, h('h2', { class: 'sf-h', id: `sf-h-${k}` }, k), rows);
    });
    res.replaceChildren(...sections,
      ...(busy ? [h('p', { class: 'sf-note' }, total ? '還在找較早的新聞…' : '還在找…')] : total ? [] : [h('p', { class: 'sf-none' }, `找不到「${q}」。少打一個詞，或改用地名、國名再試。`)]),
      ...notes);
    said.textContent = busy ? '' : total ? KINDS.map(([k, unit]) => `${k} ${found[k].length} ${unit}`).join('，') : `找不到「${q}」`;
    items.forEach((a, i) => { a.id = `sf-o${i}`; });
    const same = was ? items.findIndex((a) => a.dataset.k === was) : -1;
    pick(same >= 0 ? same : touch.matches ? -1 : 0, true); // 手機沒有方向鍵，不先選第一筆
    res.scrollTop = top;
  }
  function pick(i, still) {
    if (items[cur]) items[cur].setAttribute('aria-selected', 'false');
    cur = items[i] ? i : -1;
    if (cur < 0) { inp.removeAttribute('aria-activedescendant'); return; }
    items[cur].setAttribute('aria-selected', 'true');
    inp.setAttribute('aria-activedescendant', items[cur].id);
    if (!still) items[cur].scrollIntoView({ block: 'nearest' });
  }

  // ── 4. 打字、鍵盤 ──
  // 注音、拼音選字中不重畫，Enter 是選字；Safari 先發 compositionend 再發該 Enter 的 keydown（keyCode 229）
  let composing = false;
  function typed() {
    limit = PAGE;
    paint();
    loadOlder();
  }
  inp.addEventListener('compositionstart', () => { composing = true; });
  inp.addEventListener('compositionend', () => { composing = false; typed(); });
  inp.addEventListener('input', (e) => { if (!composing && !e.isComposing) typed(); });
  inp.addEventListener('keydown', (e) => {
    if (composing || e.isComposing || e.keyCode === 229) return;
    if ((e.key === 'ArrowDown' || e.key === 'ArrowUp') && items.length) {
      e.preventDefault();
      pick(e.key === 'ArrowDown' ? (cur + 1) % items.length : (Math.max(cur, 0) - 1 + items.length) % items.length);
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (items[cur]) items[cur].click(); else inp.blur(); // 手機鍵盤的「搜尋」：收起鍵盤看結果
    }
  });
  const hotkey = (e) => e.key.toLowerCase() === 'k' && (e.metaKey || e.ctrlKey) && !e.shiftKey && !e.altKey;
  dlg.addEventListener('keydown', (e) => {
    e.stopPropagation(); // 背後頁面的 J／K／O、Esc 不要跟著動
    if (e.isComposing || e.keyCode === 229) return;
    // 瀏覽器預設先清掉搜尋字，要按兩次 Esc 才關
    if (e.key === 'Escape' || hotkey(e)) { e.preventDefault(); dlg.close(); }
  });
  document.addEventListener('keydown', (e) => {
    if (e.isComposing) return;
    const on = document.activeElement;
    const typing = on && (/^(input|textarea|select)$/i.test(on.tagName) || on.isContentEditable);
    if (hotkey(e) || (e.key === '/' && !typing && !e.metaKey && !e.ctrlKey && !e.altKey)) { e.preventDefault(); open(); }
  });
  more.addEventListener('click', () => {
    detail = !detail;
    more.setAttribute('aria-pressed', String(detail));
    paint(true);
    if (!touch.matches) inp.focus();
  });
  shut.addEventListener('click', () => dlg.close());
  // 點外面收起：closedby 還不支援的瀏覽器（Safari）自己判斷
  dlg.addEventListener('click', (e) => {
    if (e.target !== dlg) return;
    const r = dlg.getBoundingClientRect();
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) dlg.close();
  });

  // 手機滿版：內容讓開鍵盤，最後幾筆才不會被蓋住；底色照樣鋪滿，鍵盤上緣不露出後面的頁面
  const vv = window.visualViewport;
  function fit() {
    const on = vv && dlg.open && narrow.matches;
    dlg.style.paddingTop = on ? `${vv.offsetTop}px` : '';
    dlg.style.paddingBottom = on ? `${Math.max(0, dlg.offsetHeight - vv.offsetTop - vv.height)}px` : '';
  }
  if (vv) { vv.addEventListener('resize', fit); vv.addEventListener('scroll', fit); }
  dlg.addEventListener('close', () => {
    document.documentElement.classList.remove('sf-open');
    fit();
  });

  function open(q) {
    if (dlg.open) return;
    if (typeof q === 'string') inp.value = q;
    tab = '全部';
    limit = PAGE;
    document.documentElement.classList.add('sf-open');
    dlg.showModal();
    inp.focus();
    inp.select();
    fit();
    load();
    typed();
  }

  // ── 5. 入口 ──
  /** 工具列的「搜尋」（bar.js 放在右邊一組最前面） */
  function button() {
    const b = h('button', { type: 'button', class: 'ed-link ed-search', 'aria-keyshortcuts': 'Meta+K Control+K /' }, h('span', { class: 'dd-ico', html: ICON.search }), h('span', null, '搜尋'), h('kbd', { class: 'sf-kbd' }, HINT));
    b.addEventListener('click', () => open());
    return b;
  }
  // 手機：工具列收起來，搜尋鈕常駐在功能鈕左邊（首頁沒有功能鈕，用自己的搜尋框）
  if (A.bar) {
    const b = h('button', { type: 'button', class: 'sf-fab' }, h('span', { class: 'sf-i', html: ICON.search }), '搜尋');
    b.addEventListener('click', () => open());
    document.body.append(b);
  }
  A.search = { open, button, HINT, ICON: ICON.search };
})();
