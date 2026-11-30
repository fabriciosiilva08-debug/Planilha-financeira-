// Login simulado no navegador (teste). "naoconfirmado@..." simula conta sem confirmação.
const ck = () => (document.cookie.match(/(?:^|; )mock_user=([^;]*)/) || [])[1];
const cbs = [];
class AuthError extends Error {}
export const getUser = async () => { const e = ck(); return e ? { id: 'id-' + decodeURIComponent(e).replace(/\W/g, ''), email: decodeURIComponent(e) } : null; };
export const login = async (email) => { if (email.startsWith('naoconfirmado')) throw new AuthError('Email not confirmed'); if (email.startsWith('errado')) throw new AuthError('No user found with that email, or password invalid.');
  document.cookie = 'mock_user=' + encodeURIComponent(email) + '; path=/'; cbs.forEach((c) => c('login')); };
export const signup = async (email) => { globalThis.__reenviado = email; };
export const logout = async () => { document.cookie = 'mock_user=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT'; cbs.forEach((c) => c('logout')); };
export const handleAuthCallback = async () => (location.hash.startsWith('#invite_token=') ? { type: 'invite', token: 'tok', user: null } : null);
export const acceptInvite = async () => { document.cookie = 'mock_user=' + encodeURIComponent('equipe@teste.com') + '; path=/'; };
export const getSettings = async () => ({});
export const onAuthChange = (cb) => { cbs.push(cb); return () => {}; };
export const requestPasswordRecovery = async () => {};
export const updateUser = async () => {};
