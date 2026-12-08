import { getAuth } from '../../lib/auth/server';
import { requireAdmin } from '../../lib/auth/admin';
import { getFirms } from '../../lib/firms-data';
import LoginForm from '../../components/admin/LoginForm';
import AdminDashboard from './AdminDashboard';
export const metadata = { robots: { index: false, follow: false } };
export const dynamic = 'force-dynamic';

export default async function AdminPage() {
  const { data: session } = await getAuth().getSession();
  if (!session?.user) return <LoginForm />;
  let admin;
  try { admin = await requireAdmin(); }
  catch { return <main className="wrap section"><h1>Access denied</h1><p className="muted">This account does not have admin access.</p></main>; }
  return <AdminDashboard firms={await getFirms()} adminUsername={admin.profile.username} />;
}