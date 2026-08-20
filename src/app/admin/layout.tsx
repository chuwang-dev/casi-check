import { redirect } from 'next/navigation';
import { getAuthenticatedAdmin, logoutAdmin } from '../actions';

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const admin = await getAuthenticatedAdmin();

  if (!admin) {
    redirect('/admin/login');
  }

  return (
    <div className="min-h-screen bg-slate-100 text-slate-900">
      <aside className="border-b border-slate-200 bg-white/80 backdrop-blur-sm">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-sky-700">Casi-Check</p>
            <h1 className="text-lg font-bold text-slate-900">Admin Dashboard</h1>
          </div>

          <div className="flex items-center gap-3">
            <a href="/admin" className="rounded-md border border-slate-200 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50">
              Overview
            </a>
            <a href="/admin/products" className="rounded-md border border-slate-200 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50">
              Products
            </a>
            <a href="/admin/categories" className="rounded-md border border-slate-200 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50">
              Categories
            </a>
            <a href="/admin/orders" className="rounded-md border border-slate-200 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50">
              Orders
            </a>
            <a href="/admin/verifications" className="rounded-md border border-slate-200 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50">
              Verifications
            </a>
            <form action={logoutAdmin}>
              <button type="submit" className="rounded-md bg-slate-900 px-3 py-2 text-sm font-medium text-white hover:bg-slate-700">
                Log out
              </button>
            </form>
          </div>
        </div>
      </aside>

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">{children}</main>
    </div>
  );
}
