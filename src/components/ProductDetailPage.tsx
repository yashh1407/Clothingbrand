import { useState, useMemo } from 'react';
import { Star, ChevronDown, ChevronUp, ShoppingBag, ArrowRight, CornerUpLeft } from 'lucide-react';
import { Product, ScreenType } from '../types';

interface ProductDetailPageProps {
  product: Product;
  products: Product[];
  setScreen: (screen: ScreenType) => void;
  onAddToCart: (product: Product, size: string, color: string) => void;
  onSelectProduct: (product: Product) => void;
}

export default function ProductDetailPage({
  product,
  products,
  setScreen,
  onAddToCart,
  onSelectProduct,
}: ProductDetailPageProps) {
  const [selectedColorIndex, setSelectedColorIndex] = useState(0);
  const [selectedSize, setSelectedSize] = useState(product.sizes[1] || product.sizes[0] || 'M');
  const [activeAccordion, setActiveAccordion] = useState<'fabric' | 'size' | 'returns' | null>('fabric');
  const [selectedImage, setSelectedImage] = useState<string | null>(null);

  // Fallback gallery images if not supplied
  const gallery = useMemo(() => {
    return product.gallery && product.gallery.length > 0
      ? product.gallery
      : [product.imageUrl];
  }, [product]);

  const activeImage = selectedImage || gallery[0] || product.imageUrl;

  // Toggle accordions
  const toggleAccordion = (type: 'fabric' | 'size' | 'returns') => {
    if (activeAccordion === type) {
      setActiveAccordion(null);
    } else {
      setActiveAccordion(type);
    }
  };

  // Get cross-sell recommendations: filter current product, select others
  const recommendations = useMemo(() => {
    return products.filter((p) => p.id !== product.id).slice(0, 3);
  }, [products, product]);

  const handleAddToCart = () => {
    const hexColor = product.colors[selectedColorIndex] || '#ffffff';
    onAddToCart(product, selectedSize, hexColor);
  };

  const handleBuyNow = () => {
    const hexColor = product.colors[selectedColorIndex] || '#ffffff';
    onAddToCart(product, selectedSize, hexColor);
    setScreen('cart');
  };

  return (
    <div className="w-full px-6 md:px-12 lg:px-24 py-10 animate-fade-in pb-24">
      {/* Return to shop button header */}
      <div className="mb-8">
        <button
          onClick={() => setScreen('shop')}
          className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-gray-500 hover:text-black transition-colors"
        >
          <CornerUpLeft className="h-4 w-4" /> Go Back to Store
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-8 lg:gap-16 items-start">
        {/* Left column: Dynamic media photos gallery */}
        <div className="md:col-span-7 space-y-4">
          <div className="aspect-[4/5] bg-gray-50 rounded-2xl overflow-hidden relative shadow-sm">
            <img
              alt={product.name}
              className="w-full h-full object-cover transition-opacity duration-300"
              src={activeImage}
              referrerPolicy="no-referrer"
            />
          </div>

          {/* Carousel Thumbnail previews */}
          {gallery.length > 1 && (
            <div className="grid grid-cols-4 gap-4">
              {gallery.map((imgUrl, idx) => (
                <button
                  key={idx}
                  onClick={() => setSelectedImage(imgUrl)}
                  className={`aspect-square bg-gray-50 rounded-xl overflow-hidden cursor-pointer border-2 transition-all ${
                    activeImage === imgUrl ? 'border-gray-900 scale-102 shadow-sm' : 'border-transparent opacity-80 hover:opacity-100'
                  }`}
                >
                  <img
                    alt={`Gallery Thumbnail ${idx}`}
                    className="w-full h-full object-cover"
                    src={imgUrl}
                    referrerPolicy="no-referrer"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Right column: Details and configuration */}
        <div className="md:col-span-5 space-y-8">
          <div>
            <span className="text-xs text-gray-400 font-bold uppercase tracking-widest">{product.brand}</span>
            <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-gray-900 tracking-tight mt-1 mb-2">
              {product.name}
            </h1>
            <p className="font-display text-xl font-bold text-gray-800">
              <span className="text-2xl font-bold text-gray-900">
                ₹{product.price.toFixed(2)}
              </span>
              {product.originalPrice && (
                <span className="text-lg text-gray-400 line-through font-medium ml-2.5">
                  ₹{product.originalPrice.toFixed(2)}
                </span>
              )}
            </p>

            {/* Rating display */}
            <div className="flex items-center gap-2 mt-4">
              <div className="flex text-amber-400">
                <Star className="h-4 w-4 fill-amber-400" />
                <Star className="h-4 w-4 fill-amber-400" />
                <Star className="h-4 w-4 fill-amber-400" />
                <Star className="h-4 w-4 fill-amber-400" />
                <Star className="h-4 w-4 fill-gray-200 text-gray-200" />
              </div>
              <span className="text-xs font-semibold text-gray-500">
                ({product.reviewsCount} verified reviews)
              </span>
            </div>
          </div>

          <hr className="border-gray-100" />

          {/* Color selector config */}
          <div>
            <div className="flex justify-between items-center mb-3">
              <span className="text-xs font-bold uppercase tracking-wider text-gray-500">
                Color:{' '}
                <span className="text-gray-900 font-semibold lowercase capitalize">
                  {product.colorNames?.[selectedColorIndex] || 'Selected Variant'}
                </span>
              </span>
            </div>
            <div className="flex gap-3">
              {product.colors.map((hex, idx) => (
                <button
                  key={idx}
                  onClick={() => setSelectedColorIndex(idx)}
                  className={`w-10 h-10 rounded-full border flex items-center justify-center transition-all cursor-pointer ${
                    selectedColorIndex === idx
                      ? 'border-[#0c1014] ring-2 ring-gray-100 scale-105'
                      : 'border-transparent bg-gray-50 hover:scale-102'
                  }`}
                  style={{ backgroundColor: hex }}
                  title={product.colorNames?.[idx] || hex}
                >
                  {selectedColorIndex === idx && (
                    <span
                      className={`h-2 w-2 rounded-full ${
                        hex.toLowerCase() === '#ffffff' ? 'bg-black' : 'bg-white'
                      }`}
                    />
                  )}
                </button>
              ))}
            </div>
          </div>

          {/* Size selector config */}
          <div>
            <div className="flex justify-between items-center mb-3">
              <span className="text-xs font-bold uppercase tracking-wider text-gray-500">
                Size Selected
              </span>
            </div>
            <div className="flex flex-wrap gap-2.5">
              {product.sizes.map((size) => (
                <button
                  key={size}
                  onClick={() => setSelectedSize(size)}
                  className={`flex-1 min-w-[56px] h-12 rounded-full border text-xs font-semibold uppercase tracking-wider transition-all cursor-pointer ${
                    selectedSize === size
                      ? 'bg-[#0c1014] text-white border-black shadow-sm scale-102'
                      : 'border-gray-200 text-gray-600 hover:border-black hover:text-black'
                  }`}
                >
                  {size}
                </button>
              ))}
            </div>
          </div>

          {/* Checkout transaction buttons */}
          <div className="space-y-3">
            <button
              onClick={handleAddToCart}
              className="w-full h-14 bg-[#0c1014] text-white rounded-full font-sans text-xs font-bold uppercase tracking-widest hover:bg-black transition-all flex items-center justify-center gap-2 cursor-pointer shadow-sm active:scale-99"
            >
              <ShoppingBag className="h-4 w-4" /> Add to Shopping Cart
            </button>
            <button
              onClick={handleBuyNow}
              className="w-full h-14 bg-transparent text-gray-900 border border-[#0c1014] rounded-full font-sans text-xs font-bold uppercase tracking-widest hover:bg-gray-50 transition-all cursor-pointer active:scale-99"
            >
              Buy Safely Now
            </button>
          </div>

          <hr className="border-gray-100" />

          {/* 4. Expandable Information Accordions */}
          <div className="border-t border-gray-100 divide-y divide-gray-100">
            {/* Description Accordion */}
            <div className="py-4">
              <button
                onClick={() => toggleAccordion('fabric')}
                className="w-full flex justify-between items-center text-xs font-bold uppercase tracking-widest text-[#0c1014] outline-none"
              >
                <span>Fabric &amp; Care Details</span>
                {activeAccordion === 'fabric' ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
              </button>
              {activeAccordion === 'fabric' && (
                <div className="mt-4 text-sm font-sans text-gray-600 space-y-3 animate-fade-in leading-relaxed">
                  <p>{product.description}</p>
                  <ul className="list-disc pl-5 space-y-1 text-gray-500">
                    <li>150-250 GSM premium combed long-weave cotton yardage</li>
                    <li>Silicone pre-washed to prevent standard fabric shrinking</li>
                    <li>Machine wash cold wash mode with color matched garments</li>
                    <li>Tumble dry low or air-lay to sustain collar structure</li>
                  </ul>
                </div>
              )}
            </div>

            {/* Size Guide Accordion */}
            <div className="py-4">
              <button
                onClick={() => toggleAccordion('size')}
                className="w-full flex justify-between items-center text-xs font-bold uppercase tracking-widest text-[#0c1014] outline-none"
              >
                <span>Fit &amp; Size Instructions</span>
                {activeAccordion === 'size' ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
              </button>
              {activeAccordion === 'size' && (
                <div className="mt-4 text-sm font-sans text-gray-500 animate-fade-in leading-relaxed">
                  <p>Our wardrobe lines offer a modern, semi-relaxed silhouette layout. We strongly suggest ordering your customary size for the intended designer look.</p>
                  <p className="mt-2 text-gray-600 font-semibold">Model measures: Height 6'1", wearing size Large.</p>
                </div>
              )}
            </div>

            {/* Inward Returns Accordion */}
            <div className="py-4">
              <button
                onClick={() => toggleAccordion('returns')}
                className="w-full flex justify-between items-center text-xs font-bold uppercase tracking-widest text-[#0c1014] outline-none"
              >
                <span>Returns &amp; Exchanges政策</span>
                {activeAccordion === 'returns' ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
              </button>
              {activeAccordion === 'returns' && (
                <div className="mt-4 text-sm font-sans text-gray-500 animate-fade-in leading-relaxed">
                  <p>Exchange or full returns accepted on pristine, unworn goods with original designer tags attached within 30 days of shipment receipt.</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* 5. Complete Look Section */}
      <div className="mt-20 border-t border-gray-100 pt-16">
        <h2 className="font-display text-xl sm:text-2xl font-extrabold tracking-tight text-gray-900 mb-8 text-center uppercase tracking-widest">
          Complete the Look
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
          {recommendations.map((item) => (
            <div
              key={item.id}
              onClick={() => {
                onSelectProduct(item);
                setSelectedImage(null); // Reset select index image
                setSelectedColorIndex(0); // Reset select index color
                setSelectedSize(item.sizes[1] || item.sizes[0]);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="group flex flex-col gap-3 cursor-pointer"
            >
              <div className="aspect-[4/5] bg-gray-50 rounded-xl overflow-hidden relative shadow-sm">
                <img
                  alt={item.name}
                  className="w-full h-full object-cover group-hover:scale-103 transition-transform duration-500"
                  src={item.imageUrl}
                  referrerPolicy="no-referrer"
                />
              </div>
              <div className="flex justify-between items-start mt-2">
                <div>
                  <h3 className="font-sans text-sm font-semibold text-gray-900 group-hover:text-brand-secondary transition-colors truncate">
                    {item.name}
                  </h3>
                  <p className="text-xs text-gray-400 mt-0.5">{item.brand}</p>
                </div>
                <span className="font-sans text-sm font-bold text-gray-900">
                  ₹{item.price.toFixed(2)}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
