import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Trash2, Minus, Plus, ArrowRight, ShoppingBag } from 'lucide-react';
import { cartApi } from '../lib/cartApi';
import type { CartItem } from '../types';
import { Spinner } from '../components/ui/Spinner';
import { useToast } from '../components/ui/Toast';
import { EmptyState } from '../components/ui/EmptyState';

export default function CartPage() {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState<string | null>(null);

  useEffect(() => {
    document.title = 'Shopping Cart — UrbanStyle';
    loadCart();
  }, []);

  const loadCart = () => {
    setLoading(true);
    cartApi
      .getCart()
      .then(setCartItems)
      .catch((err) => {
        console.error(err);
        showToast('Failed to load cart', 'error');
      })
      .finally(() => setLoading(false));
  };

  const handleUpdateQuantity = async (itemId: string, newQuantity: number) => {
    if (newQuantity < 1) return;

    setUpdating(itemId);
    try {
      await cartApi.updateQuantity(itemId, newQuantity);
      setCartItems((prev) =>
        prev.map((item) => (item.id === itemId ? { ...item, quantity: newQuantity } : item))
      );
      showToast('Cart updated', 'success');
    } catch (error) {
      console.error(error);
      showToast('Failed to update quantity', 'error');
    } finally {
      setUpdating(null);
    }
  };

  const handleRemoveItem = async (itemId: string) => {
    setUpdating(itemId);
    try {
      await cartApi.removeItem(itemId);
      setCartItems((prev) => prev.filter((item) => item.id !== itemId));
      showToast('Item removed from cart', 'success');
    } catch (error) {
      console.error(error);
      showToast('Failed to remove item', 'error');
    } finally {
      setUpdating(null);
    }
  };

  const subtotal = cartItems.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
  const shipping = subtotal > 200 ? 0 : 15;
  const total = subtotal + shipping;

  if (loading) {
    return (
      <div className="bg-dark-900 min-h-screen pt-[72px] flex items-center justify-center">
        <Spinner size="lg" />
      </div>
    );
  }

  if (cartItems.length === 0) {
    return (
      <div className="bg-dark-900 min-h-screen pt-[72px]">
        <div className="max-w-7xl mx-auto px-6 lg:px-8 py-12">
          <EmptyState
            icon={ShoppingBag}
            title="Your cart is empty"
            message="Start shopping and add items to your cart."
            action={
              <Link
                to="/shop"
                className="inline-flex items-center gap-2 bg-accent hover:bg-accent/90 text-dark-900 font-semibold px-6 py-3 rounded-lg transition-colors"
              >
                Shop Collection <ArrowRight className="w-4 h-4" />
              </Link>
            }
          />
        </div>
      </div>
    );
  }

  return (
    <div className="bg-dark-900 min-h-screen pt-[72px]">
      <div className="max-w-7xl mx-auto px-6 lg:px-8 py-12">
        <h1 className="font-display text-4xl text-dark-50 mb-8">Shopping Cart</h1>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Cart Items */}
          <div className="lg:col-span-2 space-y-4">
            {cartItems.map((item) => (
              <div
                key={item.id}
                className="bg-dark-950 border border-dark-800 rounded-2xl p-6 flex gap-6"
              >
                {/* Product Image */}
                <Link
                  to={`/products/${item.product.id}`}
                  className="flex-shrink-0 w-24 h-32 bg-dark-800 rounded-lg overflow-hidden"
                >
                  <img
                    src={
                      item.product.images?.[0]?.image_url ||
                      'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=200&q=80'
                    }
                    alt={item.product.name}
                    className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                  />
                </Link>

                {/* Product Info */}
                <div className="flex-1 min-w-0">
                  <Link
                    to={`/products/${item.product.id}`}
                    className="font-medium text-dark-50 hover:text-accent transition-colors mb-1 block"
                  >
                    {item.product.name}
                  </Link>
                  <div className="text-dark-500 text-sm space-y-1 mb-4">
                    {item.variant.size && (
                      <div>
                        Size: <span className="text-dark-400">{item.variant.size}</span>
                      </div>
                    )}
                    {item.variant.color && (
                      <div>
                        Color: <span className="text-dark-400 capitalize">{item.variant.color}</span>
                      </div>
                    )}
                    {item.variant.stock_quantity <= 5 && (
                      <div className="text-orange-400 text-xs font-medium">
                        Only {item.variant.stock_quantity} left
                      </div>
                    )}
                  </div>

                  {/* Quantity Controls & Price */}
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <button
                        onClick={() => handleUpdateQuantity(item.id, item.quantity - 1)}
                        disabled={item.quantity <= 1 || updating === item.id}
                        className="w-8 h-8 flex items-center justify-center bg-dark-800 border border-dark-700 hover:border-accent/40 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        <Minus className="w-4 h-4 text-dark-200" />
                      </button>
                      <span className="text-dark-200 font-medium w-8 text-center">{item.quantity}</span>
                      <button
                        onClick={() => handleUpdateQuantity(item.id, item.quantity + 1)}
                        disabled={item.quantity >= item.variant.stock_quantity || updating === item.id}
                        className="w-8 h-8 flex items-center justify-center bg-dark-800 border border-dark-700 hover:border-accent/40 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        <Plus className="w-4 h-4 text-dark-200" />
                      </button>
                    </div>

                    <div className="flex items-center gap-4">
                      <span className="text-accent font-semibold text-lg">
                        ${(item.product.price * item.quantity).toFixed(2)}
                      </span>
                      <button
                        onClick={() => handleRemoveItem(item.id)}
                        disabled={updating === item.id}
                        className="text-dark-500 hover:text-red-400 transition-colors disabled:opacity-50"
                      >
                        {updating === item.id ? <Spinner size="sm" /> : <Trash2 className="w-5 h-5" />}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Order Summary */}
          <div className="lg:col-span-1">
            <div className="bg-dark-950 border border-dark-800 rounded-2xl p-6 sticky top-24">
              <h2 className="font-display text-xl text-dark-50 mb-6">Order Summary</h2>

              <div className="space-y-3 mb-6">
                <div className="flex items-center justify-between text-dark-400">
                  <span>Subtotal ({cartItems.length} items)</span>
                  <span>${subtotal.toFixed(2)}</span>
                </div>
                <div className="flex items-center justify-between text-dark-400">
                  <span>Shipping</span>
                  <span>{shipping === 0 ? 'Free' : `$${shipping.toFixed(2)}`}</span>
                </div>
                {shipping > 0 && subtotal < 200 && (
                  <div className="text-xs text-dark-500 bg-dark-900 rounded-lg px-3 py-2">
                    Add ${(200 - subtotal).toFixed(2)} more for free shipping
                  </div>
                )}
              </div>

              <div className="pt-4 border-t border-dark-800 mb-6">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-dark-50 text-lg">Total</span>
                  <span className="font-display text-accent text-2xl font-bold">${total.toFixed(2)}</span>
                </div>
              </div>

              <button
                onClick={() => navigate('/checkout')}
                className="w-full bg-accent hover:bg-accent/90 text-dark-900 font-semibold px-6 py-4 rounded-lg transition-colors flex items-center justify-center gap-2"
              >
                Proceed to Checkout <ArrowRight className="w-5 h-5" />
              </button>

              <Link
                to="/shop"
                className="block text-center text-dark-400 hover:text-accent text-sm mt-4 transition-colors"
              >
                Continue Shopping
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
