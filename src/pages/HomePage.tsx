import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ChevronRight, ShoppingBag, Heart } from 'lucide-react';
import { productApi } from '../lib/productApi';
import type { Product } from '../types';

// Static hero images (bundled with the app)
import heroMan from '../assets/hero-man.jpg';
import saleBanner from '../assets/sale-banner.jpg';

// 4 hero category cards
const HERO_CATEGORIES = [
  {
    label: "Men's Fashion",
    img: 'https://images.unsplash.com/photo-1617137968427-85924c800a22?w=600&q=80&fit=crop&crop=top',
    href: '/shop?gender=men',
  },
  {
    label: "Women's Fashion",
    img: 'https://images.unsplash.com/photo-1469334031218-e382a71b716b?w=600&q=80&fit=crop&crop=top',
    href: '/shop?gender=women',
  },
  {
    label: 'Shoes',
    img: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600&q=80&fit=crop',
    href: '/shop?category=sneakers',
  },
  {
    label: 'Accessories',
    img: 'https://images.unsplash.com/photo-1627123424574-724758594e93?w=600&q=80&fit=crop',
    href: '/shop?category=accessories',
  },
];

// All 10 categories with unique images
const ALL_CATEGORIES = [
  {
    label: 'T-Shirts',
    img: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=400&q=80&fit=crop',
    href: '/shop?category=t-shirts',
    gender: 'Men',
  },
  {
    label: 'Shirts',
    img: 'https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?w=400&q=80&fit=crop',
    href: '/shop?category=shirts',
    gender: 'Men',
  },
  {
    label: 'Trousers',
    img: 'https://images.unsplash.com/photo-1473966968600-fa801b869a1a?w=400&q=80&fit=crop',
    href: '/shop?category=trousers',
    gender: 'Men',
  },
  {
    label: 'Jackets',
    img: 'https://images.unsplash.com/photo-1591047139829-d91aecb6caea?w=400&q=80&fit=crop',
    href: '/shop?category=jackets',
    gender: 'Men',
  },
  {
    label: 'Dresses',
    img: 'https://images.unsplash.com/photo-1515372039744-b8f02a3ae446?w=400&q=80&fit=crop&crop=top',
    href: '/shop?category=dresses',
    gender: 'Women',
  },
  {
    label: 'Tops',
    img: 'https://images.unsplash.com/photo-1485462537746-965f33f7f6a7?w=400&q=80&fit=crop&crop=top',
    href: '/shop?category=tops',
    gender: 'Women',
  },
  {
    label: 'Skirts',
    img: 'https://images.unsplash.com/photo-1583496661160-fb5886a0aaaa?w=400&q=80&fit=crop&crop=top',
    href: '/shop?category=skirts',
    gender: 'Women',
  },
  {
    label: 'Coats',
    img: 'https://images.unsplash.com/photo-1548624313-0396c75e4b1a?w=400&q=80&fit=crop&crop=top',
    href: '/shop?category=coats',
    gender: 'Women',
  },
  {
    label: 'Sneakers',
    img: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=400&q=80&fit=crop',
    href: '/shop?category=sneakers',
    gender: 'Unisex',
  },
  {
    label: 'Accessories',
    img: 'https://images.unsplash.com/photo-1627123424574-724758594e93?w=400&q=80&fit=crop',
    href: '/shop?category=accessories',
    gender: 'Unisex',
  },
];

export default function HomePage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [heroSlide, setHeroSlide] = useState(0);

  useEffect(() => {
    document.title = 'UrbanStyle — Contemporary Fashion Store';
  }, []);

  useEffect(() => {
    productApi
      .getFeatured()
      .then((p) => setProducts(p.slice(0, 5)))
      .catch(() => { })
      .finally(() => setLoading(false));
  }, []);

  // Auto-advance hero slides
  useEffect(() => {
    const id = setInterval(() => setHeroSlide((s) => (s + 1) % 3), 5000);
    return () => clearInterval(id);
  }, []);

  const heroSlides = [
    { tag: 'New Collection', title: 'Elevate Your', accent: 'Style', sub: 'Discover the latest trends in fashion and express your unique style.' },
    { tag: 'Summer 2027', title: 'Modern &', accent: 'Minimal', sub: 'Clean lines and timeless silhouettes for the contemporary wardrobe.' },
    { tag: 'Premium Quality', title: 'Crafted for', accent: 'You', sub: 'Every piece selected for quality, comfort and lasting elegance.' },
  ];

  const current = heroSlides[heroSlide];

  return (
    <div className="bg-[#F8F7F5] min-h-screen">

      {/* ── ANNOUNCEMENT BAR ────────────────────────────────── */}
      <div className="bg-dark-900 text-dark-200 text-xs py-2.5">
        <div className="max-w-7xl mx-auto px-6 flex items-center justify-between">
          <span className="flex items-center gap-2">
            <ShoppingBag className="w-3.5 h-3.5 text-accent" />
            Free Shipping on orders over $100
          </span>
          <span className="hidden sm:flex items-center gap-2">
            <span className="text-accent font-semibold">Get 20% Off</span> on New Collection
          </span>
        </div>
      </div>

      {/* ── HERO ────────────────────────────────────────────── */}
      <section className="bg-[#F0EDE8] relative overflow-hidden min-h-[500px] md:min-h-[580px] flex items-center">
        {/* Background image (right side) */}
        <div className="absolute inset-0 flex justify-end">
          <img
            src={heroMan}
            alt="UrbanStyle hero"
            className="h-full w-auto max-w-[55%] object-cover object-top opacity-90"
          />
          {/* Gradient fade left */}
          <div className="absolute inset-0 bg-gradient-to-r from-[#F0EDE8] via-[#F0EDE8]/80 to-transparent" />
        </div>

        <div className="relative z-10 max-w-7xl mx-auto px-6 lg:px-8 w-full pt-20 pb-16">
          <div className="max-w-lg">
            {/* Tag */}
            <p className="text-accent text-xs tracking-[0.25em] uppercase font-semibold mb-4">
              {current.tag}
            </p>

            {/* Headline */}
            <h1 className="font-display text-5xl sm:text-6xl lg:text-7xl leading-[1.0] text-dark-900 mb-2">
              {current.title}
            </h1>
            <h1 className="font-display text-5xl sm:text-6xl lg:text-7xl leading-[1.0] text-accent mb-6">
              {current.accent}
            </h1>

            <p className="text-dark-500 text-sm sm:text-base leading-relaxed mb-8 max-w-sm">
              {current.sub}
            </p>

            <Link
              to="/shop"
              className="inline-flex items-center gap-2 bg-dark-900 hover:bg-dark-800 text-white font-semibold text-sm px-7 py-3.5 rounded-full transition-colors"
            >
              Shop the Collection <ArrowRight className="w-4 h-4" />
            </Link>

            {/* Slide indicators */}
            <div className="flex items-center gap-3 mt-10">
              {heroSlides.map((_, i) => (
                <button
                  key={i}
                  onClick={() => setHeroSlide(i)}
                  className={`transition-all rounded-full ${i === heroSlide
                    ? 'w-8 h-2 bg-accent'
                    : 'w-2 h-2 bg-dark-300'
                    }`}
                  aria-label={`Slide ${i + 1}`}
                />
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── CATEGORY CARDS ──────────────────────────────────── */}
      <section className="max-w-7xl mx-auto px-6 lg:px-8 py-10">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {HERO_CATEGORIES.map(({ label, img, href }) => (
            <Link
              key={label}
              to={href}
              className="group relative bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition-shadow"
            >
              <div className="aspect-[4/3] overflow-hidden">
                <img
                  src={img}
                  alt={label}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  loading="lazy"
                />
                <div className="absolute inset-0 bg-dark-900/20 group-hover:bg-dark-900/10 transition-colors" />
              </div>
              <div className="absolute bottom-0 inset-x-0 flex items-center justify-between bg-white/90 backdrop-blur-sm px-4 py-3">
                <span className="font-semibold text-dark-900 text-sm">{label}</span>
                <div className="w-7 h-7 rounded-full bg-dark-900 flex items-center justify-center flex-shrink-0">
                  <ChevronRight className="w-3.5 h-3.5 text-white" />
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* ── ALL CATEGORIES ──────────────────────────────────── */}
      <section className="bg-white py-12">
        <div className="max-w-7xl mx-auto px-6 lg:px-8">
          <div className="flex items-center justify-between mb-6">
            <h2 className="font-display text-2xl text-dark-900 font-bold">Browse by Category</h2>
            <Link to="/shop" className="text-accent text-sm font-semibold flex items-center gap-1 hover:gap-2 transition-all">
              View All <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4">
            {ALL_CATEGORIES.map(({ label, img, href, gender }) => (
              <Link
                key={label}
                to={href}
                className="group flex flex-col items-center text-center"
              >
                <div className="w-full aspect-square rounded-2xl overflow-hidden bg-gray-50 mb-3">
                  <img
                    src={img}
                    alt={label}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                    loading="lazy"
                  />
                </div>
                <span className="font-semibold text-dark-900 text-sm group-hover:text-accent transition-colors">
                  {label}
                </span>
                <span className="text-dark-400 text-xs mt-0.5">{gender}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ── BEST SELLING PRODUCTS ───────────────────────────── */}
      <section className="max-w-7xl mx-auto px-6 lg:px-8 pb-14">
        <div className="flex items-center justify-between mb-6">
          <h2 className="font-display text-2xl text-dark-900 font-bold">
            Best Selling Products
          </h2>
          <Link
            to="/shop"
            className="text-accent text-sm font-semibold flex items-center gap-1 hover:gap-2 transition-all"
          >
            View All Products <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-6 gap-5">
          {/* Product grid — 5 products + sale banner */}
          <div className="lg:col-span-5 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
            {loading
              ? Array.from({ length: 5 }).map((_, i) => (
                <div key={i} className="bg-white rounded-xl overflow-hidden animate-pulse">
                  <div className="aspect-[3/4] bg-gray-100" />
                  <div className="p-3 space-y-2">
                    <div className="h-3 bg-gray-100 rounded w-3/4" />
                    <div className="h-3 bg-gray-100 rounded w-1/2" />
                  </div>
                </div>
              ))
              : products.map((product) => (
                <Link
                  key={product.id}
                  to={`/products/${product.id}`}
                  className="group bg-white rounded-xl overflow-hidden hover:shadow-md transition-shadow"
                >
                  <div className="relative aspect-[3/4] bg-gray-50 overflow-hidden">
                    <img
                      src={
                        product.images?.find(i => i.is_primary)?.image_url ||
                        product.images?.[0]?.image_url ||
                        'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=400&q=80'
                      }
                      alt={product.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      loading="lazy"
                    />
                    {/* Badges */}
                    {product.original_price && product.original_price > product.price && (
                      <div className="absolute top-2 left-2 bg-accent text-dark-900 text-[10px] font-bold px-2 py-0.5 rounded-full">
                        {Math.round(((product.original_price - product.price) / product.original_price) * 100)}% OFF
                      </div>
                    )}
                    {product.is_featured && !product.original_price && (
                      <div className="absolute top-2 left-2 bg-blue-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full">
                        New
                      </div>
                    )}
                    {/* Wishlist */}
                    <button
                      onClick={(e) => e.preventDefault()}
                      className="absolute top-2 right-2 w-7 h-7 bg-white/90 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity hover:bg-white"
                      aria-label="Add to wishlist"
                    >
                      <Heart className="w-3.5 h-3.5 text-dark-600" />
                    </button>
                  </div>
                  <div className="p-3">
                    <h3 className="text-dark-800 text-sm font-medium line-clamp-1 mb-1">
                      {product.name}
                    </h3>
                    <div className="flex items-center gap-2">
                      <span className="text-dark-900 font-bold text-sm">
                        ${product.price.toFixed(2)}
                      </span>
                      {product.original_price && product.original_price > product.price && (
                        <span className="text-dark-400 text-xs line-through">
                          ${product.original_price.toFixed(2)}
                        </span>
                      )}
                    </div>
                  </div>
                </Link>
              ))}
          </div>

          {/* Sale Banner */}
          <div className="lg:col-span-1">
            <Link
              to="/shop"
              className="group relative h-full min-h-[280px] lg:min-h-0 rounded-2xl overflow-hidden flex flex-col justify-end bg-dark-900 block"
            >
              <img
                src={saleBanner}
                alt="Season Sale"
                className="absolute inset-0 w-full h-full object-cover opacity-50 group-hover:opacity-60 transition-opacity duration-500"
                loading="lazy"
              />
              <div className="relative z-10 p-5">
                <p className="text-white/70 text-xs font-medium uppercase tracking-widest mb-1">
                  Limited Time
                </p>
                <h3 className="font-display text-white text-2xl font-bold leading-tight mb-1">
                  Season
                </h3>
                <h3 className="font-display text-white text-2xl font-bold leading-tight mb-3">
                  Sale
                </h3>
                <p className="text-white/80 text-sm mb-1">Up to</p>
                <p className="font-display text-accent text-4xl font-bold leading-none mb-4">
                  50% <span className="text-white text-2xl">OFF</span>
                </p>
                <div className="inline-flex items-center gap-2 bg-accent hover:bg-accent/90 text-dark-900 font-semibold text-xs px-4 py-2.5 rounded-full transition-colors">
                  Shop Now <ArrowRight className="w-3.5 h-3.5" />
                </div>
              </div>
            </Link>
          </div>
        </div>
      </section>

      {/* ── WHY CHOOSE US ───────────────────────────────────── */}
      <section className="bg-dark-900 py-14">
        <div className="max-w-7xl mx-auto px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
            {[
              { value: '500+', label: 'New Arrivals' },
              { value: 'Free', label: 'Shipping $100+' },
              { value: '30d', label: 'Easy Returns' },
              { value: '24/7', label: 'Support' },
            ].map(({ value, label }) => (
              <div key={label}>
                <div className="font-display text-accent text-3xl font-bold mb-1">{value}</div>
                <div className="text-dark-400 text-sm">{label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

    </div>
  );
}
