import { useEffect, useState, useMemo, useRef } from 'react';
import { Link } from 'react-router-dom';
import { Search, SlidersHorizontal, X, Star, UtensilsCrossed } from 'lucide-react';
import { DishCard } from '../components/dish/DishCard';
import { PageSpinner } from '../components/ui/Spinner';
import { EmptyState } from '../components/ui/EmptyState';
import { ErrorState } from '../components/ui/ErrorState';
import { dishApi, categoryApi } from '../lib/dishApi';
import type { Dish, Category } from '../types';

type SortOption = 'default' | 'price_asc' | 'price_desc' | 'name';

export default function MenuPage() {
  const [dishes, setDishes] = useState<Dish[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [featuredOnly, setFeaturedOnly] = useState(false);
  const [sort, setSort] = useState<SortOption>('default');

  const fetchRef = useRef<() => void>(() => { });

  useEffect(() => {
    document.title = 'Menu — Savoria Restaurant';
  }, []);

  useEffect(() => {
    let cancelled = false;
    async function fetchData() {
      setLoading(true);
      setError(null);
      try {
        const [d, c] = await Promise.all([dishApi.getAll(), categoryApi.getAll()]);
        if (!cancelled) { setDishes(d); setCategories(c); }
      } catch (err) {
        if (!cancelled) setError(err instanceof Error ? err.message : 'Failed to load menu.');
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    fetchRef.current = fetchData;
    fetchData();
    return () => { cancelled = true; };
  }, []);

  const handleRetry = () => fetchRef.current();

  const filtered = useMemo(() => {
    let result = [...dishes];
    if (featuredOnly) result = result.filter((d) => d.is_featured);
    if (selectedCategory) result = result.filter((d) => d.category_id === selectedCategory);
    if (search.trim()) {
      const q = search.toLowerCase();
      result = result.filter(
        (d) => d.name.toLowerCase().includes(q) || d.description.toLowerCase().includes(q)
      );
    }
    switch (sort) {
      case 'price_asc': result.sort((a, b) => a.price - b.price); break;
      case 'price_desc': result.sort((a, b) => b.price - a.price); break;
      case 'name': result.sort((a, b) => a.name.localeCompare(b.name)); break;
    }
    return result;
  }, [dishes, search, selectedCategory, featuredOnly, sort]);

  const hasFilters = !!(search || selectedCategory || featuredOnly || sort !== 'default');

  const clearFilters = () => {
    setSearch('');
    setSelectedCategory('');
    setFeaturedOnly(false);
    setSort('default');
  };

  if (loading) return <PageSpinner />;

  return (
    <div className="bg-[#0A0A0A] min-h-screen pt-[72px] md:pt-20">

      {/* Page header */}
      <section className="border-b border-[#1E1E1E] py-10 sm:py-16">
        <div className="max-w-7xl mx-auto px-5 sm:px-6 lg:px-8">
          <p className="text-[#C9A050] text-xs tracking-[0.3em] uppercase font-medium mb-3">
            Our Offerings
          </p>
          <h1 className="font-display text-4xl sm:text-5xl md:text-6xl text-[#F5F5F5]">The Menu</h1>
        </div>
      </section>

      {/* Filters bar — sticky, scrollable on mobile */}
      <section className="sticky top-[72px] md:top-20 z-30 bg-[#0A0A0A]/98 backdrop-blur-md border-b border-[#1E1E1E]">
        <div className="max-w-7xl mx-auto px-5 sm:px-6 lg:px-8 py-3 sm:py-4">

          {/* Row 1 on mobile: search full-width */}
          <div className="relative mb-3 sm:hidden">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#6B6B6B]" />
            <input
              type="search"
              placeholder="Search dishes..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-[#1A1A1A] border border-[#2A2A2A] focus:border-[#C9A050]/40 rounded-lg pl-9 pr-4 py-2.5 text-sm text-[#F5F5F5] placeholder-[#4A4A4A] outline-none transition-colors"
            />
          </div>

          {/* Row 2 on mobile: scrollable chips row */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1 sm:flex-wrap sm:gap-3 sm:overflow-visible sm:pb-0">

            {/* Search — desktop only in this row */}
            <div className="relative hidden sm:flex flex-1 min-w-[180px] max-w-xs">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#6B6B6B]" />
              <input
                type="search"
                placeholder="Search dishes..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full bg-[#1A1A1A] border border-[#2A2A2A] focus:border-[#C9A050]/40 rounded-lg pl-9 pr-4 py-2.5 text-sm text-[#F5F5F5] placeholder-[#4A4A4A] outline-none transition-colors"
              />
            </div>

            {/* Category */}
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="flex-shrink-0 bg-[#1A1A1A] border border-[#2A2A2A] focus:border-[#C9A050]/40 rounded-lg px-3 sm:px-4 py-2.5 text-sm text-[#F5F5F5] outline-none transition-colors"
            >
              <option value="">All Categories</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>

            {/* Sort */}
            <div className="flex items-center gap-1.5 flex-shrink-0">
              <SlidersHorizontal className="w-3.5 h-3.5 text-[#6B6B6B] hidden sm:block" />
              <select
                value={sort}
                onChange={(e) => setSort(e.target.value as SortOption)}
                className="bg-[#1A1A1A] border border-[#2A2A2A] focus:border-[#C9A050]/40 rounded-lg px-3 sm:px-4 py-2.5 text-sm text-[#F5F5F5] outline-none transition-colors"
              >
                <option value="default">Sort</option>
                <option value="price_asc">Price ↑</option>
                <option value="price_desc">Price ↓</option>
                <option value="name">A–Z</option>
              </select>
            </div>

            {/* Featured toggle */}
            <button
              onClick={() => setFeaturedOnly(!featuredOnly)}
              className={`flex-shrink-0 inline-flex items-center gap-1.5 px-3 sm:px-4 py-2.5 rounded-lg text-sm font-medium border transition-all whitespace-nowrap ${featuredOnly
                ? 'bg-[#C9A050]/10 border-[#C9A050]/30 text-[#C9A050]'
                : 'bg-transparent border-[#2A2A2A] text-[#6B6B6B] hover:text-[#F5F5F5]'
                }`}
            >
              <Star className="w-3.5 h-3.5" fill={featuredOnly ? 'currentColor' : 'none'} />
              <span className="hidden xs:inline">Featured</span>
            </button>

            {/* Clear */}
            {hasFilters && (
              <button
                onClick={clearFilters}
                className="flex-shrink-0 inline-flex items-center gap-1 text-sm text-[#6B6B6B] hover:text-red-400 transition-colors whitespace-nowrap"
              >
                <X className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Clear</span>
              </button>
            )}

            <span className="ml-auto flex-shrink-0 text-[#3A3A3A] text-xs sm:text-sm whitespace-nowrap">
              {filtered.length} {filtered.length === 1 ? 'dish' : 'dishes'}
            </span>
          </div>
        </div>
      </section>

      {/* Results */}
      <section className="max-w-7xl mx-auto px-5 sm:px-6 lg:px-8 py-8 sm:py-12">
        {error ? (
          <ErrorState title="Could not load menu" message={error} onRetry={handleRetry} />
        ) : filtered.length === 0 ? (
          <EmptyState
            icon={<UtensilsCrossed className="w-14 h-14" />}
            title={hasFilters ? 'No dishes match your filters' : 'No dishes available'}
            description={
              hasFilters
                ? 'Try adjusting or clearing your filters to see more results.'
                : 'The menu is being updated. Check back soon.'
            }
            action={
              hasFilters ? (
                <button
                  onClick={clearFilters}
                  className="text-sm text-[#C9A050] border border-[#C9A050]/30 hover:border-[#C9A050]/60 px-5 py-2.5 rounded-lg transition-colors"
                >
                  Clear all filters
                </button>
              ) : (
                <Link to="/" className="text-sm text-[#C9A050] border border-[#C9A050]/30 hover:border-[#C9A050]/60 px-5 py-2.5 rounded-lg transition-colors">
                  Back to Home
                </Link>
              )
            }
          />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
            {filtered.map((dish) => <DishCard key={dish.id} dish={dish} />)}
          </div>
        )}
      </section>
    </div>
  );
}
