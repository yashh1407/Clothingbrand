import { useState, useEffect } from 'react';
import Header from './components/Header';
import SidebarDrawer from './components/SidebarDrawer';
import HomeLobby from './components/HomeLobby';
import ShopCatalog from './components/ShopCatalog';
import ProductDetailPage from './components/ProductDetailPage';
import CartPage from './components/CartPage';
import CheckoutPage from './components/CheckoutPage';
import AuthPage from './components/AuthPage';
import AdminDashboard from './components/AdminDashboard';
import AddProductForm from './components/AddProductForm';
import AdminLogin from './components/AdminLogin';
import Footer from './components/Footer';

import { INITIAL_PRODUCTS, INITIAL_ORDERS } from './data';
import { Product, CartItem, Order, User, ScreenType } from './types';

// Helper function to extract initial screen and possible product from URL (history pathname or hash)
function getInitialScreenFromURL(): { screen: ScreenType; selectedProduct?: Product } {
  const path = window.location.pathname;
  const hash = window.location.hash;

  const isMatch = (target: string) => {
    return (
      path === `/${target}` ||
      hash === `#${target}` ||
      hash === `#/${target}` ||
      (target === 'home' && (path === '/' || path === ''))
    );
  };

  if (isMatch('admin') || isMatch('admin-dashboard')) {
    return { screen: 'admin-dashboard' };
  }
  if (isMatch('admin/add') || isMatch('add-product')) {
    return { screen: 'add-product' };
  }
  if (isMatch('shop')) {
    return { screen: 'shop' };
  }
  if (isMatch('cart')) {
    return { screen: 'cart' };
  }
  if (isMatch('checkout')) {
    return { screen: 'checkout' };
  }
  if (isMatch('auth')) {
    return { screen: 'auth' };
  }

  // Handle product detail matching: e.g. /product/1 or #/product/1 or #product/1
  const productPattern = /^\/product\/([^/]+)/;
  const hashProductPattern = /^#(?:|\/)product\/([^/]+)/;

  let productId = '';
  const pathMatch = path.match(productPattern);
  if (pathMatch) {
    productId = pathMatch[1];
  } else {
    const hashMatch = hash.match(hashProductPattern);
    if (hashMatch) {
      productId = hashMatch[1];
    }
  }

  if (productId) {
    const savedProducts = localStorage.getItem('urbanthread_products');
    const allProds: Product[] = savedProducts ? JSON.parse(savedProducts) : INITIAL_PRODUCTS;
    const found = allProds.find(p => p.id === productId || p.sku === productId);
    if (found) {
      return { screen: 'product-detail', selectedProduct: found };
    }
  }

  return { screen: 'home' };
}

export default function App() {
  // Navigation & UI States
  const [currentScreen, setScreen] = useState<ScreenType>(() => {
    const route = getInitialScreenFromURL();
    return route.screen;
  });
  const [selectedProduct, setSelectedProduct] = useState<Product>(() => {
    const route = getInitialScreenFromURL();
    return route.selectedProduct || INITIAL_PRODUCTS[0];
  });
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [selectedCategoryFilter, setSelectedCategoryFilter] = useState<string>('All');

  // Business States (Synchronized with backend SQLite database)
  const [products, setProducts] = useState<Product[]>(INITIAL_PRODUCTS);
  const [orders, setOrders] = useState<Order[]>(INITIAL_ORDERS);

  const [cart, setCart] = useState<CartItem[]>(() => {
    const saved = localStorage.getItem('urbanthread_cart');
    return saved ? JSON.parse(saved) : [];
  });

  const [discountPercent, setDiscountPercent] = useState<number>(0);
  const [colorPresets, setColorPresets] = useState<Array<{ name: string; hex: string }>>([]);

  const [user, setUser] = useState<User>(() => {
    const saved = localStorage.getItem('urbanthread_user');
    return saved ? JSON.parse(saved) : { email: '', isAdmin: false, isLoggedIn: false };
  });

  // Fetch products and orders from SQLite database on mount
  useEffect(() => {
    async function fetchDatabasePayloads() {
      try {
        const [prodRes, orderRes, colorRes] = await Promise.all([
          fetch('/api/products'),
          fetch('/api/orders'),
          fetch('/api/colors')
        ]);
        if (prodRes.ok) {
          const prods = await prodRes.json();
          setProducts(prods);
        }
        if (orderRes.ok) {
          const ords = await orderRes.json();
          setOrders(ords);
        }
        if (colorRes && colorRes.ok) {
          const cols = await colorRes.json();
          if (Array.isArray(cols)) setColorPresets(cols);
        }
      } catch (err) {
        console.error('Failed to load payloads from backend server:', err);
      }
    }
    fetchDatabasePayloads();
  }, []);

  const handleAddColorPreset = async (name: string, hex: string) => {
    try {
      const res = await fetch('/api/colors', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, hex })
      });
      if (res.ok) {
        const newColor = await res.json();
        setColorPresets(prev => {
          if (!prev.some(c => c.hex.toLowerCase() === hex.toLowerCase())) {
            return [...prev, newColor];
          }
          return prev;
        });
      }
    } catch (err) {
      console.error("Failed to add color preset:", err);
    }
  };

  const handleDeleteColorPreset = async (id?: number) => {
    if (!id) return;
    try {
      const res = await fetch(`/api/colors/${id}`, {
        method: 'DELETE'
      });
      if (res.ok) {
        setColorPresets(prev => prev.filter(c => c.id !== id));
      }
    } catch (err) {
      console.error("Failed to delete color preset:", err);
    }
  };

  // Sync state to local storage for cart and session info
  useEffect(() => {
    localStorage.setItem('urbanthread_cart', JSON.stringify(cart));
  }, [cart]);

  useEffect(() => {
    localStorage.setItem('urbanthread_user', JSON.stringify(user));
  }, [user]);

  // Scroll to head on view shifts
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as any });
  }, [currentScreen]);

  // Synchronize currentScreen to URL pathname and hash (for backup/fallback)
  useEffect(() => {
    let path = '/';

    if (currentScreen === 'admin-dashboard') {
      path = '/admin';
    } else if (currentScreen === 'add-product') {
      path = '/admin/add';
    } else if (currentScreen === 'shop') {
      path = '/shop';
    } else if (currentScreen === 'cart') {
      path = '/cart';
    } else if (currentScreen === 'checkout') {
      path = '/checkout';
    } else if (currentScreen === 'auth') {
      path = '/auth';
    } else if (currentScreen === 'product-detail' && selectedProduct) {
      path = `/product/${selectedProduct.id}`;
    }

    if (window.location.pathname !== path) {
      window.history.pushState({ screen: currentScreen, productId: selectedProduct?.id }, '', path);
    }
  }, [currentScreen, selectedProduct]);

  // Synchronize screen state on back/forward browser navigation
  useEffect(() => {
    const handlePopState = () => {
      const route = getInitialScreenFromURL();
      setScreen(route.screen);
      if (route.selectedProduct) {
        setSelectedProduct(route.selectedProduct);
      }
    };

    window.addEventListener('popstate', handlePopState);
    return () => {
      window.removeEventListener('popstate', handlePopState);
    };
  }, []);

  // Core Business Action Handlers
  const handleAddToCart = (product: Product, size: string, color: string) => {
    setCart((prevCart) => {
      // Sift for identical product configs already nested in cart
      const existingIdx = prevCart.findIndex(
        (item) =>
          item.product.id === product.id &&
          item.selectedSize === size &&
          item.selectedColor.toLowerCase() === color.toLowerCase()
      );

      if (existingIdx > -1) {
        const freshCart = [...prevCart];
        freshCart[existingIdx].quantity += 1;
        return freshCart;
      } else {
        const itemID = `cart-${Date.now()}-${Math.floor(Math.random() * 100)}`;
        return [
          ...prevCart,
          {
            id: itemID,
            product,
            quantity: 1,
            selectedSize: size,
            selectedColor: color
          }
        ];
      }
    });
  };

  const handleUpdateCartQty = (itemId: string, increment: boolean) => {
    setCart((prevCart) =>
      prevCart
        .map((item) => {
          if (item.id === itemId) {
            const freshQty = increment ? item.quantity + 1 : item.quantity - 1;
            return { ...item, quantity: Math.max(1, freshQty) };
          }
          return item;
        })
    );
  };

  const handleRemoveCartItem = (itemId: string) => {
    setCart((prevCart) => prevCart.filter((item) => item.id !== itemId));
  };

  const handleClearCart = () => {
    setCart([]);
  };

  const handlePlaceOrder = async (newOrder: Order) => {
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newOrder),
      });
      if (res.ok) {
        setOrders((prev) => [newOrder, ...prev]);
        setProducts((prevProducts) =>
          prevProducts.map((p) => {
            const orderLine = newOrder.items.find((line) => line.productId === p.id);
            if (orderLine) {
              return { ...p, stock: Math.max(0, p.stock - orderLine.quantity) };
            }
            return p;
          })
        );
      } else {
        const errorData = await res.json();
        alert(`Failed to place order: ${errorData.error}`);
      }
    } catch (err) {
      console.error("Order error:", err);
      alert("Failed to record transaction.");
    }
  };

  // Admin Panel Action Handlers
  const handleAddProduct = async (newProduct: Product) => {
    try {
      const res = await fetch("/api/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newProduct),
      });
      if (res.ok) {
        const payload = await res.json();
        setProducts((prev) => [payload, ...prev]);
      } else {
        const errorData = await res.json();
        alert(`Failed to register product: ${errorData.error}`);
      }
    } catch (err) {
      console.error("Add product error:", err);
    }
  };

  const handleDeleteProduct = async (productId: string) => {
    try {
      const res = await fetch(`/api/products/${productId}`, {
        method: "DELETE"
      });
      if (res.ok) {
        setProducts((prev) => prev.filter((p) => p.id !== productId));
      } else {
        const errorData = await res.json();
        alert(`Failed to purge product: ${errorData.error}`);
      }
    } catch (err) {
      console.error("Delete product error:", err);
    }
  };

  const handleUpdateProductStock = async (productId: string, newStock: number) => {
    try {
      const res = await fetch(`/api/products/${productId}/stock`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ stock: newStock })
      });
      if (res.ok) {
        setProducts((prev) =>
          prev.map((p) => (p.id === productId ? { ...p, stock: Math.max(0, newStock) } : p))
        );
      } else {
        const errorData = await res.json();
        alert(`Error: ${errorData.error}`);
      }
    } catch (err) {
      console.error("Stock update error:", err);
    }
  };

  const handleUpdateProductPrice = async (productId: string, newPrice: number) => {
    try {
      const res = await fetch(`/api/products/${productId}/price`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ price: newPrice })
      });
      if (res.ok) {
        setProducts((prev) =>
          prev.map((p) => (p.id === productId ? { ...p, price: Math.max(0.1, newPrice) } : p))
        );
      } else {
        const errorData = await res.json();
        alert(`Error: ${errorData.error}`);
      }
    } catch (err) {
      console.error("Price update error:", err);
    }
  };

  const handleEditProduct = async (updatedProduct: Product) => {
    try {
      const res = await fetch(`/api/products/${updatedProduct.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updatedProduct),
      });
      if (res.ok) {
        const payload = await res.json();
        const updated = payload.product;
        setProducts((prev) =>
          prev.map((p) => (p.id === updatedProduct.id ? { ...p, ...updated } : p))
        );
      } else {
        const errorData = await res.json();
        alert(`Failed to save product edits: ${errorData.error}`);
      }
    } catch (err) {
      console.error("Edit product error:", err);
      alert("Failed to update product details in backend.");
    }
  };

  const handleUpdateOrderStatus = async (
    orderId: string,
    status: 'Pending' | 'Shipped' | 'Delivered' | 'Cancelled'
  ) => {
    try {
      const res = await fetch(`/api/orders/${orderId}/status`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status })
      });
      if (res.ok) {
        setOrders((prev) =>
          prev.map((o) => (o.id === orderId ? { ...o, status } : o))
        );
      } else {
        const errorData = await res.json();
        alert(`Error: ${errorData.error}`);
      }
    } catch (err) {
      console.error("Order status update error:", err);
    }
  };

  const handleLogin = (authenticatedUser: User) => {
    setUser(authenticatedUser);
  };

  const handleLogout = () => {
    setUser({ email: '', isAdmin: false, isLoggedIn: false });
    setDiscountPercent(0);
  };

  const getCartItemsCount = () => {
    return cart.reduce((count, item) => count + item.quantity, 0);
  };

  // Dynamic Router switch rendering screen content
  const renderActiveScreen = () => {
    switch (currentScreen) {
      case 'home':
        return (
          <HomeLobby
            products={products}
            setScreen={setScreen}
            onSelectProduct={setSelectedProduct}
            setSelectedCategoryFilter={setSelectedCategoryFilter}
          />
        );
      case 'shop':
        return (
          <ShopCatalog
            products={products}
            setScreen={setScreen}
            onSelectProduct={setSelectedProduct}
            onAddToCartDirect={(p, s, c) => handleAddToCart(p, s, c)}
            selectedCategoryFilter={selectedCategoryFilter}
            setSelectedCategoryFilter={setSelectedCategoryFilter}
          />
        );
      case 'product-detail':
        return (
          <ProductDetailPage
            product={selectedProduct}
            products={products}
            setScreen={setScreen}
            onAddToCart={handleAddToCart}
            onSelectProduct={setSelectedProduct}
          />
        );
      case 'cart':
        return (
          <CartPage
            cart={cart}
            setScreen={setScreen}
            onUpdateQty={handleUpdateCartQty}
            onRemoveItem={handleRemoveCartItem}
            onApplyDiscount={setDiscountPercent}
          />
        );
      case 'checkout':
        return (
          <CheckoutPage
            cart={cart}
            setScreen={setScreen}
            discountPercent={discountPercent}
            onClearCart={handleClearCart}
            onPlaceOrder={handlePlaceOrder}
            userEmail={user.email}
          />
        );
      case 'auth':
        return <AuthPage setScreen={setScreen} onLogin={handleLogin} user={user} />;
      case 'admin-dashboard':
        if (!user.isLoggedIn || !user.isAdmin) {
          return <AdminLogin onLogin={handleLogin} onBackToStore={() => setScreen('home')} />;
        }
        return (
          <AdminDashboard
            products={products}
            orders={orders}
            setScreen={setScreen}
            onDeleteProduct={handleDeleteProduct}
            onUpdateStock={handleUpdateProductStock}
            onUpdatePrice={handleUpdateProductPrice}
            onUpdateOrderStatus={handleUpdateOrderStatus}
            onLogout={handleLogout}
            onEditProduct={handleEditProduct}
          />
        );
      case 'add-product':
        if (!user.isLoggedIn || !user.isAdmin) {
          return <AdminLogin onLogin={handleLogin} onBackToStore={() => setScreen('home')} />;
        }
        return <AddProductForm 
          setScreen={setScreen} 
          onAddProduct={handleAddProduct} 
          colorPresets={colorPresets}
          onAddColorPreset={handleAddColorPreset}
          onDeleteColorPreset={handleDeleteColorPreset}
        />;
      default:
        return (
          <HomeLobby
            products={products}
            setScreen={setScreen}
            onSelectProduct={setSelectedProduct}
            setSelectedCategoryFilter={setSelectedCategoryFilter}
          />
        );
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-white text-gray-900 selection:bg-black selection:text-white antialiased">
      {/* Dynamic Header Component */}
      <Header
        currentScreen={currentScreen}
        setScreen={setScreen}
        cartCount={getCartItemsCount()}
        user={user}
        onOpenSidebar={() => setIsSidebarOpen(true)}
      />

      {/* Dynamic Drawer Menu sidebar */}
      <SidebarDrawer
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
        currentScreen={currentScreen}
        setScreen={setScreen}
        user={user}
        onLogout={handleLogout}
      />

      {/* Main viewport area */}
      <main className="flex-grow">{renderActiveScreen()}</main>

      <Footer setScreen={setScreen} />
    </div>
  );
}
