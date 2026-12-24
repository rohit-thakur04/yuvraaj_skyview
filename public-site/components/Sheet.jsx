'use client';
import { useCallback, useEffect, useImperativeHandle, useRef } from 'react';
import { usePathname } from 'next/navigation';
import { gsap, calm } from '@/lib/motion';
import { useTide } from './Tide';

// A modal built on <dialog>: focus stays inside, Escape closes it, and it leaves with an animation.
export default function Sheet({ ref, className, label, enter, leave, onClosed, children }) {
  const el = useRef(null), tl = useRef(null), path = usePathname(), { lenis } = useTide();
  const close = useCallback(() => {
    const d = el.current; if (!d?.open || d.dataset.leaving) return; d.dataset.leaving = '1'; tl.current?.kill();
    const end = () => { delete d.dataset.leaving; d.close(); lenis()?.start(); onClosed?.(); };
    if (calm()) return end();
    tl.current = gsap.timeline({ onComplete: end }); leave(tl.current, d);
  }, [leave, lenis, onClosed]);
  const open = useCallback(() => {
    const d = el.current; if (!d || d.open) return; lenis()?.stop(); d.showModal(); if (calm()) return;
    tl.current?.kill(); tl.current = gsap.timeline(); enter(tl.current, d);
  }, [enter, lenis]);
  useImperativeHandle(ref, () => ({ open, close, el: el.current }), [open, close]);

  const was = useRef(path);
  useEffect(() => { if (was.current !== path) { was.current = path; const d = el.current; if (d?.open) { tl.current?.kill(); delete d.dataset.leaving; d.close(); lenis()?.start(); onClosed?.(); } } }, [path, lenis, onClosed]);

  return (
    <dialog ref={el} className={`sheet ${className}`} aria-label={label} data-lenis-prevent onCancel={(e) => { e.preventDefault(); close(); }} onClick={(e) => { if (e.target === el.current) close(); }}>
      {children}
    </dialog>
  );
}
