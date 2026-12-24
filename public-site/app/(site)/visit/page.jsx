import Image from 'next/image';
import { WaveLink } from '@/components/Buttons';
import Surface from '@/components/Surface';
import VisitLetter from '@/components/VisitLetter';
import { site, telLink } from '@/lib/site';

export const metadata = { title: 'Arrange a visit', description: 'Tell SeaSky which villas you would like to see at Rajapur and when you can travel.', alternates: { canonical: '/visit' } };

export default async function Visit({ searchParams }) {
  await searchParams; // a link such as /visit?villas=kinara arrives with the villa already chosen
  return (
    <section className="visit on-light" data-tone="light">
      <div className="visit__in wrap">
        <div className="visit__side">
          <Surface as="h1" className="t-1">Come and stay for the sunset</Surface>
          <p className="t-lead">Fill in the letter and we will reply with dates, directions and a time to meet at Rajapur.</p>
          <div className="visit__pic"><Image src="/place/couple.webp" alt="Two people sitting together above a wide bay" fill sizes="(max-width: 860px) 100vw, 40vw" quality={85} preload /></div>
          <p className="visit__or">Would you rather talk? <WaveLink href={telLink}>{site.phone}</WaveLink></p>
        </div>
        <VisitLetter />
      </div>
    </section>
  );
}
