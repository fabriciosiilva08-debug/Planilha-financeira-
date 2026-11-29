# Abaixo da FIPE: Caxias do Sul

Site de anúncios com carros de garagens de Caxias do Sul/RS que estão **abaixo da Tabela FIPE** e têm **boa quilometragem**.
Abra `site/index.html` no navegador: é um arquivo único, com fotos embutidas, que funciona offline.

## Como funciona

1. `scripts/coletar.py`: baixa os anúncios da cidade no Napista (filtro "abaixo da FIPE", por marca) e todas as páginas do Chaves na Mão. Saída: `data/anuncios_brutos.json`.
2. `scripts/fipe.py`: separa os carros com km boa (km válido, até 15 mil km/ano, até 130 mil km, ano 2010 ou mais novo), procura o modelo correspondente na Tabela FIPE (API pública parallelum.com.br) por marca, motor, acabamento, câmbio, combustível e ano-modelo, e fica com os que estão de 1% a 40% abaixo da FIPE. Duplicados (mesmo carro em duas fontes ou duas lojas) viram um só. Saída: `data/ofertas.json`.
3. `scripts/fotos.py`: baixa e reduz a foto principal de cada oferta.
4. `scripts/montar_site.py`: junta tudo em `site/index.html`.

Para atualizar:

```bash
cd ofertas-caxias
python3 scripts/coletar.py
python3 scripts/fipe.py
python3 scripts/fotos.py
PYTHONPATH=scripts python3 scripts/montar_site.py
```

`data/fipe_cache.json` guarda as respostas da API FIPE; apague-o no mês seguinte para pegar a tabela nova.

## Limites

- Webmotors e iCarros bloqueiam acesso automatizado, então não entram.
- O casamento com a FIPE é automático. "Confiança média" indica que o anúncio não traz algum detalhe (portas, acabamento) e a FIPE usada é a da versão mais próxima.
- Preços mudam todo dia: confirme com a garagem antes de negociar.
