/* 旅遊頁的清單「接下來值得專程去的事」（掛 AIR.picks，travel.js 叫用）：照片、時間與熱門兩種看法、類型；點一件開活動頁 event.html#<代號>（event.js）。
   資料讀 travel/events.json；選場次、排序、每行的字由 search.js 的 AIR.trip 算，這裡只畫。
   日期一律台北日期。照片只連原站、不存檔，載不到就拿掉那張圖。樣式在 travel.css（.tv-pk*、.tv-c*、.tv-card）。
   檔頭的小零件（el、link、figure…）活動頁也用。 */
(() => {
  'use strict';
  const A = window.AIR;
  const T = A.trip;
  const FIRST = 6; // 先列幾件（跨段一起算）
  const VIEWS = ['時間', '熱門'];
  const CHEV = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="m6 9 6 6 6-6"/></svg>';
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

  /** saved：從活動頁按上一頁回來時的 state()；onView：按了哪種看法；onOpen：點進一件、離開這頁之前叫 */
  function create({ box, saved, onView, onOpen }) {
    let data = null, error = '';
    let view = VIEWS[0];
    let { type = '', all = false } = saved || {}; // 類型、看全部：只留在這次開頁
    let key = '';        // 卡片區畫的是什麼；沒變就不重建，否則每分鐘重畫會重載照片
    let order = [];      // 這份清單全部的代號（含還沒按「再看」的）
    const links = new Map(); // 代號 → 畫面上那件的標題連結

    // ── 留著不重建的部分：切換列；重畫只改 aria-pressed，焦點留在被按的那顆 ──
    const views = VIEWS.map((v) => {
      const b = el('button', { class: 'tv-pkt', type: 'button', 'data-v': v }, v);
      b.addEventListener('click', () => { if (v !== view) onView(v); });
      return b;
    });
    const typeRow = el('div', { class: 'tv-pktypes', role: 'group', 'aria-label': '類型' });
    const bar = el('div', { class: 'tv-pkbar' }, typeRow, el('div', { class: 'tv-pksort', role: 'group', 'aria-label': '看法' }, ...views));
    const area = el('div', { class: 'tv-pkarea' });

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

    // ── 一張卡：整張點了開內容頁（標題連結撐滿整張，圖說的連結疊在上面）──
    function card(e, p, today, { lead = false, eager = false }) {
      const lines = T.eventLines(e, p, today, data.breaks);
      const a = el('a', { class: 'tv-ctg', href: pageOf(e.id) }, el('span', { class: 'tv-cname' }, e.name), el('span', { class: 'tv-ico tv-chev', html: CHEV }));
      a.addEventListener('click', () => {
        keepTrail('「什麼時候去哪」', order);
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
    /** rows：{ e, p, title, g }，g 換了就另起一段；先畫 FIRST 件，按鈕把其餘接在後面 */
    function paint(today, rows) {
      links.clear();
      order = rows.map((r) => r.e.id);
      const flow = el('div', {});
      let ol = null, g = null;
      const put = (from, to) => rows.slice(from, to).forEach((r, i) => {
        if (!ol || r.g !== g) {
          g = r.g;
          const id = `pk-g-${g}`;
          if (r.title) flow.append(el('h2', { class: 'tv-pkg', id }, r.title));
          ol = el('ol', { class: 'tv-cards', role: 'list', 'aria-labelledby': r.title ? id : null, 'aria-label': r.title ? null : view });
          flow.append(ol);
        }
        const first = from + i === 0;
        ol.append(card(r.e, r.p, today, { lead: first, eager: first }));
      });
      const limit = all ? rows.length : FIRST;
      put(0, limit);
      let more = '';
      if (rows.length > limit) {
        more = el('button', { class: 'tv-moreall tv-pkmore', type: 'button' }, `再看 ${rows.length - limit} 件`);
        more.addEventListener('click', () => {
          all = true;
          put(limit, rows.length);
          more.remove();
          links.get(rows[limit].e.id).focus();
        });
      }
      const last = [T.updatedLine(data, today), rows.length ? CROP : ''].filter(Boolean).join('。');
      area.replaceChildren(rows.length ? '' : el('p', { class: 'tv-pknone', role: 'status' }, '這一類目前沒有'), flow, more, last ? el('p', { class: 'tv-pkfoot' }, last) : '');
    }

    function render(v) {
      view = v;
      if (error) { box.replaceChildren(el('p', { class: 'load-error', role: 'alert' }, error)); return; }
      if (!data) return;
      const today = T.taipeiDay(Date.now());
      const groups = T.rankEvents(data, today, view, type);
      if (!groups.length && !type) { box.replaceChildren(el('p', { class: 'tv-pknone' }, '接下來還沒有收到值得專程去的事。')); key = ''; return; }
      if (bar.parentNode !== box) box.replaceChildren(bar, area);
      drawTypes(today);
      const k = JSON.stringify([today, view, type]);
      if (k === key) return;
      key = k;
      paint(today, groups.flatMap((g, i) => g.items.map((x) => ({ ...x, title: g.title, g: i }))));
    }
    const draw = () => render(view);

    /** 抓資料；失敗記下來，等 render 才畫 */
    async function load() {
      try {
        const d = await A.getJSON('events.json');
        if (!d || d.schema !== 1 || !Array.isArray(d.events) || !Array.isArray(d.breaks)) throw new Error('資料不完整');
        data = d;
      } catch (err) {
        error = `活動載入失敗（${err.message}），重新整理再試一次。`;
      }
    }
    const state = () => ({ type, all });
    return { load, render, state };
  }

  A.picks = { create, el, link, between, pageOf, whenLine, figure, trail, CROP };
})();
