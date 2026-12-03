/* 新聞卡列表列（本日焦點、分類頁、事件串頁共用；暫時頁用不展開的 link()），掛 AIR.rows（介面見檔尾）。依賴 AIR.h、AIR.getJSON；A.tags 選用。
   一列＝<details class="peek">：summary 是左緣色線、上方小字（分類・時間・家數）、標題、（補充或更正）更新句（每列一樣，沒有頭條樣式），
   右邊箭頭來自 report.css 的 .peek；點開在頁內展開，標題不是連結（summary 裡不放連結、不放標題元素）。
   收合時只用輕量條目；第一次展開才抓那張卡的檔，畫摘要、AI 解讀、領域欄位，
   最後一列「開新聞卡｜分類 X、Y｜標籤 ▾」，展開區最底下一顆「收起」。抓不到只在展開區顯示一行錯誤，收起再點開重抓。
   分類名與色線讀 index.json：各頁拿到後呼叫一次 setIndex(index)（沒呼叫＝分類寫代號、沒有色線）。
   左緣色線兩色：主要主題（topic 第一個）所在的分類屬「關注」排＝關注色，其他＝其他色（data-row，report.css 給 --row-c）。
   上方小字最前面是列記號（marks：緊急／遭利用、重要、熱門、切身、形式），頁尾前的記號說明用 legend()。
   樣式在 rows.css（.rw／.rw-*）。 */
(() => {
  'use strict';
  const A = window.AIR;
  if (!A) return;
  const h = A.h;
  const WEEK = '日一二三四五六';
  const TAIPEI_MS = 8 * 3600 * 1000;
  const ID_RE = /^(\d{4})-W(\d{2})-(\d{4})$/;
  const str = (v) => (typeof v === 'string' ? v : '');
  const list = (v) => (Array.isArray(v) ? v : []);

  // ── 編號 → 卡檔路徑（新聞卡頁 card.js 也用）──
  function weeksIn(y) {
    const t = new Date(Date.UTC(y, 11, 28));
    t.setUTCDate(t.getUTCDate() + 4 - (t.getUTCDay() || 7));
    return Math.ceil(((t - Date.UTC(y, 0, 1)) / 86400000 + 1) / 7);
  }
  function cardPath(id) {
    const m = ID_RE.exec(str(id));
    if (!m || +m[2] < 1 || +m[2] > weeksIn(+m[1]) || +m[3] < 1) return null;
    return `cards/${m[1]}/W${m[2]}/${m[3]}.json`;
  }

  // ── 時間（台北）──
  const pad = (n) => String(n).padStart(2, '0');
  const parts = (iso) => {
    const ms = typeof iso === 'string' ? Date.parse(iso) : NaN;
    return Number.isNaN(ms) ? null : new Date(ms + TAIPEI_MS);
  };
  // 「20:05」
  function hm(iso) {
    const t = parts(iso);
    return t ? `${pad(t.getUTCHours())}:${pad(t.getUTCMinutes())}` : '';
  }
  // 「11/24（二）20:05」；不是今年加年份
  function mdw(iso) {
    const t = parts(iso);
    if (!t) return '';
    const y = t.getUTCFullYear();
    const thisYear = new Date(Date.now() + TAIPEI_MS).getUTCFullYear();
    return `${y === thisYear ? '' : `${y}/`}${t.getUTCMonth() + 1}/${t.getUTCDate()}（${WEEK[t.getUTCDay()]}）${hm(iso)}`;
  }
  // 上方小字的時間：寫法由頁面決定（本日焦點多久前、分類頁時刻、事件串頁日期）
  const time = (iso, text, title) => h('time', { class: 'rw-tm', datetime: iso, title: title || null }, [text]);

  // ── 列表頁共用（分類頁；事件串頁、暫時頁也用）：事件時間、台北日曆日、天的標題、同一天內的順序 ──
  // 事件時間：索引的 event_at（card_index 算好：來源最早的發布時間，沒有才用新增時間）
  const eventAt = (c) => str(c && c.event_at);
  // 台北日曆日 YYYY-MM-DD（解析不出來給 ''）；today() 是看的當下
  const dayOf = (iso) => {
    const t = parts(iso);
    return t ? t.toISOString().slice(0, 10) : '';
  };
  const today = () => new Date(Date.now() + TAIPEI_MS).toISOString().slice(0, 10);
  function shiftDay(key, n) {
    const d = new Date(`${key}T00:00:00Z`);
    d.setUTCDate(d.getUTCDate() + n);
    return d.toISOString().slice(0, 10);
  }
  // 天的標題：「今天 11/25（三）」「昨天 11/24（二）」，再往前「11/23（一）」；不是今年加年份
  function dayLabel(key) {
    const d = new Date(`${key}T00:00:00Z`);
    if (Number.isNaN(d.getTime())) return '';
    const now = today();
    const md = `${d.getUTCFullYear() === +now.slice(0, 4) ? '' : `${d.getUTCFullYear()}/`}${d.getUTCMonth() + 1}/${d.getUTCDate()}（${WEEK[d.getUTCDay()]}）`;
    if (key === now) return `今天 ${md}`;
    return key === shiftDay(now, -1) ? `昨天 ${md}` : md;
  }
  // 高、中、低 → 0、1、2，沒標 3（事件分量、急迫性共用）
  const LEVEL = new Map([['高', 0], ['中', 1], ['低', 2]]);
  const level = (v) => (LEVEL.has(v) ? LEVEL.get(v) : 3);
  // 重要程度：事件分量 → heat_rank 小的在前（沒有排後）→ 時間新到舊。at(c) 給比時間用的時刻（預設事件時間）
  const heatRank = (c) => (typeof c.heat_rank === 'number' && Number.isFinite(c.heat_rank) ? c.heat_rank : 2);
  const msOf = (iso) => {
    const ms = Date.parse(iso);
    return Number.isNaN(ms) ? -Infinity : ms;
  };
  const byImportance = (at = eventAt) => (a, b) => level(a.weight) - level(b.weight) || heatRank(a) - heatRank(b)
    || (msOf(at(b)) - msOf(at(a))) || 0;

  // ── *_html 的再淨化（全站一份，新聞卡頁 card.js 也用這裡的 rich／prose／dive）。只留下列標籤與屬性；<a> 只收 http(s)，一律新分頁＋noopener ──
  const isWeb = (u) => typeof u === 'string' && /^https?:\/\//i.test(u);
  const TAGS = new Map([['a', ['href']], ['strong', []], ['b', []], ['em', []], ['br', []]]);
  const DROP = new Set(['script', 'style', 'template', 'iframe', 'object', 'embed', 'svg', 'math', 'noscript']);
  // 不在清單的元素 Sanitizer 會連內文一起刪；常見的文字外框改成只拆框留字（下面 clean() 的退回做法本來就拆框留字）
  const ALLOW = {
    elements: [...TAGS].map(([name, attributes]) => ({ name, attributes })),
    replaceWithChildrenElements: ['span', 'i', 'u', 's', 'code', 'small', 'sub', 'sup', 'mark', 'abbr', 'q', 'cite', 'time', 'p', 'div'],
  };
  function clean(node) {
    [...node.childNodes].forEach((n) => {
      if (n.nodeType === Node.TEXT_NODE) return;
      if (n.nodeType !== Node.ELEMENT_NODE || DROP.has(n.localName)) {
        n.remove();
        return;
      }
      clean(n);
      const keep = TAGS.get(n.localName);
      if (!keep || (n.localName === 'a' && !isWeb(n.getAttribute('href')))) {
        n.replaceWith(...n.childNodes);
        return;
      }
      [...n.attributes].forEach((a) => { if (!keep.includes(a.name)) n.removeAttribute(a.name); });
      if (n.localName === 'a') {
        n.setAttribute('target', '_blank');
        n.setAttribute('rel', 'noopener');
      }
    });
  }
  function rich(tag, attrs, html) {
    const el = h(tag, attrs);
    if ('setHTML' in Element.prototype) {
      try {
        el.setHTML(html, { sanitizer: ALLOW });
        clean(el); // Sanitizer 預設留 mailto: 等其他 scheme
        return el;
      } catch (e) { /* 設定不被接受：走下面的過濾 */ }
    }
    const tpl = document.createElement('template');
    tpl.innerHTML = html;
    clean(tpl.content);
    el.replaceChildren(tpl.content);
    return el;
  }
  // 句末分段：只在標籤、<a>／<strong>、引號括號之外斷；每段至少 min 字，結尾不到 min/2 併回前段
  const OPEN = '「『（(〔【';
  const CLOSE = '」』）)〕】';
  const ENDS = '。！？';
  function paragraphs(html, min = 60) {
    const textLen = (s) => s.replace(/<[^>]*>/g, '').length;
    const out = [];
    String(html || '').split(/<br\s*\/?>/i).forEach((block) => {
      const paras = [];
      let cur = '';
      let depth = 0;
      let inline = 0;
      let last = '';
      for (let i = 0; i < block.length; i++) {
        const ch = block[i];
        if (ch === '<') {
          const end = block.indexOf('>', i);
          if (end < 0) {
            cur += block.slice(i);
            break;
          }
          inline += block[i + 1] === '/' ? -1 : 1;
          cur += block.slice(i, end + 1);
          i = end;
          continue;
        }
        cur += ch;
        if (OPEN.includes(ch)) depth += 1;
        else if (CLOSE.includes(ch)) depth = Math.max(0, depth - 1);
        const sentenceEnd = (ENDS.includes(ch) && depth === 0) || (CLOSE.includes(ch) && depth === 0 && ENDS.includes(last));
        last = ch;
        if (sentenceEnd && inline === 0 && textLen(cur) >= min) {
          paras.push(cur.trim());
          cur = '';
        }
      }
      if (cur.trim()) {
        if (paras.length && textLen(cur) < min / 2) paras[paras.length - 1] += cur;
        else paras.push(cur.trim());
      }
      out.push(...paras);
    });
    return out.filter(Boolean);
  }
  const prose = (cls, html) => {
    const ps = paragraphs(html).map((x) => rich('p', null, x));
    return ps.length ? h('div', { class: cls }, ps) : null;
  };
  function dive(html) {
    const box = prose('row-dive', html);
    if (box) box.firstChild.prepend(h('span', { class: 'dive-label' }, ['AI 解讀']));
    return box;
  }
  // 領域欄位（資安的影響範圍與處置、財經的關鍵數據…）
  function fields(card) {
    const rows = list(card.fields).filter((f) => f && str(f.name) && str(f.html));
    return rows.length ? h('dl', { class: 'rw-fields' }, rows.map((f) => h('div', { class: 'rw-field' }, [
      h('dt', null, [f.name]), rich('dd', null, f.html),
    ]))) : null;
  }

  // ── 卡檔：編號＋版本快取一份（重畫、再展開不重抓）；失敗不留，下次展開重抓 ──
  const cache = new Map();
  function fetchCard(c) {
    const key = `${c.id}@${c.version || ''}`;
    if (!cache.has(key)) {
      const p = A.getJSON(cardPath(c.id)).then((card) => {
        if (!card || typeof card !== 'object' || card.id !== c.id || !str(card.title)) throw new Error('資料不完整');
        return card;
      });
      p.catch(() => cache.delete(key));
      cache.set(key, p);
    }
    return cache.get(key);
  }
  // 機構、人物套別名表（同 card.js；讀不到照原樣），第一次展開才抓
  let aliasDoc = null;
  const aliases = () => aliasDoc || (aliasDoc = A.getJSON('aliases.json').catch(() => null));
  function aliased(extra, table) {
    if (!extra || typeof extra !== 'object' || !table) return extra;
    const out = { ...extra };
    ['org', 'person'].forEach((k) => {
      const map = table[k] && typeof table[k] === 'object' ? table[k] : null;
      if (map && Array.isArray(out[k])) out[k] = [...new Set(out[k].map((v) => (typeof map[v] === 'string' ? map[v] : v)))];
    });
    return out;
  }

  // ── 列記號：一個顏色一個意思、同一種外框的文字標籤（不放圖示），放在上方小字最前面，
  //    順序固定：緊急／遭利用（紅）→ 重要（深藍）→ 熱門（橘）→ 切身（墨色）→ 形式（虛線框灰字）。新聞卡頁「分類・事件時間」那一行前面也用這一組。
  //    重要＝事件分量高；緊急＝急迫性高（標了遭利用就不另標緊急）；切身＝讀者關聯高；遭利用＝exploited；
  //    熱門＝heat_rank ≤ HOT.rank（媒體報導量在近期前 5%），或社群熱度任一平台過門檻。門檻集中在 HOT，之後要調或改由 card_index 算都改這裡。
  //    形式＝論文、開源專案（寫「專案」）、長文、播客；新聞不標。讀輕量條目的字串（urgency、weight、relevance、form） ──
  const HOT = { rank: 0.05, community: [['hn', 'HN', '分', 300], ['ptt', 'PTT', '推', 100], ['v2ex', 'V2EX', '回覆', 50]] };
  const FORM = new Map([['論文', '論文'], ['開源專案', '專案'], ['長文', '長文'], ['播客', '播客']]);
  const fmt = (n) => n.toLocaleString('zh-TW');
  // 熱門的原因（title 用）；不熱門回 []
  function hotWhy(c) {
    const why = [];
    const heat = c.heat && typeof c.heat === 'object' ? c.heat : {};
    const outlets = Number.isInteger(heat.outlets) ? heat.outlets : 0;
    if (typeof c.heat_rank === 'number' && Number.isFinite(c.heat_rank) && c.heat_rank <= HOT.rank) {
      why.push(`媒體報導量在近期前 ${Math.round(HOT.rank * 100)}%${outlets ? `（${outlets} 家）` : ''}`);
    }
    const cm = heat.community && typeof heat.community === 'object' ? heat.community : {};
    HOT.community.forEach(([k, name, unit, min]) => {
      if (typeof cm[k] === 'number' && cm[k] >= min) why.push(`${name} ${fmt(cm[k])} ${unit}`);
    });
    return why;
  }
  // 記號定義（記號說明也用）：[鍵, class, 字, 一句定義]
  const MARKS = [
    ['urg', 'is-alarm', '緊急', '要馬上動作，例如漏洞已遭利用、災害警報。'],
    ['exp', 'is-alarm', '遭利用', '漏洞已被實際攻擊利用（資安）；標了就不另標緊急。'],
    ['imp', 'is-imp', '重要', '事件分量高：有傷亡、政策或法律實質改變、明顯的市場影響。'],
    ['hot', 'is-hot', '熱門', `媒體報導量在近期前 ${Math.round(HOT.rank * 100)}%，或社群熱度過門檻（${HOT.community.map(([, name, unit, min]) => `${name} ${min} ${unit}`).join('、')}）。滑過記號看原因。`],
    ['rel', 'is-rel', '切身', '跟台灣讀者、開發者、遊戲業、博奕業關係密切。'],
    ['form', 'is-form', '論文', '形式不是新聞：論文、專案（開源專案）、長文、播客。'],
  ];
  const MARK = new Map(MARKS.map((m) => [m[0], m]));
  const markEl = (k, title, text) => h('span', { class: `rw-mk ${MARK.get(k)[1]}`, title: title || null }, [text || MARK.get(k)[2]]);
  // c 的記號節點（照固定順序）；omit：不標的鍵（本日焦點前幾張都是分量高時不標 'imp'）
  function marks(c, omit) {
    if (!c || typeof c !== 'object') return [];
    const skip = new Set([].concat(omit || []));
    const out = [];
    const add = (k, yes, title, text) => { if (yes && !skip.has(k)) out.push(markEl(k, title, text)); };
    const exp = c.exploited === true;
    add('exp', exp, '漏洞已遭實際攻擊利用');
    add('urg', !exp && c.urgency === '高', '急迫性高：要馬上動作');
    add('imp', c.weight === '高', '事件分量高：有傷亡、政策或法律實質改變、明顯的市場影響');
    const why = hotWhy(c);
    add('hot', why.length > 0, `熱門：${why.join('；')}`);
    add('rel', c.relevance === '高', '讀者關聯高：跟台灣讀者、開發者、遊戲業、博奕業關係密切');
    add('form', FORM.has(c.form), `形式：${c.form}`, FORM.get(c.form));
    return out;
  }

  // ── 分類與色線（index.json；setIndex 由各頁拿到 index.json 後呼叫一次）──
  // cats：分類代號 → { title, row }（index 順序）；topicRow：主題 → 排代號（categories[].topics，視角三頁沒有主題）
  let cats = new Map();
  let topicRow = new Map();
  function setIndex(index) {
    cats = new Map();
    topicRow = new Map();
    list(index && index.categories).forEach((x) => {
      if (!x || !str(x.id)) return;
      cats.set(x.id, { title: str(x.title) || x.id, row: str(x.row) });
      list(x.topics).forEach((t) => { if (str(t) && !topicRow.has(t)) topicRow.set(t, str(x.row)); });
    });
  }
  const catName = (id) => (cats.has(id) ? cats.get(id).title : id);
  // 這張卡在哪些分類頁（輕量條目的 categories 的鍵，照 index 的順序；不在 index 的排最後）
  function catIds(c) {
    const own = c && c.categories && typeof c.categories === 'object' && !Array.isArray(c.categories) ? Object.keys(c.categories) : [];
    const order = [...cats.keys()];
    const rank = (id) => (order.includes(id) ? order.indexOf(id) : order.length);
    return own.filter((id) => str(id)).sort((a, b) => rank(a) - rank(b));
  }
  // 色線：主要主題在「關注」排 → watch，其他排 → other；沒有主題或不認得 → null（色線用分隔線色）
  function lineOf(c) {
    const main = c && Array.isArray(c.topic) ? c.topic[0] : '';
    if (!topicRow.has(main)) return null;
    return topicRow.get(main) === 'watch' ? 'watch' : 'other';
  }

  // ── 一列 ──
  // c：輕量條目。o：
  //   page：這頁本身的分類代號（字串或陣列）：上方小字、最後一列都不列（本日焦點不給，全部都列）
  //   time：上方小字的時間節點（用 time() 做）；cats:false＝上方小字不列分類（事件串頁）
  //   extra：上方小字接在家數後的字串（社群頁的平台熱度「85 推」）
  //   omit：不標的記號鍵（見 marks）
  //   known：頁面上已寫的字（事件串頁的事件串路徑「上層 › 子事件串」），展開後的標籤不重列
  //   tag：外層元素（預設 article；放進 <ol> 時給 li）；id
  // 回傳外層元素（data-id＝編號、data-fq＝分類代號空白分隔，給頁面過濾；data-row＝色線）；編號不對或沒有標題回 null
  // 上方小字：記號・這頁以外的分類（灰字）・時間・家數・頁面加的字・網路討論（row、link 共用）。
  // 「・」「、」由 rows.css 接在前一項後面（換行時不會落在行首）
  function topLine(c, o, others, tag) {
    const outlets = c.heat && Number.isInteger(c.heat.outlets) && c.heat.outlets > 0 ? c.heat.outlets : 0;
    return h(tag, { class: 'rw-mt' }, [
      ...marks(c, o.omit),
      ...(o.cats === false ? [] : others.map((s) => h('span', { class: 'rw-ty' }, [catName(s)]))),
      o.time || null,
      outlets ? h('span', { class: 'rw-n' }, [`${outlets} 家`]) : null,
      ...list(o.extra).filter((x) => str(x)).map((x) => h('span', { class: 'rw-n' }, [x])),
      c.online_only === true ? h('span', { class: 'rw-online' }, ['網路討論，未經媒體證實']) : null,
    ]);
  }
  // 最後一段 log：補充「更新 HH:MM」、更正紅色「更正 HH:MM」＋該段的更新句（更正句開頭的「更正：」不重寫）
  function updLine(c) {
    const lu = c.last_update && typeof c.last_update === 'object' ? c.last_update : null;
    const fix = Boolean(lu && lu.kind === 'correction');
    let text = lu ? str(lu.text).trim() : '';
    if (fix) text = text.replace(/^更正[：:]\s*/, '');
    return lu && (fix || lu.kind === 'supplement') && hm(lu.at) ? h('span', { class: `rw-up${fix ? ' is-fix' : ''}` }, [
      h('span', { class: 'rw-up-k' }, [fix ? '更正 ' : '更新 ', h('time', { datetime: lu.at, title: mdw(lu.at) }, [hm(lu.at)])]),
      text ? h('span', { class: 'rw-up-t' }, [text]) : null,
    ]) : null;
  }
  const outer = (c, o, all, cls, kids) => h(o.tag || 'article', {
    class: cls, id: o.id || null, 'data-id': c.id, 'data-row': lineOf(c), 'data-fq': all.join(' '),
  }, kids);

  function row(c, o = {}) {
    if (!c || typeof c !== 'object' || !cardPath(c.id) || !str(c.title)) return null;
    const page = new Set([].concat(o.page || []));
    const all = catIds(c);
    const others = all.filter((s) => !page.has(s));
    const top = topLine(c, o, others, 'span');
    const upd = updLine(c);
    const body = h('div', { class: 'more-body rw-body' });
    const det = h('details', { class: 'peek' }, [
      h('summary', { class: 'peek-sum' }, [top, h('span', { class: 'row-title rw-title' }, [c.title]), upd]),
      body,
    ]);

    // 最後一列：開新聞卡｜分類（每個連到分類頁；不列本頁的分類）｜標籤 ▾（卡檔到了才有）
    function acts(fx) {
      const links = others.flatMap((s, i) => [
        i ? h('span', { class: 'rw-cat-sep' }, ['、']) : null,
        h('a', { class: 'rw-act', href: `./?c=${encodeURIComponent(s)}` }, [catName(s)]),
      ]).filter(Boolean);
      return h('div', { class: 'rw-acts' }, [
        h('a', { class: 'rw-act', href: `card.html#${c.id}` }, ['開新聞卡']),
        links.length ? h('span', { class: 'rw-cat' }, [h('span', { class: 'rw-lab' }, ['分類']), ...links]) : null,
        fx ? h('span', { class: 'rw-sep', 'aria-hidden': 'true' }) : null,
        fx ? fx.toggle : null,
      ]);
    }
    // 展開區底部「收起」：收起後焦點回標題列；標題已捲出畫面（被工具列或黏頂的段標題蓋住）時，
    // 把這一列捲回它們下方。桌機、手機一樣
    function fold() {
      const b = h('button', { type: 'button', class: 'rw-fold' }, ['收起']);
      b.addEventListener('click', () => {
        det.open = false;
        const sum = det.querySelector('summary');
        sum.focus({ preventScroll: true });
        const bar = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--bar-h')) || 0;
        const sec = el.closest('section');
        const head = sec && sec.querySelector(':scope > :is(h2, h3, h4)');
        const stuck = head && getComputedStyle(head).position === 'sticky' ? head.getBoundingClientRect().height : 0;
        const top = el.getBoundingClientRect().top;
        if (top < bar + stuck) window.scrollBy(0, top - bar - stuck - 4);
      });
      return b;
    }
    let state = 'idle'; // idle → loading → done；失敗回 idle
    async function fill() {
      state = 'loading';
      body.replaceChildren(h('p', { class: 'rw-wait' }, ['載入中…']));
      try {
        const [card, table] = await Promise.all([fetchCard(c), aliases(), A.tags ? A.tags.load() : null]);
        // 標籤：這張卡的分類名、頁面上已寫的字（known）→ 不重列；事件串連到事件串頁
        const fx = A.tags ? A.tags.parts({ tags: card.tags, extra: aliased(card.extra, table) }, {
          title: str(card.title), skip: [...all.map(catName), ...list(o.known).filter((x) => str(x))], links: true,
        }) : null;
        body.replaceChildren(...[
          prose('row-sum', str(card.summary_html)), dive(str(card.dive_html)), fields(card), acts(fx), fx ? fx.panel : null, fold(),
        ].filter(Boolean));
        state = 'done';
      } catch (err) {
        const why = err instanceof SyntaxError ? '資料格式不對' : (err && err.message) || String(err);
        body.replaceChildren(h('p', { class: 'rw-err', role: 'alert' }, [`這張新聞卡載入失敗（${why}），收起再點開可重試。`]), acts(null), fold());
        state = 'idle';
      }
    }
    // toggle 不冒泡：掛在每個 details 上；頁面重畫時設 open 也會觸發（卡檔已在快取）
    det.addEventListener('toggle', () => { if (det.open && state === 'idle') fill(); });
    const el = outer(c, o, all, 'rw', [det]);
    return el;
  }

  // 不在頁內展開的一列（暫時頁）：上方小字、標題（連到新聞卡頁）、更新句、一句話（不截斷）。
  // o 同 row() 的 page、time、cats、extra、tag、id；觸控時整列都可點（rows.css 撐開連結）
  function link(c, o = {}) {
    if (!c || typeof c !== 'object' || !cardPath(c.id) || !str(c.title)) return null;
    const page = new Set([].concat(o.page || []));
    const all = catIds(c);
    const top = topLine(c, o, all.filter((s) => !page.has(s)), 'div');
    return outer(c, o, all, 'rw is-link', [
      top.firstChild ? top : null, // 沒有記號、分類也沒有時間就不留空行
      h('a', { class: 'rw-title rw-go', href: `card.html#${c.id}` }, [c.title, h('span', { class: 'rw-go-ar', 'aria-hidden': 'true' }, [' →'])]),
      updLine(c),
      str(c.line) ? h('p', { class: 'rw-line' }, [c.line]) : null,
    ]);
  }

  // ── 記號說明（每頁最下方、頁尾前；本日焦點、分類頁、事件串頁、暫時頁、新聞卡頁；來源狀態頁不放）──
  // 樣本用同一個元件，每個一句定義。o：
  //   cards：false＝只列六個記號（新聞卡頁：更新、更正、網路討論在頁上另有寫法）
  //   line：false＝不寫左緣色線那句（事件串頁、新聞卡頁沒有色線；一般外觀由 look-standard.css 藏）
  //   after：記號後面接什麼（預設「分類、時間、報導家數」）
  //   front：本日焦點前幾張不標重要時的張數（0＝沒有這句）
  function legend(o = {}) {
    const upd = (fix) => h('span', { class: `rw-up${fix ? ' is-fix' : ''}` }, [h('span', { class: 'rw-up-k' }, [fix ? '更正 HH:MM' : '更新 HH:MM'])]);
    const items = MARKS.map(([k, , , def]) => [markEl(k), k === 'imp' && o.front ? `${def}本日焦點的前 ${o.front} 張都是，所以不另標。` : def]);
    if (o.cards !== false) {
      items.push(
        [upd(false), '之後有補充；灰底那一行是最後一次補充的重點。'],
        [upd(true), '內容更正過；原文不改，更正另列在新聞卡裡。'],
        [h('span', { class: 'rw-online' }, ['網路討論']), '只有社群討論，還沒有媒體證實。'],
      );
    }
    return h('section', { class: 'rw-lg', 'aria-labelledby': 'rw-lg-h' }, [
      h('h2', { class: 'rw-lg-h', id: 'rw-lg-h' }, ['記號說明']),
      h('dl', { class: 'rw-lg-list' }, items.flatMap(([k, v]) => [h('dt', null, [k]), h('dd', null, [v])])),
      h('p', { class: 'rw-lg-note' }, [
        o.line === false ? null : h('span', { class: 'rw-lg-line' }, ['左邊的色線：綠色是「關注」的題材，藍色是其他題材。']),
        `${o.line === false ? '' : '上方小字裡的'}記號順序固定：緊急或遭利用、重要、熱門、切身、形式，之後才是${o.after || '分類、時間、報導家數'}。`,
      ]),
    ]);
  }

  // rich(tag, attrs, html)、prose(cls, html)、dive(html)：*_html 淨化後成元素（新聞卡頁共用）。cardPath(id)：編號 → 卡檔路徑。
  // eventAt、dayOf、today、shiftDay、dayLabel、level、byImportance：列表頁的分天與排序（分類頁 category.js、暫時頁 adhoc.js 同一套）
  // marks(c, omit)：列記號節點（新聞卡頁也用）；legend(o)：記號說明（頁面放在頁尾前）
  // setIndex(index)：讀 index.json 的分類（名稱、色線）；catName(id)、catIds(c)、lineOf(c)：分類名、卡的分類代號、色線（watch／other／null）
  A.rows = {
    row, link, time, hm, mdw, cardPath, rich, prose, dive, eventAt, dayOf, today, shiftDay, dayLabel, level, byImportance, marks, legend,
    setIndex, catName, catIds, lineOf,
  };
})();
