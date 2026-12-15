/* news/?c=<分類> 的分派：讀 index.json，c 是其中的分類 → 分類頁 category.js（A.category.render）；不認得的 c（不轉址）
   →「找不到這個分類」＋回本日焦點。不帶 c 由 front.js 負責（其他參數一律顯示本日焦點）。
   這裡建工具列（新聞首頁｜分類｜事件串｜版面）與「版面」下拉，分類頁、找不到共用。
   依賴 A.bar（bar.js）、A.rows（rows.js）、A.category（category.js）；A.look（look-standard.js）選用，載入失敗就少「一般」外觀。 */
(() => {
  'use strict';
  const A = window.AIR;
  const h = A.h;
  const B = A.bar;
  const app = document.getElementById('app');
  const root = document.documentElement;
  const query = new URLSearchParams(location.search);
  const c = query.get('c') || '';
  if (!c) return; // 本日焦點由 front.js 負責
  let vwBox = null; // 版面按鈕＋面板：建一次，重畫工具列時放回最右邊
  let cmBox = null; // 「分類」下拉：index 到了建一次

  // 分類頁只用標題列：data-read 固定 scan（列表列借 .peek、.row-title 樣式），不存；外觀由 site.js 套（air-look）
  root.setAttribute('data-read', 'scan');

  // 工具列（bar.js）：新聞首頁（連本日焦點）　右邊一組：分類｜事件串｜版面
  const editions = () => B.toolbar([
    B.navLink('首頁', 'home', '../', null),
    B.navLink('新聞首頁', 'front', './', null),
    cmBox,
    B.threadLink(null),
    vwBox,
  ]);


  // 不認得的代號（不轉址）：小字「分類」、大標題、一段話、回本日焦點（.wip-* 樣式）；
  // 代號從網址來，一律當純文字、只取前 40 字
  function notFound() {
    const title = '找不到這個分類';
    app.replaceChildren(
      editions(),
      h('header', { class: 'masthead wip-head' }, [h('p', { class: 'wip-kicker' }, ['分類']), h('h1', { class: 'mast-title' }, [title])]),
      h('main', { id: 'main', class: 'wip' }, [
        h('p', { class: 'wip-text' }, [`網址裡的分類代號「${c.slice(0, 40)}」不在分類清單上；所有分類在工具列的「分類」裡。`]),
        h('p', { class: 'wip-back' }, [h('a', { href: './' }, ['回本日焦點'])]),
      ]),
    );
    document.title = `${title}｜AI Reports`;
  }

  async function main() {
    let index;
    try {
      index = await A.getJSON('index.json');
    } catch (err) {
      app.replaceChildren(editions(), h('main', { id: 'main' }, [
        h('p', { class: 'load-error', role: 'alert' }, [`新聞清單載入失敗（${err.message}），重新整理再試一次。`]),
      ]));
      return;
    }
    A.rows.setIndex(index);
    const known = B.categories(index).some((x) => x.id === c);
    cmBox = B.categoryMenu(index, known ? c : null);
    if (known) A.category.render({ app, index, c, toolbar: editions });
    else notFound();
  }

  vwBox = B.layoutPanel();
  main().catch((err) => { // 出錯也不能停在「載入中…」
    console.error('分類頁載入失敗', err);
    app.replaceChildren(h('p', { class: 'load-error', role: 'alert' }, ['這一頁顯示失敗，重新整理再試一次。']));
  });
})();
