import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { validateCartItems } from '@/lib/checkout';
import { createPaystackCheckout } from '@/lib/payments';
import { sendOrderConfirmationEmail } from '@/lib/email';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const items = Array.isArray(body.items) ? body.items : [];

    if (!body.email || !body.name || items.length === 0) {
      return NextResponse.json({ success: false, error: 'Customer details and cart items are required.' }, { status: 400 });
    }

    const productIds = items.map((item: { productId: string }) => item.productId);
    const products = await db.product.findMany({
      where: { id: { in: productIds } },
      select: { id: true, price: true, stock: true },
    });

    const normalizedProducts = products.map((product) => ({
      id: product.id,
      price: Number(product.price),
      stock: product.stock,
    }));

    const validation = await validateCartItems(
      items.map((item: { productId: string; quantity: number }) => ({
        productId: item.productId,
        quantity: Number(item.quantity) || 0,
      })),
      normalizedProducts
    );

    if (!validation.valid) {
      return NextResponse.json({ success: false, error: validation.errors[0] }, { status: 400 });
    }

    const customerEmail = String(body.email).trim().toLowerCase();
    const customerName = String(body.name).trim();
    const customerPhone = String(body.phone ?? '').trim() || null;
    const reference = `ORD-${Date.now()}-${crypto.randomUUID().slice(0, 8)}`;

    const payment = await createPaystackCheckout({
      email: customerEmail,
      amount: validation.total,
      reference,
    });

    if (!payment.success || !payment.authorizationUrl) {
      return NextResponse.json({ success: false, error: payment.error ?? 'Payment initialization failed.' }, { status: 400 });
    }

    const customer = await db.customer.upsert({
      where: { email: customerEmail },
      update: { name: customerName, phone: customerPhone },
      create: {
        name: customerName,
        email: customerEmail,
        phone: customerPhone,
      },
    });

    const order = await db.order.create({
      data: {
        orderNumber: reference,
        subtotal: validation.total,
        shippingFee: 0,
        total: validation.total,
        customerId: customer.id,
        status: 'PENDING',
        items: {
          create: items.map((item: { productId: string; quantity: number; price: number }) => ({
            productId: item.productId,
            quantity: Number(item.quantity),
            price: Number(item.price),
          })),
        },
      },
    });

    // Send confirmation email
    const emailItems = items.map((item: { productId: string; quantity: number; price: number }) => ({
      name: products.find((p) => p.id === item.productId)?.id || 'Unknown',
      quantity: Number(item.quantity),
      price: Number(item.price),
    }));

    await sendOrderConfirmationEmail(
      customerEmail,
      customerName,
      reference,
      validation.total,
      emailItems
    );

    return NextResponse.json({
      success: true,
      orderId: order.id,
      reference,
      total: validation.total,
      authorizationUrl: payment.authorizationUrl,
    });
  } catch (error) {
    return NextResponse.json({ success: false, error: 'Checkout could not be processed.' }, { status: 500 });
  }
}
