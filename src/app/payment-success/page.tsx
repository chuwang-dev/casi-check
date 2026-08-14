'use client';

import { Suspense, useEffect, useState } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';

function PaymentSuccessContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [status, setStatus] = useState<'loading' | 'success' | 'error'>('loading');
  const [reference, setReference] = useState('');

  useEffect(() => {
    const ref = searchParams.get('reference');
    if (!ref) {
      setStatus('error');
      return;
    }

    setReference(ref);

    const verifyPayment = async () => {
      try {
        const response = await fetch(`/api/payments/verify?reference=${ref}`);
        const result = await response.json();

        if (result.success) {
          setStatus('success');
          setTimeout(() => {
            router.push(`/orders/${ref}`);
          }, 2000);
        } else {
          setStatus('error');
        }
      } catch (error) {
        setStatus('error');
      }
    };

    verifyPayment();
  }, [searchParams, router]);

  return (
    <main className="min-h-screen bg-slate-50">
      <div className="container mx-auto flex max-w-2xl items-center justify-center px-4 py-16">
        <div className="text-center">
          {status === 'loading' && (
            <>
              <div className="mb-6 inline-block">
                <div className="h-12 w-12 animate-spin rounded-full border-4 border-slate-300 border-t-sky-600"></div>
              </div>
              <h1 className="mb-2 text-2xl font-bold text-slate-900">Verifying Payment</h1>
              <p className="text-slate-600">Please wait while we verify your payment...</p>
            </>
          )}

          {status === 'success' && (
            <>
              <div className="mb-6 inline-block rounded-full bg-emerald-100 p-3">
                <svg
                  className="h-12 w-12 text-emerald-600"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M5 13l4 4L19 7"
                  />
                </svg>
              </div>
              <h1 className="mb-2 text-2xl font-bold text-slate-900">Payment Successful!</h1>
              <p className="mb-6 text-slate-600">
                Your order has been confirmed. Reference: <span className="font-mono font-semibold text-sky-600">{reference}</span>
              </p>
              <p className="text-sm text-slate-600">Redirecting to your order tracking page...</p>
            </>
          )}

          {status === 'error' && (
            <>
              <div className="mb-6 inline-block rounded-full bg-red-100 p-3">
                <svg
                  className="h-12 w-12 text-red-600"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              </div>
              <h1 className="mb-2 text-2xl font-bold text-slate-900">Payment Verification Failed</h1>
              <p className="mb-6 text-slate-600">
                We couldn't verify your payment. Please check your email for order details or contact support.
              </p>
              <a
                href="/"
                className="inline-block rounded-md bg-slate-900 px-6 py-2 text-sm font-semibold text-white hover:bg-slate-700"
              >
                Return Home
              </a>
            </>
          )}
        </div>
      </div>
    </main>
  );
}

export default function PaymentSuccessPage() {
  return (
    <Suspense
      fallback={
        <main className="min-h-screen bg-slate-50">
          <div className="container mx-auto flex max-w-2xl items-center justify-center px-4 py-16">
            <div className="text-center">
              <div className="mb-6 inline-block">
                <div className="h-12 w-12 animate-spin rounded-full border-4 border-slate-300 border-t-sky-600"></div>
              </div>
              <p className="text-slate-600">Verifying payment...</p>
            </div>
          </div>
        </main>
      }
    >
      <PaymentSuccessContent />
    </Suspense>
  );
}
