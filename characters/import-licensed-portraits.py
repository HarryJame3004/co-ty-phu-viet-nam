#!/usr/bin/env python3
"""Import explicitly selected reusable photographs from Wikimedia Commons."""
import argparse
import concurrent.futures
import html
from html.parser import HTMLParser
import json
import pathlib
import re
import subprocess
import time
import urllib.parse

CATALOG = {
    "son-tung-m-tp": ["Son Tung M-TP (2014).jpg", "Son Tung M-TP 1 (2021).png"],
    "jack-j97": ["JackBMT.png", "Jack - J97.png"], "k-icm": ["K-ICM BMT.png"],
    "ronaldo": ["Cristiano Ronaldo Croatia v Portugal 2 July 2026-075 (cropped).jpg", "2025 Cristiano Ronaldo (cropped).jpg"],
    "messi": ["Lionel Messi 2025.jpg", "Leo Messi Argentina v Egypt 7 July 2026-1.jpg"],
    "donald-trump": ["Official Presidential Portrait of President Donald J. Trump (2025).jpg"],
    "vladimir-putin": ["Vladimir Putin (2026 02 23) (cropped).jpg", "Vladimir Putin official portrait.jpg"],
    "elon-musk": ["Elon Musk - 54820081119 (3x4 cropped, Rule of thirds).jpg", "Elon Musk Colorado 2022.jpg"],
    "mark-zuckerberg": ["Mark Zuckerberg 2019 (cropped).jpg", "Mark Zuckerberg F8 2019 Keynote (32830578717) (cropped 2).jpg"],
    "jeff-bezos": ["Jeff Bezos (153327601).jpg", "260202-D-PM193-2205 SECWAR Arsenal of Freedom Tour - Florida (3x4 cropped on Bezos and rotated).jpg"],
    "jensen-huang": ["Jensen Huang Stanford 2026-04-30 010 (cropped).jpg", "JensenHuangSC18.jpg"],
    "max-verstappen": ["2024-08-25 Motorsport, Formel 1, Großer Preis der Niederlande 2024 STP 3973 by Stepro (headshot).jpg", "2024-08-25 Motorsport, Formel 1, Großer Preis der Niederlande 2024 STP 3973 by Stepro (portrait cropped).jpg"],
    "enzo-fernandez": ["Enzo Fernandez Argentina v Spain 19 July 2026-050 (cropped).jpg"],
    "lewis-hamilton": ["Prime Minister Keir Starmer meets Sir Lewis Hamilton (54566928382) (cropped).jpg", "Lewis Hamilton portrait.jpg"],
    "quang-linh-vlogs": [], "lam-vlog": ["Lam Vlog.png"], "hang-du-muc": [], "binh-gold": ["Bình Gold.png"],
    "kylian-mbappe": ["Kylian Mbappe France v Senegal 16 June 2026-391 (cropped).jpg"],
    "luka-modric": ["Luka Modric Croatia v Portugal 2 July 2026-055.jpg"],
    "neymar": ["Neymar Junior Brazil V Morocco 13 June 2026-40.jpg"],
    "haaland": ["Erling Braut Haaland Norway.jpg"],
    "lamine-yamal": ["Lamine Yamal Argentina v Spain 19 July 2026-214 (new cropped).jpg", "Lamine Yamal in 2025 (cropped).jpg"],
    "taylor-swift": ["Taylor Swift at the 2023 MTV Video Music Awards (3).png", "Taylor swift.jpg"],
    "mrbeast": ["MrBeast in 2026 (cropped 4).png"],
    "bill-gates": ["Bill Gates at the European Commission - P067383-987995 (cropped) 5.jpg", "Bill.Gates.jpg"],
    "steve-jobs": ["Steve Jobs Headshot 2010 (cropped 6).jpg", "Steve Jobs.jpg"],
    "albert-einstein": ["Albert Einstein Head cleaned.jpg"],
    "michael-jackson": ["Michael Jackson 1984 (cropped).jpg", "Michael Jackson 1984 cropped.jpg"],
    "jackie-chan": ["Jackie Chan (3x4 cropped).jpg"],
    "chau-tinh-tri": ["ChowKL2.JPG"],
    "den-vau": ["Den Vau in Song Gallery 2021.jpg"],
    "hieuthuhai": ["Hieuthuhai, 2020.png"],
    "do-mixi": ["DoMixi1989.jpg"], "pewpew": ["PewPew.png"], "viruss": ["ViruSs.png"],
}
UA = "CoTyPhuVietNam-CharacterAssets/1.0 (https://github.com/HarryJame3004/co-ty-phu-viet-nam; Commons image attribution)"
EXTS = {".jpg", ".jpeg", ".png", ".webp", ".gif", ".svg"}
LICENSE = re.compile(r"^https?://creativecommons\.org/(?:licenses/(?:by|by-sa)/[\d.]+(?:/[a-z-]+)?|publicdomain/(?:zero|mark)/1\.0)/?$")
UNREVIEWED = re.compile(r"license review needed|unreviewed|license review failed|copyright violations|deletion requests", re.I)
GOVERNMENT_PD = {
    "File:Official Presidential Portrait of President Donald J. Trump (2025).jpg",
    "File:Michael Jackson 1984 (cropped).jpg",
    "File:Michael Jackson 1984 cropped.jpg",
}


class Plain(HTMLParser):
    def __init__(self, s):
        super().__init__(convert_charrefs=True)
        self.parts = []
        self.feed(s)

    def handle_data(self, data):
        self.parts.append(data)

    def value(self):
        return " ".join(" ".join(self.parts).split())


def curl(url, max_bytes=20_000_000):
    return subprocess.check_output(
        ["curl", "-fsSL", "--connect-timeout", "9", "--max-time", "40", "--retry", "2",
         "--retry-delay", "2", "--retry-max-time", "40", "--max-filesize", str(max_bytes),
         "-A", UA, url])


def api(titles):
    q = urllib.parse.urlencode({
        "action": "query", "format": "json", "formatversion": "2", "redirects": "1",
        "prop": "imageinfo|categories", "titles": "|".join("File:" + t for t in titles),
        "iiprop": "url|mime|size|extmetadata", "iiurlwidth": 320, "cllimit": "max",
    })
    result = json.loads(curl("https://commons.wikimedia.org/w/api.php?" + q))
    if "query" not in result:
        raise ValueError(result.get("error"))
    out = {}
    for page in result["query"]["pages"]:
        out[page["title"].removeprefix("File:")] = page
    aliases = result["query"].get("normalized", []) + result["query"].get("redirects", [])
    for pair in reversed(aliases):
        key = pair["to"].removeprefix("File:")
        if key in out:
            out[pair["from"].removeprefix("File:")] = out[key]
    return out


def md(t):
    return html.unescape(t).replace("|", "\\|").replace("[", "\\[").replace("]", "\\]")


def usable(page):
    info = (page.get("imageinfo") or [None])[0]
    if not info or info.get("mime") not in ("image/jpeg", "image/png", "image/webp"):
        return None
    meta = info.get("extmetadata", {})
    value = lambda k: meta.get(k, {}).get("value", "")
    categories = value("Categories") + " " + " ".join(c["title"] for c in page.get("categories", []))
    if UNREVIEWED.search(categories):
        return None
    artist = Plain(value("Artist")).value()
    credit = Plain(value("Attribution")).value() or artist
    short = value("LicenseShortName")
    license_url = value("LicenseUrl")
    federal_pd = (short == "Public domain" and page.get("title") in GOVERNMENT_PD
                  and "Executive Office of the President" in categories)
    if federal_pd:
        short = "Public domain (ảnh chính phủ Mỹ)"
        license_url = info["descriptionurl"].replace("(", "%28").replace(")", "%29") + "#Licensing"
    if not short or not (federal_pd or LICENSE.fullmatch(license_url)) or not artist or not credit:
        return None
    if re.search("unknown|unbekannt|không rõ", artist, re.I) and short not in {"Public domain", "CC0"}:
        return None
    return info, artist, credit, short, license_url


def jpeg(info):
    urls = [info.get("thumburl", "").split("?")[0], info["url"]]
    for url in dict.fromkeys(urls):
        if not url or urllib.parse.urlsplit(url).hostname not in {"upload.wikimedia.org", "thumb.wikimedia.org"}:
            continue
        try:
            data = curl(url)
            return subprocess.check_output(
                ["magick", "-", "-auto-orient", "-background", "white", "-alpha", "remove", "-alpha", "off",
                 "-thumbnail", "280x280>", "-strip", "-sampling-factor", "4:2:0", "-quality", "83", "jpg:-"],
                input=data)
        except (subprocess.SubprocessError, OSError):
            continue
    raise RuntimeError("Không tải hoặc giải mã được ảnh từ Commons")


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--plan-only", action="store_true")
    parser.add_argument("--refresh", action="append", default=[], metavar="ID")
    args = parser.parse_args()
    root = pathlib.Path(__file__).resolve().parents[1]
    cat = {x["id"]: x for x in json.loads((root / "characters/characters.json").read_text()) if x["category"] == "celebrity"}
    images = root / "characters/images"
    credits = root / "CHARACTER-PHOTO-CREDITS.md"
    prior = {}
    if credits.exists():
        for row in credits.read_text().splitlines():
            marker = re.search(r"<!-- portrait:([a-z0-9-]+) -->", row)
            if marker:
                prior[marker.group(1)] = row
    existing = [
        id for id, item in cat.items()
        if item.get("image") or any(f.suffix.lower() in EXTS for f in (images / id).iterdir())
        or any((images / (id + ext)).is_file() for ext in EXTS)
    ]
    for id in args.refresh:
        if id not in cat or (id in existing and id not in prior):
            parser.error(f"Không thể thay ảnh do dự án cung cấp: {id}")
    todos = [id for id in cat if id not in existing or id in args.refresh]
    entries = list(dict.fromkeys(t for id in todos for t in CATALOG.get(id, [])))
    pages = {}
    for i in range(0, len(entries), 12):
        for attempt in range(2):
            try:
                pages.update(api(entries[i:i+12]))
                break
            except (subprocess.SubprocessError, ValueError) as err:
                if attempt:
                    print("Tra cứu Commons thất bại:", err, flush=True)
                else:
                    time.sleep(3)

    def handle(id):
        found = False
        for name in CATALOG.get(id, []):
            attrs = usable(pages.get(name, {}))
            if not attrs:
                continue
            found = True
            info, artist, credit, short, license_url = attrs
            print(f"{id}: {short} / {artist} / {info['descriptionurl']}", flush=True)
            if args.plan_only:
                return id, "planned", ""
            try:
                data = jpeg(info)
                if not data.startswith(b"\xff\xd8\xff") or len(data) > 200_000:
                    raise ValueError(f"JPEG không hợp lệ: {len(data)} bytes")
                (images / id / "commons-portrait.jpg").write_bytes(data)
            except (OSError, ValueError, RuntimeError) as err:
                print(f"{id}: {err}", flush=True)
                continue
            actual_credit = credit if credit == artist else credit + " / " + artist
            row = f"| {md(cat[id]['name'])} | [Ảnh gốc]({info['descriptionurl'].replace('(', '%28').replace(')', '%29')}) | {md(actual_credit)} | [{md(short)}]({license_url}) | <!-- portrait:{id} -->"
            return id, "ok", row
        return id, "network" if found else "unverified", ""

    with concurrent.futures.ThreadPoolExecutor(max_workers=4) as pool:
        results = list(pool.map(handle, todos))
    rows = prior | {id: row for id, status, row in results if status == "ok"}
    missing = [f"{cat[id]['name']} ({'tải chưa thành công' if s == 'network' else 'chưa xác minh được ảnh phù hợp'})" for id, s, _ in results if s not in ("ok", "planned") and id not in existing]
    if not args.plan_only:
        manual = [cat[id]["name"] for id in existing if id not in prior]
        credits.write_text("# Nguồn ảnh chân dung nhân vật\n\n"
            "Ảnh đã được thu nhỏ, chuyển thành JPG, bỏ siêu dữ liệu và có thể được cắt trong giao diện game. Mỗi ảnh giữ giấy phép gốc tại liên kết bên dưới. Tên và ảnh nhân vật không hàm ý bảo trợ.\n\n"
            "| Nhân vật | Trang nguồn Wikimedia Commons | Tác giả / ghi công | Giấy phép |\n"
            "| --- | --- | --- | --- |\n" + "\n".join(rows[id] for id in cat if id in rows)
            + "\n\nẢnh có sẵn do dự án cung cấp, được giữ nguyên: " + (", ".join(manual) or "không có")
            + ".\n\nMục vẫn dùng avatar chữ: " + (", ".join(missing) or "không có") + ".\n")
    print(f"Ảnh Commons: {len(rows)} đã ghi công; {len(existing)} hồ sơ đã có ảnh; {len(missing)} còn thiếu.")
    for item in missing:
        print("  -", item)


if __name__ == "__main__":
    main()
