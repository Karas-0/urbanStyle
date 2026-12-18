import { useEffect, useState, useRef } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { ArrowLeft, ShoppingBag, Star, Tag, AlertCircle, Utensils, UtensilsCrossed } from 'lucide-react';
import { PageSpinner } from '../components/ui/Spinner';
import { EmptyState } from '../components/ui/EmptyState';
import { ErrorState } from '../components/ui/ErrorState';
import { dishApi } from '../lib/dishApi';
import type { Dish } from '../types';

export default function DishDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [dish, setDish] = useState<Dish | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchRef = useRef<() => void>(() => { });

  useEffect(() => {
    if (dish) {
      document.title = `${dish.name} — Savoria Menu`;
    } else {
      document.title = 'Dish Details — Savoria Menu';
    }
  }, [dish]);

  useEffect(() => {
    if (!id) { setNotFound(true); setLoading(false); return; }

    let cancelled = false;

    async function fetchData() {
      setLoading(true);
      setError(null);
      setNotFound(false);
      try {
        const data = await dishApi.getById(id!);
        if (!cancelled) setDish(data);
      } catch (err) {
        if (cancelled) return;
        const msg = err instanceof Error ? err.message : '';
        if (msg.toLowerCase().includes('not found') || msg.includes('404')) {
          setNotFound(true);
        } else {
          setError(msg || 'Failed to load dish.');
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    fetchRef.current = fetchData;
    fetchData();

    return () => { cancelled = true; };
  }, [id]);

  const handleRetry = () => fetchRef.current();

  if (loading) return <PageSpinner />;

  if (notFound) {
    return (
      <div className="bg-[#0A0A0A] min-h-screen pt-20 flex items-center justify-center">
        <EmptyState
          icon={<UtensilsCrossed className="w-16 h-16" />}
          title="Dish Not Found"
          description="This dish doesn't exist or has been removed from our menu."
          action={
            <Link to="/menu" className="inline-flex items-center gap-2 bg-[#C9A050] text-[#0A0A0A] font-semibold px-6 py-3 rounded-lg">
              <ArrowLeft className="w-4 h-4" /> Back to Menu
            </Link>
          }
        />
      </div>
    );
  }

  if (error || !dish) {
    return (
      <div className="bg-[#0A0A0A] min-h-screen pt-20 flex items-center justify-center">
        <ErrorState
          title="Could not load dish"
          message={error ?? 'An unexpected error occurred. Please try again.'}
          onRetry={handleRetry}
        />
      </div>
    );
  }

  return (
    <div className="bg-[#0A0A0A] min-h-screen pt-20">
      <div className="max-w-7xl mx-auto px-6 lg:px-8 py-12">
        <button
          onClick={() => navigate(-1)}
          className="inline-flex items-center gap-2 text-[#6B6B6B] hover:text-[#C9A050] text-sm mb-10 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Menu
        </button>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-14 items-start">
          {/* Image */}
          <div className="relative">
            <div className="aspect-square rounded-xl overflow-hidden bg-[#1A1A1A]">
              {dish.image_url ? (
                <img src={dish.image_url} alt={dish.name} className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full flex items-center justify-center">
                  <span className="text-7xl opacity-10">🍽</span>
                </div>
              )}
            </div>
            <div className="absolute inset-0 rounded-xl ring-1 ring-inset ring-[#C9A050]/10" />
            {dish.is_featured && (
              <div className="absolute top-4 left-4 flex items-center gap-1 bg-[#C9A050] text-[#0A0A0A] text-xs font-semibold px-3 py-1.5 rounded-full">
                <Star className="w-3 h-3" fill="currentColor" />
                Chef's Selection
              </div>
            )}
          </div>

          {/* Details */}
          <div className="lg:py-4">
            {dish.category && (
              <div className="inline-flex items-center gap-2 text-[#C9A050] text-xs tracking-widest uppercase font-medium mb-4">
                <Tag className="w-3.5 h-3.5" />
                {dish.category.name}
              </div>
            )}
            <h1 className="font-display text-4xl md:text-5xl text-[#F5F5F5] leading-tight mb-4">
              {dish.name}
            </h1>
            <div className="text-3xl text-[#C9A050] font-semibold mb-6">
              ${dish.price.toFixed(2)}
            </div>
            <p className="text-[#6B6B6B] leading-relaxed text-base mb-8">{dish.description}</p>

            <div className={`inline-flex items-center gap-2 text-sm px-4 py-2 rounded-lg border mb-8 ${dish.is_available
              ? 'bg-emerald-500/5 border-emerald-500/20 text-emerald-400'
              : 'bg-red-500/5 border-red-500/20 text-red-400'
              }`}>
              <span className={`w-2 h-2 rounded-full ${dish.is_available ? 'bg-emerald-400' : 'bg-red-400'}`} />
              {dish.is_available ? 'Available Now' : 'Currently Unavailable'}
            </div>

            {dish.ingredients && (
              <div className="bg-[#111111] border border-[#2A2A2A] rounded-xl p-5 mb-8">
                <div className="flex items-center gap-2 text-[#C9A050] text-xs tracking-widest uppercase font-medium mb-3">
                  <Utensils className="w-3.5 h-3.5" />
                  Ingredients
                </div>
                <p className="text-[#6B6B6B] text-sm leading-relaxed">{dish.ingredients}</p>
              </div>
            )}

            {dish.is_available ? (
              <Link
                to={`/order/${dish.id}`}
                className="inline-flex items-center gap-3 bg-[#C9A050] hover:bg-[#B8903D] text-[#0A0A0A] font-semibold px-8 py-4 rounded-lg transition-colors text-base w-full justify-center sm:w-auto"
              >
                <ShoppingBag className="w-5 h-5" />
                Order Now
              </Link>
            ) : (
              <div className="flex items-center gap-3 text-[#4A4A4A] border border-[#2A2A2A] px-8 py-4 rounded-lg">
                <AlertCircle className="w-5 h-5" />
                <span className="font-medium">Currently unavailable</span>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
