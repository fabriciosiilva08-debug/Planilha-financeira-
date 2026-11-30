// MODO DEMONSTRAÇÃO: imita o Supabase guardando tudo no navegador de quem testa.
(() => { const K = 'dd-demo-v1', ADM = 'equipe@demo.com';
  const load = () => { try { return JSON.parse(localStorage.getItem(K)) || null; } catch (e) { return null; } };
  const st = load() || {anuncios: [], aprovacoes: [], fotos: {}, user: null};
  const save = () => { try { localStorage.setItem(K, JSON.stringify(st)); } catch (e) { alert('O navegador ficou sem espaço para as fotos da demonstração. Use menos fotos.'); } };
  const cbs = []; const uuid = () => 'xxxxxxxx-xxxx-4xxx-8xxx-xxxxxxxxxxxx'.replace(/x/g, () => (Math.random() * 16 | 0).toString(16));
  const isAdm = () => !!(st.user && st.user.email.toLowerCase() === ADM);
  const visivel = a => { const p = st.aprovacoes.find(x => x.anuncio_id === a.id); const noAr = !a.vendido && p && p.status === 'ativo' && new Date(p.expira_em) > new Date();
    return noAr || (st.user && (a.owner === st.user.id || isAdm())); };
  const q = t => { const s = {op: 'select', filt: null, data: null};
    const run = async () => { const u = st.user;
      if (s.op === 'select') { if (t === 'anuncios') return {data: st.anuncios.filter(visivel).map(a => ({...a, aprovacoes: st.aprovacoes.find(x => x.anuncio_id === a.id) || null})).sort((a, b) => b.criado_em.localeCompare(a.criado_em))}; return {data: []}; }
      if (!u) return {error: {message: 'not authenticated'}};
      if (s.op === 'insert' && t === 'anuncios') { if (st.anuncios.some(a => a.owner === u.id)) return {error: {message: 'duplicate key value violates unique constraint'}};
        st.anuncios.push({id: uuid(), owner: u.id, vendido: false, criado_em: new Date().toISOString(), ...s.data}); save(); return {}; }
      if (s.op === 'update') { const r = st[t].find(x => x[s.filt[0]] === s.filt[1]); if (r && (r.owner === u.id || isAdm())) { Object.assign(r, s.data); save(); } return {}; }
      if (s.op === 'delete') { st[t] = st[t].filter(x => !(x[s.filt[0]] === s.filt[1] && (x.owner === u.id || isAdm()))); save(); return {}; }
      if (s.op === 'upsert') { if (!isAdm()) return {error: {message: 'row-level security'}}; const r = st[t].find(x => x.anuncio_id === s.data.anuncio_id);
        if (r) Object.assign(r, s.data); else st[t].push({...s.data}); save(); return {}; }
      return {}; };
    const api = {select: () => api, order: () => api, insert: d => (s.op = 'insert', s.data = d, api), update: d => (s.op = 'update', s.data = d, api), delete: () => (s.op = 'delete', api),
      upsert: d => (s.op = 'upsert', s.data = d, api), eq: (k, v) => (s.filt = [k, v], api), then: (a, b) => run().then(a, b)}; return api; };
  const idDe = email => 'demo-' + email.toLowerCase().replace(/[^a-z0-9]/g, '');
  window.supabase = {createClient: () => ({from: q, rpc: async () => ({data: isAdm()}),
    auth: {getSession: async () => ({data: {session: st.user ? {user: st.user} : null}}), onAuthStateChange: cb => cbs.push(cb),
      signInWithOtp: async ({email}) => { st.user = {id: idDe(email), email}; save(); setTimeout(() => cbs.forEach(c => c('SIGNED_IN', {user: st.user})), 50); return {}; },
      signOut: async () => { st.user = null; save(); cbs.forEach(c => c('SIGNED_OUT', null)); return {}; }},
    storage: {from: () => ({
      upload: (path, blob) => new Promise(res => { const fr = new FileReader(); fr.onload = () => { st.fotos[path] = fr.result; save(); res({}); }; fr.readAsDataURL(blob); }),
      getPublicUrl: p => ({data: {publicUrl: st.fotos[p] || ''}}),
      remove: async paths => { paths.forEach(p => delete st.fotos[p]); save(); return {}; }})}})};
  window.__demoLimpar = () => { localStorage.removeItem(K); location.reload(); };
})();
