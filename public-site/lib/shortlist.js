'use client';
import { useSyncExternalStore } from 'react';

// Saved villas, kept in this browser only.
const KEY = 'seasky-shortlist', NONE = [];
let list = null; const subs = new Set();
const read = () => { if (list) return list; try { const v = JSON.parse(localStorage.getItem(KEY)); list = Array.isArray(v) ? v.filter((s) => typeof s === 'string') : []; } catch { list = []; } return list; };
const write = (v) => { list = v; try { localStorage.setItem(KEY, JSON.stringify(v)); } catch {} subs.forEach((f) => f()); };

if (typeof window !== 'undefined') window.addEventListener('storage', (e) => { if (e.key === KEY) { list = null; subs.forEach((f) => f()); } });

export const toggleSaved = (slug) => write(read().includes(slug) ? read().filter((s) => s !== slug) : [...read(), slug]);
export const useShortlist = () => useSyncExternalStore((f) => { subs.add(f); return () => subs.delete(f); }, read, () => NONE);
