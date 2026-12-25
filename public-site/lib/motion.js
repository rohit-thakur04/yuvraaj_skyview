'use client';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import { Flip } from 'gsap/Flip';
import { CustomEase } from 'gsap/CustomEase';

if (typeof window !== 'undefined') {
  gsap.registerPlugin(useGSAP, ScrollTrigger, SplitText, Flip, CustomEase);
  CustomEase.create('tide', '0.22,0.75,0.15,1');
  CustomEase.create('sun', '0.45,0,0.1,1');
  gsap.defaults({ ease: 'tide', duration: 1 });
  ScrollTrigger.config({ ignoreMobileResize: true });
}

export const calm = () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
export const canHover = () => typeof window !== 'undefined' && window.matchMedia('(hover: hover) and (pointer: fine)').matches;

// The opening sequence resolves this once the page is visible, so entrances start in view.
let open; let isOpen = false;
const opened = new Promise((r) => { open = r; });
export const markOpened = () => { isOpen = true; open(); };
export const whenOpened = (fn) => { if (isOpen) { fn(); return () => {}; } let on = true; opened.then(() => on && fn()); return () => { on = false; }; };

// Runs heavy work, such as handing a photograph to the graphics chip, in the next pause of the scroll, or after `most` at the latest
let moved = 0;
if (typeof window !== 'undefined') {
  // While the page moves fast, cards sliding under a resting mouse should not each play their evening: `data-moving` turns that off
  let y = window.scrollY, id; const root = document.documentElement, slow = () => { delete root.dataset.moving; };
  window.addEventListener('scroll', () => { moved = performance.now(); const d = Math.abs(window.scrollY - y); y = window.scrollY; if (d > 7) { if (!root.dataset.moving) root.dataset.moving = '1'; clearTimeout(id); id = setTimeout(slow, 120); } }, { passive: true });
}
export const whenStill = (fn, most = 1500) => { const from = performance.now(); let id; const look = () => { const now = performance.now(); if (now - moved > 160 || now - from > most) fn(); else id = setTimeout(look, 80); }; look(); return () => clearTimeout(id); };

// What is hiding the page right now, if anything: the opening sequence, or the tide between two pages.
let tide = false;
export const setTide = (v) => { tide = v; };
export const covered = () => (tide ? 'tide' : !isOpen && document.documentElement.dataset.intro !== 'done' ? 'intro' : false);

export { gsap, useGSAP, ScrollTrigger, SplitText, Flip };
