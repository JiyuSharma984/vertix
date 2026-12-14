#!/usr/bin/env python3
"""
=====================================================================
  VERTIX WB-01 — BOOTH POSTER GENERATOR (A4, 300 dpi)
=====================================================================
  Generates files/VERTIX_Booth_Poster.png with a QR code to the site.

  BEFORE PRINTING, regenerate with your FINAL deployed URL:
      pip install qrcode pillow
      python3 tools/make_poster.py --url https://<user>.github.io/<repo>/
=====================================================================
"""
import argparse, os
import qrcode
from PIL import Image, ImageDraw, ImageFont

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
A4 = (2480, 3508)                                   # 300 dpi
BG, TEXT, DIM = "#0B0D10", "#E9EDF3", "#98A2B3"
BLUE, AMBER, GREEN = "#3D8BFD", "#F2C230", "#3ECF8E"

def font(size, bold=False, mono=False):
    base = "/usr/share/fonts/truetype/dejavu/"
    name = "DejaVuSansMono-Bold.ttf" if mono else ("DejaVuSans-Bold.ttf" if bold else "DejaVuSans.ttf")
    try:
        return ImageFont.truetype(base + name, size)
    except OSError:
        return ImageFont.load_default()

def spaced(d, xy, text, f, fill, tracking, anchor="m"):
    """draw text with letter tracking (centered on xy[0])"""
    w = sum(d.textlength(c, font=f) + tracking for c in text) - tracking
    x, y = xy[0] - w / 2, xy[1]
    for c in text:
        d.text((x, y), c, font=f, fill=fill)
        x += d.textlength(c, font=f) + tracking

def chip(d, cx, y, label, color, w=700, h=120):
    x0 = cx - w / 2
    d.rounded_rectangle([x0, y, x0 + w, y + h], radius=60, fill="#161C25", outline="#3a4352", width=2)
    d.ellipse([x0 + 40, y + h / 2 - 14, x0 + 68, y + h / 2 + 14], fill=color)
    d.text((x0 + 95, y + h / 2), label, font=font(46, bold=True), fill=TEXT, anchor="lm")

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--url", default="https://YOUR-USERNAME.github.io/wallbot-site/",
                    help="final deployed site URL (encode in the QR) — REGENERATE BEFORE PRINTING")
    ap.add_argument("--out", default=os.path.join(ROOT, "files", "VERTIX_Booth_Poster.png"))
    args = ap.parse_args()

    img = Image.new("RGB", A4, BG)
    d = ImageDraw.Draw(img)

    # kicker
    spaced(d, (A4[0] / 2, 150), "NTTF RNTC JAMSHEDPUR — STUDENT PROJECT 2026", font(52, bold=True), AMBER, 10)

    # title
    spaced(d, (A4[0] / 2, 300), "VERTIX WB-01", font(240, bold=True), TEXT, 4)
    d.text((A4[0] / 2, 700), "CLIMBS WALLS.", font=font(120, bold=True), fill=BLUE, anchor="ma")
    spaced(d, (A4[0] / 2, 900), "A WALL-CLIMBING ROBOT", font(66, bold=True), DIM, 12)

    # QR card
    cw, ch, cy = 1440, 1600, 1120
    cx = (A4[0] - cw) // 2
    d.rounded_rectangle([cx, cy, cx + cw, cy + ch], radius=70, fill="#FFFFFF")
    qr = qrcode.QRCode(box_size=8, border=1)
    qr.add_data(args.url)
    qr.make(fit=True)
    qimg = qr.make_image(fill_color="#0B0D10", back_color="#FFFFFF").convert("RGB").resize((1320, 1320), Image.NEAREST)
    img.paste(qimg, (cx + 60, cy + 60))
    d.text((cx + cw / 2, cy + ch - 170), "SCAN — SITE · APP · CAD · DOCS", font=font(58, bold=True), fill="#0B0D10", anchor="mm")
    d.text((cx + cw / 2, cy + ch - 90), args.url, font=font(34, mono=True), fill="#1E5FD6", anchor="mm")

    # chips
    cy2 = 2880
    chip(d, 480, cy2, "Ducted-fan suction", BLUE, w=760)
    chip(d, 1240, cy2, "4-wheel drive", AMBER, w=760)
    chip(d, 2000, cy2, "Wi-Fi phone control", GREEN, w=760)

    # footer
    d.text((A4[0] / 2, 3180), "Holds on with a 212 mm ducted fan · drives on 4 geared wheels ·", font=font(46), fill=DIM, anchor="ma")
    d.text((A4[0] / 2, 3245), "controlled from any phone browser · OTA updates · ARIA assistant", font=font(46), fill=DIM, anchor="ma")
    d.text((A4[0] / 2, 3390), "Built in-house at NTTF RNTC Jamshedpur · firmware v1.6.5", font=font(40, bold=True), fill=TEXT, anchor="ma")

    os.makedirs(os.path.dirname(args.out), exist_ok=True)
    img.save(args.out, optimize=True)
    print(f"poster -> {args.out}  ({os.path.getsize(args.out):,} B)  url={args.url}")
    print("NOTE: if the URL above is still the placeholder, regenerate with --url before printing!")

if __name__ == "__main__":
    main()
