'use client';
import { createContext, useContext, useMemo } from 'react';

const Ctx = createContext({ villas: [], getVilla: () => undefined });
export const useVillas = () => useContext(Ctx);
export default function VillasProvider({ villas, children }) {
  const value = useMemo(() => ({ villas, getVilla: (slug) => villas.find((v) => v.slug === slug) }), [villas]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
