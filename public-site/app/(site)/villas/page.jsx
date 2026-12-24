import Explorer from '@/components/Explorer';
import Sundown from '@/components/Sundown';
import { getVillas } from '@/lib/data';
import { collections } from '@/lib/collections';
import { allVillas, cap } from '@/lib/words';

// Reading the address on the server means a shared link such as /villas?collection=sun arrives already filtered
export async function generateMetadata({ searchParams }) {
  const { collection } = await searchParams, c = Object.hasOwn(collections, collection ?? '') ? collections[collection] : null;
  const n = (await getVillas()).length;
  return c
    ? { title: `${c.name} villas`, description: `${c.where}. ${c.line}`, alternates: { canonical: `/villas?collection=${collection}` } }
    : { title: cap(allVillas(n)), description: 'Villas at Rajapur on the Konkan coast. Sort them by view, bedrooms and budget, or find them on the map.', alternates: { canonical: '/villas' } };
}

export default async function Villas({ searchParams }) {
  await searchParams;
  return <><Explorer /><Sundown title="Seen one you like?" text="Come and stand in it. Tell us which villas to open up and when you can travel." /></>;
}
