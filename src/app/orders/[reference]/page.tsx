import { db } from '@/lib/db';
import { notFound } from 'next/navigation';

export const dynamic = 'force-dynamic';

export default async function OrderTrackingPage({
  params,
}: {
  params: Promise<{ reference: string }>;
}) {
  const { reference } = await params;

  const order = await db.order.findUnique({
    where: { orderNumber: reference },
    include: {
      items: {
        include: {
          product: {
            select: {
              id: true,
              name: true,
              imageUrl: true,
            },
          },
        },
      },
      customer: {
        select: {
          name: true,
          email: true,
          phone: true,
        },
      },
    },
  });

  if (!order) {
    notFound();
  }

  const statusSteps = [
    { status: 'PENDING', label: 'Order Confirmed', description: 'We received your order' },
    { status: 'PAID', label: 'Payment Confirmed', description: 'Payment received' },
    { status: 'PROCESSING', label: 'Processing', description: 'Preparing your items' },
    { status: 'SHIPPED', label: 'Shipped', description: 'On the way to you' },
    { status: 'DELIVERED', label: 'Delivered', description: 'Order delivered' },
  ];

  const currentStepIndex = statusSteps.findIndex((step) => step.status === order.status);
  const isCompleted = order.status === 'DELIVERED';
  const isCancelled = order.status === 'CANCELLED';

  return (
    <main className="min-h-screen bg-slate-50">
      <div className="container mx-auto max-w-4xl px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-slate-900">Order Tracking</h1>
          <p className="mt-2 text-slate-600">Reference: <span className="font-mono font-semibold text-slate-900">{order.orderNumber}</span></p>
        </div>

        {isCancelled ? (
          <div className="mb-8 rounded-lg border border-red-200 bg-red-50 p-6">
            <h2 className="text-lg font-semibold text-red-900">Order Cancelled</h2>
            <p className="mt-2 text-red-700">This order has been cancelled. Please contact support for more information.</p>
          </div>
        ) : (
          <div className="mb-8 rounded-lg border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="mb-6 text-lg font-semibold text-slate-900">Status Timeline</h2>
            <div className="space-y-4">
              {statusSteps.map((step, index) => {
                const isActive = index <= currentStepIndex;
                const isCurrentStep = index === currentStepIndex;

                return (
                  <div key={step.status} className="flex gap-4">
                    <div className="flex flex-col items-center">
                      <div
                        className={`flex h-8 w-8 items-center justify-center rounded-full text-sm font-semibold ${
                          isActive
                            ? 'bg-sky-600 text-white'
                            : 'bg-slate-200 text-slate-600'
                        }`}
                      >
                        {isActive ? '✓' : index + 1}
                      </div>
                      {index < statusSteps.length - 1 && (
                        <div
                          className={`h-12 w-1 ${
                            isActive && index < currentStepIndex
                              ? 'bg-sky-600'
                              : 'bg-slate-200'
                          }`}
                        />
                      )}
                    </div>
                    <div className="pb-4">
                      <h3
                        className={`text-sm font-semibold ${
                          isCurrentStep
                            ? 'text-slate-900'
                            : isActive
                              ? 'text-slate-700'
                              : 'text-slate-400'
                        }`}
                      >
                        {step.label}
                      </h3>
                      <p
                        className={`text-xs ${
                          isActive ? 'text-slate-600' : 'text-slate-400'
                        }`}
                      >
                        {step.description}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        <div className="grid gap-8 md:grid-cols-2">
          <div className="rounded-lg border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="mb-4 text-lg font-semibold text-slate-900">Customer Information</h2>
            <div className="space-y-3">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Name</p>
                <p className="mt-1 text-slate-900">{order.customer.name}</p>
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Email</p>
                <p className="mt-1 text-slate-900">{order.customer.email}</p>
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Phone</p>
                <p className="mt-1 text-slate-900">{order.customer.phone}</p>
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Date Ordered</p>
                <p className="mt-1 text-slate-900">
                  {order.createdAt.toLocaleDateString('en-US', {
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric',
                  })}
                </p>
              </div>
            </div>
          </div>

          <div className="rounded-lg border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="mb-4 text-lg font-semibold text-slate-900">Order Summary</h2>
            <div className="space-y-3">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Items</p>
                <p className="mt-1 text-slate-900">{order.items.length} product(s)</p>
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Subtotal</p>
                <p className="mt-1 text-slate-900">₦{Number(order.subtotal).toLocaleString()}</p>
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Shipping</p>
                <p className="mt-1 text-slate-900">₦{Number(order.shippingFee).toLocaleString()}</p>
              </div>
              <div className="border-t border-slate-200 pt-3">
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Total</p>
                <p className="mt-1 text-lg font-bold text-slate-900">₦{Number(order.total).toLocaleString()}</p>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-8 rounded-lg border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="mb-4 text-lg font-semibold text-slate-900">Items Ordered</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50">
                <tr>
                  <th className="px-4 py-3 font-semibold text-slate-900">Product</th>
                  <th className="px-4 py-3 font-semibold text-slate-900">Quantity</th>
                  <th className="px-4 py-3 font-semibold text-slate-900">Price</th>
                  <th className="px-4 py-3 font-semibold text-slate-900">Subtotal</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {order.items.map((item) => (
                  <tr key={item.id}>
                    <td className="px-4 py-3 text-slate-900 font-medium">{item.product.name}</td>
                    <td className="px-4 py-3 text-slate-700">{item.quantity}</td>
                    <td className="px-4 py-3 text-slate-700">₦{Number(item.price).toLocaleString()}</td>
                    <td className="px-4 py-3 font-semibold text-slate-900">
                      ₦{(Number(item.price) * item.quantity).toLocaleString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </main>
  );
}
