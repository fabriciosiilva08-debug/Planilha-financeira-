#!/bin/sh
# Gera a versão de demonstração a partir de site/ (mesmo código, Supabase simulado no navegador).
set -e
cd "$(dirname "$0")/.."
rm -rf demo/saida && mkdir -p demo/saida && cp -r site/fotos site/fipe-modelos.json site/ofertas.json demo/saida/
cp demo/demo-supabase.js demo/saida/
cat > demo/saida/config.js <<'CFG'
window.DD_CONFIG = {supabaseUrl: 'demo', supabaseAnonKey: 'demo', pixChave: '+5554991725011', pixNome: 'Direto do Dono', pixCidade: 'Caxias do Sul', whatsEquipe: '5554991725011'};
CFG
python3 - <<'PY'
s = open('site/index.html', encoding='utf-8').read()
s = s.replace('<script src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.45.4/dist/umd/supabase.js"></script>', '<script src="demo-supabase.js"></script>')
faixa = ('<div class="band" style="background:#ffd21f;color:#15181c;padding-block:10px;font-size:15px"><div class="wrap"><b>Modo demonstração.</b> '
  'Os dados ficam só no seu navegador. Para ver o Painel da equipe, entre com o e-mail <b>equipe@demo.com</b>. '
  '<button type="button" onclick="__demoLimpar()" style="margin-left:8px;border:1px solid #15181c;background:transparent;border-radius:6px;padding:2px 8px;cursor:pointer">Apagar dados da demonstração</button></div></div>')
s = s.replace('</header>', '</header>\n' + faixa, 1)
s = s.replace('<p class="hint">Digite seu e-mail. Enviamos um link de acesso: é só abrir e você já entra, sem senha.</p>',
              '<p class="hint">Na demonstração você entra na hora, sem e-mail. Use <b>equipe@demo.com</b> para testar como equipe.</p>')
assert 'demo-supabase.js' in s and 'Modo demonstração' in s and 'equipe@demo.com</b> para testar' in s
open('demo/saida/index.html', 'w', encoding='utf-8').write(s)
PY
echo "demo pronta em demo/saida"
