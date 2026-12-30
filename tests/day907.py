"""Offline checks for the New Year exceptions in the four revised articles."""
import re
from pathlib import Path

osaka = "https://osakatemmangu.or.jp/4530"
garden = "https://www.tokyo-park.or.jp/park/mukojima-hyakkaen/news/2026/2027_2026_12_21_2027_1_7.html"
imamiya = "https://www.imamiya-ebisu.jp/archives/4981"
cases = {
    "01": (osaka, ["1", "15", "9:00", "15:00", "15:00", "16:00"], 2),
    "02": (garden, ["1", "1", "3"], 2),
    "03": (imamiya, ["1", "9", "11", "7:00", "1:00", "9:00", "21:00", "8", "12"], 0),
    "04": (osaka, ["1", "24", "25"], 2),
}
# Count the ticket separately from the opening times. The instruction must be
# in the Osaka paragraph, not just in the list of official sources.
ticket = {
    "": ("一人一枚", "参拝券の持参が必要"),
    "en": ("Each visitor must bring", "a separate ticket"),
    "zh": ("須攜帶參拜券", "每人一張"),
    "ko": ("한 사람당 한 장씩", "참배권을 꼭 지참"),
    "fr": ("chaque personne doit apporter", "son propre billet"),
    "es": ("cada persona debe llevar", "su propia entrada"),
}
failed = []
for lang in ("", "en", "zh", "ko", "fr", "es"):
    for article, (source, digits, idx) in cases.items():
        path = Path("season", lang, f"2027-{article}.html")
        html = path.read_text()
        paragraph = re.findall(r"</h2>\s*<p>(.*?)</p>", html)[idx]
        if article == "01":
            if not all(term in paragraph for term in ticket[lang]):
                failed.append(f"{path}: missing ticket requirement")
                continue
            if 'href="https://osakatemmangu.or.jp/4442"' not in html:
                failed.append(f"{path}: missing ticket notice")
                continue
        # Translated months are words in en/fr/es.
        want = digits if lang in ("", "zh", "ko") else digits[1:]
        if f'href="{source}"' not in html or re.findall(r"\d+:\d+|\d+", paragraph) != want:
            failed.append(str(path))
        elif not lang:
            for word in {"01": ("通り抜け", "古札"), "02": ("休園", "福禄寿尊堂", "だけ無料"),
                         "03": ("授与はなく", "残っていれば"), "04": ("木鷽", "土鷽", "有料")}[article]:
                assert word in paragraph, (path, word)
print(f"DAY-CHECK-907 — {len(failed)}/24 failed", failed)
assert not failed
