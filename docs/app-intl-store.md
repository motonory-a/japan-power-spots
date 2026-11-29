# 外国語版アプリ(Android)のストア掲載文と、アプリだけの短い文

アプリ:Japan Power Spot Journey(jp.co.ryuride.powerspots)/Play Console:リュウライド株式会社(組織アカウント)
作り方:サイト /japan-power-spots/app/ を開くアプリ(TWA、PWABuilderで作成)。署名の鍵はアッキーのPC「ダウンロード/パワスポ巡りアプリ」にだけある。
確認:assetlinks.json は motonory-a.github.io/.well-known/ に置いた(アップロード鍵の指紋)。Play アプリ署名の指紋は、内部テストに載せたあと Play Console の「アプリの完全性」から足す。

## 名前の書き方(5言語でそろえる)
- 都市名・神社名はサイトの各言語版(data/editions/<言語>.json と Wikidata のラベル)に合わせる。無いものは英語表記のまま。
- アプリ名はストアでは言語ごとに下の題名を使う。端末のアイコンの名前は「Power Spot Japan」(1つだけ)。

## アプリだけの短い文(サイトになかったもの)
| 場所 | en | ko | zh-Hant | fr | es |
|---|---|---|---|---|---|
| 最初の画面の見出し | Choose your language | 언어를 선택해 주세요 | 請選擇語言 | Choisissez votre langue | Elige tu idioma |
| その下の一言 | Japan's shrines and temples, city by city. | 도시별로 만나는 일본의 신사와 절. | 依城市探訪日本的神社與寺院。 | Les sanctuaires et temples du Japon, ville par ville. | Los santuarios y templos de Japón, ciudad por ciudad. |
| 下の注意 | You can change it any time from the language links at the top of each page. | 각 페이지 위쪽의 언어 링크에서 언제든지 바꿀 수 있어요. | 之後也可以隨時從每頁上方的語言連結切換。 | Vous pourrez la changer à tout moment avec les liens de langue en haut de chaque page. | Puedes cambiarlo cuando quieras desde los enlaces de idioma arriba de cada página. |
| 言語のボタン | English | 한국어 | 繁體中文 | Français | Español |

ふるまい:5言語以外のスマホ(簡体字を含む)は英語を選んだ状態で最初の画面を出す。選んだ言語は覚えて次から直接開く。各ページ上の言語リンクで切り替えると、それも覚える。

## ストア掲載文(翻訳ではなく、その言語で書いたもの)

### English (en-US)
- Title: Japan Power Spot Journey
- Short: Japan's shrines and temples, city by city — and the local bite after you pray.
- Full:
Planning a trip to Japan and want more than the usual sights? Japan Power Spot Journey takes you to the country's sacred places — shrines, temples and quiet mountain spots — one city at a time.

• City guides for Tokyo, Kyoto, Osaka, Nara, Nikko, Hakone & Mt Fuji, Ise, Hiroshima & Miyajima, Kanazawa and Fukuoka
• Day trips and model routes you can actually walk
• "One local bite": the snack pilgrims have eaten at each shrine gate for generations, with the shop that still sells it
• Directions in one tap with Google Maps
• Shrine manners in plain words: how to bow, wash your hands and make an offering

Made in Japan by a small team who visit these places themselves. Free, no sign-up.

### 한국어 (ko-KR)
- 제목: 일본 파워스폿 여행
- 짧은 설명: 도시별로 만나는 일본의 신사와 절, 그리고 참배 후에 먹는 문 앞의 명물.
- 전체 설명:
일본 여행에서 흔한 관광지 말고 조금 특별한 곳을 찾고 있나요? 「일본 파워스폿 여행」은 일본의 신사와 절, 조용한 산속의 성지를 도시별로 안내합니다.

• 후쿠오카, 오사카, 도쿄, 교토, 삿포로, 나라, 히로시마, 나가사키, 가고시마, 벳푸의 도시 가이드
• 하루 코스와 걸어서 돌 수 있는 모델 코스
• 「참배 후 한 입」: 각 신사·절 문 앞에서 대대로 먹어 온 명물과, 지금도 그것을 파는 가게
• 버튼 하나로 구글 지도 길안내
• 참배 예절을 쉬운 말로: 인사하는 법, 손 씻는 법, 새전 넣는 법

이곳들을 직접 다니는 일본의 작은 팀이 만들었습니다. 무료, 가입 필요 없음.

### 繁體中文 (zh-TW)
- 標題:日本能量景點之旅
- 簡短說明:依城市探訪日本的神社與寺院,參拜後再嚐一口門前名產。
- 完整說明:
想在日本旅行時,走訪一般觀光行程之外的地方嗎?「日本能量景點之旅」依城市為你介紹日本的神社、寺院與山中的靜謐聖地。

• 東京、大阪、京都、福岡、那霸、札幌、奈良、名古屋、廣島、高山的城市指南
• 一日遊與實際走得完的推薦路線
• 「參拜後的一口」:各神社、寺院門前代代相傳的點心,以及現在仍在販售的店家
• 一鍵開啟 Google 地圖導航
• 用簡單的話說明參拜禮儀:鞠躬、洗手、投香油錢的方法

由親自走訪這些地方的日本小團隊製作。免費,不需註冊。

### Français (fr-FR)
- Titre : Voyage aux lieux sacrés du Japon
- Description courte : Les sanctuaires et temples du Japon, ville par ville — et la douceur locale après la prière.
- Description complète :
Vous préparez un voyage au Japon et cherchez autre chose que les incontournables ? Cette application vous emmène vers les lieux sacrés du pays — sanctuaires, temples et coins de montagne paisibles — une ville à la fois.

• Guides de Tokyo, Kyoto, Osaka, Nara, Nikko, Hakone et le mont Fuji, Ise, Hiroshima et Miyajima, Kanazawa et Fukuoka
• Excursions d'une journée et itinéraires faciles à suivre à pied
• « Une douceur locale » : la gourmandise que les pèlerins dégustent depuis des générations à l'entrée de chaque sanctuaire, et la boutique qui la vend encore
• L'itinéraire en un geste avec Google Maps
• Les gestes au sanctuaire expliqués simplement : saluer, se purifier les mains, faire une offrande

Créée au Japon par une petite équipe qui visite ces lieux elle-même. Gratuite, sans inscription.

### Español (es-ES)
- Título: Viaje a los lugares sagrados de Japón
- Descripción breve: Los santuarios y templos de Japón, ciudad por ciudad, y el bocado local después de rezar.
- Descripción completa:
¿Preparas un viaje a Japón y quieres ver algo más que lo de siempre? Esta app te lleva a los lugares sagrados del país —santuarios, templos y rincones tranquilos de montaña—, ciudad por ciudad.

• Guías de Tokio, Kioto, Osaka, Nara, Nikko, Hakone y el monte Fuji, Ise, Hiroshima y Miyajima, Kanazawa y Fukuoka
• Excursiones de un día y rutas que de verdad se pueden hacer a pie
• «Un bocado local»: lo que los peregrinos comen desde hace generaciones a la entrada de cada santuario, y la tienda que aún lo vende
• Cómo llegar con un toque en Google Maps
• Los modales del santuario explicados fácil: cómo saludar, lavarse las manos y hacer una ofrenda

Hecha en Japón por un pequeño equipo que visita estos lugares en persona. Gratis y sin registro.

## 確かめること(製品版の前)
- 各言語の掲載文と最初の画面の文を「その国の人」に読んでもらう(アッキーの知り合い。いなければ別のAIで見直す)。
- 掲載文の都市名は、その言語版サイトに実際にある都市と同じか(上は 2026-11-29 の各言語版の10都市)。
