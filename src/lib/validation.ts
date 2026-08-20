import { z } from 'zod';

// Shared validation schemas

export const EmailSchema = z.string().email('Invalid email address');

export const PhoneSchema = z.string().min(10, 'Phone must be at least 10 digits');

export const CartItemSchema = z.object({
  productId: z.string().uuid('Invalid product ID'),
  quantity: z.number().int().min(1, 'Quantity must be at least 1').max(1000, 'Quantity too high'),
  price: z.number().positive('Price must be positive'),
});

export const CheckoutRequestSchema = z.object({
  email: EmailSchema,
  name: z.string().min(2, 'Name must be at least 2 characters').max(100, 'Name too long'),
  phone: PhoneSchema.optional(),
  items: z.array(CartItemSchema).min(1, 'At least one item required'),
});

export const PaymentVerificationSchema = z.object({
  reference: z.string().min(1, 'Reference required'),
  status: z.enum(['success', 'failed', 'pending']),
});

export const ProductSchema = z.object({
  id: z.string().uuid().optional(),
  name: z.string().min(2, 'Product name required').max(100),
  description: z.string().min(10, 'Description too short').max(1000),
  price: z.number().positive('Price must be positive'),
  stock: z.number().int().min(0, 'Stock cannot be negative').max(1000000),
  categoryId: z.string().uuid('Invalid category'),
  status: z.enum(['ACTIVE', 'INACTIVE', 'DISCONTINUED']).default('ACTIVE'),
});

export const CategorySchema = z.object({
  id: z.string().uuid().optional(),
  name: z.string().min(2, 'Category name required').max(50),
  description: z.string().max(500).optional(),
  imageUrl: z.string().url('Invalid image URL').optional(),
});

export const SearchQuerySchema = z.object({
  q: z.string().min(1, 'Search query required').max(100),
  category: z.string().uuid().optional(),
  limit: z.number().int().min(1).max(100).default(10),
  offset: z.number().int().min(0).default(0),
});

export const RegisterSchema = z.object({
  email: EmailSchema,
  password: z.string().min(8, 'Password must be at least 8 characters'),
  firstName: z.string().min(2, 'First name required'),
  lastName: z.string().min(2, 'Last name required'),
  graduationYear: z.number().int().min(1950).max(2100),
  degree: z.string().min(2, 'Degree required'),
  major: z.string().min(2, 'Major required'),
});

export const LoginSchema = z.object({
  email: EmailSchema,
  password: z.string().min(1, 'Password required'),
});

export const OrderStatusSchema = z.object({
  orderId: z.string().uuid('Invalid order ID'),
  status: z.enum(['PENDING', 'PAID', 'PROCESSING', 'SHIPPED', 'DELIVERED', 'CANCELLED']),
});

// Validation result type
export type ValidationResult<T> = 
  | { success: true; data: T }
  | { success: false; error: string; details?: Record<string, string> };

// Generic validation function
export async function validateInput<T>(schema: z.ZodType<T>, data: unknown): Promise<ValidationResult<T>> {
  try {
    const validated: T = await schema.parseAsync(data);
    return { success: true, data: validated };
  } catch (error) {
    if (error instanceof z.ZodError) {
      const details = error.issues.reduce(
        (acc, issue) => {
          const path = issue.path.join('.');
          acc[path] = issue.message;
          return acc;
        },
        {} as Record<string, string>
      );
      return { success: false, error: 'Validation failed', details };
    }
    return { success: false, error: 'Validation error' };
  }
}

// Convenience functions for common validations
export function validateCheckoutRequest(data: unknown) {
  return validateInput(CheckoutRequestSchema, data);
}

export function validateProductData(data: unknown) {
  return validateInput(ProductSchema, data);
}

export function validateCategoryData(data: unknown) {
  return validateInput(CategorySchema, data);
}

export function validateSearchQuery(data: unknown) {
  return validateInput(SearchQuerySchema, data);
}
