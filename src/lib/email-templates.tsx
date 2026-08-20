import {
  Body,
  Button,
  Container,
  Head,
  Hr,
  Html,
  Link,
  Preview,
  Row,
  Section,
  Text,
} from '@react-email/components';

interface OrderConfirmationEmailProps {
  orderNumber: string;
  customerName: string;
  total: number;
  items: Array<{ name: string; quantity: number; price: number }>;
  orderTrackingUrl: string;
}

export function OrderConfirmationEmail({
  orderNumber,
  customerName,
  total,
  items,
  orderTrackingUrl,
}: OrderConfirmationEmailProps) {
  return (
    <Html>
      <Head />
      <Preview>Order {orderNumber} confirmed - Track your purchase</Preview>
      <Body style={main}>
        <Container style={container}>
          <Section style={box}>
            <Text style={heading}>Order Confirmed!</Text>
            <Text style={paragraph}>
              Hi {customerName},
            </Text>
            <Text style={paragraph}>
              Thank you for your order. We've received your purchase and are preparing it for shipment.
            </Text>

            <Section style={orderDetailsSection}>
              <Text style={subheading}>Order Details</Text>
              <Text style={orderNumber as any}>Reference: {orderNumber}</Text>
              
              <table style={table}>
                <tbody>
                  {items.map((item, index) => (
                    <tr key={index}>
                      <td style={tableCell}>{item.name}</td>
                      <td style={tableCell}>×{item.quantity}</td>
                      <td style={tableCell}>₦{item.price.toLocaleString()}</td>
                    </tr>
                  ))}
                  <tr>
                    <td colSpan={2} style={tableCell}>
                      <strong>Total</strong>
                    </td>
                    <td style={tableCell}>
                      <strong>₦{total.toLocaleString()}</strong>
                    </td>
                  </tr>
                </tbody>
              </table>
            </Section>

            <Section style={ctaSection}>
              <Button style={button} href={orderTrackingUrl}>
                Track Your Order
              </Button>
            </Section>

            <Hr style={hr} />
            
            <Text style={footer}>
              If you have any questions, please reply to this email or contact our support team.
            </Text>
            <Text style={footer}>
              © {new Date().getFullYear()} Casi-Check. All rights reserved.
            </Text>
          </Section>
        </Container>
      </Body>
    </Html>
  );
}

interface OrderStatusUpdateEmailProps {
  orderNumber: string;
  customerName: string;
  status: string;
  statusMessage: string;
  orderTrackingUrl: string;
}

export function OrderStatusUpdateEmail({
  orderNumber,
  customerName,
  status,
  statusMessage,
  orderTrackingUrl,
}: OrderStatusUpdateEmailProps) {
  return (
    <Html>
      <Head />
      <Preview>Order {orderNumber} - Status Update: {status}</Preview>
      <Body style={main}>
        <Container style={container}>
          <Section style={box}>
            <Text style={heading}>Order Status Update</Text>
            <Text style={paragraph}>
              Hi {customerName},
            </Text>
            <Text style={paragraph}>
              Your order {orderNumber} has been updated.
            </Text>

            <Section style={statusBox}>
              <Text style={statusLabel}>{status}</Text>
              <Text style={statusMessage as any}>{statusMessage}</Text>
            </Section>

            <Section style={ctaSection}>
              <Button style={button} href={orderTrackingUrl}>
                View Order Details
              </Button>
            </Section>

            <Hr style={hr} />
            
            <Text style={footer}>
              Track your shipment and view order details by clicking the button above.
            </Text>
            <Text style={footer}>
              © {new Date().getFullYear()} Casi-Check. All rights reserved.
            </Text>
          </Section>
        </Container>
      </Body>
    </Html>
  );
}

// Styles
const main = {
  backgroundColor: '#f9fafb',
  fontFamily:
    '-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,"Helvetica Neue",Ubuntu,sans-serif',
};

const container = {
  backgroundColor: '#ffffff',
  margin: '0 auto',
  padding: '20px 0 48px',
  marginBottom: '64px',
};

const box = {
  padding: '0 48px',
};

const heading = {
  fontSize: '32px',
  lineHeight: '1.3',
  fontWeight: '700',
  color: '#1e293b',
  margin: '16px 0',
};

const subheading = {
  fontSize: '16px',
  lineHeight: '1.4',
  fontWeight: '600',
  color: '#334155',
  margin: '12px 0 8px 0',
};

const paragraph = {
  fontSize: '14px',
  lineHeight: '1.5',
  color: '#475569',
  margin: '0 0 16px 0',
};

const orderDetailsSection = {
  marginTop: '24px',
  marginBottom: '24px',
};

const orderNumber = {
  fontSize: '12px',
  color: '#64748b',
  marginBottom: '12px',
  fontFamily: 'monospace',
};

const table = {
  width: '100%',
  borderCollapse: 'collapse' as const,
  marginBottom: '12px',
};

const tableCell = {
  padding: '8px 0',
  borderBottom: '1px solid #e2e8f0',
  fontSize: '14px',
  color: '#334155',
};

const statusBox = {
  backgroundColor: '#f0f9ff',
  border: '1px solid #0284c7',
  borderRadius: '8px',
  padding: '16px',
  marginTop: '16px',
  marginBottom: '16px',
};

const statusLabel = {
  fontSize: '16px',
  fontWeight: '600',
  color: '#0284c7',
  margin: '0 0 8px 0',
};

const statusMessage = {
  fontSize: '14px',
  color: '#334155',
  margin: '0',
};

const ctaSection = {
  marginTop: '24px',
  marginBottom: '24px',
};

const button = {
  backgroundColor: '#0f172a',
  borderRadius: '4px',
  color: '#fff',
  fontSize: '14px',
  fontWeight: '600',
  padding: '12px 24px',
  textDecoration: 'none',
  textAlign: 'center' as const,
  display: 'inline-block',
};

const hr = {
  borderColor: '#e2e8f0',
  margin: '24px 0',
};

const footer = {
  color: '#64748b',
  fontSize: '12px',
  lineHeight: '1.4',
  margin: '0 0 8px 0',
};
