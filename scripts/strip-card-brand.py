"""Remove the printed brand wordmark from the ID card art (front + back).

Masks the dark wordmark pixels inside a box, inpaints from the surrounding
silver, then re-adds a little grain so the patch matches the brushed metal.
Originals are kept in review/idcard-*-orig.webp.
"""
import os, shutil
import cv2
import numpy as np
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
JOBS = [
    # file, text box (x0, y0, x1, y1), solid boxes to mask fully
    ("public/idcard-front.webp", (100, 92, 404, 158), [(292, 96, 398, 156)]),
    ("public/idcard-back.webp", (628, 500, 842, 552), []),
]

os.makedirs(os.path.join(ROOT, "review"), exist_ok=True)
for rel, (x0, y0, x1, y1), solids in JOBS:
    src = os.path.join(ROOT, rel)
    bak = os.path.join(ROOT, "review", os.path.basename(rel).replace(".webp", "-orig.webp"))
    if not os.path.exists(bak):
        shutil.copy(src, bak)
    im = Image.open(bak).convert("RGBA")
    a = np.array(im)
    rgb = cv2.cvtColor(a[:, :, :3], cv2.COLOR_RGB2BGR)
    alpha = a[:, :, 3]
    gray = cv2.cvtColor(rgb, cv2.COLOR_BGR2GRAY)

    mask = np.zeros(gray.shape, np.uint8)
    roi = gray[y0:y1, x0:x1]
    mask[y0:y1, x0:x1] = (roi < 165).astype(np.uint8) * 255
    for sx0, sy0, sx1, sy1 in solids:
        mask[sy0:sy1, sx0:sx1] = 255
    mask = cv2.dilate(mask, np.ones((5, 5), np.uint8), iterations=2)

    out = cv2.inpaint(rgb, mask, 9, cv2.INPAINT_TELEA)
    # smooth the patch (inpaint leaves streaks), then add matching grain
    blur = cv2.GaussianBlur(out, (0, 0), 6)
    m3 = cv2.GaussianBlur(mask, (0, 0), 3).astype(np.float32)[:, :, None] / 255.0
    out = (blur * m3 + out * (1 - m3)).astype(np.float32)
    # sample grain strength from untouched silver nearby
    # flat silver just below the box (front) / measured once (back): fine grain
    ref = gray[y1 + 12:y1 + 40, x0 + 40:x1 - 40].astype(np.float32)
    sigma = min(4.0, float(np.std(ref - cv2.GaussianBlur(ref, (0, 0), 2)))) if ref.size else 2.5
    noise = np.random.default_rng(7).normal(0, max(1.0, sigma), out.shape[:2]).astype(np.float32)[:, :, None]
    out = np.clip(out + noise * m3, 0, 255).astype(np.uint8)

    res = np.dstack([cv2.cvtColor(out, cv2.COLOR_BGR2RGB), alpha])
    Image.fromarray(res, "RGBA").save(src, "WEBP", quality=92, method=6)
    Image.fromarray(res, "RGBA").crop((x0 - 40, y0 - 30, x1 + 40, y1 + 30)).resize(((x1 - x0 + 80) * 2, (y1 - y0 + 60) * 2)).save(
        os.path.join(ROOT, "review", os.path.basename(rel).replace(".webp", "-patch.png")))
    print("cleaned", rel, "grain", round(sigma, 2))
