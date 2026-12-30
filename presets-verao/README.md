# Presets Verão 50

50 looks de verão, praia e natureza para foto (`xmp/`, Lightroom) e vídeo (LUT `.cube`).

- `looks.py`: as receitas; edite aqui para mudar um look.
- `python3 gerar.py saida`: gera os `.xmp` e os `.cube` (requer numpy). Os `.cube` somam cerca de 45 MB e por isso não ficam no repositório.
- `python3 testar.py`: confere degradês, tons de pele e suavidade.
- `python3 montar.py fotos saida`: monta o zip e a página de prévia (requer também Pillow).
- `LEIA-ME.txt`: como instalar em cada programa.

## Efeitos 50

50 efeitos só para foto, em `xmp-efeitos/`. Receitas em `efeitos.py`; `python3 montar_efeitos.py fotos saida` confere, gera o zip e as amostras.

## LUTs de vídeo 20

`python3 luts_video.py foto1 foto2 saida` gera 20 LUTs só para vídeo e a conversão de Apple Log para Rec.709 (zip e amostra).
