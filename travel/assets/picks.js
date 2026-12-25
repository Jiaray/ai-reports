/* 旅遊頁的推薦區「接下來值得專程去的事」（掛 AIR.picks，travel.js 叫用）：清單、照片、展開、搜尋帶出、用網址釘住一件。
   資料讀 travel/events.json，跟店家資料各自載入；選場次、排序、每行的字由 search.js 的 AIR.trip 算，這裡只畫。
   日期一律台北日期。照片只連原站、不存檔，載不到就拿掉那張圖。樣式在 travel.css（.tv-pk*、.tv-c*、.tv-card）。 */
(() => {
  'use strict';
  const A = window.AIR;
  const T = A.trip;
  const FIRST = 6;      // 清單先列幾件（跨段一起算）
  const FIRST_HITS = 3; // 搜尋帶出的先列幾件
  const CROP = '照片直接連原站，畫面上有裁切'; // CC 授權要求註明有改動
  const shortDay = (d) => `${Number(d.slice(5, 7))}/${Number(d.slice(8, 10))}`;

  function create({ el, ico, box, search, hasStores }) {
    let data = null, error = '';
    let q = '', mode = '熱門', type = '', all = false; // 排序、類型、看全部只留在這次開頁
    let pinned = '';     // 網址指定的那件；資料裡沒有這個代號就寫「找不到這件事」
    let reveal = null;   // 釘住後要捲過去：{ byUser }；資料還沒到就留到畫好
    let key = '';        // 卡片區畫的是什麼；沒變就不重建，否則每分鐘重畫會重載照片
    let frame = '';
    const opened = new Set();
    const cards = new Map(); // 代號 → 畫面上那張卡 { li, btn, e }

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

    // ── 小零件 ──
    /** 資料裡的網址只有 http(s) 才做成連結，其餘只留文字 */
    function link(url, text, cls) {
      return /^https?:\/\//i.test(url) ? el('a', { class: cls, href: url, target: '_blank', rel: 'noopener noreferrer' }, text) : text;
    }
    const between = (sep, nodes) => nodes.flatMap((n, i) => (i ? [sep, n] : [n]));
    const sources = (srcs) => (srcs.length ? ['（', ...between('、', srcs.map((s) => link(s.url, s.label))), '）'] : []);
    const point = (tag, p) => el(tag, {}, p.text, el('span', { class: 'tv-src' }, ...sources(p.srcs)));
    const head = (t, side) => el('h4', { class: 'tv-dh' }, t, side ? el('span', { class: 'tv-dside' }, side) : '');

    /** 日期行：「16 天後」「碰上春節連假」整段一起換行，不拆成「16 天／後」；太長的（規律全文）照常折 */
    const whenLine = (t) => el('p', { class: 'tv-cwhen' }, ...between('・', t.split('・').map((x, i) => (i && x.length <= 12 ? el('span', { class: 'tv-nb' }, x) : x))));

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

    // ── 一張卡 ──
    function card(e, p, today, { lead = false, eager = false, pin = false }) {
      const cls = `tv-card${lead ? ' is-lead' : ''}${pin ? ' is-pin' : ''}`;
      const view = p ? { kind: 'live', p } : T.viewEvent(e, today);
      if (e.paused) { // 停辦的只有名稱、原因、依據，沒有照片與展開
        const li = el('li', { class: cls }, el('h3', { class: 'tv-ch', tabindex: '-1' }, e.name),
          el('p', { class: 'tv-cwhen' }, view.kind === 'ended' ? view.text : e.paused.why),
          view.kind === 'paused' ? el('p', { class: 'tv-cnote' }, `${shortDay(e.paused.checked)} 查・`, link(e.paused.url, '依據')) : '');
        cards.set(e.id, { li, btn: null, e });
        return li;
      }
      const lines = view.kind === 'live' ? T.eventLines(e, view.p, today, data.breaks) : { when: view.text, note: '', tip: '' };
      const btn = el('button', { class: 'tv-ctg', type: 'button', 'aria-expanded': 'false', 'aria-controls': `pk-d-${e.id}` },
        el('span', { class: 'tv-cname' }, e.name), ico('chev', 'tv-ico tv-chev'));
      const li = el('li', { class: cls }, figure(e.photo, lead, eager),
        el('h3', { class: 'tv-ch' }, btn),
        el('p', { class: 'tv-cmeta' }, `${e.country}・${e.types.join('、')}`),
        whenLine(lines.when),
        el('p', { class: 'tv-cline' }, e.line),
        lines.note ? el('p', { class: 'tv-cnote' }, lines.note) : '',
        lines.tip ? el('p', { class: 'tv-ctip' }, lines.tip) : '');
      btn.addEventListener('click', () => {
        const on = !opened.has(e.id);
        setOpen(e.id, on);
        if (on) history.replaceState(null, '', `#${e.id}`);
        else if (location.hash === `#${e.id}`) history.replaceState(null, '', location.pathname + location.search);
      });
      cards.set(e.id, { li, btn, e });
      if (opened.has(e.id)) setOpen(e.id, true);
      return li;
    }

    /** 只插入或移除展開那一塊，卡片與照片不動 */
    function setOpen(id, on) {
      if (on) opened.add(id); else opened.delete(id);
      const c = cards.get(id);
      if (!c || !c.btn) return;
      c.btn.setAttribute('aria-expanded', String(on));
      c.li.classList.toggle('is-open', on);
      const now = c.li.querySelector('.tv-more');
      if (on && !now) { c.li.append(detail(c.e)); fillNear(c); }
      if (!on && now) now.remove();
    }

    function detail(e) {
      const today = T.taipeiDay(Date.now());
      const books = T.bookViews(e, today);
      const same = T.overlapEvents(data, e, today);
      const named = e.named.map((n) => el('span', {}, `${n.kind} `, link(n.url, n.name),
        `（${n.year === '常設' ? '常設介紹' : n.kind === '觀光單位' ? `${n.year} 年活動頁` : n.year}）`));
      return el('div', { class: 'tv-more', id: `pk-d-${e.id}` },
        el('p', { class: 'tv-dtop' }, el('span', {}, e.local === e.name ? '' : e.local), link(e.official, '看官方照片 →', 'tv-act')),
        head('為什麼值得去'), el('ul', { class: 'tv-dl' }, ...e.why.map((x) => point('li', x))),
        books.length ? head('要先訂的', '全部台灣時間') : e.nobook ? head('要先訂的') : '',
        books.length ? el('ul', { class: 'tv-dl tv-rows', role: 'list' }, ...books.map((b) => el('li', { class: 'tv-bk' },
          el('span', { class: 'tv-bmust' }, b.must ? '必訂' : '選訂'),
          el('span', {}, el('b', {}, b.item), el('span', { class: 'tv-bstate' }, b.state), b.opens ? el('span', { class: 'tv-bstate' }, b.opens) : '',
            b.note ? el('span', { class: 'tv-dnote' }, b.note) : ''),
          b.link ? link(b.url, `${b.link} →`, 'tv-act') : ''))) : e.nobook ? point('p', e.nobook) : '',
        head('怎麼安排'), el('ul', { class: 'tv-dl' }, ...e.plan.map((x) => point('li', x))),
        head('場次與依據'), el('ul', { class: 'tv-dl tv-rows', role: 'list' }, ...T.sessionViews(e, today).map((s) => el('li', { class: 'tv-ss' },
          el('b', {}, s.name), el('span', { class: 'tv-swhen' }, s.when),
          el('span', { class: 'tv-src' }, s.basis, ...sources(s.srcs)), el('span', { class: 'tv-src' }, `${shortDay(s.checked)} 查`),
          s.note ? el('span', { class: 'tv-dnote' }, s.note) : ''))),
        head('誰推薦過'), el('p', {}, ...between('・', named)),
        same.length ? el('div', { class: 'tv-same' }, el('span', {}, `同一段時間，${e.country}還有`), ...same.map((x) => {
          const b = el('button', { class: 'tv-jump', type: 'button' }, x.e.name);
          b.addEventListener('click', () => { if (q) search(''); open(x.e.id, true); }); // 釘住的那張只在清單模式畫
          return b;
        })) : '',
        el('div', { class: 'tv-near' }));
    }
    /** 庫裡那個地區的店家鈕：店家資料載好才有得搜 */
    function fillNear({ li, e }) {
      const near = li.querySelector('.tv-near');
      if (!near || near.children.length || !hasStores()) return;
      near.append(...e.areas.map((a) => {
        const name = a.split('/').at(-1);
        const b = el('button', { class: 'tv-jump', type: 'button' }, `${name} ★4 店家`);
        b.addEventListener('click', () => search(`${name} ★4`));
        return b;
      }));
    }

    // ── 卡片區 ──
    /** rows：{ e, p, title, g }，g 換了就另起一段；先畫 limit 件，按鈕把其餘接在後面 */
    function paint({ today, top = [], rows, limit, lead, moreWord, onMore, foot }) {
      cards.clear();
      const flow = el('div', {});
      const pin = top.length && !top[0].notice ? top[0].e : null;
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
        ol.append(card(r.e, r.p, today, { lead: lead && first, eager: first && !pin }));
      });
      const above = top.map((x) => (x.notice ? el('p', { class: 'tv-pknone', role: 'status', tabindex: '-1' }, x.notice)
        : el('ol', { class: 'tv-cards tv-pinned', role: 'list', 'aria-labelledby': 'pk-h' }, card(x.e, null, today, { pin: true, eager: true }))));
      put(0, limit);
      let more = '';
      if (rows.length > limit) {
        more = el('button', { class: 'tv-moreall tv-pkmore', type: 'button' }, moreWord(rows.length - limit));
        more.addEventListener('click', () => {
          onMore();
          put(limit, rows.length);
          more.remove();
          cards.get(rows[limit].e.id).btn.focus();
        });
      }
      const photos = rows.length > 0 || (pin && !pin.paused);
      const last = [foot, photos ? CROP : ''].filter(Boolean).join('。');
      area.replaceChildren(...above, flow, more, last ? el('p', { class: 'tv-pkfoot' }, last) : '');
    }

    function drawList(today) {
      const full = T.rankEvents(data, today, mode);
      const pin = pinned ? data.events.find((e) => e.id === pinned) : null;
      const alone = !full.some((g) => g.items.some((x) => x.e.id !== pinned)); // 除了釘住的，一件都沒有
      box.hidden = alone && !pinned;
      if (box.hidden) { key = ''; return; }
      setFrame(alone ? 'alone' : 'list');
      drawTypes(today);
      const k = JSON.stringify(['list', today, mode, type, pinned]);
      if (k !== key) {
        key = k;
        const groups = type ? T.rankEvents(data, today, mode, type) : full;
        const rows = alone ? [] : groups.flatMap((g, i) => g.items.filter((x) => x.e.id !== pinned).map((x) => ({ ...x, title: g.title, g: i })));
        const top = pin ? [{ e: pin }] : pinned ? [{ notice: '找不到這件事' }] : [];
        if (!alone && !groups.length) top.push({ notice: '這一類目前沒有' });
        paint({
          today, top, rows, lead: true, limit: all ? rows.length : FIRST,
          moreWord: (n) => `再看 ${n} 件`, onMore: () => { all = true; }, foot: alone ? '' : T.updatedLine(data, today),
        });
      }
      if (reveal) showPinned();
    }
    /** 把釘住的卡（或「找不到這件事」）捲到搜尋列下方；使用者自己點的才移焦點 */
    function showPinned() {
      const { byUser } = reveal;
      reveal = null;
      setOpen(pinned, true);
      const c = cards.get(pinned);
      const target = c ? c.li : area.querySelector('.tv-pknone');
      if (byUser) (c ? c.btn || c.li.querySelector('.tv-ch') : target).focus({ preventScroll: true });
      target.scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' });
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
          today, rows: hits.map((x) => ({ ...x, title: '', g: 0 })), lead: false, limit: FIRST_HITS,
          moreWord: () => `看全部 ${hits.length} 件`, onMore: () => {}, foot: '',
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
      let hits = 0;
      if (q) hits = drawHits(today); else drawList(today);
      for (const c of cards.values()) fillNear(c);
      return hits;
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
    /** 把那件釘在最上面並展開、捲過去；'' 取消釘住，連「找不到這件事」一起清 */
    function open(id, byUser = false) {
      if (!id && !pinned) return;
      pinned = id;
      reveal = id ? { byUser } : null;
      if (id) {
        opened.add(id);
        if (location.hash !== `#${id}`) history.replaceState(null, '', `#${id}`);
      }
      draw();
    }
    return { load, render, open };
  }

  A.picks = { create };
})();
