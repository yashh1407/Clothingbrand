import React, { useState, useMemo } from 'react';
import { LayoutDashboard, Boxes, ShoppingBag, ShieldAlert, PlusCircle, Edit, Trash2, ArrowUpRight, TrendingUp, LogOut, X } from 'lucide-react';
import { Product, Order, ScreenType } from '../types';

interface AdminDashboardProps {
  products: Product[];
  orders: Order[];
  setScreen: (screen: ScreenType) => void;
  onDeleteProduct: (productId: string) => void;
  onUpdateStock: (productId: string, newStock: number) => void;
  onUpdatePrice: (productId: string, newPrice: number) => void;
  onUpdateOrderStatus: (orderId: string, status: 'Pending' | 'Shipped' | 'Delivered' | 'Cancelled') => void;
  onLogout?: () => void;
  onEditProduct?: (product: Product) => void;
}

export default function AdminDashboard({
  products,
  orders,
  setScreen,
  onDeleteProduct,
  onUpdateStock,
  onUpdatePrice,
  onUpdateOrderStatus,
  onLogout,
  onEditProduct
}: AdminDashboardProps) {
  const [activeTab, setActiveTab] = useState<'products' | 'new_orders' | 'orders'>('products');

  const newOrders = orders.filter(o => o.status === 'Pending');
  const processedOrders = orders.filter(o => o.status !== 'Pending');
  const [editingPriceId, setEditingPriceId] = useState<string | null>(null);
  const [priceInput, setPriceInput] = useState<string>('');
  const [deletingProductId, setDeletingProductId] = useState<string | null>(null);

  // Editing Product states for the full modal form
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [editName, setEditName] = useState('');
  const [editBrand, setEditBrand] = useState('');
  const [editPrice, setEditPrice] = useState('');
  const [editOriginalPrice, setEditOriginalPrice] = useState('');
  const [editCategory, setEditCategory] = useState('');
  const [editStock, setEditStock] = useState<number>(0);
  const [editSku, setEditSku] = useState('');
  const [editDescription, setEditDescription] = useState('');
  const [editImageUrl, setEditImageUrl] = useState('');
  const [editGalleryCSV, setEditGalleryCSV] = useState('');
  const [editSizes, setEditSizes] = useState<string[]>([]);
  const [editColorsCSV, setEditColorsCSV] = useState('');
  const [editColorNamesCSV, setEditColorNamesCSV] = useState('');
  const [editIsNew, setEditIsNew] = useState(false);
  const [editIsFeatured, setEditIsFeatured] = useState(false);
  const [editIsBestSeller, setEditIsBestSeller] = useState(false);

  const [isUploading, setIsUploading] = useState(false);
  const [uploadError, setUploadError] = useState('');

  const handleEditFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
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
        setEditImageUrl(data.url);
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

  const handleStartEdit = (product: Product) => {
    setEditingProduct(product);
    setEditName(product.name);
    setEditBrand(product.brand);
    setEditPrice(product.price.toString());
    setEditOriginalPrice(product.originalPrice ? product.originalPrice.toString() : '');
    setEditCategory(product.category);
    setEditStock(product.stock);
    setEditSku(product.sku);
    setEditDescription(product.description || '');
    setEditImageUrl(product.imageUrl);
    setEditGalleryCSV(product.gallery ? product.gallery.join(', ') : product.imageUrl);
    setEditSizes(product.sizes || []);
    setEditColorsCSV(product.colors ? product.colors.join(', ') : '#0a0d10');
    setEditColorNamesCSV(product.colorNames ? product.colorNames.join(', ') : 'Slate Gray');
    setEditIsNew(!!product.isNew);
    setEditIsFeatured(!!product.isFeatured);
    setEditIsBestSeller(!!product.isBestSeller);
  };

  const toggleEditSize = (sz: string) => {
    if (editSizes.includes(sz)) {
      setEditSizes(editSizes.filter((s) => s !== sz));
    } else {
      setEditSizes([...editSizes, sz]);
    }
  };

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProduct) return;

    const priceNum = parseFloat(editPrice);
    if (isNaN(priceNum) || priceNum <= 0) {
      alert("Please specify a valid positive numerical price.");
      return;
    }

    const updated: Product = {
      ...editingProduct,
      name: editName.trim(),
      brand: editBrand.trim(),
      price: priceNum,
      originalPrice: editOriginalPrice ? parseFloat(editOriginalPrice) : undefined,
      category: editCategory,
      stock: Math.max(0, editStock),
      sku: editSku.trim(),
      description: editDescription.trim(),
      imageUrl: editImageUrl.trim(),
      gallery: editGalleryCSV.split(',').map(s => s.trim()).filter(Boolean),
      sizes: editSizes,
      colors: editColorsCSV.split(',').map(s => s.trim()).filter(Boolean),
      colorNames: editColorNamesCSV.split(',').map(s => s.trim()).filter(Boolean),
      isNew: editIsNew,
      isFeatured: editIsFeatured,
      isBestSeller: editIsBestSeller,
    };

    if (onEditProduct) {
      onEditProduct(updated);
    }
    setEditingProduct(null);
  };

  // 1. KPI Calculations
  const metrics = useMemo(() => {
    const totalRev = orders.reduce((sum, o) => (o.status !== 'Cancelled' ? sum + o.amount : sum), 0);
    const lowStockCount = products.filter(p => p.stock <= 45).length;
    return {
      revenue: totalRev,
      productCount: products.length,
      lowStock: lowStockCount,
      orderCount: orders.length
    };
  }, [products, orders]);

  const handlePriceSave = (productId: string) => {
    const freshPrice = parseFloat(priceInput);
    if (!isNaN(freshPrice) && freshPrice > 0) {
      onUpdatePrice(productId, freshPrice);
    }
    setEditingPriceId(null);
  };

  return (
    <div className="w-full px-6 md:px-12 lg:px-24 py-10 animate-fade-in font-sans pb-24">
      {/* Dashboard title header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-10">
        <div>
          <span className="text-xs text-brand-secondary font-bold uppercase tracking-widest flex items-center gap-1.5 mb-1">
            <LayoutDashboard className="h-3.5 w-3.5" /> Merchant Portal Workspace
          </span>
          <h1 className="font-display text-3xl font-extrabold text-gray-900 tracking-tight">Admin Control Panel</h1>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <button
            onClick={() => setScreen('add-product')}
            className="bg-brand-secondary text-white text-xs font-semibold uppercase tracking-wider px-6 h-12 rounded-xl hover:bg-[#005192] transition-colors flex items-center gap-2 cursor-pointer shadow-sm active:scale-98"
          >
            <PlusCircle className="h-4.5 w-4.5" /> Register New Product
          </button>

          {onLogout && (
            <button
              onClick={() => {
                onLogout();
                setScreen('home');
              }}
              className="border border-gray-200 bg-white text-gray-600 hover:text-red-600 hover:bg-red-50 hover:border-red-100 text-xs font-semibold uppercase tracking-wider px-5 h-12 rounded-xl transition-all flex items-center gap-2 cursor-pointer active:scale-98"
              title="Sign Out Workspace"
            >
              <LogOut className="h-4 w-4" /> Sign Out
            </button>
          )}
        </div>
      </div>

      {/* KPI Metric cards grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 mb-10">
        <div className="bg-white border border-gray-100 rounded-2xl p-5 shadow-sm">
          <div className="flex justify-between items-start text-gray-400 mb-3">
            <span className="text-xs font-bold uppercase tracking-wider">Gross Revenue</span>
            <TrendingUp className="h-5 w-5 text-green-500" />
          </div>
          <p className="text-2xl font-black font-mono text-gray-900">${metrics.revenue.toFixed(2)}</p>
          <span className="text-[10px] text-green-600 font-semibold mt-1 block">Live simulated cash flow</span>
        </div>

        <div className="bg-white border border-gray-100 rounded-2xl p-5 shadow-sm">
          <div className="flex justify-between items-start text-gray-400 mb-3">
            <span className="text-xs font-bold uppercase tracking-wider">Active SKUs</span>
            <Boxes className="h-5 w-5 text-brand-secondary" />
          </div>
          <p className="text-2xl font-black font-mono text-gray-900">{metrics.productCount}</p>
          <span className="text-[10px] text-gray-400 font-medium mt-1 block">Total items in designer catalog</span>
        </div>

        <div className="bg-white border border-gray-100 rounded-2xl p-5 shadow-sm">
          <div className="flex justify-between items-start text-gray-400 mb-3">
            <span className="text-xs font-bold uppercase tracking-wider">Low Stock Warnings</span>
            <ShieldAlert className={`h-5 w-5 ${metrics.lowStock > 0 ? 'text-amber-500' : 'text-gray-300'}`} />
          </div>
          <p className="text-2xl font-black font-mono text-gray-900">{metrics.lowStock}</p>
          <span className="text-[10px] text-gray-400 font-medium mt-1 block">Items with stock under 45</span>
        </div>

        <div className="bg-white border border-gray-100 rounded-2xl p-5 shadow-sm">
          <div className="flex justify-between items-start text-gray-400 mb-3">
            <span className="text-xs font-bold uppercase tracking-wider">Total Orders</span>
            <ShoppingBag className="h-5 w-5 text-indigo-500" />
          </div>
          <p className="text-2xl font-black font-mono text-gray-900">{metrics.orderCount}</p>
          <span className="text-[10px] text-gray-400 font-medium mt-1 block">Purchased order log entries</span>
        </div>
      </div>

      {/* Tabs controllers toggle bar */}
      <div className="border-b border-gray-150 mb-8 flex gap-4 select-none">
        <button
          onClick={() => setActiveTab('products')}
          className={`pb-4 px-2 text-xs font-bold uppercase tracking-widest relative outline-none cursor-pointer ${
            activeTab === 'products' ? 'text-brand-primary' : 'text-gray-400 hover:text-gray-700'
          }`}
        >
          Product Catalog Inventory ({products.length})
          {activeTab === 'products' && (
            <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#0060ac]"></span>
          )}
        </button>

        <button
          onClick={() => setActiveTab('new_orders')}
          className={`pb-4 px-2 text-xs font-bold uppercase tracking-widest relative outline-none cursor-pointer ${
            activeTab === 'new_orders' ? 'text-brand-primary' : 'text-gray-400 hover:text-gray-700'
          }`}
        >
          New Orders ({newOrders.length})
          {activeTab === 'new_orders' && (
            <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#0060ac]"></span>
          )}
        </button>

        <button
          onClick={() => setActiveTab('orders')}
          className={`pb-4 px-2 text-xs font-bold uppercase tracking-widest relative outline-none cursor-pointer ${
            activeTab === 'orders' ? 'text-brand-primary' : 'text-gray-400 hover:text-gray-700'
          }`}
        >
          Processed Customer Orders ({processedOrders.length})
          {activeTab === 'orders' && (
            <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#0060ac]"></span>
          )}
        </button>
      </div>

      {/* TAB 1: PRODUCT CATALOG DIRECTORY */}
      {activeTab === 'products' && (
        <div className="bg-white border border-gray-150 rounded-2xl overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse font-sans">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-150 uppercase tracking-wider text-[10px] text-gray-400 font-bold">
                  <th className="py-4 px-6">Product Details</th>
                  <th className="py-4 px-6">Category</th>
                  <th className="py-4 px-6">Price Point</th>
                  <th className="py-4 px-6">Stock Inventory</th>
                  <th className="py-4 px-6 text-right">Merchant Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 text-sm">
                {products.map((item) => (
                  <tr key={item.id} className="hover:bg-gray-50/50 transition-colors">
                    {/* Img and core label info */}
                    <td className="py-4 px-6">
                      <div className="flex items-center gap-4">
                        <img
                          alt={item.name}
                          className="h-12 w-10 object-cover rounded bg-gray-100"
                          src={item.imageUrl}
                          referrerPolicy="no-referrer"
                        />
                        <div>
                          <p className="font-semibold text-gray-900 leading-tight">{item.name}</p>
                          <p className="text-xs text-gray-400 mt-0.5">{item.brand}</p>
                        </div>
                      </div>
                    </td>

                    {/* Category column */}
                    <td className="py-4 px-6 text-gray-650 font-medium">
                      {item.category}
                    </td>

                    {/* Price with editing capability inline */}
                    <td className="py-4 px-6 font-mono font-bold text-gray-800">
                      {editingPriceId === item.id ? (
                        <div className="flex items-center gap-1.5 w-28">
                          <span className="text-gray-400">$</span>
                          <input
                            type="number"
                            step="0.01"
                            value={priceInput}
                            onChange={(e) => setPriceInput(e.target.value)}
                            onBlur={() => handlePriceSave(item.id)}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') handlePriceSave(item.id);
                            }}
                            autoFocus
                            className="w-16 border rounded bg-gray-50 text-xs px-1.5 py-1 focus:outline-none"
                          />
                        </div>
                      ) : (
                        <div className="flex items-center gap-2 group">
                          <span>${item.price.toFixed(2)}</span>
                          <button
                            onClick={() => {
                              setEditingPriceId(item.id);
                              setPriceInput(item.price.toString());
                            }}
                            className="p-1 text-gray-400 hover:text-black opacity-0 group-hover:opacity-100 transition-all rounded"
                          >
                            <Edit className="h-3 w-3" />
                          </button>
                        </div>
                      )}
                    </td>

                    {/* Stock with quick adjusters +/- */}
                    <td className="py-4 px-6 font-mono">
                      <div className="flex items-center gap-3">
                        <span className={`inline-flex items-center justify-center font-bold px-2.5 py-1 rounded text-xs leading-none ${
                          item.stock <= 45
                            ? 'bg-amber-50 text-amber-700 ring-1 ring-amber-200'
                            : 'bg-green-50 text-green-700 ring-1 ring-green-200'
                        }`}>
                          {item.stock} Units
                        </span>
                        
                        {/* Quick stock adjusts values directly on button tap */}
                        <div className="flex gap-1">
                          <button
                            onClick={() => onUpdateStock(item.id, Math.max(0, item.stock - 10))}
                            className="px-1.5 py-0.5 bg-gray-100 text-gray-600 hover:bg-gray-200 text-[10px] font-extrabold rounded select-none cursor-pointer"
                            title="Drop 10 units"
                          >
                            -10
                          </button>
                          <button
                            onClick={() => onUpdateStock(item.id, item.stock + 10)}
                            className="px-1.5 py-0.5 bg-gray-100 text-gray-600 hover:bg-gray-200 text-[10px] font-extrabold rounded select-none cursor-pointer"
                            title="Add 10 units"
                          >
                            +10
                          </button>
                        </div>
                      </div>
                    </td>

                    {/* Deleted SKU line check actions */}
                    <td className="py-4 px-6 text-right">
                      {deletingProductId === item.id ? (
                        <div className="flex justify-end items-center gap-1.5 animate-fade-in">
                          <button
                            onClick={() => {
                              onDeleteProduct(item.id);
                              setDeletingProductId(null);
                            }}
                            className="text-[10px] uppercase tracking-wider bg-red-600 hover:bg-red-700 text-white font-bold px-2 py-1.5 rounded-lg transition-all cursor-pointer"
                          >
                            Purge
                          </button>
                          <button
                            onClick={() => setDeletingProductId(null)}
                            className="text-[10px] uppercase tracking-wider bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold px-2 py-1.5 rounded-lg transition-all cursor-pointer"
                          >
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <div className="flex justify-end gap-1">
                          <button
                            onClick={() => handleStartEdit(item)}
                            className="text-blue-500 p-2 hover:bg-blue-50 hover:text-blue-650 rounded-lg transition-colors inline-flex"
                            title="Edit product details completely"
                          >
                            <Edit className="h-4.5 w-4.5" />
                          </button>
                          <button
                            onClick={() => setDeletingProductId(item.id)}
                            className="text-red-500 p-2 hover:bg-red-50 hover:text-red-650 rounded-lg transition-colors inline-flex"
                            title="Delete product records"
                          >
                            <Trash2 className="h-4.5 w-4.5" />
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 2 & 3: NEW / PROCESSED ORDERS */}
      {(activeTab === 'orders' || activeTab === 'new_orders') && (
        <div className="bg-white border border-gray-150 rounded-2xl overflow-hidden shadow-sm">
          {(activeTab === 'new_orders' ? newOrders : processedOrders).length === 0 ? (
            <div className="text-center py-20 bg-gray-50 p-8">
              <ShoppingBag className="h-10 w-10 text-gray-400 mx-auto mb-4" />
              <h3 className="font-display text-lg font-bold text-gray-900">
                {activeTab === 'new_orders' ? 'No new orders right now' : 'No processed orders yet'}
              </h3>
              <p className="text-gray-500 font-sans text-sm max-w-sm mx-auto mt-1">
                {activeTab === 'new_orders' 
                  ? 'All pending customer orders have been processed.'
                  : 'Go to the store front context, load some garments, and verify standard checkout flow!'}
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse font-sans">
                <thead>
                  <tr className="bg-gray-50 border-b border-gray-150 uppercase tracking-wider text-[10px] text-gray-400 font-bold">
                    <th className="py-4 px-6">OrderID</th>
                    <th className="py-4 px-6">Customer Email</th>
                    <th className="py-4 px-6">Transaction Date</th>
                    <th className="py-4 px-6">Purchased Line Items</th>
                    <th className="py-4 px-6">Grand Charged Total</th>
                    <th className="py-4 px-6 text-right">Fulfillment Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 text-sm">
                  {(activeTab === 'new_orders' ? newOrders : processedOrders).map((order) => (
                    <tr key={order.id} className="hover:bg-gray-50/50 transition-colors">
                      {/* ID */}
                      <td className="py-4 px-6 font-mono font-semibold text-gray-900">
                        {order.id}
                      </td>

                      {/* Recipient email */}
                      <td className="py-4 px-6 text-gray-650 font-medium truncate max-w-[170px]">
                        {order.email}
                      </td>

                      {/* Date */}
                      <td className="py-4 px-6 text-gray-500 text-xs">
                        {order.date}
                      </td>

                      {/* Core description list items */}
                      <td className="py-4 px-6">
                        <div className="space-y-1">
                          {order.items.map((line, idx) => (
                            <p key={idx} className="text-xs text-gray-700 leading-tight">
                              <span className="font-bold">{line.quantity}x</span> {line.name}{' '}
                              <span className="text-gray-400">({line.size})</span>
                            </p>
                          ))}
                        </div>
                      </td>

                      {/* Charge price */}
                      <td className="py-4 px-6 font-mono font-bold text-gray-900">
                        ${order.amount.toFixed(2)}
                      </td>

                      {/* Dynamic status selection box dropdown */}
                      <td className="py-4 px-6 text-right">
                        <select
                          value={order.status}
                          onChange={(e) => onUpdateOrderStatus(order.id, e.target.value as any)}
                          className={`text-xs font-semibold rounded-lg px-2.5 py-1 border focus:outline-none ${
                            order.status === 'Pending'
                              ? 'bg-amber-50 text-amber-700 border-amber-200'
                              : order.status === 'Shipped'
                              ? 'bg-blue-50 text-blue-700 border-blue-250'
                              : order.status === 'Delivered'
                              ? 'bg-green-50 text-green-700 border-green-250'
                              : 'bg-red-50 text-red-700 border-red-200'
                          }`}
                        >
                          <option value="Pending">Pending</option>
                          <option value="Shipped">Shipped</option>
                          <option value="Delivered">Delivered</option>
                          <option value="Cancelled">Cancelled</option>
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* FULL-FEATURES PRODUCT EDIT MODAL DIALOG */}
      {editingProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 overflow-y-auto">
          <div className="bg-white w-full max-w-3xl rounded-3xl overflow-hidden shadow-2xl flex flex-col max-h-[92vh] text-left animate-fade-in">
            {/* Modal Header */}
            <div className="bg-gray-50 px-6 py-4 border-b border-gray-150 flex justify-between items-center">
              <div>
                <h3 className="font-display text-xl font-black text-gray-900">Edit Product Configuration</h3>
                <span className="text-[11px] font-mono select-all bg-gray-200/60 text-gray-650 px-2 py-0.5 rounded-md mt-1 inline-block">
                  SKU Reference: {editingProduct.id}
                </span>
              </div>
              <button
                onClick={() => setEditingProduct(null)}
                className="p-1.5 rounded-lg hover:bg-gray-250 text-gray-400 hover:text-gray-700 transition-colors"
                type="button"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Modal Form Content */}
            <form onSubmit={handleSaveEdit} className="flex-1 overflow-y-auto p-6 sm:p-8 space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-gray-400">Garment Name</label>
                  <input
                    type="text"
                    required
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4.5 py-3 text-sm focus:outline-none focus:border-black focus:bg-white transition-all text-gray-900 font-medium"
                  />
                </div>

                <div className="space-y-1">
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-gray-400">Designer Brand</label>
                  <input
                    type="text"
                    required
                    value={editBrand}
                    onChange={(e) => setEditBrand(e.target.value)}
                    className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4.5 py-3 text-sm focus:outline-none focus:border-black focus:bg-white transition-all text-gray-900 font-medium"
                  />
                </div>

                <div className="space-y-1">
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-gray-400">Retail Price ($ USD)</label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    value={editPrice}
                    onChange={(e) => setEditPrice(e.target.value)}
                    className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4.5 py-3 text-sm focus:outline-none focus:border-black focus:bg-white transition-all text-gray-900 font-medium font-mono"
                  />
                </div>

                <div className="space-y-1">
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-gray-400">Compare-At Price (Optional)</label>
                  <input
                    type="number"
                    step="0.01"
                    value={editOriginalPrice}
                    onChange={(e) => setEditOriginalPrice(e.target.value)}
                    placeholder="None"
                    className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4.5 py-3 text-sm focus:outline-none focus:border-black focus:bg-white transition-all text-gray-900 font-medium font-mono"
                  />
                </div>

                <div className="space-y-1">
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-gray-400">Category Tag</label>
                  <select
                    value={editCategory}
                    onChange={(e) => setEditCategory(e.target.value)}
                    className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-black focus:bg-white transition-all text-gray-900 font-medium"
                  >
                    <option value="Oversized">Oversized</option>
                    <option value="Graphic">Graphic</option>
                    <option value="Minimalist">Minimalist</option>
                    <option value="Vintage">Vintage</option>
                    <option value="Heavyweight">Heavyweight</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-gray-400">Current Stock Count</label>
                  <input
                    type="number"
                    required
                    value={editStock}
                    onChange={(e) => setEditStock(parseInt(e.target.value) || 0)}
                    className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4.5 py-3 text-sm focus:outline-none focus:border-black focus:bg-white transition-all text-gray-900 font-medium font-mono"
                  />
                </div>

                <div className="space-y-1">
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-gray-400">Unique Code / SKU</label>
                  <input
                    type="text"
                    required
                    value={editSku}
                    onChange={(e) => setEditSku(e.target.value)}
                    className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4.5 py-3 text-sm focus:outline-none focus:border-black focus:bg-white transition-all text-gray-900 font-medium font-mono"
                  />
                </div>
              </div>

              {/* Cover Image Upload vs Web URL Selector container */}
              <div className="space-y-3 bg-gray-50/50 p-5 rounded-2xl border border-gray-150">
                <span className="block text-[11px] font-bold uppercase tracking-wider text-gray-400 mb-2">Product Cover Image Setup</span>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Method A: URL Address */}
                  <div className="space-y-1.5 text-left">
                    <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-405">Method A: Image Web URL Address</label>
                    <input
                      type="url"
                      value={editImageUrl}
                      onChange={(e) => setEditImageUrl(e.target.value)}
                      placeholder="https://images.unsplash.com/photo-..."
                      className="w-full bg-white border border-gray-200 rounded-xl px-3.5 py-2.5 text-xs focus:outline-none focus:border-black transition-all font-mono"
                    />
                  </div>

                  {/* Method B: Native file upload */}
                  <div className="space-y-1.5 flex flex-col justify-between">
                    <div className="space-y-0.5">
                      <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-450">Method B: Local Vault Upload</label>
                      <span className="text-[10px] text-gray-400 block">Upload direct PNG, JPG, or WebP</span>
                    </div>

                    <div className="relative border border-dashed border-gray-250 hover:border-black rounded-xl p-3 bg-white transition-all cursor-pointer text-center flex items-center justify-center min-h-[50px] group">
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleEditFileUpload}
                        className="absolute inset-0 w-full h-full opacity-0 pointer-events-auto cursor-pointer z-10"
                        disabled={isUploading}
                      />
                      {isUploading ? (
                        <div className="flex items-center gap-1.5">
                          <span className="h-3.5 w-3.5 border-2 border-t-black border-gray-200 rounded-full animate-spin"></span>
                          <span className="text-[11px] font-medium text-gray-500">Saving...</span>
                        </div>
                      ) : (
                        <span className="text-xs font-bold text-gray-500 group-hover:text-black">Click to Browse File</span>
                      )}
                    </div>
                  </div>
                </div>

                {uploadError && (
                  <p className="text-xs text-red-500 font-semibold mt-1">{uploadError}</p>
                )}

                {editImageUrl && (
                  <div className="flex items-center gap-3 bg-white border border-gray-150 p-2.5 rounded-xl mt-2 animate-fade-in text-left">
                    <img
                      src={editImageUrl}
                      alt="Assigned preview"
                      referrerPolicy="no-referrer"
                      className="h-10 w-9 object-cover rounded bg-gray-50"
                    />
                    <div className="overflow-hidden">
                      <span className="block text-[9px] font-bold uppercase tracking-wider text-green-600">Active cover preview</span>
                      <p className="text-[10px] font-mono text-gray-400 truncate max-w-[280px] sm:max-w-[400px]">{editImageUrl}</p>
                    </div>
                  </div>
                )}
              </div>

              <div className="space-y-1">
                <label className="block text-[11px] font-bold uppercase tracking-wider text-gray-400">Catalog Gallery Links (Comma Separated)</label>
                <input
                  type="text"
                  value={editGalleryCSV}
                  onChange={(e) => setEditGalleryCSV(e.target.value)}
                  className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4.5 py-3 text-sm focus:outline-none focus:border-black focus:bg-white transition-all text-gray-905 font-mono text-xs"
                />
              </div>

              <div className="space-y-1">
                <label className="block text-[11px] font-bold uppercase tracking-wider text-gray-400">Interactive Description</label>
                <textarea
                  rows={3}
                  required
                  value={editDescription}
                  onChange={(e) => setEditDescription(e.target.value)}
                  className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-black focus:bg-white transition-all text-gray-905 leading-relaxed font-sans"
                />
              </div>

              {/* Sizes Matrices selection */}
              <div className="space-y-2">
                <label className="block text-[11px] font-bold uppercase tracking-wider text-gray-400">Garment Form Sizes</label>
                <div className="flex flex-wrap gap-2">
                  {['XS', 'S', 'M', 'L', 'XL', 'XXL'].map((sz) => {
                    const active = editSizes.includes(sz);
                    return (
                      <button
                        key={sz}
                        type="button"
                        onClick={() => toggleEditSize(sz)}
                        className={`h-10 w-11 rounded-lg border text-xs font-bold flex items-center justify-center transition-all ${
                          active
                            ? 'bg-black text-white border-black scale-102 shadow-xs'
                            : 'bg-white border-gray-200 text-gray-500 hover:text-black hover:border-black'
                        }`}
                      >
                        {sz}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Custom CSS Hex color codes and corresponding user labels */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-gray-400">Fabric Color Hex Tones (Comma Separated)</label>
                  <input
                    type="text"
                    required
                    value={editColorsCSV}
                    onChange={(e) => setEditColorsCSV(e.target.value)}
                    placeholder="#ffffff, #1a1a1a"
                    className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-xs focus:outline-none focus:border-black focus:bg-white transition-all font-mono text-gray-900"
                  />
                </div>

                <div className="space-y-1">
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-gray-400">Fabric Color Names (Comma Separated)</label>
                  <input
                    type="text"
                    required
                    value={editColorNamesCSV}
                    onChange={(e) => setEditColorNamesCSV(e.target.value)}
                    placeholder="White, Onyx"
                    className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-xs focus:outline-none focus:border-black focus:bg-white transition-all font-mono text-gray-900"
                  />
                </div>
              </div>

              {/* Status Flag and Badges Checkboxes */}
              <div className="bg-gray-50 rounded-2xl p-4 flex flex-wrap gap-6 items-center border border-gray-150 text-left">
                <span className="text-[11px] font-bold uppercase tracking-wider text-gray-400">Marketing Badges</span>
                
                <label className="flex items-center gap-2 text-xs font-semibold text-gray-750 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={editIsFeatured}
                    onChange={(e) => setEditIsFeatured(e.target.checked)}
                    className="rounded border-gray-300 text-brand-secondary focus:ring-brand-secondary h-4 w-4"
                  />
                  Featured Item
                </label>

                <label className="flex items-center gap-2 text-xs font-semibold text-gray-750 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={editIsNew}
                    onChange={(e) => setEditIsNew(e.target.checked)}
                    className="rounded border-gray-300 text-brand-secondary focus:ring-brand-secondary h-4 w-4"
                  />
                  New Collection
                </label>

                <label className="flex items-center gap-2 text-xs font-semibold text-gray-750 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={editIsBestSeller}
                    onChange={(e) => setEditIsBestSeller(e.target.checked)}
                    className="rounded border-gray-300 text-brand-secondary focus:ring-brand-secondary h-4 w-4"
                  />
                  Best Seller Flag
                </label>
              </div>

              {/* Footer form button steps */}
              <div className="flex gap-3 justify-end pt-4 border-t border-gray-100 bg-white">
                <button
                  type="button"
                  onClick={() => setEditingProduct(null)}
                  className="px-5 py-2.5 rounded-xl border border-gray-200 text-xs font-bold uppercase tracking-wider hover:bg-gray-50 transition-colors"
                >
                  Discard Edits
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 rounded-xl bg-black hover:bg-gray-900 text-white text-xs font-bold uppercase tracking-wider transition-all shadow-sm flex items-center gap-1.5 cursor-pointer"
                >
                  Save Workspace Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
