"""Confere todos os presets: rampas sem inversão, pele preservada, LUT suave, XMP válido."""
import numpy as np, xml.dom.minidom as X
from gerar import *
bad = 0
assert len(LOOKS) == 50 and len({l["name"] for l in LOOKS}) == 50
g = np.linspace(0, 1, 256)[:, None].repeat(3, 1)
skin = np.array([[241,194,167],[224,172,140],[198,134,98],[141,85,54],[92,56,40]]) / 255
sig = {}
for l in LOOKS:
    X.parseString(xmp(l).encode())
    r = apply_look(g, l) @ LUMA
    mono, white, black = np.diff(r).min(), r[-1], r[0]
    s = lab(apply_look(skin, l)); h = np.degrees(np.arctan2(s[:, 2], s[:, 1])) % 360
    t = lab(lut(l, 33)).reshape(33, 33, 33, 3)
    jump = max(np.linalg.norm(np.diff(t, axis=k), axis=-1).max() for k in range(3))  # distância visual (OKLab)
    sig[l["n"]] = lut(l, 9)
    msg = []
    if mono < -1e-4: msg.append(f"rampa inverte {mono:.4f}")
    if not l["bw"] and "sem pessoas" not in l["desc"] and (h.min() < 15 or h.max() > 85): msg.append(f"pele {h.round()}")
    if jump > .155: msg.append(f"salto {jump:.2f}")
    if white < .85 or black > .16: msg.append(f"pontas {black:.2f} {white:.2f}")
    if msg: bad += 1; print(slug(l), msg)
k = list(sig); d = sorted((np.abs(sig[a] - sig[b]).mean(), a, b) for a in k for b in k if a < b)
G = np.linspace(0, 1, 33); q = lab(np.stack(np.meshgrid(G, G, G, indexing="ij"), -1))
print("maior passo sem LUT:", max(np.linalg.norm(np.diff(q, axis=k), axis=-1).max() for k in range(3)).round(3))
print("pares mais parecidos:", [(round(x, 3), a, b) for x, a, b in d[:5]])
print("problemas:", bad)
raise SystemExit(bad > 0)
