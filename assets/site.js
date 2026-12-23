/* 全站共用（window.AIR）：配色、外觀（藍圖、地圖、一般）、getJSON、h()；回到頂端自動裝上。
   「版面」下拉（外觀＋配色）是 bar.js 的 layoutPanel，每一頁的工具列最右邊都有。 */
(function () {
  'use strict';
  var KEY = 'air-theme';
  var THEMES = [['auto', '自動'], ['light', '淺色'], ['dark', '深色']];
  var root = document.documentElement;

  function readTheme() {
    try {
      var v = localStorage.getItem(KEY);
      return v === 'light' || v === 'dark' ? v : 'auto';
    } catch (e) {
      return 'auto';
    }
  }
  // <meta color-scheme> 跟 data-theme 一起改：樣式載入前底色才對
  function applyTheme(t) {
    if (t === 'auto') root.removeAttribute('data-theme');
    else root.setAttribute('data-theme', t);
    var meta = document.querySelector('meta[name="color-scheme"]');
    if (meta) meta.content = t === 'auto' ? 'light dark' : t;
  }
  // air-theme：版面面板（bar.js layoutPanel）據此更新
  function changed() {
    document.dispatchEvent(new CustomEvent('air-theme'));
  }
  function setTheme(t) {
    applyTheme(t);
    try {
      if (t === 'auto') localStorage.removeItem(KEY);
      else localStorage.setItem(KEY, t);
    } catch (e) { /* 無法儲存就只套用本頁 */ }
    changed();
  }
  applyTheme(readTheme());
  // 「自動（深色）」的標示隨系統深淺更新
  var systemDark = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;
  function themeLabel(t) {
    if (t === 'light') return '淺色';
    if (t === 'dark') return '深色';
    return '自動（' + (systemDark && systemDark.matches ? '深色' : '淺色') + '）';
  }
  if (systemDark && systemDark.addEventListener) systemDark.addEventListener('change', changed);

  // ── 外觀（全站共用，存 air-look）：第一個為預設；換外觀只換 <html data-look>，樣式全在 CSS。
  // 「一般」要 look-standard.js（A.look）在才列：載入失敗時記住的 standard 退回藍圖 ──
  var LOOK_KEY = 'air-look';
  function looks() {
    var list = [['blueprint', '藍圖'], ['atlas', '地圖']];
    if (window.AIR && window.AIR.look) list.push(['standard', '一般']);
    return list;
  }
  function readLook(list) {
    var v = null;
    try { v = localStorage.getItem(LOOK_KEY); } catch (e) { /* 無痕或停用儲存：用預設 */ }
    var all = list || [['blueprint'], ['atlas'], ['standard']];
    return all.some(function (x) { return x[0] === v; }) ? v : 'blueprint';
  }
  function applyLook(v) { root.setAttribute('data-look', v); }
  // view transition 淡入淡出（不支援就直接換；減少動態由 ui.css 取消）
  function setLook(v) {
    try { localStorage.setItem(LOOK_KEY, v); } catch (e) { /* 無法儲存就只套用本頁 */ }
    var swap = function () { applyLook(v); };
    if (document.startViewTransition) document.startViewTransition(swap).ready.catch(function () {}); // 快速連切被跳過時不報錯
    else swap();
    document.dispatchEvent(new CustomEvent('air-look'));
  }
  // ── 閱讀字級（全站共用，存 air-size）：寫 <html data-size>，CSS 的 --tx 倍率（site.css）；標準不寫 ──
  var SIZE_KEY = 'air-size';
  var SIZES = [['s', '小'], ['m', '標準'], ['l', '大'], ['xl', '特大']];
  function getSize() {
    try {
      var v = localStorage.getItem(SIZE_KEY);
      return v === 's' || v === 'l' || v === 'xl' ? v : 'm';
    } catch (e) {
      return 'm';
    }
  }
  function applySize(v) {
    if (v === 'm') root.removeAttribute('data-size');
    else root.setAttribute('data-size', v);
  }
  function setSize(v) {
    applySize(v);
    try {
      if (v === 'm') localStorage.removeItem(SIZE_KEY);
      else localStorage.setItem(SIZE_KEY, v);
    } catch (e) { /* 無法儲存就只套用本頁 */ }
    document.dispatchEvent(new CustomEvent('air-size'));
  }
  applySize(getSize());

  function getLook() { return readLook(looks()); }
  applyLook(readLook());
  // look-standard.js 在後面載入：全部腳本跑完再核一次（沒有 A.look 就退回藍圖）
  document.addEventListener('DOMContentLoaded', function () { applyLook(getLook()); });

  // 別分頁改配色、外觀 → 跟著換（e.key 為 null＝儲存區被清空）
  window.addEventListener('storage', function (e) {
    if (e.key === KEY || e.key === null) {
      applyTheme(readTheme());
      changed();
    }
    if (e.key === SIZE_KEY || e.key === null) {
      applySize(getSize());
      document.dispatchEvent(new CustomEvent('air-size'));
    }
    if (e.key === LOOK_KEY || e.key === null) {
      applyLook(getLook());
      document.dispatchEvent(new CustomEvent('air-look'));
    }
  });

  function getJSON(url) {
    return fetch(url, { cache: 'no-cache' }).then(function (r) {
      if (!r.ok) throw new Error('HTTP ' + r.status);
      return r.json();
    });
  }
  // h(tag, {class, html, 其他屬性}, [子節點或字串])：html 只收淨化過的 *_html 片段，其他資料放 kids 當純文字
  function h(tag, attrs, kids) {
    var el = document.createElement(tag);
    if (attrs) {
      Object.keys(attrs).forEach(function (k) {
        var v = attrs[k];
        if (v == null || v === false) return;
        if (k === 'class') el.className = v;
        else if (k === 'html') el.innerHTML = v;
        else el.setAttribute(k, v === true ? '' : String(v));
      });
    }
    (kids || []).forEach(function (c) {
      if (c == null || c === false) return;
      el.appendChild(typeof c === 'string' || typeof c === 'number' ? document.createTextNode(String(c)) : c);
    });
    return el;
  }

  // 回到頂端：頁首一屏高的隱形哨兵捲出畫面才顯示（.is-on）。
  // 不用 CSS scroll-state 容器查詢：Safari 不支援（iPhone 是主要讀者）
  var UP_ICON = '<svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="square" aria-hidden="true"><path d="M3 2.5h12M9 15.5V6M4.5 10.5 9 6l4.5 4.5"/></svg>';
  function backToTop() {
    if (!('IntersectionObserver' in window) || !document.body) return;
    var sentinel = h('div', { class: 'to-top-sentinel', 'aria-hidden': 'true' });
    var btn = h('button', { type: 'button', class: 'to-top', 'aria-label': '回到頂端', title: '回到頂端', html: UP_ICON });
    document.body.prepend(sentinel);
    document.body.appendChild(btn);
    new IntersectionObserver(function (entries) {
      btn.classList.toggle('is-on', !entries[entries.length - 1].isIntersecting);
    }).observe(sentinel);
    var reduce = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
    // 鍵盤：按鈕隨即隱藏，焦點交給頁首第一個可操作元素（略過連結），不掉回 <body>
    function focusStart() {
      var first = document.querySelector('.skip-link, a[href], button:not(.to-top)');
      if (first) first.focus({ preventScroll: true });
    }
    // 只限鍵盤：Chrome 滑鼠點擊也給按鈕焦點，此時移交會讓略過連結跳出來
    var viaKeyboard = false;
    btn.addEventListener('focus', function () {
      try { viaKeyboard = btn.matches(':focus-visible'); } catch (e) { viaKeyboard = false; }
    });
    btn.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: reduce && reduce.matches ? 'auto' : 'smooth' });
      if (viaKeyboard) focusStart();
    });
    // 焦點在按鈕上改按 Home／Page Up：按鈕隱藏、焦點被拿走 → 同樣交到頁首
    btn.addEventListener('focusout', function (e) {
      if (viaKeyboard && !e.relatedTarget && !btn.classList.contains('is-on')) focusStart();
      viaKeyboard = false;
    });
  }
  backToTop();

  window.AIR = {
    h: h, getJSON: getJSON,
    THEMES: THEMES, getTheme: readTheme, setTheme: setTheme, themeLabel: themeLabel,
    SIZES: SIZES, getSize: getSize, setSize: setSize,
    looks: looks, getLook: getLook, setLook: setLook,
  };
})();
