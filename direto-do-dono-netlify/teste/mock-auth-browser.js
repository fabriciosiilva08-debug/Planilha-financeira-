// Login simulado no navegador: guarda o e-mail num cookie que o servidor de teste lê.
const ck = () => (document.cookie.match(/(?:^|; )mock_user=([^;]*)/) || [])[1];
const cbs = [];
export const getUser = async () => { const e = ck(); return e ? { id: 'id-' + decodeURIComponent(e).replace(/\W/g, ''), email: decodeURIComponent(e) } : null; };
export const login = async (email) => { document.cookie = 'mock_user=' + encodeURIComponent(email) + '; path=/'; cbs.forEach((c) => c('login')); };
export const signup = login;
export const logout = async () => { document.cookie = 'mock_user=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT'; cbs.forEach((c) => c('logout')); };
export const handleAuthCallback = async () => null;
export const getSettings = async () => ({});
export const onAuthChange = (cb) => { cbs.push(cb); return () => {}; };
export const requestPasswordRecovery = async () => {};
export const updateUser = async () => {};
