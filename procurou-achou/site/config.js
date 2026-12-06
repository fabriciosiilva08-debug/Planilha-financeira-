// ============================================================
//  Configuração do site Procurou, achou!
//  Edite só os valores entre aspas. Depois de salvar, publique de novo.
// ============================================================
window.PA_CONFIG = {
  // 1) Endereço do "app da Web" do Apps Script da planilha (termina em /exec).
  //    Passo a passo em procurou-achou/planilha/LEIA-ME.md
  planilhaUrl: "",

  // 2) Links de assinatura do Mercado Pago (Seu negócio → Assinaturas → Criar plano).
  //    Cole cada link no plano correspondente. Vazio = o site avisa que você vai chamar no WhatsApp.
  mercadoPago: {
    pro_mensal: "",
    pro_anual: "",
    destaque_mensal: "",
    destaque_anual: ""
  },

  // 3) Oferta de fundador ligada: quem escolhe o Pro não paga nada agora (6 meses grátis).
  ofertaFundador: true,

  // 4) Seu contato, aparece no rodapé. WhatsApp com DDD, só números. Ex.: "54999999999"
  whatsappContato: "",
  emailContato: ""
};
