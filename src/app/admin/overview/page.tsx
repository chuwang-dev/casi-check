import { db } from '../../../lib/db';

export const dynamic = 'force-dynamic';

export default async function AdminOverviewPage() {
  const [productCount, pendingUsers, orderCount] = await Promise.all([
    db.product.count(),
    db.user.count({ where: { status: 'PENDING' } }),
    db.order.count(),
  ]);

  const stats = [
    { label: 'Products', value: String(productCount) },
    { label: 'Pending verifications', value: String(pendingUsers) },
    { label: 'Orders', value: String(orderCount) },
  ];

  return (
    <div className="space-y-6">
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <p className="text-sm font-semibold uppercase tracking-[0.2em] text-sky-700">Overview</p>
        <h2 className="mt-2 text-3xl font-bold text-slate-900">Store operations snapshot</h2>
      </section>

      <div className="grid gap-4 md:grid-cols-3">
        {stats.map((stat) => (
          <div key={stat.label} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <p className="text-sm text-slate-500">{stat.label}</p>
            <p className="mt-3 text-3xl font-bold text-slate-900">{stat.value}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
