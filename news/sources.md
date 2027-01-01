# 新聞來源清單

news-aggregator 每一輪抓什麼都照這份清單（程式：news-aggregator 的 `source_list.py`，格式與規則見它的檔頭）。一列是一個抓取單位：一個來源的一個查詢（同一個 feed，或同一組關鍵字查詢）。

- 區：主線的列放「共用」「關注」「世界」「視角」，由程式依「分類」欄排：分類都在同一排放那一排，跨兩排以上放共用；「板凳」距上次抓滿 7 天才抓；「待檢」是新發現、還沒通過檢查的來源（不抓）；「停用」不抓。主線連續 14 輪沒有收錄會移到板凳，板凳那次有收錄就回主線，在板凳上連續抓 4 次都沒收錄就移到停用；釘選的永遠留在主線。
- 抓法：`rss`、`newsletter` 依網址抓（newsletter 把一期拆成每則）；其他是程式裡的專用抓法，網址要和程式一致；`pool` 是國際媒體池的 feed（代號 `pool_<媒體 key>`）。
- 查詢＝關鍵字（逗號分隔，空白＝全收）；則數＝每輪最多抓幾則；正文＝要不要抓全文；區塊＝候選池裡的分組；形式＝新聞、長文、播客、論文、開源專案；分類＝逗號分隔的分類代號（ai、security、dev、gambling、polsoc、finance、scitech、lifestyle、taiwan、community、deepread，照這個順序寫）：選哪幾個分類時抓這一列、它的素材套哪幾份選稿指引；最近收錄＝最近一次有素材被收錄的日期。
- 每輪抓之前，程式會檢查清單和程式對不對得上；對不上的那列這輪不抓，記進待裁決。收集時間與收錄統計在同資料夾的 `sources-stats.json`。

## 共用

| 代號 | 名稱 | 抓法 | 網址 | 查詢 | 則數 | 正文 | 區塊 | 形式 | 語言 | 分類 | 釘選 | 加入日期 | 最近收錄 | 備註 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| cna_politics | 中央社 CNA | rss | https://feeds.feedburner.com/rsscna/politics |  | 15 | 是 | headlines | 新聞 | zh-TW | polsoc,taiwan |  | 2026-11-25 | 2027-01-01 | 中央社政治分類 |
| cna_social | 中央社 CNA | rss | https://feeds.feedburner.com/rsscna/social |  | 15 | 是 | headlines | 新聞 | zh-TW | polsoc,taiwan |  | 2026-11-25 | 2027-01-01 | 中央社社會分類 |
| cna_intworld | 中央社 CNA | rss | https://feeds.feedburner.com/rsscna/intworld |  | 15 | 是 | headlines | 新聞 | zh-TW | polsoc,taiwan |  | 2026-11-25 | 2027-01-01 | 中央社國際分類 |
| pts | 公視新聞網 | rss | https://news.pts.org.tw/xml/newsfeed.xml |  | 15 | 是 | headlines | 新聞 | zh-TW | polsoc,taiwan |  | 2026-11-25 | 2027-01-01 | 全站 feed（沒有分類 feed） |
| cna_local | 中央社 CNA | rss | https://feeds.feedburner.com/rsscna/local |  | 15 | 是 | society_news | 新聞 | zh-TW | polsoc,taiwan |  | 2026-11-26 | 2027-01-01 | 中央社地方分類 |
| time_mag | TIME | rss | https://time.com/feed/ |  | 10 | 是 | politics_news | 新聞 | en | polsoc,deepread |  | 2026-11-26 | 2027-01-01 | feed 帶全文 |
| new_nypost_com | New York Post | rss | https://nypost.com/feed/ |  | 10 | 是 | discovered | 新聞 | en-US | polsoc,finance,scitech,community |  | 2026-11-26 | 2026-12-31 | 2026-11-27 自動進主線；網站 https://nypost.com |
| techcrunch | TechCrunch | rss | https://techcrunch.com/feed/ |  | 20 | 是 | tech_media | 新聞 | en | ai,scitech |  | 2026-11-26 | 2027-01-01 | 新創、募資、AI 產品 |
| the_register | The Register | rss | https://www.theregister.com/headlines.atom |  | 15 | 是 | tech_media | 新聞 | en | security,scitech |  | 2026-11-26 | 2027-01-01 | 企業 IT、雲端與資安；feed 帶全文 |
| propublica | ProPublica | rss | https://www.propublica.org/feeds/propublica/main |  | 5 | 是 | society_news | 新聞 | en | polsoc,deepread |  | 2026-11-26 | 2026-12-31 | 調查報導 |

## 關注

| 代號 | 名稱 | 抓法 | 網址 | 查詢 | 則數 | 正文 | 區塊 | 形式 | 語言 | 分類 | 釘選 | 加入日期 | 最近收錄 | 備註 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| tldr_ai | TLDR AI | tldr_ai | https://tldr.tech/api/rss/ai |  | 15 | 是 | ai_curated | 新聞 | en | ai |  | 2026-11-25 | 2027-01-01 | 一期拆成每則（抓那期頁面） |
| latentspace_ainews | Latent Space AINews | latentspace_ainews | https://www.latent.space/feed |  | 15 | 是 | ai_curated | 新聞 | en | ai |  | 2026-11-25 | 2026-12-31 | 只收 [AINews] 每日彙整，拆成每則 |
| hn_ai | Hacker News | hackernews | https://news.ycombinator.com | AI,LLM,GPT,Claude,OpenAI,DeepSeek,Gemini,Agent | 15 | 是 | hn_ai | 新聞 | en | ai |  | 2026-11-25 | 2027-01-01 | 近 24 小時關鍵字搜尋（10 分以上） |
| icsda | ICSDA 資安日報 | icsda | https://icsda.org.tw |  | 20 | 是 | icsda_digest | 新聞 | zh-TW | security |  | 2026-11-25 | 2027-01-01 | 主來源：最新一篇的今日新聞速覽 |
| bleepingcomputer | BleepingComputer | rss | https://www.bleepingcomputer.com/feed/ |  | 30 | 是 | security_news | 新聞 | en | security |  | 2026-11-25 | 2027-01-01 |  |
| thehackernews | The Hacker News | rss | https://feeds.feedburner.com/TheHackersNews |  | 30 | 是 | security_news | 新聞 | en | security |  | 2026-11-25 | 2027-01-01 |  |
| ithome_security | iThome 資安 | rss | https://www.ithome.com.tw/rss | 資安,漏洞,駭客,勒索,惡意,釣魚,外洩,零時差,後門,CVE | 30 | 是 | security_news | 新聞 | zh-TW | security |  | 2026-11-25 | 2026-12-31 | 全站 feed 用資安關鍵字篩 |
| hn_security | Hacker News | hackernews | https://news.ycombinator.com | security,vulnerability,CVE,exploit,ransomware,malware,breach,zero-day | 15 | 是 | community | 新聞 | en | security |  | 2026-11-25 | 2027-01-01 | 近 24 小時關鍵字搜尋 |
| lobsters_security | Lobsters | lobsters_security | https://lobste.rs/hottest.json |  | 10 | 是 | community | 新聞 | en | security |  | 2026-11-25 | 2027-01-01 | hottest 裡帶 security 標籤的 |
| the_record | The Record | rss | https://therecord.media/feed |  | 10 | 是 | security_news | 新聞 | en | security |  | 2026-11-26 | 2027-01-01 | 國家級攻擊與資安政策 |
| cyberscoop | CyberScoop | rss | https://cyberscoop.com/feed/ |  | 10 | 是 | security_news | 新聞 | en | security |  | 2026-11-26 | 2027-01-01 | 美國資安政策 |
| helpnetsecurity | Help Net Security | rss | https://www.helpnetsecurity.com/feed/ |  | 10 | 是 | security_news | 新聞 | en | security |  | 2026-11-26 | 2026-12-31 |  |
| pocketgamerbiz | PocketGamer.biz | rss | https://www.pocketgamer.biz/index.rss |  | 30 | 是 | gamedev_news | 新聞 | en | dev |  | 2026-11-25 | 2027-01-01 |  |
| cocos_forum | Cocos 中文社區 | cocos_forum | https://forum.cocos.org |  | 60 | 是 | cocos_forum | 新聞 | zh-CN | dev |  | 2026-11-25 | 2026-12-31 | 近 7 天新帖，加上近 7 天有新回覆的技術版舊帖 |
| cocos4 | Cocos 4 Releases | rss | https://github.com/cocos/cocos4/releases.atom |  | 40 | 是 | engines_media | 新聞 | en | dev | 是 | 2026-12-23 |  | 約兩週一版，釘選免得進板凳 |
| cocos_cli | Cocos CLI Releases | rss | https://github.com/cocos/cocos-cli/releases.atom |  | 40 | 是 | engines_media | 新聞 | en | dev | 是 | 2026-12-23 | 2026-12-30 | 跟 Cocos 4 同步發版，釘選免得進板凳 |
| yogonet | Yogonet International | rss | https://www.yogonet.com/international/rss.xml |  | 45 | 是 | gambling_news | 新聞 | en | gambling |  | 2026-11-25 | 2026-12-31 |  |
| igb | iGaming Business | rss | https://igamingbusiness.com/feed/ |  | 45 | 是 | gambling_news | 新聞 | en | gambling |  | 2026-11-25 | 2027-01-01 |  |
| agbrief | Asia Gaming Brief | rss | https://agbrief.com/feed/ |  | 45 | 是 | gambling_news | 新聞 | en | gambling |  | 2026-11-25 | 2026-12-31 |  |
| casinoorg | Casino.org News | rss | https://www.casino.org/news/feed/ |  | 45 | 是 | gambling_news | 新聞 | en | gambling |  | 2026-11-25 | 2027-01-01 |  |
| github_trending | GitHub Trending | github | https://github.com/trending |  | 25 | 是 | github_trending | 開源專案 | en | dev |  | 2026-11-25 | 2027-01-01 | 日榜全收 |
| intergame | InterGame | rss | https://www.intergameonline.com/rss/all |  | 45 | 是 | gambling_news | 新聞 | en | gambling |  | 2026-11-25 | 2026-12-31 |  |
| gamesbeat | GamesBeat | rss | https://gamesbeat.com/feed/ |  | 30 | 是 | gamedev_news | 新聞 | en | dev |  | 2026-11-25 | 2027-01-01 |  |
| godot_blog | Godot Engine Blog | rss | https://godotengine.org/rss.xml |  | 40 | 是 | engines_media | 新聞 | en | dev |  | 2026-11-25 | 2026-12-28 |  |
| gamedeveloper | Game Developer | rss | https://www.gamedeveloper.com/rss.xml |  | 40 | 是 | engines_media | 新聞 | en | dev |  | 2026-11-25 | 2026-12-30 |  |
| schneier | Schneier on Security | rss | https://www.schneier.com/blog/atom.xml |  | 5 | 是 | security_news | 新聞 | en | security |  | 2026-11-26 | 2026-12-29 | 個人部落格；文章頁抽到的是讀者留言，程式不抓頁面、改用 feed 內文（fetch_news.FEED_ONLY_URL） |
| ggrasia | GGRAsia | rss | https://www.ggrasia.com/feed |  | 45 | 是 | gambling_news | 新聞 | en | gambling |  | 2026-11-25 | 2026-12-31 |  |
| simon_willison | Simon Willison | rss | https://simonwillison.net/atom/everything/ |  | 10 | 是 | ai_curated | 新聞 | en | ai |  | 2026-11-26 | 2027-01-01 | 個人部落格，LLM 工具實測 |

## 世界

| 代號 | 名稱 | 抓法 | 網址 | 查詢 | 則數 | 正文 | 區塊 | 形式 | 語言 | 分類 | 釘選 | 加入日期 | 最近收錄 | 備註 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| cna_health | 中央社 健康 | rss | https://feeds.feedburner.com/rsscna/lifehealth |  | 30 | 是 | health_news | 新聞 | zh-TW | scitech,lifestyle |  | 2026-11-25 | 2027-01-01 | 中央社生活分類（生活、健康、文化混合） |
| pool_bbc_top | BBC Top News | pool | https://feeds.bbci.co.uk/news/rss.xml |  | 30 | 否 | international_pool | 新聞 | en | polsoc |  | 2026-11-25 | 2027-01-01 |  |
| pool_bbc_world | BBC World | pool | https://feeds.bbci.co.uk/news/world/rss.xml |  | 30 | 否 | international_pool | 新聞 | en | polsoc |  | 2026-11-25 | 2027-01-01 |  |
| pool_bbc_chinese | BBC 中文 | pool | https://feeds.bbci.co.uk/zhongwen/trad/rss.xml |  | 30 | 否 | international_pool | 新聞 | zh-TW | polsoc |  | 2026-11-25 | 2027-01-01 |  |
| pool_guardian_world | The Guardian World | pool | https://www.theguardian.com/world/rss |  | 30 | 否 | international_pool | 新聞 | en | polsoc |  | 2026-11-25 | 2027-01-01 |  |
| pool_aljazeera | Al Jazeera | pool | https://www.aljazeera.com/xml/rss/all.xml |  | 30 | 否 | international_pool | 新聞 | en | polsoc |  | 2026-11-25 | 2027-01-01 |  |
| pool_france24 | France 24 | pool | https://www.france24.com/en/rss |  | 30 | 否 | international_pool | 新聞 | en | polsoc |  | 2026-11-25 | 2027-01-01 |  |
| pool_un_news | UN News | pool | https://news.un.org/feed/subscribe/en/news/all/rss.xml |  | 30 | 否 | international_pool | 新聞 | en | polsoc |  | 2026-11-25 | 2027-01-01 | 時間只有日期 |
| pool_dw_news | DW News | pool | https://rss.dw.com/xml/rss-en-all |  | 30 | 否 | international_pool | 新聞 | en | polsoc |  | 2026-11-25 | 2027-01-01 |  |
| pool_euronews | Euronews | pool | https://www.euronews.com/rss?format=xml |  | 30 | 否 | international_pool | 新聞 | en | polsoc |  | 2026-11-25 | 2027-01-01 |  |
| pool_dawn | Dawn | pool | https://www.dawn.com/feeds/home/ |  | 30 | 否 | international_pool | 新聞 | en | polsoc |  | 2026-11-25 | 2027-01-01 |  |
| pool_rappler | Rappler | pool | https://www.rappler.com/feed/ |  | 30 | 否 | international_pool | 新聞 | en | polsoc |  | 2026-11-25 | 2027-01-01 |  |
| pool_nikkei_asia | Nikkei Asia | pool | https://asia.nikkei.com/rss/feed/nar |  | 30 | 否 | international_pool | 新聞 | en | polsoc |  | 2026-11-25 | 2027-01-01 |  |
| pool_scmp_china | SCMP China | pool | https://www.scmp.com/rss/4/feed |  | 30 | 否 | international_pool | 新聞 | en | polsoc |  | 2026-11-25 | 2027-01-01 |  |
| pool_japan_times | Japan Times | pool | https://www.japantimes.co.jp/feed/ |  | 30 | 否 | international_pool | 新聞 | en | polsoc |  | 2026-11-25 | 2027-01-01 |  |
| pool_straits_times_asia | Straits Times Asia | pool | https://www.straitstimes.com/news/asia/rss.xml |  | 30 | 否 | international_pool | 新聞 | en | polsoc |  | 2026-11-25 | 2027-01-01 |  |
| pool_reuters | Reuters (Google News fallback) | pool | https://news.google.com/rss/search?q=site%3Areuters.com%20when%3A1d&hl=en-US&gl=US&ceid=US%3Aen |  | 30 | 否 | international_pool | 新聞 | en | polsoc |  | 2026-11-25 | 2027-01-01 | Google News 的 site:reuters.com 檢索，只有標題 |
| ap_gnews | AP (Google News fallback) | rss | https://news.google.com/rss/search?q=when:24h+site:apnews.com&hl=en-US&gl=US&ceid=US:en |  | 30 | 否 | headlines | 新聞 | en | polsoc |  | 2026-11-26 | 2027-01-01 | Google News 的 site:apnews.com 檢索，只有標題 |
| axios | Axios | rss | https://api.axios.com/feed/ |  | 15 | 是 | politics_news | 新聞 | en | polsoc,finance |  | 2026-11-26 | 2027-01-01 |  |
| nyt_asia | NYT Asia Pacific | rss | https://rss.nytimes.com/services/xml/rss/nyt/AsiaPacific.xml |  | 15 | 否 | politics_news | 新聞 | en | polsoc |  | 2026-11-26 | 2027-01-01 | 付費牆，只有標題與摘要 |
| npr_news | NPR News | rss | https://feeds.npr.org/1001/rss.xml |  | 10 | 是 | headlines | 新聞 | en | polsoc |  | 2026-11-26 | 2027-01-01 | NPR 新聞總覽；feed 只留 10 則 |
| solidot | Solidot | rss | https://www.solidot.org/index.rss |  | 15 | 是 | tech_media | 新聞 | zh-CN | scitech |  | 2026-11-26 | 2027-01-01 | 中文版 Slashdot，短訊 |
| tmtpost | 鈦媒體 | rss | https://www.tmtpost.com/rss.xml |  | 10 | 是 | tech_media | 新聞 | zh-CN | finance,scitech |  | 2026-11-26 | 2026-12-31 | 中國科技商業；feed 帶全文；2026-12-18 則數 15→10（12-10 新來源觀察：讀多用少） |
| kr36 | 36氪 | rss | https://feed.quanwenrss.com/feed/36kr-latest.xml |  | 15 | 是 | tech_media | 新聞 | zh-CN | finance,scitech |  | 2026-11-26 | 2027-01-01 | quanwenrss 代理（原站 feed 沒有時間）；每則連回 36kr.com |
| new_sciencealert_com | ScienceAlert | rss | https://www.sciencealert.com/feed/gn/ |  | 10 | 是 | discovered | 新聞 | en-US | scitech |  | 2026-11-26 | 2027-01-01 | 2026-11-26 自動進主線；網站 https://www.sciencealert.com |
| cna_mainland | 中央社 CNA | rss | https://feeds.feedburner.com/rsscna/mainland |  | 15 | 是 | cross_strait_news | 新聞 | zh-TW | polsoc |  | 2026-11-25 | 2027-01-01 | 中央社兩岸分類 |
| nyt_cn | 紐約時報中文網 | rss | https://cn.nytimes.com/rss/ |  | 15 | 是 | cross_strait_news | 新聞 | zh-CN | polsoc |  | 2026-11-26 | 2026-12-31 | 部分付費 |
| rfi_cn | RFI 中文 | rss | https://www.rfi.fr/cn/rss |  | 20 | 是 | cross_strait_news | 新聞 | zh-CN | polsoc |  | 2026-11-26 | 2027-01-01 | 法廣中文，中國與港澳台 |
| dw_cn | DW 中文 | rss | https://rss.dw.com/rdf/rss-chi-all |  | 15 | 是 | cross_strait_news | 新聞 | zh-CN | polsoc |  | 2026-11-26 | 2027-01-01 | 德國之聲中文 |
| guardian_us_politics | The Guardian US politics | rss | https://www.theguardian.com/us-news/us-politics/rss |  | 20 | 是 | politics_news | 新聞 | en | polsoc |  | 2026-11-25 | 2027-01-01 |  |
| wsj_world | WSJ World News | rss | https://feeds.content.dowjones.io/public/rss/RSSWorldNews |  | 15 | 否 | politics_news | 新聞 | en | polsoc |  | 2026-11-26 | 2027-01-01 | 付費牆，只有標題與摘要；美國新聞在國際媒體池 pool_wsj |
| guardian_society | The Guardian Society | rss | https://www.theguardian.com/society/rss |  | 20 | 是 | society_news | 新聞 | en | polsoc |  | 2026-11-25 | 2027-01-01 |  |
| udn_money_focus | 經濟日報 | rss | https://money.udn.com/rssfeed/news/1001/5590?ch=money |  | 20 | 是 | finance_coverage | 新聞 | zh-TW | finance |  | 2026-11-25 | 2027-01-01 | 財經要聞 |
| udn_money_industry | 經濟日報 | rss | https://money.udn.com/rssfeed/news/1001/5591?ch=money |  | 20 | 是 | finance_coverage | 新聞 | zh-TW | finance |  | 2026-11-25 | 2027-01-01 | 產業 |
| cnyes_headline | Anue 鉅亨網 | rss | https://news.cnyes.com/rss/v1/news/category/headline |  | 20 | 是 | finance_coverage | 新聞 | zh-TW | finance |  | 2026-11-25 | 2027-01-01 | 頭條 |
| cnyes_tw_stock | Anue 鉅亨網 | rss | https://news.cnyes.com/rss/v1/news/category/tw_stock |  | 20 | 是 | finance_coverage | 新聞 | zh-TW | finance |  | 2026-11-25 | 2027-01-01 | 台股 |
| cna_finance | 中央社 CNA | rss | https://feeds.feedburner.com/rsscna/finance |  | 15 | 是 | finance_coverage | 新聞 | zh-TW | finance |  | 2026-11-25 | 2027-01-01 | 中央社財經分類 |
| pool_bbc_business | BBC Business | pool | https://feeds.bbci.co.uk/news/business/rss.xml |  | 30 | 否 | international_pool | 新聞 | en | finance |  | 2026-11-25 | 2027-01-01 |  |
| pool_cnbc | CNBC | pool | https://www.cnbc.com/id/100003114/device/rss/rss.html |  | 30 | 否 | international_pool | 新聞 | en | finance |  | 2026-11-25 | 2027-01-01 |  |
| pool_ft | Financial Times | pool | https://www.ft.com/rss/home |  | 30 | 否 | international_pool | 新聞 | en | finance |  | 2026-11-25 | 2027-01-01 |  |
| fed_monetary | 聯準會 | rss | https://www.federalreserve.gov/feeds/press_monetary.xml |  | 5 | 是 | policy_official | 新聞 | en | finance | 是 | 2026-11-26 | 2026-12-31 | 貨幣政策新聞稿；量少，釘選 |
| bloomberg_markets | Bloomberg Markets | rss | https://www.bloomberg.com/feeds/markets/news.rss |  | 15 | 否 | finance_coverage | 新聞 | en | finance |  | 2026-11-26 | 2027-01-01 | 付費牆，只有標題與摘要；2026-12-18 則數 20→15（12-10 新來源觀察：讀多用少） |
| fortune | Fortune | rss | https://fortune.com/feed/fortune-feeds/?id=3230629 |  | 10 | 是 | finance_coverage | 新聞 | en | finance |  | 2026-11-26 | 2027-01-01 | feed 帶全文 |
| cn21jingji | 21 世紀經濟報道 | rss | https://feed.quanwenrss.com/feed/21caijing-home.xml |  | 10 | 是 | finance_coverage | 新聞 | zh-CN | finance |  | 2026-11-26 | 2027-01-01 | quanwenrss 代理；每則連回 21jingji.com；2026-12-18 則數 15→10（12-10 新來源觀察：讀多用少） |
| hn_front | Hacker News | hackernews | https://news.ycombinator.com |  | 20 | 是 | hn_front | 新聞 | en | scitech |  | 2026-11-25 | 2027-01-01 | 首頁 |
| arstechnica | Ars Technica | rss | https://feeds.arstechnica.com/arstechnica/index |  | 20 | 是 | tech_media | 新聞 | en | scitech |  | 2026-11-25 | 2027-01-01 |  |
| theverge | The Verge | rss | https://www.theverge.com/rss/index.xml |  | 20 | 是 | tech_media | 新聞 | en | scitech |  | 2026-11-25 | 2027-01-01 |  |
| technews_tw | 科技新報 | rss | https://technews.tw/feed/ |  | 20 | 是 | tech_media | 新聞 | zh-TW | scitech |  | 2026-11-25 | 2027-01-01 |  |
| pool_bbc_technology | BBC Technology | pool | https://feeds.bbci.co.uk/news/technology/rss.xml |  | 30 | 否 | international_pool | 新聞 | en | scitech |  | 2026-11-25 | 2026-12-31 |  |
| pool_guardian_technology | The Guardian Technology | pool | https://www.theguardian.com/uk/technology/rss |  | 30 | 否 | international_pool | 新聞 | en | scitech |  | 2026-11-25 | 2027-01-01 |  |
| techmeme | Techmeme | rss | https://www.techmeme.com/feed.xml |  | 15 | 否 | tech_curated | 新聞 | en | scitech |  | 2026-11-26 | 2027-01-01 | 編輯挑的當日要聞；每則連到 Techmeme 頁，原文連結在摘要裡 |
| cna_tech | 中央社 CNA | rss | https://feeds.feedburner.com/rsscna/technology |  | 15 | 是 | tech_media | 新聞 | zh-TW | scitech |  | 2026-11-26 | 2026-12-31 | 中央社科技分類 |
| slashdot | Slashdot | rss | https://rss.slashdot.org/Slashdot/slashdotMain |  | 10 | 是 | tech_media | 新聞 | en | scitech |  | 2026-11-26 | 2027-01-01 | 社群投稿、編輯摘要；每則連到 Slashdot 討論頁 |
| macrumors | MacRumors | rss | https://feeds.macrumors.com/MacRumors-All |  | 10 | 是 | tech_media | 新聞 | en | scitech |  | 2026-11-26 | 2027-01-01 | Apple 消息 |
| ithome_cn | IT 之家 | rss | https://www.ithome.com/rss/ |  | 20 | 是 | tech_media | 新聞 | zh-CN | scitech |  | 2026-11-26 | 2027-01-01 | 中國科技新聞，一天 60 則以上 |
| new_computerbase_de | ComputerBase | rss | https://www.computerbase.de/rss/news.xml |  | 10 | 是 | discovered | 新聞 |  | scitech |  | 2026-11-26 | 2027-01-01 | 2026-11-26 自動進主線；網站 https://www.computerbase.de |
| medicalxpress | Medical Xpress | rss | https://medicalxpress.com/rss-feed/ |  | 10 | 是 | health_news | 新聞 | en | scitech |  | 2026-11-25 | 2027-01-01 | 則數 30→10（2026-11-26 第一次全收 30 則收 3、正文全抓不到） |
| sciam | Scientific American | rss | https://www.scientificamerican.com/platform/syndication/rss/ |  | 10 | 是 | science_news | 新聞 | en | scitech |  | 2026-11-26 | 2026-12-31 | 部分付費 |
| deadline | Deadline | rss | https://deadline.com/feed/ |  | 10 | 是 | entertainment_news | 新聞 | en | lifestyle |  | 2026-11-25 | 2027-01-01 | 則數 20→10（2026-11-26 第一次全收 12 則收 2） |
| cna_sport | 中央社 CNA | rss | https://feeds.feedburner.com/rsscna/sport |  | 10 | 是 | sports_news | 新聞 | zh-TW | lifestyle |  | 2026-11-25 | 2027-01-01 | 中央社運動分類；則數 15→10（2026-11-26 第一次全收 13 則收 2） |
| bbc_sport | BBC Sport | rss | https://feeds.bbci.co.uk/sport/rss.xml |  | 10 | 是 | sports_news | 新聞 | en | lifestyle |  | 2026-11-25 | 2026-12-31 | 則數 20→10（2026-11-26 第一次全收 20 則收 2） |
| pool_bbc_arts | BBC Entertainment & Arts | pool | https://feeds.bbci.co.uk/news/entertainment_and_arts/rss.xml |  | 30 | 否 | international_pool | 新聞 | en | lifestyle |  | 2026-11-25 | 2027-01-01 |  |
| statnews | STAT News | rss | https://www.statnews.com/feed/ |  | 30 | 是 | health_news | 新聞 | en | scitech |  | 2026-11-25 | 2026-12-28 |  |
| whitehouse | White House | rss | https://www.whitehouse.gov/news/feed/ |  | 10 | 是 | policy_official | 新聞 | en | polsoc |  | 2026-11-26 | 2027-01-01 | 行政命令與聲明 |
| npr_health | NPR Health | rss | https://feeds.npr.org/1128/rss.xml |  | 30 | 是 | health_news | 新聞 | en | scitech |  | 2026-11-25 | 2026-12-29 |  |
| guardian_china | The Guardian China | rss | https://www.theguardian.com/world/china/rss |  | 20 | 是 | cross_strait_news | 新聞 | en | polsoc |  | 2026-11-25 | 2027-01-01 |  |
| pool_bbc_science | BBC Science & Environment | pool | https://feeds.bbci.co.uk/news/science_and_environment/rss.xml |  | 30 | 否 | international_pool | 新聞 | en | scitech |  | 2026-11-25 | 2027-01-01 |  |
| guardian_culture | The Guardian Culture | rss | https://www.theguardian.com/culture/rss |  | 10 | 是 | culture_news | 新聞 | en | lifestyle |  | 2026-11-25 | 2026-12-30 | 則數 20→10（2026-11-26 第一次全收 20 則收 2） |
| cna_stars | 中央社 CNA | rss | https://feeds.feedburner.com/rsscna/stars |  | 15 | 是 | entertainment_news | 新聞 | zh-TW | lifestyle |  | 2026-11-25 | 2026-12-31 | 中央社影劇分類 |
| pool_guardian_environment | The Guardian Environment | pool | https://www.theguardian.com/uk/environment/rss |  | 30 | 否 | international_pool | 新聞 | en | scitech |  | 2026-11-25 | 2027-01-01 |  |
| pool_premium_times | Premium Times | pool | https://www.premiumtimesng.com/feed |  | 10 | 否 | international_pool | 新聞 | en | polsoc |  | 2026-11-25 | 2026-12-31 | 則數 30→10（2026-11-26 第一次全收 15 則收 0） |
| new_defensenews_com | Defense News | rss | https://www.defensenews.com/feed/ |  | 10 | 是 | discovered | 新聞 | en-US | polsoc |  | 2026-11-26 | 2027-01-01 | 2026-11-27 自動進主線；網站 https://www.defensenews.com |
| pool_rfi_africa | RFI Africa | pool | https://www.rfi.fr/en/africa/rss |  | 30 | 否 | international_pool | 新聞 | en | polsoc |  | 2026-11-25 | 2027-01-01 |  |
| sciencedaily_health | ScienceDaily Health | rss | https://www.sciencedaily.com/rss/health_medicine.xml |  | 30 | 是 | health_news | 新聞 | en | scitech |  | 2026-11-25 | 2027-01-01 |  |
| guardian_health | The Guardian Health | rss | https://www.theguardian.com/society/health/rss |  | 30 | 是 | health_news | 新聞 | en | scitech |  | 2026-11-25 | 2027-01-01 |  |
| pool_the_diplomat | The Diplomat | pool | https://thediplomat.com/feed/ |  | 30 | 否 | international_pool | 新聞 | en | polsoc |  | 2026-11-25 | 2027-01-01 |  |

## 視角

| 代號 | 名稱 | 抓法 | 網址 | 查詢 | 則數 | 正文 | 區塊 | 形式 | 語言 | 分類 | 釘選 | 加入日期 | 最近收錄 | 備註 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| ptt_news | PTT 時事看板 | ptt_news | https://www.ptt.cc |  | 15 | 否 | ptt_pulse | 新聞 | zh-TW | taiwan,community |  | 2026-11-25 | 2027-01-01 | 八卦、政黑板的 [新聞]／[爆卦] 主文，只有標題與推文數 |
| ncdr_alerts | NCDR 示警 | ncdr_alerts | https://alerts.ncdr.nat.gov.tw/RssAtomFeeds.ashx |  | 20 | 否 | official_alerts | 新聞 | zh-TW | taiwan | 是 | 2026-11-25 | 2027-01-01 | 國家災害防救科技中心官方示警 |
| ptt_hot | PTT 全站熱門 | ptt | https://www.ptt.cc/bbs/hotboards.html |  | 40 | 否 | ptt_hot | 新聞 | zh-TW | community |  | 2026-11-25 | 2027-01-01 | 熱門板前 6 板第一頁 |
| huggingface | HF Papers | huggingface | https://huggingface.co/api/daily_papers |  | 20 | 是 | huggingface_papers | 論文 | en | deepread |  | 2026-11-25 | 2026-12-31 | Hugging Face Daily Papers，依票數 |
| tfc | 台灣事實查核中心 | rss | https://tfc-taiwan.org.tw/fact-check-reports/feed/ |  | 20 | 是 | fact_checks | 新聞 | zh-TW | taiwan |  | 2026-11-25 | 2026-12-31 |  |
| latentspace_podcast | Latent Space | latentspace_podcast | https://latent.space/feed |  | 3 | 是 | podcasts | 播客 | en | deepread |  | 2026-11-25 | 2027-01-01 | 排除 [AINews] |
| the_atlantic | The Atlantic | rss | https://www.theatlantic.com/feed/all/ |  | 8 | 是 | essays | 長文 | en | deepread |  | 2026-11-26 | 2027-01-01 | 文章頁擋抓取（403），改用 feed 全文（Atom 的 content） |
| vox | Vox | rss | https://www.vox.com/rss/index.xml |  | 5 | 是 | essays | 長文 | en | deepread |  | 2026-11-26 | 2026-12-31 | 解釋型報導；feed 帶全文 |
| mygopen | MyGoPen | rss | https://www.mygopen.com/feeds/posts/default/?max-results=40 |  | 20 | 是 | fact_checks | 新聞 | zh-TW | taiwan |  | 2026-11-25 | 2026-12-31 |  |
| longreads | Longreads | rss | https://longreads.com/feed/ |  | 3 | 是 | essays | 長文 | en | deepread |  | 2026-11-26 | 2027-01-01 | 編輯精選長篇報導 |
| hn_reading | Hacker News | hackernews | https://news.ycombinator.com | essay,book,books,history,science,mathematics,psychology,philosophy | 20 | 是 | hn_deep | 長文 | en | deepread |  | 2026-11-25 | 2027-01-01 | 近 24 小時關鍵字搜尋 |
| v2ex | V2EX | v2ex | https://www.v2ex.com/api/topics/hot.json |  | 30 | 是 | v2ex_hot | 新聞 | zh-CN | community |  | 2026-11-25 | 2027-01-01 |  |

## 板凳

| 代號 | 名稱 | 抓法 | 網址 | 查詢 | 則數 | 正文 | 區塊 | 形式 | 語言 | 分類 | 釘選 | 加入日期 | 最近收錄 | 備註 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| gamefromscratch | GameFromScratch | rss | https://gamefromscratch.com/feed/ |  | 40 | 是 | engines_media | 新聞 | en | dev |  | 2026-11-25 | 2026-12-26 |  |
| lex_fridman | Lex Fridman | rss | https://lexfridman.com/feed/podcast |  | 3 | 是 | podcasts | 播客 | en | deepread |  | 2026-11-25 | 2026-12-26 |  |
| 80000_hours | 80000 Hours | rss | https://feeds.transistor.fm/80000-hours-podcast |  | 3 | 是 | podcasts | 播客 | en | deepread |  | 2026-11-25 | 2026-12-26 |  |
| aihot | AIHOT | rss | https://aihot.virxact.com/rss |  | 15 | 是 | ai_curated | 新聞 | zh-CN | ai |  | 2026-11-25 | 2026-12-26 |  |
| scott_young | Scott Young | rss | https://www.scotthyoung.com/blog/feed/ |  | 3 | 是 | essays | 長文 | en | deepread |  | 2026-11-25 | 2026-12-26 |  |
| 80lv | 80 Level | rss | https://80.lv/feed |  | 30 | 是 | gamedev_news | 新聞 | en | dev |  | 2026-11-25 | 2026-12-25 |  |
| pool_wsj | WSJ | pool | https://feeds.content.dowjones.io/public/rss/RSSUSnews |  | 30 | 否 | international_pool | 新聞 | en | polsoc,finance |  | 2026-11-25 | 2026-12-25 |  |
| new_itpro_com | ITPro | rss | https://www.itpro.com/feeds.xml |  | 10 | 是 | discovered | 新聞 | en | scitech |  | 2026-11-26 | 2026-12-24 | 2026-11-26 自動進主線；網站 https://www.itpro.com |
| nature | Nature | rss | https://www.nature.com/nature.rss |  | 10 | 是 | papers | 論文 | en | scitech,deepread |  | 2026-11-26 | 2026-12-24 | 研究與新聞混合；時間只有日期；2026-12-18 則數 15→10（12-10 新來源觀察：讀多用少） |
| darkreading | Dark Reading | rss | https://www.darkreading.com/rss.xml |  | 10 | 是 | security_news | 新聞 | en | security |  | 2026-11-26 | 2026-12-24 |  |
| cisa_advisories | CISA | rss | https://www.cisa.gov/cybersecurity-advisories/all.xml |  | 5 | 是 | security_advisories | 新聞 | en | security |  | 2026-11-26 | 2026-12-24 | 美國官方漏洞與攻擊公告（含工控）；2026-12-18 則數 10→5（12-10 新來源觀察：讀多用少） |
| malwarebytes | Malwarebytes Labs | rss | https://www.malwarebytes.com/blog/feed/index.xml |  | 5 | 是 | security_news | 新聞 | en | security,lifestyle |  | 2026-11-26 | 2026-12-23 | 詐騙與消費者資安 |
| cocos4_prs | Cocos 4 合併紀錄 | cocos4_prs | https://github.com/cocos/cocos4/pulls |  | 30 | 是 | engines_media | 新聞 | en | dev |  | 2026-12-23 | 2026-12-23 | 近 7 天合併的 PR，不含 CI、文件、測試與 Backport |
| politico_eu | Politico Europe | rss | https://www.politico.eu/feed/ |  | 15 | 是 | politics_news | 新聞 | en | polsoc |  | 2026-11-26 | 2026-12-23 | 歐盟政治 |
| openai_news | OpenAI News | rss | https://openai.com/news/rss.xml |  | 10 | 是 | ai_official | 新聞 | en | ai |  | 2026-11-26 | 2026-12-23 | 官方公告 |
| deepmind_blog | Google DeepMind | rss | https://deepmind.google/blog/rss.xml |  | 5 | 是 | ai_official | 新聞 | en | ai |  | 2026-11-26 | 2026-12-23 | 官方研究與模型發布 |
| gamesindustry | GamesIndustry.biz | rss | https://www.gamesindustry.biz/feed |  | 30 | 是 | gamedev_news | 新聞 | en | dev |  | 2026-11-25 | 2026-12-22 |  |
| mobilegamer | Mobilegamer.biz | rss | https://mobilegamer.biz/feed/ |  | 30 | 是 | gamedev_news | 新聞 | en | dev |  | 2026-11-25 | 2026-12-22 |  |
| bis_export | BIS 出口管制 | rss | https://www.federalregister.gov/api/v1/documents.rss?conditions%5Bagencies%5D%5B%5D=industry-and-security-bureau |  | 5 | 是 | policy_official | 新聞 | en | finance,scitech |  | 2026-11-26 | 2026-12-22 | 聯邦公報上的 BIS 規則與公告；量少；2026-12-18 取消釘選（12-10 新來源觀察：曾連續 47 輪沒收錄，照規則進出板凳） |
| nl_interconnects | Interconnects | newsletter | https://www.interconnects.ai/feed |  | 3 | 是 | newsletter_picks | 新聞 | en | ai |  | 2026-11-25 | 2026-12-22 | AI 電子報，每期拆成每則 |
| nl_oneusefulthing | One Useful Thing | newsletter | https://www.oneusefulthing.org/feed |  | 3 | 是 | newsletter_picks | 新聞 | en | ai |  | 2026-11-25 | 2026-12-22 | AI 電子報，每期拆成每則 |
| krebs | Krebs on Security | rss | https://krebsonsecurity.com/feed/ |  | 30 | 是 | security_news | 新聞 | en | security |  | 2026-11-25 | 2026-12-22 |  |
| pixijs | PixiJS Releases | rss | https://github.com/pixijs/pixijs/releases.atom |  | 40 | 是 | engines_media | 新聞 | en | dev |  | 2026-11-25 | 2026-12-22 |  |
| threejs | three.js Releases | rss | https://github.com/mrdoob/three.js/releases.atom |  | 40 | 是 | engines_media | 新聞 | en | dev |  | 2026-11-25 | 2026-12-22 |  |
| pool_hrw | Human Rights Watch | pool | https://www.hrw.org/rss/news |  | 30 | 否 | international_pool | 新聞 | en | polsoc |  | 2026-11-25 | 2026-12-22 |  |
| nl_chinai | ChinAI | newsletter | https://chinai.substack.com/feed |  | 3 | 是 | newsletter_picks | 新聞 | en | ai |  | 2026-11-25 | 2026-12-21 | AI 電子報，每期拆成每則 |
| pew_research | Pew Research Center | rss | https://www.pewresearch.org/feed/ |  | 10 | 是 | society_news | 新聞 | en | polsoc |  | 2026-11-26 | 2026-12-19 | 民調與社會數據 |
| google_ai_blog | Google AI Blog | rss | https://blog.google/innovation-and-ai/technology/ai/rss/ |  | 5 | 是 | ai_official | 新聞 | en | ai |  | 2026-11-26 | 2026-12-18 | The Keyword 的 AI 專區 |
| ustr | USTR | rss | https://ustr.gov/rss.xml |  | 5 | 是 | policy_official | 新聞 | en | polsoc,finance |  | 2026-11-26 | 2026-12-15 | 美國貿易代表署：關稅、貿易協定 |
| sspai | 少数派 | rss | https://sspai.com/feed |  | 5 | 是 | life_news | 新聞 | zh-CN | scitech,lifestyle |  | 2026-11-26 | 2026-12-15 | App 與效率工具 |
| lifehacker | Lifehacker | rss | https://lifehacker.com/rss |  | 10 | 是 | life_news | 新聞 | en | lifestyle |  | 2026-11-26 | 2026-12-15 | 實用技巧；feed 帶全文 |
| phaser | Phaser Releases | rss | https://github.com/phaserjs/phaser/releases.atom |  | 40 | 是 | engines_media | 新聞 | en | dev |  | 2026-11-25 | 2026-12-15 |  |
| mongabay | Mongabay | rss | https://news.mongabay.com/feed/ |  | 20 | 是 | environment_news | 新聞 | en | scitech |  | 2026-11-25 | 2026-12-10 | 台灣端沒有固定更新的環境媒體 feed |
| nasa | NASA | rss | https://www.nasa.gov/news-release/feed/ |  | 5 | 是 | science_news | 新聞 | en | scitech |  | 2026-11-26 | 2026-12-08 | 官方新聞稿；2026-12-18 則數 10→5（12-10 新來源觀察：讀多用少） |
| media404 | 404 Media | rss | https://www.404media.co/rss/ |  | 10 | 是 | tech_media | 新聞 | en | scitech |  | 2026-11-26 | 2026-12-08 | 獨立調查報導，部分付費 |
| pool_mexico_news_daily | Mexico News Daily | pool | https://mexiconewsdaily.com/feed/ |  | 30 | 否 | international_pool | 新聞 | en | polsoc |  | 2026-11-25 | 2026-12-08 |  |
| cloudflare_blog | Cloudflare Blog | rss | https://blog.cloudflare.com/rss/ |  | 5 | 是 | tech_media | 新聞 | en | security,scitech |  | 2026-11-26 | 2026-12-03 | 網路基礎設施與事故檢討 |
| gnews_macau_zh | Google News 澳門博彩 | rss | https://news.google.com/rss/search?q=%E5%8D%9A%E5%BD%A9%20%28site%3Amacaodaily.com%20OR%20site%3Aexmoo.com%20OR%20site%3Aallinmedia.com.hk%20OR%20site%3Atdm.com.mo%20OR%20site%3Agcs.gov.mo%29%20when%3A3d&hl=zh-TW&gl=TW&ceid=TW%3Azh-Hant |  | 5 | 否 | gambling_news | 新聞 | zh-TW | gambling |  | 2026-11-25 | 2026-12-03 | Google News 的澳門媒體 site: 檢索，沒有正文 |
| cna_disaster | 中央社 CNA | cna | https://www.cna.com.tw | 地震,颱風,豪雨,洪水,災害,停班,停課,撤離,土石流 | 15 | 是 | coverage | 新聞 | zh-TW | taiwan |  | 2026-11-25 | 2026-12-03 | 中央社政治、社會、國際三個 feed 的災害關鍵字 |
| sans_isc | SANS ISC | rss | https://isc.sans.edu/rssfeed.xml |  | 5 | 是 | security_news | 新聞 | en | security |  | 2026-11-26 | 2026-12-03 | 每日威脅觀察；feed 只有標題 |
| pts_disaster | 公視新聞網 | rss | https://news.pts.org.tw/xml/newsfeed.xml | 地震,颱風,豪雨,洪水,災害,停班,停課,撤離,土石流 | 15 | 是 | coverage | 新聞 | zh-TW | taiwan |  | 2026-11-25 | 2026-12-03 | 公視的災害關鍵字 |
| pool_bbc_health | BBC Health | pool | https://feeds.bbci.co.uk/news/health/rss.xml |  | 30 | 否 | international_pool | 新聞 | en | scitech |  | 2026-11-25 | 2026-12-02 |  |
| mit_tech_review | MIT Technology Review | rss | https://www.technologyreview.com/feed/ |  | 10 | 是 | tech_media | 新聞 | en | ai,scitech |  | 2026-11-26 | 2026-12-01 | 部分付費 |
| cna_culture | 中央社 CNA | rss | https://feeds.feedburner.com/rsscna/culture |  | 15 | 是 | culture_news | 新聞 | zh-TW | lifestyle |  | 2026-11-25 | 2026-11-30 | 中央社文化分類 |
| paul_graham | Paul Graham | rss | https://filipesilva.github.io/paulgraham-rss/feed.rss |  | 3 | 是 | essays | 長文 | en | deepread |  | 2026-11-25 | 2026-11-30 | 鏡像 feed，日期是每月 1 日 |
| pool_usgs | USGS | pool | https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/significant_week.geojson |  | 30 | 否 | international_pool | 新聞 | en | polsoc |  | 2026-11-25 | 2026-11-30 | 24 小時內的顯著地震 |
| twse_news | 臺灣證券交易所 OpenAPI | twse_news | https://openapi.twse.com.tw/v1/news/newsList |  | 20 | 否 | market_wire | 新聞 | zh-TW | finance |  | 2026-11-25 | 2026-11-28 | 結構化公告，只有日期 |
| farnam_street | Farnam Street | rss | https://fs.blog/feed |  | 3 | 是 | essays | 長文 | en | deepread |  | 2026-11-25 | 2026-11-27 |  |
| ruanyifeng | 阮一峰的網路日誌 | rss | https://www.ruanyifeng.com/blog/atom.xml |  | 3 | 是 | essays | 長文 | zh-CN | deepread |  | 2026-11-26 | 2026-11-27 | 科技愛好者週刊，每週五 |
| cisco_talos | Cisco Talos | rss | https://blog.talosintelligence.com/rss/ |  | 5 | 是 | security_news | 新聞 | en | security |  | 2026-11-26 | 2026-11-26 | 威脅情資研究 |
| quanta | Quanta Magazine | rss | https://www.quantamagazine.org/feed/ |  | 5 | 是 | science_news | 長文 | en | scitech,deepread |  | 2026-11-26 |  | 數學、物理、生物科普長文 |
| securelist | Securelist | rss | https://securelist.com/feed/ |  | 5 | 是 | security_news | 新聞 | en | security |  | 2026-11-26 |  | 卡巴斯基威脅研究 |
| checkpoint_research | Check Point Research | rss | https://research.checkpoint.com/feed/ |  | 5 | 是 | security_news | 新聞 | en | security |  | 2026-11-26 |  | 威脅研究 |
| project_zero | Google Project Zero | rss | https://projectzero.google/feed.xml |  | 3 | 是 | security_news | 新聞 | en | security |  | 2026-11-26 |  | 漏洞研究，量少 |
| sciencenews | Science News | rss | https://www.sciencenews.org/feed |  | 20 | 是 | science_news | 新聞 | en | scitech |  | 2026-11-25 | 2026-11-26 |  |
| import_ai | Import AI | rss | https://importai.substack.com/feed |  | 15 | 是 | ai_curated | 新聞 | en | ai |  | 2026-11-25 |  |  |
| nl_bensbites | Ben's Bites | newsletter | https://www.bensbites.com/feed |  | 3 | 是 | newsletter_picks | 新聞 | en | ai |  | 2026-11-25 |  | AI 電子報，每期拆成每則 |
| nl_ai2roi | AI to ROI | newsletter | https://ai2roi.substack.com/feed |  | 3 | 是 | newsletter_picks | 新聞 | en | ai |  | 2026-11-25 |  | AI 電子報，每期拆成每則 |
| nl_kdnuggets | KDnuggets | newsletter | https://www.kdnuggets.com/feed |  | 3 | 是 | newsletter_picks | 新聞 | en | ai |  | 2026-11-25 |  | AI 電子報，每期拆成每則 |
| babylonjs | Babylon.js Releases | rss | https://github.com/BabylonJS/Babylon.js/releases.atom |  | 40 | 是 | engines_media | 新聞 | en | dev |  | 2026-11-25 |  |  |
| hn_engines | Hacker News | hackernews | https://news.ycombinator.com | WebGL,WebGPU,game engine,PixiJS,three.js,Godot,Cocos,HTML5 game | 15 | 是 | hn_engines | 新聞 | en | dev |  | 2026-11-25 |  | 近 24 小時關鍵字搜尋 |
| pool_gdacs | GDACS | pool | https://www.gdacs.org/xml/rss.xml |  | 30 | 否 | international_pool | 新聞 | en | polsoc |  | 2026-11-25 |  | 橘、紅色災害警報 |
| pansci | 泛科學 | rss | https://pansci.asia/feed |  | 10 | 是 | science_news | 新聞 | zh-TW | scitech |  | 2026-11-25 |  |  |
| pool_who | WHO | pool | https://www.who.int/rss-feeds/news-english.xml |  | 30 | 否 | international_pool | 新聞 | en | scitech |  | 2026-11-25 |  |  |
| guardian_lifeandstyle | The Guardian Life and style | rss | https://www.theguardian.com/lifeandstyle/rss |  | 8 | 是 | life_news | 新聞 | en | lifestyle |  | 2026-11-25 |  | 則數 20→8（2026-11-26 第一次全收 16 則收 0） |

## 待檢

| 代號 | 名稱 | 抓法 | 網址 | 查詢 | 則數 | 正文 | 區塊 | 形式 | 語言 | 分類 | 釘選 | 加入日期 | 最近收錄 | 備註 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|

## 停用

| 代號 | 名稱 | 抓法 | 網址 | 查詢 | 則數 | 正文 | 區塊 | 形式 | 語言 | 分類 | 釘選 | 加入日期 | 最近收錄 | 備註 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| arxiv_ai | arXiv | rss | https://rss.arxiv.org/rss/cs.ai+cs.LG |  | 20 | 是 | papers | 論文 | en | deepread |  | 2026-11-26 | 2026-11-26 | cs.AI＋cs.LG 每日新論文，一天上百篇；沒有熱度排序；2026-12-18 使用者停用（12-10 新來源觀察：兩週 0 張卡，一天上百篇、沒熱度排序，論文已有 HF Papers 依票數挑） |
| hf_blog | Hugging Face Blog | rss | https://huggingface.co/blog/feed.xml |  | 5 | 是 | ai_official | 新聞 | en | ai |  | 2026-11-26 |  | feed 只有標題；2026-12-18 使用者停用（12-10 新來源觀察：兩週 0 張卡，feed 只有標題） |
| politico | Politico | rss | https://rss.politico.com/politics-news.xml |  | 15 | 是 | politics_news | 新聞 | en | polsoc |  | 2026-11-26 |  | 美國國會與白宮；2026-12-18 使用者停用（12-10 新來源觀察：兩週 0 張卡，美國政治已有 Axios、Guardian US politics、Politico Europe） |
| atlas_obscura | Atlas Obscura | rss | https://www.atlasobscura.com/feeds/latest |  | 5 | 是 | life_news | 新聞 | en | lifestyle |  | 2026-11-26 |  | 旅行與冷知識；2026-12-18 使用者停用（12-10 新來源觀察：兩週 0 張卡，旅行冷知識少有新聞性） |
| cell | Cell | rss | https://www.cell.com/cell/current.rss |  | 5 | 否 | papers | 論文 | en | deepread |  | 2026-11-26 |  | 每期目錄；文章頁擋抓取（403），用 feed 摘要；2026-12-18 使用者停用（12-10 新來源觀察：兩週 0 張卡，文章頁 403 只剩目錄摘要，寫不成卡） |
| pragmatic_engineer | The Pragmatic Engineer | rss | https://blog.pragmaticengineer.com/rss/ |  | 3 | 是 | essays | 長文 | en | deepread |  | 2026-11-26 |  | 軟體團隊與產業；部分付費；2026-12-18 使用者停用（12-10 新來源觀察：兩週 0 張卡，部分付費、一週一兩篇） |
| new_telegraph_co_uk | The Telegraph | rss | https://www.telegraph.co.uk |  | 10 | 是 | discovered | 新聞 |  | finance |  | 2026-11-26 |  | 發現 1 次；卡 @563；檢查未過 3 次，停用：網站抓不到（HTTP 402） |
| new_nextgov_com | NextGov | rss | https://www.nextgov.com |  | 10 | 是 | discovered | 新聞 |  | security |  | 2026-11-26 |  | 發現 1 次；卡 @381；檢查未過 3 次，停用：首頁找不到 feed（<link rel="alternate">） |
| new_cnn_com | CNN | rss | https://www.cnn.com |  | 10 | 是 | discovered | 新聞 |  | polsoc |  | 2026-11-26 |  | 發現 1 次；卡 @502；檢查未過 3 次，停用：首頁找不到 feed（<link rel="alternate">） |
| new_stcn_com | 證券時報 | rss | https://www.stcn.com |  | 10 | 是 | discovered | 新聞 |  | finance,scitech |  | 2026-11-26 |  | 發現 1 次；卡 @266；檢查未過 3 次，停用：網站抓不到（ReadTimeout: HTTPSConnectionPool(host='203.107.63.113', port=443): Read timed out. (read timeout=15)） |
| new_cbsnews_com | CBS News | rss | https://www.cbsnews.com |  | 10 | 是 | discovered | 新聞 |  | polsoc,finance,scitech,community |  | 2026-11-26 |  | 發現 1 次；卡 2026-W48-0064；檢查未過 3 次，停用：feed 抓不到（HTTP 404） |
| new_iowacapitaldispatch_com | Iowa Capital Dispatch | rss | https://iowacapitaldispatch.com |  | 10 | 是 | discovered | 新聞 |  | scitech |  | 2026-11-26 |  | 發現 1 次；卡 2026-W48-0130；檢查未過 3 次，停用：網站抓不到（HTTP 403） |
| new_neowin_net | Neowin | rss | https://www.neowin.net |  | 10 | 是 | discovered | 新聞 |  | scitech |  | 2026-11-26 |  | 發現 1 次；卡 @359；檢查未過 3 次，停用：網站抓不到（HTTP 403） |
| xbox_wire | Xbox Wire | rss | https://news.xbox.com/en-us/feed/ |  | 10 | 是 | gamedev_news | 新聞 | en | dev |  | 2026-11-26 |  | 使用者 2026-11-26 移除；官方公告 |
| playstation_blog | PlayStation Blog | rss | https://blog.playstation.com/feed/ |  | 10 | 是 | gamedev_news | 新聞 | en | dev |  | 2026-11-26 |  | 使用者 2026-11-26 移除；官方公告 |
| nl_memia | Memia | newsletter | https://memia.substack.com/feed |  | 3 | 是 | newsletter_picks | 新聞 | en | ai |  | 2026-11-25 | 2026-11-26 | AI 電子報，每期拆成每則；2026-12-17 使用者停用：一期拆約 230 則、上線三週沒有收錄 |
