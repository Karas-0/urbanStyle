import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, ShoppingCart, Minus, Plus, Check } from 'lucide-react';
import { productApi } from '../lib/productApi';
import { cartApi } from '../lib/cartApi';
import type { ProductWithDetails, ProductVariant } from '../types';
import { Spinner } from '../components/ui/Spinner';
import { useToast } from '../components/ui/Toast';

export default function ProductDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { showToast } = useToast();
  const [product, setProduct] = useState<ProductWithDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedVariant, setSelectedVariant] = useState<ProductVariant | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [addingToCart, setAddingToCart] = useState(false);

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    productApi
      .getById(id)
      .then((data: ProductWithDetails) => {
        setProduct(data);
        const firstAvailable = data.variants.find((v: ProductVariant) => v.stock_quantity > 0);
        if (firstAvailable) {
          setSelectedVariant(firstAvailable);
        } else if (data.variants.length > 0) {
          setSelectedVariant(data.variants[0]);
        }
      })
      .catch((err: Error) => {
        console.error(err);
        showToast('Failed to load product', 'error');
      })
      .finally(() => setLoading(false));
  }, [id, showToast]);

  useEffect(() => {
    if (product) {
      document.title = `${product.name} — UrbanStyle`;
    }
  }, [product]);

  const handleAddToCart = async () => {
    if (!selectedVariant || !product) {
      showToast('Please select a variant', 'error');
      return;
    }

    if (selectedVariant.stock_quantity === 0) {
      showToast('This variant is out of stock', 'error');
      return;
    }

    if (quantity > selectedVariant.stock_quantity) {
      showToast(`Only ${selectedVariant.stock_quantity} items available`, 'error');
      return;
    }

    setAddingToCart(true);
    try {
      await cartApi.addToCart({
        product_id: product.id,
        variant_id: selectedVariant.id,
        quantity,
      });
      showToast('Added to cart', 'success');
    } catch (error) {
      console.error(error);
      showToast('Failed to add to cart', 'error');
    } finally {
      setAddingToCart(false);
    }
  };

  if (loading) {
    return (
      <div className="bg-dark-900 min-h-screen pt-[72px] flex items-center justify-center">
        <Spinner size="lg" />
      </div>
    );
  }

  if (!product) {
    return (
      <div className="bg-dark-900 min-h-screen pt-[72px]">
        <div className="max-w-7xl mx-auto px-6 lg:px-8 py-12 text-center">
          <h1 className="font-display text-3xl text-dark-50 mb-4">Product Not Found</h1>
          <Link to="/shop" className="text-accent hover:underline">
            Back to Shop
          </Link>
        </div>
      </div>
    );
  }

  // Extract unique sizes and colors
  const uniqueSizes = Array.from(new Set(product.variants.map((v) => v.size).filter(Boolean)));
  const uniqueColors = Array.from(new Set(product.variants.map((v) => v.color).filter(Boolean)));

  const selectedSize = selectedVariant?.size || '';
  const selectedColor = selectedVariant?.color || '';

  const handleSizeChange = (size: string) => {
    const variant = product.variants.find((v) => v.size === size && v.color === selectedColor);
    if (variant) {
      setSelectedVariant(variant);
      setQuantity(1);
    }
  };

  const handleColorChange = (color: string) => {
    const variant = product.variants.find((v) => v.color === color && v.size === selectedSize);
    if (variant) {
      setSelectedVariant(variant);
      setQuantity(1);
    }
  };

  return (
    <div className="bg-dark-900 min-h-screen pt-[72px]">
      <div className="max-w-7xl mx-auto px-6 lg:px-8 py-12">
        {/* Back Button */}
        <Link
          to="/shop"
          className="inline-flex items-center gap-2 text-dark-400 hover:text-accent text-sm mb-8 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Shop
        </Link>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          {/* Images Gallery */}
          <div>
            {/* Main Image */}
            <div className="relative aspect-[3/4] bg-dark-800 rounded-2xl overflow-hidden mb-4">
              <img
                src={
                  product.images[currentImageIndex]?.image_url ||
                  'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=800&q=80'
                }
                alt={product.name}
                className="w-full h-full object-cover"
              />
            </div>

            {/* Thumbnails */}
            {product.images.length > 1 && (
              <div className="grid grid-cols-4 gap-3">
                {product.images.map((img, idx) => (
                  <button
                    key={img.id}
                    onClick={() => setCurrentImageIndex(idx)}
                    className={`aspect-square rounded-lg overflow-hidden border-2 transition-all ${idx === currentImageIndex ? 'border-accent' : 'border-dark-800 hover:border-dark-700'
                      }`}
                  >
                    <img src={img.image_url} alt="" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Product Info */}
          <div>
            <h1 className="font-display text-4xl text-dark-50 mb-3">{product.name}</h1>
            <p className="text-dark-400 text-lg mb-6">{product.description}</p>

            <div className="flex items-baseline gap-3 mb-8">
              <span className="text-accent font-display text-3xl font-bold">
                ${product.price.toFixed(2)}
              </span>
              {product.original_price && product.original_price > product.price && (
                <span className="text-dark-500 text-lg line-through">
                  ${product.original_price.toFixed(2)}
                </span>
              )}
              {selectedVariant && selectedVariant.stock_quantity > 0 && selectedVariant.stock_quantity <= 5 && (
                <span className="text-sm text-orange-400">Only {selectedVariant.stock_quantity} left</span>
              )}
            </div>

            {/* Size Selector */}
            {uniqueSizes.length > 0 && (
              <div className="mb-6">
                <label className="text-dark-200 text-sm font-medium mb-3 block">
                  Size: <span className="text-accent">{selectedSize || 'Select'}</span>
                </label>
                <div className="flex flex-wrap gap-2">
                  {uniqueSizes.map((size) => {
                    const variant = product.variants.find((v) => v.size === size && v.color === selectedColor);
                    const isAvailable = variant && variant.stock_quantity > 0;
                    const isSelected = selectedSize === size;

                    return (
                      <button
                        key={size}
                        onClick={() => handleSizeChange(size)}
                        disabled={!isAvailable}
                        className={`min-w-[60px] px-4 py-2.5 rounded-lg border-2 font-medium text-sm transition-all ${isSelected
                          ? 'border-accent bg-accent/10 text-accent'
                          : isAvailable
                            ? 'border-dark-700 hover:border-accent/40 text-dark-200'
                            : 'border-dark-800 text-dark-600 cursor-not-allowed line-through'
                          }`}
                      >
                        {size}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Color Selector */}
            {uniqueColors.length > 0 && (
              <div className="mb-8">
                <label className="text-dark-200 text-sm font-medium mb-3 block">
                  Color: <span className="text-accent capitalize">{selectedColor || 'Select'}</span>
                </label>
                <div className="flex flex-wrap gap-2">
                  {uniqueColors.map((color) => {
                    const variant = product.variants.find((v) => v.color === color && v.size === selectedSize);
                    const isAvailable = variant && variant.stock_quantity > 0;
                    const isSelected = selectedColor === color;

                    return (
                      <button
                        key={color}
                        onClick={() => handleColorChange(color)}
                        disabled={!isAvailable}
                        className={`px-5 py-2.5 rounded-lg border-2 font-medium text-sm transition-all capitalize ${isSelected
                          ? 'border-accent bg-accent/10 text-accent'
                          : isAvailable
                            ? 'border-dark-700 hover:border-accent/40 text-dark-200'
                            : 'border-dark-800 text-dark-600 cursor-not-allowed line-through'
                          }`}
                      >
                        {isSelected && <Check className="inline w-4 h-4 mr-1" />}
                        {color}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Quantity */}
            {selectedVariant && selectedVariant.stock_quantity > 0 && (
              <div className="mb-8">
                <label className="text-dark-200 text-sm font-medium mb-3 block">Quantity</label>
                <div className="flex items-center gap-3">
                  <button
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    className="w-10 h-10 flex items-center justify-center bg-dark-800 border border-dark-700 hover:border-accent/40 rounded-lg transition-colors"
                  >
                    <Minus className="w-4 h-4 text-dark-200" />
                  </button>
                  <input
                    type="number"
                    min="1"
                    max={selectedVariant.stock_quantity}
                    value={quantity}
                    onChange={(e) => {
                      const val = parseInt(e.target.value) || 1;
                      setQuantity(Math.min(Math.max(1, val), selectedVariant.stock_quantity));
                    }}
                    className="w-20 text-center bg-dark-800 border border-dark-700 rounded-lg py-2 text-dark-100 focus:outline-none focus:border-accent"
                  />
                  <button
                    onClick={() => setQuantity(Math.min(selectedVariant.stock_quantity, quantity + 1))}
                    className="w-10 h-10 flex items-center justify-center bg-dark-800 border border-dark-700 hover:border-accent/40 rounded-lg transition-colors"
                  >
                    <Plus className="w-4 h-4 text-dark-200" />
                  </button>
                </div>
              </div>
            )}

            {/* Add to Cart Button */}
            <div className="flex gap-3">
              <button
                onClick={handleAddToCart}
                disabled={!selectedVariant || selectedVariant.stock_quantity === 0 || addingToCart}
                className="flex-1 bg-accent hover:bg-accent/90 text-dark-900 font-semibold px-8 py-4 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {addingToCart ? (
                  <Spinner size="sm" />
                ) : (
                  <>
                    <ShoppingCart className="w-5 h-5" />
                    {selectedVariant?.stock_quantity === 0 ? 'Out of Stock' : 'Add to Cart'}
                  </>
                )}
              </button>
            </div>

            {/* Product Details */}
            <div className="mt-10 pt-10 border-t border-dark-800 space-y-4">
              <div>
                <h3 className="text-dark-200 text-sm font-medium mb-2">Gender</h3>
                <p className="text-dark-400 text-sm capitalize">{product.gender}</p>
              </div>
              {product.category && (
                <div>
                  <h3 className="text-dark-200 text-sm font-medium mb-2">Category</h3>
                  <p className="text-dark-400 text-sm">{product.category.name}</p>
                </div>
              )}
              <div>
                <h3 className="text-dark-200 text-sm font-medium mb-2">Availability</h3>
                <p className="text-dark-400 text-sm">{product.is_available ? 'In Stock' : 'Out of Stock'}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
