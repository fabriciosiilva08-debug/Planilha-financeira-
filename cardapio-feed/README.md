# Cardápio em feed (demo)

Demonstração de um cardápio digital que o cliente rola como um feed de vídeos curtos, com um painel para o restaurante.

- **Cliente** (`#cliente`): um prato por tela, categorias no topo, botão "Quero" que monta a lista, detalhes do prato.
- **Restaurante** (`#painel`): tempo de atenção por prato, taxa de "quero", pratos que "quase pediram", visitas por hora e sugestões.

Abra `index.html` no navegador. Os dados do painel são 30 dias simulados de um café fictício somados à sua própria visita (salva só no `localStorage` do navegador).

Fotos: Unsplash (licença Unsplash).

## Próximos passos para virar produto
1. Backend (ex.: Supabase) para gravar os eventos de todos os clientes e ter um login por restaurante.
2. Painel de edição do cardápio (pratos, fotos/vídeos, preços, esgotado).
3. Cartões NFC + QR code por mesa apontando para `/{restaurante}?mesa=N`.
4. Cobrança por assinatura.
