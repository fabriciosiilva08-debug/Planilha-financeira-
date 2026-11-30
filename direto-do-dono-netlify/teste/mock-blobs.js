const stores = globalThis.__stores ||= {};
export const getStore = ({ name }) => { const m = (stores[name] ||= new Map());
  return { list: async (o) => ({ blobs: [...m.keys()].filter((k) => !o?.prefix || k.startsWith(o.prefix)).map((key) => ({ key })) }),
    get: async (k, o) => (m.has(k) ? (o?.type === 'json' ? JSON.parse(m.get(k)) : m.get(k)) : null),
    getWithMetadata: async (k) => (m.has(k) ? { data: m.get(k), metadata: {} } : null),
    set: async (k, v) => { m.set(k, v); }, setJSON: async (k, v) => { m.set(k, JSON.stringify(v)); }, delete: async (k) => { m.delete(k); } }; };
