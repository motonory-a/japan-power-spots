// 英語ページの「入口カード」(data/en-entry-cards.json)を作る。build_en_pages.js から呼ぶ。
// 公式で確認できた項目だけを data に入れる。無い項目は出さない。
'use strict';
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
function entryCard(c) {
  const row = (k, v) => `<div class="en-entry-row"><dt>${k}</dt><dd>${v}</dd></div>`;
  const rows = [];
  rows.push(row('Start at', esc(c.start)));
  if (c.access && c.access.length) rows.push(row('Nearest', c.access.map((a) => '<span class="en-entry-ln">' + esc(a) + '</span>').join('')));
  if (c.hoursUrl) rows.push(row('Hours', `<a href="${esc(c.hoursUrl)}" target="_blank" rel="noopener">Official hours page</a><br><span class="small">Check the official page for today's hours.</span>`));
  if (c.slope || c.wheelchairUrl) rows.push(row('Slope', `${c.slope ? esc(c.slope) + ' ' : ''}${c.wheelchairUrl ? `<a href="${esc(c.wheelchairUrl)}" target="_blank" rel="noopener">Wheelchair map (official, PDF)</a>` : ''}`));
  return `<section class="en-entry" id="entry" aria-label="Quick facts for getting in">
      <div class="en-entry-name" role="heading" aria-level="2">${esc(c.name)}<span lang="ja">${esc(c.ja)}</span></div>
      ${c.caution ? `<p class="en-entry-warn"><b>Note:</b> ${esc(c.caution)}</p>` : ''}
      <dl class="en-entry-list">${rows.join('')}</dl>
      ${c.taxi ? `<div class="en-entry-taxi"><span class="small">Show this to a taxi driver</span><p lang="ja">${esc(c.taxi)}</p></div>` : ''}
      <p class="en-entry-sos"><b>Emergency:</b> Police 110 · Ambulance &amp; Fire 119</p>
      <p class="en-entry-chk small">Checked: ${esc(c.checked)}, source: <a href="${esc(c.source)}" target="_blank" rel="noopener">official site</a></p>
    </section>
`;
}
module.exports = { entryCard };
