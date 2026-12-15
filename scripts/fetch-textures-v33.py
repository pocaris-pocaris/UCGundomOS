#!/usr/bin/env python3
"""v33: 実写テクスチャ横展開の取得と加工（再生成用）。

素材とライセンス（いずれも利用許諾を確認済みのものだけ）:
  milkyway : ESO "The Milky Way panorama" (eso0932a), ESO/S. Brunier, CC BY 4.0
             https://www.eso.org/public/images/eso0932a/
             取得は Wikimedia Commons の 6000x3000 原本の 2560px サムネイル経由。
  mars     : Solar System Scope 2k Mars, CC BY 4.0 ("Textures by Solar System Scope")
             NASA バイキング探査機の画像データに基づく（色調は調整済み）。
             https://www.solarsystemscope.com/textures/
  jupiter  : NASA/JPL-Caltech/SSI, Cassini cylindrical map PIA07782, パブリックドメイン
             https://images-assets.nasa.gov/image/PIA07782/PIA07782~orig.jpg
  venus    : Solar System Scope 2k Venus surface, CC BY 4.0
             NASA マゼラン探査機のレーダー観測データに基づく着色マップ。
  sun      : Solar System Scope 2k Sun, CC BY 4.0
             NASA SDO の画像データに基づく。
  nebula1  : NASA, ESA/Hubble "Pillars of Creation" (2014, HST WFC3)
             Wikimedia Commons 経由の 512px サムネイル。
  nebula2  : NASA, ESA/Hubble "Orion Nebula" (2006 mosaic)
             Wikimedia Commons 経由の 512px サムネイル。

加工:
  milkyway: 2048x1024 へ縮小し、作戦盤の視認性を保つため明るさを 0.58 倍 (WebP q76)
  mars/jupiter/venus/sun: 1024x512 へ縮小 (JPEG q84)
  nebula1/2: 長辺 448px へ縮小 (WebP q80)
出力: nasa-out/ に加工済みファイルと uris33.json (data URI 辞書) を書く。
  uris33.json は scripts/edit-ui-v33.mjs が uris.json (v32) とマージして使う。
"""
import base64
import io
import json
import os
import urllib.parse
import urllib.request

from PIL import Image, ImageEnhance

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
SRC = os.path.join(ROOT, "nasa-src")
OUT = os.path.join(ROOT, "nasa-out")
UA = {"User-Agent": "UCWorldOS-texture-fetch/1.0 (hobby project)"}


def download(url: str, dest: str) -> None:
    if os.path.exists(dest):
        return
    print("download", os.path.basename(dest))
    req = urllib.request.Request(url, headers=UA)
    with urllib.request.urlopen(req, timeout=120) as r, open(dest, "wb") as fh:
        fh.write(r.read())


def commons_thumb(title: str, width: int) -> str:
    q = urllib.parse.urlencode(
        {
            "action": "query",
            "format": "json",
            "prop": "imageinfo",
            "iiprop": "url",
            "iiurlwidth": str(width),
            "titles": title,
        }
    )
    req = urllib.request.Request("https://commons.wikimedia.org/w/api.php?" + q, headers=UA)
    with urllib.request.urlopen(req, timeout=30) as r:
        d = json.load(r)
    for p in d["query"]["pages"].values():
        return p["imageinfo"][0]["thumburl"]
    raise RuntimeError("thumburl not found: " + title)


def main() -> None:
    os.makedirs(SRC, exist_ok=True)
    os.makedirs(OUT, exist_ok=True)

    download(commons_thumb("File:ESO - Milky Way.jpg", 2560), f"{SRC}/milkyway.jpg")
    download("https://www.solarsystemscope.com/textures/download/2k_mars.jpg", f"{SRC}/mars.jpg")
    download(
        "https://images-assets.nasa.gov/image/PIA07782/PIA07782~orig.jpg", f"{SRC}/jupiter.jpg"
    )
    download(
        "https://www.solarsystemscope.com/textures/download/2k_venus_surface.jpg",
        f"{SRC}/venus.jpg",
    )
    download("https://www.solarsystemscope.com/textures/download/2k_sun.jpg", f"{SRC}/sun.jpg")
    download(
        commons_thumb("File:Pillars of creation 2014 HST WFC3-UVIS full-res denoised.jpg", 512),
        f"{SRC}/nebula1.jpg",
    )
    download(
        commons_thumb("File:Orion Nebula - Hubble 2006 mosaic 18000.jpg", 512),
        f"{SRC}/nebula2.jpg",
    )

    # --- milkyway: 縮小 + 減光 (盤の視認性維持) ---
    mw = Image.open(f"{SRC}/milkyway.jpg").convert("RGB").resize((2048, 1024), Image.LANCZOS)
    mw = ImageEnhance.Brightness(mw).enhance(0.58)
    mw.save(f"{OUT}/milkyway.webp", quality=76, method=6)

    # --- planets / sun ---
    for name in ["mars", "jupiter", "venus", "sun"]:
        im = Image.open(f"{SRC}/{name}.jpg").convert("RGB")
        print(name, "src size", im.size)
        im.resize((1024, 512), Image.LANCZOS).save(
            f"{OUT}/{name}.jpg", quality=84, optimize=True
        )

    # --- nebulae: 加算合成スプライト用に放射状フェードで縁を黒へ落とす ---
    import math

    for name in ["nebula1", "nebula2"]:
        im = Image.open(f"{SRC}/{name}.jpg").convert("RGB")
        print(name, "src size", im.size)
        im.thumbnail((448, 448), Image.LANCZOS)
        w, h = im.size
        px = im.load()
        for yy in range(h):
            for xx in range(w):
                nx = (xx / max(1, w - 1)) * 2 - 1
                ny = (yy / max(1, h - 1)) * 2 - 1
                r = math.sqrt(nx * nx + ny * ny)
                f = 1.0 if r <= 0.55 else max(0.0, 1.0 - (r - 0.55) / 0.45)
                if f < 1.0:
                    rr, gg, bb = px[xx, yy]
                    px[xx, yy] = (int(rr * f), int(gg * f), int(bb * f))
        im.save(f"{OUT}/{name}.webp", quality=80, method=6)

    mime = {
        "milkyway.webp": "image/webp",
        "mars.jpg": "image/jpeg",
        "jupiter.jpg": "image/jpeg",
        "venus.jpg": "image/jpeg",
        "sun.jpg": "image/jpeg",
        "nebula1.webp": "image/webp",
        "nebula2.webp": "image/webp",
    }
    uris = {}
    total = 0
    for name, m in mime.items():
        raw = open(f"{OUT}/{name}", "rb").read()
        uris[name] = f"data:{m};base64," + base64.b64encode(raw).decode()
        total += len(raw)
        print(name, len(raw), "bytes")
    print("total raw bytes:", total)
    with open(f"{OUT}/uris33.json", "w") as fh:
        json.dump(uris, fh)


if __name__ == "__main__":
    main()
