'use client';
import LivePhoto from './LivePhoto';
import Surface from './Surface';

const SHOTS = ['place/dawn'];
export default function StoryHero() {
  return (
    <section className="story-hero on-light" data-tone="light" data-water>
      <LivePhoto shots={SHOTS} preload zoom={1.04} alt="Sunrise over a calm sea, with small waves running up a wide beach" />
      <div className="story-hero__text wrap"><Surface as="h1" className="t-hero">The sea was always the front door</Surface></div>
    </section>
  );
}
