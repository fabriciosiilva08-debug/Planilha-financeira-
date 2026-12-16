# Cardápio em feed (demo)

Demonstração de um cardápio digital que o cliente rola como um feed de vídeos curtos, com um painel para o restaurante.

- **Cliente** (`#cliente`): um prato por tela, categorias no topo, botão "Quero" que monta a lista, detalhes do prato.
- **Restaurante** (`#painel`): tempo de atenção por prato, taxa de "quero", pratos que "quase pediram", visitas por hora e sugestões.

Abra `index.html` no navegador. Os dados do painel são 30 dias simulados de um café fictício somados à sua própria visita (salva só no `localStorage` do navegador).

Fotos: Unsplash (licença Unsplash).

## Abas
- **Cliente**: o feed.
- **Painel**: os dados do restaurante.
- **Editar**: o dono muda nome do restaurante, pratos, fotos (cortadas automaticamente em 720×1280), preços, categorias, etiquetas, ingredientes, ordem do feed e marca "esgotado".

## Dois modos
- **Demonstração** (padrão, `config.js` vazio): cardápio e dados ficam no navegador. O painel mostra 30 dias simulados + a sua visita.
- **Servidor** (Supabase): dados reais de todos os clientes, login do dono, fotos no Storage.

### Ligar o modo servidor
1. Crie um projeto grátis em supabase.com.
2. Em *SQL Editor*, rode `supabase/schema.sql`.
3. Em *Authentication > Users*, crie o usuário do dono (e-mail e senha).
4. Cadastre o restaurante (o SQL está no fim do `schema.sql`).
5. Em `config.js`, preencha `supabaseUrl`, `supabaseKey` (chave *anon public*) e `restaurante` (o slug).
6. Hospede a pasta num site estático (Netlify, Vercel, GitHub Pages). Cada restaurante usa o link `seusite.com/?r=slug`.

A página publicada no claude.ai roda só no modo demonstração (ela não pode acessar outros servidores).

## Próximos passos
1. Página de vendas.
2. Cadastro de restaurante pelo próprio site (hoje é pelo SQL).
3. QR codes por mesa gerados automaticamente.
4. Cobrança por assinatura.
