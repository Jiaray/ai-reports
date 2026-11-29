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

  // ── 外觀：第一個為預設；沒有 A.look（look-standard.js 載入失敗）→ 不列「一般」，記住的 standard 退回藍圖。
  // 分類頁只用標題列：data-read 固定 scan（列表列借 .peek、.row-title 樣式），不存 ──
  const LOOKS = [['blueprint', '藍圖'], ['atlas', '地圖'], ...(A.look ? [['standard', '一般']] : [])];
  const KEY_LOOK = 'air-news-look';
  function storedLook() {
    let v = null;
    try { v = localStorage.getItem(KEY_LOOK); } catch (e) { /* 無痕或停用儲存：用預設 */ }
    return LOOKS.some((x) => x[0] === v) ? v : LOOKS[0][0];
  }
  let look = storedLook();
  root.setAttribute('data-read', 'scan');
  root.setAttribute('data-look', look);

  // 工具列（bar.js）：新聞首頁（連本日焦點）　右邊一組：分類｜事件串｜版面
  const editions = () => B.toolbar([
    B.navLink('新聞首頁', 'front', './', null),
    cmBox,
    B.threadLink(null),
    vwBox,
  ]);

  // 「版面」下拉：外觀＋配色。換外觀只換 <html data-look>（樣式全在 CSS），view transition 淡入淡出（不支援就直接換；減少動態由 report.css 取消）
  function layoutPanel() {
    const setLook = (v) => {
      look = v;
      try { localStorage.setItem(KEY_LOOK, v); } catch (e) { /* 無法儲存就只套用本頁 */ }
      const swap = () => root.setAttribute('data-look', v);
      if (!document.startViewTransition) return swap();
      document.startViewTransition(swap).ready.catch(() => {}); // 快速連切被跳過時不報錯
      return null;
    };
    const groups = [
      ['外觀', LOOKS, () => look, setLook],
      // 鈕字用 site.js themeLabel（「自動」註明目前深淺）
      ['配色', A.THEMES, A.getTheme, A.setTheme, A.themeLabel],
    ].map(([label, list, get, set, labelOf], gi) => {
      const buttons = list.map(([value, text]) => {
        const b = h('button', { type: 'button' }, [text]);
        b.addEventListener('click', () => {
          if (value !== get()) set(value);
          sync();
        });
        return [b, value];
      });
      const el = h('div', { class: 'vw-group', role: 'group', 'aria-labelledby': `vw-label-${gi}` }, [
        h('span', { class: 'vw-label', id: `vw-label-${gi}` }, [label]),
        h('div', { class: 'vw-seg' }, buttons.map((x) => x[0])),
      ]);
      return { el, buttons, get, labelOf };
    });
    function sync() {
      groups.forEach((g) => g.buttons.forEach(([b, value]) => {
        b.setAttribute('aria-pressed', String(value === g.get()));
        if (g.labelOf) b.textContent = g.labelOf(value);
      }));
    }
    // site.js 發 air-theme 時重新同步
    document.addEventListener('air-theme', sync);
    sync();
    // pick：打開時焦點移到目前選中的外觀
    vwBox = B.dropdown({
      cls: 'vw', id: 'vw-panel', title: '版面設定', closeLabel: '關閉版面設定',
      toggleKids: [h('span', { class: 'dd-ico', html: B.ICON.sliders }), h('span', null, ['版面'])],
      body: groups.map((g) => g.el),
      pick: (panel) => panel.querySelector('[aria-pressed=true]'),
    });
  }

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

  layoutPanel();
  main().catch((err) => { // 出錯也不能停在「載入中…」
    console.error('分類頁載入失敗', err);
    app.replaceChildren(h('p', { class: 'load-error', role: 'alert' }, ['這一頁顯示失敗，重新整理再試一次。']));
  });
})();
