/* 旅遊頁的推薦區「接下來值得專程去的事」（掛 AIR.picks，travel.js 叫用）：清單、照片、搜尋帶出；點一件開內容頁 event.html#<代號>（event.js）。
   資料讀 travel/events.json，跟店家資料各自載入；選場次、排序、每行的字由 search.js 的 AIR.trip 算，這裡只畫。
   日期一律台北日期。照片只連原站、不存檔，載不到就拿掉那張圖。樣式在 travel.css（.tv-pk*、.tv-c*、.tv-card）。
   檔頭的小零件（el、link、figure…）內容頁也用。 */
(() => {
  'use strict';
  const A = window.AIR;
  const T = A.trip;
  const FIRST = 6;      // 清單先列幾件（跨段一起算）
  const FIRST_HITS = 3; // 搜尋帶出的先列幾件
  const CROP = '照片直接連原站，畫面上有裁切'; // CC 授權要求註明有改動

  // ── 兩頁共用的小零件 ──
  const el = (tag, attrs, ...kids) => A.h(tag, attrs, kids.filter((k) => k !== ''));
  /** 資料裡的網址只有 http(s) 才做成連結，其餘只留文字 */
  function link(url, text, cls) {
    return /^https?:\/\//i.test(url) ? el('a', { class: cls, href: url, target: '_blank', rel: 'noopener noreferrer' }, text) : text;
  }
  const between = (sep, nodes) => nodes.flatMap((n, i) => (i ? [sep, n] : [n]));
  const pageOf = (id) => `event.html#${id}`;
  /** 日期行：「16 天後」「碰上春節連假」整段一起換行，不拆成「16 天／後」；太長的（規律全文）照常折 */
  const whenLine = (t) => el('p', { class: 'tv-cwhen' }, ...between('・', t.split('・').map((x, i) => (i && x.length <= 12 ? el('span', { class: 'tv-nb' }, x) : x))));

  /** lead：用大圖；eager：開頁就看得到的那張，不延後載 */
  function figure(photo, lead, eager) {
    const url = lead ? photo.big : photo.thumb;
    if (!/^https:\/\//i.test(url)) return '';
    const img = el('img', {
      class: 'tv-cimg', alt: photo.alt, decoding: 'async', referrerpolicy: 'no-referrer',
      style: `object-position:${photo.pos}`, fetchpriority: eager ? 'high' : null, loading: eager ? null : 'lazy',
    });
    const fig = el('figure', { class: 'tv-cfig' }, img,
      el('figcaption', { class: 'tv-ccap' }, '圖：', ...between('・', [link(photo.page, photo.by), link(photo.licurl, photo.lic), photo.when].filter(Boolean))));
    img.addEventListener('error', () => fig.remove());
    img.src = url; // 事件與屬性都掛好才開始載
    return fig;
  }

  // ── 清單的順序帶給內容頁（上一件／下一件；sessionStorage，只在這個分頁有效）：點進一件時記下，直接開網址的沒有 ──
  const TRAIL_KEY = 'air-travel-trail';
  function keepTrail(from, items) {
    try { sessionStorage.setItem(TRAIL_KEY, JSON.stringify({ from, items })); } catch (e) { /* 存不了：內容頁就沒有上一件／下一件 */ }
  }
  /** → { from, prev, next }（prev、next＝代號或 undefined）；這件不在清單裡回 null */
  function trail(id) {
    try {
      const { from, items } = JSON.parse(sessionStorage.getItem(TRAIL_KEY));
      const i = items.indexOf(id);
      return i < 0 || items.length < 2 ? null : { from, prev: items[i - 1], next: items[i + 1] };
    } catch (e) { return null; }
  }

  /** saved：從內容頁按上一頁回來時的 state()；onOpen：點進一件、離開這頁之前叫 */
  function create({ ico, box, saved, onOpen }) {
    let data = null, error = '';
    let q = '';
    let { mode = '熱門', type = '', all = false, allHits = '' } = saved || {}; // 排序、類型、看全部、哪個搜尋字按過看全部：只留在這次開頁
    let key = '';        // 卡片區畫的是什麼；沒變就不重建，否則每分鐘重畫會重載照片
    let frame = '';
    let order = [];      // 這份清單全部的代號（含還沒按「再看」的）
    const links = new Map(); // 代號 → 畫面上那件的標題連結

    // ── 留著不重建的部分：標題列、類型列；重畫只改 aria-pressed，焦點留在被按的那顆 ──
    const sorts = ['熱門', '時間'].map((m) => {
      const b = el('button', { class: 'tv-pkt', type: 'button', 'data-v': m }, m);
      b.addEventListener('click', () => { mode = m; draw(); });
      return b;
    });
    const bar = el('div', { class: 'tv-pkbar' }, el('h2', { class: 'tv-pkh', id: 'pk-h' }, '接下來值得專程去的事'),
      el('span', { class: 'tv-pksort', role: 'group', 'aria-label': '排序' }, ...sorts));
    const typeRow = el('div', { class: 'tv-pktypes', role: 'group', 'aria-label': '類型' });
    const area = el('div', { class: 'tv-pkarea' });
    const quietTitle = (t) => el('h2', { id: 'pk-h', class: 'visually-hidden' }, t);

    function setFrame(name) {
      if (frame === name) return;
      frame = name;
      if (name === 'list') box.replaceChildren(bar, typeRow, area);
      else box.replaceChildren(quietTitle(name === 'search' ? '相關的事' : '接下來值得專程去的事'), area);
    }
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
      for (const b of sorts) b.setAttribute('aria-pressed', String(b.dataset.v === mode));
    }

    // ── 一張卡：整張點了開內容頁（標題連結撐滿整張，圖說的連結疊在上面）──
    function card(e, p, today, { lead = false, eager = false }) {
      const lines = T.eventLines(e, p, today, data.breaks);
      const a = el('a', { class: 'tv-ctg', href: pageOf(e.id) }, el('span', { class: 'tv-cname' }, e.name), ico('chev', 'tv-ico tv-chev'));
      a.addEventListener('click', () => {
        keepTrail(q ? `搜尋「${q}」` : '「接下來值得專程去的事」', order);
        onOpen();
      });
      links.set(e.id, a);
      return el('li', { class: `tv-card${lead ? ' is-lead' : ''}` }, figure(e.photo, lead, eager),
        el('h3', { class: 'tv-ch' }, a),
        el('p', { class: 'tv-cmeta' }, `${e.country}・${e.types.join('、')}`),
        whenLine(lines.when),
        el('p', { class: 'tv-cline' }, e.line),
        lines.note ? el('p', { class: 'tv-cnote' }, lines.note) : '',
        lines.tip ? el('p', { class: 'tv-ctip' }, lines.tip) : '');
    }

    // ── 卡片區 ──
    /** rows：{ e, p, title, g }，g 換了就另起一段；先畫 limit 件，按鈕把其餘接在後面 */
    function paint({ today, notice = '', rows, limit, lead, moreWord, onMore, foot }) {
      links.clear();
      order = rows.map((r) => r.e.id);
      const flow = el('div', {});
      let ol = null, g = null;
      const put = (from, to) => rows.slice(from, to).forEach((r, i) => {
        if (!ol || r.g !== g) {
          g = r.g;
          const id = r.title ? `pk-g-${g}` : 'pk-h';
          if (r.title) flow.append(el('p', { class: 'tv-pkg', id }, r.title));
          ol = el('ol', { class: 'tv-cards', role: 'list', 'aria-labelledby': id });
          flow.append(ol);
        }
        const first = from + i === 0;
        ol.append(card(r.e, r.p, today, { lead: lead && first, eager: first }));
      });
      put(0, limit);
      let more = '';
      if (rows.length > limit) {
        more = el('button', { class: 'tv-moreall tv-pkmore', type: 'button' }, moreWord(rows.length - limit));
        more.addEventListener('click', () => {
          onMore();
          put(limit, rows.length);
          more.remove();
          links.get(rows[limit].e.id).focus();
        });
      }
      const last = [foot, rows.length ? CROP : ''].filter(Boolean).join('。');
      area.replaceChildren(notice ? el('p', { class: 'tv-pknone', role: 'status' }, notice) : '', flow, more, last ? el('p', { class: 'tv-pkfoot' }, last) : '');
    }

    function drawList(today) {
      box.hidden = !T.rankEvents(data, today, mode).length;
      if (box.hidden) { key = ''; return; }
      setFrame('list');
      drawTypes(today);
      const k = JSON.stringify(['list', today, mode, type]);
      if (k === key) return;
      key = k;
      const rows = T.rankEvents(data, today, mode, type).flatMap((g, i) => g.items.map((x) => ({ ...x, title: g.title, g: i })));
      paint({
        today, notice: rows.length ? '' : '這一類目前沒有', rows, lead: true, limit: all ? rows.length : FIRST,
        moreWord: (n) => `再看 ${n} 件`, onMore: () => { all = true; }, foot: T.updatedLine(data, today),
      });
    }

    function drawHits(today) {
      const hits = T.searchEvents(data, today, q, T.norm);
      box.hidden = !hits.length;
      if (box.hidden) { key = ''; return 0; }
      setFrame('search');
      // 用符合的代號當鍵，不用原始搜尋字：多打一個字而結果沒變就不動
      const k = JSON.stringify(['search', today, ...hits.map((x) => x.e.id)]);
      if (k !== key) {
        key = k;
        paint({
          today, rows: hits.map((x) => ({ ...x, title: '', g: 0 })), lead: false, limit: allHits === q ? hits.length : FIRST_HITS,
          moreWord: () => `看全部 ${hits.length} 件`, onMore: () => { allHits = q; }, foot: '',
        });
      }
      return hits.length;
    }

    function draw() {
      if (error) {
        if (frame !== 'error') { frame = 'error'; box.hidden = false; box.replaceChildren(quietTitle('接下來值得專程去的事'), el('p', { class: 'load-error', role: 'alert' }, error)); }
        return 0;
      }
      if (!data) return 0;
      const today = T.taipeiDay(Date.now());
      if (q) return drawHits(today);
      drawList(today);
      return 0;
    }

    /** 抓資料；失敗只記下來。載好、失敗都等 render 才動畫面：注音選字中改畫面，輸入法會重送同一段字 */
    async function load() {
      try {
        const d = await A.getJSON('events.json');
        if (!d || d.schema !== 1 || !Array.isArray(d.events) || !Array.isArray(d.breaks)) throw new Error('資料不完整');
        data = d;
      } catch (err) {
        error = `推薦載入失敗（${err.message}），搜尋照常可用。`;
      }
    }
    /** '' 畫清單；有字畫符合的。回符合的件數，清單模式或沒載好回 0 */
    function render(text) {
      q = text;
      return draw();
    }
    const state = () => ({ mode, type, all, allHits });
    return { load, render, state };
  }

  A.picks = { create, el, link, between, pageOf, whenLine, figure, trail, CROP };
})();
