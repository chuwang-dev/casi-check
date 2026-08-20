import { Resend } from 'resend';
import { render } from '@react-email/render';
import { OrderConfirmationEmail, OrderStatusUpdateEmail } from './email-templates';

let resend: Resend | null = null;

function getResend() {
  if (!resend && process.env.RESEND_API_KEY) {
    resend = new Resend(process.env.RESEND_API_KEY);
  }
  return resend;
}

const fromEmail = process.env.NOTIFICATION_EMAIL || 'noreply@casi-check.com';

export async function sendOrderConfirmationEmail(
  customerEmail: string,
  customerName: string,
  orderNumber: string,
  total: number,
  items: Array<{ name: string; quantity: number; price: number }>
) {
  const client = getResend();
  if (!client) {
    console.warn('RESEND_API_KEY not configured, skipping email notification');
    return { success: false, error: 'Email service not configured' };
  }

  try {
    const orderTrackingUrl = `${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/orders/${orderNumber}`;

    const html = await render(
      OrderConfirmationEmail({
        orderNumber,
        customerName,
        total,
        items,
        orderTrackingUrl,
      })
    );

    const result = await client.emails.send({
      from: fromEmail,
      to: customerEmail,
      subject: `Order Confirmed - ${orderNumber}`,
      html,
    });

    return { success: true, messageId: result.data?.id };
  } catch (error) {
    console.error('Failed to send order confirmation email:', error);
    return { success: false, error: String(error) };
  }
}

export async function sendOrderStatusUpdateEmail(
  customerEmail: string,
  customerName: string,
  orderNumber: string,
  status: string
) {
  const client = getResend();
  if (!client) {
    console.warn('RESEND_API_KEY not configured, skipping email notification');
    return { success: false, error: 'Email service not configured' };
  }

  const statusMessages: Record<string, string> = {
    PENDING: 'Your order has been received and is awaiting payment confirmation.',
    PAID: 'Payment confirmed! We are now preparing your order for shipment.',
    PROCESSING: 'Your order is being packed and prepared for shipment.',
    SHIPPED: 'Your order is on its way! Track your package using the link below.',
    DELIVERED: 'Your order has been delivered! Thank you for your purchase.',
    CANCELLED: 'Your order has been cancelled. Please contact support if you have questions.',
  };

  try {
    const orderTrackingUrl = `${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/orders/${orderNumber}`;
    const statusMessage = statusMessages[status] || 'Your order status has been updated.';

    const html = await render(
      OrderStatusUpdateEmail({
        orderNumber,
        customerName,
        status,
        statusMessage,
        orderTrackingUrl,
      })
    );

    const result = await client.emails.send({
      from: fromEmail,
      to: customerEmail,
      subject: `Order Update - ${orderNumber}: ${status}`,
      html,
    });

    return { success: true, messageId: result.data?.id };
  } catch (error) {
    console.error('Failed to send order status update email:', error);
    return { success: false, error: String(error) };
  }
}
