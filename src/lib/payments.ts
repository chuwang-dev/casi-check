export async function createPaystackCheckout(payload: {
  email: string;
  amount: number;
  reference: string;
}) {
  const secretKey = process.env.PAYSTACK_SECRET_KEY;

  if (!secretKey) {
    return { success: false, error: 'PAYSTACK_SECRET_KEY is not configured.' };
  }

  const response = await fetch('https://api.paystack.co/transaction/initialize', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${secretKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      email: payload.email,
      amount: payload.amount * 100,
      reference: payload.reference,
    }),
  });

  const data = await response.json();

  if (!response.ok || !data.status) {
    return { success: false, error: data.message ?? 'Payment initialization failed.' };
  }

  return { success: true, authorizationUrl: data.data.authorization_url };
}

export async function verifyPaystackPayment(reference: string) {
  const secretKey = process.env.PAYSTACK_SECRET_KEY;

  if (!secretKey) {
    return { success: false, error: 'PAYSTACK_SECRET_KEY is not configured.' };
  }

  const response = await fetch(`https://api.paystack.co/transaction/verify/${reference}`, {
    method: 'GET',
    headers: {
      Authorization: `Bearer ${secretKey}`,
    },
  });

  const data = await response.json();
  return {
    success: Boolean(data.status && data.data?.status === 'success'),
    message: data.message ?? 'Verification received.',
  };
}
