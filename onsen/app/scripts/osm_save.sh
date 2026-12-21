#!/usr/bin/env bash
# OSM 取得の結果(と途中経過)を git に保存する。.github/workflows/onsen-osm.yml から呼ぶ。
#   bash onsen/app/scripts/osm_save.sh "保存のひとこと"
# ・保存するのは onsen/data と onsen/app/src/data だけ。
# ・保存先は ONSEN_OSM_SAVE_BRANCH。保存がぶつかったら(だれかが先に保存していたら)、取り込み直して(pull --rebase)やり直す(最大5回)。
#   ほかの人の変更を消す「強制の上書き」はしない。
# ・例外:定期・手動(main で動いたとき)の保存先 onsen-osm-update は、このワークフローだけが使う下書き用のブランチなので、
#   ONSEN_OSM_SAVE_FORCE=1 のときだけ上書きする(main には直接書かない決まりのため)。
set -euo pipefail
BR="${ONSEN_OSM_SAVE_BRANCH:?保存先のブランチが決まっていない}"
MSG="${1:-Onsen Ready:OSM の取得結果を更新}"
git config user.name "github-actions[bot]"
git config user.email "41898282+github-actions[bot]@users.noreply.github.com"
git add -A onsen/data onsen/app/src/data
if git diff --cached --quiet; then echo "保存:変化なし"; exit 0; fi
git commit -qm "$MSG"
if [ "${ONSEN_OSM_SAVE_FORCE:-}" = "1" ]; then git push -q -f origin "HEAD:$BR"; echo "保存した($BR)"; exit 0; fi
for i in 1 2 3 4 5; do
  if git push -q origin "HEAD:$BR"; then echo "保存した($BR)"; exit 0; fi
  echo "保存がぶつかった → 取り込み直してやり直す ($i/5)"
  git pull -q --rebase origin "$BR" || { git rebase --abort 2>/dev/null || true; }
  sleep $((i * 5))
done
echo "保存できなかった(5回やり直してもぶつかる)"
exit 1
