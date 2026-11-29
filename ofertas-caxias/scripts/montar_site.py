"""Junta data/ofertas.json + fotos no template e gera site/index.html (arquivo único, abre offline)."""
import base64
import json
from datetime import date
from pathlib import Path

BASE = Path(__file__).resolve().parent.parent
ofertas = json.loads((BASE / "data" / "ofertas.json").read_text())
brutos = json.loads((BASE / "data" / "anuncios_brutos.json").read_text())

import fipe  # noqa: E402  (mesmo critério de km usado na seleção)

campos = ["id", "fonte", "marca", "versao", "ano_modelo", "km", "km_ano", "cambio", "preco", "fipe", "fipe_modelo",
          "fipe_codigo", "economia", "economia_pct", "confianca", "loja", "outras_lojas", "endereco", "bairro", "url"]
saida = []
for o in ofertas:
    item = {k: o.get(k) for k in campos}
    foto = BASE / "data" / "fotos" / f"{o['id']}.jpg"
    item["img"] = "data:image/jpeg;base64," + base64.b64encode(foto.read_bytes()).decode() if foto.exists() else None
    saida.append(item)

dados = {
    "ofertas": saida,
    "fipe_mes": ofertas[0]["fipe_mes"] if ofertas else "",
    "coletado_em": date.today().strftime("%d/%m/%Y"),
    "total_anuncios": len(brutos),
    "total_lojas": len({a["loja"] for a in brutos}),
    "total_km_bom": sum(1 for a in brutos if fipe.km_bom(a)),
}
html = (BASE / "site" / "template.html").read_text()
html = html.replace("/*DADOS*/", json.dumps(dados, ensure_ascii=False).replace("</", "<\\/"))
(BASE / "site" / "index.html").write_text(html)
print(f"site/index.html: {len(saida)} ofertas, {len(html) / 1e6:.1f} MB")
