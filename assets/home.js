/* 首頁：工具列（首頁｜版面）＋報頭＋catalog.json 每個類別一區（.hm-sec；寬版兩欄並排，窄版上下疊）。
   每區最上面是入口 .hm-door（整塊連進類別頁）：圖示（catalog 的 icon，bar.js 的 ICON）、類別名、說明、今天的量（focus 檔有 today 才寫）、
   按鈕樣的 cta（預設「進入<類別名>」）。入口下接搜尋列（類別有 search 才放；送出到 <search.target><搜尋字>，空白就進類別頁）、
   焦點清單（讀類別的 focus；列名取 focus_title，預設「本日焦點」）近 24 小時的前 3 筆，沒有就列最近一批：
   每列整列連 <item><id>（預設 <path>card.html#；旅遊是 travel/#，開頁即搜尋該索引值），標題＋灰字「時間・補充」
   （META：新聞＝這張卡的分類名，讀 <path>index.json；旅遊＝國家・型別，從索引值拆）。
   樣式在 home.css（.hm-*，三種外觀）。 */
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
  // [大字, 小字]：兩天內寫「17｜小時前」「5｜分鐘前」，再早寫「12/13」（旅遊的查證日是當地 0 點，照字面寫日期、不換時區）
  function when(iso) {
    const t = Date.parse(iso);
    if (Number.isNaN(t)) return ['', ''];
    const ago = Date.now() - t;
    const m = /^\d{4}-(\d{2})-(\d{2})T00:00:00/.exec(iso);
    if (!m && ago >= 0 && ago < 2 * DAY) {
      return ago < 3600e3 ? [String(Math.max(1, Math.round(ago / 60e3))), '分鐘前'] : [String(Math.floor(ago / 3600e3)), '小時前'];
    }
    if (m) return [`${+m[1]}/${+m[2]}`, ''];
    const d = new Date(t);
    return [`${d.getMonth() + 1}/${d.getDate()}`, ''];
  }
  const full = (iso) => {
    const d = new Date(iso);
    return Number.isNaN(+d) ? '' : `${d.getFullYear()}/${d.getMonth() + 1}/${d.getDate()} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
  };

  // 條目標題下的灰字：類別代號 → { load(類別) 先讀的資料, line(條目, 資料) }
  // 型別碼＝trip-materials 的封閉字彙（travel/library/<CC>/02_tags.md）；國名照旅遊頁的寫法（Intl 的 zh-Hant-TW 寫「南韓」，旅遊頁寫「韓國」）
  const TRIP_TYPE = { FD: '美食', SP: '景點', SH: '購物', EX: '體驗' };
  const TRIP_COUNTRY = { KR: '韓國' };
  let region = null;
  try { region = new Intl.DisplayNames(['zh-Hant-TW'], { type: 'region' }); } catch (e) { /* 舊瀏覽器只寫型別 */ }
  const META = {
    news: {
      load: (c) => A.getJSON(`${c.path}index.json`).then((d) => new Map((d.categories || []).map((x) => [x.id, x.title])), () => new Map()),
      line: (x, names) => Object.keys(x.categories || {}).map((k) => names.get(k)).filter(Boolean).join('、'),
    },
    travel: {
      load: () => Promise.resolve(null),
      line: (x) => {
        const [cc, , type] = String(x.id).split('-');
        const country = TRIP_COUNTRY[cc] || (region && /^[A-Z]{2}$/.test(cc || '') ? region.of(cc) : '');
        return [country, TRIP_TYPE[type]].filter(Boolean).join('・');
      },
    },
  };

  // 入口上的今天的量（focus 檔有 today 才寫）：「今天新增 60 張・補充 8 張」
  function today(f) {
    const t = f && f.today;
    if (!t || typeof t.new !== 'number') return null;
    const d = new Date();
    const same = t.date === `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
    const n = same ? t.new : 0;
    const s = same ? t.supplemented || 0 : 0;
    return h('span', { class: 'hm-stat' }, [
      '今天新增 ', h('b', null, [String(n)]), ' 張', s ? '・補充 ' : null, s ? h('b', null, [String(s)]) : null, s ? ' 張' : null,
    ]);
  }

  function finder(c) {
    const s = c.search;
    if (!s || !s.target) return null;
    const input = h('input', {
      class: 'hm-q', type: 'search', name: 'q', autocomplete: 'off', enterkeyhint: 'search',
      placeholder: s.placeholder || '', 'aria-label': s.label || `搜尋${c.title}`,
    });
    const form = h('form', { class: 'hm-find', role: 'search', action: c.path }, [
      input, h('button', { class: 'hm-find-go', type: 'submit' }, ['搜尋']),
    ]);
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const q = input.value.trim();
      location.href = q ? `${s.target}${encodeURIComponent(q)}` : c.path;
    });
    return form;
  }

  // 一個類別＝入口（整塊連進去：圖示、類別名、說明、今天的量、按鈕樣的「看本日焦點 ›」）＋搜尋列＋焦點清單（每列整列可點、右邊 ›）
  function section(c, f, extra, i) {
    const cards = (f && f.cards) || [];
    const name = c.focus_title || '本日焦點';
    const item = c.item || `${c.path}card.html#`;
    const meta = META[c.id];
    const fresh = cards.filter((x) => Date.now() - Date.parse(x.focus_at) <= DAY);
    const list = (fresh.length ? fresh : cards).slice(0, 3);
    const hid = `hm-${pad(i + 1)}`;
    const icon = c.icon && B.ICON[c.icon];
    return h('section', { class: 'hm-sec', 'data-cat': c.id, 'aria-labelledby': hid }, [
      h('a', { class: 'hm-door', href: c.path }, [
        icon ? h('span', { class: 'hm-ico', html: icon }) : null,
        h('h2', { class: 'hm-t', id: hid }, [c.title]),
        c.description ? h('p', { class: 'hm-note' }, [c.description]) : null,
        today(f),
        h('span', { class: 'hm-cta' }, [c.cta || `進入${c.title}`, h('span', { class: 'hm-arr', 'aria-hidden': 'true' }, ['›'])]),
      ]),
      finder(c),
      h('h3', { class: 'hm-fh' }, [name, h('span', { class: 'hm-fn' }, [fresh.length ? '近 24 小時' : '最近'])]),
      list.length
        ? h('ol', { class: 'hm-list', role: 'list' }, list.map((x) => {
          const [big, unit] = when(x.focus_at);
          const line = meta ? meta.line(x, extra) : '';
          return h('li', null, [h('a', { class: 'hm-it', href: `${item}${encodeURIComponent(x.id)}` }, [
            h('span', { class: 'hm-it-t' }, [x.title]),
            h('span', { class: 'hm-it-m' }, [
              h('time', { datetime: x.focus_at, title: full(x.focus_at) }, [`${big}${unit ? ` ${unit}` : ''}`]),
              line ? `・${line}` : null,
            ]),
          ])]);
        }))
        : h('p', { class: 'hm-none' }, ['還沒有內容。']),
    ]);
  }

  function paint(kids) {
    app.replaceChildren(
      toolbar(),
      h('header', { class: 'masthead' }, [h('h1', { class: 'mast-title' }, ['AI Reports'])]),
      h('main', { id: 'main', class: 'hm' }, [h('div', { class: 'hm-grid' }, kids)]),
      h('footer', { class: 'foot' }, [
        h('span', { class: 'foot-left' }, ['內容由 AI 從公開來源整理，可能有誤，請以原文為準']),
        h('span', { class: 'foot-right' }, ['AI Reports']),
      ]),
    );
  }

  paint([h('p', { class: 'loading', role: 'status' }, ['載入中…'])]);
  A.getJSON('catalog.json').then((cat) => Promise.all((cat.categories || []).map((c) => Promise.all([
    A.getJSON(c.focus).then((f) => f, () => null),
    META[c.id] ? META[c.id].load(c) : null,
  ]).then(([f, extra]) => [c, f, extra])))).then((cats) => {
    paint(cats.map(([c, f, extra], i) => section(c, f, extra, i)));
  }).catch((err) => {
    paint([h('p', { class: 'load-error', role: 'alert' }, [`目錄載入失敗（${err.message}），重新整理再試一次。`])]);
  });
})();
