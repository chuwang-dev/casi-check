import { NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function POST(request: Request) {
  const body = await request.json();

  const customer = await db.customer.upsert({
    where: { email: body.email },
    update: { name: body.name, phone: body.phone ?? null },
    create: { name: body.name, email: body.email, phone: body.phone ?? null },
  });

  const order = await db.order.create({
    data: {
      orderNumber: `ORD-${Date.now()}`,
      subtotal: body.subtotal,
      shippingFee: body.shippingFee ?? 0,
      total: body.total,
      customerId: customer.id,
      notes: body.notes ?? null,
      status: 'PENDING',
      items: {
        create: (body.items ?? []).map((item: { productId: string; quantity: number; price: number }) => ({
          productId: item.productId,
          quantity: item.quantity,
          price: item.price,
        })),
      },
    },
  });

  return NextResponse.json({ success: true, orderId: order.id });
}
