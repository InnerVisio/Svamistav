#!/usr/bin/env python3
"""
Převod fotek do WebP v několika šířkách + manifest pro generátor.

Použití (Python 3 + Pillow):  python3 generator/images.py
Zdrojové fotky: generator/foto/ (originály ze starého webu)
Výstup:         web/assets/img/<nazev>-<sirka>.webp a generator/images.json

Novou fotku přidáte tak, že ji nahrajete do generator/foto/, doplníte řádek
do IMAGES níže a spustíte tento skript a potom node generator/build.mjs.
"""
import json
from pathlib import Path
from PIL import Image, ImageOps

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "generator" / "foto"
OUT = ROOT / "web" / "assets" / "img"
MANIFEST = ROOT / "generator" / "images.json"
WIDTHS = [480, 960, 1440, 1920]
QUALITY = 78

# název na webu: (zdrojový soubor, alt text, volitelný ořez "x,y,šířka,výška" v procentech)
IMAGES = {
    "havirov-po-kuchyne": ("IMG_0332.jpg", "Byt 3+kk v Havířově po rekonstrukci – bílá kuchyňská linka a lesklá velkoformátová dlažba"),
    "havirov-pred": ("IMG_8385-scaled.jpeg", "Byt 3+kk v Havířově během rekonstrukce – nové příčky a konstrukce sádrokartonových podhledů"),
    "havirov-pred-2": ("IMG_0104-scaled.jpg", "Byt v Havířově před rekonstrukcí – vybourané bytové jádro"),
    "havirov-pokoj": ("IMG_3250-scaled.jpg", "Světlý pokoj po rekonstrukci s bodovými světly a světlou podlahou"),
    "havirov-koupelna": ("IMG_3441-scaled.jpg", "Koupelna po rekonstrukci se sprchovým koutem a obklady v dekoru dřeva"),
    "orlova-kuchyne": ("1c2f3043-2a23-4d0a-866a-5ec9ed8d8a67.jpg", "Kuchyň v bytě 1+kk v Orlové po rekonstrukci – dřevodekor, bílá dvířka a LED podsvícení"),
    # "sluzba-stavby": ("20-000-000Kc-3.jpg", "Výstavba objektu s jeřábem"),  # nepoužito: ilustrační/fotobankové foto (ANTI-SLOP.md)
    # "sluzba-cenovy-odhad": ("20-000-000Kc.jpg", "Moderní rodinný dům s cenovkou"),  # nepoužito: ilustrační/fotobankové foto (ANTI-SLOP.md)
    # "sluzba-graficke-navrhy": ("20-000-000Kc-2.jpg", "Vizualizace moderního přízemního rodinného domu"),  # nepoužito: ilustrační/fotobankové foto (ANTI-SLOP.md)
    # "sluzba-stehovani": ("Navrh-bez-nazvu-1.jpg", "Krabice připravené ke stěhování – Stěhujeme SváMi"),  # nepoužito: ilustrační/fotobankové foto (ANTI-SLOP.md)
    # "sluzba-odkup": ("20-000-000Kc-1.jpg", "Model domu na kupní smlouvě"),  # nepoužito: ilustrační/fotobankové foto (ANTI-SLOP.md)
    "rs-horni-bludovice": ("1024x1024wm2509280919-65c8c-prodej-rodinny-dum-320-m2-horni-bludovice-prostredni-bludovice-dji-20250521182104-0016-d-2ac0732692-3436166982.jpg", "Rodinný dům 320 m², Horní Bludovice"),
    "rs-lysuvky": ("1024x1024wm2509280919-8d834-prodej-stavebniho-pozemku-2-803-m2-frydek-mistek-lysuvky-image9-c138732692-93920827.jpg", "Stavební pozemek 2 803 m², Frýdek-Místek – Lysůvky"),
    "rs-zbyslavice": ("1024x1024wm2509280919-1caf1-prodej-rodinneho-domu-180-m2-zbyslavice-dji-20251018160846-0187-d-a476732692-2128021077.jpg", "Rodinný dům 180 m², Zbyslavice"),
    "rs-orlova": ("1024x1024wm2509280919-2f33a-prodej-rodinneho-domu-140-m2-orlova-na-stuchlikovci-pohled-od-vjezdove-brany-4ab0732692-2776429310.jpg", "Rodinný dům 140 m², Orlová"),
}


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    manifest = {}
    missing = []
    for name, spec in IMAGES.items():
        src_name, alt = spec[0], spec[1]
        src = SRC / src_name
        if not src.exists():
            missing.append(src_name)
            continue
        im = ImageOps.exif_transpose(Image.open(src)).convert("RGB")
        widths = [w for w in WIDTHS if w <= im.width] or [im.width]
        for w in widths:
            h = round(im.height * w / im.width)
            im.resize((w, h), Image.LANCZOS).save(OUT / f"{name}-{w}.webp", "WEBP", quality=QUALITY, method=6)
        manifest[name] = {"width": im.width, "height": im.height, "widths": widths, "alt": alt}
        print(f"{name}: {widths}")
    MANIFEST.write_text(json.dumps(manifest, ensure_ascii=False, indent=2), encoding="utf-8")
    if missing:
        print("CHYBÍ zdrojové soubory:", ", ".join(missing))


if __name__ == "__main__":
    main()
