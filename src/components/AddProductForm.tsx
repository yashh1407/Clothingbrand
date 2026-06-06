import React, { useState } from 'react';
import { Plus, ArrowLeft, Paintbrush, Scissors, AlertCircle, Sparkles, X } from 'lucide-react';
import { Product, ScreenType } from '../types';

interface AddProductFormProps {
  setScreen: (screen: ScreenType) => void;
  onAddProduct: (product: Product) => void;
  colorPresets?: Array<{ id?: number; name: string; hex: string }>;
  onAddColorPreset?: (name: string, hex: string) => void;
  onDeleteColorPreset?: (id?: number) => void;
}

// Pre-seeded high-quality clothing photo mocks so users can instantly click to fill!
const PRE_IMAGE_MOCKS = [
  {
    label: 'Stone Heavyweight Tee',
    url: 'https://images.unsplash.com/photo-1521572267360-ee0c2909d518?auto=format&fit=crop&q=80&w=600'
  },
  {
    label: 'Vintage Graphic Tee',
    url: 'https://images.unsplash.com/photo-1576566588028-4147f3842f27?auto=format&fit=crop&q=80&w=600'
  },
  {
    label: 'Minimalist Pocket Tee',
    url: 'https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?auto=format&fit=crop&q=80&w=600'
  },
  {
    label: 'Relaxed Onyx Tee',
    url: 'https://images.unsplash.com/photo-1503342217505-b0a15ec3261c?auto=format&fit=crop&q=80&w=600'
  }
];
const guessHexFromName = (name: string): string => {
  const n = name.toLowerCase();
  const colorMap: Record<string, string> = {
    red: '#ef4444', blue: '#3b82f6', green: '#22c55e', yellow: '#eab308',
    purple: '#a855f7', pink: '#ec4899', indigo: '#4b0082', gray: '#6b7280',
    grey: '#6b7280', black: '#000000', white: '#ffffff', orange: '#f97316',
    teal: '#14b8a6', cyan: '#06b6d4', rose: '#f43f5e', navy: '#1e3a8a',
    olive: '#4d7c0f', maroon: '#831843', brown: '#92400e', lime: '#84cc16',
    sand: '#d6d3d1', rust: '#9a3412', charcoal: '#374151', slate: '#475569',
    onyx: '#111827', emerald: '#10b981', amber: '#f59e0b', fuchsia: '#d946ef',
  };
  
  for (const [key, hex] of Object.entries(colorMap)) {
    if (n.includes(key)) return hex;
  }
  return '';
};

export default function AddProductForm({
  setScreen,
  onAddProduct,
  colorPresets = [],
  onAddColorPreset,
  onDeleteColorPreset
}: AddProductFormProps) {
  // Main form states
  const [name, setName] = useState('');
  const [brand, setBrand] = useState('UrbanThread');
  const [price, setPrice] = useState('');
  const [originalPrice, setOriginalPrice] = useState('');
  const [category, setCategory] = useState('Minimalist');
  const [description, setDescription] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [isUploading, setIsUploading] = useState(false);
  const [uploadError, setUploadError] = useState('');

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    setUploadError('');
    const formData = new FormData();
    formData.append("image", file);

    try {
      const res = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });
      if (res.ok) {
        const data = await res.json();
        setImageUrl(data.url);
      } else {
        const errData = await res.json();
        setUploadError(errData.error || "Failed to upload image file to backend storage.");
      }
    } catch (err) {
      console.error("Upload failed", err);
      setUploadError("Network error while trying to connect to file upload vault.");
    } finally {
      setIsUploading(false);
    }
  };

  // Sizing matrix selection checkboxes
  const [sizes, setSizes] = useState<string[]>(['S', 'M', 'L']);
  const sizeOptions = ['XS', 'S', 'M', 'L', 'XL', 'XXL'];

  // Color Swatch Matrix
  const [selectedColors, setSelectedColors] = useState<Array<{ name: string; hex: string }>>([
    { name: 'Slate Gray', hex: '#0a0d10' },
    { name: 'Pure White', hex: '#ffffff' }
  ]);
  const [customColorName, setCustomColorName] = useState('');
  const [customColorHex, setCustomColorHex] = useState('#000000');

  const handleSizeToggle = (size: string) => {
    if (sizes.includes(size)) {
      setSizes(sizes.filter((s) => s !== size));
    } else {
      setSizes([...sizes, size]);
    }
  };

  const handlePresetColorToggle = (color: { name: string; hex: string }) => {
    const isSelected = selectedColors.some((c) => c.hex.toLowerCase() === color.hex.toLowerCase());
    if (isSelected) {
      setSelectedColors(selectedColors.filter((c) => c.hex.toLowerCase() !== color.hex.toLowerCase()));
    } else {
      setSelectedColors([...selectedColors, color]);
    }
  };

  const handleAddCustomColor = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customColorName.trim()) {
      alert('Please enter a color label descriptor.');
      return;
    }
    if (!customColorHex.trim() || !customColorHex.startsWith('#')) {
      alert('Custom hex code should start with # followed by 6 values.');
      return;
    }

    // Insert to colors array
    setSelectedColors([...selectedColors, { name: customColorName, hex: customColorHex }]);
    if (onAddColorPreset) {
      onAddColorPreset(customColorName, customColorHex);
    }
    setCustomColorName('');
    setCustomColorHex('#000000');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!name.trim() || !price.trim() || !imageUrl.trim() || !description.trim()) {
      alert('Please complete all standard required product forms!');
      return;
    }

    if (sizes.length === 0) {
      alert('Please toggle on at least one sizing standard fit (e.g. M).');
      return;
    }

    if (selectedColors.length === 0) {
      alert('Please select or specify at least one designer fabric color hex tone.');
      return;
    }

    const priceNum = parseFloat(price);
    const origPriceNum = originalPrice ? parseFloat(originalPrice) : undefined;

    if (isNaN(priceNum) || priceNum <= 0) {
      alert('Please specify a positive price point.');
      return;
    }

    // Generate product layout compliant with custom data schema
    const productID = `sku-${Math.floor(1000 + Math.random() * 9000)}`;
    const freshProduct: Product = {
      id: productID,
      sku: productID.toUpperCase(),
      name: name.trim(),
      brand: brand.trim(),
      price: priceNum,
      originalPrice: origPriceNum,
      category: category,
      description: description.trim(),
      imageUrl: imageUrl.trim(),
      gallery: [imageUrl.trim()], // seed single-tier image catalog
      sizes: sizes,
      colors: selectedColors.map((c) => c.hex),
      colorNames: selectedColors.map((c) => c.name),
      rating: 5.0,
      reviewsCount: 1,
      stock: 100, // seed standard stock availability
      isNew: true
    };

    onAddProduct(freshProduct);
    alert(`Success! Constructed new SKU: ${freshProduct.name} and synced with live catalog!`);
    setScreen('admin-dashboard'); // redirect straight back to management list!
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10 animate-fade-in pb-24 font-sans">
      {/* Back button link header */}
      <div className="mb-8">
        <button
          onClick={() => setScreen('admin-dashboard')}
          className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-gray-500 hover:text-black transition-colors"
        >
          <ArrowLeft className="h-4 w-4" /> Cancel &amp; Back to Dashboard
        </button>
      </div>

      <div className="bg-white border border-gray-150 rounded-3xl p-6 sm:p-10 shadow-sm text-left">
        <h1 className="font-display text-2xl sm:text-3xl font-black text-gray-900 tracking-tight mb-2">
          SKU Creation Form
        </h1>
        <p className="text-sm text-gray-500 mb-8 leading-relaxed">
          Introduce novel fabric templates, calculate pricing points, configure custom color palettes, and toggle sizing standards.
        </p>

        <form onSubmit={handleSubmit} className="space-y-8">
          {/* Main Grid: Essential Info */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div className="space-y-1.5">
              <label className="block text-xs font-bold uppercase tracking-wide text-gray-500">Product Name</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Combed Pima Ribbed Tee"
                className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-black focus:bg-white transition-all"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-bold uppercase tracking-wide text-gray-500">Designer Brand</label>
              <input
                type="text"
                required
                value={brand}
                onChange={(e) => setBrand(e.target.value)}
                placeholder="UrbanThread"
                className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-black focus:bg-white transition-all"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-bold uppercase tracking-wide text-gray-500">Retail Price ($ USD)</label>
              <input
                type="number"
                step="0.01"
                required
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                placeholder="25.00"
                className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-black focus:bg-white transition-all"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-bold uppercase tracking-wide text-gray-500">Style Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-black focus:bg-white transition-all"
              >
                <option value="Oversized">Oversized</option>
                <option value="Graphic">Graphic</option>
                <option value="Minimalist">Minimalist</option>
                <option value="Vintage">Vintage</option>
                <option value="Heavyweight">Heavyweight</option>
              </select>
            </div>
          </div>

          <hr className="border-gray-100" />

          {/* Media image Link form with helper quick presets & Upload options */}
          <div className="space-y-4">
            <label className="block text-xs font-bold uppercase tracking-wide text-gray-500">Product Cover Image</label>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 bg-gray-50/50 p-6 rounded-2xl border border-gray-150">
              {/* Option 1: URL input */}
              <div className="space-y-4 text-left">
                <span className="block text-xs font-bold uppercase tracking-wider text-gray-400">Method A: Web Image URL</span>
                <input
                  type="url"
                  value={imageUrl}
                  onChange={(e) => setImageUrl(e.target.value)}
                  placeholder="https://images.unsplash.com/photo-..."
                  className="w-full bg-white border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-black transition-all font-mono text-xs"
                />
                
                {/* QUICK LINK TEMPLATE PRESETS WIDGET */}
                <div className="space-y-2">
                  <p className="text-[10px] uppercase font-bold tracking-widest text-[#0060ac] flex items-center gap-1">
                    <Sparkles className="h-3 w-3" /> Preloaded presets (Click to auto-fill)
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {PRE_IMAGE_MOCKS.map((mock, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => setImageUrl(mock.url)}
                        className="px-2.5 py-1 hover:bg-blue-50 hover:text-brand-secondary rounded-lg border border-blue-100 bg-blue-50/10 text-[11px] font-sans font-medium transition-colors cursor-pointer text-gray-800"
                      >
                        {mock.label.replace('Stone ', '').replace('Linen ', '').replace('Classic ', '').replace('Relaxed ', '')}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Option 2: Upload File */}
              <div className="space-y-3 flex flex-col justify-between">
                <div className="space-y-1">
                  <span className="block text-xs font-bold uppercase tracking-wider text-gray-400">Method B: Local Image Upload</span>
                  <p className="text-[11px] text-gray-400">Select any JPEG, PNG or WebP image to upload directly</p>
                </div>

                <div className="relative border-2 border-dashed border-gray-200 hover:border-black rounded-xl p-4 transition-all flex flex-col items-center justify-center text-center bg-white cursor-pointer group min-h-[90px]">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleFileUpload}
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                    disabled={isUploading}
                  />
                  {isUploading ? (
                    <div className="flex flex-col items-center gap-2">
                      <span className="h-5 w-5 border-2 border-t-black border-gray-200 rounded-full animate-spin"></span>
                      <span className="text-xs font-medium text-gray-550">Uploading to storage...</span>
                    </div>
                  ) : (
                    <div className="space-y-1 py-1">
                      <span className="text-xs font-bold text-gray-650 group-hover:text-black">Click/Drag to Upload File</span>
                      <span className="text-[10px] block text-gray-400">Max size 10MB</span>
                    </div>
                  )}
                </div>

                {uploadError && (
                  <p className="text-xs text-red-500 font-semibold mt-1">{uploadError}</p>
                )}
              </div>
            </div>

            {/* Preview Panel */}
            {imageUrl && (
              <div className="flex items-center gap-4 bg-white border border-gray-150 p-3 rounded-xl animate-fade-in text-left">
                <img
                  src={imageUrl}
                  alt="Assigned product preview"
                  referrerPolicy="no-referrer"
                  className="h-14 w-12 object-cover rounded bg-gray-50 border"
                />
                <div className="overflow-hidden">
                  <span className="block text-[10px] font-bold uppercase tracking-wider text-green-600">Active Bound Image</span>
                  <p className="text-[11px] font-mono text-gray-400 truncate max-w-lg">{imageUrl}</p>
                </div>
              </div>
            )}
          </div>

          <hr className="border-gray-100" />

          {/* Sizing Standard Fit controls */}
          <div className="space-y-3.5">
            <label className="block text-xs font-bold uppercase tracking-wide text-gray-500 flex items-center gap-1.5">
              <Scissors className="h-4 w-4 text-brand-secondary" /> Highlight Fitting Sizes
            </label>
            <div className="flex gap-2.5 flex-wrap">
              {sizeOptions.map((sz) => {
                const checked = sizes.includes(sz);
                return (
                  <button
                    key={sz}
                    type="button"
                    onClick={() => handleSizeToggle(sz)}
                    className={`h-11 w-11 rounded-lg border text-xs font-sans font-bold flex items-center justify-center transition-all cursor-pointer ${
                      checked
                        ? 'bg-brand-primary text-white border-black scale-102 shadow-sm'
                        : 'bg-white border-gray-200 text-gray-500 hover:border-black hover:text-black'
                    }`}
                  >
                    {sz}
                  </button>
                );
              })}
            </div>
          </div>

          <hr className="border-gray-100" />

          {/* Color Matrix swatches options */}
          <div className="space-y-5">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wide text-gray-500 flex items-center gap-1.5 mb-2">
                <Paintbrush className="h-4 w-4 text-brand-secondary" /> Add Color Swatches ({selectedColors.length} Selections)
              </label>
              <p className="text-xs text-gray-400 font-sans">Toggle existing presets or specify a color code below</p>
            </div>

            {/* Presets and Custom lists */}
            <div className="flex flex-wrap gap-3">
              {[
                ...colorPresets,
                ...selectedColors.filter(sc => !colorPresets.some(p => p.hex.toLowerCase() === sc.hex.toLowerCase()))
              ].map((preset) => {
                const isSelected = selectedColors.some((c) => c.hex.toLowerCase() === preset.hex.toLowerCase());
                return (
                  <button
                    key={preset.hex}
                    type="button"
                    onClick={() => handlePresetColorToggle(preset)}
                    className={`flex items-center gap-2 rounded-xl px-3 py-2 border transition-all cursor-pointer text-xs font-bold leading-none group ${
                      isSelected
                        ? 'bg-gray-100 border-black scale-102 font-bold text-gray-900 shadow-xs'
                        : 'bg-white border-gray-150 text-gray-600 hover:border-gray-300'
                    }`}
                  >
                    <span
                      className="w-3.5 h-3.5 rounded-full border border-gray-300 flex-shrink-0"
                      style={{ backgroundColor: preset.hex }}
                    />
                    {preset.name}
                    {isSelected && (
                      <X 
                        className="h-3.5 w-3.5 ml-1 text-gray-400 group-hover:text-red-500" 
                        onClick={(e) => {
                          e.stopPropagation();
                          if (preset.id && onDeleteColorPreset) {
                            onDeleteColorPreset(preset.id);
                          }
                          // Also deselect the item from current active selections
                          setSelectedColors(selectedColors.filter((c) => c.hex.toLowerCase() !== preset.hex.toLowerCase()));
                        }}
                      />
                    )}
                  </button>
                );
              })}
            </div>

            {/* Custom Input form for colors */}
            <div className="bg-gray-50 border border-gray-150 rounded-2xl p-4 flex flex-col sm:flex-row items-end gap-3.5 max-w-lg text-left">
              <div className="flex-grow space-y-1">
                <span className="block text-[10px] uppercase font-bold tracking-widest text-gray-400">Color Label Name</span>
                <input
                  type="text"
                  value={customColorName}
                  onChange={(e) => {
                    const val = e.target.value;
                    setCustomColorName(val);
                    const guessedHex = guessHexFromName(val);
                    if (guessedHex) setCustomColorHex(guessedHex);
                  }}
                  placeholder="e.g. Heather Indigo"
                  className="w-full bg-white border border-gray-200 rounded-lg px-2.5 py-1.5 text-xs font-sans focus:outline-none"
                />
              </div>

              <div className="space-y-1">
                <span className="block text-[10px] uppercase font-bold tracking-widest text-[#0c1014]">Hex CSS Code</span>
                <div className="flex items-center gap-1 bg-white border border-gray-200 rounded-lg px-2 py-1">
                  <input
                    type="color"
                    value={customColorHex}
                    onChange={(e) => setCustomColorHex(e.target.value)}
                    className="w-6 h-6 border-0 rounded bg-transparent p-0"
                  />
                  <input
                    type="text"
                    value={customColorHex}
                    onChange={(e) => setCustomColorHex(e.target.value)}
                    className="w-16 border-0 bg-transparent text-xs p-0 focus:outline-none font-mono"
                  />
                </div>
              </div>

              <button
                type="button"
                onClick={handleAddCustomColor}
                className="bg-brand-primary text-white border-0 text-xs font-bold uppercase tracking-wider px-4 py-3 rounded-lg hover:bg-black transition-colors"
              >
                Insert Swatch
              </button>
            </div>
          </div>

          <hr className="border-gray-100" />

          {/* Description Textarea details */}
          <div className="space-y-1.5">
            <label className="block text-xs font-bold uppercase tracking-wide text-gray-500">Apparel Description</label>
            <textarea
              required
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="e.g. Engineered utilizing a premium cotton-modal blend fabric yardage that delivers unmatched comfort and drapery silhouette."
              className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-black focus:bg-white transition-all font-sans leading-relaxed"
            />
          </div>

          {/* Form Action Submit Footer */}
          <div className="pt-6 border-t border-gray-150 flex flex-col sm:flex-row gap-3 justify-end">
            <button
              type="button"
              onClick={() => setScreen('admin-dashboard')}
              className="bg-transparent hover:bg-gray-50 border border-gray-200 rounded-xl text-xs font-bold uppercase tracking-widest px-6 py-3.5 h-13 text-gray-700 transition-colors"
            >
              Discard Changes
            </button>
            <button
              type="submit"
              className="bg-brand-secondary text-white rounded-xl text-xs font-bold uppercase tracking-widest px-8 py-3.5 h-13 hover:bg-[#005192] transition-colors flex items-center gap-1.5 shadow-md active:scale-99 cursor-pointer"
            >
              <Plus className="h-4.5 w-4.5" /> Publish SKU Item
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
