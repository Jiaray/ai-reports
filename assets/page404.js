/* 404：工具列（首頁｜版面）放在報頭前；內容在 404.html，樣式在 page404.css。連結用 /ai-reports/ 開頭的絕對路徑（任何深度的錯網址都打得開）。 */
(() => {
  'use strict';
  const A = window.AIR;
  const B = A.bar;
  const app = document.getElementById('app');
  app.prepend(B.toolbar([B.navLink('首頁', 'home', '/ai-reports/', null), B.layoutPanel()]));
})();
