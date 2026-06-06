import { X, Home, ShoppingBag, ShoppingCart, User, LayoutDashboard, PlusCircle, LogOut, ArrowRight, ShieldCheck } from 'lucide-react';
import { ScreenType, User as UserType } from '../types';

interface SidebarDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  currentScreen: ScreenType;
  setScreen: (screen: ScreenType) => void;
  user: UserType;
  onLogout: () => void;
}

export default function SidebarDrawer({
  isOpen,
  onClose,
  currentScreen,
  setScreen,
  user,
  onLogout
}: SidebarDrawerProps) {
  if (!isOpen) return null;

  const navigateTo = (screen: ScreenType) => {
    setScreen(screen);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex overflow-hidden">
      {/* Backdrop overlay */}
      <div
        className="fixed inset-0 bg-black/50 backdrop-blur-sm transition-opacity"
        onClick={onClose}
      />

      <div className="relative flex w-full max-w-xs flex-1 flex-col bg-white pt-5 pb-4 animate-fade-in shadow-2xl">
        {/* Close Button */}
        <div className="absolute top-4 right-4">
          <button
            onClick={onClose}
            className="flex h-10 w-10 items-center justify-center rounded-full text-gray-400 hover:bg-gray-100 hover:text-gray-900 transition-colors"
          >
            <span className="sr-only">Close sidebar</span>
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Brand Header */}
        <div className="flex flex-shrink-0 items-center px-6 border-b border-gray-100 pb-5">
          <div>
            <span className="font-display text-2xl font-black tracking-tighter text-brand-primary">
              UrbanThread
            </span>
            <p className="text-xs text-gray-500 font-sans tracking-tight mt-0.5 font-medium">Elevated Essentials</p>
          </div>
        </div>

        {/* Drawer Links */}
        <div className="mt-5 h-0 flex-1 overflow-y-auto px-4">
          <nav className="space-y-1">
            <h3 className="px-3 text-xs font-semibold uppercase tracking-wider text-gray-400 mb-2">Shop Area</h3>
            <button
              onClick={() => navigateTo('home')}
              className={`group flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium transition-colors ${
                currentScreen === 'home'
                  ? 'bg-gray-900 text-white'
                  : 'text-gray-600 hover:bg-gray-50 hover:text-black'
              }`}
            >
              <Home className="h-5 w-5 flex-shrink-0" />
              Home Page
            </button>

            <button
              onClick={() => navigateTo('shop')}
              className={`group flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium transition-colors ${
                currentScreen === 'shop'
                  ? 'bg-gray-900 text-white'
                  : 'text-gray-600 hover:bg-gray-50 hover:text-black'
              }`}
            >
              <ShoppingBag className="h-5 w-5 flex-shrink-0" />
              Shop Catalog
            </button>

            <button
              onClick={() => navigateTo('cart')}
              className={`group flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium transition-colors ${
                currentScreen === 'cart'
                  ? 'bg-gray-900 text-white'
                  : 'text-gray-600 hover:bg-gray-50 hover:text-black'
              }`}
            >
              <ShoppingCart className="h-5 w-5 flex-shrink-0" />
              My Cart
            </button>

            <button
              onClick={() => navigateTo('auth')}
              className={`group flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium transition-colors ${
                currentScreen === 'auth'
                  ? 'bg-gray-900 text-white'
                  : 'text-gray-600 hover:bg-gray-50 hover:text-black'
              }`}
            >
              <User className="h-5 w-5 flex-shrink-0" />
              {user.isLoggedIn ? 'Account Settings' : 'Log In / Register'}
            </button>


          </nav>
        </div>

        {/* Bottom User Profile card in sidebar */}
        <div className="border-t border-gray-100 p-4">
          <div className="flex items-center gap-3 px-2 py-1">
            <img
              className="h-10 w-10 rounded-full border border-gray-200"
              src={
                user.isLoggedIn
                  ? 'https://lh3.googleusercontent.com/aida-public/AB6AXuARU_oG-UXlxXxlCaFVrnK-UtumBi-vJOn2cQn_3dszrWeLrhKB7O8wNgJvD2BIkLZbwXEJMO5XEeb0Mpbw-H8tAZQ4GndFgSMgOWJtWMO_zXbUvU0jvJ2eRZ1HyTJ440Bl1thROx1nmnW5kexW1nMXiTxOINzJiOGRehDR4iJOIF7Ywj0MQ9RWsO6rGjV7GIGW-VCWg_B1F1AkGT6MhuHOKsEZhUgHV3inBtjMTVYHdPiGpoHKJXKR9OvqdvQ7QRr2Q55JcpxeLw'
                  : 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=200'
              }
              alt="User profile"
            />
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-gray-900 truncate">
                {user.isLoggedIn ? user.email : 'Guest Customer'}
              </p>
              <p className="text-xs text-gray-500 truncate">
                {user.isLoggedIn ? 'Admin Privileges' : 'Exploring Closet'}
              </p>
            </div>
          </div>
          {user.isLoggedIn ? (
            <button
              onClick={() => {
                onLogout();
                navigateTo('home');
              }}
              className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl border border-gray-200 px-4 py-2.5 text-xs font-semibold text-gray-700 hover:bg-red-50 hover:text-red-650 hover:border-red-200 transition-colors"
            >
              <LogOut className="h-4 w-4" />
              Sign Out Account
            </button>
          ) : (
            <button
              onClick={() => navigateTo('auth')}
              className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-gray-900 px-4 py-2.5 text-xs font-semibold text-white hover:bg-black transition-colors"
            >
              Log In to Manage
              <ArrowRight className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
