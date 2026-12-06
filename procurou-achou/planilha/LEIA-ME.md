# Planilha do Procurou, achou!

A planilha recebe os **cadastros de profissionais** e os **pedidos de orçamento** do site. Ela também funciona como o seu **painel de administração**: o profissional só aparece no site quando você muda o Status dele para **Aprovado**.

## Instalação (uns 5 minutos, só na primeira vez)

1. Entre em [sheets.new](https://sheets.new) com a conta Google que vai administrar o site. Dê um nome à planilha, por exemplo *Procurou, achou! · Cadastros*.
2. Menu **Extensões → Apps Script**.
3. Apague o que estiver em `Código.gs` e cole todo o conteúdo de [`Codigo.gs`](Codigo.gs). Salve (💾).
4. Volte para a planilha e **recarregue a página**. Vai aparecer o menu **🔎 Procurou, achou!**. Clique em **Preparar planilha**.
   Na primeira vez o Google pede autorização: *Revisar permissões → sua conta → Avançado → Acessar projeto (não seguro) → Permitir*.
   (O aviso aparece porque o script é seu e o Google não o verificou. O código está todo aqui.)
5. No Apps Script, clique em **Implantar → Nova implantação**:
   - Tipo: **App da Web**
   - Executar como: **Eu**
   - Quem pode acessar: **Qualquer pessoa**
   - Clique em **Implantar** e **copie o URL do app da Web** (termina em `/exec`).
6. Cole esse URL em `site/config.js`, no campo `planilhaUrl`, e publique o site de novo. Se preferir, mande o URL para o Claude, que ele atualiza e publica.

Pronto. A partir daí, todo cadastro e pedido vira uma linha na planilha, e você recebe um e-mail avisando. Para desligar os e-mails, troque `AVISAR_POR_EMAIL = true` por `false` no script.

> Se você mudar o código do script depois, use **Implantar → Gerenciar implantações → ✏️ → Versão: Nova versão**. Assim o URL continua o mesmo.

## Rotina do dia a dia

**Aba Cadastros**
- Leia o cadastro. Se estiver tudo certo, mude **Status** para **Aprovado**. O perfil aparece no site em até 2 minutos.
- Conferiu o CPF/CNPJ? Marque **Verificado** para o perfil ganhar o selo.
- **Plano** (`gratis`, `pro` ou `destaque`) é o que vale no site. Se alguém parar de pagar, volte para `gratis`.
- **Categoria** guarda o código usado pelo site (ex.: `eletricista`, `banhotosa`). Não troque por outro texto, ou o perfil some.
- Quer tirar alguém do ar? Mude o Status para **Recusado**.
- O CPF/CNPJ **nunca** vai para o site. O WhatsApp só aparece no perfil dos planos Pro e Destaque.

**Aba Pedidos**
- Cada pedido de orçamento chega com o Status **Novo**. Repasse para os profissionais da categoria (pelo WhatsApp) e mude para **Repassado**.
- Se a coluna *Profissional escolhido* estiver preenchida, o cliente pediu orçamento direto naquele perfil.

## Cópia de segurança

Todo envio também fica guardado no painel do Netlify, em **Forms**. Se a planilha ainda não estiver configurada ou der algum problema, nada se perde.
