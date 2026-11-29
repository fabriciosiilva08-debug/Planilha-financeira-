"""Coleta anúncios de carros de revendas de Caxias do Sul/RS.

Fontes:
  - Napista (filtro "abaixo da FIPE", fatiado por marca para passar do limite de 48 por página)
  - Chaves na Mão (todas as páginas da cidade)

Saída: data/anuncios_brutos.json
"""
import json
import re
import sys
import time
import subprocess
from pathlib import Path

BASE = Path(__file__).resolve().parent.parent
OUT = BASE / "data" / "anuncios_brutos.json"
PAUSA = 1.0


def get(url):
    r = subprocess.run(["curl", "-sSL", "--fail", "-m", "40", "-H", "Accept-Language: pt-BR", url],
                       capture_output=True, check=True)
    return r.stdout.decode("utf-8", "replace")


def next_data(html):
    m = re.search(r'<script id="__NEXT_DATA__"[^>]*>(.*?)</script>', html, re.S)
    return json.loads(m.group(1)) if m else None


def slug(s):
    s = s.strip().lower()
    for a, b in zip("áàãâéêíóõôúç", "aaaaeeiooouc"):
        s = s.replace(a, b)
    return re.sub(r"[^a-z0-9]+", "-", s).strip("-")


def napista():
    url = "https://napista.com.br/busca/carro/rs/caxias-do-sul/abaixo-da-fipe"
    d = next_data(get(url))
    sr = d["props"]["pageProps"]["searchResult"]
    total = sr["offersTotal"]
    marcas = []
    for f in sr["facets"]:
        if f["name"] == "vehicleFullName":
            marcas = [(o["nlTerm"].strip(), int(o["count"])) for o in f["options"]]
    print(f"napista: {total} abaixo da FIPE; marcas: {marcas}", file=sys.stderr)
    ofertas = {o["id"]: o for o in sr["offers"]}
    for marca, _ in marcas:
        time.sleep(PAUSA)
        u = f"https://napista.com.br/busca/rs/caxias-do-sul/{slug(marca)}/abaixo-da-fipe"
        try:
            dd = next_data(get(u))
            for o in dd["props"]["pageProps"]["searchResult"]["offers"]:
                ofertas[o["id"]] = o
        except Exception as e:  # noqa: BLE001
            print(f"  falhou {u}: {e}", file=sys.stderr)
    print(f"napista: {len(ofertas)} coletadas", file=sys.stderr)
    out = []
    for o in ofertas.values():
        loc = o.get("location") or {}
        if (loc.get("city") or "").upper() != "CAXIAS DO SUL":
            continue
        fotos = sorted(o.get("photos") or [], key=lambda p: p.get("order", 0))
        out.append({
            "fonte": "Napista",
            "id": o["id"],
            "marca": o["makeName"],
            "modelo": o["modelName"],
            "versao": o["versionName"],
            "ano_fab": o["manufacturedYear"],
            "ano_modelo": o["modelYear"],
            "km": o["mileage"],
            "preco": o["price"],
            "loja": o["seller"],
            "bairro": loc.get("neighborhood"),
            "endereco": " ".join(x for x in [loc.get("street"), loc.get("number")] if x),
            "foto": fotos[0]["url"] if fotos else None,
            "url": f"https://napista.com.br/anuncios/{o['id']}",
            "selo_abaixo_fipe": True,
        })
    return out


def chaves_na_mao(max_paginas=80):
    out, vistos = [], set()
    for pg in range(1, max_paginas + 1):
        u = "https://www.chavesnamao.com.br/carros-usados/rs-caxias-do-sul/" + (f"?pg={pg}" if pg > 1 else "")
        try:
            h = get(u)
        except Exception as e:  # noqa: BLE001
            print(f"  cnm pg {pg} falhou: {e}", file=sys.stderr)
            break
        novos = 0
        for m in re.findall(r'<script type="application/ld\+json"[^>]*>(.*?)</script>', h, re.S):
            try:
                j = json.loads(m)
            except json.JSONDecodeError:
                continue
            if j.get("@type") != "ItemList":
                continue
            for el in j["itemListElement"]:
                it = el["item"]
                if it["url"] in vistos:
                    continue
                vistos.add(it["url"])
                novos += 1
                nome = it["name"]
                ano = int(it.get("vehicleModelDate") or 0)
                versao = re.sub(rf"\b{ano}\b", "", nome, count=1).strip()
                versao = re.sub(r"\s+", " ", versao)
                out.append({
                    "fonte": "Chaves na Mão",
                    "id": re.search(r"id-(\d+)", it["url"]).group(1),
                    "marca": it["brand"]["name"].title(),
                    "modelo": it.get("model"),
                    "versao": versao.title(),
                    "ano_fab": None,
                    "ano_modelo": ano,
                    "km": (it.get("mileageFromOdometer") or {}).get("value"),
                    "preco": float(it["offers"]["price"]),
                    "loja": ((it["offers"].get("seller") or {}).get("name") or "").title(),
                    "bairro": None,
                    "endereco": None,
                    "foto": it.get("image"),
                    "url": it["url"],
                    "selo_abaixo_fipe": False,
                    "cambio": it.get("vehicleTransmission"),
                })
        print(f"cnm pg {pg}: +{novos}", file=sys.stderr)
        if novos == 0:
            break
        time.sleep(PAUSA)
    return out


if __name__ == "__main__":
    todos = napista() + chaves_na_mao()
    OUT.parent.mkdir(parents=True, exist_ok=True)
    OUT.write_text(json.dumps(todos, ensure_ascii=False, indent=1))
    print(f"total: {len(todos)} -> {OUT}", file=sys.stderr)
