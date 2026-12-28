"""python3 montar_efeitos.py PASTA_DAS_FOTOS SAIDA : confere, gera os .xmp, o zip e a imagem de amostra."""
import os, sys, zipfile, xml.dom.minidom as X
from concurrent.futures import ProcessPoolExecutor
from PIL import Image, ImageDraw, ImageFilter, ImageFont
from gerar import *
from efeitos import EFEITOS

src, out = sys.argv[1:3]
TW, TH = 330, 220


def blur(y, r): return np.asarray(Image.fromarray((np.clip(y, 0, 1) * 255).astype("uint8")).filter(ImageFilter.GaussianBlur(r))) / 255


def simula(im, l):
    """Aproxima na amostra o que o Lightroom faz em textura, névoa, vinheta e grão."""
    c = np.asarray(im) / 255.; tex, cla, deh, vig, gr = l["foto"]
    y = c @ LUMA; mid = 4 * y * (1 - y)
    d = tex / 100 * (y - blur(y, 1.5)) * 1.3 + cla / 100 * (y - blur(y, 14)) * 1.0 * mid
    if cla < 0: d = d + -cla / 100 * .22 * blur(np.maximum(y - .55, 0) * 2, 12)
    c = c + d[..., None]
    k = deh / 100
    c = c + (-k * .55) * (.86 - c) if k < 0 else (c - .5 * k * .35) / (1 - k * .35)
    c = apply_look(c, l)
    H, W = y.shape; gy, gx = np.mgrid[-1:1:H*1j, -1:1:W*1j]
    e = l["extra"]; r = np.hypot(gx, gy); a = .25 + e["PostCropVignetteMidpoint"] / 100 * .9
    m = smooth(r, a, a + .25 + e["PostCropVignetteFeather"] / 100 * .75)[..., None] * abs(vig) / 100
    c = c * (1 - m) if vig < 0 else c + (1 - c) * m
    if gr:
        n = np.random.default_rng(l["n"]).normal(size=(H, W)); f = .4 + e["GrainSize"] / 100 * 1.1
        n = np.asarray(Image.fromarray((n * 40 + 128).clip(0, 255).astype("uint8")).filter(ImageFilter.GaussianBlur(f))) / 255. - .5
        c = c + (n / n.std() * gr / 100 * .13 * (.4 + .6 * 4 * y * (1 - y)))[..., None]
    return Image.fromarray((np.clip(c, 0, 1) * 255).round().astype("uint8"))


def corta(n):
    im = Image.open(f"{src}/{n}.jpg").convert("RGB"); w, h = im.size; t = min(w / TW, h / TH)
    x, y = (w - TW * t) / 2, (h - TH * t) / 2
    return im.crop((int(x), int(y), int(x + TW * t), int(y + TH * t))).resize((TW, TH), Image.LANCZOS)


def par(l): return [simula(corta(n), l) for n in (2, 5)]


if __name__ == "__main__":
    assert len(EFEITOS) == 50 == len({l["name"] for l in EFEITOS})
    g = np.linspace(0, 1, 256)[:, None].repeat(3, 1); sig = {}
    for l in EFEITOS:
        t = xmp(l); d = X.parseString(t.encode()).getElementsByTagName("rdf:Description")[0]
        for k, v in d.attributes.items():
            if k.startswith(("crs:Hue", "crs:Sat", "crs:Lum", "crs:Gray", "crs:Clarity", "crs:Te", "crs:Deh", "crs:PostCropVignetteA", "crs:Contrast", "crs:Hi", "crs:Sh", "crs:Wh", "crs:Bl")): assert abs(int(v)) <= 100, (l["name"], k)
        if l["name"] != "Solarizado":
            q = np.diff(apply_look(g, l) @ LUMA).min()
            if q < -1e-3: print("degradê inverte:", l["name"], round(q, 4))
    z = os.path.join(out, "Efeitos-50-Lightroom.zip")
    with zipfile.ZipFile(z, "w", zipfile.ZIP_DEFLATED) as f:
        for l in EFEITOS: f.writestr("Efeito-" + slug(l) + ".xmp", xmp(l))
    with ProcessPoolExecutor() as ex: ims = list(ex.map(par, EFEITOS))
    a = [np.concatenate([np.asarray(i, float).ravel() for i in p]) / 255 for p in ims]
    print("mais parecidos:", sorted((round(np.abs(a[i] - a[j]).mean(), 3), i + 1, j + 1) for i in range(50) for j in range(i))[:5])
    font = lambda s: ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", s)
    cats = list(dict.fromkeys(l["cat"] for l in EFEITOS)); g = 14; cw = TW * 2 + 2; ch = TH + 44
    os.makedirs(os.path.join(out, "amostras"), exist_ok=True)
    for ci, c in enumerate(cats):
        S = Image.new("RGB", (2 * cw + 3 * g, 80 + 6 * ch), "white"); d = ImageDraw.Draw(S); d.text((g, 20), c, font=font(34), fill="#005e69")
        cells = [("Original", [corta(2), corta(5)])] + [(f'{l["n"]:02d} {l["name"]}', ims[l["n"] - 1]) for l in EFEITOS if l["cat"] == c]
        for i, (n, p) in enumerate(cells):
            x, y = g + i % 2 * (cw + g), 80 + i // 2 * ch
            S.paste(p[0], (x, y)); S.paste(p[1], (x + TW + 2, y)); d.text((x, y + TH + 6), n, font=font(22), fill="#08272c")
        S.save(os.path.join(out, "amostras", f"{ci+1}-{slug(dict(n=0,name=c))[3:]}.jpg"), quality=88)
    print("ok", z)
