/* 首頁：catalog.json 每個類別一個藍圖分區，只放本日焦點一列（讀類別的 focus，新聞是 news/cards/focus.json）：
   進本日焦點的連結＋近 24 小時的前 3 張（連 <path>card.html#<id>），沒有就列最近一批。 */
(() => {
  'use strict';
  const A = window.AIR;
  const h = A.h;
  const box = document.getElementById('cats');
  const pad = (n) => String(n).padStart(2, '0');
  document.getElementById('mast-right').appendChild(A.themeSwitch());

  const DAY = 864e5;
  const focusRow = (c, cards) => {
    const fresh = cards.filter((x) => Date.now() - Date.parse(x.focus_at) <= DAY);
    const list = (fresh.length ? fresh : cards).slice(0, 3);
    return h('article', { class: 'row' }, [
      h('div', { class: 'row-left' }, [h('span', { class: 'row-no' }, ['★']), h('span', { class: 'row-time' }, [fresh.length ? '24 小時' : '最近'])]),
      h('div', { class: 'row-main' }, [
        h('div', { class: 'tags' }, [h('span', { class: 'tag tag-hot' }, ['本日焦點'])]),
        h('h3', { class: 'row-title' }, [h('a', { href: c.path }, ['本日焦點'])]),
        ...(list.length
          ? list.map((x) => h('p', { class: 'row-sum' }, [h('a', { href: `${c.path}card.html#${x.id}` }, [x.title])]))
          : [h('p', { class: 'row-sum' }, ['還沒有新聞卡。'])]),
      ]),
    ]);
  };

  A.getJSON('catalog.json').then((cat) => Promise.all((cat.categories || []).map((c) => A.getJSON(c.focus)
    .then((f) => f.cards || [], () => []).then((focus) => [c, focus])))).then((cats) => {
    box.replaceChildren(...cats.map(([c, focus], i) => h('section', { class: 'sec', id: `sec-${pad(i + 1)}` }, [
      h('div', { class: 'sec-tab' }, [
        h('span', { class: 'sec-no' }, [`SEC. ${pad(i + 1)}`]),
        h('h2', { class: 'sec-name' }, [h('a', { href: c.path }, [c.title])]),
        h('span', { class: 'sec-count' }, ['最新']),
      ]),
      h('div', { class: 'sec-body' }, [
        c.description ? h('p', { class: 'sec-note' }, [c.description]) : null,
        focusRow(c, focus),
      ]),
    ])));
  }).catch((err) => {
    box.replaceChildren(h('p', { class: 'load-error', role: 'alert' }, [`目錄載入失敗（${err.message}），重新整理再試一次。`]));
  });
})();
