'use client';
import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { useShortlist, toggleSaved } from '@/lib/shortlist';
import { price, plural } from '@/lib/format';
import { site, telLink } from '@/lib/site';
import { Letters, RingButton, SunButton, TideButton, WaveLink } from './Buttons';
import { Lockup, Wave } from './Logo';
import Sheet from './Sheet';
import TideLink from './TideLink';
import { useVillas } from './Villas';

const links = [['/villas', 'Villas'], ['/story', 'The place'], ['/visit', 'Arrange a visit']];

const menuIn = (tl, d) => tl
  .fromTo(d, { clipPath: 'circle(0px at calc(100% - 46px) 40px)' }, { clipPath: 'circle(150vmax at calc(100% - 46px) 40px)', duration: 0.95, ease: 'sun' })
  .fromTo(d.querySelectorAll('.menu__link .ripple__c'), { yPercent: 110 }, { yPercent: 0, duration: 0.7, stagger: 0.018 }, 0.28)
  .fromTo(d.querySelectorAll('.menu__foot > *'), { autoAlpha: 0, y: 16 }, { autoAlpha: 1, y: 0, duration: 0.6, stagger: 0.07 }, 0.6);
const menuOut = (tl, d) => tl.to(d, { clipPath: 'circle(0px at calc(100% - 46px) 40px)', duration: 0.6, ease: 'sun' });
const sideIn = (tl, d) => tl
  .fromTo(d.querySelector('.saved__panel'), { xPercent: 104 }, { xPercent: 0, duration: 0.8 })
  .fromTo(d.querySelectorAll('.saved__item, .saved__end'), { autoAlpha: 0, x: 40 }, { autoAlpha: 1, x: 0, duration: 0.6, stagger: 0.06 }, 0.2);
const sideOut = (tl, d) => tl.to(d.querySelector('.saved__panel'), { xPercent: 104, duration: 0.45, ease: 'sun' });

export default function Header() {
  const { getVilla } = useVillas(), path = usePathname(), el = useRef(null), menu = useRef(null), side = useRef(null), saved = useShortlist(), [tone, setTone] = useState('light');
  const list = saved.map(getVilla).filter(Boolean);

  // Take the colour of whatever lies under the header, and step out of the way while reading down
  useEffect(() => {
    let io, over = new Map(), y = window.scrollY, travel = 0;
    const pick = () => { const on = [...over].filter(([, v]) => v).map(([n]) => n); const n = on[on.length - 1]; if (n) setTone(n.dataset.tone); };
    const watch = () => {
      io?.disconnect(); over = new Map();
      io = new IntersectionObserver((es) => { es.forEach((e) => over.set(e.target, e.isIntersecting)); pick(); }, { rootMargin: `-44px 0px ${-(window.innerHeight - 46)}px 0px` });
      document.querySelectorAll('main [data-tone], footer[data-tone]').forEach((n) => { over.set(n, false); io.observe(n); });
    };
    const mo = new MutationObserver(pick); mo.observe(document.body, { subtree: true, attributes: true, attributeFilter: ['data-tone'] });
    const scroll = () => {
      const n = window.scrollY, d = n - y; y = n; travel = Math.sign(d) === Math.sign(travel) ? travel + d : d;
      const h = el.current; if (!h) return; h.dataset.top = n < 40 ? '1' : ''; if (n < 120 || travel < -30) h.dataset.away = ''; else if (travel > 60) h.dataset.away = '1';
    };
    const id = setTimeout(watch, 60); scroll(); el.current.dataset.away = '';
    window.addEventListener('scroll', scroll, { passive: true }); window.addEventListener('resize', watch);
    return () => { clearTimeout(id); io?.disconnect(); mo.disconnect(); window.removeEventListener('scroll', scroll); window.removeEventListener('resize', watch); };
  }, [path]);

  return (
    <>
      <header ref={el} className={`header on-${tone}`} data-top="1">
        <TideLink href="/" className="header__logo" aria-label="SeaSky Royal Beach Villa, home"><Lockup /></TideLink>
        <nav className="header__nav" aria-label="Main">
          {links.slice(0, 2).map(([href, label]) => (
            <TideLink key={href} href={href} className="header__link" aria-current={path.startsWith(href) ? 'page' : undefined}><Letters kind="ripple">{label}</Letters></TideLink>
          ))}
          <button type="button" className="header__link header__saved" onClick={() => side.current.open()}>
            <Letters kind="ripple">Shortlist</Letters><span className="header__count num" data-on={list.length > 0 || undefined}>{list.length}<span className="sr-only"> saved</span></span>
          </button>
          <SunButton href="/visit" small className="header__cta">Arrange a visit</SunButton>
        </nav>
        <button type="button" className="burger" aria-label="Open the menu" onClick={() => menu.current.open()}><span /><span /></button>
      </header>

      <Sheet ref={menu} className="menu on-dark" label="Menu" enter={menuIn} leave={menuOut}>
        <div className="menu__in">
          <div className="menu__top"><Lockup /><RingButton icon="close" dir="up" label="Close the menu" onClick={() => menu.current.close()} /></div>
          <nav aria-label="Menu">
            <ul>{[['/', 'Home'], ...links].map(([href, label]) => <li key={href}><TideLink href={href} className="menu__link t-1" aria-current={path === href ? 'page' : undefined}><Letters kind="ripple">{label}</Letters></TideLink></li>)}
              <li><button type="button" className="menu__link t-1" onClick={() => { menu.current.close(); setTimeout(() => side.current.open(), 650); }}><Letters kind="ripple">{`Shortlist (${list.length})`}</Letters></button></li></ul>
          </nav>
          <div className="menu__foot"><WaveLink href={telLink}>{site.phone}</WaveLink><WaveLink href={`mailto:${site.email}`}>{site.email}</WaveLink><p className="t-small">{site.place}</p></div>
        </div>
      </Sheet>

      <Sheet ref={side} className="saved on-light" label="Your shortlist" enter={sideIn} leave={sideOut}>
        <div className="saved__panel">
          <div className="saved__top"><h2 className="t-2">Your shortlist</h2><RingButton icon="close" dir="right" small label="Close the shortlist" onClick={() => side.current.close()} /></div>
          {list.length ? (
            <>
              <ul className="saved__list">
                {list.map((v) => (
                  <li key={v.slug} className="saved__item">
                    <TideLink href={`/villas/${v.slug}`} className="saved__link">
                      <span className="saved__pic"><Image src={v.evening.src} alt="" width={208} height={260} sizes="104px" /></span>
                      <span><strong className="t-3">{v.name}</strong><span className="t-small">{plural(v.beds, 'bedroom')}</span><span className="num">{price(v.price)}</span></span>
                    </TideLink>
                    <RingButton icon="close" dir="up" small label={`Remove ${v.name}`} onClick={() => toggleSaved(v.slug)} />
                  </li>
                ))}
              </ul>
              <div className="saved__end"><SunButton href={`/visit?villas=${list.map((v) => v.slug).join(',')}`}>{list.length > 1 ? `Visit these ${list.length} villas` : `Visit ${list[0].name}`}</SunButton></div>
            </>
          ) : (
            <div className="saved__none saved__end"><Wave /><p className="t-lead">Nothing saved yet. Tap the heart on any villa and it will wait for you here, on this device.</p><TideButton href="/villas">See the villas</TideButton></div>
          )}
        </div>
      </Sheet>
    </>
  );
}
