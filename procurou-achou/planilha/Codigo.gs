/**
 * Procurou, achou! · Planilha que recebe os cadastros e pedidos do site
 * e publica os profissionais aprovados.
 *
 * Instalação: veja LEIA-ME.md nesta mesma pasta.
 */

// Recebe um e-mail a cada cadastro ou pedido novo? (vai para o dono da planilha)
const AVISAR_POR_EMAIL = true;

const ABA_CADASTROS = 'Cadastros';
const ABA_PEDIDOS = 'Pedidos';

const COL_CAD = ['ID', 'Recebido em', 'Status', 'Verificado', 'Nome', 'Categoria', 'Cidade', 'Atende também',
  'WhatsApp', 'Sobre', 'Preço inicial', 'CPF/CNPJ', 'Plano', 'Cobrança', 'Pagamento / observações'];
const COL_PED = ['Recebido em', 'Status', 'Categoria', 'Cidade', 'Para quando', 'Orçamento', 'Detalhes',
  'Nome', 'WhatsApp', 'Profissional escolhido', 'Observações'];

const STATUS_CAD = ['Em análise', 'Aprovado', 'Recusado'];
const STATUS_PED = ['Novo', 'Repassado', 'Fechado', 'Cancelado'];
const PLANOS = ['gratis', 'pro', 'destaque'];

/* ---------------- Menu ---------------- */
function onOpen() {
  SpreadsheetApp.getUi().createMenu('🔎 Procurou, achou!')
    .addItem('Preparar planilha', 'prepararPlanilha')
    .addItem('Ver como o site recebe os profissionais', 'mostrarPublicados')
    .addToUi();
}

function prepararPlanilha() {
  const ss = SpreadsheetApp.getActive();
  const cad = aba_(ss, ABA_CADASTROS, COL_CAD);
  const ped = aba_(ss, ABA_PEDIDOS, COL_PED);

  const n = 1000;
  cad.getRange(2, 3, n).setDataValidation(SpreadsheetApp.newDataValidation().requireValueInList(STATUS_CAD, true).build());
  cad.getRange(2, 4, n).insertCheckboxes();
  cad.getRange(2, 13, n).setDataValidation(SpreadsheetApp.newDataValidation().requireValueInList(PLANOS, true).build());
  cad.getRange(2, 2, n).setNumberFormat('dd/MM/yyyy HH:mm');
  cad.setColumnWidth(10, 320);
  ped.getRange(2, 2, n).setDataValidation(SpreadsheetApp.newDataValidation().requireValueInList(STATUS_PED, true).build());
  ped.getRange(2, 1, n).setNumberFormat('dd/MM/yyyy HH:mm');
  ped.setColumnWidth(7, 320);

  // Cores do status
  const regras = [
    ['Aprovado', '#D8F5E1'], ['Recusado', '#FCE1E1'], ['Em análise', '#FFF4CC'],
  ].map(([t, cor]) => SpreadsheetApp.newConditionalFormatRule().whenTextEqualTo(t).setBackground(cor)
    .setRanges([cad.getRange(2, 3, n)]).build());
  cad.setConditionalFormatRules(regras);
  ped.setConditionalFormatRules([SpreadsheetApp.newConditionalFormatRule().whenTextEqualTo('Novo')
    .setBackground('#FFF4CC').setRanges([ped.getRange(2, 2, n)]).build()]);

  const padrao = ss.getSheetByName('Página1') || ss.getSheetByName('Sheet1');
  if (padrao && padrao.getLastRow() === 0 && ss.getSheets().length > 2) ss.deleteSheet(padrao);
  SpreadsheetApp.getUi().alert('Planilha pronta! Agora publique o script como "App da Web" (veja o LEIA-ME).');
}

function aba_(ss, nome, colunas) {
  const sh = ss.getSheetByName(nome) || ss.insertSheet(nome);
  sh.getRange(1, 1, 1, colunas.length).setValues([colunas]).setFontWeight('bold').setBackground('#2350FF').setFontColor('#FFFFFF');
  sh.setFrozenRows(1);
  return sh;
}

/* ---------------- Recebe os formulários do site ---------------- */
function doPost(e) {
  let d;
  try { d = JSON.parse(e.postData.contents); } catch (err) { return json_({ ok: false, erro: 'formato' }); }
  if (d.site) return json_({ ok: true }); // armadilha anti-robô preenchida

  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const ss = SpreadsheetApp.getActive();
    const agora = new Date();
    if (d.tipo === 'cadastro') {
      const sh = ss.getSheetByName(ABA_CADASTROS) || aba_(ss, ABA_CADASTROS, COL_CAD);
      const id = Utilities.getUuid().slice(0, 8);
      const plano = PLANOS.indexOf(d.plano) >= 0 ? d.plano : 'gratis';
      sh.appendRow([id, agora, 'Em análise', false, t_(d.nome, 120), t_(d.categoria, 40), t_(d.cidade, 60),
        t_([].concat(d.atende_tambem || []).join(', '), 300), t_(d.whatsapp, 30), t_(d.sobre, 2000),
        t_(d.preco, 120), t_(d.documento, 30), plano, t_(d.cobranca, 10), '']);
      avisar_('Novo cadastro: ' + t_(d.nome, 80),
        'Plano: ' + plano + (d.cobranca ? ' (' + d.cobranca + ')' : '') + '\nCategoria: ' + d.categoria + '\nCidade: ' + d.cidade +
        '\nWhatsApp: ' + d.whatsapp + '\n\nAprove mudando o Status para "Aprovado" na aba Cadastros:\n' + ss.getUrl());
    } else if (d.tipo === 'pedido') {
      const sh = ss.getSheetByName(ABA_PEDIDOS) || aba_(ss, ABA_PEDIDOS, COL_PED);
      sh.appendRow([agora, 'Novo', t_(d.categoria, 60), t_(d.cidade, 60), t_(d.data, 20), t_(d.orcamento, 40),
        t_(d.detalhes, 2000), t_(d.nome, 120), t_(d.whatsapp, 30), t_(d.profissional, 160), '']);
      avisar_('Novo pedido de orçamento: ' + t_(d.categoria, 60) + ' em ' + t_(d.cidade, 60),
        (d.profissional ? 'Para: ' + d.profissional + '\n' : '') + 'Cliente: ' + d.nome + ' · ' + d.whatsapp +
        '\n\n' + d.detalhes + '\n\n' + ss.getUrl());
    } else {
      return json_({ ok: false, erro: 'tipo' });
    }
  } finally {
    lock.releaseLock();
  }
  return json_({ ok: true });
}

/* ---------------- Entrega ao site só os aprovados ---------------- */
function doGet(e) {
  const cache = CacheService.getScriptCache();
  const salvo = cache.get('profissionais');
  if (salvo) return ContentService.createTextOutput(salvo).setMimeType(ContentService.MimeType.JSON);
  const texto = JSON.stringify({ profissionais: publicados_() });
  try { cache.put('profissionais', texto, 120); } catch (err) { /* grande demais para o cache */ }
  return ContentService.createTextOutput(texto).setMimeType(ContentService.MimeType.JSON);
}

function publicados_() {
  const sh = SpreadsheetApp.getActive().getSheetByName(ABA_CADASTROS);
  if (!sh || sh.getLastRow() < 2) return [];
  const linhas = sh.getRange(2, 1, sh.getLastRow() - 1, COL_CAD.length).getValues();
  return linhas.filter(r => r[0] && String(r[2]).trim() === 'Aprovado').map(r => {
    const plano = PLANOS.indexOf(String(r[12]).trim()) >= 0 ? String(r[12]).trim() : 'gratis';
    return {
      id: String(r[0]), name: String(r[4]), cat: String(r[5]), city: String(r[6]),
      serves: String(r[7]).split(',').map(s => s.trim()).filter(String),
      bio: String(r[9]), price: String(r[10]), plan: plano, verified: r[3] === true,
      // WhatsApp público só nos planos pagos. CPF/CNPJ nunca sai da planilha.
      whatsapp: plano === 'gratis' ? '' : String(r[8]),
    };
  });
}

// Quando você edita a planilha, o site enxerga a mudança na hora
function onEdit() {
  CacheService.getScriptCache().remove('profissionais');
}

function mostrarPublicados() {
  const lista = publicados_();
  SpreadsheetApp.getUi().alert(lista.length + ' profissional(is) aparecem no site agora:\n\n' +
    (lista.map(p => '• ' + p.name + ' (' + p.cat + ', ' + p.city + ', ' + p.plan + ')').join('\n') || '(nenhum: mude o Status para "Aprovado")'));
}

/* ---------------- Utilidades ---------------- */
function t_(v, max) {
  let s = String(v == null ? '' : v).trim().slice(0, max);
  if (/^[=+\-@]/.test(s)) s = "'" + s; // evita que o texto vire fórmula
  return s;
}

function avisar_(assunto, corpo) {
  if (!AVISAR_POR_EMAIL) return;
  try {
    const email = Session.getEffectiveUser().getEmail();
    if (email) MailApp.sendEmail(email, '[Procurou, achou!] ' + assunto, corpo);
  } catch (err) { /* sem permissão de e-mail: segue sem avisar */ }
}

function json_(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}
