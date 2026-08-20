'use server';

import { revalidatePath } from 'next/cache';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { db } from '../lib/db';
import { createAdminSession, verifySessionToken } from '../lib/auth';
import { hashPassword, verifyPassword } from '../lib/password';
import { validateCartItems } from '../lib/checkout';
import { syncProductSearchIndex } from '../lib/search';
import { uploadToR2 } from '../lib/storage';
import { createPaystackCheckout } from '../lib/payments';
import { sendOrderConfirmationEmail, sendOrderStatusUpdateEmail } from '../lib/email';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function normalizeEmail(value: string) {
  return value.trim().toLowerCase();
}

function isValidGraduationYear(value: number) {
  return Number.isInteger(value) && value >= 1950 && value <= 2100;
}

function generateSlug(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '') || 'item';
}

export async function registerAlumni(formData: FormData) {
  const email = normalizeEmail(String(formData.get('email') ?? ''));
  const password = String(formData.get('password') ?? '');
  const firstName = String(formData.get('firstName') ?? '').trim();
  const lastName = String(formData.get('lastName') ?? '').trim();
  const graduationYear = Number(formData.get('graduationYear'));
  const degree = String(formData.get('degree') ?? '').trim();
  const major = String(formData.get('major') ?? '').trim();

  if (!email || !EMAIL_REGEX.test(email)) {
    return { error: 'Please provide a valid email address.' };
  }

  if (password.length < 8) {
    return { error: 'Password must be at least 8 characters long.' };
  }

  if (!firstName || !lastName || !isValidGraduationYear(graduationYear)) {
    return { error: 'Please complete all required profile fields.' };
  }

  const existingUser = await db.user.findUnique({ where: { email } });
  if (existingUser) {
    return { error: 'An account already exists with that email address.' };
  }

  const passwordHash = await hashPassword(password);
  const role = email === process.env.ADMIN_EMAIL?.trim().toLowerCase() ? 'ADMIN' : 'USER';

  await db.user.create({
    data: {
      email,
      passwordHash,
      role,
      status: 'PENDING',
      profile: {
        create: {
          firstName,
          lastName,
          graduationYear,
          degree: degree || null,
          major: major || null,
        },
      },
    },
  });

  revalidatePath('/admin/verifications');
  return { success: true };
}

export async function updateVerificationStatus(userId: string, status: 'VERIFIED' | 'REJECTED') {
  await db.user.update({
    where: { id: userId },
    data: { status },
  });

  revalidatePath('/admin/verifications');
  return { success: true, status };
}

export async function validateCredentials(email: string, password: string) {
  const normalizedEmail = normalizeEmail(email);
  const user = await db.user.findUnique({ where: { email: normalizedEmail } });

  if (!user) {
    const adminEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
    const adminPassword = process.env.ADMIN_PASSWORD;

    if (!adminEmail || !adminPassword) {
      return null;
    }

    if (normalizedEmail === adminEmail && password === adminPassword) {
      return {
        id: 'admin-seed',
        email: adminEmail,
        role: 'ADMIN',
        passwordHash: '',
      } as const;
    }

    return null;
  }

  const isValidPassword = await verifyPassword(password, user.passwordHash);
  if (!isValidPassword) {
    return null;
  }

  return user;
}

export async function loginAdmin(formData: FormData) {
  const email = normalizeEmail(String(formData.get('email') ?? ''));
  const password = String(formData.get('password') ?? '');

  if (!email || !password) {
    return { error: 'Email and password are required.' };
  }

  const user = await validateCredentials(email, password);
  if (!user || user.role !== 'ADMIN') {
    return { error: 'Invalid admin credentials.' };
  }

  const session = createAdminSession(user.email);
  const cookieStore = await cookies();

  cookieStore.set('admin_session', session.token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: 60 * 60 * 12,
  });

  redirect('/admin');
}

export async function logoutAdmin() {
  const cookieStore = await cookies();
  cookieStore.delete('admin_session');
  redirect('/admin/login');
}

export async function getAuthenticatedAdmin() {
  const cookieStore = await cookies();
  const token = cookieStore.get('admin_session')?.value;

  if (!token) {
    return null;
  }

  return verifySessionToken(token);
}

export async function createOrUpdateProduct(formData: FormData) {
  const id = String(formData.get('id') ?? '').trim();
  const name = String(formData.get('name') ?? '').trim();
  const description = String(formData.get('description') ?? '').trim();
  const price = Number(formData.get('price'));
  const compareAt = Number(formData.get('compareAt') ?? 0);
  const stock = Number(formData.get('stock') ?? 0);
  const categoryId = String(formData.get('categoryId') ?? '').trim();
  const imageUrl = String(formData.get('imageUrl') ?? '').trim();
  const imageFile = formData.get('imageFile');
  const sku = String(formData.get('sku') ?? '').trim();
  const status = String(formData.get('status') ?? 'ACTIVE');

  if (!name || !categoryId || !Number.isFinite(price) || price <= 0) {
    return { success: false, error: 'Name, category, and a valid price are required.' };
  }

  let resolvedImageUrl = imageUrl || null;

  if (imageFile instanceof File && imageFile.size > 0) {
    try {
      const fileName = `${Date.now()}-${imageFile.name.replace(/[^a-zA-Z0-9.-]+/g, '-').toLowerCase()}`;
      resolvedImageUrl = await uploadToR2(fileName, Buffer.from(await imageFile.arrayBuffer()), imageFile.type || 'application/octet-stream');
    } catch (error) {
      return { success: false, error: 'Image upload failed. Please try again.' };
    }
  }

  const slug = generateSlug(name);

  const product = await db.product.upsert({
    where: { id: id || crypto.randomUUID() },
    update: {
      name,
      description,
      price,
      compareAt: compareAt > 0 ? compareAt : null,
      stock,
      sku: sku || null,
      imageUrl: resolvedImageUrl,
      categoryId,
      status: status === 'ACTIVE' ? 'ACTIVE' : 'DRAFT',
      slug,
    },
    create: {
      id: id || crypto.randomUUID(),
      name,
      description,
      price,
      compareAt: compareAt > 0 ? compareAt : null,
      stock,
      sku: sku || null,
      imageUrl: resolvedImageUrl,
      categoryId,
      status: status === 'ACTIVE' ? 'ACTIVE' : 'DRAFT',
      slug,
    },
  });

  const category = await db.category.findUnique({ where: { id: product.categoryId } });
  await syncProductSearchIndex({
    id: product.id,
    name: product.name,
    description: product.description,
    category: { name: category?.name ?? '' },
    price: Number(product.price),
    imageUrl: product.imageUrl,
  });

  revalidatePath('/admin/products');
  return { success: true, productId: product.id };
}

export async function createOrUpdateCategory(formData: FormData) {
  const id = String(formData.get('id') ?? '').trim();
  const name = String(formData.get('name') ?? '').trim();
  const description = String(formData.get('description') ?? '').trim();
  const imageUrl = String(formData.get('imageUrl') ?? '').trim();
  const imageFile = formData.get('imageFile');

  if (!name) {
    return { success: false, error: 'Category name is required.' };
  }

  let resolvedImageUrl = imageUrl || null;

  if (imageFile instanceof File && imageFile.size > 0) {
    try {
      const fileName = `${Date.now()}-${imageFile.name.replace(/[^a-zA-Z0-9.-]+/g, '-').toLowerCase()}`;
      resolvedImageUrl = await uploadToR2(fileName, Buffer.from(await imageFile.arrayBuffer()), imageFile.type || 'application/octet-stream');
    } catch (error) {
      return { success: false, error: 'Image upload failed. Please try again.' };
    }
  }

  const category = await db.category.upsert({
    where: { id: id || crypto.randomUUID() },
    update: {
      name,
      slug: generateSlug(name),
      description: description || null,
      imageUrl: resolvedImageUrl,
    },
    create: {
      id: id || crypto.randomUUID(),
      name,
      slug: generateSlug(name),
      description: description || null,
      imageUrl: resolvedImageUrl,
    },
  });

  revalidatePath('/admin/categories');
  return { success: true, categoryId: category.id };
}

export async function deleteProduct(productId: string) {
  await db.product.delete({ where: { id: productId } });
  revalidatePath('/admin/products');
  return { success: true, productId };
}

export async function deleteCategory(categoryId: string) {
  const productCount = await db.product.count({ where: { categoryId } });

  if (productCount > 0) {
    return { success: false, error: 'This category still has products attached to it.' };
  }

  await db.category.delete({ where: { id: categoryId } });
  revalidatePath('/admin/categories');
  revalidatePath('/admin/products');
  return { success: true, categoryId };
}

export async function checkoutCart(formData: FormData) {
  const customerEmail = String(formData.get('email') ?? '').trim().toLowerCase();
  const customerName = String(formData.get('name') ?? '').trim();
  const customerPhone = String(formData.get('phone') ?? '').trim();
  const rawItems = String(formData.get('items') ?? '[]');
  const parsedItems = JSON.parse(rawItems);

  if (!customerEmail || !customerName || !Array.isArray(parsedItems) || parsedItems.length === 0) {
    return { success: false, error: 'Customer details and cart items are required.' };
  }

  const productIds = parsedItems.map((item: { productId: string }) => item.productId);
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
    parsedItems.map((item: any) => ({ productId: item.productId, quantity: Number(item.quantity) || 0 })),
    normalizedProducts
  );

  if (!validation.valid) {
    return { success: false, error: validation.errors[0] };
  }

  const customer = await db.customer.upsert({
    where: { email: customerEmail },
    update: { name: customerName, phone: customerPhone || null },
    create: { name: customerName, email: customerEmail, phone: customerPhone || null },
  });

  const reference = `ORD-${Date.now()}-${crypto.randomUUID().slice(0, 8)}`;

  const payment = await createPaystackCheckout({
    email: customerEmail,
    amount: validation.total,
    reference,
  });

  if (!payment.success || !payment.authorizationUrl) {
    return { success: false, error: payment.error ?? 'Payment initialization failed.' };
  }

  const order = await db.order.create({
    data: {
      orderNumber: reference,
      subtotal: validation.total,
      shippingFee: 0,
      total: validation.total,
      customerId: customer.id,
      status: 'PENDING',
      items: {
        create: parsedItems.map((item: any) => ({
          productId: item.productId,
          quantity: Number(item.quantity),
          price: Number(item.price),
        })),
      },
    },
  });

  // Send confirmation email
  const emailItems = parsedItems.map((item: any) => ({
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

  revalidatePath('/admin/products');
  return { success: true, orderId: order.id, total: validation.total, reference, authorizationUrl: payment.authorizationUrl };
}

export async function updateOrderStatus(orderId: string, status: 'PENDING' | 'PAID' | 'PROCESSING' | 'SHIPPED' | 'DELIVERED' | 'CANCELLED') {
  const order = await db.order.update({
    where: { id: orderId },
    data: { status },
    include: { customer: true },
  });

  // Send status update email
  await sendOrderStatusUpdateEmail(
    order.customer.email,
    order.customer.name,
    order.orderNumber,
    status
  );

  revalidatePath('/admin');
  revalidatePath('/admin/orders');
  return { success: true, status };
}
