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
- **Administração** (`#admin` no fim do endereço; fica fora do menu, é só sua): cadastra restaurante e login do dono, mostra pratos e visitas de cada um, pausa/reativa (o cardápio sai do ar sem perder nada), exclui, e gera os QR codes por mesa para imprimir (o mesmo link serve para gravar em cartões NFC). Cada mesa tem seu link (`?r=slug&mesa=3`) e a mesa fica registrada nos eventos.

## Dois modos
- **Demonstração** (padrão, `config.js` vazio): cardápio e dados ficam no navegador. O painel mostra 30 dias simulados + a sua visita.
- **Servidor** (Supabase): dados reais de todos os clientes, login do dono, fotos no Storage.

### Ligar o modo servidor
1. Crie um projeto grátis em supabase.com.
2. Em *SQL Editor*, rode `supabase/schema.sql` (pode rodar de novo depois de atualizar: ele só acrescenta o que falta).
3. Em *Authentication > Users*, crie o **seu** usuário e rode o `insert into admins` que está no fim do `schema.sql`.
4. Em *Authentication*, deixe o cadastro de novos usuários ligado (a tela de administração cria o login do dono). Se "Confirm email" estiver ligado, o dono confirma o e-mail antes do primeiro acesso.
5. Em `config.js`, preencha `supabaseUrl`, `supabaseKey` (chave *anon public*) e `siteUrl` (o endereço onde o site vai ficar). Deixe `restaurante` vazio.
6. Hospede a pasta num site estático (Netlify, Vercel, GitHub Pages).
7. Abra `seusite.com/#admin`, entre e cadastre os restaurantes. Cada um usa o link `seusite.com/?r=slug`.

A página publicada no claude.ai roda só no modo demonstração (ela não pode acessar outros servidores).

## Próximos passos
1. Página de vendas.
2. Cobrança por assinatura (hoje você pausa à mão quem atrasar).
3. Pedido pelo site.
