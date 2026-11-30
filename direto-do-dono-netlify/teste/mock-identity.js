export const getUser = async () => globalThis.__user || null;
export const admin = { listUsers: async ({ page }) => (page === 1 ? (globalThis.__contas || []) : []) };
