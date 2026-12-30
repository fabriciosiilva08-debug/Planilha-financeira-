"""20 LUTs só para vídeo + conversão Apple Log -> Rec.709. Mesma notação de looks.py.

python3 luts_video.py FOTO1 FOTO2 SAIDA : confere, gera os .cube, o zip e a amostra.
"""
import os, sys, zipfile
from concurrent.futures import ProcessPoolExecutor
from PIL import Image, ImageDraw, ImageFont
from gerar import *
from looks import R, O, Y, G, A, B, P, M
V = []


def v(name, desc, basic, warm=0, tint=0, fade=0, cap=0, vib=0, sat=0, hsl=None, grade=None, bw=None):
    V.append(dict(n=len(V) + 1, cat=K, name=name, desc=desc, basic=basic, warm=warm, tint=tint, fade=fade, cap=cap, vib=vib,
                  sat=sat, hsl=hsl or {}, grade=grade or {}, bw=bw, foto=(0,) * 5))


K = "Cinema"
v("Blockbuster", "Pele quente e fundo turquesa", (0, 24, -30, 10, 5, -14), 5, 0, 3, 2, 4, 0, {B: (-40, 5, -10), A: (-5, 5, -8), G: (45, -35, -8), Y: (-30, -5, 0)}, {"S": (195, 26), "H": (34, 22)})
v("Drama Frio", "Contido, azulado e sério", (-.08, 18, -35, 5, -5, -8), -6, 0, 7, 5, 0, -20, {O: (4, 8, 0), R: (12, 0, 0), G: (20, -30, -8), Y: (-10, -30, 0)}, {"S": (212, 5)})
v("Verde Matrix", "Esverdeado de ficção; muda a pele de propósito", (-.06, 24, -25, 0, 0, -12), -4, -12, 5, 4, 0, -25, {R: (0, -15, 0), B: (-50, -35, -8)}, {"S": (150, 16), "H": (95, 12)})
v("Faroeste", "Amarelo seco, céu desbotado", (.04, 20, -32, 8, 4, -8), 24, 3, 7, 6, 0, -14, {B: (-30, -50, 4), A: (-20, -45, 0), G: (-55, -30, 0), Y: (-18, 8, 0)}, {"S": (30, 16), "H": (46, 16)})
v("Romance", "Macio, rosado e acolhedor", (.12, -10, -30, 22, -4, 6), 9, 8, 13, 6, 2, -8, {G: (-15, -30, 6), Y: (-25, -15, 6), B: (0, -25, 4)}, {"S": (345, 14), "H": (36, 14)})

K = "Viagem e drone"
v("Drone Costa", "Mar em camadas e areia clara", (.04, 20, -45, 16, 12, -10), -2, 0, 0, 0, 18, 0, {A: (12, 22, -8), B: (-12, 18, -16), Y: (-12, -28, 10), G: (18, -8, -6)})
v("Drone Mata", "Copa das árvores densa, com volume", (0, 24, -38, 18, 6, -14), 3, -4, 0, 0, 6, 0, {G: (16, -4, -18), Y: (24, -18, -6), A: (-10, -10, 0)}, {"S": (175, 14), "H": (52, 10)})
v("Ilha Grega", "Branco puro e azul cobalto", (.20, 14, -42, 22, 18, -4), -5, 1, 0, 0, 8, 0, {B: (14, 30, -12), A: (45, 14, -8), Y: (-5, -45, 14), G: (0, -30, 0)})
v("Estrada", "Quente e desbotado, clima de road trip", (.05, 8, -30, 14, -4, 4), 14, 2, 15, 8, 0, -10, {B: (-32, -12, 0), G: (-35, -22, 0)}, {"S": (200, 16), "H": (42, 22)})
v("Bali", "Verde oliva e pele bronzeada", (.05, 6, -34, 20, -2, 0), 10, 0, 8, 4, 2, -8, {G: (-35, -40, -8), Y: (-22, -25, 0), B: (-35, -25, 0), A: (-10, -20, 0)}, {"H": (38, 12)})

K = "Reels e dia a dia"
v("Limpo", "Corrige e dá vida sem parecer filtro", (.12, 10, -26, 18, 10, -4), 1, 0, 0, 0, 12)
v("Vlog", "Claro, quente e simpático", (.24, 6, -30, 24, 10, 0), 8, 2, 4, 0, 14, 0, {Y: (-10, -10, 8), G: (6, -10, 4)})
v("Comida", "Vermelhos e amarelos apetitosos", (.18, 16, -26, 16, 12, -6), 9, 2, 0, 0, 10, 0, {R: (6, 24, 0), Y: (-14, 18, 6), G: (-10, 10, 0), B: (0, -40, 0)})
v("Clean Girl", "Bege, suave e minimalista", (.28, -6, -34, 28, 8, 6), 5, 1, 7, 2, -6, -18, {G: (0, -35, 8), B: (-5, -35, 8), Y: (-15, -30, 10)}, {"H": (38, 9)})
v("Esporte", "Contraste e energia, para ação", (.02, 38, -30, 12, 16, -22), -2, 0, 0, 0, 22, -4, {B: (-4, 14, -12), R: (0, 16, 0), Y: (-8, 6, 0)}, {"S": (212, 9)})

K = "Noite e festa"
v("Neon Noturno", "Magenta e ciano para cidade à noite", (.05, 24, -26, 16, 8, -12), -5, 5, 3, 0, 22, 0, {O: (8, 6, 0), R: (12, 0, 0), B: (16, 20, 0), P: (12, 24, 4), M: (0, 24, 4), Y: (-30, 0, 0), G: (45, 0, 0)}, {"S": (240, 12), "H": (320, 17)})
v("Balada", "Roxo profundo e luz quente", (.05, 28, -30, 12, 8, -14), 3, 6, 4, 0, 16, 0, {B: (24, 18, -4), P: (6, 20, 0)}, {"S": (278, 13), "H": (40, 18)})
v("Fogueira", "Âmbar intenso, sombras fechadas", (.02, 28, -34, 2, 4, -18), 22, 4, 0, 0, 8, 0, {Y: (-28, 12, 0), B: (0, -40, -10), G: (-40, -30, -8)}, {"S": (22, 14), "H": (36, 18)})
v("Luar", "Azul noturno com pele natural", (-.18, 14, -34, 14, -8, -6), -9, -1, 4, 6, 0, -16, {B: (6, 10, -10), O: (6, 16, 6), R: (18, 5, 0)}, {"S": (222, 5)})
v("P&B Cinema", "Preto e branco denso, com brilho na pele", (.02, 34, -30, 12, 12, -18), fade=3, bw={R: 14, O: 24, Y: 16, G: -4, A: -20, B: -32, P: -8, M: 4})

BT2020 = np.array([[1.6605, -.5876, -.0728], [-.1246, 1.1329, -.0083], [-.0182, -.1006, 1.1187]])


def apple_log(c):
    """Apple Log (BT.2020) -> Rec.709, com ombro suave nas altas luzes."""
    r0, c0, be, ga, de = -.05641088, 47.28711236, .00964052, .08550479, .69336945
    pt = c0 * (.01 - r0) ** 2
    lin = np.where(c >= pt, 2 ** ((c - de) / ga) - be, np.sqrt(np.maximum(c, 0) / c0) + r0)
    y = np.maximum(lin @ np.array([.2627, .678, .0593]), 1e-6)
    f = lambda t: (1.92 * t) ** 1.4 / (1 + (1.92 * t) ** 1.4)      # contraste e ombro de filme; cinza 18% fica em 18%
    k = f(y) / y
    x = np.maximum(lin, 0) * k[..., None] @ BT2020.T
    g = f(y)[..., None]; d = x - g                         # fora da gama: volta em direção ao cinza
    with np.errstate(divide="ignore", invalid="ignore"):
        s = np.where(d > 0, (1 - g) / d, np.where(d < 0, -g / d, 9))
    return np.clip(to_srgb(np.clip(g + d * np.minimum(s.min(-1), 1)[..., None], 0, 1)), 0, 1)


def faz(l): return slug(l) + ".cube", cube(l).replace("Verao 50 - ", "Video 20 - ")


def confere(l):
    g = np.linspace(0, 1, 256)[:, None].repeat(3, 1); m = []
    if np.diff(apply_look(g, l) @ LUMA).min() < -1e-4: m.append("degradê inverte")
    s = lab(apply_look(np.array([[241,194,167],[224,172,140],[198,134,98],[141,85,54],[92,56,40]]) / 255, l))
    h = np.degrees(np.arctan2(s[:, 2], s[:, 1])) % 360
    if not l["bw"] and "de propósito" not in l["desc"] and (h.min() < 15 or h.max() > 88): m.append(f"pele {h.round()}")
    t = lab(lut(l, 33)).reshape(33, 33, 33, 3)
    j = max(np.linalg.norm(np.diff(t, axis=k), axis=-1).max() for k in range(3))
    if j > .155: m.append(f"salto {j:.3f}")
    return l["name"], m


if __name__ == "__main__":
    f1, f2, out = sys.argv[1:4]
    with ProcessPoolExecutor() as ex:
        for n, m in ex.map(confere, V):
            if m: print(n, m)
        files = list(ex.map(faz, V))
    q = np.linspace(0, 1, 33); b, g, r = np.meshgrid(q, q, q, indexing="ij")
    al = apple_log(np.stack([r, g, b], -1).reshape(-1, 3))
    files.append(("00-Apple-Log-para-Rec709.cube", 'TITLE "Apple Log para Rec709"\nLUT_3D_SIZE 33\n' + "\n".join("%.5f %.5f %.5f" % tuple(x) for x in al) + "\n"))
    cz = lambda e: apple_log(np.full((1, 3), .08550479 * np.log2(e + .00964052) + .69336945))[0]
    print("Apple Log: cinza 18% ->", cz(.18).round(3), " branco 90% ->", cz(.9).round(3), " preto ->", cz(.0).round(3))
    with zipfile.ZipFile(os.path.join(out, "LUTs-Video-20.zip"), "w", zipfile.ZIP_DEFLATED) as z:
        for n, t in files: z.writestr("LUTs-Video-20/" + n, t)
    TW, TH = 400, 300
    def ab(f):
        im = Image.open(f).convert("RGB"); w, h = im.size; t = min(w / TW, h / TH)
        y = h - TH * t if h > w else (h - TH * t) / 2
        if h > w: y -= h * .11
        return im.crop((int((w - TW * t) / 2), int(y), int((w + TW * t) / 2), int(y + TH * t))).resize((TW, TH), Image.LANCZOS)
    I = [ab(f1), ab(f2)]; ft = lambda s: ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", s)
    G0 = 14; cw = TW * 2 + 2; ch = TH + 44; cells = [None] + V
    S = Image.new("RGB", (2 * cw + 3 * G0, G0 + 11 * ch), "white"); d = ImageDraw.Draw(S)
    for i, l in enumerate(cells):
        x, y = G0 + i % 2 * (cw + G0), G0 + i // 2 * ch
        for j, im in enumerate(I):
            S.paste(im if l is None else Image.fromarray((apply_look(np.asarray(im) / 255., l) * 255).round().astype("uint8")), (x + j * (TW + 2), y))
        d.text((x, y + TH + 6), "Original" if l is None else f'{l["n"]:02d} {l["name"]}', font=ft(22), fill="#08272c")
    S.save(os.path.join(out, "amostra-luts-video.jpg"), quality=88)
