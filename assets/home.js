/* 首頁：兩扇門（catalog.json 每個類別一扇，畫在 index.html 的 main.hm-doors）。每扇＝大字（類別名）＋一句會變的話（鉤子），整扇連進類別頁。
   不放工具列、不跟三種外觀（使用者 2026-12-18 定案）；深淺色照 air-theme（site.js）。樣式在 home.css（.hm-*）。
   鉤子回 { sub: 小字那行（字串，或字串與節點的陣列）, main: 大字那行 } 或 null（只留大字）：
   - news：本日焦點時間窗（focus.json 的 window_hours）裡最重要的一則，排法同 rows.js byImportance（事件分量 → 熱度名次 → 事件時間）；
     時間窗內沒有卡就取整份（最近一批）。「今天 N 張」讀 focus.json 的 today（日期不是台北今天算 0）。
   - travel：讀 <path>events.json，寫下一件值得專程去的事與還有幾天（選場次用 travel/assets/search.js 的 AIR.trip，同旅遊頁）；
     日期還沒公布的不算。沒有下一件就寫正在進行的，再沒有或資料讀不到，退回 focus 檔第一筆（最近查證）。
   - 其他類別：focus 檔第一筆（「最近：」）。
   離開超過 5 分鐘再回前景，重抓 focus 與資料。
   兩扇門中縫上的搜尋框（.hm-find）按了打開全站搜尋（search.js），不換頁。 */
(() => {
  'use strict';
  const A = window.AIR;
  const h = A.h;
  const app = document.getElementById('app');
  const main = document.getElementById('main');
  const HOUR = 36e5;
  const STALE = 5 * 60e3;

  // 台北今天 YYYY-MM-DD（en-CA 的日期格式就是這樣）
  const taipeiDay = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Taipei' }).format(new Date());
  // 同 rows.js：高、中、低 → 0、1、2，沒標 3；heat_rank 沒有排後；時間新到舊
  const LEVEL = new Map([['高', 0], ['中', 1], ['低', 2]]);
  const level = (v) => (LEVEL.has(v) ? LEVEL.get(v) : 3);
  const heatRank = (c) => (typeof c.heat_rank === 'number' && Number.isFinite(c.heat_rank) ? c.heat_rank : 2);
  const ms = (iso) => { const t = Date.parse(iso); return Number.isNaN(t) ? -Infinity : t; };
  const byImportance = (a, b) => level(a.weight) - level(b.weight) || heatRank(a) - heatRank(b) || ms(b.event_at) - ms(a.event_at);

  const first = (f) => (f && Array.isArray(f.cards) && f.cards[0]) || null;
  const fallback = (c, f) => (first(f) ? { sub: '最近：', main: first(f).title } : null);

  function news(c, f) {
    const cards = (f && f.cards) || [];
    if (!cards.length) return null;
    const win = (f.window_hours || 24) * HOUR;
    const fresh = cards.filter((x) => Date.now() - ms(x.focus_at) <= win);
    const top = [...(fresh.length ? fresh : cards)].sort(byImportance)[0];
    const t = f.today;
    const n = t && t.date === taipeiDay() && typeof t.new === 'number' ? t.new : 0;
    const sub = !fresh.length ? '最近一批，最受關注的是' : n ? `今天 ${n} 張，最受關注的是` : '近 24 小時最受關注的是';
    return { sub, main: top.title };
  }

  async function travel(c, f) {
    const recent = first(f);
    const last = recent ? { sub: '最近查證的是', main: recent.title } : null;
    let data = null;
    try { data = A.trip ? await A.getJSON(`${c.path}events.json`) : null; } catch (e) { /* 讀不到就退回最近查證 */ }
    if (!data) return last;
    const today = taipeiDay();
    const all = A.trip.rankEvents(data, today, '時間').flatMap((g) => g.items);
    const next = all.filter(({ p }) => !p.on && p.s.state !== '推估').sort((a, b) => (a.p.from < b.p.from ? -1 : 1))[0];
    if (next) {
      const days = Math.round((Date.parse(next.p.from) - Date.parse(today)) / (24 * HOUR));
      const sure = { 預測: '預測 ', 待官方: '暫定 ' }[next.p.s.state] || '';
      return { sub: `下一件，${sure}${days === 1 ? '明天' : `${days} 天後`}`, main: next.e.name };
    }
    const on = all.find(({ p }) => p.on);
    return on ? { sub: `正在進行，到 ${Number(on.p.to.slice(5, 7))}/${Number(on.p.to.slice(8))}`, main: on.e.name } : last;
  }

  const HOOKS = { news, travel };
  let doors = [];
  let loadedAt = 0;

  function fill(hook, r) {
    hook.replaceChildren(...(r ? [h('span', { class: 'hm-sub' }, [].concat(r.sub)), h('span', { class: 'hm-main' }, [r.main])] : []));
  }
  // 每扇門各抓各的：一扇的資料壞了不擋另一扇
  function hooks() {
    loadedAt = Date.now();
    return Promise.all(doors.map(async ({ c, hook }) => {
      let r = null;
      try {
        const f = c.focus ? await A.getJSON(c.focus).catch(() => null) : null;
        r = await (HOOKS[c.id] || fallback)(c, f);
      } catch (e) { r = null; }
      fill(hook, r);
    }));
  }

  if (A.search) {
    const find = h('button', { type: 'button', class: 'hm-find', 'aria-keyshortcuts': 'Meta+K Control+K /' }, [
      h('span', { class: 'hm-find-i', html: A.search.ICON }), h('span', { class: 'hm-find-t' }, ['搜尋新聞與旅遊']), h('kbd', { class: 'sf-kbd' }, [A.search.HINT]),
    ]);
    find.addEventListener('click', () => A.search.open());
    main.before(find); // 鍵盤先走到搜尋，再走到兩扇門
  }

  A.getJSON('catalog.json').then((cat) => {
    const cats = (cat.categories || []).filter((c) => c && c.title && c.path);
    doors = cats.map((c) => {
      const hook = h('p', { class: 'hm-hook' });
      return { c, hook, el: h('a', { class: 'hm-door', href: c.path, 'data-cat': c.id }, [h('h2', { class: 'hm-word' }, [c.title]), hook]) };
    });
    app.style.setProperty('--hm-n', String(Math.max(1, doors.length)));
    app.style.setProperty('--hm-foot', `var(--d${((doors.length - 1) % 4 + 4) % 4 + 1}-sub)`);
    main.replaceChildren(...doors.map((d) => d.el));
    return hooks();
  }).catch((err) => {
    main.replaceChildren(h('p', { class: 'hm-msg', role: 'alert' }, [
      `目錄載入失敗（${err.message}），重新整理再試一次，或直接看 `, h('a', { href: 'news/' }, ['新聞']), '、', h('a', { href: 'travel/' }, ['旅遊']), '。',
    ]));
  });

  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible' && doors.length && Date.now() - loadedAt > STALE) hooks();
  });
})();
