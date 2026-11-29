"""Baixa a foto principal de cada oferta, reduz para 640px e grava em data/fotos/<id>.jpg."""
import io
import json
import subprocess
import sys
from pathlib import Path

from PIL import Image

BASE = Path(__file__).resolve().parent.parent
DEST = BASE / "data" / "fotos"
DEST.mkdir(parents=True, exist_ok=True)

ofertas = json.loads((BASE / "data" / "ofertas.json").read_text())
for o in ofertas:
    alvo = DEST / f"{o['id']}.jpg"
    if alvo.exists() or not o.get("foto"):
        continue
    r = subprocess.run(["curl", "-sSL", "--fail", "-m", "40", o["foto"]], capture_output=True)
    if r.returncode != 0:
        print(f"falhou: {o['versao']} {o['foto']}", file=sys.stderr)
        continue
    try:
        img = Image.open(io.BytesIO(r.stdout)).convert("RGB")
    except Exception as e:  # noqa: BLE001
        print(f"imagem inválida: {o['versao']}: {e}", file=sys.stderr)
        continue
    img.thumbnail((640, 640))
    img.save(alvo, "JPEG", quality=72, optimize=True)
print(f"{len(list(DEST.glob('*.jpg')))} fotos em {DEST}", file=sys.stderr)
