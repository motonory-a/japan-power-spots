// よくある外国の名前 → カタカナ(日本でふつうに書かれる形)。ここに無い名前は phonics.js が綴りから推しはかる。
// 形:「名前:カタカナ:性別の傾向」 性別は m(男性に多い)・f(女性に多い)・u(どちらも)。漢字の選び方の初期値に使うだけ(利用者が変えられる)。
const RAW = `
Aaron:アーロン:m Adam:アダム:m Adrian:エイドリアン:m Aidan:エイダン:m Aiden:エイデン:m Alan:アラン:m Albert:アルバート:m
Alex:アレックス:u Alexander:アレクサンダー:m Alfie:アルフィー:m Alfred:アルフレッド:m Andrew:アンドリュー:m Andy:アンディ:m
Anthony:アンソニー:m Antoine:アントワーヌ:m Antonio:アントニオ:m Archie:アーチー:m Arjun:アルジュン:m Arthur:アーサー:m
Asher:アッシャー:m Austin:オースティン:m Ben:ベン:m Benjamin:ベンジャミン:m Blake:ブレイク:m Bob:ボブ:m Brandon:ブランドン:m
Brian:ブライアン:m Bruce:ブルース:m Bryan:ブライアン:m Caleb:ケイレブ:m Cameron:キャメロン:u Carl:カール:m Carlos:カルロス:m
Carter:カーター:m Charles:チャールズ:m Charlie:チャーリー:u Chris:クリス:u Christian:クリスチャン:m Christopher:クリストファー:m
Cole:コール:m Colin:コリン:m Connor:コナー:m Daniel:ダニエル:m David:デイビッド:m Dennis:デニス:m Diego:ディエゴ:m
Dmitri:ドミトリー:m Dominic:ドミニク:m Donald:ドナルド:m Dylan:ディラン:m Easton:イーストン:m Edward:エドワード:m Eli:イーライ:m
Elias:エリアス:m Elijah:イライジャ:m Emil:エミール:m Eric:エリック:m Erik:エリック:m Ethan:イーサン:m Evan:エバン:m Ezra:エズラ:m
Felix:フェリックス:m Finn:フィン:m Frank:フランク:m Fred:フレッド:m Freddie:フレディ:m Gabriel:ガブリエル:m Gary:ゲイリー:m
George:ジョージ:m Grayson:グレイソン:m Gregory:グレゴリー:m Hans:ハンス:m Harrison:ハリソン:m Harry:ハリー:m Hassan:ハッサン:m
Henry:ヘンリー:m Hudson:ハドソン:m Hugo:ヒューゴ:m Hunter:ハンター:m Ian:イアン:m Isaac:アイザック:m Isaiah:アイザイア:m
Ivan:イワン:m Jack:ジャック:m Jackson:ジャクソン:m Jacob:ジェイコブ:m Jake:ジェイク:m James:ジェームズ:m Jamie:ジェイミー:u
Jason:ジェイソン:m Javier:ハビエル:m Jaxon:ジャクソン:m Jayden:ジェイデン:m Jean:ジャン:m Jeff:ジェフ:m Jeremy:ジェレミー:m
Jesse:ジェシー:u Jim:ジム:m Joe:ジョー:m John:ジョン:m Jonah:ジョナ:m Jonas:ヨナス:m Jonathan:ジョナサン:m Jordan:ジョーダン:u
Jose:ホセ:m Joseph:ジョセフ:m Joshua:ジョシュア:m Juan:フアン:m Julian:ジュリアン:m Julien:ジュリアン:m Justin:ジャスティン:m
Kai:カイ:u Kevin:ケビン:m Klaus:クラウス:m Kyle:カイル:m Lars:ラース:m Leo:レオ:m Leon:レオン:m Levi:リーバイ:m Liam:リアム:m
Lincoln:リンカーン:m Logan:ローガン:m Lorenzo:ロレンツォ:m Louis:ルイス:m Luca:ルカ:m Lucas:ルーカス:m Lukas:ルーカス:m
Luke:ルーク:m Manuel:マヌエル:m Marco:マルコ:m Marcus:マーカス:m Mark:マーク:m Martin:マーティン:m Mason:メイソン:m
Mateo:マテオ:m Matteo:マッテオ:m Matthew:マシュー:m Max:マックス:m Maximilian:マクシミリアン:m Michael:マイケル:m Miguel:ミゲル:m
Mike:マイク:m Mohammed:ムハンマド:m Muhammad:ムハンマド:m Moritz:モーリッツ:m Nathan:ネイサン:m Nicholas:ニコラス:m Nicolas:ニコラ:m
Noah:ノア:m Nolan:ノーラン:m Omar:オマル:m Oliver:オリバー:m Oscar:オスカー:m Owen:オーウェン:m Pablo:パブロ:m Patrick:パトリック:m
Paul:ポール:m Peter:ピーター:m Philip:フィリップ:m Pierre:ピエール:m Rafael:ラファエル:m Rahul:ラフル:m Raj:ラージ:m Ray:レイ:u
Reuben:ルーベン:m Richard:リチャード:m Robert:ロバート:m Roman:ローマン:m Rory:ローリー:m Ryan:ライアン:m Sam:サム:u
Samuel:サミュエル:m Scott:スコット:m Sean:ショーン:m Sebastian:セバスチャン:m Simon:サイモン:m Stefan:シュテファン:m
Stephen:スティーブン:m Steve:スティーブ:m Steven:スティーブン:m Sven:スヴェン:m Theo:テオ:m Theodore:セオドア:m Thomas:トーマス:m
Tim:ティム:m Timothy:ティモシー:m Toby:トビー:m Tom:トム:m Tony:トニー:m Tyler:タイラー:m Victor:ビクター:m Vincent:ビンセント:m
Walter:ウォルター:m William:ウィリアム:m Wolfgang:ウォルフガング:m Wyatt:ワイアット:m Yusuf:ユスフ:m Zach:ザック:m Zachary:ザカリー:m
Abigail:アビゲイル:f Addison:アディソン:f Aisha:アイシャ:f Alice:アリス:f Alicia:アリシア:f Allison:アリソン:f Alyssa:アリッサ:f
Amanda:アマンダ:f Amber:アンバー:f Amelia:アメリア:f Amelie:アメリ:f Amy:エイミー:f Ananya:アナニャ:f Anastasia:アナスタシア:f
Andrea:アンドレア:f Angela:アンジェラ:f Anna:アンナ:f Anne:アン:f Aria:アリア:f Ashley:アシュリー:f Astrid:アストリッド:f
Aubrey:オーブリー:f Audrey:オードリー:f Aurora:オーロラ:f Ava:エイバ:f Barbara:バーバラ:f Bella:ベラ:f Beth:ベス:f Betty:ベティ:f
Bianca:ビアンカ:f Brianna:ブリアナ:f Brooke:ブルック:f Camila:カミラ:f Camille:カミーユ:f Carmen:カルメン:f Carol:キャロル:f
Caroline:キャロライン:f Catherine:キャサリン:f Charlotte:シャーロット:f Chloe:クロエ:f Christina:クリスティーナ:f Christine:クリスティーン:f
Claire:クレア:f Clara:クララ:f Cynthia:シンシア:f Daisy:デイジー:f Diana:ダイアナ:f Donna:ドナ:f Dorothy:ドロシー:f Elena:エレナ:f
Elizabeth:エリザベス:f Ella:エラ:f Ellie:エリー:f Elsie:エルシー:f Emilia:エミリア:f Emily:エミリー:f Emma:エマ:f Erica:エリカ:f
Erin:エリン:f Esme:エズメ:f Eva:エバ:f Evelyn:エブリン:f Evie:イービー:f Faith:フェイス:f Fatima:ファティマ:f Fiona:フィオナ:f
Florence:フローレンス:f Freya:フレイヤ:f Gemma:ジェマ:f Gloria:グロリア:f Grace:グレース:f Greta:グレタ:f Hailey:ヘイリー:f
Hanna:ハンナ:f Hannah:ハンナ:f Harper:ハーパー:f Hazel:ヘーゼル:f Heather:ヘザー:f Heidi:ハイジ:f Helen:ヘレン:f Holly:ホリー:f
Hope:ホープ:f Ines:イネス:f Ingrid:イングリッド:f Iris:アイリス:f Isabel:イザベル:f Isabella:イザベラ:f Isla:アイラ:f Ivy:アイビー:f
Jade:ジェイド:f Jane:ジェーン:f Jasmine:ジャスミン:f Jennifer:ジェニファー:f Jenny:ジェニー:f Jessica:ジェシカ:f Jessie:ジェシー:f
Jill:ジル:f Johanna:ヨハンナ:f Joy:ジョイ:f Julia:ジュリア:f Julie:ジュリー:f Juliette:ジュリエット:f Karen:カレン:f Kate:ケイト:f
Katherine:キャサリン:f Kathleen:キャスリーン:f Kayla:ケイラ:f Kelly:ケリー:f Kim:キム:u Kimberly:キンバリー:f Kylie:カイリー:f
Laura:ローラ:f Lauren:ローレン:f Layla:レイラ:f Lea:レア:f Leah:レア:f Leila:レイラ:f Lena:レナ:f Leonie:レオニー:f Lillian:リリアン:f
Lily:リリー:f Lin:リン:u Linda:リンダ:f Lisa:リサ:f Lola:ローラ:f Louise:ルイーズ:f Lucia:ルシア:f Lucy:ルーシー:f Luna:ルナ:f
Lydia:リディア:f Maddie:マディ:f Madison:マディソン:f Manon:マノン:f Margaret:マーガレット:f Maria:マリア:f Marie:マリー:f
Martina:マルティナ:f Mary:メアリー:f Matilda:マチルダ:f Maya:マヤ:f Megan:ミーガン:f Mei:メイ:f Melissa:メリッサ:f Mia:ミア:f
Michelle:ミシェル:f Mila:ミラ:f Molly:モリー:f Monica:モニカ:f Nancy:ナンシー:f Naomi:ナオミ:f Natalie:ナタリー:f Natasha:ナターシャ:f
Nicole:ニコール:f Nina:ニーナ:f Nora:ノラ:f Nova:ノバ:f Olga:オルガ:f Olivia:オリビア:f Paige:ペイジ:f Patricia:パトリシア:f
Paula:パウラ:f Penelope:ペネロペ:f Phoebe:フィービー:f Poppy:ポピー:f Priya:プリヤ:f Rachel:レイチェル:f Rebecca:レベッカ:f
Riley:ライリー:u Rita:リタ:f Rosa:ロサ:f Rose:ローズ:f Rosie:ロージー:f Ruby:ルビー:f Ruth:ルース:f Sabrina:サブリナ:f
Samantha:サマンサ:f Sandra:サンドラ:f Sara:サラ:f Sarah:サラ:f Scarlett:スカーレット:f Selena:セレーナ:f Sharon:シャロン:f
Sofia:ソフィア:f Sophia:ソフィア:f Sophie:ソフィー:f Stella:ステラ:f Stephanie:ステファニー:f Susan:スーザン:f Taylor:テイラー:u
Teresa:テレサ:f Tessa:テッサ:f Tiffany:ティファニー:f Tracy:トレイシー:f Valentina:バレンティナ:f Vanessa:バネッサ:f
Victoria:ビクトリア:f Violet:バイオレット:f Wendy:ウェンディ:f Willow:ウィロー:f Yasmin:ヤスミン:f Zara:ザラ:f Zoe:ゾーイ:f
`;
export const NAMES = {};
for (const item of RAW.trim().split(/\s+/)) {
  const [name, kana, g] = item.split(":");
  NAMES[name.toLowerCase()] = { kana, g };
}
