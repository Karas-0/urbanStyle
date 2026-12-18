import { useEffect, useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { Filter, X, ChevronDown } from 'lucide-react';
import { productApi, categoryApi } from '../lib/productApi';
import type { Product, Category } from '../types';
import { Spinner } from '../components/ui/Spinner';
import { EmptyState } from '../components/ui/EmptyState';

type ProductFilters = {
  category?: string;
  gender?: string;
  minPrice?: number;
  maxPrice?: number;
};

type SortOption = 'newest' | 'price_asc' | 'price_desc' | 'name';

export default function ShopPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [totalCount, setTotalCount] = useState(0);
  const [showMobileFilters, setShowMobileFilters] = useState(false);

  // Filter states
  const [selectedCategory, setSelectedCategory] = useState<string>(searchParams.get('category') || '');
  const [selectedGender, setSelectedGender] = useState<string>(searchParams.get('gender') || '');
  const [priceRange, setPriceRange] = useState<{ min: string; max: string }>({
    min: searchParams.get('min_price') || '',
    max: searchParams.get('max_price') || '',
  });
  const [sortBy, setSortBy] = useState<SortOption>((searchParams.get('sort') as SortOption) || 'newest');
  const [currentPage, setCurrentPage] = useState(Number(searchParams.get('page')) || 1);

  const pageSize = 12;

  useEffect(() => {
    document.title = 'Shop — UrbanStyle';
  }, []);

  // Fetch categories
  useEffect(() => {
    categoryApi.getAll().then(setCategories).catch(console.error);
  }, []);

  // Fetch products
  useEffect(() => {
    setLoading(true);
    const params: ProductFilters = {};

    if (selectedCategory) params.category = selectedCategory;
    if (selectedGender) params.gender = selectedGender;
    if (priceRange.min) params.minPrice = Number(priceRange.min);
    if (priceRange.max) params.maxPrice = Number(priceRange.max);

    productApi
      .getAll(params)
      .then((products) => {
        // Client-side sort
        let sorted = [...products];
        if (sortBy === 'price_asc') sorted.sort((a, b) => a.price - b.price);
        else if (sortBy === 'price_desc') sorted.sort((a, b) => b.price - a.price);
        else if (sortBy === 'name') sorted.sort((a, b) => a.name.localeCompare(b.name));

        setTotalCount(sorted.length);

        // Client-side pagination
        const start = (currentPage - 1) * pageSize;
        setProducts(sorted.slice(start, start + pageSize));
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [selectedCategory, selectedGender, priceRange, sortBy, currentPage]);

  // Update URL params
  useEffect(() => {
    const params: any = {};
    if (selectedCategory) params.category = selectedCategory;
    if (selectedGender) params.gender = selectedGender;
    if (priceRange.min) params.min_price = priceRange.min;
    if (priceRange.max) params.max_price = priceRange.max;
    if (sortBy !== 'newest') params.sort = sortBy;
    if (currentPage > 1) params.page = currentPage.toString();

    setSearchParams(params);
  }, [selectedCategory, selectedGender, priceRange, sortBy, currentPage, setSearchParams]);

  const handleClearFilters = () => {
    setSelectedCategory('');
    setSelectedGender('');
    setPriceRange({ min: '', max: '' });
    setSortBy('newest');
    setCurrentPage(1);
  };

  const totalPages = Math.ceil(totalCount / pageSize);

  const FiltersSidebar = () => (
    <div className="space-y-6">
      {/* Category Filter */}
      <div>
        <h3 className="text-dark-50 font-semibold text-sm mb-3">Category</h3>
        <div className="space-y-2">
          <label className="flex items-center gap-2 cursor-pointer group">
            <input
              type="radio"
              name="category"
              checked={selectedCategory === ''}
              onChange={() => setSelectedCategory('')}
              className="w-4 h-4 text-accent border-dark-700 focus:ring-accent focus:ring-offset-dark-900"
            />
            <span className="text-dark-400 text-sm group-hover:text-dark-200">All</span>
          </label>
          {categories.map((cat) => (
            <label key={cat.id} className="flex items-center gap-2 cursor-pointer group">
              <input
                type="radio"
                name="category"
                checked={selectedCategory === cat.id}
                onChange={() => setSelectedCategory(cat.id)}
                className="w-4 h-4 text-accent border-dark-700 focus:ring-accent focus:ring-offset-dark-900"
              />
              <span className="text-dark-400 text-sm group-hover:text-dark-200">{cat.name}</span>
            </label>
          ))}
        </div>
      </div>

      {/* Gender Filter */}
      <div className="pt-6 border-t border-dark-800">
        <h3 className="text-dark-50 font-semibold text-sm mb-3">Gender</h3>
        <div className="space-y-2">
          {['', 'women', 'men', 'unisex'].map((gender) => (
            <label key={gender} className="flex items-center gap-2 cursor-pointer group">
              <input
                type="radio"
                name="gender"
                checked={selectedGender === gender}
                onChange={() => setSelectedGender(gender)}
                className="w-4 h-4 text-accent border-dark-700 focus:ring-accent focus:ring-offset-dark-900"
              />
              <span className="text-dark-400 text-sm group-hover:text-dark-200 capitalize">
                {gender || 'All'}
              </span>
            </label>
          ))}
        </div>
      </div>

      {/* Price Range */}
      <div className="pt-6 border-t border-dark-800">
        <h3 className="text-dark-50 font-semibold text-sm mb-3">Price Range</h3>
        <div className="flex items-center gap-2">
          <input
            type="number"
            placeholder="Min"
            value={priceRange.min}
            onChange={(e) => setPriceRange({ ...priceRange, min: e.target.value })}
            className="w-full bg-dark-800 border border-dark-700 rounded-lg px-3 py-2 text-dark-100 text-sm focus:outline-none focus:border-accent"
          />
          <span className="text-dark-500">—</span>
          <input
            type="number"
            placeholder="Max"
            value={priceRange.max}
            onChange={(e) => setPriceRange({ ...priceRange, max: e.target.value })}
            className="w-full bg-dark-800 border border-dark-700 rounded-lg px-3 py-2 text-dark-100 text-sm focus:outline-none focus:border-accent"
          />
        </div>
      </div>

      {/* Clear Filters */}
      {(selectedCategory || selectedGender || priceRange.min || priceRange.max) && (
        <button
          onClick={handleClearFilters}
          className="w-full text-accent hover:text-accent/80 text-sm font-medium py-2 transition-colors"
        >
          Clear All Filters
        </button>
      )}
    </div>
  );

  return (
    <div className="bg-dark-900 min-h-screen pt-[72px]">
      <div className="max-w-7xl mx-auto px-6 lg:px-8 py-12">
        {/* Header */}
        <div className="mb-8">
          <h1 className="font-display text-4xl text-dark-50 mb-2">Shop Collection</h1>
          <p className="text-dark-400">
            {totalCount} {totalCount === 1 ? 'product' : 'products'}
          </p>
        </div>

        {/* Mobile Filter Button */}
        <div className="lg:hidden mb-6">
          <button
            onClick={() => setShowMobileFilters(!showMobileFilters)}
            className="flex items-center gap-2 bg-dark-800 border border-dark-700 hover:border-accent/40 text-dark-200 px-4 py-2.5 rounded-lg transition-colors"
          >
            <Filter className="w-4 h-4" />
            Filters
          </button>
        </div>

        <div className="flex gap-8">
          {/* Filters Sidebar - Desktop */}
          <aside className="hidden lg:block w-64 flex-shrink-0">
            <div className="sticky top-24 bg-dark-950 border border-dark-800 rounded-2xl p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="font-display text-xl text-dark-50">Filters</h2>
              </div>
              <FiltersSidebar />
            </div>
          </aside>

          {/* Mobile Filters Overlay */}
          {showMobileFilters && (
            <div className="lg:hidden fixed inset-0 z-50 bg-dark-900/95 backdrop-blur-sm">
              <div className="bg-dark-950 h-full overflow-y-auto">
                <div className="sticky top-0 bg-dark-950 border-b border-dark-800 px-6 py-4 flex items-center justify-between">
                  <h2 className="font-display text-xl text-dark-50">Filters</h2>
                  <button
                    onClick={() => setShowMobileFilters(false)}
                    className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-dark-800 transition-colors"
                  >
                    <X className="w-5 h-5 text-dark-400" />
                  </button>
                </div>
                <div className="p-6">
                  <FiltersSidebar />
                </div>
              </div>
            </div>
          )}

          {/* Products Grid */}
          <div className="flex-1">
            {/* Sort Bar */}
            <div className="flex items-center justify-between mb-6">
              <div className="relative">
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as SortOption)}
                  className="appearance-none bg-dark-800 border border-dark-700 text-dark-200 text-sm rounded-lg pl-4 pr-10 py-2.5 focus:outline-none focus:border-accent cursor-pointer"
                >
                  <option value="newest">Newest First</option>
                  <option value="price_asc">Price: Low to High</option>
                  <option value="price_desc">Price: High to Low</option>
                  <option value="name">Name: A to Z</option>
                </select>
                <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-dark-400 pointer-events-none" />
              </div>
            </div>

            {/* Loading State */}
            {loading && (
              <div className="flex items-center justify-center py-20">
                <Spinner size="lg" />
              </div>
            )}

            {/* Empty State */}
            {!loading && products.length === 0 && (
              <EmptyState
                title="No products found"
                message="Try adjusting your filters or check back later for new arrivals."
              />
            )}

            {/* Products Grid */}
            {!loading && products.length > 0 && (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {products.map((product) => (
                    <Link
                      key={product.id}
                      to={`/products/${product.id}`}
                      className="group bg-dark-950 border border-dark-800 hover:border-accent/30 rounded-2xl overflow-hidden transition-all"
                    >
                      <div className="relative aspect-[3/4] bg-dark-800 overflow-hidden">
                        <img
                          src={
                            product.images?.[0]?.image_url ||
                            'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=600&q=80'
                          }
                          alt={product.name}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                          loading="lazy"
                        />
                        {!product.is_available && (
                          <div className="absolute top-4 right-4 bg-dark-900/90 backdrop-blur-sm text-dark-400 text-xs font-medium px-3 py-1.5 rounded-full">
                            Out of Stock
                          </div>
                        )}
                      </div>
                      <div className="p-5">
                        <h3 className="text-dark-50 font-medium mb-1 group-hover:text-accent transition-colors">
                          {product.name}
                        </h3>
                        <p className="text-dark-500 text-sm mb-3 line-clamp-2">{product.description}</p>
                        <div className="flex items-center justify-between">
                          <span className="text-accent font-semibold">${product.price.toFixed(2)}</span>
                          {product.original_price && product.original_price > product.price && (
                            <span className="text-dark-600 text-sm line-through">${product.original_price.toFixed(2)}</span>
                          )}
                        </div>
                      </div>
                    </Link>
                  ))}
                </div>

                {/* Pagination */}
                {totalPages > 1 && (
                  <div className="flex items-center justify-center gap-2 mt-12">
                    <button
                      onClick={() => setCurrentPage(currentPage - 1)}
                      disabled={currentPage === 1}
                      className="px-4 py-2 bg-dark-800 border border-dark-700 hover:border-accent/40 text-dark-200 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      Previous
                    </button>
                    <div className="flex items-center gap-1">
                      {Array.from({ length: Math.min(totalPages, 5) }, (_, i) => {
                        let pageNum: number;
                        if (totalPages <= 5) {
                          pageNum = i + 1;
                        } else if (currentPage <= 3) {
                          pageNum = i + 1;
                        } else if (currentPage >= totalPages - 2) {
                          pageNum = totalPages - 4 + i;
                        } else {
                          pageNum = currentPage - 2 + i;
                        }
                        return (
                          <button
                            key={pageNum}
                            onClick={() => setCurrentPage(pageNum)}
                            className={`w-10 h-10 rounded-lg transition-colors ${currentPage === pageNum
                              ? 'bg-accent text-dark-900 font-semibold'
                              : 'bg-dark-800 border border-dark-700 hover:border-accent/40 text-dark-200'
                              }`}
                          >
                            {pageNum}
                          </button>
                        );
                      })}
                    </div>
                    <button
                      onClick={() => setCurrentPage(currentPage + 1)}
                      disabled={currentPage === totalPages}
                      className="px-4 py-2 bg-dark-800 border border-dark-700 hover:border-accent/40 text-dark-200 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      Next
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
