#!/usr/bin/env python3
"""v32: NASA実写テクスチャの取得と加工（再生成用）。

素材はいずれも NASA のパブリックドメイン画像。
  surface : NASA Visible Earth "Blue Marble / Land ocean ice 2048" (2048x1024)
            https://upload.wikimedia.org/wikipedia/commons/c/cd/Land_ocean_ice_2048.jpg
            (Visible Earth 原本の Wikimedia Commons ミラー。eoimages.gsfc.nasa.gov は
             実行環境のプロキシでタイムアウトしたためミラーから取得した)
  night   : NASA GIBS (Earthdata) VIIRS Black Marble, WMS epsg4326 best (2048x1024)
            https://gibs.earthdata.nasa.gov/wms/epsg4326/best/wms.cgi?...LAYERS=VIIRS_Black_Marble...
  clouds  : NASA の衛星雲画像由来の雲テクスチャ (1024x512 RGBA)
            https://raw.githubusercontent.com/mrdoob/three.js/r160/examples/textures/planets/earth_clouds_1024.png
            (three.js リポジトリのミラー経由で取得)
  moon    : NASA SVS CGI Moon Kit, LROC color map (2048x1024)
            https://svs.gsfc.nasa.gov/vis/a000000/a004700/a004720/lroc_color_2k.jpg

加工:
  surface: そのまま JPEG q84 (2048x1024)
  night  : 1024x512 へ縮小し、上下の極域バンドを黒へフェード (JPEG q84)
  clouds : RGB を白に統一し alpha を 0.92 倍 + ガウスぼかし 1.4 で柔軟化 (WebP q70)
  moon   : 1024x512 へ縮小 (JPEG q84)
出力: nasa-out/ に加工済みファイルと uris.json (data URI 辞書) を書く。
  uris.json は scripts/edit-ui-v32.mjs とスペース版 nasaTextures.ts の生成に使う。
"""
import base64
import io
import json
import os
import urllib.request

from PIL import Image, ImageFilter

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
SRC = os.path.join(ROOT, "nasa-src")
OUT = os.path.join(ROOT, "nasa-out")

URLS = {
    "surface.jpg": "https://upload.wikimedia.org/wikipedia/commons/c/cd/Land_ocean_ice_2048.jpg",
    "night.jpg": (
        "https://gibs.earthdata.nasa.gov/wms/epsg4326/best/wms.cgi?SERVICE=WMS&VERSION=1.3.0"
        "&REQUEST=GetMap&LAYERS=VIIRS_Black_Marble&CRS=EPSG:4326&BBOX=-90,-180,90,180"
        "&WIDTH=2048&HEIGHT=1024&FORMAT=image/jpeg"
    ),
    "moon.jpg": "https://svs.gsfc.nasa.gov/vis/a000000/a004700/a004720/lroc_color_2k.jpg",
    "clouds.png": "https://raw.githubusercontent.com/mrdoob/three.js/r160/examples/textures/planets/earth_clouds_1024.png",
}


def main() -> None:
    os.makedirs(SRC, exist_ok=True)
    os.makedirs(OUT, exist_ok=True)
    for name, url in URLS.items():
        dest = os.path.join(SRC, name)
        if not os.path.exists(dest):
            print("download", name)
            urllib.request.urlretrieve(url, dest)

    Image.open(f"{SRC}/surface.jpg").convert("RGB").save(
        f"{OUT}/earth_surface.jpg", quality=84, optimize=True
    )

    night = Image.open(f"{SRC}/night.jpg").convert("RGB").resize((1024, 512), Image.LANCZOS)
    px = night.load()
    w, h = night.size
    for y in range(h):
        if y < 8:
            f = (y / 8) * 0.85
        elif y > h - 10:
            f = max(0.0, (h - 1 - y) / 10) * 0.9
        else:
            continue
        for x in range(w):
            r, g, b = px[x, y]
            px[x, y] = (int(r * f), int(g * f), int(b * f))
    night.save(f"{OUT}/earth_night.jpg", quality=84, optimize=True)

    clouds = Image.open(f"{SRC}/clouds.png").convert("RGBA")
    alpha = clouds.getchannel("A").point(lambda v: int(v * 0.92)).filter(
        ImageFilter.GaussianBlur(1.4)
    )
    out = Image.new("RGBA", clouds.size, (255, 255, 255, 0))
    out.putalpha(alpha)
    out.save(f"{OUT}/earth_clouds.webp", quality=70, method=6)

    Image.open(f"{SRC}/moon.jpg").convert("RGB").resize((1024, 512), Image.LANCZOS).save(
        f"{OUT}/moon.jpg", quality=84, optimize=True
    )

    mime = {
        "earth_surface.jpg": "image/jpeg",
        "earth_night.jpg": "image/jpeg",
        "earth_clouds.webp": "image/webp",
        "moon.jpg": "image/jpeg",
    }
    uris = {}
    for name, m in mime.items():
        raw = open(f"{OUT}/{name}", "rb").read()
        uris[name] = f"data:{m};base64," + base64.b64encode(raw).decode()
        print(name, len(raw), "bytes")
    with open(f"{OUT}/uris.json", "w") as fh:
        json.dump(uris, fh)


if __name__ == "__main__":
    main()
