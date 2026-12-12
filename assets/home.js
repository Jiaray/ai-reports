/* 首頁：工具列（首頁｜版面）＋報頭＋catalog.json 每個類別一區。每區：類別名連進去＋說明，下接該類別的焦點清單
   （讀類別的 focus；列名取 focus_title，預設「本日焦點」）近 24 小時的前 3 筆，沒有就列最近一批；
   條目連 <item><id>（預設 <path>card.html#；旅遊是 travel/#，開頁即搜尋該索引值）。樣式在 home.css（.hm-*，三種外觀）。 */
(() => {
  'use strict';
  const A = window.AIR;
  const h = A.h;
  const B = A.bar;
  const app = document.getElementById('app');
  const vwBox = B.layoutPanel();
  const toolbar = () => B.toolbar([B.navLink('首頁', 'home', './', 'page'), vwBox]);

  const DAY = 864e5;
  const pad = (n) => String(n).padStart(2, '0');
  // 兩天內寫「N 小時前」，再早寫 M/D（旅遊的查證日是當地 0 點，只寫日期）
  function when(iso) {
    const t = Date.parse(iso);
    if (Number.isNaN(t)) return '';
    const ago = Date.now() - t;
    if (ago >= 0 && ago < 2 * DAY) return ago < 3600e3 ? `${Math.max(1, Math.round(ago / 60e3))} 分鐘前` : `${Math.floor(ago / 3600e3)} 小時前`;
    // 當地 0 點的日期（旅遊查證日）照字面寫，不換時區
    const m = /^\d{4}-(\d{2})-(\d{2})T00:00:00/.exec(iso);
    if (m) return `${+m[1]}/${+m[2]}`;
    const d = new Date(t);
    return `${d.getMonth() + 1}/${d.getDate()}`;
  }

  function section(c, cards, i) {
    const name = c.focus_title || '本日焦點';
    const item = c.item || `${c.path}card.html#`;
    const fresh = cards.filter((x) => Date.now() - Date.parse(x.focus_at) <= DAY);
    const list = (fresh.length ? fresh : cards).slice(0, 3);
    const hid = `hm-${pad(i + 1)}`;
    return h('section', { class: 'hm-sec', 'aria-labelledby': hid }, [
      h('h2', { class: 'hm-h', id: hid }, [h('a', { class: 'hm-a', href: c.path }, [
        h('span', { class: 'hm-t' }, [c.title]), h('span', { class: 'hm-go' }, ['進去看']),
      ])]),
      c.description ? h('p', { class: 'hm-note' }, [c.description]) : null,
      h('h3', { class: 'hm-fh' }, [name, h('span', { class: 'hm-fn' }, [fresh.length ? '近 24 小時' : '最近'])]),
      list.length
        ? h('ol', { class: 'hm-list', role: 'list' }, list.map((x) => h('li', { class: 'hm-it' }, [
          h('a', { class: 'hm-it-t', href: `${item}${encodeURIComponent(x.id)}` }, [x.title]),
          h('span', { class: 'hm-it-m' }, [when(x.focus_at)]),
        ])))
        : h('p', { class: 'hm-none' }, ['還沒有內容。']),
    ]);
  }

  function paint(kids) {
    app.replaceChildren(
      toolbar(),
      h('header', { class: 'masthead' }, [h('h1', { class: 'mast-title' }, ['AI Reports'])]),
      h('main', { id: 'main', class: 'hm' }, kids),
      h('footer', { class: 'foot' }, [
        h('span', { class: 'foot-left' }, ['內容由 AI 從公開來源整理，可能有誤，請以原文為準']),
        h('span', { class: 'foot-right' }, ['AI Reports']),
      ]),
    );
  }

  paint([h('p', { class: 'loading', role: 'status' }, ['載入中…'])]);
  A.getJSON('catalog.json').then((cat) => Promise.all((cat.categories || []).map((c) => A.getJSON(c.focus)
    .then((f) => f.cards || [], () => []).then((focus) => [c, focus])))).then((cats) => {
    paint(cats.map(([c, focus], i) => section(c, focus, i)));
  }).catch((err) => {
    paint([h('p', { class: 'load-error', role: 'alert' }, [`目錄載入失敗（${err.message}），重新整理再試一次。`])]);
  });
})();
