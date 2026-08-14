export type CartItemInput = {
  productId: string;
  quantity: number;
};

export type CartProduct = {
  id: string;
  price: number;
  stock: number;
};

export type CartValidationResult = {
  valid: boolean;
  total: number;
  errors: string[];
};

export async function validateCartItems(
  cartItems: CartItemInput[],
  products: CartProduct[]
): Promise<CartValidationResult> {
  const errors: string[] = [];
  const productMap = new Map(products.map((product) => [product.id, product]));

  let total = 0;

  for (const item of cartItems) {
    const product = productMap.get(item.productId);

    if (!product) {
      errors.push(`Product ${item.productId} is no longer available.`);
      continue;
    }

    if (!Number.isInteger(item.quantity) || item.quantity <= 0) {
      errors.push(`Quantity for product ${product.id} must be a positive integer.`);
      continue;
    }

    if (item.quantity > product.stock) {
      errors.push(`Only ${product.stock} units available for ${product.id}.`);
      continue;
    }

    total += product.price * item.quantity;
  }

  return {
    valid: errors.length === 0,
    total,
    errors,
  };
}
