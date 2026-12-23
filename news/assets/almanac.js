/* 本日焦點的今天日期與農民曆，掛 AIR.almanac（front.js 選用；只有 news/index.html 載入，排在 front.js 前）。
   - 國曆日期、星期自己算，一定有；農曆月日、干支生肖年、節氣（交節氣那天才有）、農曆節日、宜忌、沖煞、行政日曆的農曆假日與清明由 lunar.js 算。
   - lunar.js＝6tail/lunar-javascript v1.7.8（MIT，原檔未改，授權在檔頭的 npm 套件裡）：約 430KB，其他頁用不到，
     第一次 load() 才另外載入（同 almanac.js 的 ?v=）；載不到只寫國曆日期一行，下次 load() 再試。
     它是 UMD：沒有模組系統時在 window 掛 Solar、Lunar 等十幾個名稱，只在這支用。
   - lunar.js 只輸出簡體：TW 表逐詞換成台灣農民曆用字（上梁→上樑、启钻→啟攢、龙头节→龍抬頭…），表上沒有的原樣顯示。
   - 版面（使用者 2026-12-23 定案：要完整月曆、可切月份，但重點是新聞、不能佔版面）：平常只有大標題右邊的日期，點了月曆才浮在新聞上面。
     月曆左邊一整個月的月曆（週一起算、固定 6 週；放假紅字、今天實心圓、底色＝那天收集到的素材量），
     月曆右邊是選到的那天（預設今天）的農曆、宜忌，與翻到的那個月有哪些假期。放假日照人事行政總處辦公日曆表的規則算（見 holidays、PUBLISHED）。
   - 操作：箭頭、手指左右滑、PageUp／PageDown 換月；點日期或方向鍵選日子；「今天」回到今天。不靠套件：換月用 Web Animations，選取框用 CSS transition。
   - render(iso, { open, reads })：iso＝台北日期 YYYY-MM-DD → <section class="fp-alm">（樣式在 front.css）；放在報頭 .fp-head 裡（open＝月曆打開，.is-open）；
     reads＝{日期: 讀取則數}（sources-status.json 的 read_by_day，沒有就不上底色）；翻到的月份、選的日子記在模組裡，重畫不會跳掉。
     sig(iso, reads)：同 data-sig 就不必重畫；dayOff(iso) 給核對用。 */
(() => {
  'use strict';
  const A = window.AIR;
  const h = A.h;
  const WEEK = '日一二三四五六';
  const self = document.currentScript;
  const SRC = (() => {
    try {
      const v = self && new URL(self.src).searchParams.get('v');
      return new URL(`lunar.js${v ? `?v=${encodeURIComponent(v)}` : ''}`, self ? self.src : location.href).href;
    } catch (e) {
      return 'assets/lunar.js';
    }
  })();

  const ready = () => Boolean(window.Solar && window.Lunar && typeof window.Solar.fromYmd === 'function');
  let loading = null;
  // → Promise<boolean>：lunar.js 能用了沒；失敗不 reject（農民曆是附加的，不擋頁面）
  function load() {
    if (ready()) return Promise.resolve(true);
    if (!loading) {
      loading = new Promise((resolve) => {
        const s = document.createElement('script');
        s.src = SRC;
        s.onload = () => resolve(ready());
        s.onerror = () => {
          loading = null;
          s.remove();
          resolve(false);
        };
        document.head.append(s);
      });
    }
    return loading;
  }

  // ── 台灣用字（簡體 → 台灣農民曆寫法）──
  const TW = {
    // 宜忌
    平治道涂: '平治道塗', 馀事勿取: '餘事勿取', 诸事不宜: '諸事不宜', 斋醮: '齋醮', 塑绘: '塑繪', 订盟: '訂盟', 纳采: '納采',
    动土: '動土', 造桥: '造橋', 安机械: '安機械', 栽种: '栽種', 纳畜: '納畜', 牧养: '牧養', 入殓: '入殮', 开市: '開市',
    坏垣: '壞垣', 开光: '開光', 入学: '入學', 开池: '開池', 安门: '安門', 理发: '理髮', 造庙: '造廟', 开仓: '開倉',
    出货财: '出貨財', 纳财: '納財', 畋猎: '畋獵', 补垣: '補垣', 断蚁: '斷蟻', 行丧: '行喪', 问名: '問名', 会亲友: '會親友',
    进人口: '進人口', 修坟: '修墳', 竖柱: '豎柱', 上梁: '上樑', 作梁: '作樑', 开柱眼: '開柱眼', 架马: '架馬', 谢土: '謝土',
    启钻: '啟攢', 教牛马: '教牛馬', 求医: '求醫', 扫舍: '掃舍', 挂匾: '掛匾', 开生坟: '開生墳', 合寿木: '合壽木', 盖屋: '蓋屋',
    习艺: '習藝', 经络: '經絡', 结网: '結網', 造仓: '造倉', 合帐: '合帳', 无: '無', 修饰垣墙: '修飾垣牆', 纳婿: '納婿',
    造车器: '造車器', 置产: '置產', 取渔: '取漁', 针灸: '針灸', 开渠: '開渠', 词讼: '詞訟', 开厕: '開廁', 筑堤: '築堤',
    归岫: '歸岫', 雇佣: '雇傭', 归宁: '歸寧', 修门: '修門',
    // 農曆節日
    腊八节: '臘八節', 春节: '春節', 元宵节: '元宵節', 龙头节: '龍抬頭', 端午节: '端午節', 七夕节: '七夕', 中秋节: '中秋節', 重阳节: '重陽節',
    // 節氣
    惊蛰: '驚蟄', 谷雨: '穀雨', 小满: '小滿', 芒种: '芒種', 处暑: '處暑',
    // 生肖、方位
    龙: '龍', 马: '馬', 鸡: '雞', 猪: '豬', 东: '東',
  };
  const tw = (s) => TW[s] || s;
  const MONTH = ['正', '二', '三', '四', '五', '六', '七', '八', '九', '十', '十一', '十二'];

  // → { iso, m, d, md, wd, lu: null | {...} }；lunar.js 還沒好或算錯 → lu＝null（只畫國曆）
  function day(iso) {
    const [y, m, d] = iso.split('-').map(Number);
    const out = { iso, m, d, md: `${m} 月 ${d} 日`, wd: `星期${WEEK[new Date(Date.UTC(y, m - 1, d)).getUTCDay()]}`, lu: null };
    if (!ready()) return out;
    try {
      const lu = window.Solar.fromYmd(y, m, d).getLunar();
      const mo = lu.getMonth(); // 閏月是負數
      out.lu = {
        date: `農曆${mo < 0 ? '閏' : ''}${MONTH[Math.abs(mo) - 1]}月${lu.getDayInChinese()}`,
        year: `${lu.getYearInGanZhi()}${tw(lu.getYearShengXiao())}年`,
        // 節氣（不是交節氣那天是空字串）排在農曆節日前，同一種外框
        fest: [lu.getJieQi(), ...lu.getFestivals()].filter(Boolean).map(tw),
        yi: lu.getDayYi().map(tw),
        ji: lu.getDayJi().map(tw),
        chong: `沖${tw(lu.getDayChongShengXiao())}（${lu.getDayChongGan()}${lu.getDayChong()}）煞${tw(lu.getDaySha())}`,
      };
    } catch (e) {
      console.error('農民曆計算失敗', e);
    }
    return out;
  }

  // ── 台灣行政日曆：人事行政總處「政府行政機關辦公日曆表」的放假日（2026 年起的規則）──
  // 依 2025 年修正的紀念日及節日實施條例：週六日放假；開國紀念日、和平紀念日、兒童節、民族掃墓節（清明）、勞動節、端午、
  // 教師節、中秋、國慶、光復節、行憲紀念日逢週六 → 前一個上班日補假、逢週日 → 次一個上班日補假；春節（除夕前一日到初三）
  // 逢週六日 → 都在春節後的上班日補假；兒童節與清明同一天 → 兒童節提前一天（逢週四延後一天）。
  // 照官方日曆表核對過：115（2026）年放假 120 天、116（2027）年 121 天，兩年都沒有補班。
  // 人事總處另外公告調整（彈性放假、補行上班、跨年補假以外的特例）時寫進 ADJUST：'YYYY-MM-DD': '名稱'＝放假、null＝上班
  const ADJUST = {};
  const offCache = new Map();
  // 年 → Map(YYYY-MM-DD → 名稱)：有名稱的放假日（含落在週六日的節日、補假）；隔年元旦逢週六的 12/31 補假也算進今年
  function holidays(Y) {
    if (offCache.has(Y)) return offCache.get(Y);
    const S = window.Solar;
    const LU = window.Lunar;
    const sol = (y, m, d) => S.fromYmd(y, m, d);
    const isoOf = (s) => s.toYmd();
    const named = new Map();
    const put = (s, name) => {
      const k = isoOf(s);
      named.set(k, named.has(k) ? `${named.get(k)}、${name}` : name);
    };
    const weekend = (s) => s.getWeek() === 0 || s.getWeek() === 6;
    const work = (s) => !weekend(s) && !named.has(isoOf(s));
    const nextWork = (from, step) => {
      let s = from.next(step);
      while (!work(s)) s = s.next(step);
      return s;
    };
    const qm = sol(Y, 4, 15).getLunar().getJieQiTable()['清明']; // 清明（4/4 或 4/5）
    const sameDay = qm.getMonth() === 4 && qm.getDay() === 4;
    const kids = sameDay ? (qm.getWeek() === 4 ? sol(Y, 4, 5) : sol(Y, 4, 3)) : sol(Y, 4, 4);
    const lunar = (m, d) => LU.fromYmd(Y, m, d).getSolar();
    const general = [
      [sol(Y, 1, 1), '開國紀念日'], [sol(Y, 2, 28), '和平紀念日'], [kids, '兒童節'], [qm, '民族掃墓節'], [sol(Y, 5, 1), '勞動節'],
      [lunar(5, 5), '端午節'], [sol(Y, 9, 28), '教師節'], [lunar(8, 15), '中秋節'], [sol(Y, 10, 10), '國慶日'],
      [sol(Y, 10, 25), '光復節'], [sol(Y, 12, 25), '行憲紀念日'],
    ];
    const ny = lunar(1, 1);
    const spring = [[ny.next(-2), '小年夜'], [ny.next(-1), '除夕'], [ny, '春節'], [ny.next(1), '春節'], [ny.next(2), '春節']];
    [...spring, ...general].forEach(([s, name]) => put(s, name));
    // 補假：春節的先放（依序補在春節後），其他照日期先後；後放的讓開已放的
    let end = spring[spring.length - 1][0];
    spring.filter(([s]) => weekend(s)).forEach(([, name]) => {
      end = nextWork(end, 1);
      put(end, `${name}補假`);
    });
    const shift = (s, name) => {
      if (s.getWeek() === 6) put(nextWork(s, -1), `${name}補假`);
      else if (s.getWeek() === 0) put(nextWork(s, 1), `${name}補假`);
    };
    general.slice().sort((a, b) => a[0].toYmd().localeCompare(b[0].toYmd())).forEach(([s, name]) => shift(s, name));
    const nextNewYear = sol(Y + 1, 1, 1);
    if (nextNewYear.getWeek() === 6) shift(nextNewYear, '開國紀念日');
    offCache.set(Y, named);
    return named;
  }
  // → { off: 是否放假, name: 名稱或 '' }
  function dayOff(iso) {
    if (Object.prototype.hasOwnProperty.call(ADJUST, iso)) return { off: ADJUST[iso] !== null, name: ADJUST[iso] || '補行上班' };
    const name = holidays(+iso.slice(0, 4)).get(iso) || '';
    const wd = new Date(`${iso}T00:00:00Z`).getUTCDay();
    return { off: Boolean(name) || wd === 0 || wd === 6, name };
  }

  // 官方日曆表已公布到哪一年；之後的年份照現行規則推算，月曆下方會註明。人事總處每年公布隔年的表：核對過就改這裡（有出入寫 ADJUST）
  const PUBLISHED = 2027;
  const FIRST = '2026-01'; // 放假規則 2026 年起適用，月曆不往更早翻

  // 素材量 → 底色 1–5 級（data-lv，front.css）：以資料裡（近 31 天）最多的那天為滿格，每 20% 一級；沒有資料的天 → null
  const LEVELS = 5;
  const level = (n, max) => (n > 0 && max > 0 ? Math.ceil((n / max) * LEVELS) : null);

  // ── 日期計算（字串 YYYY-MM-DD、YYYY-MM，一律 UTC）──
  const DAY = 864e5;
  const isoAdd = (iso, n) => new Date(Date.parse(`${iso}T00:00:00Z`) + n * DAY).toISOString().slice(0, 10);
  const monthAdd = (ym, n) => {
    const [y, m] = ym.split('-').map(Number);
    return new Date(Date.UTC(y, m - 1 + n, 1)).toISOString().slice(0, 7);
  };
  const col = (iso) => (new Date(`${iso}T00:00:00Z`).getUTCDay() + 6) % 7; // 週一起算
  const gridStart = (ym) => isoAdd(`${ym}-01`, -col(`${ym}-01`));
  const daysIn = (ym) => +isoAdd(`${monthAdd(ym, 1)}-01`, -1).slice(8);
  const md = (iso) => `${+iso.slice(5, 7)}/${+iso.slice(8)}`;

  // 這個月碰到的連假：連續放假的日子裡有節日或補假的 → [{ from, to, n, name }]（可跨月；春節前後併成「春節」）
  function breaks(ym) {
    const out = [];
    const last = `${ym}-${String(daysIn(ym)).padStart(2, '0')}`;
    for (let d = `${ym}-01`; d <= last; d = isoAdd(d, 1)) {
      if (!dayOff(d).off) continue;
      let from = d;
      while (dayOff(isoAdd(from, -1)).off) from = isoAdd(from, -1);
      let to = d;
      while (dayOff(isoAdd(to, 1)).off) to = isoAdd(to, 1);
      const names = new Set();
      let n = 0;
      for (let k = from; k <= to; k = isoAdd(k, 1)) {
        n += 1;
        dayOff(k).name.split('、').filter(Boolean).forEach((t) => names.add(t.replace(/補假$/, '').replace(/^(小年夜|除夕)$/, '春節')));
      }
      if (names.size) out.push({ from, to, n, name: [...names].join('、') });
      d = to;
    }
    return out;
  }

  // ── 月曆＋選到的那天 ──
  // 翻到哪個月、選了哪天放在模組裡：front.js 整塊重畫時沿用；選的是今天、過了午夜就跟著換到新的今天
  const state = { today: null, view: null, sel: null };
  const calm = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // 一頁月份：6 週 × 7 天（固定 6 列，翻月時高度不變），前後月的日子淡色補滿
  function page(ym, ctx) {
    const start = gridStart(ym);
    const cells = [];
    for (let i = 0; i < 42; i++) {
      const k = isoAdd(start, i);
      const out = k.slice(0, 7) !== ym;
      const { off, name } = dayOff(k);
      const n = ctx.amount(k);
      const note = [name || (off ? '放假' : ''), !out && n ? `收集 ${n.toLocaleString('zh-TW')} 則素材` : ''].filter(Boolean).join('・');
      const cls = ['fp-cal-d', off ? 'is-off' : '', out ? 'is-out' : '', k === ctx.today ? 'is-today' : ''].filter(Boolean).join(' ');
      cells.push(h('td', { role: 'gridcell' }, [h('button', {
        type: 'button', class: cls, 'data-k': k, 'data-lv': out ? null : level(n, ctx.max), title: note || null, tabindex: '-1',
        'aria-label': `${+k.slice(5, 7)} 月 ${+k.slice(8)} 日 星期${WEEK[(col(k) + 1) % 7]}${note ? `，${note}` : ''}`,
        'aria-current': k === ctx.today ? 'date' : null, 'aria-disabled': inRange(k.slice(0, 7)) ? null : 'true',
      }, [h('span', null, [String(+k.slice(8))])])]));
    }
    const rows = [];
    for (let i = 0; i < 6; i++) rows.push(h('tr', null, cells.slice(i * 7, i * 7 + 7)));
    return h('div', { class: 'fp-cal-page', 'data-ym': ym }, [
      h('span', { class: 'fp-cal-ring', 'aria-hidden': 'true' }),
      h('table', { role: 'grid', 'aria-label': `${+ym.slice(0, 4)} 年 ${+ym.slice(5)} 月，紅字是放假日，底色越深那天收集到的素材越多` }, [
        h('thead', { class: 'visually-hidden' }, [h('tr', null, [...'一二三四五六日'].map((w) => h('th', { scope: 'col' }, [`星期${w}`])))]),
        h('tbody', null, rows),
      ]),
    ]);
  }
  const lastMonth = () => `${+state.today.slice(0, 4) + 2}-12`;
  const inRange = (ym) => ym >= FIRST && ym <= lastMonth();

  // 標出選到的那天：框移過去（同一頁裡滑過去，樣式在 front.css）；Tab 只停在一格（選到的那天，不在這頁就停 1 日）
  function mark(pg) {
    const ym = pg.dataset.ym;
    const i = Math.round((Date.parse(state.sel) - Date.parse(gridStart(ym))) / DAY);
    const on = i >= 0 && i < 42;
    const ring = pg.querySelector('.fp-cal-ring');
    ring.hidden = !on;
    if (on) {
      ring.style.setProperty('--c', String(i % 7));
      ring.style.setProperty('--r', String(Math.floor(i / 7)));
    }
    const stop = on ? state.sel : `${ym}-01`;
    pg.querySelectorAll('.fp-cal-d').forEach((b) => {
      b.tabIndex = b.dataset.k === stop ? 0 : -1;
      b.parentNode.setAttribute('aria-selected', String(b.dataset.k === state.sel));
    });
  }

  // 宜、忌：一詞一個 span（nowrap，不拆行），中間留一般空白讓它換行
  const words = (cls, k, list) => h('div', { class: `fp-alm-row ${cls}` }, [
    h('dt', null, [h('span', { class: 'fp-alm-k' }, [k])]),
    h('dd', null, (list.length ? list : ['—']).flatMap((t) => [h('span', null, [t]), ' '])),
  ]);
  function detail(iso) {
    const x = day(iso);
    const L = x.lu;
    const { name } = dayOff(iso);
    const tags = [...new Set([name, ...(L ? L.fest : [])].filter(Boolean))];
    return h('div', { class: 'fp-alm-sel' }, [
      h('div', { class: 'fp-alm-hd' }, [
        h('p', { class: `fp-alm-day${dayOff(iso).off ? ' is-off' : ''}` }, [
          h('time', { datetime: iso }, [h('span', { class: 'visually-hidden' }, [`${x.m} 月 `]), h('b', null, [String(x.d)]), h('span', { class: 'visually-hidden' }, [' 日'])]),
        ]),
        h('div', null, [
          h('p', { class: 'fp-alm-wd' }, [
            h('span', { 'aria-hidden': 'true' }, [`${x.m} 月 `]), x.wd, ...tags.flatMap((t, i) => [' ', h('span', { class: `fp-alm-fest${i === 0 && name ? ' is-off' : ''}` }, [t])]),
          ]),
          L ? h('p', { class: 'fp-alm-lu' }, [L.date, ' ', h('span', null, [L.year]), ' ', h('span', null, [L.chong])]) : null,
        ]),
      ]),
      L ? h('dl', { class: 'fp-alm-yj' }, [words('is-yi', '宜', L.yi), words('is-ji', '忌', L.ji)]) : null,
    ]);
  }
  // 翻到的那個月放哪些假
  function monthNote(ym) {
    const list = breaks(ym);
    const y = +ym.slice(0, 4);
    return h('div', { class: 'fp-alm-br' }, [
      h('p', { class: 'fp-alm-br-t' }, [`${+ym.slice(5)} 月的假期`]),
      list.length ? h('ul', { role: 'list' }, list.map((b) => h('li', null, [
        h('span', { class: 'fp-alm-br-d' }, [b.n > 1 ? `${md(b.from)}–${md(b.to)}` : md(b.from)]), ' ', h('span', null, [b.name]), ' ', h('span', { class: 'fp-alm-br-n' }, [`${b.n} 天`]),
      ]))) : h('p', null, ['只有週末，沒有國定假日。']),
      y > PUBLISHED ? h('p', { class: 'fp-alm-br-x' }, [`${y} 年的行政院辦公日曆表還沒公布，紅字照現行規則推算。`]) : null,
    ]);
  }

  const arrow = (d) => {
    const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    s.setAttribute('viewBox', '0 0 16 16');
    s.setAttribute('aria-hidden', 'true');
    const p = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    p.setAttribute('d', d);
    s.append(p);
    return s;
  };

  // 換了才要重畫的東西：今天、lunar.js 好了沒、素材量（front.js 每分鐘比一次）
  const sig = (iso, reads) => `${iso}|${ready() ? 1 : 0}|${Object.values(reads || {}).reduce((a, n) => a + (Number.isInteger(n) ? n : 0), 0)}`;

  function toggle(box, open) {
    box.classList.toggle('is-open', open);
    box.querySelector('.fp-alm-tg').setAttribute('aria-expanded', String(open));
  }
  // 點外面、Esc 收起（Esc 收起後焦點回日期鈕）；整塊會重畫，所以掛在 document、每次找目前那一塊
  const opened = () => document.querySelector('.fp-alm.is-open');
  document.addEventListener('click', (e) => {
    const box = opened();
    if (box && !e.composedPath().includes(box)) toggle(box, false);
  });
  document.addEventListener('keydown', (e) => {
    const box = e.key === 'Escape' && opened();
    if (!box) return;
    toggle(box, false);
    if (box.contains(document.activeElement)) box.querySelector('.fp-alm-tg').focus({ preventScroll: true });
  });

  // o.open：月曆是否打開（front.js 重畫時沿用原本的狀態）；o.reads：每天的素材量（月曆底色）
  function render(iso, o = {}) {
    if (state.today !== iso) {
      if (!state.sel || state.sel === state.today) {
        state.sel = iso;
        state.view = iso.slice(0, 7);
      }
      state.today = iso;
    }
    const x = day(iso);
    const box = h('section', { class: `fp-alm${x.lu ? '' : ' is-plain'}${o.open ? ' is-open' : ''}`, 'aria-label': '月曆與農民曆', 'data-sig': sig(iso, o.reads) });
    if (!x.lu) { // 放假日的農曆節日、清明也靠 lunar.js：沒有它不畫月曆
      box.append(h('p', { class: 'fp-alm-one' }, [h('time', { datetime: iso }, [x.md]), ` ${x.wd}`]));
      return box;
    }
    const reads = o.reads || {};
    const amount = (k) => (Number.isInteger(reads[k]) && reads[k] > 0 ? reads[k] : 0);
    const ctx = { today: iso, amount, max: Math.max(0, ...Object.keys(reads).map(amount)) };

    const title = h('p', { class: 'fp-cal-t', 'aria-live': 'polite' });
    const back = h('button', { type: 'button', class: 'fp-cal-back', 'data-k': 'today' }, ['今天']);
    const prev = h('button', { type: 'button', class: 'fp-cal-nav', 'data-k': 'prev', 'aria-label': '上個月' }, [arrow('M10 3 5 8l5 5')]);
    const next = h('button', { type: 'button', class: 'fp-cal-nav', 'data-k': 'next', 'aria-label': '下個月' }, [arrow('m6 3 5 5-5 5')]);
    const stage = h('div', { class: 'fp-cal-stage' }, [page(state.view, ctx)]);
    const side = h('div', { class: 'fp-alm-side' });
    const cur = () => stage.lastElementChild;

    function sync() {
      const ym = state.view;
      const t = `${+ym.slice(0, 4)} 年 ${+ym.slice(5)} 月`;
      if (title.textContent !== t) title.textContent = t;
      back.hidden = state.sel === iso && ym === iso.slice(0, 7);
      [[prev, -1], [next, 1]].forEach(([b, n]) => (inRange(monthAdd(ym, n)) ? b.removeAttribute('aria-disabled') : b.setAttribute('aria-disabled', 'true')));
      mark(cur());
      side.replaceChildren(detail(state.sel), monthNote(ym));
    }
    // 翻月：新的一頁照方向推進來，舊的推出去；連按時先收掉上一次的動畫
    function turn(ym) {
      const dir = ym > state.view ? 1 : -1;
      state.view = ym;
      const old = cur();
      stage.replaceChildren(old, page(ym, ctx));
      const fresh = cur();
      if (calm() || !fresh.animate) {
        old.remove();
        return;
      }
      old.inert = true;
      const opt = { duration: 320, easing: 'cubic-bezier(.22,1,.36,1)', fill: 'both' };
      old.getAnimations().forEach((a) => a.cancel());
      const gone = old.animate([{ transform: 'none', opacity: 1 }, { transform: `translateX(${-dir * 100}%)`, opacity: 0 }], opt);
      gone.onfinish = () => old.remove();
      fresh.animate([{ transform: `translateX(${dir * 100}%)`, opacity: 0 }, { transform: 'none', opacity: 1 }], { ...opt, fill: 'none' });
    }
    function go(ym) {
      if (!inRange(ym) || ym === state.view) return;
      turn(ym);
      sync();
    }
    function pick(k, focus) {
      if (!inRange(k.slice(0, 7))) return;
      state.sel = k;
      if (k.slice(0, 7) !== state.view) turn(k.slice(0, 7));
      sync();
      if (focus) cur().querySelector(`[data-k="${k}"]`).focus({ preventScroll: true });
    }

    prev.addEventListener('click', () => go(monthAdd(state.view, -1)));
    next.addEventListener('click', () => go(monthAdd(state.view, 1)));
    back.addEventListener('click', () => pick(iso, true)); // 按完這顆會藏起來，焦點交給今天那格
    let swiped = false;
    stage.addEventListener('click', (e) => {
      const b = e.target.closest('.fp-cal-d');
      if (b && !swiped) pick(b.dataset.k, true);
    });
    // 方向鍵走日期，Home／End 到週一／週日，PageUp／PageDown 換月（日期超過月底就停在月底）
    stage.addEventListener('keydown', (e) => {
      const b = e.target.closest('.fp-cal-d');
      if (!b || e.ctrlKey || e.metaKey || e.altKey) return;
      const k = b.dataset.k;
      const jump = (n) => {
        const ym = monthAdd(k.slice(0, 7), n);
        return `${ym}-${String(Math.min(+k.slice(8), daysIn(ym))).padStart(2, '0')}`;
      };
      const to = {
        ArrowLeft: () => isoAdd(k, -1), ArrowRight: () => isoAdd(k, 1), ArrowUp: () => isoAdd(k, -7), ArrowDown: () => isoAdd(k, 7),
        Home: () => isoAdd(k, -col(k)), End: () => isoAdd(k, 6 - col(k)), PageUp: () => jump(-1), PageDown: () => jump(1),
      }[e.key];
      if (!to) return;
      e.preventDefault();
      pick(to(), true);
    });
    // 手指左右滑換月（直向捲動交給瀏覽器：front.css touch-action:pan-y）
    let from = null;
    stage.addEventListener('pointerdown', (e) => {
      swiped = false;
      from = e.pointerType === 'mouse' ? null : { x: e.clientX, y: e.clientY };
    });
    stage.addEventListener('pointercancel', () => { from = null; });
    stage.addEventListener('pointerup', (e) => {
      if (!from) return;
      const dx = e.clientX - from.x;
      const dy = e.clientY - from.y;
      from = null;
      if (Math.abs(dx) < 40 || Math.abs(dx) < Math.abs(dy) * 1.5) return;
      swiped = true; // 接著來的 click 不當成點日期
      go(monthAdd(state.view, dx < 0 ? 1 : -1));
    });

    // 平常只有大標題右邊的兩行小字（國曆、農曆），不佔高度；點了月曆才浮在新聞上面，不推擠清單
    const id = 'fp-alm-in';
    const tg = h('button', { type: 'button', class: 'fp-alm-tg', 'data-k': 'tg', 'aria-expanded': String(Boolean(o.open)), 'aria-controls': id }, [
      h('span', { class: 'fp-alm-tg-t' }, [h('b', { class: dayOff(iso).off ? 'is-off' : null }, [x.md]), ` ${x.wd}`, h('span', { class: 'fp-alm-tg-l' }, [x.lu.date])]),
      h('span', { class: 'fp-alm-chev', 'aria-hidden': 'true' }),
    ]);
    tg.addEventListener('click', () => toggle(box, !box.classList.contains('is-open')));
    box.append(tg, h('div', { class: 'fp-alm-in', id }, [
      h('div', { class: 'fp-cal' }, [
        h('div', { class: 'fp-cal-h' }, [title, back, prev, next]),
        h('div', { class: 'fp-cal-w', 'aria-hidden': 'true' }, [...'一二三四五六日'].map((w, i) => h('span', { class: i > 4 ? 'is-off' : null }, [w]))),
        stage,
      ]),
      side,
    ]));
    sync();
    return box;
  }

  A.almanac = { load, render, sig, dayOff };
})();
