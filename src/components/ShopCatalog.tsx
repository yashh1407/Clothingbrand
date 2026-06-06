import React, { useState, useMemo } from 'react';
import { Search, SlidersHorizontal, Grid3X3, SortAsc, Star, Plus, Check } from 'lucide-react';
import { Product, ScreenType } from '../types';

interface ShopCatalogProps {
  products: Product[];
  setScreen: (screen: ScreenType) => void;
  onSelectProduct: (product: Product) => void;
  onAddToCartDirect: (product: Product, size: string, color: string) => void;
  selectedCategoryFilter: string;
  setSelectedCategoryFilter: (category: string) => void;
}

export default function ShopCatalog({
  products,
  setScreen,
  onSelectProduct,
  onAddToCartDirect,
  selectedCategoryFilter,
  setSelectedCategoryFilter
}: ShopCatalogProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<'default' | 'price-low' | 'price-high' | 'rating'>('default');
  const [addedProductId, setAddedProductId] = useState<string | null>(null);

  // Filter Categories list
  const categories = ['All', 'Oversized', 'Graphic', 'Minimalist', 'Vintage', 'Heavyweight'];

  // Filter & Search & Sort Logic
  const filteredProducts = useMemo(() => {
    let result = [...products];

    // 1. Category Filter
    if (selectedCategoryFilter !== 'All') {
      result = result.filter(
        p => p.category.toLowerCase() === selectedCategoryFilter.toLowerCase()
      );
    }

    // 2. Search Query Filter
    if (searchQuery.trim() !== '') {
      const query = searchQuery.toLowerCase();
      result = result.filter(
        p =>
          p.name.toLowerCase().includes(query) ||
          p.brand.toLowerCase().includes(query) ||
          p.description.toLowerCase().includes(query)
      );
    }

    // 3. Sorting
    switch (sortBy) {
      case 'price-low':
        result.sort((a, b) => a.price - b.price);
        break;
      case 'price-high':
        result.sort((a, b) => b.price - a.price);
        break;
      case 'rating':
        result.sort((a, b) => b.rating - a.rating);
        break;
      default:
        // Keep initial ordering
        break;
    }

    return result;
  }, [products, selectedCategoryFilter, searchQuery, sortBy]);

  const handleQuickAdd = (e: React.MouseEvent, product: Product) => {
    e.stopPropagation(); // prevent navigating to detail page
    
    // Choose sensible default size and color for instant cart addition
    const defaultSize = product.sizes[0] || 'M';
    const defaultColor = product.colors[0] || '#ffffff';
    
    onAddToCartDirect(product, defaultSize, defaultColor);
    
    // Trigger tick visual effect on the quick add button
    setAddedProductId(product.id);
    setTimeout(() => {
      setAddedProductId(null);
    }, 2000);
  };

  return (
    <div className="w-full px-6 md:px-12 lg:px-24 py-10 animate-fade-in">
      {/* Page Title */}
      <div className="mb-8">
        <h1 className="font-display text-3xl font-extrabold text-gray-900 tracking-tight">
          Sovereign Wardrobe
        </h1>
        <p className="text-sm text-gray-500 font-sans mt-1">
          Explore modern essentials tailored for minimalists.
        </p>
      </div>

      {/* 1. Search and Filter Bar */}
      <div className="bg-white border border-gray-100 rounded-2xl p-4 shadow-sm mb-10 flex flex-col md:flex-row gap-4 items-center justify-between">
        {/* Search bar input block */}
        <div className="relative w-full md:max-w-md">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search elevated essentials..."
            className="w-full pl-12 pr-4 py-3 bg-gray-50 border border-transparent rounded-xl text-sm font-sans placeholder-gray-450 focus:outline-none focus:border-[#0c1014] focus:bg-white transition-all"
          />
        </div>

        {/* Categories filters wrapping list */}
        <div className="flex flex-wrap justify-center gap-2 flex-1 py-1">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategoryFilter(cat)}
              className={`px-5 py-2.5 rounded-full text-xs font-semibold tracking-wider uppercase whitespace-nowrap transition-all duration-200 cursor-pointer ${
                selectedCategoryFilter === cat
                  ? 'bg-[#0c1014] text-white shadow-sm'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Sort drop down selector */}
        <div className="flex gap-3 w-full md:w-auto items-center border-t md:border-t-0 border-gray-150 pt-3 md:pt-0">
          <div className="flex items-center gap-1 text-xs text-gray-500 uppercase tracking-widest font-bold">
            <SlidersHorizontal className="h-4 w-4" />
            <span>Sort:</span>
          </div>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as any)}
            className="bg-gray-50 border border-gray-150 rounded-xl px-3 py-2 text-xs font-semibold text-gray-700 focus:outline-none focus:border-[#0c1014]"
          >
            <option value="default">Release Default</option>
            <option value="price-low">Price: Low to High</option>
            <option value="price-high">Price: High to Low</option>
            <option value="rating">Top Rated</option>
          </select>
        </div>
      </div>

      {/* 2. Products Grid */}
      {filteredProducts.length === 0 ? (
        <div className="text-center py-20 bg-gray-50 rounded-3xl border border-dashed border-gray-200 p-8">
          <Grid3X3 className="h-10 w-10 text-gray-400 mx-auto mb-4" />
          <h3 className="font-display p-2 text-lg font-bold text-gray-900">No matching products</h3>
          <p className="text-gray-500 font-sans text-sm max-w-sm mx-auto mt-1">
            We couldn't find items that match your query. Try broadening your keywords or resetting filters.
          </p>
          <button
            onClick={() => {
              setSearchQuery('');
              setSelectedCategoryFilter('All');
              setSortBy('default');
            }}
            className="mt-6 inline-flex items-center gap-2 bg-[#0c1014] text-white px-5 py-2.5 rounded-xl font-sans text-xs font-semibold uppercase tracking-wider hover:bg-black transition-all"
          >
            Reset All Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-x-6 gap-y-10">
          {filteredProducts.map((product) => (
            <div
              key={product.id}
              onClick={() => {
                onSelectProduct(product);
                setScreen('product-detail');
              }}
              className="group cursor-pointer flex flex-col relative"
            >
              {/* Product Thumbnail Screen */}
              <div className="aspect-[4/5] w-full bg-gray-50 rounded-2xl overflow-hidden relative isolate select-none">
                <img
                  alt={product.name}
                  className="w-full h-full object-cover object-center transition-transform duration-[6s] group-hover:scale-104"
                  src={product.imageUrl}
                  referrerPolicy="no-referrer"
                />

                {/* Floating "Add to Cart" instant trigger */}
                <button
                  onClick={(e) => handleQuickAdd(e, product)}
                  className={`absolute bottom-3 right-3 h-10 w-10 rounded-full flex items-center justify-center shadow-lg transform translate-y-2 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-300 ${
                    addedProductId === product.id
                      ? 'bg-green-600 text-white'
                      : 'bg-white text-gray-900 hover:bg-[#0c1014] hover:text-white'
                  }`}
                  aria-label="Add to cart"
                >
                  {addedProductId === product.id ? (
                    <Check className="h-4 w-4" />
                  ) : (
                    <Plus className="h-4 w-4" />
                  )}
                </button>

                {/* Left labels */}
                {product.isNew && (
                  <span className="absolute top-3 left-3 bg-white text-black text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded shadow-sm">
                    New
                  </span>
                )}
                {product.stock <= 45 && (
                  <span className="absolute top-3 right-3 bg-amber-500 text-white text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded shadow-sm">
                    Low Stock
                  </span>
                )}
              </div>

              {/* Product Info Block */}
              <div className="flex flex-col gap-1 mt-4">
                <div className="flex justify-between items-start gap-2">
                  <h3 className="font-sans text-sm font-semibold text-gray-900 line-clamp-1 group-hover:text-brand-secondary transition-colors">
                    {product.name}
                  </h3>
                  <p className="font-sans text-sm font-bold text-gray-905">
                    ₹{product.price.toFixed(2)}
                  </p>
                </div>

                <div className="flex justify-between items-center mt-1">
                  {/* Rating display */}
                  <div className="flex items-center gap-1 text-gray-500">
                    <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                    <span className="text-xs font-semibold">{product.rating.toFixed(1)}</span>
                    <span className="text-[10px] text-gray-400">({product.reviewsCount})</span>
                  </div>

                  {/* Visual color indicators */}
                  <div className="flex gap-1.5">
                    {product.colors.map((hex, index) => (
                      <span
                        key={index}
                        className="w-2.5 h-2.5 rounded-full border border-gray-205"
                        style={{ backgroundColor: hex }}
                        title={product.colorNames?.[index] || hex}
                      />
                    ))}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
