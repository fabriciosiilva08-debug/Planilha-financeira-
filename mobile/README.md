# 📱 Minha Carteira (app para celular)

App para Android e iPhone que mostra a sua [planilha de investimentos](../README.md) no celular:

- **Início:** valor atual da carteira, resultado, gráfico de evolução (arraste o dedo para ver cada dia) e distribuição por classe.
- **Carteira:** todos os ativos agrupados por classe, com preço médio, cotação e rentabilidade.
- **Lançar:** registra compras e vendas direto na aba `Lançamentos` da planilha.
- **Ajustes:** atualiza as cotações na hora e troca a planilha conectada.

O app não tem servidor próprio. Ele conversa direto com a sua planilha por um **App da Web do Apps Script**, protegido por uma chave que só você tem. Também tem um **modo demonstração**, com dados de exemplo, que serve para testar e para a revisão das lojas.

Feito com [Expo](https://expo.dev) (React Native, SDK 58) e Expo Router.

---

## 1. Ligar a planilha ao app (uma vez só)

1. No Apps Script da sua planilha, substitua o código pelo [`apps-script/Codigo.gs`](../apps-script/Codigo.gs) atualizado e salve.
2. **Implantar → Nova implantação →** engrenagem **→ App da Web**:
   - *Executar como:* **Eu**
   - *Quem pode acessar:* **Qualquer pessoa**
   - Clique em **Implantar**, autorize e copie a **URL que termina em `/exec`**.
3. Recarregue a planilha e clique em **📈 Investimentos → 📱 Configurar acesso do app no celular**. Copie a **chave** que aparece.
4. No app, cole a URL e a chave em **Conectar planilha**.

> **Por que "Qualquer pessoa"?** O app não faz login com a sua conta Google, então o Google precisa aceitar chamadas de fora. Quem não tiver a chave recebe só "Chave de acesso inválida" e não lê nem grava nada. Se a chave vazar, gere outra no mesmo menu.
>
> **Mudou o código do Apps Script depois?** Em **Implantar → Gerenciar implantações**, edite a implantação e escolha **Nova versão**. Assim a URL continua a mesma.

## 2. Rodar no seu computador e no seu celular

Precisa do [Node.js](https://nodejs.org) (versão 20 ou mais nova).

```bash
cd mobile
npm install
npx expo start
```

- **No celular:** instale o app **Expo Go** (Play Store ou App Store) e leia o QR code que aparece no terminal. O celular e o computador precisam estar na mesma rede Wi-Fi.
- **No navegador:** aperte `w` no terminal (abre em `localhost:8081`, ou `8082` se essa porta estiver ocupada).

Verificações antes de publicar:

```bash
npm run typecheck
npm run lint
```

## 3. Publicar nas lojas

### 3.1 Antes de tudo
1. **Contas:** [Google Play Console](https://play.google.com/console) (US$ 25, pagamento único) e [Apple Developer](https://developer.apple.com/programs/) (US$ 99 por ano).
2. **Identificador do app:** em `app.json`, troque `com.seunome.minhacarteira` (em `ios.bundleIdentifier` e `android.package`) por um seu, por exemplo `com.fabricio.minhacarteira`. **Depois de publicar, ele não pode mais mudar.**
3. **Ícone e tela de abertura:** substitua as imagens da pasta `assets/` (hoje são as genéricas do Expo). O ícone precisa ter 1024×1024 px.
4. **Nome:** "Minha Carteira" está em `app.json` → `name`. Confira se ninguém usa o mesmo nome na loja.

### 3.2 Gerar e enviar com o EAS (sem precisar de Mac)

```bash
npm install -g eas-cli
eas login                 # crie uma conta grátis em expo.dev
eas init                  # liga o projeto à sua conta

# Teste no seu Android antes (gera um .apk para instalar direto):
eas build --platform android --profile preview

# Versões de loja:
eas build --platform android --profile production   # gera o .aab
eas build --platform ios --profile production       # gera o .ipa e cuida dos certificados da Apple

# Envio:
eas submit --platform android
eas submit --platform ios
```

Na primeira vez, o envio para o Google precisa de uma chave de conta de serviço. O `eas submit` explica o passo a passo. Muita gente faz o primeiro envio do `.aab` à mão no Play Console.

### 3.3 Página do app na loja
- **Descrição e capturas de tela:** use o modo demonstração para tirar os prints sem expor seus números.
- **Política de privacidade (obrigatória):** pode ser uma página simples, até um Google Docs público. Pontos para ela dizer:
  - os dados ficam na planilha do usuário e no aparelho;
  - não há servidor próprio, não há coleta para terceiros e não há anúncios;
  - a URL e a chave são guardadas no armazenamento seguro do celular.
- **Formulário de dados (Google "Segurança dos dados" / Apple "Privacidade do app"):** o app não coleta dados para o desenvolvedor. As informações financeiras vão só para a planilha do próprio usuário.
- **Para a revisão:** informe aos revisores que o app tem o botão **"Ver com dados de exemplo"** na primeira tela, que dispensa conta.

### 3.4 Regras que costumam pegar
- **Google, conta pessoal nova:** antes de liberar para todo mundo, é obrigatório um **teste fechado com pelo menos 12 testadores por 14 dias seguidos**.
- **Apple:** reprova app que parece inacabado ou que exige login sem dar um jeito de testar. O modo demonstração resolve o segundo ponto.
- **Atualizações:** aumente `version` em `app.json` a cada versão nova na loja. O número do build sobe sozinho (`autoIncrement`). Correções que mudam só as telas podem ir pelo `eas update`, sem nova revisão.

## Estrutura

```
mobile/
├── app.json              nome, ícone, identificadores
├── eas.json              perfis de build e envio
└── src/
    ├── app/              telas (Expo Router: cada arquivo é uma tela)
    │   ├── _layout.tsx   decide entre "Conectar" e as abas
    │   ├── conectar.tsx
    │   └── (tabs)/       Início, Carteira, Lançar, Ajustes
    ├── components/       cartões, botões e gráficos
    └── lib/              conversa com a planilha, armazenamento, formatos e dados de exemplo
```
