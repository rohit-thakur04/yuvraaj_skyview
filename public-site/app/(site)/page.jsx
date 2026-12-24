import DayHero from '@/components/home/DayHero';
import Trio from '@/components/home/Trio';
import Shoreline from '@/components/home/Shoreline';
import BayView from '@/components/home/BayView';
import Place from '@/components/home/Place';
import Sundown from '@/components/Sundown';
import { getVillas } from '@/lib/data';
import { allVillas } from '@/lib/words';

export const metadata = { alternates: { canonical: '/' } };

export default async function Home() {
  const n = (await getVillas()).length;
  return (
    <>
      <DayHero />
      <Trio />
      <Shoreline />
      <BayView />
      <Place />
      <Sundown second={['/villas', `See ${allVillas(n)}`]} />
    </>
  );
}
