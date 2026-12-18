import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Package, CheckCircle } from 'lucide-react';
import { cartApi, getSessionId } from '../lib/cartApi';
import { orderApi } from '../lib/orderApi';
import type { CartItem } from '../types';
import { Spinner } from '../components/ui/Spinner';
import { useToast } from '../components/ui/Toast';

interface FormData {
  customer_name: string;
  customer_phone: string;
  customer_email: string;
  delivery_address: string;
  city: string;
  notes: string;
}

const INITIAL_FORM: FormData = {
  customer_name: '',
  customer_phone: '',
  customer_email: '',
  delivery_address: '',
  city: '',
  notes: '',
};

export default function CheckoutPage() {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [orderPlaced, setOrderPlaced] = useState(false);
  const [orderNumber, setOrderNumber] = useState('');
  const [form, setForm] = useState<FormData>(INITIAL_FORM);
  const [errors, setErrors] = useState<Partial<FormData>>({});

  useEffect(() => {
    document.title = 'Checkout — UrbanStyle';
    cartApi
      .getCart()
      .then((items) => {
        if (items.length === 0) navigate('/cart');
        else setCartItems(items);
      })
      .catch(() => showToast('Failed to load cart', 'error'))
      .finally(() => setLoading(false));
  }, [navigate, showToast]);

  const validate = (): boolean => {
    const newErrors: Partial<FormData> = {};
    if (!form.customer_name.trim()) newErrors.customer_name = 'Name is required';
    if (!form.customer_phone.trim()) {
      newErrors.customer_phone = 'Phone is required';
    } else if (!/^[+\d\s-]{7,15}$/.test(form.customer_phone.trim())) {
      newErrors.customer_phone = 'Enter a valid phone number';
    }
    if (form.customer_email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.customer_email)) {
      newErrors.customer_email = 'Enter a valid email address';
    }
    if (!form.delivery_address.trim()) newErrors.delivery_address = 'Address is required';
    if (!form.city.trim()) newErrors.city = 'City is required';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    setSubmitting(true);
    try {
      const order = await orderApi.create({
        customer_name: form.customer_name.trim(),
        customer_phone: form.customer_phone.trim(),
        customer_email: form.customer_email.trim() || undefined,
        delivery_address: form.delivery_address.trim(),
        city: form.city.trim(),
        notes: form.notes.trim() || undefined,
        payment_method: 'cash_on_delivery',
        session_id: getSessionId(),
        items: cartItems.map((item) => ({
          product_id: item.product_id,
          variant_id: item.variant_id,
          quantity: item.quantity,
        })),
      });

      await cartApi.clearCart();
      setOrderNumber(order.order_number);
      setOrderPlaced(true);
      showToast('Order placed successfully!', 'success');
    } catch (error) {
      console.error(error);
      showToast('Failed to place order. Please try again.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errors[name as keyof FormData]) {
      setErrors((prev) => ({ ...prev, [name]: undefined }));
    }
  };

  const subtotal = cartItems.reduce((sum, item) => sum + (item.variant?.price ?? 0) * item.quantity, 0);
  const shipping = subtotal > 200 ? 0 : 15;
  const total = subtotal + shipping;

  if (loading) {
    return (
      <div className="bg-dark-900 min-h-screen pt-[72px] flex items-center justify-center">
        <Spinner size="lg" />
      </div>
    );
  }

  // ── SUCCESS STATE ──────────────────────────────────
  if (orderPlaced) {
    return (
      <div className="bg-dark-900 min-h-screen pt-[72px]">
        <div className="max-w-2xl mx-auto px-6 py-24 text-center">
          <div className="w-20 h-20 bg-green-500/10 rounded-full flex items-center justify-center mx-auto mb-6">
            <CheckCircle className="w-10 h-10 text-green-500" />
          </div>
          <h1 className="font-display text-4xl text-dark-50 mb-4">Order Confirmed!</h1>
          <p className="text-dark-400 text-lg mb-2">
            Thank you for your order, {form.customer_name}.
          </p>
          <p className="text-dark-500 mb-8">
            Your order number is{' '}
            <span className="text-accent font-mono font-semibold">{orderNumber}</span>.
            We'll contact you at {form.customer_phone} to confirm delivery details.
          </p>
          <div className="bg-dark-950 border border-dark-800 rounded-2xl p-6 mb-8 text-left">
            <h2 className="text-dark-200 font-semibold mb-4 flex items-center gap-2">
              <Package className="w-5 h-5 text-accent" />
              What Happens Next
            </h2>
            <div className="space-y-3">
              {[
                'Your order is now pending confirmation.',
                'Our team will review and confirm your order.',
                'Your items will be packaged and shipped.',
                'Cash on delivery — pay when it arrives.',
              ].map((step, i) => (
                <div key={i} className="flex items-start gap-3">
                  <div className="w-6 h-6 rounded-full bg-accent/10 text-accent text-xs flex items-center justify-center flex-shrink-0 font-semibold mt-0.5">
                    {i + 1}
                  </div>
                  <p className="text-dark-400 text-sm">{step}</p>
                </div>
              ))}
            </div>
          </div>
          <Link
            to="/shop"
            className="inline-flex items-center gap-2 bg-accent hover:bg-accent/90 text-dark-900 font-semibold px-8 py-4 rounded-lg transition-colors"
          >
            Continue Shopping
          </Link>
        </div>
      </div>
    );
  }

  // ── CHECKOUT FORM ──────────────────────────────────
  return (
    <div className="bg-dark-900 min-h-screen pt-[72px]">
      <div className="max-w-7xl mx-auto px-6 lg:px-8 py-12">
        <Link
          to="/cart"
          className="inline-flex items-center gap-2 text-dark-400 hover:text-accent text-sm mb-8 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Cart
        </Link>

        <h1 className="font-display text-4xl text-dark-50 mb-10">Checkout</h1>

        <form onSubmit={handleSubmit} noValidate>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Form Fields */}
            <div className="lg:col-span-2 space-y-6">
              {/* Customer Info */}
              <div className="bg-dark-950 border border-dark-800 rounded-2xl p-6">
                <h2 className="font-display text-xl text-dark-50 mb-6">Customer Information</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <Field
                    label="Full Name"
                    name="customer_name"
                    type="text"
                    placeholder="John Doe"
                    value={form.customer_name}
                    onChange={handleChange}
                    error={errors.customer_name}
                    required
                  />
                  <Field
                    label="Phone Number"
                    name="customer_phone"
                    type="tel"
                    placeholder="+20 1234 567890"
                    value={form.customer_phone}
                    onChange={handleChange}
                    error={errors.customer_phone}
                    required
                  />
                  <div className="sm:col-span-2">
                    <Field
                      label="Email Address (optional)"
                      name="customer_email"
                      type="email"
                      placeholder="john@example.com"
                      value={form.customer_email}
                      onChange={handleChange}
                      error={errors.customer_email}
                    />
                  </div>
                </div>
              </div>

              {/* Shipping Address */}
              <div className="bg-dark-950 border border-dark-800 rounded-2xl p-6">
                <h2 className="font-display text-xl text-dark-50 mb-6">Shipping Address</h2>
                <div className="space-y-4">
                  <Field
                    label="Street Address"
                    name="delivery_address"
                    type="text"
                    placeholder="123 Main Street, Apt 4B"
                    value={form.delivery_address}
                    onChange={handleChange}
                    error={errors.delivery_address}
                    required
                  />
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <Field
                      label="City"
                      name="city"
                      type="text"
                      placeholder="Cairo"
                      value={form.city}
                      onChange={handleChange}
                      error={errors.city}
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-dark-200 text-sm font-medium mb-2">
                      Order Notes (optional)
                    </label>
                    <textarea
                      name="notes"
                      value={form.notes}
                      onChange={handleChange}
                      placeholder="Special instructions for delivery..."
                      rows={3}
                      className="w-full bg-dark-800 border border-dark-700 rounded-lg px-4 py-3 text-dark-100 text-sm placeholder:text-dark-500 focus:outline-none focus:border-accent transition-colors resize-none"
                    />
                  </div>
                </div>
              </div>

              {/* Payment Method */}
              <div className="bg-dark-950 border border-dark-800 rounded-2xl p-6">
                <h2 className="font-display text-xl text-dark-50 mb-4">Payment Method</h2>
                <div className="flex items-center gap-3 p-4 bg-dark-900 border border-accent/30 rounded-xl">
                  <div className="w-5 h-5 rounded-full border-2 border-accent flex items-center justify-center flex-shrink-0">
                    <div className="w-2.5 h-2.5 rounded-full bg-accent" />
                  </div>
                  <div>
                    <div className="text-dark-100 font-medium text-sm">Cash on Delivery</div>
                    <div className="text-dark-500 text-xs mt-0.5">Pay when your order arrives</div>
                  </div>
                </div>
              </div>
            </div>

            {/* Order Summary */}
            <div className="lg:col-span-1">
              <div className="bg-dark-950 border border-dark-800 rounded-2xl p-6 sticky top-24">
                <h2 className="font-display text-xl text-dark-50 mb-6">Order Summary</h2>

                <div className="space-y-3 mb-6 max-h-72 overflow-y-auto pr-1">
                  {cartItems.map((item) => (
                    <div key={item.id} className="flex gap-3">
                      <div className="w-14 h-18 flex-shrink-0 bg-dark-800 rounded-lg overflow-hidden">
                        <img
                          src={
                            item.product?.images?.[0]?.image_url ||
                            'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=100&q=80'
                          }
                          alt={item.product?.name}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-dark-200 text-sm font-medium line-clamp-1">{item.product?.name}</p>
                        <p className="text-dark-500 text-xs mt-0.5">
                          {[item.variant?.size, item.variant?.color].filter(Boolean).join(' · ')} × {item.quantity}
                        </p>
                        <p className="text-accent text-sm font-semibold mt-1">
                          ${((item.variant?.price ?? 0) * item.quantity).toFixed(2)}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="space-y-2 pt-4 border-t border-dark-800 mb-6">
                  <div className="flex justify-between text-dark-400 text-sm">
                    <span>Subtotal</span>
                    <span>${subtotal.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-dark-400 text-sm">
                    <span>Shipping</span>
                    <span>{shipping === 0 ? 'Free' : `$${shipping.toFixed(2)}`}</span>
                  </div>
                </div>

                <div className="flex justify-between items-center pt-4 border-t border-dark-800 mb-6">
                  <span className="font-semibold text-dark-50">Total</span>
                  <span className="font-display text-accent text-2xl font-bold">${total.toFixed(2)}</span>
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full bg-accent hover:bg-accent/90 text-dark-900 font-semibold px-6 py-4 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                  {submitting ? (
                    <>
                      <Spinner size="sm" />
                      Placing Order...
                    </>
                  ) : (
                    'Place Order'
                  )}
                </button>
              </div>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}

// ── Helper component ──────────────────────────────────
interface FieldProps {
  label: string;
  name: string;
  type: string;
  placeholder: string;
  value: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  error?: string;
  required?: boolean;
}

function Field({ label, name, type, placeholder, value, onChange, error, required }: FieldProps) {
  return (
    <div>
      <label htmlFor={name} className="block text-dark-200 text-sm font-medium mb-2">
        {label}
        {required && <span className="text-accent ml-1">*</span>}
      </label>
      <input
        id={name}
        name={name}
        type={type}
        placeholder={placeholder}
        value={value}
        onChange={onChange}
        required={required}
        className={`w-full bg-dark-800 border rounded-lg px-4 py-3 text-dark-100 text-sm placeholder:text-dark-500 focus:outline-none transition-colors ${
          error ? 'border-red-500 focus:border-red-400' : 'border-dark-700 focus:border-accent'
        }`}
      />
      {error && <p className="mt-1.5 text-red-400 text-xs">{error}</p>}
    </div>
  );
}
