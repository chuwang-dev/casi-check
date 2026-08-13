import { redirect } from 'next/navigation';
import { getAuthenticatedAdmin } from '../actions';
import { VerificationPanel } from './verifications/page';

export const dynamic = 'force-dynamic';

export default async function AdminHomePage() {
  const admin = await getAuthenticatedAdmin();

  if (!admin) {
    redirect('/admin/login');
  }

  return (
    <div className="space-y-8">
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <p className="text-sm font-semibold uppercase tracking-[0.2em] text-sky-700">Operations</p>
        <h2 className="mt-2 text-3xl font-bold text-slate-900">Alumni verification center</h2>
        <p className="mt-3 max-w-2xl text-sm text-slate-600">
          Review new alumni applications, approve qualified profiles, and keep the member directory accurate and trusted.
        </p>
      </section>

      <VerificationPanel />
    </div>
  );
}
