'use client';
import { useRef } from 'react';
import { gsap, useGSAP, SplitText, calm, covered, whenOpened } from '@/lib/motion';

// A heading that comes up letter by letter, as if out of water. Plain text for screen readers and reduced motion.
export default function Surface({ as: Tag = 'h2', children, className = '', delay = 0, ...rest }) {
  const el = useRef(null);
  useGSAP((ctx, safe) => {
    if (calm()) return;
    const n = el.current, inView = n.getBoundingClientRect().top < window.innerHeight * 0.92, hidden = covered();
    if (inView && !hidden) return; // already on screen and being read: leave it alone
    gsap.set(n, { autoAlpha: 0 });
    const run = safe(() => {
      const s = SplitText.create(n, { type: 'words,chars', mask: 'words', wordsClass: 'sw', charsClass: 'sc' });
      gsap.set(n, { autoAlpha: 1 });
      gsap.from(s.chars, { yPercent: 118, rotate: 4, duration: 1.1, stagger: { amount: Math.min(0.75, s.chars.length * 0.018) }, delay: delay + (inView && hidden === 'tide' ? 0.35 : 0), scrollTrigger: inView ? undefined : { trigger: n, start: 'top 88%', once: true }, onComplete: () => s.revert() });
    });
    let stop = () => {}, on = true;
    document.fonts.ready.then(() => { if (on) { if (inView) stop = whenOpened(run); else run(); } });
    return () => { on = false; stop(); };
  }, { scope: el });
  return <Tag ref={el} className={`surface ${className}`} {...rest}>{children}</Tag>;
}
