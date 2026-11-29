"""Cruza anúncios com a Tabela FIPE (API pública parallelum.com.br) e gera data/ofertas.json.

Regras:
  - "boa quilometragem": km válido (descarta 0/999/123456 etc.), até 15.000 km/ano e até 130.000 km, ano >= 2010
  - oferta: preço anunciado pelo menos 1% abaixo do valor FIPE do mês (e no máximo 40%)
  - o modelo FIPE é escolhido por semelhança de nome; correspondências fracas são descartadas
"""
import json
import re
import subprocess
import sys
import time
import unicodedata
from datetime import date
from pathlib import Path

BASE = Path(__file__).resolve().parent.parent
CACHE_F = BASE / "data" / "fipe_cache.json"
API = "https://parallelum.com.br/fipe/api/v1/carros"
ANO_ATUAL = date.today().year
FAKE_KM = {0, 1, 9, 99, 999, 9999, 99999, 111111, 123456, 100000, 1000, 10000, 1111, 12345}

ALIAS_MARCA = {"gm": "chevrolet", "vw": "volkswagen", "mercedes": "mercedes benz", "mercedes-benz": "mercedes benz", "caoa chery": "chery",
               "gwm": "gwm", "land rover": "land rover", "citroen": "citroen", "ram": "ram"}

TRIMS = {"longitude", "limited", "sport", "trailhawk", "overland", "custom", "lt", "ltz", "ls", "premier", "joy",
          "activ", "lx", "ex", "exl", "touring", "dx", "sl", "sv", "se", "sel", "titanium", "freestyle",
          "like", "way", "trekking", "drive", "attractive", "essence", "sporting", "volcano", "ranch", "endurance",
          "freedom", "highline", "comfortline", "trendline", "high", "comfort", "sense", "vision", "evolution",
          "platinum", "zen", "intense", "iconic", "life", "expression", "dynamique", "authentique", "allure", "griffe",
          "active", "gt", "xei", "gli", "xls", "xl", "live", "xrs", "xrx", "xre", "srv", "srx", "style", "advance",
          "exclusive", "premium", "elite", "rs", "advantage", "effect", "lt", "ltz"}

cache = json.loads(CACHE_F.read_text()) if CACHE_F.exists() else {}


def api(path):
    if path in cache:
        return cache[path]
    for tentativa in range(4):
        r = subprocess.run(["curl", "-sS", "-m", "30", "-w", "\n%{http_code}", API + path], capture_output=True)
        corpo, _, code = r.stdout.decode().rpartition("\n")
        if code == "200":
            cache[path] = json.loads(corpo)
            CACHE_F.write_text(json.dumps(cache, ensure_ascii=False))
            time.sleep(0.3)
            return cache[path]
        if code == "429":
            print("  limite da API FIPE (429); aguardando...", file=sys.stderr)
            time.sleep(30 * (tentativa + 1))
            continue
        print(f"  FIPE {path} -> {code} {corpo[:80]}", file=sys.stderr)
        return None
    return None


def norm(s):
    s = unicodedata.normalize("NFKD", s or "").encode("ascii", "ignore").decode().lower()
    s = s.replace("-", " ").replace("/", " ")
    return re.sub(r"[^a-z0-9. ]+", " ", s)


def tokens(s):
    t = set(norm(s).split())
    return {x for x in t if x not in {"flex", "gasolina", "8v", "16v", "12v", "4p", "5p", "2p", "mec", "mec.", "aut",
                                       "aut.", "auto", "automatico", "manual", "tb", "turbo", "total", "mi"}}


def km_bom(a):
    km, ano = a.get("km") or 0, a.get("ano_modelo") or 0
    if km in FAKE_KM or km < 3000 or ano < 2010:
        return False
    return km / max(1, ANO_ATUAL - ano) <= 15000 and km <= 130000


def marca_fipe(marca, marcas):
    m = ALIAS_MARCA.get(norm(marca).strip(), norm(marca).strip())
    for b in marcas:
        if norm(b["nome"]).strip() == m:
            return b
    for b in marcas:
        partes = [x.strip() for x in norm(b["nome"]).split("  ")] + [norm(b["nome"]).strip()]
        if m in partes or any(x.strip() == m for x in norm(b["nome"]).replace(" ", "|", 0).split()):
            return b
    for b in marcas:
        if norm(b["nome"]).startswith(m):
            return b
    return None


def cambio_automatico(a):
    """True = automático, False = manual, None = desconhecido."""
    c = norm(a.get("cambio") or "")
    if "autom" in c:
        return True
    if "manual" in c or "mecanic" in c:
        return False
    v = norm(a["versao"])
    if re.search(r"\b(aut|auto|cvt|dsg|automatico|at)\b", v):
        return True
    if re.search(r"\b(mec|manual)\b", v):
        return False
    return None


def melhor_modelo(a, modelos):
    versao = a["versao"]
    marca = norm(a["marca"])
    alvo = tokens(versao) - set(marca.split())
    modelo_base = norm(a.get("modelo") or "").split()
    cambio = cambio_automatico(a)
    notas = []
    for m in modelos:
        tm = tokens(m["nome"])
        if not tm:
            continue
        # o nome base do modelo (ex.: "onix", "compass") precisa aparecer no nome FIPE
        nome_m = norm(m["nome"]).split()
        if modelo_base and modelo_base[0] not in nome_m:
            continue
        # e o modelo escrito na versão também (a fonte às vezes classifica errado, ex.: Voyage como SpaceFox)
        modelo_versao = [x for x in norm(versao).split() if x not in marca.split()][:1]
        if modelo_versao and modelo_versao[0] not in nome_m and not any(modelo_versao[0] in x for x in nome_m):
            continue
        # versão de acabamento diferente (Longitude x Limited) = valor diferente
        trims_a, trims_m = alvo & TRIMS, tm & TRIMS
        if trims_a and trims_m and not (trims_a & trims_m):
            continue
        # diesel x flex/gasolina
        if bool(re.search(r"\bdies", norm(m["nome"]))) != bool(alvo & {"diesel", "tdi", "td380", "tdv6", "crdi", "tdci"}):
            continue
        inter = alvo & tm
        nota = len(inter) / len(tm | alvo) + 0.15 * len(inter)
        # motorização (1.0, 1.3, 2.0) igual vale muito
        mot_a = {x for x in alvo if re.fullmatch(r"\d\.\d", x)}
        mot_m = {x for x in tm if re.fullmatch(r"\d\.\d", x)}
        if mot_a and mot_m and not (mot_a & mot_m):
            nota -= 1.0
        # câmbio: automático x manual muda bastante o valor FIPE
        aut_m = bool(re.search(r"\b(aut|cvt|dsg|at|automatico)\b", norm(m["nome"])))
        if cambio is not None and aut_m != cambio:
            continue
        notas.append((nota, m))
    notas.sort(key=lambda x: -x[0])
    return notas


def confianca(a, nome_fipe, nota):
    """alta = versão de acabamento do anúncio bate com a da FIPE; média = a FIPE teve de ser deduzida."""
    ta, tm = tokens(a["versao"]) & TRIMS, tokens(nome_fipe) & TRIMS
    if nota >= 0.85 and ta and tm <= ta:
        return "alta"
    return "média"


def main():
    anuncios = json.loads((BASE / "data" / "anuncios_brutos.json").read_text())
    cand = [a for a in anuncios if km_bom(a)]
    print(f"{len(cand)} candidatos com boa km", file=sys.stderr)
    marcas = api("/marcas")
    ofertas, sem_match = [], 0
    for i, a in enumerate(cand, 1):
        b = marca_fipe(a["marca"], marcas)
        if not b:
            sem_match += 1
            continue
        modelos = (api(f"/marcas/{b['codigo']}/modelos") or {}).get("modelos", [])
        ranking = [(n, m) for n, m in melhor_modelo(a, modelos)[:4] if n >= 0.55]
        escolha = None
        for nota, m in ranking:
            anos = api(f"/marcas/{b['codigo']}/modelos/{m['codigo']}/anos") or []
            diesel = "diesel" in norm(a["versao"]) or "tdi" in norm(a["versao"])
            do_ano = [y for y in anos if y["nome"].split()[0] == str(a["ano_modelo"])]
            ano = next((y for y in do_ano if ("Diesel" in y["nome"]) == diesel), None) or (do_ano[0] if do_ano else None)
            if ano:
                escolha = (nota, m, ano)
                break
        if not escolha:
            sem_match += 1
            print(f"  sem match: {a['marca']} | {a['versao']} {a['ano_modelo']} -> "
                  f"{[m['nome'] for _, m in ranking[:2]]}", file=sys.stderr)
            continue
        nota, m, ano = escolha
        p = api(f"/marcas/{b['codigo']}/modelos/{m['codigo']}/anos/{ano['codigo']}")
        if not p:
            continue
        fipe = float(re.sub(r"[^\d,]", "", p["Valor"]).replace(",", "."))
        dif = fipe - a["preco"]
        print(f"[{i}/{len(cand)}] {a['versao']} {a['ano_modelo']} R${a['preco']:.0f} | FIPE {p['Modelo']} R${fipe:.0f}"
              f" ({nota:.2f}) dif {dif:+.0f}", file=sys.stderr)
        # descarta diferenças absurdas (> 40%): quase sempre erro de correspondência ou anúncio com preço de entrada
        if dif / fipe < 0.01 or dif / fipe > 0.40:
            continue
        ofertas.append({**a,
                        "fipe": fipe,
                        "fipe_modelo": p["Modelo"],
                        "fipe_codigo": p["CodigoFipe"],
                        "fipe_mes": p["MesReferencia"].strip(),
                        "economia": round(dif),
                        "economia_pct": round(100 * dif / fipe, 1),
                        "km_ano": round(a["km"] / max(1, ANO_ATUAL - a["ano_modelo"])),
                        "confianca": confianca(a, m["nome"], nota)})
    # o mesmo carro aparece nas duas fontes ou em duas lojas do mesmo grupo: mantém um só
    unicos = {}
    for o in ofertas:
        chave = (o["ano_modelo"], o["km"], round(o["preco"]), o["fipe_codigo"])
        if chave in unicos:
            u = unicos[chave]
            if o["loja"] not in [u["loja"], *u.get("outras_lojas", [])]:
                u.setdefault("outras_lojas", []).append(o["loja"])
            if o["fonte"] == "Napista" and not u.get("endereco"):
                for k in ("endereco", "bairro"):
                    u[k] = o[k]
            continue
        unicos[chave] = o
    ofertas = sorted(unicos.values(), key=lambda o: -o["economia_pct"])
    (BASE / "data" / "ofertas.json").write_text(json.dumps(ofertas, ensure_ascii=False, indent=1))
    print(f"{len(ofertas)} ofertas abaixo da FIPE; {sem_match} sem correspondência FIPE segura", file=sys.stderr)


if __name__ == "__main__":
    main()
