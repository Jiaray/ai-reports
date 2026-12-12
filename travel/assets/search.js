/* 產生檔：trip-materials `npm run site -- --data`（src/site/atlas/status.ts、query.ts 抹型別），不手改。 */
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
// 不估交通：開不開照查的那一刻判，起點只用來篩範圍、排遠近。
// 無 DOM、只 import `status.ts`（`atlas.ts` 抹型別接成網站的 `travel/assets/search.js`）；畫面在 ai-reports 的 `travel/assets/travel.js`。
// 封閉字彙一律從資料來；這裡只寫搜尋手感（同義字、新字體、語助詞、預設時刻），不是事實。


                             
                                          
                                                                              
                         
               
                               
                                         
                         
                  
                                                                                                      
                 
                                 
                     
                  
               
 

                              
                                                                        
                    
                 
                                       
                 
 

                            
                           
                              
                                                         
                             
                                    
                                               
                 
                                        
              
                 
                  
                                        
                                     
                      
 

                                                                                            

/** `hint`：讀不懂、要人換寫法的段，只提醒不篩 */
                                                                                                                
/** `raw`＝原文那段，點 × 時從搜尋列移除 */
                                                                      

                        
                             
                            
                                        
                                                
                        
                                 
                                                                                                    
                                                                       
                              
                      
 

                         
                
                                       
                        
                        
                              
             
                                      
                                        
                                                      
               
                              
 

                                                                                               
                            
                                                 
                                                                    
                       
                 
                           
 
                                                                                                         

const DAY = 86400000;
const WD = '日一二三四五六';
const pad = (n        ) => String(n).padStart(2, '0');

function clock(m        )         {
  if (m === 1440) return '24:00';
  const over = m >= 1440;
  const x = over ? m - 1440 : m;
  return `${over ? '翌 ' : ''}${pad(Math.floor(x / 60))}:${pad(x % 60)}`;
}

function distLabel(m        )         {
  return m < 1000 ? `${Math.round(m / 10) * 10} m` : `${(m / 1000).toFixed(m < 10000 ? 1 : 0)} km`;
}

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
const STOP = ['哪裡', '哪裏', '什麼', '推薦', '可以', '一下', '一點', '地方', '東西', '出發', '的', '有', '想', '要', '去', '找', '哪', '還', '我', '好', '家', '間', '嗎', '呢', '啊', '和', '跟', '或', '也', '都', '再', '先', '能', '會', '可', '店', '看'];
/** 「想吃拉麵」＝美食裡找拉麵 */
const VERB_KIND                         = { 吃: 'FD', 喝: 'FD', 買: 'SH', 逛: 'SH' };
const STRIP = [...STOP, ...Object.keys(VERB_KIND)].sort((a, b) => b.length - a.length);
const ZH_NUM                         = { 一: 1, 二: 2, 三: 3, 四: 4, 五: 5, 六: 6, 七: 7, 八: 8, 九: 9, 十: 10, 十一: 11, 十二: 12 };
const WD_ZH                         = { 日: 0, 天: 0, 一: 1, 二: 2, 三: 3, 四: 4, 五: 5, 六: 6 };
const WD_JP                         = { 日: 0, 月: 1, 火: 2, 水: 3, 木: 4, 金: 5, 土: 6 };
const DAY_WORD                         = { 今天: 0, 今日: 0, 今晚: 0, 明天: 1, 明日: 1, 後天: 2, 后天: 2, 大後天: 3 };

                                                                                                                                                                                

function createSearch(data           ) {
  const { places, origins, meta } = data;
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
  const wdOf = (day        ) => new Date(START + day * DAY).getUTCDay();
  const dayLabel = (day        ) => { const d = new Date(START + day * DAY); return `${d.getUTCMonth() + 1}/${d.getUTCDate()}（${WD[d.getUTCDay()]}）`; };
  const isoOfDay = (day        ) => new Date(START + day * DAY).toISOString().slice(0, 10);

  const regions = new Map                     ();
  for (const o of origins) {
    if (o.place) continue;
    const k = norm(o.label);
    const prev = regions.get(k);
    if (!prev || (prev.count ?? 0) < (o.count ?? 0)) regions.set(k, o);
  }
  const area = meta.areaNames.map(norm);
  const dict              = [];
  for (const [k, o] of regions) dict.push({ term: k, type: 'origin', label: o.label, origin: o });
  // 整圈代稱（東京、富士）只縮範圍；同地異寫（渋谷）當起點
  for (const [a, zones] of Object.entries(meta.zoneAliases)) {
    const n = norm(a);
    if (regions.has(n)) continue;
    const wide = zones.length > 1 || area.some((x) => x.includes(n));
    const hit = wide ? undefined : [...regions.entries()].find(([k]) => k.includes(n) || n.includes(k));
    dict.push(hit ? { term: n, type: 'origin', label: hit[1].label, origin: hit[1] } : { term: n, type: 'scope', label: a, zones });
  }
  for (const k of meta.kinds) {
    for (const a of new Set([k.name, ...(meta.kindAliases[k.code] ?? [])])) {
      dict.push({ term: norm(a), type: 'kind', label: k.name, code: k.code, single: [...a].length === 1 });
    }
  }
  for (const m of Object.keys(MEAL_MINUTE)) dict.push({ term: m, type: 'meal', label: m });
  for (const t of meta.tags) dict.push({ term: norm(t.slice(1)), type: 'tag', label: t });
  dict.sort((a, b) => b.term.length - a.term.length);

  /** 先全等再部分比對：店名常含地區名（`… 河口湖店`），先比部分會落到地區中心 */
  function findOrigin(text        )                     {
    const n = norm(text.trim());
    if (!n) return null;
    const exact = regions.get(n) ?? origins.find((o) => o.place && (o.place.toLowerCase() === n || norm(o.label) === n));
    if (exact) return exact;
    for (const [k, o] of regions) if (k.includes(n)) return o;
    const shop = origins.find((o) => o.place && (norm(o.label).includes(n) || norm(o.sub).includes(n)));
    if (shop) return shop;
    for (const [k, o] of regions) if (n.includes(k)) return o;
    return null;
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

  /** 順序有依賴：有形狀的（座標、索引值、時刻、日期、距離）先拿，再拆「在 X／X 附近」，再字典最長比對，剩下才是關鍵字 */
  function parse(input        )                                    {
    let s = ` ${input.normalize('NFKC')} `;
    const q        = {
      origin: null, scope: null, kinds: new Set(), tags: new Set(), open: false, fit: false, minStars: 0,
      radius: null, ids: [], words: [],
      absDay: null, dayOff: null, weekday: null, nextWeek: false, minute: null, presetMinute: null, nextDay: false, ambig: null,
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

    /** 國家（時區）跟最近的地區中心；標籤寫出在哪附近，貼錯看得出來 */
    const coordOrigin = (lat        , lng        , raw        )          => {
      if (!Number.isFinite(lat) || !Number.isFinite(lng) || Math.abs(lat) > 90 || Math.abs(lng) > 180) return false;
      let best                     = null, bd = Infinity;
      for (const o of origins) if (!o.place) { const d = haversine({ lat, lng }, o); if (d < bd) { bd = d; best = o; } }
      const at = `${lat.toFixed(4)}, ${lng.toFixed(4)}`;
      q.origin = { label: best && bd < 3000 ? `${best.label}附近（座標）` : at, sub: best ? `座標 ${at}・最近的地區是 ${best.label}（${distLabel(bd)}）` : `座標 ${at}`, lat, lng, country: best?.country ?? 'JP' };
      tok('origin', q.origin.label, raw);
      return true;
    };
    // 地點 !3d!4d 優先於畫面中心 @；短網址（maps.app.goo.gl）要連網才展得開，只能提醒改貼座標
    take(/(?:https?:\/\/|geo:)\S+/gi, (m) => {
      let u = m[0].replace(/\+/g, ' ');
      try { u = decodeURIComponent(u); } catch { /* 壞編碼照原文比 */ }
      const c = /!3d(-?\d+\.\d+)!4d(-?\d+\.\d+)/.exec(u)
        ?? /[?&](?:ll|q|query|sll|center|destination|daddr|coordinate)=(-?\d+\.\d+)\s*,\s*(-?\d+\.\d+)/i.exec(u)
        ?? /@(-?\d+\.\d+),(-?\d+\.\d+)/.exec(u)
        ?? /^geo:(-?\d+\.\d+),(-?\d+\.\d+)/i.exec(u);
      if (!c || !coordOrigin(Number(c[1]), Number(c[2]), m[0])) tok('hint', '這個網址讀不出座標：在地圖上長按、複製座標貼上', m[0]);
    });
    // 度分秒（35°41'22.6"N、35°41′22″ N、北緯 35°41′22″、35.6896° N）；經度在前就對調。NFKC 把 ″ 拆成 ′′，故秒號也認 ′′
    const HEMI_PRE = String.raw`(北緯|南緯|東經|西經|[NSEW北南東西])?\s*`;
    const DEG = String.raw`(\d{1,3}(?:\.\d+)?)\s*[°˚∘]\s*(?:(\d{1,2}(?:\.\d+)?)\s*['′]\s*)?(?:(\d{1,2}(?:\.\d+)?)\s*(?:["″]|′′|'')\s*)?`;
    const HEMI_POST = '(北緯|南緯|東經|西經|[NSEW北南東西])?';
    const ONE = `${HEMI_PRE}${DEG}${HEMI_POST}`;
    take(new RegExp(`${ONE}[\\s,，]*${ONE}`, 'gi'), (m) => {
      const part = (i        ) => {
        const h = (g(m, i) || g(m, i + 4)).toUpperCase();
        const v = Number(g(m, i + 1)) + Number(g(m, i + 2) || 0) / 60 + Number(g(m, i + 3) || 0) / 3600;
        return { v: /^[SW南西]/.test(h) ? -v : v, isLng: /^[EW東西]/.test(h) };
      };
      const a = part(1), b = part(6);
      return a.isLng && !b.isLng ? coordOrigin(b.v, a.v, m[0]) : coordOrigin(a.v, b.v, m[0]);
    });
    // 半球字在前的小數；純小數對要小數三位以上才算座標（免得「1.5 3」被當位置）
    const hemi = (h        ) => (/^[南西SW]/i.test(h) ? -1 : 1);
    take(/(北緯|南緯|[北南NS])\s*(\d{1,2}\.\d+)[\s,，]+(東經|西經|[東西EW])\s*(\d{1,3}\.\d+)/gi, (m) =>
      coordOrigin(hemi(g(m, 1)) * Number(g(m, 2)), hemi(g(m, 3)) * Number(g(m, 4)), m[0]));
    take(/(-?\d{1,2}\.\d{3,})\s*[,，]\s*(-?\d{1,3}\.\d{3,})/g, (m) => coordOrigin(Number(g(m, 1)), Number(g(m, 2)), m[0]));
    // 前接在／從／離的索引值是起點，留給起點片語
    take(/([在從離]\s*)?\b([A-Za-z]{2}-[A-Za-z]{3}-[A-Za-z]{2}-\d{3})\b/g, (m) => {
      if (g(m, 1)) return false;
      q.ids.push(g(m, 2).toUpperCase()); tok('id', g(m, 2).toUpperCase(), m[0]);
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
    take(/(\d{1,2})\s*[/月]\s*(\d{1,2})\s*[日號号]?/g, (m) => {
      const mm = Number(g(m, 1)), dd = Number(g(m, 2));
      if (mm < 1 || mm > 12 || dd < 1 || dd > 31) return false;
      q.absDay = [mm, dd]; tok('when', `${mm}/${dd}`, m[0]);
    });
    take(/大後天|後天|后天|明天|明日|今天|今日|今晚/g, (m) => {
      q.dayOff = DAY_WORD[m[0]] ?? 0;
      if (m[0] === '今晚' && q.minute === null) q.presetMinute = 1170;
      tok('when', m[0], m[0]);
    });
    take(/(下)?(?:週|周|星期|禮拜|礼拜)([一二三四五六日天])/g, (m) => {
      q.weekday = WD_ZH[g(m, 2)] ?? 0; q.nextWeek = g(m, 1) === '下';
      tok('when', `${q.nextWeek ? '下' : ''}週${WD[q.weekday]}`, m[0]);
    });
    take(/([月火水木金土日])曜日?/g, (m) => { q.weekday = WD_JP[g(m, 1)] ?? 0; tok('when', `週${WD[q.weekday]}`, m[0]); });
    take(/現在|now/gi, (m) => { tok('when', '現在', m[0]); });
    take(new RegExp(Object.keys(PERIOD_MINUTE).join('|'), 'g'), (m) => {
      if (q.minute === null) q.presetMinute = PERIOD_MINUTE[m[0]] ?? null;
      tok('when', m[0], m[0]);
    });
    take(/(\d+(?:\.\d+)?)\s*(?:km|公里)(?![a-z])/gi, (m) => { q.radius = Number(g(m, 1)) * 1000; tok('dist', `${g(m, 1)} km 內`, m[0]); });
    take(/(\d+)\s*(?:m|公尺|米)(?![a-z])/gi, (m) => { q.radius = Number(g(m, 1)); tok('dist', `${g(m, 1)} m 內`, m[0]); });
    // 交通方式／分鐘數只給提醒：落進關鍵字會把結果篩光
    take(/(?:走路|步行|搭車|大眾運輸|電車|公車|捷運|開車|自駕)\s*\d+\s*分(?:鐘)?(?:內|以內|以下)?|\d+\s*分(?:鐘)?(?:內|以內|以下)|走路|步行|搭車|大眾運輸|電車|公車|捷運|開車|自駕/g, (m) => {
      tok('hint', '不估交通時間，這段略過；範圍用 1km、3km', m[0]);
    });
    take(/★\s*([1-5])\s*(?:以上)?|([1-5])\s*★\s*(?:以上)?/g, (m) => {
      q.minStars = Number(g(m, 1) || g(m, 2)); tok('cond', `${'★'.repeat(q.minStars)} 以上`, m[0]);
    });
    take(/(★{1,5})\s*(?:以上)?/g, (m) => { q.minStars = g(m, 1).length; tok('cond', `${g(m, 1)} 以上`, m[0]); });
    take(/([1-5])\s*(?:顆)?星\s*(?:以上)?/g, (m) => { q.minStars = Number(g(m, 1)); tok('cond', `${'★'.repeat(q.minStars)} 以上`, m[0]); });
    take(/開著|營業中|有開|還開著|開門/g, (m) => { q.open = true; tok('cond', '開著', m[0]); });
    take(/關門前來得及|來得及|待得完|逛得完|吃得完/g, (m) => { q.fit = true; tok('cond', '關門前來得及', m[0]); });
    take(/(?:在|從|離)\s*([^\s]+?)\s*(?:附近|周邊|一帶|出發)?(?=\s)/g, (m) => {
      const o = findOrigin(g(m, 1)); if (!o) return false;
      q.origin = o; tok('origin', o.label, m[0]);
    });
    take(/([^\s]+?)\s*(?:附近|周邊|一帶)(?=\s)/g, (m) => {
      const o = findOrigin(g(m, 1)); if (!o) return false;
      q.origin = o; tok('origin', o.label, m[0]);
    });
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
        if (hit.type === 'origin' && hit.origin) {
          if (!q.origin) { q.origin = hit.origin; tok('origin', hit.label, raw); } else { q.words.push(hit.term); tok('word', hit.label, raw); }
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
    const cc = q.origin?.country ?? scoped?.country ?? Object.keys(meta.countries)[0] ?? 'JP';
    const now = localOf(nowMs, cc);
    const hasDay = q.absDay !== null || q.dayOff !== null || q.weekday !== null;
    if (!hasDay && q.minute === null && q.presetMinute === null) return { ms: nowMs, cc, isNow: true, ...now };
    let day = now.day;
    if (q.absDay) {
      const y = new Date(START + now.day * DAY).getUTCFullYear();
      let t = Date.UTC(y, q.absDay[0] - 1, q.absDay[1]);
      if (t < START + now.day * DAY) t = Date.UTC(y + 1, q.absDay[0] - 1, q.absDay[1]);
      day = Math.round((t - START) / DAY);
    } else if (q.dayOff !== null) day = now.day + q.dayOff;
    else if (q.weekday !== null) day = now.day + ((q.weekday - wdOf(now.day) + 7) % 7) + (q.nextWeek ? 7 : 0);
    let minute = q.minute ?? q.presetMinute ?? now.minute;
    if (q.minute !== null && q.ambig && day === now.day && minute < now.minute - 30) {
      minute += 720;
      q.ambig.label = `${clock(minute)}（早上那個已過）`;
    }
    if (q.nextDay && !hasDay) day += 1;
    if (minute >= 1440) { day += 1; minute -= 1440; }
    return { ms: msOf(day, minute, cc), cc, isNow: false, day, minute };
  }

  function judge(p            , q       , ms        )         {
    const meters = q.origin && p.lat !== null && p.lng !== null ? haversine(q.origin, { lat: p.lat, lng: p.lng }) : null;
    const at = localOf(ms, p.country);
    const live = liveAt(p.open, at.day, at.minute);
    const j         = { p, meters, day: at.day, minute: at.minute, live, cls: 'unk', rank: 4, fit: null };
    if (live.state === 'open') {
      const lastAt = live.lastAt ?? live.closesAt;
      if (at.minute >= lastAt) return { ...j, cls: 'shut', rank: 5 };
      const left = live.closesAt - at.minute;
      const fit = p.dwell ? { ok: at.minute + p.dwell[0] <= live.closesAt } : null;
      return { ...j, cls: left <= 60 ? 'soon' : 'open', rank: fit ? (fit.ok ? 0 : 2) : 1, fit };
    }
    if (live.state === 'closed') return live.opensAt !== null ? { ...j, cls: 'soon', rank: 3 } : { ...j, cls: 'shut', rank: 5 };
    return j;
  }

  const text = new Map(places.map((p) => [p.id, norm([p.name, p.local, p.tldr, p.tags.join(' '), p.region, p.addr, p.cost].join(' '))]         ));
  const wordHit = (p            , w        ) => (SYN.get(w) ?? [w]).some((a) => (text.get(p.id) ?? '').includes(a));

  /** 無起點也跑：找全庫、不算距離 */
  function run(q       , nowMs        )            {
    const moment = momentOf(q, nowMs);
    const radius = q.origin ? (q.radius ?? 1500) : Infinity;
    const all           = [];
    for (const p of places) {
      if (q.ids.length && !q.ids.includes(p.id)) continue;
      if (q.kinds.size && !q.kinds.has(p.kind)) continue;
      if (q.scope && !q.scope.has(p.zone)) continue;
      if (q.minStars && p.stars < q.minStars) continue;
      if (q.tags.size && ![...q.tags].every((t) => p.tags.includes(t))) continue;
      if (q.words.length && !q.words.every((w) => wordHit(p, w))) continue;
      if (q.origin) {
        if (p.lat === null || p.lng === null) continue;
        if (haversine(q.origin, { lat: p.lat, lng: p.lng }) > radius) continue;
      }
      all.push(judge(p, q, moment.ms));
    }
    const counts = { open: 0, soon: 0, shut: 0, unk: 0 };
    for (const j of all) {
      if (j.rank <= 2) counts.open++; else if (j.rank === 3) counts.soon++; else if (j.rank === 5) counts.shut++; else counts.unk++;
    }
    let shown = all;
    if (q.open) shown = shown.filter((j) => j.rank <= 2);
    if (q.fit) shown = shown.filter((j) => j.fit?.ok);
    shown.sort(q.origin
      ? (a, b) => a.rank - b.rank || (a.meters ?? 0) - (b.meters ?? 0)
      : (a, b) => a.rank - b.rank || b.p.stars - a.p.stars);
    let nearest                  = null;
    // 範圍內 0 筆：放大到全庫取最近幾筆（人在素材庫沒收的地方也看得到最近的）
    if (q.origin && all.length === 0 && radius !== Infinity) {
      nearest = run({ ...q, radius: Infinity }, nowMs).shown
        .sort((a, b) => (a.meters ?? 0) - (b.meters ?? 0)).slice(0, 6);
    }
    return { moment, all, shown, counts, radius, nearest };
  }

  function suggest(input        )               {
    const last = input.split(/\s+/).pop() ?? '';
    const n = norm(last.replace(/^#/, ''));
    if (!n) return [];
    const out               = [];
    for (const [k, o] of regions) if (k.startsWith(n) || (n.length >= 2 && k.includes(n))) out.push({ group: '起點', type: 'origin', text: o.label, sub: o.sub, insert: o.label });
    for (const a of Object.keys(meta.zoneAliases)) if (norm(a).startsWith(n) && dict.some((d) => d.type === 'scope' && d.label === a)) out.push({ group: '範圍', type: 'scope', text: a, sub: '只看這一圈', insert: a });
    for (const t of meta.tags) if (norm(t.slice(1)).includes(n)) out.push({ group: '標籤', type: 'tag', text: t, sub: `${places.filter((p) => p.tags.includes(t)).length} 筆`, insert: t });
    for (const k of meta.kinds) if ([k.name, ...(meta.kindAliases[k.code] ?? [])].some((a) => norm(a).startsWith(n))) out.push({ group: '型別', type: 'kind', text: k.name, sub: '', insert: k.name });
    if (n.length >= 2) {
      for (const p of places) {
        if (out.length >= 14) break;
        if (!norm(p.name).includes(n) && !norm(p.local).includes(n)) continue;
        out.push({ group: '店', type: 'id', text: p.name, sub: `${kindName.get(p.kind) ?? p.kind}・${p.region}・看這一家`, insert: p.id });
        if (p.lat !== null) out.push({ group: '起點', type: 'origin', text: `從 ${p.name}`, sub: '找它附近', insert: `在${p.id}` });
      }
    }
    return out.slice(0, 12);
  }

  return { parse, run, suggest, momentOf, localOf, dayLabel, isoOfDay, patOn, kindName };
}

                                                     

window.AIR.trip = { createSearch, clock, distLabel, norm };
})();
