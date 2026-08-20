'use client';

import { useState, useMemo } from 'react';
import Link from 'next/link';

type Product = {
  id: string;
  name: string;
  description: string | null;
  price: any;
  imageUrl: string | null;
  categoryId: string;
  category: { id: string; name: string };
};

type Category = {
  id: string;
  name: string;
};

type CartItem = {
  productId: string;
  name: string;
  price: number;
  quantity: number;
};

export function ProductsClient({
  initialProducts,
  categories,
}: {
  initialProducts: Product[];
  categories: Category[];
}) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [showCart, setShowCart] = useState(false);

  const filteredProducts = useMemo(() => {
    return initialProducts.filter((product) => {
      const matchesCategory = !selectedCategory || product.categoryId === selectedCategory;
      const matchesSearch = !searchQuery || 
        product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        product.description?.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesCategory && matchesSearch;
    });
  }, [initialProducts, selectedCategory, searchQuery]);

  const cartTotal = useMemo(
    () => cart.reduce((sum, item) => sum + item.price * item.quantity, 0),
    [cart]
  );

  const addToCart = (product: Product) => {
    const price = typeof product.price === 'object' ? Number(product.price.toFixed(2)) : Number(product.price);
    setCart((prev) => {
      const existing = prev.find((item) => item.productId === product.id);
      if (existing) {
        return prev.map((item) =>
          item.productId === product.id ? { ...item, quantity: item.quantity + 1 } : item
        );
      }
      return [...prev, { productId: product.id, name: product.name, price, quantity: 1 }];
    });
  };

  const removeFromCart = (productId: string) => {
    setCart((prev) => prev.filter((item) => item.productId !== productId));
  };

  const proceedToCheckout = () => {
    const cartData = encodeURIComponent(JSON.stringify(cart));
    window.location.href = `/checkout?cart=${cartData}`;
  };

  return (
    <div className="grid gap-8 lg:grid-cols-4">
      {/* Sidebar */}
      <div className="lg:col-span-1">
        <div className="sticky top-4 space-y-6 rounded-lg border border-slate-200 bg-white p-6 shadow-sm">
          {/* Search */}
          <div>
            <h3 className="mb-3 text-sm font-semibold text-slate-900">Search</h3>
            <input
              type="text"
              placeholder="Search products..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm placeholder-slate-400 focus:border-slate-500 focus:outline-none"
            />
          </div>

          {/* Categories */}
          <div>
            <h3 className="mb-3 text-sm font-semibold text-slate-900">Categories</h3>
            <div className="space-y-2">
              <button
                onClick={() => setSelectedCategory(null)}
                className={`block w-full text-left rounded-md px-3 py-2 text-sm ${
                  !selectedCategory
                    ? 'bg-sky-600 text-white font-medium'
                    : 'text-slate-700 hover:bg-slate-100'
                }`}
              >
                All Products
              </button>
              {categories.map((category) => (
                <button
                  key={category.id}
                  onClick={() => setSelectedCategory(category.id)}
                  className={`block w-full text-left rounded-md px-3 py-2 text-sm ${
                    selectedCategory === category.id
                      ? 'bg-sky-600 text-white font-medium'
                      : 'text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  {category.name}
                </button>
              ))}
            </div>
          </div>

          {/* Cart Summary */}
          <div className="border-t border-slate-200 pt-4">
            <h3 className="mb-3 text-sm font-semibold text-slate-900">
              Cart ({cart.length})
            </h3>
            {cart.length > 0 ? (
              <>
                <div className="mb-3 max-h-48 space-y-2 overflow-y-auto">
                  {cart.map((item) => (
                    <div
                      key={item.productId}
                      className="flex items-center justify-between text-xs"
                    >
                      <div className="flex-1">
                        <p className="font-medium text-slate-900">{item.name}</p>
                        <p className="text-slate-600">
                          {item.quantity} × ₦{item.price.toLocaleString()}
                        </p>
                      </div>
                      <button
                        onClick={() => removeFromCart(item.productId)}
                        className="text-red-600 hover:text-red-700"
                      >
                        ✕
                      </button>
                    </div>
                  ))}
                </div>
                <div className="border-t border-slate-200 pt-3">
                  <p className="mb-3 text-sm font-semibold text-slate-900">
                    Total: ₦{cartTotal.toLocaleString()}
                  </p>
                  <button
                    onClick={proceedToCheckout}
                    className="w-full rounded-md bg-sky-600 px-3 py-2 text-xs font-semibold text-white hover:bg-sky-700"
                  >
                    Checkout
                  </button>
                </div>
              </>
            ) : (
              <p className="text-xs text-slate-600">Your cart is empty</p>
            )}
          </div>
        </div>
      </div>

      {/* Products Grid */}
      <div className="lg:col-span-3">
        {filteredProducts.length === 0 ? (
          <div className="rounded-lg border border-slate-200 bg-white p-12 text-center">
            <p className="text-slate-600">No products found. Try adjusting your filters.</p>
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filteredProducts.map((product) => {
              const price = typeof product.price === 'object' ? Number(product.price) : Number(product.price);
              return (
                <div
                  key={product.id}
                  className="flex flex-col overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm hover:shadow-md transition-shadow"
                >
                  {/* Image */}
                  <div className="relative h-48 w-full bg-slate-100">
                    {product.imageUrl ? (
                      <img
                        src={product.imageUrl}
                        alt={product.name}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center">
                        <span className="text-slate-400">No image</span>
                      </div>
                    )}
                  </div>

                  {/* Content */}
                  <div className="flex flex-1 flex-col p-4">
                    <div className="mb-2">
                      <p className="text-xs font-medium text-sky-600">{product.category.name}</p>
                      <h3 className="mt-1 text-sm font-semibold text-slate-900 line-clamp-2">
                        {product.name}
                      </h3>
                    </div>

                    {product.description && (
                      <p className="mb-4 text-xs text-slate-600 line-clamp-2">
                        {product.description}
                      </p>
                    )}

                    <div className="mt-auto">
                      <p className="mb-3 text-lg font-bold text-slate-900">
                        ₦{price.toLocaleString()}
                      </p>
                      <button
                        onClick={() => addToCart(product)}
                        className="w-full rounded-md bg-sky-600 px-3 py-2 text-xs font-semibold text-white hover:bg-sky-700"
                      >
                        Add to Cart
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
