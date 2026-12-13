import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { api } from '@/lib/client-api';
import { BRAND } from './portfolioData';

// Hotel PMS marketing items and section overrides are scoped independently from older records.
const Ctx = createContext({ items: [], content: {}, loaded: false, version: 0, reload: () => {} });
export const usePortfolio = () => useContext(Ctx);

export function PortfolioProvider({ children }) {
  const [items, setItems] = useState([]);
  const [content, setContent] = useState({});
  const [loaded, setLoaded] = useState(false);
  const [version, setVersion] = useState(0);

  const reload = useCallback(() => {
    api('/api/portfolio').then((d) => { setItems(d.items); setContent(d.content ?? {}); setVersion((v) => v + 1); }).catch(() => {}).finally(() => setLoaded(true));
  }, []);

  useEffect(() => {
    reload();
  }, [reload]);

  return <Ctx.Provider value={{ items, content, loaded, version, reload }}>{children}</Ctx.Provider>;
}

export const useKind = (kind) => usePortfolio().items.filter((i) => i.kind === kind);
/** Admin-edited version of a section, or the built-in default when none was saved. */
export const useSection = (name, fallback) => usePortfolio().content[name] ?? fallback;
export const useBrand = () => ({ ...BRAND, ...usePortfolio().content.brand });
/** Only use the Hotel PMS screenshot uploaded for the selected device. Never resolve stale keys to legacy static Mobixa files. */
export function useShotSrcs(shot, device) {
  const up = usePortfolio().items.find((i) => i.kind === 'screen' && i.title === shot && i.device === device);
  return up ? [up.imageUrl] : [];
}
