/* 旅遊頁（travel/）：接下來值得專程去的事，兩種看法：時間（預設，時間軸）、熱門（網址 #hot），都由 timeline.js 畫。
   店家在 places.html，從全站搜尋、活動頁「那一區的店」或這頁頁尾進去。
   工具列（首頁｜旅遊｜搜尋｜版面）用 bar.js；樣式在 travel.css（.tv-*）。
   點進一件再按上一頁：看法在網址裡，類型、捲到哪記在 history.state（瀏覽器沒把整頁留著時才用得到）。 */
(() => {
  'use strict';
  const A = window.AIR;
  const B = A.bar;
  const { el } = A.picks;
  const app = document.getElementById('app');

  const box = el('section', { class: 'tv-picks', 'aria-label': '接下來值得專程去的事' }, el('p', { class: 'loading', role: 'status' }, '載入中…'));
  app.replaceChildren(
    B.toolbar([B.navLink('首頁', 'home', '../', null), B.navLink('旅遊', 'travel', './', 'page'), B.layoutPanel()]),
    el('header', { class: 'masthead tv-head' }, el('h1', { class: 'mast-title' }, '什麼時候去哪')),
    el('main', { id: 'main', class: 'tv' }, box),
    el('footer', { class: 'foot' }, el('span', { class: 'foot-left' }, '找店家、看現在開不開：', el('a', { class: 'tv-footgo', href: 'places.html' }, '現在去哪 ›')), el('span', { class: 'foot-right' }, 'AI Reports')),
  );

  const nav = performance.getEntriesByType('navigation')[0];
  const back = nav && nav.type === 'back_forward' && history.state && history.state.travel;
  const viewOf = () => (location.hash === '#hot' ? '熱門' : '時間');
  const list = A.timeline.create({
    box, saved: back && back.list,
    onView: (v) => { history.pushState(null, '', v === '熱門' ? '#hot' : location.pathname + location.search); draw(); },
    onOpen: () => history.replaceState({ travel: { y: window.scrollY, list: list.state() } }, ''),
  });
  const draw = () => list.render(viewOf());

  window.addEventListener('popstate', draw);   // 上一頁、改網址的 # 都會來
  setInterval(draw, 60000);                    // 過了午夜換日；內容沒變就不重建
  list.load().then(draw).then(() => { if (back) window.scrollTo(0, back.y); });
})();
