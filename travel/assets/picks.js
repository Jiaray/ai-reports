/* 旅遊頁（timeline.js）與內容頁（event.js）共用的小零件，掛 AIR.picks：建元素、連結、日期行、照片與出處、清單順序。
   照片只連原站、不存檔，載不到就拿掉那張圖。樣式在 travel.css（.tv-c*）。 */
(() => {
  'use strict';
  const A = window.AIR;
  const CROP = '照片直接連原站，畫面上有裁切'; // CC 授權要求註明有改動

  const el = (tag, attrs, ...kids) => A.h(tag, attrs, kids.filter((k) => k !== ''));
  /** 資料裡的網址只有 http(s) 才做成連結，其餘只留文字 */
  function link(url, text, cls) {
    return /^https?:\/\//i.test(url) ? el('a', { class: cls, href: url, target: '_blank', rel: 'noopener noreferrer' }, text) : text;
  }
  const between = (sep, nodes) => nodes.flatMap((n, i) => (i ? [sep, n] : [n]));
  const pageOf = (id) => `event.html#${id}`;
  /** 日期行：「16 天後」「碰上春節連假」整段一起換行，不拆成「16 天／後」；太長的（規律全文）照常折 */
  const whenLine = (t) => el('p', { class: 'tv-cwhen' }, ...between('・', t.split('・').map((x, i) => (i && x.length <= 12 ? el('span', { class: 'tv-nb' }, x) : x))));

  // ── 照片 ──
  /** 圖片元素；載不到時叫 gone。網址不是 https 回 null */
  function image(photo, { big = false, eager = false, alt = '', cls = null, gone }) {
    const url = big ? photo.big : photo.thumb;
    if (!/^https:\/\//i.test(url)) return null;
    const img = el('img', {
      class: cls, alt, decoding: 'async', referrerpolicy: 'no-referrer',
      style: `object-position:${photo.pos}`, fetchpriority: eager ? 'high' : null, loading: eager ? null : 'lazy',
    });
    img.addEventListener('error', gone);
    img.src = url; // 事件與屬性都掛好才開始載
    return img;
  }
  /** 作者（連出處頁）・授權（連授權網址）・拍攝 */
  const credit = (photo) => between('・', [link(photo.page, photo.by), link(photo.licurl, photo.lic), photo.when].filter(Boolean));
  /** 內容頁最上面的大圖，出處寫在圖下 */
  function figure(photo) {
    const fig = el('figure', { class: 'tv-cfig' });
    const img = image(photo, { big: true, eager: true, alt: photo.alt, cls: 'tv-cimg', gone: () => fig.remove() });
    if (!img) return '';
    fig.append(img, el('figcaption', { class: 'tv-ccap' }, '圖：', ...credit(photo)));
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

  A.picks = { el, link, between, pageOf, whenLine, image, credit, figure, keepTrail, trail, CROP };
})();
