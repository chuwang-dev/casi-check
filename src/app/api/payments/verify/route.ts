import { NextResponse } from 'next/server';
import { verifyPaystackPayment } from '@/lib/payments';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const reference = searchParams.get('reference') ?? '';

  if (!reference) {
    return NextResponse.json({ success: false, error: 'Missing payment reference.' }, { status: 400 });
  }

  const result = await verifyPaystackPayment(reference);
  return NextResponse.json(result);
}
