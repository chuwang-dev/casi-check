import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { verifyPaystackPayment } from '@/lib/payments';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const reference = String(body.reference ?? '').trim();
    const status = String(body.status ?? '').trim();

    if (!reference) {
      return NextResponse.json({ success: false, error: 'Missing payment reference.' }, { status: 400 });
    }

    const order = await db.order.findFirst({
      where: { orderNumber: reference },
    });

    if (!order) {
      return NextResponse.json({ success: false, error: 'Order not found.' }, { status: 404 });
    }

    const verification = await verifyPaystackPayment(reference);
    const finalStatus = verification.success || status === 'success' ? 'PAID' : 'PENDING';

    await db.order.update({
      where: { id: order.id },
      data: { status: finalStatus },
    });

    return NextResponse.json({ success: true, orderId: order.id, status: finalStatus, verified: verification.success });
  } catch (error) {
    return NextResponse.json({ success: false, error: 'Payment callback failed.' }, { status: 500 });
  }
}
