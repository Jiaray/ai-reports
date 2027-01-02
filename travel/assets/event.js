/* 值得專程去的事的內容頁（travel/event.html#<事件代號>）：從旅遊頁的推薦區點進來，或直接開網址；hashchange 換一件重畫。
   兩種狀態，同一個網址：
   有日期＝國家・類型 → 名稱 → 原名 → 日期、提醒 → 12 格月份條（這一屆）→ 照片 → 一句話 → 地點、規律、官方頁 → 為什麼值得去 → 要先訂的 →
   怎麼安排 → 這是什麼（有寫介紹的才有）→ 場次與依據 → 誰推薦過 → 相關新聞 → 看這一國的地圖、同一段時間還有、那一區的店家 → 上一件／下一件 → 代號。
   等下一屆＝日期換成往年時間、月份條標往年月份，照片前先說這一屆已經結束；這是什麼提到為什麼值得去前面，不列要先訂的，場次換成歷屆日期。
   已經收掉的（events.json 的 closed）只寫「已經結束」。
   讀 events.json（跟清單同一份）；選場次、每行的字由 search.js 的 AIR.trip 算，小零件用 picks.js 的（A.picks）。日期一律台北日期。樣式在 travel.css（.tv-ev*、.tv-d*）。 */
(() => {
  'use strict';
  const A = window.AIR;
  const B = A.bar;
  const T = A.trip;
  const { el, link, between, pageOf, whenLine, figure, trail, CROP } = A.picks;
  const app = document.getElementById('app');
  const shortDay = (d) => `${Number(d.slice(5, 7))}/${Number(d.slice(8, 10))}`;

  const vwBox = B.layoutPanel();
  const toolbar = B.toolbar([B.navLink('首頁', 'home', '../', null), B.navLink('旅遊', 'travel', './', null), vwBox]);

  // ── 各段 ──
  const sources = (srcs) => (srcs.length ? ['（', ...between('、', srcs.map((s) => link(s.url, s.label))), '）'] : []);
  const point = (tag, p) => el(tag, {}, p.text, el('span', { class: 'tv-src' }, ...sources(p.srcs)));
  const points = (xs) => el('ul', { class: 'tv-dl' }, ...xs.map((x) => point('li', x)));
  /** 一段：標題（右邊可附一句小字）＋內容 */
  const part = (title, side, ...kids) => el('section', { class: 'tv-evs' },
    el('h2', { class: 'tv-dh' }, title, side ? el('span', { class: 'tv-dside' }, side) : ''), ...kids);

  function facts(e, when) {
    const rows = [['地點', e.place], ['規律', when.includes(e.rhythm) ? '' : e.rhythm], ['官方', link(e.official, '看官方照片 →', 'tv-act')]].filter(([, v]) => v);
    return el('dl', { class: 'tv-evf' }, ...rows.flatMap(([k, v]) => [el('dt', {}, k), el('dd', {}, v)]));
  }
  function booking(e, today) {
    const books = T.bookViews(e, today);
    if (!books.length) return e.nobook ? part('要先訂的', '', point('p', e.nobook)) : '';
    return part('要先訂的', '全部台灣時間', el('ul', { class: 'tv-dl tv-rows', role: 'list' }, ...books.map((b) => el('li', { class: 'tv-bk' },
      el('span', { class: 'tv-bmust' }, b.must ? '必訂' : '選訂'),
      el('span', {}, el('b', {}, b.item), el('span', { class: 'tv-bstate' }, b.state), b.opens ? el('span', { class: 'tv-bstate' }, b.opens) : '',
        b.note ? el('span', { class: 'tv-dnote' }, b.note) : ''),
      b.link ? link(b.url, `${b.link} →`, 'tv-act') : ''))));
  }
  /** 場次、歷屆日期的一段；said：報頭已經寫過的那句說明，這裡不重複 */
  const dates = (title, rows, said) => part(title, '', el('ul', { class: 'tv-dl tv-rows', role: 'list' }, ...rows.map((s) => el('li', { class: 'tv-ss' },
    el('b', {}, s.name), el('span', { class: 'tv-swhen' }, s.when),
    el('span', { class: 'tv-src' }, s.basis, ...sources(s.srcs)), el('span', { class: 'tv-src' }, `${shortDay(s.checked)} 查`),
    s.note && s.note !== said ? el('span', { class: 'tv-dnote' }, s.note) : ''))));
  const named = (e) => part('誰推薦過', '', el('p', {}, ...between('・', e.named.map((n) => el('span', {}, `${n.kind} `, link(n.url, n.name),
    `（${n.year === '常設' ? '常設介紹' : n.kind === '觀光單位' ? `${n.year} 年活動頁` : n.year}）`)))));
  /** 介紹：結束後留著等下一屆時寫的，往後每年都放著 */
  const about = (e) => (e.intro.length ? part('這是什麼', '', ...e.intro.flatMap((x) => [el('h3', { class: 'tv-dh3' }, x.title), points(x.points)])) : '');
  const news = (e) => (e.news.length ? part('相關新聞', '', el('ul', { class: 'tv-dl tv-rows', role: 'list' }, ...e.news.map((n) => el('li', { class: 'tv-nw' },
    el('a', { href: `../news/card.html#${n.id}` }, n.title), el('span', { class: 'tv-nwd' }, shortDay(n.day)))))) : '');
  /** 12 格月份條：一年裡的哪幾個月 */
  function yearBar(e, today) {
    const on = T.yearMonths(e, today);
    return el('div', { class: 'tv-yr', role: 'img', 'aria-label': `在 ${on.join('、')} 月` }, ...Array.from({ length: 12 }, (_, i) => el('span', { class: on.includes(i + 1) ? 'is-on' : null }, String(i + 1))));
  }
  /** 接著看：這一國的地圖、同一段時間同一國的其他件、庫裡那個地區的店家（到店家頁搜尋） */
  function next(data, e, today) {
    const same = T.overlapEvents(data, e, today);
    return [
      el('div', { class: 'tv-same' }, el('a', { class: 'tv-jump', href: `./#map/${e.cc}` }, `看${e.country}的地圖`)),
      same.length ? el('div', { class: 'tv-same' }, el('span', {}, `同一段時間，${e.country}還有`), ...same.map((x) => el('a', { class: 'tv-jump', href: pageOf(x.e.id) }, x.e.name))) : '',
      e.areas.length ? el('div', { class: 'tv-same' }, ...e.areas.map((a) => {
        const name = a.split('/').at(-1);
        return el('a', { class: 'tv-jump', href: `places.html#${encodeURIComponent(`${name} ★4`)}` }, `${name} ★4 店家`);
      })) : '',
    ];
  }
  /** 上一件／下一件：照點進來的那份清單的順序 */
  function trailBox(data, id) {
    const t = trail(id);
    const one = (to, word, cls) => {
      const e = to && data.events.find((x) => x.id === to);
      return e ? el('a', { class: `tv-tra ${cls}`, href: pageOf(e.id) }, el('span', { class: 'tv-trk' }, word), e.name) : '';
    };
    return t ? el('nav', { class: 'tv-tr', 'aria-label': '上一件與下一件' }, el('p', { class: 'tv-trh' }, `照${t.from}的順序`),
      one(t.prev, '上一件', 'is-prev'), one(t.next, '下一件', 'is-next')) : '';
  }

  // ── 一頁 ──
  const head = (title, ...kids) => el('header', { class: 'masthead tv-evh' }, kids[0] || '', el('h1', { class: 'tv-evt', tabindex: '-1' }, title), ...kids.slice(1));
  const main = (...kids) => el('main', { id: 'main', class: 'tv tv-ev' }, ...kids);
  const foot = (left, id) => el('footer', { class: 'foot' }, el('span', { class: 'foot-left' }, left), id ? el('span', { class: 'foot-right' }, id) : '');

  function page(data, e, today) {
    const view = T.viewEvent(e, today);
    const meta = el('p', { class: 'tv-cmeta' }, e.types ? `${e.country}・${e.types.join('、')}` : e.country);
    if (e.paused) { // 停辦的只有名稱、原因、依據
      return [head(e.name, meta, whenLine(view.kind === 'ended' ? view.text : e.paused.why)),
        main(view.kind === 'paused' ? el('p', { class: 'tv-cnote' }, `${shortDay(e.paused.checked)} 查・`, link(e.paused.url, '依據')) : '', trailBox(data, e.id)), foot('', e.id)];
    }
    const waiting = view.kind === 'waiting';
    const lines = view.kind === 'live' ? T.eventLines(e, view.p, today, data.breaks) : { when: waiting ? view.guess : view.text, note: '', tip: '' };
    const why = part('為什麼值得去', '', points(e.why));
    const plan = (side) => part('怎麼安排', side, points(e.plan));
    const past = waiting ? T.pastViews(e, today) : [];
    return [
      head(e.name, meta, e.local === e.name ? '' : el('p', { class: 'tv-evl' }, e.local), whenLine(lines.when),
        lines.note ? el('p', { class: 'tv-cnote' }, lines.note) : '', lines.tip ? el('p', { class: 'tv-ctip' }, lines.tip) : '',
        view.kind === 'ended' ? '' : yearBar(e, today)),
      main(waiting ? el('p', { class: 'tv-evst' }, `${view.text}。`) : '', figure(e.photo), el('p', { class: 'tv-evline' }, e.line), facts(e, lines.when),
        ...(waiting ? [about(e), why, plan(`${past[0].name}那一屆的資料`), dates('歷屆日期', past, '')]
          : [why, booking(e, today), plan(''), about(e), dates('場次與依據', T.sessionViews(e, today), lines.note)]),
        named(e), news(e), ...next(data, e, today), trailBox(data, e.id)),
      foot(CROP, e.id),
    ];
  }
  const back = () => el('a', { href: './' }, '回旅遊頁');
  const missing = () => [head('找不到這件事'), main(el('p', { class: 'tv-evmiss' }, '網址裡的代號不對，或這件事已經拿掉了。', back()))];
  const closed = () => [head('已經結束'), main(el('p', { class: 'tv-evmiss' }, back()))];
  const failed = (err) => [head('內容載入失敗'), main(el('p', { class: 'load-error', role: 'alert' }, `原因：${err.message}。重新整理再試一次，或`, back(), '。'))];

  // ── 畫頁：換一件時捲回頂端、焦點移到標題（首次開頁不搶焦點）──
  let data = null, error = null, day = '';
  function draw(moved) {
    day = T.taipeiDay(Date.now());
    const id = location.hash.slice(1);
    const e = data && T.isEventId(id) ? data.events.find((x) => x.id === id) : null;
    app.replaceChildren(toolbar, ...(error ? failed(error) : e ? page(data, e, day) : data.closed.includes(id) ? closed() : missing()));
    document.title = `${app.querySelector('h1').textContent}｜AI Reports`;
    if (!moved) return;
    window.scrollTo(0, 0);
    app.querySelector('h1').focus({ preventScroll: true });
  }
  A.getJSON('events.json').then((d) => {
    if (!d || d.schema !== 2 || !Array.isArray(d.events) || !Array.isArray(d.closed) || !Array.isArray(d.breaks)) throw new Error('資料不完整');
    data = d;
  }).catch((err) => { error = err; }).then(() => {
    draw(false);
    window.addEventListener('hashchange', () => draw(true));
    // 開著過了一天再回來：「N 天後」要重算
    document.addEventListener('visibilitychange', () => { if (!document.hidden && day !== T.taipeiDay(Date.now())) draw(false); });
  });
})();
