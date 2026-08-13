'use server';

import { revalidatePath } from 'next/cache';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { db } from '../lib/db';
import { createAdminSession, verifySessionToken } from '../lib/auth';
import { hashPassword, verifyPassword } from '../lib/password';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function normalizeEmail(value: string) {
  return value.trim().toLowerCase();
}

function isValidGraduationYear(value: number) {
  return Number.isInteger(value) && value >= 1950 && value <= 2100;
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
