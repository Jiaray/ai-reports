# ai-reports

GitHub Pages 靜態站 <https://jiaray.github.io/ai-reports/>，只放 AI 產生、可公開的內容。public repo：檔案、commit 訊息與完整歷史全公開，刪檔刪不掉歷史；`noindex` 不是存取控制。

## 上傳邊界（commit／push 前逐條確認；內容、檔名、路徑、commit 訊息都算）

可上傳：
- news-aggregator 產生的 `news/` 檔：`index.json`（分類設定）、`threads.json`（事件串對照表）、來源清單 `sources.md`、來源統計 `sources-stats.json` 與來源狀態頁的資料 `sources-status.json`。
- 新聞卡（news-aggregator 的 cards.py、card_errors.py、card_index 產生）：`news/cards/<Y>/W<ww>/<NNNN>.json`（新聞卡）、`news/cards/<Y>/W<ww>/index.json`（週索引）、`news/cards/recent.json`、`news/cards/focus.json`、`news/cards/thread-index.json`、`news/cards/url-index.json`（全部卡的網址索引）、`news/cards/id-floor.json`（各週編號下限）、`news/cards/search/`（全站搜尋的新聞資料：每週一檔 `<Y>-W<ww>.json` 與 `index.json`）、`news/cards/errors.json`、`news/aliases.json`、`news/adhoc/<slug>.json`（暫時頁資料）。壞檔備份（`*.broken-*`）與暫存檔（`.*.tmp`）不上傳。
- 分享頁 `news/c/<編號>.html`（card_index 產生，內容是該卡的標題、一句話、附圖網址）。
- 網站：`index.html`、`404.html`、`catalog.json`、`assets/`（全站：site、ui、look-standard、bar、全站搜尋 search、home、page404、地圖外觀的等高線 `contour.svg`）、`news/index.html`、`news/card.html`、`news/thread.html`、`news/adhoc.html`、`news/sources.html`、`news/map.html`、`news/manifest.webmanifest`、`news/assets/`（含新聞卡頁的 `card.js`、`card.css`，列表列的 `rows.js`、`rows.css`，標籤的 `tags.js`，分類頁的 `category.js`、`category.css`，事件串頁與事件串目錄的 `thread.js`、`thread.css`，暫時頁的 `adhoc.js`、`adhoc.css`，來源狀態頁的 `sources.js`、`sources.css`，頁面地圖的 `map.js`、`map.css`，本日焦點農民曆的 `almanac.js` 與第三方 `lunar.js`），及新類別的同類檔。
- 旅遊（ai-toolkit 的 trip-materials 技能產生與維護）：旅遊頁 `travel/index.html`、店家頁 `travel/places.html`、值得專程去的事的內容頁 `travel/event.html`、`travel/assets/`（`travel.js`、`timeline.js`、`atlas.js`、`picks.js`、`places.js`、`event.js`、`travel.css` 手寫；搜尋引擎 `search.js` 由 `npm run site -- --data` 產生）、地圖 `travel/map/`（由 `--map` 產生，不手改）、網站資料 `travel/data.json`、最近查證 `travel/focus.json`、值得專程去的事 `travel/events.json`（後四個由 `--data` 產生，不手改；`events.json` 也可單獨用 `--events`），值得專程去的事的素材 `travel/library/events/`（一件一個 md、不收清單 `00_excluded.md` 與收掉的清單 `00_closed.md`）與收集紀錄 `travel/collect/`（`candidates.tsv`、`media.tsv`、`sources.tsv`），與素材 `travel/library/<CC>/` 底下的 md（字彙檔 `01_metros.md`、`02_tags.md`、`03_currency.md`、`04_holidays.md`、`05_excluded.md`，衍生索引 `00_index.md`，素材分片 `<METRO>/<型別碼>_*.md`）。只收推薦度 ★4 以上的店家與景點、過了收錄門檻的事件，都是本來公開的資訊；行程、訂單、同行者等個人安排一律不放。
- `README.md`、`CLAUDE.md`、`.gitignore`、`.nojekyll`。

禁止：
- 公司與工作資訊：Datadog 的 log、metric、trace、監控數據、截圖及據此的分析；遊戲名稱、編號、專案代號、內部代碼、版本、上線排程；成員的姓名、暱稱、帳號、Telegram ID、出勤請假、聯絡方式、組織職務；內部網址、主機名、IP、repo 名稱與路徑；GitLab／Jira／Confluence 內容；規格書、需求單、程式碼、營運與營收數據、事故與資安事件分析。
- 憑證：token、金鑰、密碼、cookie、`.env`、`~/.config/` 下任何內容。
- `~/Documents/ai-reports/` 的報告與工作檔（多為公司內部內容）。
- 狀態檔與中間檔：抓下來的原始 JSON、log、草稿 markdown（一律放 repo 外）。

判斷：只收「來源本來公開、整理後不涉公司內部或個人資料」的內容；公開新聞報到使用者任職的公司或產品可照實寫，不加任何內部資訊或內部觀點；拿不準就不上傳，先問使用者。

## 相容性

產出是有時效的新聞，舊連結、舊網址失效不算問題。改資料格式、檔案結構、命名或分類時直接換成新做法：不寫相容舊版的程式、轉址、舊資料讀取分支或部署空窗容錯，用不到的舊檔與舊資料直接刪。取捨只看新做法對使用者、維護與日後運作是否更好。一輪裡修正新聞卡只改標記、不刪卡，是執行時保護資料的做法，不在此限。

## Git

本專案允許模型執行 `git add`（限指名路徑，不得用 `-A`、`.` 或萬用字元）、`git commit`、`git push`，以及 `git checkout HEAD -- <指名路徑>`（只用來還原誤刪、被發布腳本擋下的新聞卡檔、錯誤紀錄、別名表；不提交、不改寫歷史）；force push、rebase 或 amend 已推送的 commit、刪分支等改寫既有歷史的動作，以及更改 repo 設定，都不在範圍內。此宣告要與使用者全域 CLAUDE.md 的專案豁免清單同時成立才生效。

- 分支：只用 `main`（改、commit、push `origin main`）。雲端 session 指派的 `claude/…` 分支不用：開工前 `git checkout main && git pull --ff-only`，工作分支不推。
- `news/` 的資料只用腳本發布：新聞卡 `cards.py publish --push`（修正 `cards.py correct｜dup｜split｜retag｜image --push`、錯誤紀錄與別名表 `card_errors.py … --push`）；事件串對照表 `thread_review.py … --push`；來源清單與統計 `source_list.py update --push`。腳本只 add／commit 自己產生、且在可上傳清單內的路徑，不帶入其他已 stage 的檔。
- 手動 commit（改網站）：先跑 `git diff --cached --name-only`，確認全在可上傳範圍；訊息用繁體中文 Conventional Commits。
- 與遠端整合只交給腳本（news-aggregator 只在一台電腦依序跑、不會兩台同時發布；別台推過的內容只在雲端那一輪與其他電腦手動跑時遇到）：不手動 `git pull --rebase`、不 force。腳本會快轉或把未推的 commit rebase 到遠端、逐檔解衝突、重推最多 3 次。手動 commit 推送被拒 → 在 news-aggregator 的 skill 根目錄跑 `publish.py --sync --push`（本 repo 不在 `~/github/ai-reports` 時加 `--site`）。
- 值得專程去的事（ai-toolkit 的 trip-events 技能）：用自己的一份副本推 `main`，不在本資料夾改檔；只動 `travel/library/events/`、`travel/events.json`、`travel/collect/`，還原與撞到別台改動時的取捨由程式處理（同一件兩邊都改留遠端的），不 force、不 rebase。
- 腳本 exit 3＝合併不了（`news/` 以外的檔兩邊都改過、事件串對照表互相矛盾、有進行到一半的 rebase／merge）：已恢復整合前狀態（改動仍在）、記入 news-aggregator 待裁決清單、結束時 Telegram 通知使用者。不自己解衝突；等使用者回覆，以 `publish.py --sync --push` 處理（`--prefer 路徑=遠端|本機` 選邊、`--abort-stale` 放棄進行到一半的整合）。
- 誤推禁止內容：立刻停手，告訴使用者推了什麼、哪個 commit。不自行改寫歷史，由使用者決定；已推送視同外洩。

## 檔案

| 路徑 | 內容 |
|---|---|
| `index.html`、`assets/home.js`、`home.css` | 首頁「兩扇門」：`catalog.json` 每個類別一扇門（`.hm-*`；寬版並排、窄版上下疊，都剛好一個畫面），大字＝類別名，下面一句會變的話（鉤子），整扇連進類別頁；門縫中間一條搜尋框打開全站搜尋；不放工具列、不跟三種外觀（見〈頁面要點〉） |
| `404.html`、`assets/page404.js`、`page404.css` | 404：工具列（首頁｜搜尋｜版面）＋報頭「找不到這個頁面」＋說明與三個連結（`.nf-*`） |
| `catalog.json` | 類別清單（`schema` 3；每個類別 `{id, title, path, focus}`：`title` 是首頁門上的大字，`focus` 是 focus 檔路徑）；`site.base_url` 給 publish.py 組公開網址 |
| `assets/site.css`、`assets/site.js` | 全站藍圖樣式（基底）：代幣、內文、頁尾；`window.AIR` 共用工具（`h`、`getJSON`）、配色（`air-theme`）、外觀（`air-look`；`looks`、`getLook`、`setLook`，換了發 `air-look` 事件）、字級（`air-size`；`SIZES`、`getSize`、`setSize`）、回到頂端 |
| `assets/search.js`、`search.css` | `AIR.search` 全站搜尋面板（每一頁都載）：`open(字)`、工具列的 `button()`、手機常駐的搜尋鈕、⌘K／`/`；找活動、店家、新聞三種（見〈頁面要點〉）。旅遊的比對用 `travel/assets/search.js`（`AIR.trip`；別跟這支搞混），沒載的頁打開面板時才載 |
| `assets/contour.svg` | 地圖外觀右上角的等高線，只當 `mask-image` 用，顏色由 ui.css 給 |
| `assets/ui.css` | 全站共用的報頭與版面（每頁都載，排在 site.css 後）：工具列 `.editions`、下拉面板與版面面板、藍圖的比例尺底線、地圖外觀的代幣與右上角等高線（`contour.svg` 當遮罩）、手機功能鈕與底部面板、觸控高度 |
| `news/index.html` | 新聞共用頁：不帶 `c` 交給 front.js（本日焦點），帶 `c` 交給 report.js（分類頁） |
| `news/card.html`、`news/assets/card.js`、`card.css` | 新聞卡頁：依 `#<編號>` 讀一張新聞卡；分類與事件時間讀它的輕量條目，事件串區塊讀 `cards/thread-index.json` 與週索引 |
| `news/c/<編號>.html` | 分享頁（產生檔，不手改）：貼到 Telegram 等處顯示那張卡的標題、一句話、附圖，人打開就轉到新聞卡頁；2026-12-28 10:00 之後新增的卡才有（使用者定案：舊卡不補；`2026-W52-1415` 是試做，例外），標題改了 card_index 會跟著重寫 |
| `news/thread.html`、`news/assets/thread.js`、`thread.css` | 事件串頁（`#<事件串名>`）與事件串目錄（不帶 hash）：讀 `cards/thread-index.json`，事件串頁各卡的輕量條目依編號讀週索引；篩選標籤借 front.css 的 `.fp-fq` |
| `news/adhoc.html`、`news/assets/adhoc.js`、`adhoc.css` | 暫時頁（`#<slug>`）：讀 `adhoc/<slug>.json`；日段樣式在 adhoc.css |
| `news/sources.html`、`news/assets/sources.js`、`sources.css` | 來源狀態頁：讀 `sources-status.json`，全部抓取單位近 24 小時的讀取、收錄與最後一次抓取的結果；黃色提示借 report.css 的 `.stale` |
| `news/map.html`、`news/assets/map.js`、`map.css` | 頁面地圖（`#<分類>`）：讀 `index.json` 的規則文字與 `cards/recent.json`；每頁的卡用 category.js 的 `A.category.cards`，張數同分類頁 |
| `assets/bar.js` | `AIR.bar` 報頭元件（全站每頁都用）：「版面」下拉 `layoutPanel()`（外觀＋配色＋字級，id `vw-panel`）、工具列、下拉面板、分類面板（`categoryMenu`；打開時讀 `cards/recent.json` 算近 24 小時張數）、事件串連結（`threadLink`）、`categories`／`rowsOf`／`rowKey`（讀 `index.json` 的分類與三排）、工具列凍結、手機功能鈕（往下讀時退開，`html.fab-away`） |
| `news/assets/report.js`、`report.css` | `?c=` 的分派（`index.json` 的分類交給 category.js；不認得的代號顯示「找不到這個分類」）、分類頁的工具列與「版面」；report.css 是新聞各頁共用的樣式（排在 ui.css 後）：排色（`--row-watch`、`--row-other`，`data-row` 轉成 `--row-c`）、黃色提示條、地圖外觀的新聞內文、內文（`.row-sum`、`.row-dive`）、列表列的展開箭頭（`.peek`）、標籤（`.tg-*`）、找不到這個分類（`.wip-*`） |
| `news/assets/category.js`、`category.css` | `AIR.category` 分類頁（`?c=<分類>`）：report.js 讀完 `index.json` 後呼叫 `render`；讀 `cards/recent.json`，收輕量條目 `categories` 有這一頁的近 7 天的卡，依分區、依天收合；報頭的「最新｜重要」排序；`cards(doc, id)` 給頁面地圖取同一批卡 |
| `news/assets/rows.js`、`rows.css` | `AIR.rows` 新聞卡列表列（本日焦點、分類頁、事件串頁）：頁內展開、展開時才抓卡檔，展開區底部「收起」；預先抓卡檔（`warm`）、鍵盤 J／K／O、記下清單順序給新聞卡頁（`keepTrail`、`trail`）；暫時頁用不展開的 `link()`；列記號（`marks`，新聞卡頁也用）與記號說明（`legend`，各頁頁尾前）；分類名（`setIndex(index)` 各頁拿到 `index.json` 後呼叫一次；`catName`、`catIds`）；列表頁的分天與排序（`eventAt`、`dayOf`、`dayLabel`、`byImportance` 等，事件串頁、暫時頁也用這一套）；`*_html` 的瀏覽器端淨化與分段（`rich`、`prose`、`dive`）與編號 → 卡檔路徑（`cardPath`），新聞卡頁也用這一份 |
| `news/assets/front.js`、`front.css` | 本日焦點（各分類速覽，焦點新聞併在所屬分類裡）；過濾標籤 `.fp-fq` 的樣式在 front.css（事件串目錄借用）；本日焦點的月曆與農民曆樣式 `.fp-alm`、`.fp-cal`、頁尾來源狀態入口 `.fp-src` 也在 front.css |
| `news/assets/almanac.js` | `AIR.almanac` 本日焦點的月曆與農民曆（完整月曆、可切月份、點日期看那天的農民曆；平常只有標題右邊的日期，點開才浮出）：國曆自己算；農曆、干支生肖、節日、宜忌、沖煞用 lunar.js 算，簡體逐詞轉台灣用字（`TW` 表）；放假日照人事行政總處辦公日曆表的規則算（`holidays`），人事總處另行公告調整（彈性放假、補行上班）時寫進 `ADJUST` |
| `news/assets/lunar.js` | 第三方 6tail/lunar-javascript v1.7.8（MIT）：npm 原檔，只在檔頭加授權文字，不改內容；約 430KB，只有本日焦點由 almanac.js 另外載入（同 `?v=`），其他頁不載；升版時整檔換掉、照樣加授權檔頭 |
| `news/assets/tags.js` | `AIR.tags` 新聞卡標籤（新聞卡頁、列表列共用）：基本標籤 `TAGS`、加值標籤 `EXTRA` 的鍵與中文名照 news-aggregator `tags.py`；`load()` 讀 `threads.json`，`canonical`、`threadPaths` 套事件串的改名、上層；`basic`、`extra`、`fold`、`parts` 元件（事件串逐段連到事件串頁） |
| `assets/look-standard.css`、`.js` | 外觀「一般」（全站）：樣式（只換代幣與少數元件，其餘同藍圖）；`AIR.look` theme-color（三種外觀都跟 `--color-bg`；`A.looks()` 看 `A.look` 在不在決定列不列「一般」） |
| `news/manifest.webmanifest` | 主畫面名稱「AI 頭版」 |
| `travel/library/` | 旅遊素材 md（唯一事實來源；規則、查法、校驗程式在 ai-toolkit `skills/trip-materials/`，改完在那裡跑 `npm run check`） |
| `travel/index.html`、`travel/assets/travel.js`、`travel.css` | 旅遊頁「什麼時候去哪」（手寫，同新聞頁的全站樣式與版面）：工具列（首頁｜旅遊｜搜尋｜版面）、報頭、值得專程去的事（timeline.js；時間、熱門、全球三種看法）、頁尾連店家頁；只讀 `events.json`。`travel.css`（`.tv-*`，三種外觀）三個旅遊頁共用 |
| `travel/places.html`、`travel/assets/places.js` | 店家頁「現在去哪」（手寫）：黏在工具列下的搜尋列、捷徑與最近搜尋與時間（點過搜尋框才出現）、一筆一列的結果；讀同目錄 `data.json`。搜尋「地區＋時間＋類型」（「新宿 晚餐」）或貼座標（定位鈕代填），座標換成最近的地區；不放地圖、不算距離，卡片只連 Google 地圖。從全站搜尋的店家、內容頁「那一區的店」、旅遊頁頁尾進來 |
| `travel/assets/timeline.js` | `AIR.timeline` 旅遊頁的主體（手寫）：切換列（類型、看法）、時間軸、熱門清單、全球的標題列與各國清單、頁尾的照片出處，點一件開內容頁；分月、排序與每行的字全用 search.js 的 `AIR.trip`，不自己算 |
| `travel/assets/atlas.js` | `AIR.atlas` 全球的地圖（手寫）：世界、一洲、一國三種畫面，標籤找空位、從世界放大到一國；切到全球時 timeline.js 才載這支與 `travel/map/`，網址沿用 timeline.js 的 `?v=`。標題列與各國清單在 timeline.js |
| `travel/map/` | 地圖資料（產生檔：trip-materials `npm run site -- --map <資料夾>`，來源 Natural Earth，公有領域）：`world.json` 每國一塊（`land`）與圓點、本土框、洲（`at`）；`<國碼>.json` 一國一個：海岸線 `me`、鄰國 `near`、一級行政區界線 `adm`、本土框 `f`、換算座標的 `k`、`t`。所有國家都有，新增活動不用重產 |
| `travel/assets/picks.js` | `AIR.picks` 旅遊頁與內容頁共用的小零件（手寫）：`el`、`link`、`whenLine`、`image`、`credit`、`figure`…，與清單順序（`keepTrail`、`trail`） |
| `travel/event.html`、`travel/assets/event.js` | 值得專程去的事的內容頁（手寫，`#<事件代號>`，比照新聞卡頁；使用者 2026-12-29 要的：點有興趣的一件要獨立一頁，不在清單裡展開）：讀 `events.json`；由上而下是國家・類型、名稱、原名、日期、提醒、12 格月份條、照片、一句話、地點／規律／官方頁、為什麼值得去、要先訂的、怎麼安排、這是什麼（有介紹的才有）、場次與依據、誰推薦過、相關新聞、看這一國的地圖、同一段時間還有、那一區的 ★4 店家（連店家頁搜尋）、上一件／下一件（從清單點進來才有，照那份清單的順序）；停辦的只有名稱、原因、依據；等下一屆、已收掉的見〈頁面要點〉；工具列「首頁｜旅遊｜搜尋｜版面」都不標目前位置；樣式在 travel.css（`.tv-ev*`、`.tv-d*`） |
| `travel/assets/search.js` | 搜尋、營時判斷、事件的選場次與排序（產生檔：trip-materials `--data` 把技能的 `src/site/atlas/status.ts`、`query.ts`、`src/parse/events-rank.ts` 抹型別接成一段，掛 `AIR.trip`）；改了要換 `?v=` |
| `travel/data.json` | 店家的資料，店家頁與全站搜尋讀（格式＝該技能 `src/site/atlas/query.ts` 的 `AtlasData`：素材、各國地區中心、180 天的逐日營時） |
| `travel/library/events/` | 值得專程去的事，一件一個 md（契約在 trip-materials `references/03_event.md`；檔名＝代號＝網址，定了不改）。辦完後每年都辦又夠有名的留著等下一屆，其他的刪檔、在 `00_closed.md` 留一列（trip-events 用指令寫，不手改）；以後再辦用同一個檔名、同一個網址 |
| `travel/events.json` | 值得專程去的事的資料，旅遊頁、內容頁、首頁旅遊門、全站搜尋讀（產生檔；格式＝trip-materials `src/parse/events-rank.ts` 的 `EventsData`，見〈資料〉）；結束的事由瀏覽器照台北日期下架 |
| `travel/collect/` | 收集紀錄三份帳（Tab 分隔；trip-events 用指令寫，不手改，網站不讀）：候選 `candidates.tsv`、判過的推薦網站 `media.tsv`、來源戰績 `sources.tsv`；欄位見 trip-materials `src/events/ledger.ts` |
| `travel/focus.json` | 最近查證 `{"schema": 1, "built_at", "cards": [{"id", "title", "focus_at"}]}`：查證日新到舊、最多 10 筆，`focus_at`＝查證日當地 0 點；首頁旅遊門在沒有下一件也沒有正在進行的、或 `events.json` 讀不到時改寫第一筆 |

## 資料（`news/`）

- `index.json`（card_index 建索引時重寫，內容是 news-aggregator `views.doc()`）：`{"schema": 3, "generated_at", "common": [共通規則句], "rows": [{"id", "title", "note", "categories"}], "categories": [{"id", "title", "row", "topics", "summary", "include", "exclude", "zones": [{"id", "title", "rule", "order", "alarm"}], "multi_zone", "order_text"}]}`。三排（`watch` 關注、`world` 世界、`lens` 視角）、11 個分類；`rows[].categories` 與 `categories[]` 的順序＝news-aggregator `views.CATEGORIES`＝收集選單序號＝全站分類順序。收卡與分區規則只寫在 news-aggregator `views.py`，網站只讀這份與輕量條目的 `categories`，不自己寫一份規則。`topics`：關注、世界八頁在主題樹的那一組值（視角三頁空清單；網站不讀）；`summary`：分類頁頁尾「這一頁收：…」；`include`／`exclude`／`zones[].rule`／`order_text`：頁面地圖的「收」「不收」「分區」「排序」；`zones[].order`：選「重要」時區內的排法（`importance` 事件分量 → 熱度名次 → 時間；`vuln` 遭利用 → 急迫性 → importance；`heat:<平台>` 該平台熱度高到低，選「最新」時每天之內也照熱度）；`alarm`：區標題紅色；`multi_zone`：一張卡可同時在幾區（社群），其他頁一張卡只進第一個符合的區。
- `sources.md`、`sources-stats.json`（news-aggregator `source_list.py`）：來源清單（全部抓取單位；區：共用、關注、世界、視角、板凳、待檢、停用；「分類」欄是逗號分隔的分類代號，主線列的分類都在同一排就放那一排的區，跨兩排以上放共用）與每個抓取單位的收集時間、連續未收錄輪數、板凳上次抓的時間、最後一次抓取的結果，`rounds`（近 24 小時每輪各單位的讀取、收錄、成功與否），以及 `read_by_day`（`{台北日期: 那天各輪讀取加總}`，最近 31 天）；網站不讀。
- `sources-status.json`（news-aggregator `source_list.py update` 每輪結尾寫；臨時查詢、`--hold`、雲端不寫）：來源狀態頁的資料 `{"schema": 2, "built_at"（最後一輪；沒抓任何單位的更新不動它，從沒跑過是 null）, "rounds_24h", "near_rounds"（快進板凳門檻，11）, "bench_rounds"（移到板凳門檻，14）, "read_by_day"（照抄統計的：每天收集到的素材量）, "units": [{"id", "name", "note", "section"（清單的區名原字：共用、關注、世界、視角、板凳、待檢、停用）, "url", "method", "lang", "per_round", "pinned", "read", "used"（近 24 小時加總）, "ok"（最後一次抓取成功與否，沒抓過 null）, "error"（淨化過的短原因）, "error_since", "last_fetched_at", "rounds_without_pick", "last_pick"}]}`，照清單順序。本日焦點也讀它：頁尾入口用 `built_at`、`section`、`ok`，農民曆的月曆底色用 `read_by_day`。
- 新聞卡（格式由 news-aggregator 的 `card_format.py`〔`validate_card`〕與 `tags.py` 定義；任何修正只改標記，不搬檔、不刪卡，已傳出的網址照常打得開）：
  - `cards/<Y>/W<ww>/<NNNN>.json`（cards.py publish 寫內容；`online_only`、`heat`、來源分類由 card_index 補）：一張新聞卡，`schema` 4。`image` 附圖：`{"url"（圖片，只收 https）, "source_url"（那篇原文）, "name"（媒體名；HN、彙整類連到別處的寫那個網站的媒體名或網域）}`，沒有圖是 `null`；只存網址，圖在原站。標籤分兩組：`tags` 基本標籤 8 種（主題 `topic` 1–3 個、第一個是主要主題，台灣關聯 `taiwan`，地區 `region`，形式 `form`，事件分量 `weight`，讀者關聯 `relevance`，急迫性 `urgency`，事件串 `thread`），`extra` 加值標籤 7 種（國家 `country`、事件類型 `event`、產業 `sector`、機構 `org`、人物 `person`、關鍵詞 `keyword`、預告 `upcoming`）；只有一個值的（台灣關聯、形式、事件分量、讀者關聯、急迫性、預告）存字串，其他存字串清單，沒有值的鍵省略。`tags.form` 形式：新聞、長文、播客、論文、開源專案（程式寫）。編號 `<ISO 年>-W<兩位週>-<四位流水號>`（例 `2026-W48-0153`），週＝新增時間的台北 ISO 週；流水號＝該週資料夾現有最大號與 `id-floor.json` 該週數字的較大者加 1。`dup_of` 有值＝跟那張是同一件事；`log` 是補充（`supplement`）、更正（`correction`）紀錄，原文不改。
  - `cards/<Y>/W<ww>/index.json`（card_index）：週索引，該週新增的全部卡（含封存、標重複）的輕量條目，依編號。
  - `cards/recent.json`（card_index）：未封存、或 8 天內新增或更新過的卡的輕量條目，`updated_at` 新到舊；分類頁與頁面地圖讀它，分類面板打開時也讀它（近 24 小時張數）。
  - `cards/focus.json`（card_index）：本日焦點候選 `{"window_hours": 24, "limit": 10, "built_at", "today": {"date", "new", "supplemented", "categories"}, "cards": [輕量條目＋focus_at，已排好序]}`（`today`＝台北今天新增幾張〔含標重複、舊新聞〕、今天補充但不是今天新增的幾張，頁尾來源狀態入口用；`categories`＝`{分類代號: 分類頁「今天」那組幾張}`，沒有的不列，各分類標題的「看今天全部 N 張」用，算法同 category.js `placed`，改一邊要顧另一邊）；收沒標重複、不是舊新聞（late）、48 小時內新增或 refocus 補充的卡。網站看的當下只取 `focus_at` 在 `window_hours` 內的前 `limit` 張；一張都沒有時列整份的前 `limit` 張並標 `built_at` 為最後更新。
  - `cards/thread-index.json`（card_index）：事件串索引 `{"schema": 4, "built_at", "threads": [{"name", "parent", "status", "first", "last", "cards", "categories", "latest", "count"}]}`（名稱已套 `threads.json`；`parent` 上層；`status` 為 `active`／`quiet`／`archived`，畫面寫進行中、沉寂、歸檔；`cards` 編號，子事件串的卡也列進上層，標重複的不列；`categories` 這些卡的分類聯集，照分類順序；`latest` 最新一張的編號、標題、事件時間）；事件串頁、事件串目錄、新聞卡頁的事件串區塊讀它。
  - `cards/url-index.json`（card_index）：`{"schema": 1, "built_at", "urls": {"<正規化網址>": "<卡編號>"}}`，含封存與標重複的卡；同一個網址只開一張卡靠它擋。網站不讀。
  - `cards/search/`（card_index 建索引時重寫）：全站搜尋的新聞資料。`<ISO 年>-W<兩位週>.json`＝`{"schema": 1, "week", "cards": [[流水號四碼, 標題, 一句話, 事件日 YYYY-MM-DD, 第一個分類代號或 "", "其他詞"]]}`，「其他詞」是標題與一句話裡沒寫到的機構、人物、事件串名，用「、」隔開（別名、事件串改名已套）；標重複的卡不收，封存的照收。`index.json`＝`{"schema": 1, "weeks": [新到舊]}`。`assets/search.js` 讀；trip-materials 產生 `travel/events.json` 時也讀它找相關新聞。
  - `cards/id-floor.json`：`{"<ISO 年>-W<兩位週>": <刪除前最大流水號>}`，刪過卡的週編號往下接、不重複使用。網站不讀。
  - `cards/errors.json`（cards.py、card_errors.py）：疑似錯誤與已套用的修正紀錄。
  - 輕量條目（週索引、`recent.json`、`focus.json` 的一列）：`id`、`title`、`line`（一句話）、`born_at`、`updated_at`、`version`、`archived`、`late`、`online_only`、`dup_of`、`topic`、`thread`（卡上的事件串套 `threads.json` 後的清單）、`sector`、`event`、`region`、`taiwan`、`weight`、`relevance`、`urgency`、`upcoming`（布林）、`org`、`person`、`form`、`heat`、`categories`（`{分類代號: [分區代號…]}`，鍵照分類順序；沒有分區的頁值是空清單；標重複的卡是 `{}`，不進任何分類）、`last_update`（最後一段補充或更正，含 `refocus`）、`corrected_at`、`first_reported_at`、`event_at`（事件時間：來源新聞最早的發布時間 `first_reported_at`；沒有有時間的來源、或比新增晚、或來源全是 Cocos 論壇帖，才用新增 `born_at`）、`supplemented_at`（最後一段補充的時間）、`heat_rank`（熱度相對名次，0 最熱）、`exploited`（領域欄位含「已遭利用」）、`image`（附圖的圖片網址或 `null`）；`focus.json` 另加 `focus_at`。
- `aliases.json`（cards.py、card_errors.py）：機構、人物的別名表與待核准提案；卡檔原文不改，讀取時套用（新聞卡頁與列表列展開後的標籤）。
- `adhoc/<slug>.json`（cards.py）：暫時頁資料 `{"schema": 4, "slug", "title", "built_at", "cards": [{"id", "title", "line", "op"}]}`；card_index 重建時每張補上 `event_at`、`categories`、`weight`、`heat_rank`、`last_update` 並更新 `title`、`line`；`op` 不顯示。同代號重查整份覆蓋，7 天沒再查刪檔。
- `threads.json`（thread_review.py）：事件串（卡上的 `tags.thread`）的改名合併（`alias`）、上層（`parent`）規則與待核准提案；新聞卡不改，讀取時套用。
- 新聞卡的 `*_html` 欄位（`summary_html`、`dive_html`、`fields[].html`、`log[].html`）是發布端淨化過的片段（只留 http/https 連結與粗體），才可當 HTML 插入，另在瀏覽器再濾一次（rows.js 一份，列表列與新聞卡頁共用）。其餘欄位一律當純文字（事件串名、暫時頁代號等網址片段也是）。
- `travel/events.json`（trip-materials `--data`、`--events`）：`{"schema": 2, "updated", "breaks": [台灣連假], "closed": [已收掉、沒有重新建立的代號], "events": [一件一筆]}`。每件除了名稱、照片、場次、訂位、出處，還有 `aka` 別名（全站搜尋比對）、`spots` 座標、`wiki` 維基百科語言數、`fate` 去留（自動、留、收）、`words` 新聞詞、`intro` 介紹、`news` 相關新聞（最多 5 張：編號、標題、事件日）；`spots` 是地圖上的點，第一個是主要地點。有日期、等下一屆、已結束不存在檔裡，由 `AIR.trip` 照台北日期算。
- 改資料格式要升 `schema`；網站上的舊資料一次轉成新格式或刪掉，渲染器只讀新版（〈相容性〉）。

## 網址

- `news/`：本日焦點（書籤、主畫面固定開它）：看的當下往回 24 小時內新增或補充的新聞卡，依分類列（各分類速覽；焦點新聞併在所屬分類裡），不按日期翻頁。front.js 負責；`c` 以外的參數不認，一律顯示本日焦點。
- `news/?c=<分類>`：分類頁（category.js）：近 7 天的新聞卡；其他參數不認。`c` 不在 `index.json` 的分類裡：顯示「找不到這個分類」與回本日焦點的連結，不轉址（report.js）。
- `news/card.html#<編號>`：新聞卡（card.js）。
- `news/c/<編號>.html`：分享用網址（有預覽），打開轉到上面那個；抓預覽的程式收不到 `#` 後面的編號，所以另開一個檔。
- `news/thread.html#<事件串名，encodeURIComponent>`：事件串頁（thread.js）；`threads.json` 改名合併過的名稱落到目標名稱（`replaceState` 把網址換成目標名稱）。`news/thread.html` 不帶 hash：事件串目錄。
- `news/adhoc.html#<slug>`：暫時頁（adhoc.js；不放進任何選單、面板或目錄，只用網址開）。
- `news/sources.html`：來源狀態頁（sources.js；不帶參數；只從本日焦點頁尾的入口連過去，不放進任何選單、面板或目錄）。
- `news/map.html`：頁面地圖（map.js）；`#<分類>` 打開那一段並捲過去。只從分類面板最下面一行與分類頁頁尾連過去，不放進其他選單、目錄。
- `travel/`：旅遊頁，時間軸；`travel/#hot`：照熱門；`travel/#map`：世界地圖，`travel/#map/JP`：一國（兩碼大寫國碼），`travel/#map/europe`：一洲；那一國沒有活動或沒有選的那一類就退回 `#map`。點進內容頁再按上一頁，看法、類型、捲到哪都還在（記在 `history.state`）。
- `travel/places.html`：店家頁（搜尋列開頭；空白時是例句）。`travel/places.html#<搜尋字，encodeURIComponent>`：開頁即搜尋；`hashchange` 重搜，打字不改網址。搜尋字就是店名時只列那一家並直接展開（全站搜尋點店家就是這樣連；店名跟地區同名或撞名時帶索引值）。
- 全站搜尋沒有自己的網址：面板浮在目前這一頁上。
- `travel/event.html#<事件代號>`（例 `#JP-sapporo-snow-festival`：兩碼大寫國家碼＋小寫英數與連字號）：一件值得專程去的事的內容頁（event.js）；已經收掉的只寫「已經結束」；代號不對或已拿掉顯示「找不到這件事」。
- 連結一律相對路徑（站在 `/ai-reports/` 子路徑下）；`404.html` 例外，用 `/ai-reports/` 開頭的絕對路徑。

## 用語

- 頭版：本日焦點（讀新聞卡，front.js）；工具列與手機扇面連回它的按鈕叫「新聞首頁」。畫面以外（程式、檔名、文件）都叫頭版。
- 新聞卡：一件事一張（量詞「張」），網站唯一的內容單位；分類頁、事件串頁、暫時頁都只列新聞卡。頁面不出現以讀者閱讀進度為前提的字眼（「看過」「還沒看過」）。
- 排＝分類的三組：關注（`watch`，每天要完整看的行業）、世界（`world`，台灣以外的事）、視角（`lens`，不照題材收卡）；只用在分類面板、各分類速覽、頁面地圖的分組，與看得到排名或分類名處的排色。分類＝一頁新聞卡的篩選（代號如 `security`，11 個）；分區＝分類頁內的區（`zones`，如資安的「要修補的漏洞」「其他資安新聞」）。事件串＝同一串事的新聞卡（卡上的 `tags.thread`），上層與子事件串照 `threads.json`。
- 全站搜尋三種素材的叫法：活動＝值得專程去的事（量詞「件」）、店家＝旅遊素材（店、景點、體驗；「家」）、新聞＝新聞卡（「張」）。
- 標籤＝卡上的 `tags`（基本標籤，頁的規則只讀這組；資安頁的漏洞區另讀事件類型）與 `extra`（加值標籤，畫面叫「其他標籤」，只顯示）；列表列上方小字最前面的小標籤叫列記號，不叫標籤。形式＝基本標籤 `form`（新聞、長文、播客、論文、開源專案），決定深讀頁與開發頁的開源專案區。
- 外觀 `data-look`：藍圖 `blueprint`（預設；防閃腳本不設，新聞各頁的 JS 會設）、地圖 `atlas`、一般 `standard`。配色 `data-theme`：自動（不存）、`light`、`dark`。字級 `data-size`：小 `s`、標準（不存）、大 `l`、特大 `xl`，只放大標題與內文（`--tx` 倍率），小字與版面不動。
- AI 解讀＝新聞卡的 `dive_html`（模型讀原文後的分析；摘要才是原文事實）：標籤一律寫「AI 解讀」，連結寫「看 AI 解讀」。
- 列記號：列表列上方小字（與新聞卡頁「分類・事件時間」那一行）最前面的文字標籤（藍圖細框、地圖淡底圓角、一般只有字），一個顏色一個意思——緊急（急迫性高）、遭利用（`exploited`；標了就不另標緊急）紅，重要（事件分量高）深藍，熱門（`heat_rank` ≤ 0.05 或社群熱度 HN ≥ 300 分、PTT ≥ 100 推、V2EX ≥ 50 回覆，門檻在 rows.js `HOT`）橘，切身（讀者關聯高）墨色，形式（論文、開源專案寫「專案」、長文、播客；新聞不標）灰字；更正也用紅。記號說明＝頁尾前解釋這些記號的一塊。
- localStorage：`air-theme` 配色、`air-look` 外觀、`air-size` 字級（全站共用）、`air-category-sort` 分類頁的排序（`new` 最新、`imp` 重要；所有分類頁共用，不進網址）、`air-thread-filter` 事件串目錄的分類篩選、`air-travel-recent` 店家頁最近搜尋、`air-search-recent` 全站搜尋最近打開過結果的 5 個搜尋字。sessionStorage：`air-trail` 點進新聞卡前那一頁的清單順序（新聞卡頁的上一則、下一則）、`air-travel-trail` 點進值得專程去的事前那份清單的順序（內容頁的上一件、下一件）。

## 前端規則

定案：
- 外觀是全站基本功能（使用者 2026-12-12 定案）：藍圖、地圖、一般三種，每一頁（404、新聞各頁、旅遊頁）的工具列最右邊都有「版面」（bar.js `layoutPanel`），選擇存 `air-look` 全站共用；新頁面一律用 site.css、ui.css、look-standard.css 的代幣與元件，三種外觀都要寫，不另做風格。三種外觀的定位（2026-12-23 重新設計）：藍圖＝工程帳冊（冷色紙、方角、Barlow 數字、報頭底線是一把比例尺、寬版左欄放時間）；地圖＝圖冊（灰綠底、一個分類一張圓角圖面、右上角等高線）；一般＝排好的文章（系統字、字最大、留白最多、不用框線與底色塊）。每種外觀只留一個裝飾，其餘靠字級與間距。例外：首頁（使用者 2026-12-18 定案「兩扇門」）不放工具列、不跟外觀，只有自己一套樣式，深淺色照 `air-theme`；從首頁打開的搜尋面板照樣跟外觀。
- 現有版面、配色、互動、文案都是使用者定案，改變前先問使用者（修 bug 不算）。新版面只能做成可切換的選項；預設永遠是藍圖；分類頁只用標題列（使用者定案，不放讀法切換）。
- 不重複：同一頁每個資訊只出現一次（日期、分類名、媒體名、家數、徽章出處……）；導覽的「目前位置」標示不算。新增任何顯示前先確認頁面上沒有同樣的資訊。例外：社群頁同一張卡在幾個平台有熱度，就在幾個平台區各列一次（各標該平台的熱度；使用者定案）。
- 報頭不顯示導言。

載入、快取、版本：
- 每一頁都載全站搜尋：`assets/search.css` 排在 look-standard.css 後、頁面自己的 CSS 前，`assets/search.js` 緊接在 bar.js 後（工具列要用它的按鈕）；首頁排在 site.css、site.js 後。下面的順序不再逐一寫。
- 載入順序（全部 `defer`）：site.js → bar.js → look-standard.js → tags.js → rows.js → category.js（`news/index.html` 與頁面地圖）→ report.js → almanac.js（只有 `news/index.html`，排在 front.js 前）→ front.js（新聞卡頁 card.js；事件串頁 thread.js；暫時頁 adhoc.js，不載 tags.js；來源狀態頁 sources.js，只載 site.js → bar.js → look-standard.js → sources.js；頁面地圖 map.js，載 site.js → bar.js → look-standard.js → rows.js → category.js → map.js），執行時 `window.AIR` 已在；category.js 要排在 report.js、map.js 前（直接呼叫 `A.category.render`、`A.category.cards`）；新頁面腳本同樣 `defer` 排在 site.js 後。CSS：site.css → ui.css（全站）→ report.css（新聞各頁共用）→ front.css（本日焦點；事件串頁借它的篩選標籤）→ rows.css（沒有 front.css 的頁排在 report.css 後）→ look-standard.css → 頁面自己的 category.css、card.css、thread.css、adhoc.css、sources.css、map.css（檔內自帶一般外觀的規則；來源狀態頁、頁面地圖只載 site.css → ui.css → report.css → look-standard.css → 自己的 CSS）。首頁：site.css → home.css，site.js → `travel/assets/search.js`（旅遊門算下一件）→ home.js；404：site.css → ui.css → look-standard.css → page404.css，site.js → bar.js → look-standard.js → page404.js；旅遊頁：site.css → ui.css → look-standard.css → travel.css，site.js → bar.js → look-standard.js → search.js → picks.js → timeline.js → travel.js（內容頁 `travel/event.html` 同一套，不載 timeline.js、最後一支換成 event.js；店家頁 `travel/places.html` 不載 picks.js、timeline.js，最後一支是 places.js）。bar.js、look-standard.* 在 `assets/`。
- 每個 HTML 的 `<head>` 有 inline 防閃腳本：首次繪製前套 `air-theme`（`data-theme`＋`<meta name=color-scheme>`）、`air-look`（`data-look`，只寫地圖、一般；藍圖由 site.js 設）與 `air-size`（`data-size`）；首頁只套配色。
- 部署後約 10 分鐘的快取空窗會混到新舊檔：不為空窗寫容錯（〈相容性〉），共用檔（bar.js、search.js、rows.js、category.js）的函式直接呼叫、不先檢查在不在。常設的只有選用模組檢查：用 `A.tags`、`A.look`、`A.almanac` 前先檢查（tags.js、look-standard.js、almanac.js 載入失敗時少該功能）。資料檔抓不到照一般錯誤處理（各頁怎麼顯示見〈頁面要點〉）。
- `?v=`：`index.html`、`404.html`、`news/index.html`、`news/card.html`、`news/thread.html`、`news/adhoc.html`、`news/sources.html`、`news/map.html`、`travel/index.html`、`travel/places.html`、`travel/event.html` 引用 `assets/`、`news/assets/`、`travel/assets/` 的每個 CSS、JS 都帶 `?v=<台北日期＋兩位序號>`（例 `2026112101`）。改了任何 CSS、JS → 十一個 HTML 的 `?v=` 全部換成同一個新值、一起 commit。HTML 本身仍快取 10 分鐘。
- 附圖（rows.js `picture`）：直接連原站，不下載進 repo；一律 `referrerpolicy="no-referrer"`（多數圖床擋外站 referrer）、固定寬高比（不跳動）、先掛 `error` 再設 `src`，載不到就整個移除、不留破圖。縮圖 `loading="lazy"`；大圖不用 lazy（展開列的展開才建），新聞卡頁的加 `fetchpriority="high"`。圖載好後墊淺底（`.is-in`，深淺色都一樣），透明底的黑字標誌在深色模式才看得見。
- 旅遊照片（picks.js `image`、`credit`、`figure`，旅遊頁與內容頁共用）：同樣只連結、不存檔，做法同上；只用維基共享資源上 `CC0`、`CC BY`、`CC BY-SA`、`Public domain` 的，或官網寫明允許轉用的。作者（連出處頁）・授權（連授權網址）・拍攝一律要寫：內容頁寫在圖下，旅遊頁收在頁尾的「照片出處」開關（一件一行）；兩處都寫「照片直接連原站，畫面上有裁切」（授權要求註明有改動）。

樣式：
- 範圍隔離：`look-standard.css` 只用 `[data-look=standard]` 開頭的選擇器；地圖寫在 `[data-look=atlas]`；`front.css` 的規則對象只限 `.fp`／`.fp-*`、`card.css` 只限 `.cd`／`.cd-*`、`rows.css` 只限 `.rw`／`.rw-*`、`category.css` 只限 `.cp`／`.cp-*`、`thread.css` 只限 `.th`／`.th-*`、`adhoc.css` 只限 `.ah`／`.ah-*`、`sources.css` 只限 `.sx`／`.sx-*`、`map.css` 只限 `.mp`／`.mp-*`、`home.css` 只限 `.hm`／`.hm-*`、`page404.css` 只限 `.nf`／`.nf-*`、`search.css` 只限 `.sf`／`.sf-*`（另有開著時加在 html 上的 `.sf-open`、工具列按鈕 `.ed-search`）、`travel.css` 只限 `.tv`／`.tv-*`（都可加 `:root[data-theme]`、`[data-look]` 前綴），不對 `:root`、html 本身設值；藍圖是不加外觀選擇器的基底樣式。report.css 的共用元件另有前綴：分類面板 `.cm-*`、標籤 `.tg-*`、找不到這個分類 `.wip-*`、工具列的事件串連結 `.ed-thread`。別頁借用的元件（事件串目錄的 `.fp-fq` 篩選標籤）樣式留在原檔，不在借用頁覆寫；一般外觀的篩選標籤寫成 `:is(.fp,.th) .fp-chip`。
- 排色兩色：關注色 `--row-watch`、其他色 `--row-other`（report.css，淺色、深色各一組），元素寫 `data-row`（`watch`／`other`／`lens`）由 report.css 轉成 `--row-c`。分類面板、來源狀態頁區標題、頁面地圖的短線照分類所在的排（視角畫灰線）。列表列左緣不畫線、段標題不放色塊：畫面上沒有字說明的顏色不放。
- 顏色代幣用 `light-dark(淺色, 深色)` 一份寫完，跟著 `color-scheme` 換；不另寫一組深色覆寫。新顏色先找現有代幣（`--color-hot` 紅、`--color-warm` 橘、`--color-good` 綠、`--color-surface` 圖面與面板底）。
- 地圖一律圓角（`--r-sm` 6px、`--r-md` 10px）；一般 5px、10px；藍圖一律方角；唯一例外是旅遊的葉形照片（travel.css `.tv-leaf`、search.css `.sf-leaf`：對角兩個圓、兩個尖，三種外觀都一樣，使用者 2026-12-31 定案）。
- 斷點用 em：窄版 `max-width:40em`、寬版 `64em`。
- 觸控（`pointer:coarse`）可點元素至少 44px 高（分類頁排序鈕與天的收合列、列表列「收起」、月曆開關、月曆的日期、箭頭、各分類速覽的段標題、頁面地圖每頁一段的標題列、總覽表的頁名與段內連結都是）；例外：事件串目錄的過濾標籤（緊密排列，見 front.css）；來源狀態頁表格裡的網址（一列約 22px，觸控時只顯示、不可點，見 sources.css）。
- 內文行高：摘要、AI 解讀 1.85（一般外觀 1.9），字 17px 起；一句話預覽 1.65–1.75。段距要明顯大於行距。
- 文字寫滿欄寬：標題與內文的 `text-wrap` 維持預設（balance 把兩行標題切半；pretty 在 iOS WebKit 整段提早換行）；不用兩端對齊（窄欄中英混排會拉開字距）；文字欄不另設 `max-width`（頁寬 `--page` 780px，一行約 40 個中文字，三種外觀一樣；來源狀態頁是表格，放寬到 920px）。
- 工具列上方、下拉面板（含手機底部面板）頂端都不畫粗線，三種外觀一樣（使用者定案）。
- `body{overflow-wrap:break-word}`（site.css）讓長英數字串放不下才斷；不改成 `anywhere`（會改變最小寬度，表格欄被擠成一字一行）。
- 字型：藍圖、地圖用思源黑體（Noto Sans TC，新聞各頁的 HTML 載入）；條目標題用內文字型（窄體英數夾在中文裡會黏成一團），時刻、張數、家數等數字用 `--font-num`（藍圖 Barlow）；一般外觀只用系統字；首頁門上的大字用思源黑體 900（index.html 載 400..900 字重）。
- 改排版後用 iOS 模擬器的 Safari 看一次（桌機 Chrome 看不出 WebKit 的換行差異）。

互動、無障礙：
- 主要內容包在 `<main id="main">`（首頁是裝兩扇門的 `main.hm-doors`）；`<body>` 最前面有略過連結。
- 下拉面板（分類、版面）共用 bar.js `dropdown()`：同時只開一個；Esc、點外面、× 收起（Esc、× 收起後焦點回按鈕）；打開時焦點移入。面板內是連結清單、用 Tab 走，不用 ARIA menu。
- 按鈕列（事件串目錄的過濾標籤、來源狀態頁的狀態篩選）：`role=toolbar`＋`aria-pressed`（按鈕文字不隨狀態改）＋`focusgroup`，不支援時 bar.js `roving()` 補方向鍵；不能按的用 `aria-disabled`（不用 `disabled`，方向鍵才不會卡住）。分類頁的排序鈕只有兩顆：`role=group`＋`aria-pressed`（同「版面」面板的分段鈕）。
- 搜尋面板是原生 `<dialog>`（`showModal()`）：Esc、點外面、× 都收起，焦點回原本的按鈕；↑↓ 換列、Enter 打開，注音選字中的 Enter 不算；開著時頁面自己的快捷鍵（J／K／O）不作用。
- 狀態不只靠顏色（加線、打勾、圖示）；強制色彩模式（`forced-colors`）改用外框或底線標示；`prefers-reduced-motion` 時關掉動畫與轉場。
- 放不下就換行，不做橫向捲動的導覽列（桌機滑鼠點不到藏起來的項目）。
- 手機（≤40em）一律有右下角功能鈕（`html.has-fab`），頂端工具列收起、不凍結，沒有另外的手機工具列排版：工具列上每一項都要在扇面有一格、圖示相同（搜尋例外：常駐在功能鈕左邊，扇面不重複放；使用者 2026-12-31 定案）；面板留在工具列 DOM 裡，由扇面從底部打開（`.is-sheet`）。

## 頁面要點（細節在各檔註解）

- 首頁（home.js，使用者 2026-12-18 定案「兩扇門」：簡潔、但每次打開都有一句勾人點進去的話）：沒有工具列、報頭、手機功能鈕；左上角小字「AI Reports」（h1）、右下角（窄版左下角）小字「內容由 AI 從公開來源整理，可能有誤」，都疊在門上。每個類別一扇門，顏色照順序輪四組（深墨藍、淡灰綠、深紫、淡灰，淺深色各一套）；大字＝`catalog.json` 的 `title`（門越多越小），下面一句「小字＋大字」（各最多兩行，並排時保留同樣高度讓大字對齊）。鉤子：新聞＝本日焦點時間窗內照 `byImportance` 最前面那則（小字「今天 N 張，最受關注的是」，`today` 不是台北今天時「近 24 小時最受關注的是」，時間窗內沒卡時「最近一批，最受關注的是」）；旅遊＝讀 `travel/events.json`，寫下一件值得專程去的事（使用者 2026-12-31 定案；小字「下一件，9 天後」「下一件，明天」，日期未定案的加「暫定」「預測」；大字活動名），沒有下一件寫「正在進行，到 M/D」，再沒有或讀不到時「最近查證的是」，接 `travel/focus.json` 第一筆；其他類別＝「最近：」＋ focus 檔第一筆。鉤子算不出來只留大字，一扇壞了不擋另一扇；`catalog.json` 讀不到只寫一行錯誤與新聞、旅遊的連結。離開超過 5 分鐘再回前景，重抓並重挑。門縫中間一條膠囊形搜尋框（`.hm-find`，「搜尋新聞與旅遊」；使用者 2026-12-31 定案）：看起來像輸入框、其實是按鈕，按了打開全站搜尋。
- 報頭（bar.js，首頁以外每頁都用；404 是「首頁｜搜尋｜版面」、旅遊頁與店家頁與內容頁是「首頁｜旅遊｜搜尋｜版面」）：凍結的工具列＋大標題。左邊「首頁」（連全站首頁 `../`；新聞各頁一律有，手機在功能鈕內圈）、「新聞首頁」（連本日焦點 `./`；按鈕叫新聞首頁、頁名與大標題仍是本日焦點，使用者定案）、右邊一組「搜尋｜分類｜事件串｜版面」（搜尋由 bar.js `toolbar()` 自動加，頁面不用自己放）（組裡第一個 `margin-left:auto`，ui.css；「事件串」帶 `.ed-thread`）。本日焦點不翻日期。「新聞首頁」只在本日焦點標目前位置；「事件串」連事件串目錄（`thread.html`；在事件串頁、事件串目錄標目前位置）；分類頁、新聞卡頁、暫時頁、來源狀態頁、頁面地圖的工具列都不標（分類頁、頁面地圖的目前位置標在分類面板裡）。工具列放不下就換行。bar.js 量工具列高度寫進 `--bar-h`（`scroll-padding-top`、黏頂標題讓開它；不凍結時記 0）。
- 全站搜尋（search.js，使用者 2026-12-31 定案：每一頁都能搜全站任何素材，做法像文件站的搜尋）：入口四種——工具列「搜尋」、首頁搜尋框、手機右下角常駐的「搜尋」鈕（往下讀時跟功能鈕一起退開）、⌘K（Windows 是 Ctrl K）或 `/`。桌機是浮在上方的面板，手機滿版、內容讓開鍵盤。由上而下：輸入列（「內文」開關：每一筆都帶一句話）、分頁「全部｜活動｜店家｜新聞」附筆數（0 筆的不能按）、結果；沒打字時是最近搜尋與例句。「全部」先列活動 5、店家 4、新聞 6，各接「看全部 N …」；單一種先列 60 筆，再按「再看」。每一筆是「哪裡 › 標題 …… 日期或開不開」，符合的字標底色；標題沒中、一句話中了才帶出一句話，只中標籤的寫「提到：…」。活動、店家的比對用 `AIR.trip`（跟旅遊頁、店家頁結果一致；店家可打「新宿 晚餐」），名稱（含活動的別名）中的排前面，中的程度一樣時有日期的在前、等下一屆的在後（右邊寫「等下一屆」）；打月份（「2月」）只找活動與新聞；新聞標題中的排前面，再依日期新到舊，每個詞都要中；一兩個英數字的詞要前後斷開（「AI」不中「Taipei」）。資料第一次打開才抓：旅遊與最近兩週新聞，開始打字再抓其餘的週；某一份讀不到寫一行說明、其他照常，下次打開再試。點新聞、活動時記下清單順序（`air-trail`、`air-travel-trail`），內容頁的上一則／下一則照這份走。
- 旅遊頁（travel.js、timeline.js；使用者 2026-12-31 定案）：大標題「什麼時候去哪」，右邊（手機是上方三格）「時間｜熱門｜全球」，左邊類型篩選，換看法時類型不變。頁尾一行「找店家、看現在開不開：現在去哪 ›」連店家頁。辦完等下一屆、日期還沒公布的都列，照片變灰、枝是虛線、圓點空心，日期寫「往年 2 月中旬」。
- 旅遊頁的全球（atlas.js；使用者 2026-12-31 定案）：上面一行「10 個國家　18 件」，一國是「‹ 全球　日本　6 件」。世界圖有活動的國家上色、旁邊標「日本 6」，標籤不互蓋、離得遠的連線；手機開頁對準放得下最多國的那一段，左右滑看其他地方。標籤放不下、離圓點太遠，或手機超過 14 國時，最密的洲先合成「歐洲 15 國」，點了看那一洲。點國家從世界放大過去（約 0.7 秒；系統設定減少動態時直接換），一件一個點，等下一屆的空心；同一件在好幾個城市各標一個點，副點寫地點名。地圖下面一定有清單，地圖載不到也走得完。
  - 時間＝時間軸：樹幹在正中間由上往下走（藍圖是直的比例尺、地圖是一條河、一般是細線），這個月起 12 個月，一件一片葉子，照片一邊、文字對面、左右交錯；手機不放一句話。月份列黏在工具列下面，有活動的月份有一個點，點了捲到那個月，捲動時標出現在看到哪個月。「今天」標在第一個月；跨到後面月份的寫「還在進行：名稱（到 9/26）」，不重複放照片；沒有活動的月份縮成一行「還沒收到」；超過 12 個月的接在最後、寫年份。葉子捲到才從枝頭張開（捲動驅動的 CSS 動畫；減少動態或不支援時直接顯示）。
  - 熱門：葉形小圖加名稱、日期、國家與幾天後，桌機兩欄、手機一欄；等下一屆的排在後面。
- 內容頁（event.js）三種狀態：有日期的照常；等下一屆的，日期與月份條是往年時間，不倒數，照片前一塊說明「2027 年這一屆已經結束，查到新日期會更新」，介紹「這是什麼」提到「為什麼值得去」前面，不列「要先訂的」，「怎麼安排」標明是哪一屆的資料，「場次與依據」換成「歷屆日期」；已經收掉的（`events.json` 的 `closed`）整頁只有「已經結束」與回旅遊頁的連結。
- 分類（bar.js `categoryMenu`）：一顆下拉，按鈕同「版面」只放圖示與文字、不加下拉箭頭（使用者定案），圖示是一排書（兩本直立、一本斜靠）。面板欄名「新聞卡（近 7 天）」，下分三排，每排標題＋說明（`index.json` 的 `rows[].title`、`note`），排內是分類頁連結（`./?c=<分類>`，名稱取 `categories[].title`，順序照 `index.json`），文字前一條排色短線；每個分類名後靠右寫近 24 小時張數（灰字等寬數字；0 張的整列變灰但照樣能點；欄名接「・數字是近 24 小時張數」；面板打開時才抓 `cards/recent.json`，超過 5 分鐘再開才重抓，抓不到就不放數字。算法同本日焦點的時間窗：讀輕量條目 `categories` 的鍵，不收標重複、舊新聞、封存，新增或 refocus 補充在 24 小時內；和各分類速覽的「看今天全部 N 張」不同，那個只算今天）。最下面一行「頁面地圖 ›」（`map.html`）。目前的分類（頁面地圖是「頁面地圖」那行）`aria-current=page`。面板同「版面」貼按鈕右緣展開，窄桌機超出左緣時 `fitIn` 往右移回來。手機扇面外圈「分類」（事件串目錄另有「過濾」）、「版面」，內圈首頁、新聞首頁、事件串；過濾面板標題「依分類過濾」。
- 本日焦點（front.js）：讀 `cards/focus.json`，不翻日期；報頭之下只有「各分類」速覽，不另列頂部焦點清單（使用者 2026-12-15 定案：焦點新聞併進各分類）。條目是 rows.js 的列表列（見下），上方小字的時間寫事件時間（`event_at`，來源最早的發布時間）是多久前（滑過看完整時間；進不進時間窗仍看 `focus_at`），每張一樣（沒有頭條樣式，使用者定案），記號照常標。沒有分類過濾標籤。寬螢幕（≥75em）左邊空白處固定一份分類目錄（`.fp-toc`，頁內跳段、標出現在讀到的分類），窄一點就不放。速覽：不放標題、說明與排名（使用者 2026-12-17 定案：每個分類近 24 小時最重要的 3 張；焦點新聞全收、可多於 3 張，同一張只列一次）；照 `index.json` 的三排分塊，塊與塊之間一條細線；塊內每個分類一段，段標題（h2）「分類名 …… 看今天全部 N 張 ›」整條連分類頁（使用者 2026-12-22 定案：N＝點過去的分類頁「今天」那組幾張，讀 `focus.json` 的 `today.categories`；今天還沒有卡時只寫「看全部」）、黏在工具列下方，下接列表列（上方小字不列這段的分類）；挑卡＝時間窗內輕量條目 `categories` 有這個分類的卡：焦點（時間窗內照 `focus.json` 順序的前 `limit`〔10〕張）還沒列過的全收，不滿 3 張再照 rows.js `byImportance`（事件分量 → 熱度名次 → 時間）補，段內照 `byImportance` 排；全頁不重複（一張卡只列在第一個挑到它的分類），整段被扣光寫「這個分類近 24 小時的卡都列在前面的分類裡。」；時間窗內沒有卡的分類合成每排最後一行「近 24 小時沒有新卡：…」；退回最近一批（時間窗內沒有卡）時同樣的速覽改用整份 `focus.json`，段內文字的「近 24 小時」換成「最近一批」。月曆與農民曆（almanac.js；樣式摘要另見 front.css 註解；使用者 2026-12-23 定案：要完整月曆、可切月份，但重點是新聞、不能佔版面）：平常只有大標題右邊兩行小字「11 月 26 日 星期四／農曆十月十八」與箭頭，不增加報頭高度；點了月曆才浮在新聞上面、不推擠清單，點外面或 Esc 收起。月曆左邊整個月的月曆（週一起算、固定 6 週所以翻月高度不變、前後月日子淡色；放假紅字加粗、今天實心圓、選到的那天圓框；底色圓＝那天收集到的素材量〔讀取則數，`sources-status.json` 的 `read_by_day`〕，越多越深，以近 31 天最多的那天為滿格分 5 級，則數在 title，不另放圖例），右邊是選到的那天（預設今天）：大字日、月與星期、節日與節氣外框、農曆、干支生肖年、沖煞、宜、忌，最下面「N 月的假期」列翻到的那個月碰到的連假（起訖、名稱、天數）。換月：箭頭、手指左右滑、PageUp／PageDown，新的一頁照方向推進來（Web Animations，不用套件；`prefers-reduced-motion` 時不動）；點日期或方向鍵選日子，選取框滑過去；離開今天才出現「今天」鈕。翻到的月份與選的日子記在 almanac.js 模組裡，重畫不跳掉（不存 localStorage）。可翻 2026 年 1 月到後年 12 月。窄版（≤ 40em）浮出的月曆滿寬，月曆在上、選到的那天在下；放假規則 2026 年起適用，已照 115、116 年官方日曆表核對（放假 120、121 天），`PUBLISHED`（2027）之後的年份畫面註明照現行規則推算，人事總處公布新一年、核對過就改它；lunar.js 最多等 3 秒，晚到的到了再補，載不到只剩國曆一行；開著過午夜就地換成新的一天。時間窗內沒有卡時工具列上方一條黃色橫幅（`.stale`，report.css）標最後更新。開著每分鐘更新多久前，回前景重抓（速覽挑的卡變了才整頁重畫，只有張數變了就地改「看今天全部 N 張」；展開中的列保持展開）。不標「新」。速覽後、頁尾前是記號說明。頁尾右邊一行來源狀態入口（使用者定案，連 `sources.html`；窄版換行到說明下面）：「今天　新增 N｜補充 N｜來源 連得上/全部 ›」——新增、補充讀 `focus.json` 的 `today`（`date` 不是台北今天寫 0）；來源＝`sources-status.json` 的主線單位（板凳、待檢、停用不算）中 `ok` 不是 false 的個數／主線單位數，有連不上時「來源」那段紅字加 ✕；最後一輪（`built_at`）超過 8 小時改寫紅字「✕ N 小時沒更新」（排程一天約 4 輪；使用者定案）。`sources-status.json` 畫完清單再抓、不擋新聞，抓不到就不放「來源」那段；每分鐘重算、回前景重抓。
- 新聞卡列表列（rows.js，本日焦點、分類頁、事件串頁）：小字（列記號　這頁以外的分類・時間・家數，頁面可再接一項，如社群頁的平台熱度）、標題、右邊箭頭；標題不是連結，點開在頁內展開。小字位置：藍圖寬版時間在左欄、記號在標題下，窄版小字在標題上；地圖、一般在標題下。鍵盤：J／K 下一則／上一則、Enter 展開、O 開新聞卡（面板或輸入框裡不作用）。滑鼠移上或手指按下就先抓卡檔；抓的時候放三條淡灰字行佔位。列記號（見〈用語〉；使用者定案）：文字標籤、不放圖示，手機照樣顯示字；樣式見〈用語〉；順序固定「緊急／遭利用 → 重要 → 熱門 → 切身 → 形式」，小字各項只用間距分開；熱門的 `title` 寫原因（「媒體報導量在近期前 5%（26 家）」「HN 1,471 分」）。分類名灰字（一般外觀同樣灰）。「・」「、」接在前一項尾巴（`:has()`），換行時只留在行尾、不落在行首。網路討論同一種標籤（墨色），不用黃底與圖示。最後一段 log 是補充的，標題下一句：「更新 HH:MM」＋更新句（藍圖左邊一條細線、地圖淡底塊）；更正用紅字「更正 HH:MM」（不用藍，藍代表重要）。有附圖的在標題與箭頭之間放小縮圖（112×75，窄版 84×63，裁切填滿），展開後換成內文最上面的大圖（16:9、完整顯示不裁切、小圖不放大、留淡底）與「圖：〈媒體名〉 ↗」連原文；沒有圖的列不留空位（使用者 2026-12-24 定案）。展開時才抓那張卡的檔（`cards/<Y>/W<ww>/<NNNN>.json`），列大圖、摘要、AI 解讀、領域欄位，最後一列「開新聞卡｜分類 X、Y（連分類頁，不列本頁的分類）｜標籤 ▾」（「標籤」打開分「基本標籤」「其他標籤」兩段；不重列這張卡的分類名與頁面已寫的事件串；事件串逐段連到事件串頁），最底下靠右一顆「收起」（收起後焦點回標題列；標題已被工具列或黏頂段標題蓋住時，把這一列捲回它們下方）；抓不到只在那一列顯示一行錯誤，收起再點開重抓。不展開的 `link()`（暫時頁）：同樣的上方小字與更新句，標題連新聞卡頁（觸控時整列可點），下接一句話（不截斷）。
- 記號說明（rows.js `legend`；本日焦點、分類頁、事件串頁、暫時頁、新聞卡頁的頁尾前，有列表列才放；來源狀態頁、事件串目錄、頁面地圖不放）：收在「記號說明」開關裡、預設收合，樣本用同一個元件、每個一句定義：緊急、遭利用、重要、熱門、切身、形式、更新 HH:MM、更正 HH:MM、網路討論；最後一句「記號順序固定：…」。新聞卡頁只列六個記號（那頁的更新、更正、網路討論是另一種寫法）。
- 新聞卡頁（card.js）：由上而下——特殊狀態（有才顯示，標題上方一行框線說明：已封存「已封存（M/D）：之後的發展看事件串〈…〉」，封存日＝新增加 7 天、寫入時就封存的用新增那天；重複「這件事已併入另一張新聞卡：〈X 的標題〉」；網路討論「網路討論，未經媒體證實」）→ 列記號（同列表列，讀輕量條目，沒有條目用卡檔的 `tags` 與 `heat`）　分類（排色、連分類頁，取輕量條目 `categories` 的鍵；標重複的卡沒有分類、照常打得開）・事件時間（`event_at`，M/D（週）HH:MM，不折行）→ 標題 → 跳轉標籤（有補充時「更新 ↓」到最新一段補充；「N 家報導 ↓」到來源，家數 `heat.outlets` 只在這裡出現，0 家寫「來源 ↓」；是按鈕不是 # 錨點，網址的 # 是編號），同一行靠右「分享」（有分享頁的卡才放：觸控裝置叫出系統分享選單，其他複製分享頁網址、字換成「已複製網址」2 秒）→ 附圖（同列表列的大圖；出處的媒體名和來源清單重複是例外）→ 摘要（不顯示一句話）→ 補充段落（左側色線＋「更新 M/D HH:MM」；更正紅線＋「更正 M/D HH:MM」；改過標題的那段附「原標題：…」；原文不改）→ AI 解讀 → 領域欄位 → 事件串區塊 → 來源 → 標籤 → 上一則／下一則 → 記號說明 → 頁尾編號（等寬字）。事件串區塊（讀卡上的 `tags.thread` 套 `threads.json`，與 `cards/thread-index.json`）：「事件串　〈名稱〉」＋「看整條事件串 →」，依事件時間列同事件串的卡（日期＋標題連該卡，這張寫「這張」），只列這張前後各 2 張；層級取最具體那層、那層只有這張就往上、到頂都只有這張不放（事件串名留在標籤）；兩條不相干的事件串各一塊；標重複的卡不放；各卡標題與時間依編號讀週索引（只讀這張前後幾張所在的週）。來源：標題列「來源　N 個地區」，先列 5 家（媒體名、官方／社群／彙整類型、地區、時刻〔跟事件不同天加日期〕、↗），其餘收進 `<details>`「顯示其餘 N 家」（同一家多篇時寫「則」）。標籤：小標「基本標籤」直接列基本標籤，加值標籤收進「其他標籤」開關（收合時 `hidden`）；不重列頁上已有的分類名、事件串、來源媒體，台灣關聯「無」、形式「新聞」不列；國家照 `Intl.DisplayNames` 寫中文國名，機構、人物套別名表。上一則／下一則：從本日焦點、分類頁、事件串頁、暫時頁的清單點進來才有，照那份清單的順序（標「照「本日焦點」的順序」）；直接開網址不放。外部連結只收 http(s)；編號不對或檔案不存在顯示「找不到這張新聞卡」；`hashchange` 換卡。
- 分類頁（category.js）：讀 `cards/recent.json`，列近 7 天（台北日曆日：今天往回 6 天）輕量條目 `categories` 有這一頁的新聞卡（標重複的不收；封存、late 照列）。報頭一行：桌機「分類名　近 7 天・N 張 …… [最新｜重要]」（沒有卡只寫「近 7 天」、不放排序），手機第一行分類名＋排序、第二行「近 7 天・N 張」（使用者定案）。排序鈕兩顆相連、選中的淡底粗字，附圖示（最新＝時鐘、重要＝秤砣）；預設最新，選擇存 `air-category-sort`（所有分類頁共用，不進網址）；按了整頁重畫（展開中的列保持展開、焦點留在那顆鈕）。有分區的頁以分區為主：卡進 `categories[代號]` 列的區（社群一張卡在每個有熱度的平台區各列一次，上方小字加該平台熱度「85 推」「641 分」「30 回覆」），區標題放大、右邊張數（`alarm` 區紅色），沒有卡的區不放。選「最新」：區內（沒有分區的頁整頁）依天分組，每天一個 `<details>`（收合列寫「今天 11/25（三）」「昨天 11/24（二）」、再往前「11/23（一）」，右邊張數；每區只展開最新有卡的一天——今天有卡就是今天，午夜到第一輪之間今天還沒有卡時展開前一個有卡的天；重畫時手動開關過的天照原樣，跨午夜回到預設），同一天放那天的時刻新到舊（`heat:<平台>` 區照該平台熱度）；選「重要」：不分天，照 `zones[].order`。區標題與天的收合列都不黏頂。卡放事件時間（`event_at`）那天；補充過的移到最後補充（`supplemented_at`）那天，上方小字的時間改寫「報導 M/D」（事件時間那天），標題下是 rows.js 的更新句；更正、掛來源不移。上方小字時間寫 HH:MM（選「重要」時 M/D HH:MM）、家數 `heat.outlets`。每張一樣，沒有頭條樣式（淡底、大字、一句話預覽都不用；使用者定案）。沒有卡：「近 7 天沒有符合的新聞卡。」＋其他分類的連結（三排，同分類面板）。頁尾前是記號說明；頁尾「這一頁收：〈`summary`〉。」＋「看這一頁完整的收卡規則 ›」（`map.html#<代號>`）。回前景重抓，台北日期或 `built_at` 變了才重畫（展開中的列保持展開）。
- 事件串頁（thread.js）：`thread-index` 找事件串（名稱先照 `threads.json` 換成目標名稱；目標名稱不在索引就照原名找；都沒有顯示「找不到這條事件串」與看事件串目錄、回本日焦點）。報頭：有上層時標題上方一行「上層名 ›」連回上層；大標題＝事件串名；下一行狀態標籤（進行中主色底、沉寂與歸檔灰框）＋「N 張・M/D 起」（有子事件串的卡時寫「N 張（含子事件串）」；沉寂加「7 天沒有新卡」、歸檔加「90 天以上沒有新卡」）；子事件串（兩張以上的）列「子事件串　名稱（張數）」；兩張以上時放「跳到最新 ↓」按鈕（捲到最新一張、焦點移到它的標題列；網址的 # 是事件串名，不用錨點）。時間軸依事件時間舊到新：左側直線、每張一個方點（最新實心；地圖、一般外觀為圓點），條目是 rows.js 列表列（左緣換成方點、上方小字不列分類，時間寫 M/D（週）HH:MM・N 家）；相鄰兩張相隔 7 天以上（台北日曆日）插「⋯ N 天沒有新卡」。上層事件串頁收子事件串的卡（`thread-index` 已列進上層），在小字最前面標子事件串名（只有一張卡的子事件串也標）。各卡的輕量條目依編號讀週索引（每份只讀一次），讀不到、標重複的不列。時間軸後是記號說明。
- 事件串目錄（thread.js，`thread.html` 不帶 hash）：大標題「事件串」，下方分類篩選標籤（front.css 的 `.fp-fq` 元件，手機功能鈕的過濾面板照樣代按；事件串的 `categories` 有任一個選到就留下；存 `air-thread-filter`）。三區進行中、沉寂（「・7–90 天沒有新卡」）、歸檔（「・90 天以上沒有新卡」），區標題寫個數（篩選後改成看得到的數，沒有就整區藏），各區依 `latest` 的事件時間新到舊。只有一張卡的事件串（`count` < 2）不列，子事件串也一樣。進行中的上層事件串兩行（名稱、張數・最新 M/D；第二行灰字最新一張的標題），其餘一行；子事件串（目錄裡有的）縮排在上層底下、不論自己的狀態，跟所在區不同時加狀態。歸檔依最新一張的月份收進 `<details>`（預設收合）。觸控時整列可點。頁尾一句說明只列兩張以上。
- 暫時頁（adhoc.js）：不進任何選單、面板或目錄。報頭：大標題＝`title`、「臨時查詢・M/D HH:MM 查詢・N 張」、灰底說明列。清單依事件時間分天（新到舊，段標題黏在工具列下方，樣式 adhoc.css 的 `.ah-dh`），同一天內依重要程度（`byImportance`）；每張是 rows.js 的 `link()`：上方小字「分類・HH:MM」、標題連新聞卡頁、一句話；不在頁內展開；不標 `op`，只照卡的 `last_update` 標更新；列記號照資料標（暫時頁資料只有 `weight`、`heat_rank`，所以只會出現重要、熱門）；清單後是記號說明。代號不合法、檔案 404、`slug` 對不上：「這份臨時查詢已刪除或不存在；裡面的新聞卡照樣能從本日焦點、分類頁、事件串頁找到。」＋回本日焦點。事件串名、暫時頁代號從網址來，一律當純文字。
- 來源狀態頁（sources.js）：不進任何選單、面板或目錄，只從本日焦點頁尾的入口進來。報頭「新聞來源」＋「最後一輪 M/D HH:MM・近 24 小時 N 輪・N 個抓取單位」；最後一輪超過 8 小時，工具列上方黃色提示（`.stale`）「最後一輪是 N 小時前，收集可能停了」（每分鐘重算）。狀態篩選列（全部｜連不上｜快進板凳｜沒有新稿，附個數，0 個的不能按；選中的那一類重抓後變 0 個自動退回全部）、圖例（讀取、收錄兩色）。依清單的區分段（共用、關注、世界、視角，板凳、待檢、停用有來源才出現，沒有的頁尾寫一句；區標題前一條排色短線：關注、世界兩色，視角灰線，共用與板凳、待檢、停用不畫；右邊「N 個・讀 N・收 N」），每區一張緊湊表格、一個來源一行（使用者定案：長條短、每列不高、留白少）：來源（同名的加備註；同一行接網址，截斷）｜長條（7.5em、8px：長度＝讀取，以全部來源最大值為滿格，深色段＝收錄；連不上紅斜紋）｜讀取｜收錄｜最近收錄｜狀態（圖示＋文字，同一行接原因，完整在 title）。狀態：連不上＝最後一次抓取出錯（淡紅底）；快進板凳＝主線、沒釘選、連續 `near_rounds`（11）輪以上沒收錄（淡黃底；比沒有新稿優先；門檻照資料，不寫死）；沒有新稿＝近 24 小時讀取 0；板凳區寫「板凳・上次抓 M/D」，待檢、停用寫區名。同一區內依連不上、快進板凳、沒有新稿、正常，再依讀取多到少。手機每列兩行（名稱＋狀態｜長條、讀、收、M/D），不顯示網址與原因。只讀 `schema` 2；資料 404 或格式不對：「來源狀態還沒產生；收集程式跑完下一輪就會出現。」＋回本日焦點。回前景重抓（`built_at` 變了才重畫，篩選保持）。所有欄位當純文字，網址只收 http(s)。
- 頁面地圖（map.js）：哪些是一頁、每一頁收什麼、裡面怎麼分；入口只有分類面板最下面一行與分類頁頁尾。報頭「頁面地圖」＋「哪些是一頁、每一頁收什麼、裡面怎麼分」。共通規則：第一句程式算（「全部 N 張卡（近 7 天）。一張卡可以在好幾頁，平均 X 頁；只在一頁的 N 張；沒有任何一頁收的 N 張。」），後面接 `index.json` 的 `common`。總覽表：排｜頁｜頁內分區｜近 7 天張數（每排一個 `<tbody>`，排名跨列；頁名連到下面那一段），最後三列固定頁（本日焦點、事件串、新聞卡）；手機隱藏「排」欄。之後每排一段（排名＋說明），每頁一個 `<details id="<代號>">`（標題列：排色短線、頁名、「近 7 天 N 張・近 24 小時 M 張」；M＝分類面板同一個數，用 bar.js `categoryCounts`）：收、不收（沒有就寫「沒有排除條件」）、分區（每區名稱、張數、條件；`multi_zone` 不是 true 的加「一張卡只進第一個符合的區。」；沒有分區寫「不分區」）、排序（`order_text`）、實際抽到（主題前 10、形式前 5、台灣關聯的張數，其餘合成「其他 N」）、跟別頁重疊（只在這一頁的幾張；同時也在哪幾頁各幾張，連到那一段）、「打開這一頁 ›」。張數那批卡＝分類頁同一份（`A.category.cards`：近 7 天、不收標重複，封存、late 照列），總覽與各段的張數一定等於分類頁報頭，分區張數等於分類頁那一區列出的數量。`#<代號>` 打開那一段、捲過去、焦點移到它的標題列（`hashchange` 也一樣）；不認得的 hash 不理。不放記號說明。
- 找不到這個分類（report.js）：`?c=` 不在 `index.json` 的分類裡時，報頭小字「分類」＋大標題「找不到這個分類」，一段說明（網址裡的代號當純文字、最多 40 字）與回本日焦點；不轉址。樣式是 report.css 的 `.wip-*`。
- 外觀「一般」：代幣與共用元件在 look-standard.css；列表列在 rows.css，各頁的差異在各頁自己的 css。單欄清單，記號只有字色（重要＝連結藍、緊急等＝紅）。

## 新增類別

1. 類別代號：小寫英數與 `-`，定了不改；`assets`、`index`、`front`、`cards`、`adhoc`、`thread`、`map` 是保留字（新聞的分類代號同樣不能用）。
2. 建 `<代號>/index.html` 與自己的資料，並提供 focus 檔（格式同 `news/cards/focus.json`：`cards` 每筆至少 `id`、`title`、`focus_at`）；首頁那扇門預設寫「最近：」＋第一筆的標題，要別的說法就在 home.js 的 `HOOKS` 加一個同代號的鉤子。
3. `catalog.json` 的 `categories` 加一筆 `{id, title, path, focus}`，首頁就多一扇門（`title` 是門上的大字，兩個字最好）。
4. 頁面照〈前端規則〉：工具列有「版面」、三種外觀都寫。
5. 產出工具只寫自己的目錄，遵守上傳邊界。
