import { Menu, ShoppingCart, Search, User } from 'lucide-react';
import { ScreenType, User as UserType } from '../types';

interface HeaderProps {
  currentScreen: ScreenType;
  setScreen: (screen: ScreenType) => void;
  cartCount: number;
  user: UserType;
  onOpenSidebar: () => void;
}

export default function Header({
  currentScreen,
  setScreen,
  cartCount,
  user,
  onOpenSidebar
}: HeaderProps) {
  return (
    <header className="sticky top-0 z-40 w-full border-b border-gray-100 bg-white/80 backdrop-blur-md">

      <div className="w-full flex h-16 items-center px-4 sm:px-6 lg:px-8">
        {/* Left menu trigger (triggers general Admin navigation and profile side-drawer) */}
        <div className="flex flex-1 items-center gap-4">
          <button
            onClick={onOpenSidebar}
            className="rounded-full p-2 text-gray-700 hover:bg-gray-100 hover:text-black transition-all active:scale-95"
            aria-label="Open controls"
            id="menu-trigger-btn"
          >
            <Menu className="h-5 w-5" />
          </button>
          
          <button 
            onClick={() => setScreen('home')}
            className={`hidden md:inline-block text-sm font-semibold tracking-wider font-sans hover:text-[#0c1014] transition-colors ${
              currentScreen === 'home' ? 'text-black font-bold' : 'text-gray-500'
            }`}
          >
            Home
          </button>
        </div>

        {/* Logo */}
        <button
          onClick={() => setScreen('home')}
          className="flex items-center gap-1.5 focus:outline-none group active:scale-98 transition-all"
        >
          <span className="font-display text-2xl font-extrabold tracking-tighter text-[#0c1014]">
            UrbanThread
          </span>
          <span className="h-2.5 w-2.5 rounded-sm bg-brand-secondary"></span>
        </button>

        {/* Navigation and Right Actions */}
        <div className="flex flex-1 justify-end items-center gap-2 sm:gap-4">
          <nav className="hidden md:flex items-center gap-6 mr-4">
            <button
              onClick={() => setScreen('shop')}
              className={`text-sm tracking-wider font-sans hover:text-black transition-colors ${
                currentScreen === 'shop' ? 'text-black font-semibold' : 'text-gray-500'
              }`}
            >
              Shop All
            </button>
            <button
              onClick={() => setScreen('auth')}
              className={`text-sm tracking-wider font-sans hover:text-black transition-colors ${
                currentScreen === 'auth' || user.isLoggedIn ? 'text-black font-semibold' : 'text-gray-500'
              }`}
            >
              {user.isLoggedIn ? 'My Account' : 'Authenticate'}
            </button>
          </nav>

          {/* Social or secondary search on mobile */}
          <button
            onClick={() => setScreen('shop')}
            className="rounded-full p-2 text-gray-500 hover:bg-gray-100 hover:text-black transition-all active:scale-95"
            aria-label="Search items"
          >
            <Search className="h-5 w-5" />
          </button>

          {/* User Profile trigger */}
          <button
            onClick={() => setScreen(user.isLoggedIn ? 'admin-dashboard' : 'auth')}
            className={`rounded-full p-2 text-gray-500 hover:bg-gray-100 hover:text-black transition-all active:scale-95 relative ${
              user.isLoggedIn ? 'text-brand-secondary border border-blue-100 bg-blue-50/50' : ''
            }`}
            aria-label="User Account"
          >
            <User className="h-5 w-5" />
            {user.isLoggedIn && (
              <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-green-500 ring-2 ring-white"></span>
            )}
          </button>

          {/* Shopping Cart button */}
          <button
            onClick={() => setScreen('cart')}
            className={`rounded-full p-2 text-gray-500 hover:bg-gray-100 hover:text-[#0c1014] transition-all active:scale-95 relative ${
              currentScreen === 'cart' ? 'bg-gray-100 text-black' : ''
            }`}
            aria-label="Toggle cart"
          >
            <ShoppingCart className="h-5 w-5" />
            {cartCount > 0 && (
              <span className="absolute -top-0.5 -right-0.5 flex h-5 w-5 items-center justify-center rounded-full bg-[#0c1014] text-[10px] font-bold text-white ring-2 ring-white animate-pulse">
                {cartCount}
              </span>
            )}
          </button>
        </div>
      </div>
    </header>
  );
}
