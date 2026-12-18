# 集計に使ったプログラム(参考)

- scrape.py:App Store 公開レビューRSSから取得(出力 raw/reviews.jsonl。生データはリポジトリに入れない)
- cats.py:分類の条件(正規表現)。v1→v2→v3 と目視の結果で締め直した
- classify.py:直近12か月に絞って分類
- stats.py:reviews_summary.csv を作る。外れ率(FP)は目視の結果
