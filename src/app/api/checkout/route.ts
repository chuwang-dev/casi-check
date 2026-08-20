import { NextResponse, NextRequest } from 'next/server';
import { db } from '@/lib/db';
import { validateCartItems } from '@/lib/checkout';
import { createPaystackCheckout } from '@/lib/payments';
import { sendOrderConfirmationEmail } from '@/lib/email';
import { rateLimitMiddleware, getSecurityHeaders } from '@/lib/middleware';
import { validateCheckoutRequest, CheckoutRequestSchema } from '@/lib/validation';
import { z } from 'zod';

export async function POST(request: NextRequest) {
  try {
    // Apply rate limiting
    const rateLimitResponse = rateLimitMiddleware('/api/checkout')(request);
    if (rateLimitResponse) {
      return rateLimitResponse;
    }

    const body = await request.json();

    // Validate input
    const validation = await validateCheckoutRequest(body);
    if (!validation.success) {
      return NextResponse.json(
        { success: false, error: validation.error, details: validation.details },
        { status: 400, headers: getSecurityHeaders() }
      );
    }

    const validatedBody = validation.data as z.infer<typeof CheckoutRequestSchema>;
    const items = validatedBody.items;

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

    const cartValidation = await validateCartItems(
      items.map((item: { productId: string; quantity: number }) => ({
        productId: item.productId,
        quantity: Number(item.quantity) || 0,
      })),
      normalizedProducts
    );

    if (!cartValidation.valid) {
      return NextResponse.json(
        { success: false, error: cartValidation.errors[0] },
        { status: 400, headers: getSecurityHeaders() }
      );
    }

    const customerEmail = validatedBody.email.toLowerCase();
    const customerName = validatedBody.name.trim();
    const customerPhone = validatedBody.phone || null;
    const reference = `ORD-${Date.now()}-${crypto.randomUUID().slice(0, 8)}`;

    const payment = await createPaystackCheckout({
      email: customerEmail,
      amount: cartValidation.total,
      reference,
    });

    if (!payment.success || !payment.authorizationUrl) {
      return NextResponse.json(
        { success: false, error: payment.error ?? 'Payment initialization failed.' },
        { status: 400, headers: getSecurityHeaders() }
      );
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
        subtotal: cartValidation.total,
        shippingFee: 0,
        total: cartValidation.total,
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
      cartValidation.total,
      emailItems
    );

    return NextResponse.json(
      {
        success: true,
        orderId: order.id,
        reference,
        total: cartValidation.total,
        authorizationUrl: payment.authorizationUrl,
      },
      { headers: getSecurityHeaders() }
    );
  } catch (error) {
    console.error('Checkout error:', error);
    return NextResponse.json(
      { success: false, error: 'Checkout could not be processed.' },
      { status: 500, headers: getSecurityHeaders() }
    );
  }
}
