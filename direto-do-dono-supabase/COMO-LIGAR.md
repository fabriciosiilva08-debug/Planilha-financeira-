# Direto do Dono: como ligar o Supabase (uns 10 minutos)

## 1. Criar o projeto
1. Entre em https://supabase.com e clique em **Start your project** (pode entrar com Google ou GitHub).
2. **New project**: nome `direto-do-dono`, crie uma senha do banco (guarde, mas não mande para ninguém) e escolha a região **South America (São Paulo)**.
3. Espere uns 2 minutos até o projeto ficar pronto.

## 2. Criar as tabelas e regras
1. No menu da esquerda, abra **SQL Editor** e clique em **New query**.
2. Cole todo o conteúdo de `supabase/schema.sql` e clique em **Run**. Deve aparecer "Success".
3. Numa nova query, rode esta linha com o **seu** e-mail (é ele que vira equipe e vê o Painel):
   ```sql
   insert into public.admins (email) values ('seu-email@exemplo.com');
   ```
4. Numa nova query, cole todo o `supabase/ofertas.sql` e clique em **Run** (carrega as 30 ofertas abaixo da FIPE).

## 3. Login por e-mail
1. Abra **Authentication > URL Configuration**.
2. Em **Site URL**, coloque `https://direto-do-dono-caxias.netlify.app`.
3. Em **Redirect URLs**, adicione `https://direto-do-dono-caxias.netlify.app/**`.

O envio de e-mail do Supabase grátis tem limite baixo (poucos e-mails por hora). Para o lançamento, configure um SMTP próprio em **Authentication > Emails > SMTP** (por exemplo, Resend ou Brevo, ambos com plano grátis).

## 4. Me mandar os dados públicos
Em **Project Settings > API** (ou **Data API / API Keys**), copie:
- **Project URL** (algo como `https://abcdefgh.supabase.co`)
- **anon public key** (um texto longo começando com `eyJ`)

Esses dois são públicos: ficam no próprio site e as regras do banco protegem os dados.
**Nunca** mande a `service_role key` nem a senha do banco.

Com eles eu preencho `site/config.js` e publico o site no Netlify.
