# Omikuji Lens 公開の手順書(代表と総合担当がやること)

AI(Claude)は、お金と鍵に触れる作業(公開・鍵の作成と登録・課金の設定・ストアへの提出・お金のかかるAIの呼び出し)をしていません。この手順書のとおりに、代表と総合担当で進めてください。

---

## A. 代表にお願いする最後の一手(3つだけ)

1. **Anthropic の鍵を作る**
   開くページ: https://console.anthropic.com/settings/keys
   「Create Key」を押し、名前は `omikuji-lens-server` にする。出てきた鍵(`sk-ant-` で始まる)を、総合担当が出す貼り付け欄(下の B-3)に貼る。チャットには貼らない。
2. **Anthropic の使いすぎ止め(月の上限)を決める**
   開くページ: https://console.anthropic.com/settings/limits
   月の上限(Spend limit)を入れる。おすすめは **30ドル**(約4,700円。1か月 約2.3万〜4.4万回分。下の「費用の上限」参照)。売れてきたら上げる。
3. **RevenueCat の秘密キーを貼る**(買い切りの確認用。B-4 のとき)
   開くページ: https://app.revenuecat.com/ →(プロジェクト)→ API keys → 「+ New secret API key」(権限は読み取りだけ)。`sk_` で始まる鍵を、総合担当が出す貼り付け欄に貼る。

---

## B. 総合担当がやる公開手順

前提:Cloudflare は **無料プランのまま**でよい(回数の記録係は無料でも使える Durable Object の SQLite 方式。KV は使わない)。

1. Cloudflare にログイン(初回だけ)
   ```
   cd omikuji-lens/server
   npx wrangler login
   ```
2. 公開前の点検(お金はかからない)
   ```
   cd ../app && npm ci && npm test        # 全部合格を確認
   cd ../server && npx wrangler deploy --dry-run   # 「env.LIMITER (Limiter) Durable Object」が出ればよい
   ```
3. Anthropic の鍵を登録(代表が A-1 で作った鍵を貼ってもらう)
   ```
   npx wrangler secret put ANTHROPIC_API_KEY
   ```
4. RevenueCat の秘密キーを登録(A-3。まだ無ければ後でよい。無いあいだは全員「無料」扱いになるだけ)
   ```
   npx wrangler secret put REVENUECAT_SECRET
   ```
5. 公開
   ```
   npx wrangler deploy
   ```
   最後に出る住所(`https://omikuji-lens-api.<名前>.workers.dev`)を控える。
6. 動作確認(お金はかからない)
   ```
   curl https://omikuji-lens-api.<名前>.workers.dev/health
   ```
   `{"ok":true,"ready":true}` ならよい(`ready:false` は鍵の登録漏れ)。
   本物のおみくじ1枚で試すのは1回だけ(約0.1円)。アプリの試しビルドから行う。
7. アプリに住所を入れる(手で書かない)
   ```
   cd ../app
   node scripts/set_api_url.mjs https://omikuji-lens-api.<名前>.workers.dev
   npm test
   ```
   ブランチ → PR → テスト合格 → マージ。
8. アプリ側の残り(`app/` の README と下の一覧):RevenueCat の公開キー、`npx eas init`、App Store Connect の商品、EAS ビルドと提出。
   本番ビルド(`eas build --profile production`)は、住所・RevenueCat の公開キー・EAS のプロジェクト番号のどれかが空だと、自動で止まる(`scripts/check_release.mjs`)。

### 止めたいとき(緊急)
- いちばん早い:Anthropic の鍵を無効にする(https://console.anthropic.com/settings/keys)。サーバーはAIを呼べなくなり、アプリは「自分で選ぶ」画面へ案内する。
- または `wrangler.toml` の `AI_GLOBAL_PER_DAY = "0"` にして `npx wrangler deploy`。

---

## C. 1日の費用の上限(Anthropic)

料金(Claude Haiku 5.5、1回の依頼が10万トークン以下):入力 0.10ドル / 100万トークン、出力 0.50ドル / 100万トークン
出典:https://platform.claude.com/docs/en/about-claude/pricing (2026-12-20 確認)
写真のトークン数:28×28ピクセルごとに1つ。大きい写真でも最大 4,784
出典:https://platform.claude.com/docs/en/build-with-claude/vision

| | 入力 | 出力 | 1回の費用 |
|---|---|---|---|
| 最大(写真が最大+返事が上限1,500) | 約5,400 | 1,500 | 約 0.00129ドル |
| ふつう(アプリが縮めた写真 1568×1176) | 約2,830 | 約800 | 約 0.00068ドル |

サーバーの制限(`wrangler.toml`):

- AIを呼べるのは **全員合わせて1日6,000回まで**(読めなかった写真も数える)
- そのうち無料の人は全体で1日3,000回まで、1台につき合計10回まで(読めた枚数は3枚まで)
- 買った人は1台につき1日60回まで(読めた枚数は30枚まで)
- 同じ所から1分に6回まで

お守りの読み取り(2026-12-20 追加)も**同じ回数の中で合算**して数える(お守り用の別の枠は無い)。お守りの指示文はおみくじより短く、返事の上限(1,500)も同じなので、1回の最大の費用はおみくじ以下(サーバーのテストで確かめている)。

**1日の上限 = 6,000回 × 0.00129ドル = 約7.7ドル(約1,200円)**。1か月ずっと上限まで使われても約232ドル。
無料の人だけなら 3,000回 × 0.00129ドル = 約3.9ドル / 日。
ふつうの使われ方なら、この半分ほど。さらに A-2 の「月の上限」で、それ以上は Anthropic 側で止まる。

Cloudflare 側:無料プランのまま。無料の上限(Durable Object は1日10万回など)を超えるとエラーになるだけで、請求は来ない。
