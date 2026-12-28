"""Gera os 50 .xmp (foto) e 50 .cube (vídeo) a partir de looks.py.

Uso: python3 gerar.py PASTA_DE_SAIDA     (requer numpy)
Curvas RGB, HSL e gradação saem dos mesmos números nos dois formatos. O .cube
simula os controles do Lightroom; o resultado é muito próximo, não idêntico.
"""
import os, re, sys, unicodedata, uuid
import numpy as np
from looks import LOOKS

BANDS = "Red Orange Yellow Green Aqua Blue Purple Magenta".split()
HUES = np.array([27., 55, 105, 143, 200, 256, 303, 345])  # matiz OKLab de cada faixa
LUMA = np.array([.2126, .7152, .0722])
NS = uuid.UUID("5c0f7a52-6a0e-4c0b-9b59-7d1f8b3b2f10")


def slug(l):
    s = unicodedata.normalize("NFKD", l["name"].replace("&", "e")).encode("ascii", "ignore").decode()
    return f'{l["n"]:02d}-' + re.sub(r"[^A-Za-z0-9]+", "-", s).strip("-")


def smooth(x, a, b):
    t = np.clip((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


def channel_points(l):
    """Curvas R,G,B (0-255): fade, teto e temperatura. Iguais no .xmp e no .cube."""
    if l.get("curves"):                        # curva própria: (x, R, G, B)
        x, *c = (np.array(v, float) for v in l["curves"])
        return x, c
    w, t = l["warm"], l["tint"]
    xs = np.array([0, 64, 128, 192, 255.])
    lo, hi = l["fade"] * 1.35, 255 - l["cap"] * 1.8
    base = lo + (hi - lo) * xs / 255
    base[1] -= l["fade"] * .25                 # mantém corpo nos médios
    bell = np.array([.12, .75, 1, .8, .22])     # preto e branco quase neutros
    out = []
    for k in (.62 * w + .30 * t, .10 * w - .55 * t, -.80 * w + .30 * t):
        out.append(np.clip(np.round(base + bell * k), 0, 255))
    return xs, out


def monotone(xs, ys, x):
    """Interpolação cúbica monotônica (Fritsch-Carlson)."""
    h, d = np.diff(xs), np.diff(ys) / np.diff(xs)
    m = np.concatenate([[d[0]], np.where(d[:-1] * d[1:] > 0, 2 * d[:-1] * d[1:] / (d[:-1] + d[1:] + 1e-9), 0), [d[-1]]])
    i = np.clip(np.searchsorted(xs, x, side="right") - 1, 0, len(xs) - 2)
    t = (x - xs[i]) / h[i]
    return ((2*t**3 - 3*t**2 + 1) * ys[i] + (t**3 - 2*t**2 + t) * h[i] * m[i]
            + (3*t**2 - 2*t**3) * ys[i+1] + (t**3 - t**2) * h[i] * m[i+1])


def to_lin(c): return np.where(c <= .04045, c / 12.92, ((np.maximum(c, 0) + .055) / 1.055) ** 2.4)
def to_srgb(c):
    c = np.maximum(c, 0)
    return np.where(c <= .0031308, c * 12.92, 1.055 * c ** (1 / 2.4) - .055)


M1 = np.array([[.4122214708, .5363325363, .0514459929], [.2119034982, .6806995451, .1073969566], [.0883024619, .2817188376, .6299787005]])
M2 = np.array([[.2104542553, .7936177850, -.0040720468], [1.9779984951, -2.4285922050, .4505937099], [.0259040371, .7827717662, -.8086757660]])
M1i, M2i = np.linalg.inv(M1), np.linalg.inv(M2)
def lab(c): return np.cbrt(to_lin(c) @ M1.T) @ M2.T
def unlab(L): return ((L @ M2i.T) ** 3) @ M1i.T


def band_weights(h):
    """Pesos suaves por matiz; somam 1 entre faixas vizinhas."""
    w = np.zeros(h.shape + (8,))
    for i in range(8):
        a, b = HUES[i], HUES[(i + 1) % 8]
        span = (b - a) % 360
        t = ((h - a) % 360) / span
        m = t < 1
        s = smooth(t, 0, 1)
        w[..., i] += np.where(m, 1 - s, 0)
        w[..., (i + 1) % 8] += np.where(m, s, 0)
    return w


def tone(y, basic):
    """Curva tonal de luminância equivalente aos sliders básicos."""
    ev, con, hi, sh, wh, bl = basic
    v = y ** (2 ** (-ev * .62))
    v = v + hi / 100 * .16 * np.sin(np.pi * smooth(v, .35, 1.0)) * v
    v = v + sh / 100 * .20 * np.sin(np.pi * smooth(v, 0, .75) ** .8) * (1 - v)
    v = v + wh / 100 * .10 * smooth(v, .5, 1) * (1 - v) * 2 + bl / 100 * .10 * (1 - smooth(v, 0, .5)) * v * 4
    s = v * v * (3 - 2 * v)
    return np.clip(v + con / 100 * .85 * (s - v), 0, 1)


def hue_vec(deg):  # matiz HSV (Lightroom) -> direção OKLab
    h = (deg % 360) / 60
    x = 1 - abs(h % 2 - 1)
    rgb = [(1, x, 0), (x, 1, 0), (0, 1, x), (0, x, 1), (x, 0, 1), (1, 0, x)][int(h)]
    ab = lab(np.array(rgb, float))[1:]
    return ab / np.hypot(*ab)


def apply_look(rgb, l):
    c = np.clip(np.asarray(rgb, float), 0, 1)
    y = to_srgb(to_lin(c) @ LUMA)
    y2 = tone(y, l["basic"])
    # aplica o ganho em luz linear, preservando a proporção entre canais
    lin = to_lin(c) * (to_lin(y2) / np.maximum(to_lin(y), 1e-5))[..., None]
    L = lab(to_srgb(lin))
    C, h = np.hypot(L[..., 1], L[..., 2]), np.degrees(np.arctan2(L[..., 2], L[..., 1])) % 360
    w = band_weights(h)
    mask = smooth(C, .01, .10)                  # cinzas não mudam
    if l["bw"]:
        mix = w @ np.array([l["bw"][b] for b in BANDS], float)
        L[..., 0] += mask * mix / 100 * .28
        C = np.zeros_like(C)
    else:
        a = np.array([l["hsl"].get(b, (0, 0, 0)) for b in BANDS], float)
        dh, ds, dl = (w @ a[:, k] for k in range(3))
        h = h + dh * .40 * mask
        L[..., 0] += dl / 100 * .22 * mask * np.minimum(L[..., 0] * 1.4, 1)
        C = C * (1 + ds / 100 * .9)
        skin = np.exp(-(((h - 55) + 180) % 360 - 180) ** 2 / (2 * 22 ** 2))
        C = C * (1 + l["vib"] / 100 * .85 * (1 - smooth(C, .04, .26)) * (1 - .6 * skin)) * (1 + l["sat"] / 100)
    r = np.radians(h)
    L[..., 1], L[..., 2] = C * np.cos(r), C * np.sin(r)
    # gradação de cor
    v = np.clip(L[..., 0], 0, 1)
    zone = {"S": (1 - smooth(v, .15, .75)) * smooth(v, .04, .42), "H": smooth(v, .45, .95) * (1 - .75 * smooth(v, .93, 1)),
            "M": np.exp(-(v - .55) ** 2 / .06)}
    for z, (deg, s) in l["grade"].items():
        L[..., 1:] += (zone[z] * s / 100 * .34)[..., None] * hue_vec(deg)
    # traz cores fora do sRGB em direção a um cinza médio: sem mudar o matiz e sem saltos
    mid0 = np.zeros_like(L); mid0[..., 0] = np.minimum(L[..., 0], .55)
    lo, hi = np.zeros(L.shape[:-1]), np.ones(L.shape[:-1])
    L[..., 0] = np.clip(L[..., 0], 0, 1)
    def fits(k):
        z = unlab(mid0 + (L - mid0) * k[..., None])
        return ((z > -2e-3) & (z < 1.002)).all(-1)
    ok = fits(hi)
    for _ in range(12):
        mid = (lo + hi) / 2
        f = fits(mid)
        lo, hi = np.where(f, mid, lo), np.where(f, hi, mid)
    L = mid0 + (L - mid0) * np.where(ok, 1, lo)[..., None]
    out = np.clip(to_srgb(unlab(L)), 0, 1)
    xs, cs = channel_points(l)
    return np.clip(np.stack([monotone(xs, cs[k], out[..., k] * 255) / 255 for k in range(3)], -1), 0, 1)


def lut(l, n):
    g = np.linspace(0, 1, n)
    b, gr, r = np.meshgrid(g, g, g, indexing="ij")   # vermelho varia mais rápido
    return apply_look(np.stack([r, gr, b], -1).reshape(-1, 3), l)


def cube(l, n=33):
    head = f'TITLE "Verao 50 - {slug(l)}"\n# Entrada e saida: Rec.709 / sRGB\nLUT_3D_SIZE {n}\nDOMAIN_MIN 0.0 0.0 0.0\nDOMAIN_MAX 1.0 1.0 1.0\n'
    return head + "\n".join("%.5f %.5f %.5f" % tuple(v) for v in lut(l, n)) + "\n"


def esc(s): return s.replace("&", "&amp;").replace("<", "&lt;").replace('"', "&quot;")
def sg(v): return "0" if v == 0 else f"{v:+d}"


def xmp(l):
    ev, con, hi, sh, wh, bl = l["basic"]
    tex, cla, deh, vig, gr = l["foto"]
    a = dict(PresetType="Normal", Cluster="", UUID=uuid.uuid5(NS, slug(l)).hex.upper(), SupportsAmount2="True", SupportsAmount="True",
             SupportsColor="True", SupportsMonochrome="True", SupportsHighDynamicRange="True", SupportsNormalDynamicRange="True",
             SupportsSceneReferred="True", SupportsOutputReferred="True", RequiresRGBTables="False", CameraModelRestriction="", Copyright="",
             ContactInfo="", Version="15.0", ProcessVersion="11.0", Exposure2012=f"{ev:+.2f}", Contrast2012=sg(con), Highlights2012=sg(hi),
             Shadows2012=sg(sh), Whites2012=sg(wh), Blacks2012=sg(bl), Texture=sg(tex), Clarity2012=sg(cla), Dehaze=sg(deh),
             Vibrance=sg(l["vib"]), Saturation=sg(l["sat"]))
    if l["bw"]:
        a["ConvertToGrayscale"] = "True"
        a.update({f"GrayMixer{b}": sg(l["bw"][b]) for b in BANDS})
    else:
        a["ConvertToGrayscale"] = "False"
        for k, nm in enumerate(("Hue", "Saturation", "Luminance")):
            a.update({f"{nm}Adjustment{b}": sg(l["hsl"].get(b, (0, 0, 0))[k]) for b in BANDS})
    g = {z: l["grade"].get(z, (0, 0)) for z in "SMH"}
    a.update(SplitToningShadowHue=g["S"][0], SplitToningShadowSaturation=g["S"][1], SplitToningHighlightHue=g["H"][0],
             SplitToningHighlightSaturation=g["H"][1], SplitToningBalance=0, ColorGradeMidtoneHue=g["M"][0], ColorGradeMidtoneSat=g["M"][1],
             ColorGradeShadowLum=0, ColorGradeMidtoneLum=0, ColorGradeHighlightLum=0, ColorGradeBlending=50, ColorGradeGlobalHue=0,
             ColorGradeGlobalSat=0, ColorGradeGlobalLum=0, PostCropVignetteAmount=sg(vig), PostCropVignetteMidpoint=50,
             PostCropVignetteFeather=70, PostCropVignetteRoundness=0, PostCropVignetteStyle=1, PostCropVignetteHighlightContrast=0,
             GrainAmount=gr, GrainSize=25, GrainFrequency=50, ToneCurveName2012="Custom", HasSettings="True")
    a.update(l.get("extra", {}))
    attrs = "\n".join(f'   crs:{k}="{esc(str(v))}"' for k, v in a.items())
    alt = lambda t, v: f'   <crs:{t}>\n    <rdf:Alt>\n     <rdf:li xml:lang="x-default">{esc(v)}</rdf:li>\n    </rdf:Alt>\n   </crs:{t}>\n'
    seq = lambda t, pts: f"   <crs:{t}>\n    <rdf:Seq>\n" + "".join(f"     <rdf:li>{int(x)}, {int(y)}</rdf:li>\n" for x, y in pts) + f"    </rdf:Seq>\n   </crs:{t}>\n"
    xs, cs = channel_points(l)
    body = alt("Name", f'{l["n"]:02d} {l["name"]}') + alt("ShortName", "") + alt("SortName", "") + alt("Group", f'{l.get("pacote", "Verão 50")} · {l["cat"]}') + alt("Description", l["desc"])
    body += seq("ToneCurvePV2012", [(0, 0), (255, 255)])
    for nm, c in zip(("Red", "Green", "Blue"), cs):
        body += seq(f"ToneCurvePV2012{nm}", zip(xs, c))
    return ('<x:xmpmeta xmlns:x="adobe:ns:meta/" x:xmptk="Adobe XMP Core 7.0">\n <rdf:RDF xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#">\n'
            '  <rdf:Description rdf:about=""\n   xmlns:crs="http://ns.adobe.com/camera-raw-settings/1.0/"\n' + attrs + ">\n" + body + "  </rdf:Description>\n </rdf:RDF>\n</x:xmpmeta>\n")


if __name__ == "__main__":
    out = sys.argv[1]
    for l in LOOKS:
        for kind, ext, f in (("Foto - Lightroom (xmp)", "xmp", xmp), ("Video - LUT (cube)", "cube", cube)):
            d = os.path.join(out, kind, l["cat"])
            os.makedirs(d, exist_ok=True)
            with open(os.path.join(d, f"{slug(l)}.{ext}"), "w", encoding="utf-8", newline="\n") as fh:
                fh.write(f(l))
    print(len(LOOKS), "presets em", out)
