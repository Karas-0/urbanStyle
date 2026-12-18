import { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { ArrowLeft, Minus, Plus, CheckCircle2 } from 'lucide-react';
import { PageSpinner, Spinner } from '../components/ui/Spinner';
import { dishApi } from '../lib/dishApi';
import { orderApi } from '../lib/orderApi';
import type { Dish, OrderWithItems } from '../types';

const schema = z.object({
  customer_name: z.string().min(2, 'Name must be at least 2 characters'),
  customer_phone: z.string().regex(/^\+?[0-9\s\-()]{7,20}$/, 'Enter a valid phone number'),
  delivery_address: z.string().min(10, 'Please enter your full address'),
  notes: z.string().optional(),
  quantity: z.number().int().min(1, 'Minimum 1').max(20, 'Maximum 20 per order'),
});

type FormValues = z.infer<typeof schema>;

export default function OrderPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [dish, setDish] = useState<Dish | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState<OrderWithItems | null>(null);
  const [fetchError, setFetchError] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const { register, handleSubmit, watch, setValue, formState: { errors } } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { quantity: 1 },
  });

  const quantity = watch('quantity');

  useEffect(() => {
    if (dish) {
      document.title = `Order ${dish.name} — Savoria`;
    } else {
      document.title = 'Place Order — Savoria';
    }
  }, [dish]);

  useEffect(() => {
    if (!id) { setLoading(false); return; }
    dishApi.getById(id)
      .then(setDish)
      .catch(() => setFetchError('Dish not found'))
      .finally(() => setLoading(false));
  }, [id]);

  const onSubmit = async (values: FormValues) => {
    if (!dish || !id) return;
    setSubmitting(true);
    setSubmitError(null);
    try {
      const order = await orderApi.create({ ...values, dish_id: id });
      setSubmitted(order);
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : 'Order failed. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <PageSpinner />;

  if (!dish || fetchError === 'Dish not found') {
    return (
      <div className="bg-[#0A0A0A] min-h-screen pt-[72px] md:pt-20 flex items-center justify-center px-5">
        <div className="text-center">
          <h2 className="font-display text-3xl text-[#F5F5F5] mb-4">Dish not found</h2>
          <Link to="/menu" className="text-[#C9A050] underline text-sm">Return to Menu</Link>
        </div>
      </div>
    );
  }

  if (!dish.is_available) {
    return (
      <div className="bg-[#0A0A0A] min-h-screen pt-[72px] md:pt-20 flex items-center justify-center px-5">
        <div className="text-center">
          <h2 className="font-display text-3xl text-[#F5F5F5] mb-3">Currently Unavailable</h2>
          <p className="text-[#6B6B6B] mb-6 text-sm">This dish is not available for ordering at the moment.</p>
          <Link to={`/menu/${id}`} className="text-[#C9A050] underline text-sm">Back to Dish</Link>
        </div>
      </div>
    );
  }

  if (submitted) {
    return (
      <div className="bg-[#0A0A0A] min-h-screen pt-[72px] md:pt-20 flex items-center justify-center px-5">
        <div className="max-w-md w-full text-center">
          <div className="w-16 h-16 bg-[#C9A050]/10 border border-[#C9A050]/20 rounded-full flex items-center justify-center mx-auto mb-6">
            <CheckCircle2 className="w-8 h-8 text-[#C9A050]" />
          </div>
          <h2 className="font-display text-3xl sm:text-4xl text-[#F5F5F5] mb-3">Order Placed</h2>
          <p className="text-[#6B6B6B] mb-8 text-sm sm:text-base">
            Your order for <span className="text-[#C9A050]">{dish.name}</span> has been received.
            We'll be in touch at your provided phone number.
          </p>
          <div className="bg-[#111111] border border-[#2A2A2A] rounded-xl p-5 text-left mb-8">
            <div className="text-[#C9A050] text-xs tracking-widest uppercase font-medium mb-4">Order Summary</div>
            <div className="space-y-2.5 text-sm">
              <Row label="Order ID" value={`${submitted.id.slice(0, 8)}…`} mono />
              <Row label="Dish" value={dish.name} />
              <Row label="Quantity" value={String(submitted.order_items[0]?.quantity ?? quantity)} />
              <div className="flex justify-between border-t border-[#2A2A2A] pt-2.5 mt-2.5 font-semibold">
                <span className="text-[#6B6B6B]">Total</span>
                <span className="text-[#C9A050]">${submitted.total_price.toFixed(2)}</span>
              </div>
            </div>
          </div>
          <div className="flex gap-3 justify-center">
            <Link to="/menu" className="border border-[#3A3A3A] text-[#9A9A9A] hover:text-[#F5F5F5] px-5 py-2.5 rounded-lg text-sm transition-colors">
              Back to Menu
            </Link>
            <Link to="/" className="bg-[#C9A050] text-[#0A0A0A] font-semibold px-5 py-2.5 rounded-lg text-sm">
              Home
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const total = dish.price * quantity;

  return (
    <div className="bg-[#0A0A0A] min-h-screen pt-[72px] md:pt-20">
      <div className="max-w-5xl mx-auto px-5 sm:px-6 lg:px-8 py-8 sm:py-12">

        <button
          onClick={() => navigate(-1)}
          className="inline-flex items-center gap-2 text-[#6B6B6B] hover:text-[#C9A050] text-sm mb-8 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" /> Back
        </button>

        {/* On mobile: summary stacks on top, form below.
            On lg: 3-col form | 2-col summary side-by-side. */}
        <div className="flex flex-col-reverse lg:grid lg:grid-cols-5 gap-8 lg:gap-10">

          {/* FORM — full-width on mobile, 3 cols on desktop */}
          <form onSubmit={handleSubmit(onSubmit)} className="lg:col-span-3 space-y-5">
            <div>
              <p className="text-[#C9A050] text-xs tracking-[0.3em] uppercase font-medium mb-2">Order Details</p>
              <h1 className="font-display text-3xl sm:text-4xl text-[#F5F5F5]">Place Your Order</h1>
            </div>

            <Field label="Full Name" error={errors.customer_name?.message}>
              <input {...register('customer_name')} placeholder="John Smith" className={iCls(!!errors.customer_name)} />
            </Field>

            <Field label="Phone Number" error={errors.customer_phone?.message}>
              <input {...register('customer_phone')} placeholder="+1 (555) 000-0000" className={iCls(!!errors.customer_phone)} />
            </Field>

            <Field label="Delivery Address" error={errors.delivery_address?.message}>
              <textarea
                {...register('delivery_address')}
                rows={3}
                placeholder="123 Main Street, City, Postcode"
                className={`${iCls(!!errors.delivery_address)} resize-none`}
              />
            </Field>

            <Field label="Quantity" error={errors.quantity?.message}>
              <div className="flex items-center gap-4">
                <button
                  type="button"
                  onClick={() => setValue('quantity', Math.max(1, quantity - 1))}
                  className="w-10 h-10 rounded-lg border border-[#3A3A3A] text-[#9A9A9A] hover:text-[#F5F5F5] hover:border-[#C9A050]/40 flex items-center justify-center transition-colors"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="text-[#F5F5F5] text-xl font-semibold w-8 text-center tabular-nums">{quantity}</span>
                <button
                  type="button"
                  onClick={() => setValue('quantity', Math.min(20, quantity + 1))}
                  className="w-10 h-10 rounded-lg border border-[#3A3A3A] text-[#9A9A9A] hover:text-[#F5F5F5] hover:border-[#C9A050]/40 flex items-center justify-center transition-colors"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
            </Field>

            <Field label="Additional Notes (optional)" error={undefined}>
              <textarea
                {...register('notes')}
                rows={2}
                placeholder="Allergies, special requests..."
                className={`${iCls(false)} resize-none`}
              />
            </Field>

            {submitError && (
              <p className="text-red-400 text-sm bg-red-500/5 border border-red-500/20 rounded-lg px-4 py-3">
                {submitError}
              </p>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full flex items-center justify-center gap-3 bg-[#C9A050] hover:bg-[#B8903D] disabled:opacity-50 text-[#0A0A0A] font-semibold py-4 rounded-lg transition-colors text-base"
            >
              {submitting ? <Spinner size="sm" /> : null}
              {submitting ? 'Placing Order…' : `Confirm Order — $${total.toFixed(2)}`}
            </button>
          </form>

          {/* SUMMARY — full-width on mobile (above form), 2 cols sticky on desktop */}
          <div className="lg:col-span-2">
            <div className="bg-[#111111] border border-[#2A2A2A] rounded-xl overflow-hidden lg:sticky lg:top-28">
              {dish.image_url && (
                <img
                  src={dish.image_url}
                  alt={dish.name}
                  className="w-full h-44 sm:h-52 object-cover"
                  loading="lazy"
                />
              )}
              <div className="p-5 sm:p-6">
                {dish.category?.name && (
                  <div className="text-[#C9A050] text-xs tracking-widest uppercase font-medium mb-1">
                    {dish.category.name}
                  </div>
                )}
                <h2 className="font-display text-xl sm:text-2xl text-[#F5F5F5] mb-2">{dish.name}</h2>
                <p className="text-[#6B6B6B] text-sm leading-relaxed mb-5 line-clamp-3">
                  {dish.description}
                </p>
                <div className="border-t border-[#2A2A2A] pt-5 space-y-3 text-sm">
                  <div className="flex justify-between text-[#6B6B6B]">
                    <span>Unit price</span>
                    <span className="text-[#9A9A9A]">${dish.price.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-[#6B6B6B]">
                    <span>Quantity</span>
                    <span className="text-[#9A9A9A]">× {quantity}</span>
                  </div>
                  <div className="flex justify-between font-semibold text-base border-t border-[#2A2A2A] pt-3">
                    <span className="text-[#9A9A9A]">Total</span>
                    <span className="text-[#C9A050]">${total.toFixed(2)}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}

function iCls(hasError: boolean) {
  return `w-full bg-[#1A1A1A] border ${hasError ? 'border-red-500/50 focus:border-red-500' : 'border-[#2A2A2A] focus:border-[#C9A050]/40'
    } rounded-lg px-4 py-3 text-[#F5F5F5] placeholder-[#4A4A4A] outline-none transition-colors text-sm`;
}

function Field({ label, error, children }: { label: string; error?: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="block text-sm font-medium text-[#9A9A9A] mb-2">{label}</label>
      {children}
      {error && <p className="mt-1.5 text-red-400 text-xs">{error}</p>}
    </div>
  );
}

function Row({ label, value, mono }: { label: string; value: string; mono?: boolean }) {
  return (
    <div className="flex justify-between gap-4">
      <span className="text-[#6B6B6B]">{label}</span>
      <span className={`text-[#9A9A9A] ${mono ? 'font-mono text-xs' : ''}`}>{value}</span>
    </div>
  );
}
