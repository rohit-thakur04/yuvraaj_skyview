'use client';
import { SunButton, TideButton } from './Buttons';
import LivePhoto from './LivePhoto';
import { useVillas } from './Villas';
import { allVillas } from '@/lib/words';

const SHOTS = ['place/open-sea'];
export default function Adrift() {
  const { villas } = useVillas();
  return (
    <section className="adrift on-light" data-tone="light" data-water>
      <LivePhoto shots={SHOTS} preload zoom={1.04} alt="Open sea under a pale sky" />
      <div className="adrift__text wrap"><h1 className="t-hero">This page has drifted out to sea</h1><p className="t-lead">The address may be old or mistyped. The villas are still on dry land.</p><div className="day__cta"><SunButton href="/villas">{`See ${allVillas(villas.length)}`}</SunButton><TideButton href="/" solid>Go to the home page</TideButton></div></div>
    </section>
  );
}
