"""Monta o pacote final: python3 montar.py PASTA_DAS_FOTOS SAIDA   (requer numpy e Pillow)
A pasta de fotos recebe 1.jpg a 5.jpg, na ordem de PICS."""
import base64, io, json, os, shutil, subprocess, sys, zipfile
from PIL import Image
from gerar import *
PICS = ["Pôr do sol", "Praia", "Coqueiros", "Lagoa", "Mata"]
here = os.path.dirname(os.path.abspath(__file__))
src, out = map(os.path.abspath, sys.argv[1:3])
pack = os.path.join(out, "Presets-Verao-50")
shutil.rmtree(pack, ignore_errors=True)
subprocess.run([sys.executable, os.path.join(here, "gerar.py"), pack], check=True)
pics = []
for i, n in enumerate(PICS):
    b = io.BytesIO(); Image.open(f"{src}/{i+1}.jpg").convert("RGB").save(b, "JPEG", quality=84)
    pics.append(dict(n=n, s="data:image/jpeg;base64," + base64.b64encode(b.getvalue()).decode()))
raw = b"".join((lut(l, 17) * 255).round().astype("uint8").tobytes() for l in LOOKS)
data = dict(looks=[dict(n=esc(l["name"]), d=l["desc"], c=l["cat"]) for l in LOOKS], pics=pics, lut=base64.b64encode(raw).decode())
html = open(os.path.join(here, "pagina.html"), encoding="utf-8").read().replace("/*DATA*/", json.dumps(data, ensure_ascii=False).replace("<", "\\u003c"))
for p in (os.path.join(out, "index.html"), os.path.join(pack, "Ver os presets.html")):
    open(p, "w", encoding="utf-8").write(html)
shutil.copy(os.path.join(here, "LEIA-ME.txt"), pack)
with zipfile.ZipFile(os.path.join(pack, "Lightroom-celular.zip"), "w", zipfile.ZIP_DEFLATED) as z:
    for l in LOOKS: z.writestr(slug(l) + ".xmp", xmp(l))
shutil.make_archive(pack, "zip", out, "Presets-Verao-50")
print(round(os.path.getsize(pack + ".zip") / 1e6, 1), "MB")
