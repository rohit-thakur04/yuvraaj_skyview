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

// What is hiding the page right now, if anything: the opening sequence, or the tide between two pages.
let tide = false;
export const setTide = (v) => { tide = v; };
export const covered = () => (tide ? 'tide' : !isOpen && document.documentElement.dataset.intro !== 'done' ? 'intro' : false);

export { gsap, useGSAP, ScrollTrigger, SplitText, Flip };
