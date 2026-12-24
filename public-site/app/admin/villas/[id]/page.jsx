import VillaEditor from '@/components/admin/VillaEditor';

export const metadata = { title: 'Edit villa' };
export default async function Page({ params }) { const { id } = await params; return <VillaEditor key={id} id={id} />; }
