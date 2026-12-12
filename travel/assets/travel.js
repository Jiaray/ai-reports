/* 旅遊頁「現在去哪」（travel/）：搜尋列打地名、想找的、條件，列出那一刻開著的素材。
   搜尋與營時判斷在 search.js（trip-materials 的 src/site/atlas/query.ts、status.ts 抹型別產生，掛 AIR.trip）；
   資料：頁面自帶 #trip-data（Artifact 單頁）就用它，否則讀同目錄 data.json。
   工具列（首頁｜旅遊｜版面）用 bar.js；樣式在 travel.css（.tv-*，藍圖、地圖、一般三種外觀）。
   網址 #<搜尋字>：開頁即搜尋（首頁旅遊區連 #<索引值>）；之後打字不改網址。 */
(() => {
  'use strict';
  const A = window.AIR;
  const B = A.bar;
  const T = A.trip;
  const { clock, distLabel, norm } = T;
  const app = document.getElementById('app');
  const inline = document.getElementById('trip-data');
  const $ = (id) => document.getElementById(id);

  function el(tag, attrs, ...kids) {
    const n = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs || {})) if (v !== null && v !== undefined && v !== false) n.setAttribute(k, v === true ? '' : String(v));
    for (const k of kids) if (k !== null && k !== undefined && k !== false && k !== '') n.append(k);
    return n;
  }
  const SVG = (d, w = 16) => `<svg viewBox="0 0 24 24" width="${w}" height="${w}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="${d}"/></svg>`;
  const ICO = {
    search: SVG('M10.5 17.5a7 7 0 1 1 0-14 7 7 0 0 1 0 14zM20 20l-4.5-4.5', 18),
    locate: SVG('M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 2v3M12 19v3M2 12h3M19 12h3'),
    close: SVG('M6 6l12 12M18 6 6 18'),
    ext: SVG('M7 17 17 7M9 7h8v8', 13),
    chev: SVG('m6 9 6 6 6-6'),
  };
  const ico = (k, cls) => { const s = el('span', { class: cls || 'tv-ico' }); s.innerHTML = ICO[k]; return s; };

  // ── 骨架：工具列＋報頭＋搜尋列（黏在工具列下方）＋結果；Artifact 單頁沒有「首頁」（連不回網站） ──
  const vwBox = B.layoutPanel();
  const toolbar = B.toolbar([
    inline ? null : B.navLink('首頁', 'home', '../', null),
    B.navLink('旅遊', 'travel', './', 'page'),
    vwBox,
  ]);
  const q = el('input', {
    id: 'q', type: 'search', enterkeyhint: 'search', autocomplete: 'off', spellcheck: 'false',
    placeholder: '地名＋想找的：河口湖 美食 開著', 'aria-label': '搜尋：地名、想找的、條件、關鍵字',
    role: 'combobox', 'aria-expanded': 'false', 'aria-controls': 'sugg', 'aria-autocomplete': 'list',
  });
  const locBtn = el('button', { class: 'tv-loc', id: 'locate', type: 'button', title: '用我現在的位置搜尋', 'aria-label': '用我現在的位置搜尋' }, ico('locate'), el('span', { class: 'tv-loc-t' }, '定位'));
  const clearBtn = el('button', { class: 'tv-clear', id: 'clear', type: 'button', 'aria-label': '清空', hidden: true }, ico('close'));
  app.replaceChildren(
    toolbar,
    el('header', { class: 'masthead tv-head' }, el('h1', { class: 'mast-title' }, '現在去哪')),
    el('main', { id: 'main', class: 'tv' },
      el('div', { class: 'tv-bar' },
        el('div', { class: 'tv-omni' },
          el('div', { class: 'tv-box' }, ico('search', 'tv-ico tv-ico-q'), q, clearBtn, locBtn),
          el('ul', { class: 'tv-sugg', id: 'sugg', role: 'listbox', hidden: true }))),
      el('p', { class: 'tv-msg', id: 'locMsg', role: 'status', hidden: true }),
      el('div', { class: 'tv-toks', id: 'toks' }),
      el('div', { class: 'tv-quick', id: 'quick', role: 'group', 'aria-label': '常用條件' }),
      el('p', { class: 'tv-now', id: 'clock' }),
      el('div', { class: 'tv-sum', id: 'sum', 'aria-live': 'polite' }),
      el('ol', { class: 'tv-list', id: 'res', role: 'list' }, el('li', { class: 'loading', role: 'status' }, '載入中…'))),
    el('footer', { class: 'foot' }, el('span', { class: 'foot-left', id: 'fData' }, ''), el('span', { class: 'foot-right' }, 'AI Reports')),
  );

  // ── 資料 ──
  const ready = inline ? Promise.resolve(JSON.parse(inline.textContent)) : A.getJSON('data.json');
  ready.then(start, (err) => {
    $('res').replaceChildren(el('li', { class: 'load-error', role: 'alert' }, `旅遊資料載入失敗（${err.message}），重新整理再試一次。`));
  });

  function start(DATA) {
  const S = T.createSearch(DATA);
  const { places, meta } = DATA;
  const TYPE_WORD = { origin: '起點', scope: '範圍', when: '時間', kind: '型別', tag: '標籤', cond: '條件', dist: '範圍', word: '關鍵字', id: '索引值', hint: '提示' };
  const PAGE = 30;
  const EXAMPLES = ['河口湖 美食 開著', '在淺草 甜點', '新宿 居酒屋', '富士 ★5', '嘉義市 景點', '台中 美食'];

  // 最近搜尋存 localStorage（存不了照常用）；開頁不還原上次搜尋，預設不選條件
  const KEY = 'air-travel-recent';
  let recent = [];
  try { const v = JSON.parse(localStorage.getItem(KEY) || '[]'); if (Array.isArray(v)) recent = v.filter((x) => typeof x === 'string').slice(0, 6); } catch (e) { /* 私密視窗／封鎖儲存 */ }
  const saveRecent = () => { try { localStorage.setItem(KEY, JSON.stringify(recent)); } catch (e) { /* 同上 */ } };
  function pushRecent(v) {
    const t = v.trim();
    if (!t) return;
    const i = recent.indexOf(t);
    if (i >= 0) recent.splice(i, 1);
    recent.unshift(t);
    recent.length = Math.min(recent.length, 6);
    saveRecent();
  }

  /** `[字](網址)` 轉連結（只收 http/https），其餘當文字 */
  function md(text) {
    const frag = document.createDocumentFragment();
    let last = 0;
    for (const m of text.matchAll(/\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)/g)) {
      frag.append(text.slice(last, m.index).replace(/`/g, ''));
      frag.append(el('a', { href: m[2], target: '_blank', rel: 'noopener noreferrer' }, m[1]));
      last = m.index + m[0].length;
    }
    frag.append(text.slice(last).replace(/`/g, ''));
    return frag;
  }
  function removeRaw(v, raw) {
    let i = v.indexOf(raw);
    if (i < 0) i = norm(v).indexOf(norm(raw));
    return i < 0 ? v : `${v.slice(0, i)} ${v.slice(i + raw.length)}`.replace(/\s+/g, ' ').trim();
  }
  function setQuery(v, { keepFocus = false } = {}) {
    q.value = v.replace(/\s+/g, ' ').trimStart();
    shown = PAGE;
    showSugg([]);
    render();
    if (keepFocus) q.focus();
  }

  /** 今天／明天照真正的日子；查別天時說當天／隔天 */
  let view = { day: 0, today: 0 };
  function relDay(d) {
    if (d === view.today) return '今天';
    if (d === view.today + 1) return '明天';
    if (d === view.day) return '當天';
    if (d === view.day + 1) return '隔天';
    return S.dayLabel(d);
  }
  /** 最多看 7 天；碰到看原文的日子就停，不猜 */
  function nextOpen(p, day, minute) {
    for (let d = day; d <= day + 7; d++) {
      const pat = S.patOn(p.open, d);
      if (!pat || pat[0] === 'u') return null;
      if (pat[0] !== 'o') continue;
      const s = pat[1].find(([f]) => d > day || f > minute);
      if (s) return { day: d, minute: s[0] };
    }
    return null;
  }
  const span = (n) => (n >= 60 ? `${Math.floor(n / 60)} 小時${n % 60 ? ` ${n % 60} 分` : ''}` : `${n} 分`);

  /** 營時只看「現在」：記號字＋一句（例：營業中 22:00 收，title 寫還有多久） */
  function status(j) {
    const p = j.p, live = j.live;
    let word, main = '', sub = '';
    if (live.state === 'open') {
      const lastAt = live.lastAt ?? live.closesAt;
      if (j.minute >= lastAt) { word = '停止入場'; main = `${clock(live.closesAt)} 收`; sub = `最後入場 ${clock(lastAt)} 已過`; }
      else {
        const left = live.closesAt - j.minute;
        word = left <= 60 ? '快收了' : '營業中';
        main = `${clock(live.closesAt)} 收`;
        sub = `還有 ${span(left)}${live.lastAt !== null ? `・最後入場 ${clock(live.lastAt)}` : ''}`;
      }
    } else if (live.state === 'closed') {
      if (live.opensAt !== null) { word = '還沒開'; main = `${clock(live.opensAt)} 開`; sub = `還要等 ${span(live.opensAt - j.minute)}`; }
      else {
        word = live.why === '今天已經收了' ? '已收' : '休息';
        const nx = nextOpen(p, j.day, j.minute);
        main = nx ? `下次 ${relDay(nx.day)} ${clock(nx.minute)}` : '';
        sub = live.why === '今天已經收了' ? '' : live.why;
      }
    } else { word = '看原文'; sub = live.why; }
    return { word, main, sub };
  }

  const opened = new Set();
  const hasCost = (p) => !!p.cost && p.cost !== '未查';
  const dwellText = (p) => (p.dwell ? `${p.dwell[0] === p.dwell[1] ? p.dwell[0] : `${p.dwell[0]}–${p.dwell[1]}`} 分` : '');
  /** 一筆＝一列（同新聞列表列）：上方小字（狀態記號　收開時間・型別・地區・星數）、名稱（點開在頁內展開）＋路線、一句話 */
  function row(j) {
    const p = j.p;
    const st = status(j);
    const qs = encodeURIComponent([p.local || p.name, /^見\s/.test(p.addr) ? '' : p.addr].filter(Boolean).join(' '));
    const search = `https://www.google.com/maps/search/?api=1&query=${qs}`;
    // 路線只帶目的地：Google 地圖從手機現在位置算；沒座標就開地圖搜尋
    const route = p.lat === null ? null : `https://www.google.com/maps/dir/?api=1&destination=${p.lat},${p.lng}`;
    const dwell = dwellText(p);
    const open = opened.has(p.id);
    const tg = el('button', { class: 'tv-tg', type: 'button', 'aria-expanded': String(open), 'aria-controls': `tv-d-${p.id}`, 'data-more': p.id },
      el('span', { class: 'tv-name' }, p.name), p.local && p.local !== p.name ? el('span', { class: 'tv-local' }, p.local) : '', ico('chev', 'tv-ico tv-chev'));
    return el('li', { class: 'tv-row', 'data-st': j.cls },
      el('p', { class: 'tv-meta' },
        el('span', { class: 'tv-mk', title: st.sub || null }, st.word),
        st.main ? el('span', { class: 'tv-when', title: st.sub || null }, st.main) : '',
        el('span', { class: 'tv-kind' }, S.kindName.get(p.kind) || p.kind),
        el('span', { class: 'tv-region' }, p.region),
        p.stars ? el('span', { class: 'tv-stars', 'aria-label': `推薦度 ${p.stars} 星` }, '★'.repeat(p.stars)) : ''),
      el('div', { class: 'tv-title' },
        el('h2', { class: 'tv-h' }, tg),
        el('a', { class: 'tv-go', href: route || search, target: '_blank', rel: 'noopener noreferrer' }, route ? '路線' : '地圖', ico('ext', 'tv-ico tv-ext'))),
      p.tldr ? el('p', { class: 'tv-line' }, p.tldr) : '',
      el('dl', { class: 'tv-detail', id: `tv-d-${p.id}`, hidden: !open },
        st.sub ? el('dt', {}, '現在') : '', st.sub ? el('dd', {}, `${st.word}${st.main ? `，${st.main}` : ''}；${st.sub}`) : '',
        el('dt', {}, '開放時間'), el('dd', {}, md(p.hours || '未查')),
        el('dt', {}, '地址'), el('dd', {}, md(p.addr || '未查'), p.approx ? '（約略位置）' : '', ' ',
          el('a', { href: search, target: '_blank', rel: 'noopener noreferrer' }, 'Google 地圖', ico('ext', 'tv-ico tv-ext'))),
        dwell ? el('dt', {}, '停留') : '', dwell ? el('dd', {}, dwell) : '',
        hasCost(p) ? el('dt', {}, '花費') : '', hasCost(p) ? el('dd', {}, md(p.cost)) : '',
        p.book ? el('dt', {}, '訂位') : '', p.book ? el('dd', {}, md(p.book)) : '',
        p.tags.length ? el('dt', {}, '標籤') : '', p.tags.length ? el('dd', {}, p.tags.join('・')) : '',
        el('dt', {}, '來源'), el('dd', {}, md(p.src || '－')),
        el('dt', {}, '查證'), el('dd', {}, `${p.checked}・${p.id}`)));
  }

  // 捷徑：點了加進搜尋列、再點拿掉；同組（型別、範圍）只留一個
  const isRange = (x) => x.type === 'dist';
  const QUICK = [
    ...['美食', '景點', '購物', '體驗'].map((k) => ({ label: k, tip: `只看${k}`, match: (x) => x.type === 'kind' && x.label === k, drop: (x) => x.type === 'kind', add: k })),
    { label: '開著', tip: '現在開著的', match: (x) => x.type === 'cond' && x.label === '開著', add: '開著' },
    { label: '★5', tip: '只看推薦度 ★5', match: (x) => x.type === 'cond' && x.label.startsWith('★★★★★'), drop: (x) => x.type === 'cond' && x.label.startsWith('★'), add: '★5' },
    { label: '1 km', match: (x) => x.type === 'dist' && x.label === '1 km 內', drop: isRange, add: '1km' },
    { label: '3 km', match: (x) => x.type === 'dist' && x.label === '3 km 內', drop: isRange, add: '3km' },
  ];
  const quickOn = (c, toks) => toks.some(c.match);
  function quickToggle(c, toks) {
    const wasOn = quickOn(c, toks);
    let v = q.value;
    for (const x of toks.filter(c.drop || c.match)) v = removeRaw(v, x.raw);
    if (!wasOn) v = `${v} ${c.add}`;
    setQuery(v);
  }

  function intro() {
    const chip = (t, cls) => {
      const b = el('button', { class: cls, type: 'button' }, t);
      b.addEventListener('click', () => setQuery(t));
      return b;
    };
    const rows = [];
    const shownRecent = recent.slice(0, 4);
    if (shownRecent.length) {
      const clear = el('button', { class: 'tv-link', type: 'button' }, '清除');
      clear.addEventListener('click', () => { recent = []; saveRecent(); render(); });
      rows.push(el('div', { class: 'tv-exrow' }, el('span', { class: 'tv-exlab' }, '最近'), el('div', { class: 'tv-exs' }, ...shownRecent.map((t) => chip(t, 'tv-ex')), clear)));
    }
    rows.push(el('div', { class: 'tv-exrow' }, el('span', { class: 'tv-exlab' }, '試試'),
      el('div', { class: 'tv-exs' }, ...EXAMPLES.filter((t) => !shownRecent.includes(t)).map((t) => chip(t, 'tv-ex')))));
    const gram = [['起點', '河口湖・在淺草・新宿附近・貼座標或地圖網址・「定位」鈕'], ['範圍', '東京・富士・台中・1km・3km'],
      ['找什麼', '美食・景點・購物・體驗・拉麵・#夜景'], ['條件', '開著・來得及・★5']];
    return el('li', { class: 'tv-intro' },
      el('p', { class: 'tv-lead' }, '地名、想找的、條件，空白隔開打在一起。'),
      ...rows,
      el('details', { class: 'tv-gram' }, el('summary', {}, '寫法'),
        el('dl', {}, ...gram.flatMap(([k, v]) => [el('dt', {}, k), el('dd', {}, v)]))));
  }

  let shown = PAGE;
  function render() {
    const v = q.value;
    clearBtn.hidden = !v;
    const { query, tokens } = S.parse(v);
    const now = Date.now();
    const r = v.trim() ? S.run(query, now) : null;   // 先 run：「8 點」可能改成晚上，標籤要跟著改
    if (r) view = { day: r.moment.day, today: S.localOf(now, r.moment.cc).day };

    $('toks').replaceChildren(...tokens.map((t) => {
      const x = el('button', { type: 'button', 'aria-label': `拿掉 ${t.label}` }, ico('close'));
      x.addEventListener('click', () => { if (t.type === 'origin') setLocMsg(''); setQuery(removeRaw(q.value, t.raw)); });
      return el('span', { class: 'tv-tok', 'data-t': t.type }, el('b', {}, TYPE_WORD[t.type]), t.label, x);
    }), r && !query.origin && !query.scope && !query.words.length && !query.ids.length && !query.tags.size
      ? el('span', { class: 'tv-tok', 'data-t': 'hint' }, '還沒有起點：加個地名，或打店名、關鍵字找全庫') : '');

    $('quick').replaceChildren(...QUICK.map((c) => {
      const b = el('button', { class: 'tv-q', type: 'button', title: c.tip || null, 'aria-pressed': String(quickOn(c, tokens)) }, c.label);
      b.addEventListener('click', () => quickToggle(c, tokens));
      return b;
    }));

    const cc = r ? r.moment.cc : Object.keys(meta.countries)[0];
    const at = r ? r.moment : { ...S.localOf(now, cc), isNow: true };
    $('clock').textContent = `${meta.countries[cc] || cc}時間 ${S.dayLabel(at.day)} ${clock(at.minute)}${at.isNow ? '（現在）' : ''}`;

    if (!r) {
      $('sum').replaceChildren();
      $('res').replaceChildren(intro());
      return;
    }
    if (r.moment.day < 1 || r.moment.day >= meta.days) {
      $('sum').replaceChildren();
      $('res').replaceChildren(el('li', { class: 'tv-empty' }, `這一天超出資料範圍（${S.isoOfDay(1)} 到 ${S.isoOfDay(meta.days - 1)}）。`));
      return;
    }

    const where = query.origin ? `${query.origin.label}${r.radius === Infinity ? '' : ` ${distLabel(r.radius)} 內`}` : query.scope ? '這一圈' : '全庫';
    const openPill = el('button', { class: 'tv-pill', 'data-st': 'open', type: 'button', 'aria-pressed': String(query.open) }, `營業中 ${r.counts.open}`);
    openPill.addEventListener('click', () => quickToggle(QUICK.find((c) => c.label === '開著'), tokens));
    $('sum').replaceChildren(
      el('span', { class: 'tv-where' }, `${where}・${r.all.length} 筆`),
      openPill,
      el('span', { class: 'tv-pill', 'data-st': 'soon' }, `還沒開 ${r.counts.soon}`),
      el('span', { class: 'tv-pill', 'data-st': 'shut' }, `休或已收 ${r.counts.shut}`),
      el('span', { class: 'tv-pill', 'data-st': 'unk' }, `看原文 ${r.counts.unk}`),
      r.shown.length !== r.all.length ? el('span', { class: 'tv-where' }, `篩完剩 ${r.shown.length}`) : '');

    const items = r.shown.slice(0, shown).map(row);
    if (r.shown.length > shown) {
      const more = el('button', { class: 'tv-moreall', type: 'button' }, `再看 ${Math.min(PAGE, r.shown.length - shown)} 筆（還有 ${r.shown.length - shown}）`);
      more.addEventListener('click', () => { shown += PAGE; render(); });
      items.push(el('li', { class: 'tv-pager' }, more));
    }
    if (r.nearest && r.nearest.length) {
      items.push(el('li', { class: 'tv-empty' }, `範圍內沒有，下面是全庫最近的 ${r.nearest.length} 筆（最近的在 ${distLabel(r.nearest[0].meters)} 外）`));
      items.push(...r.nearest.map(row));
    } else if (!r.shown.length) {
      items.push(el('li', { class: 'tv-empty' }, r.all.length ? '篩完沒有了：拿掉「開著」，或放大範圍。' : '找不到：換個字，或拿掉一兩個條件。'));
    }
    $('res').replaceChildren(...items);
  }

  let sugg = [], cursor = -1;
    function showSugg(list) {
    sugg = list; cursor = -1;
    $('sugg').replaceChildren(...list.map((s, i) => {
      const li = el('li', { role: 'option', id: `sg${i}`, 'aria-selected': 'false' },
        el('span', { class: 'tv-grp', 'data-t': s.type }, s.group), el('span', {}, s.text), el('span', { class: 'tv-s2' }, s.sub));
      li.addEventListener('mousedown', (e) => { e.preventDefault(); applySugg(s); });
      return li;
    }));
    $('sugg').hidden = !list.length;
    $('q').setAttribute('aria-expanded', String(!!list.length));
    $('q').removeAttribute('aria-activedescendant');
  }
  function applySugg(s) {
    const parts = $('q').value.split(/\s+/);
    parts.pop();
    parts.push(s.insert);
    setQuery(`${parts.join(' ')} `, { keepFocus: true });
  }
  const qi = q;
  /**
   * 選字中（composition）不碰搜尋列：Enter 是選字、方向鍵挑候選；此時移走焦點或改畫面，輸入法會重送同一段字。
   * Safari 先發 compositionend 再發該 Enter 的 keydown（keyCode 229），所以 229 一律不理。
   */
  let composing = false;
  const typed = () => { shown = PAGE; showSugg(S.suggest(qi.value)); setLocMsg(''); render(); };
  qi.addEventListener('compositionstart', () => { composing = true; showSugg([]); });
  qi.addEventListener('compositionend', () => { composing = false; typed(); });
  qi.addEventListener('input', (e) => { if (!composing && !e.isComposing) typed(); });
  qi.addEventListener('blur', () => { if (!composing) { showSugg([]); pushRecent(qi.value); } });
  qi.addEventListener('keydown', (e) => {
    if (composing || e.isComposing || e.keyCode === 229) return;
    if ((e.key === 'ArrowDown' || e.key === 'ArrowUp') && sugg.length) {
      e.preventDefault();
      cursor = (cursor + (e.key === 'ArrowDown' ? 1 : -1) + sugg.length) % sugg.length;
      [...$('sugg').children].forEach((li, i) => li.setAttribute('aria-selected', String(i === cursor)));
      $('sugg').children[cursor].scrollIntoView({ block: 'nearest' });
      qi.setAttribute('aria-activedescendant', `sg${cursor}`);
    } else if (e.key === 'Enter') {
      if (cursor >= 0 && sugg[cursor]) { e.preventDefault(); applySugg(sugg[cursor]); }
      else { showSugg([]); pushRecent(qi.value); qi.blur(); }
    } else if (e.key === 'Escape') showSugg([]);
  });
  $('clear').addEventListener('click', () => { setLocMsg(''); setQuery('', { keepFocus: true }); });

  // 定位：Claude Artifact 不給定位權限（直接拒、不跳詢問），頁面解不開。
  // 被拒過就改當「貼位置」：讀剪貼簿的座標或地圖網址；讀不到就聚焦搜尋列、說明去哪複製。
  function setLocMsg(kind, ...nodes) {
    const m = $('locMsg');
    m.className = `tv-msg ${kind}`;
    m.replaceChildren(...nodes);
    m.hidden = !kind;
  }
  const COPY_WAYS = [
    ['Google 地圖', 'https://www.google.com/maps', '長按地圖上的空白處（不要按在藍點或店名上），掉下紅色圖釘後，座標在上方搜尋框或下方卡片（往上滑），點一下就複製。'],
    ['iPhone 指南針 app', null, '最下方就是座標，長按 → 拷貝。'],
    ['Apple 地圖', 'https://maps.apple.com/', '點藍點 → 分享 → 拷貝。'],
    ['都不方便', null, '直接打附近的地區名，例如「淺草」「河口湖」。'],
  ];
  // 每次產生新節點：同一節點不能放兩處
  const copyHow = () => el('ul', { class: 'tv-howto' }, ...COPY_WAYS.map(([name, href, how]) => el('li', {},
    href ? el('a', { href, target: '_blank', rel: 'noopener noreferrer' }, `${name} ↗`) : el('b', {}, name), `：${how}`)));
    const GEO_KEY = 'air-travel-geo';
  let geoBlocked = false;
  try { geoBlocked = localStorage.getItem(GEO_KEY) === '1'; } catch (e) { /* 記不住就每次重試 */ }
  function setGeoBlocked(v) {
    geoBlocked = v;
    try { if (v) localStorage.setItem(GEO_KEY, '1'); else localStorage.removeItem(GEO_KEY); } catch (e) { /* 同上 */ }
    const label = v ? '把複製的座標或地圖網址貼進來當起點' : '用我現在的位置搜尋';
    locBtn.querySelector('.tv-loc-t').textContent = v ? '貼位置' : '定位';
    locBtn.title = label;
    locBtn.setAttribute('aria-label', label);
  }
  setGeoBlocked(geoBlocked);
  // 先問瀏覽器：featurePolicy（Chrome）說不准就切貼位置；permissions 為 granted＝換到能定位的地方開
  if (document.featurePolicy?.allowsFeature && !document.featurePolicy.allowsFeature('geolocation')) setGeoBlocked(true);
  navigator.permissions?.query({ name: 'geolocation' }).then((st) => { if (st.state === 'granted') setGeoBlocked(false); }).catch(() => {});

  /** 只換起點，其餘條件留著 */
  function useOrigin(lat, lng) {
    let v = qi.value;
    for (const t of S.parse(v).tokens) if (t.type === 'origin' || t.type === 'scope') v = removeRaw(v, t.raw);
    setQuery(`${lat.toFixed(5)}, ${lng.toFixed(5)} ${v}`);
  }
  function locate() {
    locBtn.setAttribute('aria-busy', 'true');
    setLocMsg('info', '定位中…');
    navigator.geolocation.getCurrentPosition((pos) => {
      locBtn.removeAttribute('aria-busy');
      const { latitude, longitude, accuracy } = pos.coords;
      useOrigin(latitude, longitude);
      setLocMsg(accuracy > 300 ? 'warn' : 'info', `已用目前位置當起點（誤差約 ${distLabel(accuracy)}${accuracy > 300 ? '，結果可能偏，到戶外或開 Wi-Fi 再按一次' : ''}）`);
    }, (err) => {
      locBtn.removeAttribute('aria-busy');
      if (err.code === 1) {
        setGeoBlocked(true);
        setLocMsg('warn', el('b', {}, '這裡拿不到定位（Claude 的頁面不開放）。'), ' 鈕已改成「貼位置」：先複製你的位置再按它。', copyHow());
      } else setLocMsg('warn', el('b', {}, err.code === 3 ? '定位逾時。' : '定位失敗。'), ' 再按一次，或複製位置貼進來。', copyHow());
    }, { enableHighAccuracy: true, timeout: 12000, maximumAge: 60000 });
  }
  function pasteHelp(why) {
    const retry = el('button', { class: 'tv-link', type: 'button' }, '再試一次定位');
    retry.addEventListener('click', () => { setGeoBlocked(false); locate(); });
    setLocMsg('warn', el('b', {}, why), copyHow(), '複製好之後長按搜尋列貼上，或再按「貼位置」。', retry);
  }
  locBtn.addEventListener('click', () => {
    if (!geoBlocked && navigator.geolocation) { locate(); return; }
    // readText 要在點擊當下呼叫（之前不能 await），否則瀏覽器不當使用者手勢
    const read = navigator.clipboard?.readText ? navigator.clipboard.readText() : Promise.reject(new Error('no clipboard'));
    read.then((text) => {
      const o = S.parse(text || '').query.origin;
      if (o && !o.place) { useOrigin(o.lat, o.lng); setLocMsg('info', `已用貼上的位置當起點：${o.label}`); }
      else pasteHelp('剪貼簿裡沒有座標或地圖網址。');
    }, () => {
      qi.focus();
      pasteHelp('這裡讀不到剪貼簿。');
    });
  });

  $('res').addEventListener('click', (e) => {
    const tg = e.target.closest('[data-more]');
    if (!tg) return;
    const id = tg.dataset.more;
    const open = !opened.has(id);
    if (open) opened.add(id); else opened.delete(id);
    tg.setAttribute('aria-expanded', String(open));
    const d = document.getElementById(`tv-d-${id}`);
    if (d) d.hidden = !open;
  });

  $('fData').textContent = `營時照素材逐日算（含假日），讀不懂的標「看原文」・${places.length} 筆・算到 ${S.isoOfDay(meta.days - 1)}`;
  const fromHash = () => { let v = ''; try { v = decodeURIComponent(location.hash.slice(1)); } catch (e) { /* 壞掉的跳脫當沒帶 */ } return v; };
  window.addEventListener('hashchange', () => setQuery(fromHash()));
  if (location.hash.length > 1) setQuery(fromHash()); else render();
  // 每分鐘重算「現在」；展開狀態靠 opened 保留
  setInterval(() => { if (document.activeElement !== q) render(); }, 60000);
  }
})();
