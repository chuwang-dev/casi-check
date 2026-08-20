import { db } from '../../../lib/db';
import { updateOrderStatus } from '../../actions';

export const dynamic = 'force-dynamic';

export default async function AdminOrdersPage() {
  const orders = await db.order.findMany({
    include: {
      customer: true,
      items: {
        include: {
          product: {
            select: { name: true },
          },
        },
      },
    },
    orderBy: { createdAt: 'desc' },
  });

  const statusCounts = {
    PENDING: orders.filter((o) => o.status === 'PENDING').length,
    PAID: orders.filter((o) => o.status === 'PAID').length,
    PROCESSING: orders.filter((o) => o.status === 'PROCESSING').length,
    SHIPPED: orders.filter((o) => o.status === 'SHIPPED').length,
    DELIVERED: orders.filter((o) => o.status === 'DELIVERED').length,
    CANCELLED: orders.filter((o) => o.status === 'CANCELLED').length,
  };

  const statusColors: Record<string, string> = {
    PENDING: 'bg-yellow-100 text-yellow-800',
    PAID: 'bg-blue-100 text-blue-800',
    PROCESSING: 'bg-purple-100 text-purple-800',
    SHIPPED: 'bg-cyan-100 text-cyan-800',
    DELIVERED: 'bg-green-100 text-green-800',
    CANCELLED: 'bg-red-100 text-red-800',
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <p className="text-sm font-semibold uppercase tracking-[0.2em] text-sky-700">Management</p>
        <h2 className="mt-2 text-3xl font-bold text-slate-900">Orders</h2>
        <p className="mt-2 text-sm text-slate-600">Track and manage all customer orders and shipments.</p>
      </div>

      {/* Status Summary */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-6">
        {Object.entries(statusCounts).map(([status, count]) => (
          <div key={status} className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
            <p className="text-xs font-semibold text-slate-600 uppercase">{status}</p>
            <p className="mt-2 text-2xl font-bold text-slate-900">{count}</p>
          </div>
        ))}
      </div>

      {/* Orders Table */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
            <thead className="bg-slate-50 text-slate-700">
              <tr>
                <th className="px-4 py-3 font-semibold">Order</th>
                <th className="px-4 py-3 font-semibold">Customer</th>
                <th className="px-4 py-3 font-semibold">Items</th>
                <th className="px-4 py-3 font-semibold">Total</th>
                <th className="px-4 py-3 font-semibold">Status</th>
                <th className="px-4 py-3 font-semibold">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {orders.map((order) => (
                <tr key={order.id} className="hover:bg-slate-50">
                  <td className="px-4 py-3">
                    <div className="font-mono text-xs font-semibold text-slate-900">
                      {order.orderNumber}
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <div className="font-medium text-slate-900">{order.customer.name}</div>
                    <div className="text-xs text-slate-500">{order.customer.email}</div>
                  </td>
                  <td className="px-4 py-3 text-slate-700">{order.items.length} item(s)</td>
                  <td className="px-4 py-3 font-semibold text-slate-900">
                    ₦{Number(order.total).toLocaleString()}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <span className={`inline-block rounded-full px-2.5 py-1 text-xs font-medium ${statusColors[order.status]}`}>
                        {order.status}
                      </span>
                      <form
                        action={async () => {
                          'use server';
                          const nextStatuses: Record<string, string> = {
                            PENDING: 'PAID',
                            PAID: 'PROCESSING',
                            PROCESSING: 'SHIPPED',
                            SHIPPED: 'DELIVERED',
                            DELIVERED: 'DELIVERED',
                            CANCELLED: 'CANCELLED',
                          };
                          const nextStatus = nextStatuses[order.status];
                          if (nextStatus && nextStatus !== order.status) {
                            await updateOrderStatus(
                              order.id,
                              nextStatus as 'PENDING' | 'PAID' | 'PROCESSING' | 'SHIPPED' | 'DELIVERED' | 'CANCELLED'
                            );
                          }
                        }}
                      >
                        {order.status !== 'DELIVERED' && order.status !== 'CANCELLED' && (
                          <button
                            type="submit"
                            className="text-xs text-sky-600 hover:text-sky-700 font-medium"
                          >
                            →
                          </button>
                        )}
                      </form>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-slate-600">
                    {order.createdAt.toLocaleDateString('en-US', {
                      year: 'numeric',
                      month: 'short',
                      day: 'numeric',
                    })}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {orders.length === 0 && (
          <div className="px-4 py-12 text-center">
            <p className="text-slate-600">No orders yet.</p>
          </div>
        )}
      </div>
    </div>
  );
}
