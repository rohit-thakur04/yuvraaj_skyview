'use client';
import { createContext, useCallback, useContext, useEffect, useMemo, useRef } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import Lenis from 'lenis';
import { gsap, ScrollTrigger, calm, canHover, setTide } from '@/lib/motion';
import { Wave } from './Logo';

const Ctx = createContext({ go: () => {}, lenis: () => null });
export const useTide = () => useContext(Ctx);

const CREST = 'M0 40C120 0 240 0 360 40S600 80 720 40 960 0 1080 40 1320 80 1440 40V121H0Z';

export default function Tide({ children }) {
  const router = useRouter(), path = usePathname(), el = useRef(null), lenis = useRef(null), state = useRef({ busy: false, timer: 0, tl: null });

  // Smooth wheel scrolling, only where there is a wheel and the visitor has not asked for less motion
  useEffect(() => {
    if (calm() || !canHover()) return;
    const l = new Lenis({ lerp: 0.11, wheelMultiplier: 0.95, anchors: true }); lenis.current = l;
    l.on('scroll', ScrollTrigger.update);
    const raf = (t) => l.raf(t * 1000); gsap.ticker.add(raf); gsap.ticker.lagSmoothing(0);
    return () => { gsap.ticker.remove(raf); l.destroy(); lenis.current = null; };
  }, []);

  // Buttons read the pointer from here: a glint that follows it, and a slight pull towards it
  useEffect(() => {
    if (!canHover()) return;
    const still = calm(); let on = null;
    const reset = (n) => { for (const p of ['--mx', '--my']) n.style.setProperty(p, '0px'); };
    const move = (e) => {
      const n = e.target.closest?.('[data-glint]') ?? null;
      if (n !== on) { if (on) reset(on); on = n; }
      if (!n) return;
      const r = n.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
      n.style.setProperty('--px', `${x.toFixed(1)}px`); n.style.setProperty('--py', `${y.toFixed(1)}px`);
      if (n.dataset.glint === 'magnet' && !still) { n.style.setProperty('--mx', `${((x - r.width / 2) * 0.12).toFixed(1)}px`); n.style.setProperty('--my', `${((y - r.height / 2) * 0.22).toFixed(1)}px`); }
    };
    const out = () => { if (on) { reset(on); on = null; } };
    window.addEventListener('pointermove', move, { passive: true }); document.documentElement.addEventListener('pointerleave', out);
    return () => { window.removeEventListener('pointermove', move); document.documentElement.removeEventListener('pointerleave', out); };
  }, []);

  const reveal = useCallback(() => {
    const s = state.current; if (!s.busy) return; clearTimeout(s.timer); s.tl?.kill();
    s.tl = gsap.timeline({ onComplete: () => { gsap.set(el.current, { autoAlpha: 0 }); s.busy = false; } })
      .call(() => setTide(false), null, 0.5)
      .to('.tide__sign', { autoAlpha: 0, duration: 0.25, ease: 'none' })
      .to('.tide__body', { yPercent: -112, duration: 0.95, ease: 'sun' }, 0.05)
      .to('.tide__lead', { yPercent: -112, duration: 0.8, ease: 'sun' }, 0.05);
  }, []);

  const go = useCallback((href) => {
    const s = state.current, to = new URL(href, window.location.href);
    if (s.busy) return;
    if (to.pathname === window.location.pathname) { router.push(href, { scroll: false }); if (!to.hash && !to.search) (lenis.current ? lenis.current.scrollTo(0) : window.scrollTo({ top: 0, behavior: calm() ? 'auto' : 'smooth' })); return; }
    if (calm()) { router.push(href); return; }
    s.busy = true; s.tl?.kill(); router.prefetch(href); setTide(true);
    s.tl = gsap.timeline()
      .set(el.current, { autoAlpha: 1 }).set('.tide__sign', { autoAlpha: 0 }).set('.tide__body, .tide__lead', { yPercent: 112 })
      .to('.tide__lead', { yPercent: 0, duration: 0.62, ease: 'sun' }, 0)
      .to('.tide__body', { yPercent: 0, duration: 0.7, ease: 'sun' }, 0.07)
      .to('.tide__sign', { autoAlpha: 1, duration: 0.2 }, 0.42)
      .fromTo('.tide__sign path', { strokeDasharray: '100 100', strokeDashoffset: 100 }, { strokeDashoffset: 0, duration: 0.5, ease: 'power2.inOut' }, 0.42)
      .call(() => { router.push(href); s.timer = setTimeout(reveal, 5000); }, null, 0.76);
  }, [reveal, router]);

  // The new page is in place: start at the top and let the water run off
  const from = useRef(path);
  useEffect(() => {
    if (from.current === path) return; from.current = path;
    if (state.current.busy) { lenis.current?.scrollTo(0, { immediate: true, force: true }); window.scrollTo(0, 0); }
    lenis.current?.resize();
    const id = requestAnimationFrame(() => requestAnimationFrame(() => { ScrollTrigger.refresh(); reveal(); }));
    return () => cancelAnimationFrame(id);
  }, [path, reveal]);

  const api = useMemo(() => ({ go, lenis: () => lenis.current }), [go]);
  return (
    <Ctx.Provider value={api}>
      {children}
      <div ref={el} className="tide" aria-hidden="true">
        {['lead', 'body'].map((k) => (
          <div key={k} className={`tide__${k}`}>
            <svg className="tide__crest" viewBox="0 0 1440 120" preserveAspectRatio="none"><path d={CREST} /><path className="tide__rim" d={CREST.replace('V121H0Z', '')} /></svg>
            <svg className="tide__crest tide__crest--foot" viewBox="0 0 1440 120" preserveAspectRatio="none"><path d={CREST} /></svg>
          </div>
        ))}
        <div className="tide__sign"><Wave /></div>
      </div>
    </Ctx.Provider>
  );
}
