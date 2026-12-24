import Shell from '@/components/admin/Shell';
import '@/styles/buttons.css';
import '@/styles/admin.css';

export const metadata = { title: { default: 'Admin', template: '%s | SeaSky admin' }, robots: { index: false, follow: false }, openGraph: null };
export default function AdminLayout({ children }) { return <Shell>{children}</Shell>; }
