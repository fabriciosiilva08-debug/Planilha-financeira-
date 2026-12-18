/* Configuração do servidor (Supabase).
   Deixe em branco para o modo demonstração (dados só no navegador).
   Para dados reais: crie o projeto no Supabase, rode supabase/schema.sql
   e preencha os campos abaixo (a chave "anon" é pública, pode ficar aqui).
   Com vários restaurantes, deixe "restaurante" vazio: cada um abre pelo
   próprio link, ?r=slug (é o que a tela de administração gera). */
window.CARDAPIO_CONFIG = {
  supabaseUrl: "",      // ex.: "https://abcd1234.supabase.co"
  supabaseKey: "",      // chave anon public
  restaurante: "",      // slug padrão (opcional), ex.: "cafe-laranja"
  siteUrl: ""           // endereço onde o site está no ar, ex.: "https://cardapio.seudominio.com.br/"
};
