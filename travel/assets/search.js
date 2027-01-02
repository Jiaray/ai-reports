/* 產生檔：trip-materials `npm run site -- --data`（src/site/atlas/status.ts、src/site/atlas/query.ts、src/parse/events-rank.ts 抹型別），不手改。 */
(() => {
'use strict';
// 頁面端營業判斷：只查 `atlas.ts` 預算的樣式表，不解析 `開放時間`。
// 零 import、只用可抹除的型別語法（`atlas.ts` 抹型別後原樣塞進頁面）；`atlas.test.ts` 拿它跟 `statusAt()` 逐列逐日比。

/** `o` 營業段 `[開, 收, 最後入場]`（無最後入場＝-1）；`c` 休、`u` 不明，皆附理由 */
                                                                                         

/** `days` 第 i 字元碼 − `DAY_CODE_BASE` ＝ 第 i 天的 `pats` 索引 */
                                                     

/** 須與 `parse/hours.ts` 的 `Status` 同形（測試直接比） */
                  
                                                              
                                                            
                                      

/** `'0'`：樣式數通常個位數，字元可列印 */
const DAY_CODE_BASE = 48;

function patOn(p        , day        )             {
  if (day < 0 || day >= p.days.length) return null;
  return p.pats[p.days.charCodeAt(day) - DAY_CODE_BASE] ?? null;
}

/** `minute` 是當地分鐘。順序同 `statusAt()`：先看前一天跨午夜的段，再看當天 */
function liveAt(p        , day        , minute        )       {
  const prev = patOn(p, day - 1);
  if (prev && prev[0] === 'o') {
    const late = prev[1].find((s) => s[1] > 1440 && minute < s[1] - 1440 && minute + 1440 >= s[0]);
    if (late) return { state: 'open', closesAt: late[1] - 1440, lastAt: late[2] < 0 ? null : late[2] - 1440 };
  }
  const plan = patOn(p, day);
  if (!plan) return { state: 'unknown', why: '超出資料範圍，重新產生頁面' };
  if (plan[0] === 'u') return { state: 'unknown', why: plan[1] };
  if (plan[0] === 'c') return { state: 'closed', opensAt: null, why: plan[1] };
  const now = plan[1].find((s) => minute >= s[0] && minute < s[1]);
  if (now) return { state: 'open', closesAt: now[1], lastAt: now[2] < 0 ? null : now[2] };
  const next = plan[1].find((s) => s[0] > minute);
  return { state: 'closed', opensAt: next ? next[0] : null, why: next ? '還沒開' : '今天已經收了' };
}

// 搜尋列：一格字 → 條件，再判各列在查的那一刻開不開。
// 不算距離：地名與座標都只換成「看哪個地區」，開不開照查的那一刻判。
// 無 DOM、只 import `status.ts`（`atlas.ts` 抹型別接成網站的 `travel/assets/search.js`）；畫面在 ai-reports：店家頁 `travel/assets/places.js`、全站搜尋 `assets/search.js`。
// 封閉字彙一律從資料來；這裡只寫搜尋手感（同義字、新字體、語助詞、預設時刻），不是事實。


                             
                                          
                                                                              
                         
               
                                                                                                      
                 
                     
                  
               
 

/** `library/〔CC〕/01_metros.md`「地區中心」：使用者座標換成最近的地區 */
                                                                                                         

                     
                           
                              
                                                         
                             
                                    
                                               
                 
                                        
              
                 
                  
                                        
                                        
                      
 

                                                                                            

/** `hint`：讀不懂、要人換寫法的段，只提醒不篩 */
                                                                                              
/** `raw`＝原文那段，點 × 時從搜尋列移除 */
                                                               

/** 一個地區：`〔CC〕/〔METRO〕/〔地區〕` */
                                                               

                 
                                
                
                        
                            
                                        
                                  
                                 
                               
                
                        
                                                                       
                              
                      
 

                  
                
                        
                              
             
                                      
                                        
                                
               
 

                                                                                        
                     
                                                 
                                                                    
 
                                                                                                  

const DAY = 86400000;
const WD = '日一二三四五六';
const pad = (n        ) => String(n).padStart(2, '0');

function clock(m        )         {
  if (m === 1440) return '24:00';
  const over = m >= 1440;
  const x = over ? m - 1440 : m;
  return `${over ? '翌 ' : ''}${pad(Math.floor(x / 60))}:${pad(x % 60)}`;
}

/** 球面距離（m）：只用來把使用者座標對到最近的地區中心，不算店的距離 */
const rad = (d        ) => (d * Math.PI) / 180;
function haversine(a                              , b                              )         {
  const dLat = rad(b.lat - a.lat), dLng = rad(b.lng - a.lng);
  const s = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * 6371008.8 * Math.asin(Math.min(1, Math.sqrt(s)));
}

// 正規化：NFKC、小寫、日文新字體 → 台灣字（原名稱是日文，人打台灣字）
const KANJI_PAIRS = '渋澀恵惠両兩蔵藏豊豐円圓稲稻浜濱広廣桜櫻発發気氣楽樂来來竜龍辺邊様樣鶏雞焼燒麺麵団團売賣読讀図圖県縣区區沢澤芸藝単單黒黑栄榮観觀歓歡灯燈対對処處宝寶実實写寫帰歸伝傳転轉霊靈歴歷静靜斉齊済濟鉄鐵銭錢関關険險髪髮温溫寿壽駅驛仏佛払拂滝瀧薬藥国國学學旧舊昼晝浅淺乗乘絵繪経經雑雜覧覽麦麥塩鹽蛍螢粋粹獣獸亀龜湾灣';
const KANJI = new Map                ();
for (let i = 0; i + 1 < KANJI_PAIRS.length; i += 2) KANJI.set(KANJI_PAIRS[i] , KANJI_PAIRS[i + 1] );
const norm = (s        ) => [...s.normalize('NFKC').toLowerCase()].map((c) => KANJI.get(c) ?? c).join('');

/** 打左邊，右邊任一出現就算 */
const SYN_RAW                           = {
  拉麵: ['拉麵', 'ラーメン', 'らーめん', 'らぁ麺', '中華そば', 'つけ麺'],
  咖啡: ['咖啡', 'カフェ', 'コーヒー', '珈琲', 'cafe', '喫茶'],
  甜點: ['甜點', 'スイーツ', '甘味', 'デザート'],
  泡湯: ['溫泉', '錢湯', '足湯', '入浴', '泡湯'], 溫泉: ['溫泉', '錢湯', '入浴'],
  壽司: ['壽司', 'すし', '鮨'], 烏龍麵: ['烏龍麵', 'うどん'], 蕎麥麵: ['蕎麥', 'そば', '蕎麦'],
  咖哩: ['咖哩', 'カレー'], 麵包: ['麵包', 'パン', 'ベーカリー'], 居酒屋: ['居酒屋', '酒場'],
  富士山: ['富士山', '富士'], 免費: ['免費', '無料', '免門票'],
};
const SYN = new Map(Object.entries(SYN_RAW).map(([k, v]) => [norm(k), v.map(norm)]         ));

/** 餐別：只看美食，沒寫時刻就設成這一餐的預設分鐘；不篩標籤（素材無時段標籤） */
const MEAL_MINUTE                         = { 早餐: 480, 午餐: 720, 晚餐: 1110, 宵夜: 1290 };
const MEAL_KIND = 'FD';
/** 只設時間不篩型別（博物館下午也開） */
const PERIOD_MINUTE                         = { 早上: 480, 上午: 600, 中午: 720, 下午: 900, 傍晚: 1050, 晚上: 1110, 夜間: 1290, 深夜: 1350, 半夜: 1410 };
const STOP = ['附近', '周邊', '一帶', '哪裡', '哪裏', '什麼', '推薦', '可以', '一下', '一點', '地方', '東西', '出發', '的', '有', '想', '要', '去', '找', '哪', '還', '我', '好', '家', '間', '嗎', '呢', '啊', '和', '跟', '或', '也', '都', '再', '先', '能', '會', '可', '店', '看', '在', '從', '離'];
/** 「想吃拉麵」＝美食裡找拉麵 */
const VERB_KIND                         = { 吃: 'FD', 喝: 'FD', 買: 'SH', 逛: 'SH' };
const STRIP = [...STOP, ...Object.keys(VERB_KIND)].sort((a, b) => b.length - a.length);
const ZH_NUM                         = { 一: 1, 二: 2, 三: 3, 四: 4, 五: 5, 六: 6, 七: 7, 八: 8, 九: 9, 十: 10, 十一: 11, 十二: 12 };
const DAY_WORD                         = { 今天: 0, 今日: 0, 今晚: 0, 明天: 1, 明日: 1, 後天: 2, 后天: 2, 大後天: 3 };

                                                                                                                                                                        

function createSearch(data           ) {
  const { places, centers, meta } = data;
  const START = Date.parse(`${meta.start}T00:00:00Z`);
  const kindName = new Map(meta.kinds.map((k) => [k.code, k.name]         ));

  // 時差照當下時刻算（有夏令時間的國家固定時差會錯）；同 `src/core/tz.ts` 的 offsetMinutes，網站端不 import core
  const fmts = new Map                             ();
  const tzMin = (cc        , ms        ) => {
    const tz = meta.tz[cc] ?? 'UTC';
    let f = fmts.get(tz);
    if (!f) {
      f = new Intl.DateTimeFormat('en-US', { timeZone: tz, hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', second: 'numeric' });
      fmts.set(tz, f);
    }
    const parts = f.formatToParts(new Date(ms));
    const n = (t        ) => Number(parts.find((x) => x.type === t)?.value ?? 0);
    return Math.round((Date.UTC(n('year'), n('month') - 1, n('day'), n('hour'), n('minute'), n('second')) - Math.floor(ms / 1000) * 1000) / 60000);
  };
  const localOf = (ms        , cc        ) => {
    const t = ms + tzMin(cc, ms) * 60000 - START;
    const day = Math.floor(t / DAY);
    return { day, minute: Math.floor((t - day * DAY) / 60000) };
  };
  // 當地時刻 → 絕對時刻：先用當地值當 UTC 猜一次時差，再照猜到的時刻重算（切換夏令時間的那一晚才會差）
  const msOf = (day        , minute        , cc        ) => {
    const wall = START + day * DAY + minute * 60000;
    return wall - tzMin(cc, wall - tzMin(cc, wall) * 60000) * 60000;
  };
  const dayLabel = (day        ) => { const d = new Date(START + day * DAY); return `${d.getUTCMonth() + 1}/${d.getUTCDate()}（${WD[d.getUTCDay()]}）`; };
  const isoOfDay = (day        ) => new Date(START + day * DAY).toISOString().slice(0, 10);

  // 地區名 → 地區（同名跨國時多個）：取自素材列，沒有素材的地區不進字典
  const regions = new Map                ();
  for (const p of places) {
    if (p.region === '多處') continue;
    const k = norm(p.region), key = `${p.country}/${p.metro}/${p.region}`;
    const list = regions.get(k) ?? [];
    if (!list.some((a) => a.key === key)) list.push({ key, region: p.region, country: p.country });
    regions.set(k, list);
  }
  const area = meta.areaNames.map(norm);
  const dict              = [];
  for (const [k, as] of regions) dict.push({ term: k, type: 'area', label: as[0] .region, areas: as });
  // 整圈代稱（東京、富士）縮到整圈；同地異寫（渋谷）當那個地區
  for (const [a, zones] of Object.entries(meta.zoneAliases)) {
    const n = norm(a);
    if (regions.has(n)) continue;
    const wide = zones.length > 1 || area.some((x) => x.includes(n));
    const hit = wide ? undefined : [...regions.entries()].find(([k]) => k.includes(n) || n.includes(k));
    dict.push(hit ? { term: n, type: 'area', label: hit[1][0] .region, areas: hit[1] } : { term: n, type: 'scope', label: a, zones });
  }
  for (const k of meta.kinds) {
    for (const a of new Set([k.name, ...(meta.kindAliases[k.code] ?? [])])) {
      dict.push({ term: norm(a), type: 'kind', label: k.name, code: k.code, single: [...a].length === 1 });
    }
  }
  for (const m of Object.keys(MEAL_MINUTE)) dict.push({ term: m, type: 'meal', label: m });
  for (const t of meta.tags) dict.push({ term: norm(t.slice(1)), type: 'tag', label: t });
  dict.sort((a, b) => b.term.length - a.term.length);

  /** 店名（含原名）→ 那幾筆；跟地區、型別、標籤同名的不收，那些字照原本的意思 */
  const byName = new Map                      ();
  for (const p of places) {
    for (const n of new Set([norm(p.name).trim(), norm(p.local).trim()])) {
      if (n && !dict.some((d) => d.term === n)) byName.set(n, [...(byName.get(n) ?? []), p]);
    }
  }

  function stripStops(w        , kinds             )         {
    let s = w;
    for (let again = true; again && s; ) {
      again = false;
      for (const t of STRIP) {
        if (s.startsWith(t)) { const k = VERB_KIND[t]; if (k) kinds.add(k); s = s.slice(t.length); again = true; break; }
        if (s.endsWith(t) && s.length > t.length) { const k = VERB_KIND[t]; if (k) kinds.add(k); s = s.slice(0, -t.length); again = true; break; }
      }
    }
    return s;
  }

  /** 順序有依賴：有形狀的（座標、索引值、時刻）先拿，再字典最長比對，剩下才是關鍵字 */
  function parse(input        )                                    {
    let s = ` ${input.normalize('NFKC')} `;
    const q        = {
      areas: [], scope: null, kinds: new Set(), tags: new Set(), open: false, minStars: 0,
      ids: [], words: [], whole: norm(input).trim(),
      dayOff: null, minute: null, presetMinute: null, nextDay: false, ambig: null,
    };
    const tokens          = [];
    const tok = (type           , label        , raw        ) => { const t = { type, label, raw: raw.trim() }; tokens.push(t); return t; };
    /** fn 回 false＝不算，原文留著 */
    const take = (re        , fn                                         ) => {
      let out = '', last = 0;
      for (const m of s.matchAll(re)) {
        const ok = fn(m) !== false;
        out += s.slice(last, m.index) + (ok ? ' ' : m[0]);
        last = (m.index ?? 0) + m[0].length;
      }
      s = out + s.slice(last);
    };
    const g = (m                  , i        ) => m[i] ?? '';

    // 整串就是店名：不拆（「築地場外市場」會被拆成地區、關鍵字、標籤，反而找不到）；同名的一起列
    const same = byName.get(q.whole);
    if (same) {
      q.ids = same.map((p) => p.id);
      return { query: q, tokens: [{ type: 'id', label: same[0] .name, raw: input.trim() }] };
    }

    // 座標（「緯度, 經度」，小數三位以上，免得「1.5 3」被當位置）→ 最近的地區中心；標籤寫出對到哪裡，貼錯看得出來
    take(/(-?\d{1,2}\.\d{3,})\s*[,，]\s*(-?\d{1,3}\.\d{3,})/g, (m) => {
      const lat = Number(g(m, 1)), lng = Number(g(m, 2));
      if (Math.abs(lat) > 90 || Math.abs(lng) > 180) return false;
      let best                     = null, bd = Infinity;
      for (const c of centers) { const d = haversine({ lat, lng }, c); if (d < bd) { bd = d; best = c; } }
      if (!best) { tok('hint', '還沒有地區中心可以對，改打地區名', m[0]); return; }
      q.areas = [{ key: `${best.country}/${best.metro}/${best.region}`, region: best.region, country: best.country }];
      tok('area', bd > 20000 ? `${best.region}（最近的地區，約 ${Math.round(bd / 1000)} 公里外）` : `${best.region}（座標附近）`, m[0]);
    });
    take(/\b([A-Za-z]{2}-[A-Za-z]{3}-[A-Za-z]{2}-\d{3})\b/g, (m) => {
      q.ids.push(g(m, 1).toUpperCase()); tok('id', g(m, 1).toUpperCase(), m[0]);
    });

    const PERIOD = '(上午|早上|中午|下午|傍晚|晚上|今晚|半夜|凌晨|深夜)?\\s*';
    const setClock = (per        , h        , mi        , raw        ) => {
      let hh = h;
      if (per === '今晚') q.dayOff = q.dayOff ?? 0;
      if (['下午', '傍晚', '晚上', '今晚'].includes(per) && hh < 12) hh += 12;
      if (per === '中午' && hh < 6) hh += 12;
      if (['半夜', '凌晨', '深夜'].includes(per) && hh === 12) hh = 24;
      if (['半夜', '深夜'].includes(per) && hh < 6) q.nextDay = true;
      q.minute = hh * 60 + mi;
      const t = tok('when', `${per}${pad(hh % 24)}:${pad(mi)}`, raw);
      if (!per && hh >= 1 && hh < 12) q.ambig = t;
    };
    take(/(\d{1,2})\s*(am|pm)\b/gi, (m) => {
      const h = (Number(g(m, 1)) % 12) + (g(m, 2).toLowerCase() === 'pm' ? 12 : 0);
      q.minute = h * 60; tok('when', `${pad(h)}:00`, m[0]);
    });
    take(new RegExp(`${PERIOD}(\\d{1,2}):(\\d{2})`, 'g'), (m) => {
      const h = Number(g(m, 2)), mi = Number(g(m, 3));
      if (h > 29 || mi > 59) return false;
      setClock(g(m, 1), h, mi, m[0]);
    });
    take(new RegExp(`${PERIOD}(\\d{1,2}|十[一二]?|[一二三四五六七八九])\\s*[點点時时](半|\\s*(\\d{1,2})\\s*分)?`, 'g'), (m) => {
      const h = /\d/.test(g(m, 2)) ? Number(g(m, 2)) : ZH_NUM[g(m, 2)];
      if (h === undefined || h > 24) return false;
      setClock(g(m, 1), h, g(m, 3) === '半' ? 30 : Number(g(m, 4) || 0), m[0]);
    });
    take(/大後天|後天|后天|明天|明日|今天|今日|今晚/g, (m) => {
      q.dayOff = DAY_WORD[m[0]] ?? 0;
      if (m[0] === '今晚' && q.minute === null) q.presetMinute = 1170;
      tok('when', m[0], m[0]);
    });
    take(/現在|now/gi, (m) => { tok('when', '現在', m[0]); });
    take(new RegExp(Object.keys(PERIOD_MINUTE).join('|'), 'g'), (m) => {
      if (q.minute === null) q.presetMinute = PERIOD_MINUTE[m[0]] ?? null;
      tok('when', m[0], m[0]);
    });
    take(/★\s*([1-5])\s*(?:以上)?|([1-5])\s*★\s*(?:以上)?/g, (m) => {
      q.minStars = Number(g(m, 1) || g(m, 2)); tok('cond', `${'★'.repeat(q.minStars)} 以上`, m[0]);
    });
    take(/(★{1,5})\s*(?:以上)?/g, (m) => { q.minStars = g(m, 1).length; tok('cond', `${g(m, 1)} 以上`, m[0]); });
    take(/([1-5])\s*(?:顆)?星\s*(?:以上)?/g, (m) => { q.minStars = Number(g(m, 1)); tok('cond', `${'★'.repeat(q.minStars)} 以上`, m[0]); });
    take(/開著|營業中|有開|還開著|開門/g, (m) => { q.open = true; tok('cond', '開著', m[0]); });
    // 字典最長比對；同義字不短於字典命中時優先當關鍵字（`泡湯` 不要變成整個體驗類）
    for (const chunk of s.split(/\s+/).filter(Boolean)) {
      const n = norm(chunk.replace(/^#/, ''));
      let i = 0, buf = '';
      const flush = () => {
        const w = stripStops(buf, q.kinds);
        if (w) { q.words.push(w); tok('word', w, w); }
        buf = '';
      };
      while (i < n.length) {
        const hit = dict.find((d) => n.startsWith(d.term, i) && (!d.single || n.length === 1));
        const syn = [...SYN.keys()].find((w) => n.startsWith(w, i) && w.length >= 2 && w.length >= (hit?.term.length ?? 0));
        if (syn) { flush(); q.words.push(syn); tok('word', syn, syn); i += syn.length; continue; }
        if (!hit) { buf += n[i]; i++; continue; }
        flush();
        const raw = chunk.length === n.length ? chunk.slice(i, i + hit.term.length) : hit.term;
        if (hit.type === 'area' && hit.areas) {
          if (!q.areas.length) { q.areas = hit.areas; tok('area', hit.label, raw); } else { q.words.push(hit.term); tok('word', hit.label, raw); }
        } else if (hit.type === 'scope' && hit.zones) { q.scope = new Set(hit.zones); tok('scope', `只看 ${hit.label}`, raw); }
        else if (hit.type === 'kind' && hit.code) { q.kinds.add(hit.code); tok('kind', hit.label, raw); }
        else if (hit.type === 'meal') {
          q.kinds.add(MEAL_KIND);
          if (q.minute === null && q.presetMinute === null) q.presetMinute = MEAL_MINUTE[hit.label] ?? null;
          tok('when', `${hit.label}（${kindName.get(MEAL_KIND) ?? MEAL_KIND}）`, raw);
        } else if (hit.type === 'tag') { q.tags.add(hit.label); tok('tag', hit.label, raw); }
        i += hit.term.length;
      }
      flush();
    }
    return { query: q, tokens };
  }

  /** 沒寫日子也沒寫時刻＝`nowMs`；日期一律該國當地曆 */
  function momentOf(q       , nowMs        )         {
    const scoped = q.scope ? places.find((p) => q.scope .has(p.zone)) : undefined;
    const cc = q.areas[0]?.country ?? scoped?.country ?? Object.keys(meta.countries)[0] ?? 'JP';
    const now = localOf(nowMs, cc);
    if (q.dayOff === null && q.minute === null && q.presetMinute === null) return { ms: nowMs, cc, isNow: true, ...now };
    let day = now.day + (q.dayOff ?? 0);
    let minute = q.minute ?? q.presetMinute ?? now.minute;
    if (q.minute !== null && q.ambig && day === now.day && minute < now.minute - 30) {
      minute += 720;
      q.ambig.label = `${clock(minute)}（早上那個已過）`;
    }
    if (q.nextDay && q.dayOff === null) day += 1;
    if (minute >= 1440) { day += 1; minute -= 1440; }
    return { ms: msOf(day, minute, cc), cc, isNow: false, day, minute };
  }

  function judge(p            , ms        )         {
    const at = localOf(ms, p.country);
    const live = liveAt(p.open, at.day, at.minute);
    const j         = { p, day: at.day, minute: at.minute, live, cls: 'unk', rank: 4 };
    if (live.state === 'open') {
      const lastAt = live.lastAt ?? live.closesAt;
      if (at.minute >= lastAt) return { ...j, cls: 'shut', rank: 5 };
      const left = live.closesAt - at.minute;
      return { ...j, cls: left <= 60 ? 'soon' : 'open', rank: 0 };
    }
    if (live.state === 'closed') return live.opensAt !== null ? { ...j, cls: 'soon', rank: 3 } : { ...j, cls: 'shut', rank: 5 };
    return j;
  }

  const text = new Map(places.map((p) => [p.id, norm([p.name, p.local, p.tldr, p.tags.join(' '), p.region, p.addr, p.cost].join(' '))]         ));
  const wordHit = (p            , w        ) => (SYN.get(w) ?? [w]).some((a) => (text.get(p.id) ?? '').includes(a));

  /** 有地區只看那幾區，沒有就找全庫；0 筆時改比店名；排序：開著的先，同狀態星多的先 */
  function run(q       , nowMs        )            {
    const moment = momentOf(q, nowMs);
    const areaKeys = new Set(q.areas.map((a) => a.key));
    const all           = [];
    for (const p of places) {
      if (q.ids.length && !q.ids.includes(p.id)) continue;
      if (areaKeys.size && !areaKeys.has(`${p.country}/${p.metro}/${p.region}`)) continue;
      if (q.kinds.size && !q.kinds.has(p.kind)) continue;
      if (q.scope && !q.scope.has(p.zone)) continue;
      if (q.minStars && p.stars < q.minStars) continue;
      if (q.tags.size && ![...q.tags].every((t) => p.tags.includes(t))) continue;
      if (q.words.length && !q.words.every((w) => wordHit(p, w))) continue;
      all.push(judge(p, moment.ms));
    }
    if (!all.length && q.whole.length >= 2) {
      for (const p of places) if (norm(`${p.name}\n${p.local}`).includes(q.whole)) all.push(judge(p, moment.ms));
    }
    const counts = { open: 0, soon: 0, shut: 0, unk: 0 };
    for (const j of all) {
      if (j.rank === 0) counts.open++; else if (j.rank === 3) counts.soon++; else if (j.rank === 5) counts.shut++; else counts.unk++;
    }
    const shown = (q.open ? all.filter((j) => j.rank === 0) : all).sort((a, b) => a.rank - b.rank || b.p.stars - a.p.stars);
    return { moment, all, shown, counts };
  }

  function suggest(input        )               {
    const last = input.split(/\s+/).pop() ?? '';
    const n = norm(last.replace(/^#/, ''));
    if (!n) return [];
    const out               = [];
    for (const [k, as] of regions) {
      if (!(k.startsWith(n) || (n.length >= 2 && k.includes(n)))) continue;
      out.push({ group: '地區', type: 'area', text: as[0] .region, sub: as.map((a) => meta.countries[a.country] ?? a.country).join('、'), insert: as[0] .region });
    }
    for (const a of Object.keys(meta.zoneAliases)) if (norm(a).startsWith(n) && dict.some((d) => d.type === 'scope' && d.label === a)) out.push({ group: '範圍', type: 'scope', text: a, sub: '只看這一圈', insert: a });
    for (const t of meta.tags) if (norm(t.slice(1)).includes(n)) out.push({ group: '標籤', type: 'tag', text: t, sub: `${places.filter((p) => p.tags.includes(t)).length} 筆`, insert: t });
    for (const k of meta.kinds) if ([k.name, ...(meta.kindAliases[k.code] ?? [])].some((a) => norm(a).startsWith(n))) out.push({ group: '型別', type: 'kind', text: k.name, sub: '', insert: k.name });
    if (n.length >= 2) {
      for (const p of places) {
        if (out.length >= 14) break;
        if (!norm(p.name).includes(n) && !norm(p.local).includes(n)) continue;
        out.push({ group: '店', type: 'id', text: p.name, sub: `${kindName.get(p.kind) ?? p.kind}・${p.region}・看這一家`, insert: p.id });
      }
    }
    return out.slice(0, 12);
  }

  return { parse, run, suggest, momentOf, localOf, dayLabel, isoOfDay, patOn, kindName };
}

// 事件（值得專程去的事）的資料型別與類型字彙。零 import：這支會抹掉型別接進瀏覽器的 `search.js`。

                                                    
                                                     
                        
                         
                                           
                                           
                                          
                                  
                                         
                  
 
                          
                                                             
                                    
                            
                           
                           
                                     
                    
                                            
 
                          
                                
                                                           
                                                      
                    
                                             
 
                            
                     
                                          
                                       
                                                                                                                                                
                                   
                                                         
                                                        
                  
               
                  
                
                     
                            
                      
                              
                                 
                                              
                                            
                                                     
                     
                                                                     
                                                                 
                                                     
 
                                                                                                                                                      
                             
                             
                              
                                                       
                          
                   
                                      
 
const EVENT_TYPES = ['祭典', '燈飾煙火', '賞花賞葉', '冰雪', '藝文博覽', '吃的節慶', '自然奇景', '運動'];

                                                                                                                                                                                   
                                                     
/** 旅遊頁上的一件：時間軸的一片葉子、熱門清單的一列。sure＝有日期；沒有的（等下一屆、還沒公布）照片變灰 */
                                                                                 
/** year＝要寫出來的年份（「2028 年」），不用寫是空字串；going＝前面的月份已經放了、這個月還在辦的，to＝最後一天 */
                                                                                                                 
                                                                             
                                                                       
                                                                                                                                            
                                                                                                                       
/** guess＝往年時間，檔裡還沒加那一列就照最後辦的那一屆算 */
                                                                                                                                                              
/** p 是 null＝等下一屆，沒有日期可寫 */
                                                              

const DAY_MS = 86400000;
const LONG_DAYS = 30;
const FAR_DAYS = 180;
const HARD = '今年不好訂：';
const ONCE = '只辦一次';

const gapDays = (a        , b        ) => Math.round((Date.parse(b) - Date.parse(a)) / DAY_MS);
const shiftDay = (d        , n        ) => new Date(Date.parse(d) + n * DAY_MS).toISOString().slice(0, 10);
const byText = (a        , b        ) => (a < b ? -1 : a > b ? 1 : 0);
const monthNo = (d        ) => Number(d.slice(5, 7));
const shortDay = (d        ) => `${monthNo(d)}/${Number(d.slice(8, 10))}`;
const weekDay = (d        ) => `${shortDay(d)}（${'日一二三四五六'[new Date(Date.parse(d)).getUTCDay()]}）`;
const spanText = ([a, b]                  ) => (a === b ? weekDay(a) : `${weekDay(a)}–${weekDay(b)}`);
const spansText = (xs                    ) => xs.map(spanText).join('、');
const leftOf = (s         , today        ) => s.spans.filter((x) => x[1] >= today);
const lastDayOf = (s         ) => s.spans.at(-1) [1];
const kindsOf = (e           ) => new Set(e.named.map((n) => n.kind)).size;
/** 明年以後、又隔很久的日期前面加年份，免得看成最近的那一個 */
const yearOf = (day        , today        ) => (day.slice(0, 4) !== today.slice(0, 4) && gapDays(today, day) > FAR_DAYS ? `${day.slice(0, 4)}/` : '');
/** 碰到的月份，`YYYY-MM` */
function monthsIn(spans                    )           {
  const out = new Set        ();
  for (const [a, b] of spans) {
    for (let y = Number(a.slice(0, 4)), m = monthNo(a); ymText(y, m) <= b.slice(0, 7);) {
      out.add(ymText(y, m));
      if (++m > 12) { m = 1; y++; }
    }
  }
  return [...out];
}
const ymText = (y        , m        ) => `${y}-${String(m).padStart(2, '0')}`;

function taipeiDay(ms        )         {
  return new Date(ms + 8 * 3600000).toISOString().slice(0, 10);
}

function isEventId(s        )          {
  return /^[A-Z]{2}-[a-z0-9]+(-[a-z0-9]+)*$/.test(s);
}

/** 依屆由早到晚；推估一律不算進行中 */
function pickFrom(sessions           , today        )                {
  for (const y of [...new Set(sessions.map((s) => s.edition))].sort((a, b) => a - b)) {
    const rows = sessions.filter((s) => s.edition === y);
    const main = rows[0] , subs = rows.slice(1);
    let s                      = leftOf(main, today).length ? main : undefined;
    s ??= subs
      .filter((x) => x.state !== '推估' && leftOf(x, today).length && x.spans[0] [0] > main.spans[0] [0])
      .sort((a, b) => byText(leftOf(a, today)[0] [0], leftOf(b, today)[0] [0]))[0];
    if (!s) continue;
    const [from, to] = leftOf(s, today)[0] ;
    const on = s.state !== '推估' && from <= today;
    const others = on ? subs.filter((x) => x !== s && x.state !== '推估') : [];
    const live = others.filter((x) => x.spans.some(([a, b]) => a <= today && today <= b));
    const next = others.filter((x) => !live.includes(x) && leftOf(x, today).length)
      .map((x) => ({ name: x.name, day: leftOf(x, today)[0] [0] }))
      .sort((a, b) => byText(a.day, b.day))[0] ?? null;
    const long = on && gapDays(today, to) >= LONG_DAYS;
    return { s, main: s === main, from, to, on, long, key: long ? shiftDay(to, -LONG_DAYS) : from, now: live.map((x) => x.name), next };
  }
  return null;
}

function pickSession(e           , today        )                {
  return pickFrom(e.sessions, today);
}

/** 維基百科幾種語言、推薦幾類，過一項就算夠有名 */
const FAMOUS_WIKI = 8, FAMOUS_KINDS = 3;

function isYearly(e           )          {
  const n = /^每 ?(\d+) ?年/.exec(e.rhythm)?.[1];
  return e.rhythm !== ONCE && (n === undefined || n === '1');
}

/** 結束後的去留：每年都辦又夠有名的留著等下一屆，其他的收掉；手動寫的優先 */
function fateOf(e           )                                 {
  if (e.fate !== '自動') return { keep: e.fate === '留', why: `手動寫「${e.fate}」` };
  if (!isYearly(e)) return { keep: false, why: e.rhythm === ONCE ? ONCE : '不是每年都辦' };
  const kinds = kindsOf(e);
  const keep = e.wiki >= FAMOUS_WIKI || kinds >= FAMOUS_KINDS;
  return { keep, why: `${keep ? '' : '不夠有名：'}維基百科 ${e.wiki} 種語言、推薦 ${kinds} 類` };
}

/** 已經結束的最後一屆；還沒有就 null。只有往年時間、始終沒公布日期的那一屆，有別屆時不算 */
function lastOver(e           , today        )                                          {
  const over = [...new Set(e.sessions.map((s) => s.edition))].sort((a, b) => b - a).flatMap((edition) => {
    const rows = e.sessions.filter((s) => s.edition === edition), main = rows[0] ;
    // 主場次開始前就開始的附屬場次不決定這一屆何時結束，跟 `pickFrom()` 同一套
    const end = rows.filter((s) => s === main || (s.state !== '推估' && s.spans[0] [0] > main.spans[0] [0])).map(lastDayOf).sort().at(-1) ;
    return end < today ? [{ edition, end, guess: main.state === '推估' }] : [];
  });
  const hit = over.find((x) => !x.guess) ?? over[0];
  return hit ? { edition: hit.edition, end: hit.end } : null;
}

/** dated＝有日期（還沒辦過、只有往年時間的也算）；waiting＝辦完了，留著等下一屆；over＝辦完了，照規則要收掉 */
function eventState(e           , today        )                               {
  const p = pickSession(e, today);
  if (p && (p.s.state !== '推估' || !lastOver(e, today))) return 'dated';
  return fateOf(e).keep ? 'waiting' : 'over';
}

/** 有日期、沒暫停的，不看幾天後 */
function liveItems(d            , today        )             {
  return d.events.flatMap((e) => {
    if (e.paused || eventState(e, today) !== 'dated') return [];
    return [{ e, p: pickSession(e, today)  }];
  }).sort((a, b) => byText(a.e.id, b.e.id));
}

/** 同一國最多連續 2 件；`before`＝已經排在前面的，連續件數從那裡算起 */
function spread(rows            , before             = [])             {
  const pool = [...rows], out = [...before];
  while (pool.length) {
    const a = out.at(-1)?.e.country, b = out.at(-2)?.e.country;
    const i = a !== undefined && a === b ? pool.findIndex((x) => x.e.country !== a) : 0;
    out.push(pool.splice(Math.max(i, 0), 1)[0] );
  }
  return out;
}

/** 熱門程度：推薦類數多的先，同級照日期；不好訂的往後，正在進行的放最後 */
function ranked(items            )             {
  const guess = (x          ) => x.p.s.state === '推估';
  const running = items.filter((x) => x.p.on && !x.p.long).sort((a, b) => byText(b.p.to, a.p.to));
  const wait = items.filter((x) => !x.p.on || x.p.long)
    .sort((a, b) => Number(guess(a)) - Number(guess(b)) || byText(a.p.key, b.p.key));
  const hard = wait.filter((x) => x.e.tip.startsWith(HARD));
  const rest = wait.filter((x) => !hard.includes(x));
  // 推估的接在後面另套，不會被同國規則拉到有日期的前面
  const order = (xs            ) => spread(xs.filter(guess), spread(xs.filter((x) => !guess(x))));
  return [...order(rest.filter((x) => kindsOf(x.e) >= FAMOUS_KINDS)), ...order(rest.filter((x) => kindsOf(x.e) < FAMOUS_KINDS)), ...hard, ...running];
}

function rankEvents(d            , today        , type         )             {
  return ranked(liveItems(d, today).filter((x) => !type || x.e.types.includes(type)));
}

/** 辦完了、留著等下一屆的 */
function waitingEvents(d            , today        )              {
  return d.events.flatMap((e) => (e.paused || eventState(e, today) !== 'waiting' ? [] : [e])).sort((a, b) => byText(a.id, b.id));
}

function rankTypes(d            , today        )           {
  const has = new Set([...liveItems(d, today).map((x) => x.e), ...waitingEvents(d, today)].flatMap((e) => e.types));
  return EVENT_TYPES.filter((t) => has.has(t));
}

/** `2027-03-21`–… → 「3 月下旬」；只看開頭那一旬 */
function thirdText([a, b]                  )         {
  const m = `${monthNo(a)} 月`;
  const day = Number(a.slice(8, 10));
  if (day === 1 && Number(b.slice(8, 10)) > 20) return a.slice(0, 7) === b.slice(0, 7) ? m : `${m}到 ${monthNo(b)} 月`;
  return m + (day === 1 ? '上旬' : day === 11 ? '中旬' : '下旬');
}

/** 頭尾兩旬都寫：「3 月中旬到 4 月上旬」；同月的月份只寫一次 */
function roughText([a, b]                  )         {
  const day = Number(b.slice(8, 10));
  const sameMonth = a.slice(0, 7) === b.slice(0, 7);
  if (a.endsWith('-01') && day > 20) return sameMonth ? `${monthNo(a)} 月` : `${monthNo(a)} 月到 ${monthNo(b)} 月`;
  const tail = `${monthNo(b)} 月${day === 10 ? '上旬' : day === 20 ? '中旬' : '下旬'}`;
  const head = `${monthNo(a)} 月${['上旬', '中旬', '下旬'][Math.floor(Number(a.slice(8, 10)) / 10)]}`;
  if (head === tail) return head;
  return `${head}到${sameMonth ? tail.split(' 月')[1] : ` ${tail}`}`;
}

/** 最後辦過的那一屆的主場次 */
const lastMain = (e           , today        )                      => {
  const last = lastOver(e, today)?.edition;
  return e.sessions.find((s) => s.edition === last);
};
/** 往年大約什麼時候：檔裡有往年時間就照那一列，沒有就把最後辦的那一屆換算成旬 */
function usualText(e           , today        )         {
  const p = pickSession(e, today);
  if (p) return `往年 ${roughText(p.s.spans[0] )}`;
  const s = lastMain(e, today) , [a, b] = [s.spans[0] [0], lastDayOf(s)];
  const third = (d        ) => Math.min(2, Math.floor((Number(d.slice(8, 10)) - 1) / 10));
  return `往年 ${roughText([`${a.slice(0, 8)}${['01', '11', '21'][third(a)]}`, `${b.slice(0, 8)}${['10', '20', '28'][third(b)]}`])}`;
}

const statePrefix = (s         ) => (s.state === '預測' ? '預測 ' : s.state === '待官方' ? '暫定 ' : '');

function whenText(p        , today        , breaks                      )         {
  const { s, from, to } = p;
  if (s.state === '推估') return `往年 ${thirdText(s.spans[0] )}，${s.edition} 年未公布，先別訂機票`;
  const left = leftOf(s, today);
  const rest = left.slice(1);
  if (p.on) {
    const tail = rest.length ? `，之後還有 ${spansText(rest)}` : '';
    if (from === to) return `就是今天${tail || (s.spans.length > 1 ? '，最後一場' : '')}`;
    if (to === today) return (rest.length ? '這一段只到今天' : '只到今天') + tail;
    return `${p.long ? '已開始' : `${statePrefix(s)}正在進行`}，到 ${weekDay(to)}${tail}`;
  }
  return `${statePrefix(s)}${yearOf(from, today)}${spansText(left)}・${gapDays(today, from)} 天後${breakText(p, today, breaks, '・')}`;
}

/** 「・碰上春節連假」：重疊兩天以上，單日的在連假裡就算；超過 30 天的只看最推薦的那幾天 */
function breakText(p        , today        , breaks                      , lead        )         {
  const days = gapDays(p.from, p.to) + 1 > LONG_DAYS ? p.s.best : leftOf(p.s, today);
  const hit = breaks.find((k) => days.some(([a, b]) => {
    const lo = a > k.from ? a : k.from, hi = b < k.to ? b : k.to;
    return gapDays(lo, hi) + 1 >= (a === b ? 1 : 2);
  }));
  return hit ? `${lead}碰上${hit.name || '台灣'}連假` : '';
}

const endsDay = (b         ) => b.ends.slice(0, 10).replaceAll('/', '-');

function tipText(e           , today        )         {
  const checks = e.book.filter((b) => b.must && endsDay(b) >= today).map((b) => b.checked).sort();
  const last = checks.at(-1);
  if (!e.tip || !last) return '';
  return gapDays(last, today) > 30 ? '要先訂位或買票，狀況超過 30 天沒查，請看官方頁' : `${e.tip}（${shortDay(last)} 查）`;
}

function noteText(e           , p        , today        )         {
  if (e.doubt) return `日期 ${shortDay(e.doubt)} 起沒能再確認，出發前看官方頁`;
  const more = [p.now.length ? `今天有${p.now.join('、')}` : '', p.next ? `接下來 ${p.next.name} ${weekDay(p.next.day)}` : ''].filter(Boolean);
  if (more.length) return more.join('；');
  const best = p.s.best.at(-1);
  return best && best[1] < today ? '' : p.s.note;
}

function eventLines(e           , p        , today        , breaks                      )             {
  return { when: (p.main ? '' : `${p.s.name}　`) + whenText(p, today, breaks), note: noteText(e, p, today), tip: tipText(e, today) };
}

// ── 旅遊頁：時間軸、熱門清單 ──
const UNSURE = '日期沒能再確認';
const dated = ({ e, p }          , today        , breaks                      )       => {
  const { s, from, to, on } = p;
  if (s.state === '推估') return { e, sure: false, when: usualText(e, today), side: '日期還沒公布' };
  const left = leftOf(s, today), end = lastDayOf(s), pre = (p.main ? '' : `${s.name}　`) + statePrefix(s);
  if (on) return { e, sure: true, when: left.length > 1 ? `${pre}今天有，最後一天 ${shortDay(end)}` : to === today ? `${pre}只到今天` : `${pre}正在進行，到 ${shortDay(to)}`, side: e.doubt && UNSURE };
  const days = left.length > 1 ? `${shortDay(from)}–${shortDay(end)} 之間 ${left.reduce((n, [a, b]) => n + gapDays(a, b) + 1, 0)} 天` : from === to ? weekDay(from) : `${weekDay(from)}–${shortDay(to)}`;
  return { e, sure: true, when: pre + yearOf(from, today) + days, side: `${gapDays(today, from)} 天後${e.doubt ? `，${UNSURE}` : breakText(p, today, breaks, '，')}` };
};
const awaiting = (e           , today        )       => ({ e, sure: false, when: usualText(e, today), side: '下一屆日期還沒公布' });

/** 等下一屆的放哪一天：往年時間那一列；沒有就是最後辦的那一屆的隔年同一天，過了再隔一年 */
function awaitedDay(e           , today        )         {
  const p = pickSession(e, today);
  if (p) return p.from;
  const last = lastMain(e, today) .spans[0] [0];
  let y = Number(last.slice(0, 4)) + 1;
  while (`${y}${last.slice(4, 7)}` < today.slice(0, 7)) y++;
  return `${y}${last.slice(4)}`;
}

/** 時間軸：這個月起 12 個月，沒有事的月份也列；更後面的只列有事的月份。一件只放一次，已經開始的放這個月 */
function timeline(d            , today        , type         )                  {
  const now = today.slice(0, 7), y0 = Number(now.slice(0, 4)), m0 = monthNo(now);
  const rows = [
    ...liveItems(d, today).map((x) => ({ x: dated(x, today, d.breaks), day: x.p.from, on: x.p.on, to: x.p.to, spans: x.p.s.state === '推估' ? [] : leftOf(x.p.s, today) })),
    ...waitingEvents(d, today).map((e) => ({ x: awaiting(e, today), day: awaitedDay(e, today), on: false, to: '', spans: []                       })),
  ].filter(({ x }) => !type || x.e.types.includes(type)).map((r) => ({ ...r, ym: r.day < today ? now : r.day.slice(0, 7) }))
    .sort((a, b) => Number(b.on) - Number(a.on) || (a.on ? byText(a.to, b.to) : byText(a.day, b.day)) || Number(b.x.sure) - Number(a.x.sure) || byText(a.x.e.id, b.x.e.id));
  const year = Array.from({ length: 12 }, (_, i) => ymText(y0 + Math.floor((m0 - 1 + i) / 12), ((m0 - 1 + i) % 12) + 1));
  const later = [...new Set(rows.map((r) => r.ym))].filter((ym) => ym > year[11] ).sort();
  return [...year, ...later].map((ym, i) => ({
    ym, year: i && (ym.endsWith('-01') || i > 11) ? `${ym.slice(0, 4)} 年` : '',
    items: rows.filter((r) => r.ym === ym).map((r) => r.x),
    going: rows.filter((r) => r.ym < ym && monthsIn(r.spans).includes(ym)).map((r) => ({ e: r.x.e, to: shortDay(r.spans.at(-1) [1]) })),
  }));
}

/** 熱門清單：有日期的照 `rankEvents()`，等下一屆的接在後面 */
function hotList(d            , today        , type         )         {
  const rest = waitingEvents(d, today).filter((e) => !type || e.types.includes(type)).sort((a, b) => kindsOf(b) - kindsOf(a) || b.wiki - a.wiki);
  return [...rankEvents(d, today, type).map((x) => dated(x, today, d.breaks)), ...rest.map((e) => awaiting(e, today))];
}

/** 全球：一國一組，件數多的在前、同件數照最近的一件；一國裡有日期的在前，照日期 */
function countries(d            , today        , type         )                  {
  const by = new Map                       ();
  for (const x of timeline(d, today, type).flatMap((m) => m.items)) {
    const c = by.get(x.e.cc) ?? { cc: x.e.cc, country: x.e.country, items: [] };
    by.set(x.e.cc, c); c.items.push(x);
  }
  for (const c of by.values()) c.items.sort((a, b) => Number(b.sure) - Number(a.sure));
  return [...by.values()].sort((a, b) => b.items.length - a.items.length);
}

const MONTH_ZH = ['一', '二', '三', '四', '五', '六', '七', '八', '九', '十', '十一', '十二'];

/** 拆成詞；「2月份」「2月底」「2月中旬」當「2月」；月份一律 `N月`。國字只有緊接「月」才換，「十分」「六義園」不動 */
function searchWords(q        )           {
  return q.replace(/(十二|十一|十|[一二三四五六七八九])\s*月/g, (_, z        ) => `${MONTH_ZH.indexOf(z) + 1}月`)
    .replace(/(\d{1,2})\s*月(?:[上中下]旬|[份初中底])?/g, (_, n        ) => ` ${Number(n)}月 `)
    .split(/\s+/).filter(Boolean);
}

/** 還沒過的場次落在哪幾個月；都過了（等下一屆、還沒加往年時間）就看最後一屆 */
function monthsOf(e           , today        )              {
  const left = e.sessions.flatMap((s) => leftOf(s, today));
  const last = lastOver(e, today)?.edition;
  return new Set(monthsIn(left.length ? left : e.sessions.filter((s) => s.edition === last).flatMap((s) => s.spans)).map((ym) => `${monthNo(ym)}月`));
}

/** 每個詞都要符合；只有一句話符合的排在後面，等下一屆的再後面 */
function searchEvents(d            , today        , q        , norm                       )               {
  const words = searchWords(norm(q));
  if (!words.length) return [];
  const match =                             (xs     )                         => {
    const head      = [], line      = [];
    for (const x of xs) {
      const { e } = x;
      const text = norm([e.name, e.local, ...e.aka, e.place, e.country, ...e.types, ...e.sessions.map((s) => s.name)].join('\n'));
      const more = norm(e.line);
      const months = monthsOf(e, today);
      const all = (hit                        ) => words.every((w) => (/^\d{1,2}月$/.test(w) ? months.has(w) : hit(w)));
      if (all((w) => text.includes(w))) head.push(x);
      else if (all((w) => text.includes(w) || more.includes(w))) line.push(x);
    }
    return [head, line];
  };
  return [...match(liveItems(d, today)).flatMap(ranked), ...match(waitingEvents(d, today).map((e) => ({ e, p: null }))).flat()];
}

function overlapEvents(d            , e           , today        )             {
  const mine = pickSession(e, today);
  if (!mine || mine.s.state === '推估') return [];
  const spans = leftOf(mine.s, today);
  const hits = liveItems(d, today).filter((x) => x.e.id !== e.id && x.e.country === e.country && x.p.s.state !== '推估'
    && leftOf(x.p.s, today).some(([a, b]) => spans.some(([c, f]) => a <= f && c <= b)));
  return ranked(hits).slice(0, 3);
}

const endOf = (xs           , edition        ) => xs.filter((s) => s.edition === edition).map(lastDayOf).sort().at(-1) ;
const endedText = (end        , today        ) => `${end.slice(0, 4) === today.slice(0, 4) ? '今年' : `${end.slice(0, 4)} 年`}已結束`;
const lastEdition = (xs           ) => Math.max(...xs.map((s) => s.edition));

function viewEvent(e                         , today        )            {
  if (e.paused) {
    // 這一屆＝查證停辦那天還沒結束的最早一屆
    const { checked } = e.paused;
    const edition = Math.min(...e.sessions.filter((s) => lastDayOf(s) >= checked).map((s) => s.edition), lastEdition(e.sessions));
    const end = endOf(e.sessions, edition);
    return today <= end ? { kind: 'paused' } : { kind: 'ended', text: endedText(end, today) };
  }
  const p = pickSession(e, today);
  const state = eventState(e, today);
  if (state === 'dated') return { kind: 'live', p: p  };
  const last = lastOver(e, today) ;
  if (state === 'waiting') return { kind: 'waiting', text: `${last.edition} 年這一屆已經結束，查到新日期會更新`, guess: usualText(e, today) };
  if (e.rhythm === ONCE) return { kind: 'ended', text: '已結束，只辦這一次' };
  return { kind: 'ended', text: endedText(last.end, today) + (e.rhythm ? `・${e.rhythm}` : '') };
}

function opensText(b         )         {
  const m = /^\d{4}\/(\d{2})(?:\/(\d{2})( \d{2}:\d{2})?)?$/.exec(b.opens);
  if (b.state !== '未開賣' || !m) return '';
  return m[2] ? `${Number(m[1])}/${Number(m[2])}${m[3] ?? ''} 開賣` : `${Number(m[1])} 月開賣`;
}

function bookViews(e           , today        )             {
  return e.book.filter((b) => endsDay(b) >= today).map((b) => {
    const link = !b.url || b.state === '沒了' ? '' : b.state === '買得到' || b.state === '快賣完' ? '去訂' : '看官方頁';
    return { must: b.must, item: b.item, state: b.state, opens: opensText(b), note: b.note, url: b.url, link };
  });
}

const BASIS                         = { 主辦: '主辦公布', 觀光單位: '觀光單位公布', 政府: '政府公布', 氣象: '氣象單位預測', 其他: '非官方來源' };

function sessionViews(e           , today        )                {
  const p = pickSession(e, today);
  const edition = p && eventState(e, today) === 'dated' ? p.s.edition : lastOver(e, today) .edition;
  return e.sessions.filter((s) => s.edition === edition).map((s) => sessionView(s, s.name, today));
}
const sessionView = (s         , name        , today        )              => ({
  name,
  when: s.state === '推估' ? `往年 ${roughText(s.spans[0] )}` : statePrefix(s) + yearOf(s.spans[0] [0], today) + spansText(s.spans),
  basis: s.state === '推估' ? '往年的日期' : BASIS[s.by] ?? '',
  note: s.note, srcs: s.srcs, checked: s.checked,
});

/** 歷屆日期：辦過的每一屆的主場次，新到舊 */
function pastViews(e           , today        )                {
  return mainSessions(e).filter((s) => s.state !== '推估' && lastDayOf(s) < today).reverse().map((s) => sessionView(s, `${s.edition} 年`, today));
}
/** 每一屆的第一列，由早到晚 */
const mainSessions = (e           ) => [...new Set(e.sessions.map((s) => s.edition))].sort((a, b) => a - b).map((y) => e.sessions.find((s) => s.edition === y) );

/** 12 格月份條要標的月份：這一屆的主場次；等下一屆的用往年時間 */
function yearMonths(e           , today        )           {
  const edition = pickSession(e, today)?.s.edition ?? lastOver(e, today) .edition;
  return [...new Set(monthsIn(mainSessions(e).find((s) => s.edition === edition) .spans).map(monthNo))].sort((a, b) => a - b);
}

function updatedLine(d            , today        )         {
  if (!d.updated) return '';
  return gapDays(d.updated, today) > 45 ? '推薦超過 45 天沒更新，出發前請看官方頁' : `推薦更新於 ${shortDay(d.updated)}`;
}

window.AIR.trip = { createSearch, clock, norm, taipeiDay, isEventId, rankEvents, rankTypes, timeline, hotList, countries, eventLines, searchEvents, overlapEvents, viewEvent, yearMonths, bookViews, sessionViews, pastViews, updatedLine };
})();
