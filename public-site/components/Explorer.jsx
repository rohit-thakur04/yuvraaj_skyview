'use client';
import { useMemo, useRef, useState } from 'react';
import Image from 'next/image';
import { useSearchParams } from 'next/navigation';
import { gsap, useGSAP, ScrollTrigger, Flip, calm } from '@/lib/motion';
import { collectionOrder, collections, filterVillas } from '@/lib/collections';
import { area, plural, price } from '@/lib/format';
import BayMap from './BayMap';
import { TideButton } from './Buttons';
import { Pick, Seg, SunSwitch, WaveRange } from './Controls';
import { Mark, Wave } from './Logo';
import TideLink from './TideLink';
import VillaCard from './VillaCard';
import { useVillas } from './Villas';
import { allVillas, cap, word } from '@/lib/words';

const GROUPS = [['all', 'All'], ...collectionOrder.map((c) => [c, collections[c].name])], VIEWS = [['photos', 'Photos'], ['map', 'Map']];
const SORTS = [['site', 'From the sea up'], ['low', 'Lowest price first'], ['high', 'Highest price first'], ['size', 'Largest first']];
const ORDER = { low: (a, b) => a.price - b.price, high: (a, b) => b.price - a.price, size: (a, b) => b.built - a.built };
// how many of twelve columns each picture takes, so that any number of results ends in a full row
const ROWS = { 1: [12], 2: [7, 5], 3: [4, 4, 4], 4: [7, 5, 5, 7], 5: [7, 5, 4, 4, 4], 6: [7, 5, 5, 7, 7, 5], 7: [7, 5, 4, 4, 4, 5, 7], 8: [4, 4, 4, 7, 5, 4, 4, 4], 9: [7, 5, 5, 7, 4, 4, 4, 7, 5] };
const rowsFor = (n) => (n > 9 ? [...ROWS[4], ...rowsFor(n - 4)] : ROWS[n] ?? []);
// The filters follow what is on offer: budget from the cheapest to the dearest, and only bedroom counts that exist
const limits = (villas) => {
  const p = villas.map((v) => v.price), beds = [...new Set(villas.map((v) => v.beds))].sort((a, b) => a - b).slice(1);
  return { LOW: p.length ? Math.ceil(Math.min(...p) * 2) / 2 : 0, TOP: p.length ? Math.max(...p) : 0, BEDS: [[0, 'Any'], ...beds.map((b, i) => [b, i < beds.length - 1 ? `${b}+` : `${b}`])] };
};

const pickFrom = (v, list, other) => (list.some(([k]) => String(k) === v) ? v : other);
const read = (q, { LOW, TOP, BEDS }) => {
  const budget = +q.get('budget');
  return { collection: pickFrom(q.get('collection'), GROUPS, 'all'), beds: +pickFrom(q.get('beds'), BEDS, 0), budget: budget >= LOW && budget < TOP ? budget : 0, available: q.get('available') === '1', sort: pickFrom(q.get('sort'), SORTS, 'site'), view: pickFrom(q.get('view'), VIEWS, 'photos') };
};
const NONE = { collection: 'all', beds: 0, budget: 0, available: false };

// The heading is the search: it always says, in words, what the page is showing.
function sentence(f, n, { all, BEDS }) {
  const what = [f.collection !== 'all' && collections[f.collection].where.toLowerCase(), f.beds && `with ${word(f.beds)} bedrooms${f.beds === BEDS.at(-1)[0] ? '' : ' or more'}`].filter(Boolean), rest = [f.budget && `up to ${f.budget} crore`, f.available && 'still available'].filter(Boolean);
  if (!what.length && !rest.length) return cap(allVillas(all));
  return [[`${cap(word(n))} ${n === 1 ? 'villa' : 'villas'}`, ...what].join(' '), ...rest].join(what.length ? ', ' : ' ');
}
// When nothing fits, the ones that miss by the least
const closest = (villas, f) => villas.map((v) => [v, (f.collection !== 'all' && v.collection !== f.collection ? 3 : 0) + (f.beds ? Math.max(0, f.beds - v.beds) * 1.5 : 0) + (f.budget ? Math.max(0, v.price - f.budget) : 0) + (f.available && v.status !== 'Available' ? 4 : 0)]).sort((a, b) => a[1] - b[1]).slice(0, 2).map(([v]) => v);

export default function Explorer() {
  const q = useSearchParams(), { villas } = useVillas(), { LOW, TOP, BEDS } = useMemo(() => limits(villas), [villas]), f = useMemo(() => read(q, { LOW, TOP, BEDS }), [q, LOW, TOP, BEDS]), [on, setOn] = useState(null), [aim, setAim] = useState(null);
  const grid = useRef(null), before = useRef(null), run = useRef(null);
  const hits = useMemo(() => { const l = filterVillas(villas, f); return ORDER[f.sort] ? l.toSorted(ORDER[f.sort]) : l; }, [f, villas]);
  const said = sentence(f, hits.length, { all: villas.length, BEDS }), filtered = said !== cap(allVillas(villas.length)), c = collections[f.collection], spans = rowsFor(hits.length);
  const slots = [...hits, ...villas.filter((v) => !hits.includes(v))]; // the rest stay in the page, unseen, so they can swim back in

  const change = (patch) => {
    const n = { ...f, ...patch }, u = new URLSearchParams();
    if (n.collection !== 'all') u.set('collection', n.collection); if (n.beds) u.set('beds', n.beds); if (n.budget && n.budget < TOP) u.set('budget', n.budget); if (n.available) u.set('available', '1'); if (n.sort !== 'site') u.set('sort', n.sort); if (n.view !== 'photos') u.set('view', n.view);
    before.current = grid.current && !calm() ? { state: Flip.getState(grid.current.querySelectorAll('.hit:not([data-out])')), h: grid.current.offsetHeight } : null;
    window.history.replaceState(null, '', u.size ? `/villas?${u}` : '/villas');
  };

  useGSAP(() => {
    const was = before.current, g = grid.current; before.current = null;
    if (!was || !g) { ScrollTrigger.refresh(); return; }
    run.current?.progress(1); const h = g.offsetHeight;
    run.current = Flip.from(was.state, {
      targets: g.querySelectorAll('.hit'), duration: 0.95, ease: 'tide', absoluteOnLeave: true, nested: true,
      onEnter: (els) => gsap.fromTo(els, { clipPath: 'inset(100% 0% 0% 0%)', yPercent: 7 }, { clipPath: 'inset(0% 0% 0% 0%)', yPercent: 0, duration: 0.95, stagger: 0.05, clearProps: 'clipPath,transform' }),
      onLeave: (els) => gsap.to(els, { clipPath: 'inset(100% 0% 0% 0%)', duration: 0.55, ease: 'sun', clearProps: 'clipPath' }),
      onComplete: () => ScrollTrigger.refresh(),
    });
    if (h !== was.h) run.current.fromTo(g, { height: was.h }, { height: h, duration: 0.95, ease: 'tide', clearProps: 'height' }, 0);
  }, { dependencies: [q.toString()] });

  // The logo works as a filter too: its lines, its circle and its curve. The buttons beside it do the same for keyboards and touch.
  const part = (e) => e.target.closest?.('[data-part]')?.dataset.part ?? null;

  return (
    <section className="find on-light" data-tone="light" aria-label="Find a villa">
      <div className="find__top wrap">
        <div>
          <h1 className="t-1 say" aria-live="polite">{said.split(' ').map((w, i) => <span key={`${i}${w}`} className="say__w" style={{ '--i': i }}><span>{w}</span> </span>)}</h1>
          <Seg label="Part of the site" options={GROUPS} value={f.collection} onChange={(collection) => change({ collection })} className="find__part" />
          <p className="t-lead find__line">{c ? c.line : 'From the first row on the sand to the top of the ridge. Stay with one for a moment to see its evening.'}</p>
        </div>
        <div className="find__mark" aria-hidden="true" onPointerOver={(e) => setAim(part(e))} onPointerLeave={() => setAim(null)} onClick={(e) => { const p = part(e); if (p) change({ collection: p === f.collection ? 'all' : p }); }}>
          <Mark lit={aim ?? f.collection} hit /><span className="find__hint t-small">{collections[aim ?? f.collection]?.where ?? 'Ocean, sun and sky'}</span>
        </div>
      </div>

      <div className="find__bar" role="group" aria-label="Filters">
        <div className="find__beds"><span className="field__label" aria-hidden="true">Bedrooms</span><Seg label="Bedrooms" options={BEDS} value={f.beds} onChange={(beds) => change({ beds })} /></div>
        {TOP - LOW >= 0.5 && <WaveRange label="Budget" min={LOW} max={TOP} step={0.5} value={f.budget || TOP} say={f.budget ? `up to ${price(f.budget)}` : 'any'} onChange={(b) => change({ budget: b < TOP ? b : 0 })} />}
        <SunSwitch on={f.available} onChange={(available) => change({ available })}>Available now</SunSwitch>
        <div className="find__end"><Pick label="Sort" options={SORTS} value={f.sort} onChange={(e) => change({ sort: e.target.value })} /><Seg label="View" options={VIEWS} value={f.view} onChange={(view) => change({ view })} /></div>
      </div>

      {!hits.length && (
        <div className="none wrap">
          <Wave />
          <p className="t-3">Nothing has all of that. These come closest.</p>
          <TideButton onClick={() => change(NONE)}>Clear the filters</TideButton>
          <ul className="none__near">{closest(villas, f).map((v) => <li key={v.slug}><VillaCard villa={v} heading="h2" sizes="(max-width: 700px) 100vw, 62vw" /></li>)}</ul>
        </div>
      )}

      {f.view === 'map' ? hits.length > 0 && (
        <div className="atlas">
          <ul className="atlas__list">
            {hits.map((v) => (
              <li key={v.slug}>
                <TideLink href={`/villas/${v.slug}`} className="arow" data-on={on === v.slug || undefined} onPointerEnter={() => setOn(v.slug)} onPointerLeave={() => setOn(null)} onFocus={() => setOn(v.slug)} onBlur={() => setOn(null)}>
                  <span className="arow__pic"><Image src={v.day.src} alt="" width={480} height={320} sizes="(max-width: 860px) 34vw, 16vw" /></span>
                  <span className="arow__text"><h2 className="arow__name">{v.name}</h2><span className="t-small">{collections[v.collection].where}</span><span className="arow__facts"><span>{plural(v.beds, 'bedroom')}</span><span className="num">{area(v.built)}</span></span></span>
                  <span className="arow__price num">{v.status === 'Available' ? price(v.price) : v.status}</span>
                </TideLink>
              </li>
            ))}
          </ul>
          <div className="atlas__map"><BayMap list={hits} on={on} onPoint={setOn} /></div>
        </div>
      ) : (
        <ul ref={grid} className="hits wrap" hidden={!hits.length || undefined}>
          {slots.map((v, i) => (
            <li key={v.slug} className="hit" data-flip-id={v.slug} data-out={i >= hits.length || undefined} style={{ '--span': spans[i], '--half': i === hits.length - 1 && hits.length % 2 ? 12 : 6 }}>
              <VillaCard villa={v} heading="h2" priority={i < 2 && !filtered} sizes="(max-width: 640px) 150vw, (max-width: 1000px) 95vw, 62vw" />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
