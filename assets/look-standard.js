/* 瀏覽器頂列顏色 theme-color：三種外觀都跟頁面底色走（手機頂列與頁面接成一片），掛 window.AIR.look（各頁用 A.look 在不在判斷要不要列「一般」）。 */
(() => {
  'use strict';
  const A = window.AIR;
  if (!A) return;
  const root = document.documentElement;
  const probe = A.h('i', { hidden: true });

  // ── 瀏覽器頂列顏色 ──
  function themeColor() {
    let meta = document.querySelector('meta[name="theme-color"]');
    if (!meta) {
      meta = A.h('meta', { name: 'theme-color' });
      document.head.append(meta);
    }
    probe.style.color = 'var(--color-bg)'; // 代幣是 light-dark()，要讓瀏覽器算成實際顏色
    root.append(probe);
    meta.content = getComputedStyle(probe).color;
    probe.remove();
  }
  new MutationObserver(themeColor).observe(root, { attributes: true, attributeFilter: ['data-look', 'data-theme'] });
  const dark = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;
  if (dark && dark.addEventListener) dark.addEventListener('change', themeColor);
  themeColor();

  A.look = { themeColor };
})();
