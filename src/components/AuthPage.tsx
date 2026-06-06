import { useState, FormEvent } from 'react';
import { ShieldCheck, Mail, Lock, ArrowRight, CornerUpLeft } from 'lucide-react';
import { ScreenType, User as UserType } from '../types';

interface AuthPageProps {
  setScreen: (screen: ScreenType) => void;
  onLogin: (user: UserType) => void;
  user: UserType;
}

export default function AuthPage({
  setScreen,
  onLogin,
  user
}: AuthPageProps) {
  const [isLoginState, setIsLoginState] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isAuthorizing, setIsAuthorizing] = useState(false);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password.trim()) {
      alert('Please fill out all email/password required inputs.');
      return;
    }

    if (!isLoginState && password !== confirmPassword) {
      alert('Passwords do not match. Please verify your typing.');
      return;
    }

    setIsAuthorizing(true);
    
    // Simulate API round-trip delay
    setTimeout(() => {
      setIsAuthorizing(false);
      
      // Auto-assign normal user status
      const loggedUser: UserType = {
        email: email.trim(),
        isAdmin: false, 
        isLoggedIn: true
      };
      
      onLogin(loggedUser);
      setScreen('home'); // Redirect safely to home
    }, 1200);
  };

  const handleSocialAuth = (provider: 'Google' | 'Apple') => {
    setIsAuthorizing(true);
    setTimeout(() => {
      setIsAuthorizing(false);
      const socialUser: UserType = {
        email: `${provider.toLowerCase()}User@urbanthread.com`,
        isAdmin: false,
        isLoggedIn: true
      };
      onLogin(socialUser);
      setScreen('home'); // Redirect back home
    }, 800);
  };

  return (
    <div className="min-h-[calc(100vh-140px)] flex animate-fade-in">
      {/* 1. Left Hemisphere: Elegant fashion editorial banner (Hidden on mobile) */}
      <div className="hidden md:block w-1/2 relative bg-gray-50 overflow-hidden select-none">
        <div className="absolute inset-0 bg-black/10 z-10"></div>
        <img
          alt="Fashion Editorial model"
          className="absolute inset-0 w-full h-full object-cover object-center grayscale-[20%] transition-transform duration-[20s] hover:scale-103"
          src="https://lh3.googleusercontent.com/aida-public/AB6AXuDcSJRVJBUQlo1Dh_BRmD1f2cpwJMPVBpFsE2NrIM-PUr0eU_aNojtw4Nddm-r1at2hqm-mmLNiFn4pVUAriVuZPq2wEUPOlBmVncy1X36ZoYtaVgPmwCfo8qKm9Y1sd7HejR9dMXODrIMqIAgEQcIKQQCrwITSP95C8eft01IE-RJjiIdrk_I1HKAA4W1Dw9CYCBBzluAMuub6U3KD1-vMUi5ym8cOC-JYp6yXP1oO917NEK5YysGFb4iy9dyewTpro_in2kxtKg"
          referrerPolicy="no-referrer"
        />
        <div className="absolute bottom-12 left-12 z-20">
          <h2 className="font-display text-4xl sm:text-5xl text-white font-extrabold tracking-tighter leading-none">
            Elevated <br />
            <span className="text-gray-200 font-normal">Essentials.</span>
          </h2>
        </div>
      </div>

      {/* 2. Right Hemisphere: Interactive Authentication form canvas */}
      <div className="w-full md:w-1/2 flex flex-col justify-center items-center px-6 py-12 relative bg-white">
        {/* Back navigation */}
        <button
          onClick={() => setScreen('home')}
          className="absolute top-8 left-8 flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-gray-400 hover:text-black transition-colors"
        >
          <CornerUpLeft className="h-4 w-4" /> Return to Store
        </button>

        {/* Content Box */}
        <div className="w-full max-w-sm space-y-8 animate-fade-in font-sans">
          <div className="text-center">
            <h1 className="font-display text-2xl sm:text-3xl font-black text-gray-900 tracking-tighter">
              UrbanThread
            </h1>
            <p className="text-xs text-gray-400 uppercase tracking-widest font-sans font-bold mt-1.5">
              Secure Shopper Gateway
            </p>
          </div>

          {/* LogIn/Register Dual State Slider */}
          <div className="bg-gray-100 p-1.5 rounded-full flex relative select-none">
            <button
              onClick={() => setIsLoginState(true)}
              className={`flex-1 py-2 text-xs font-bold uppercase tracking-wider rounded-full transition-all duration-300 ${
                isLoginState
                  ? 'bg-white text-gray-900 shadow-sm'
                  : 'text-gray-500 hover:text-gray-900 bg-transparent'
              }`}
            >
              Log In
            </button>
            <button
              onClick={() => setIsLoginState(false)}
              className={`flex-1 py-2 text-xs font-bold uppercase tracking-wider rounded-full transition-all duration-300 ${
                !isLoginState
                  ? 'bg-white text-gray-900 shadow-sm'
                  : 'text-gray-500 hover:text-gray-900 bg-transparent'
              }`}
            >
              Register
            </button>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="relative">
              <Mail className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Email Address"
                className="w-full bg-gray-50 border border-gray-150 rounded-xl pl-12 pr-4 py-3 text-sm focus:outline-none focus:border-black focus:bg-white transition-all font-sans"
              />
            </div>

            <div className="relative">
              <Lock className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Password Security"
                className="w-full bg-gray-50 border border-gray-150 rounded-xl pl-12 pr-4 py-3 text-sm focus:outline-none focus:border-black focus:bg-white transition-all font-sans"
              />
            </div>

            {/* Confirm password visible in register mode only */}
            {!isLoginState && (
              <div className="relative animate-fade-in">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                <input
                  type="password"
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Confirm Password"
                  className="w-full bg-gray-50 border border-gray-150 rounded-xl pl-12 pr-4 py-3 text-sm focus:outline-none focus:border-black focus:bg-white transition-all font-sans"
                />
              </div>
            )}

            {/* Forgot password */}
            {isLoginState && (
              <div className="text-right">
                <button
                  type="button"
                  onClick={() => alert('Forgot Password link dispatched to email dummy!')}
                  className="text-xs text-gray-400 hover:text-black underline underline-offset-4"
                >
                  Forgot Password?
                </button>
              </div>
            )}

            <button
              type="submit"
              disabled={isAuthorizing}
              className="w-full h-14 bg-[#0c1014] text-white rounded-xl text-xs font-bold uppercase tracking-widest hover:bg-black transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
            >
              {isAuthorizing ? (
                <span>Validating Gateway...</span>
              ) : (
                <>
                  <span>{isLoginState ? 'Access Account' : 'Create Account'}</span>
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>
          </form>

          {/* Divider */}
          <div className="flex items-center gap-4 py-2">
            <div className="flex-1 h-px bg-gray-150" />
            <span className="text-[10px] text-gray-400 uppercase tracking-widest font-bold font-sans">Or authenticate with</span>
            <div className="flex-1 h-px bg-gray-150" />
          </div>

          {/* Social options */}
          <div className="grid grid-cols-2 gap-3 pb-2">
            <button
              onClick={() => handleSocialAuth('Google')}
              className="flex items-center justify-center gap-2 border border-gray-200 rounded-xl p-3 text-xs font-bold hover:bg-gray-50 hover:border-black transition-all text-gray-700"
            >
              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
                <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
                <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
                <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" />
                <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
              </svg>
              Google
            </button>
            <button
              onClick={() => handleSocialAuth('Apple')}
              className="flex items-center justify-center gap-2 border border-gray-200 rounded-xl p-3 text-xs font-bold hover:bg-gray-50 hover:border-black transition-all text-gray-700"
            >
              <svg className="w-4 h-4 text-gray-900" fill="currentColor" viewBox="0 0 24 24">
                <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5 1.87 3.29 1.87 1.28 0 2.22-2.3 3.49-2.17.53.05 2.02.24 2.98 2.4-7.82 3.25-6.52 14.54 1.13 10.45zM15.97 4.17c.56-.68.94-1.62.84-2.57-.81.03-1.8.54-2.38 1.22-.48.55-.9 1.51-.78 2.45.9.07 1.77-.42 2.32-1.1z" />
              </svg>
              Apple
            </button>
          </div>

          <p className="text-[10px] text-gray-400 text-center leading-relaxed">
            By proceeding, you agree to comply with UrbanThread's <a className="underline hover:text-black" href="#">Sovereign Terms of Service</a> and <a className="underline hover:text-black" href="#">General Privacy Codes</a>.
          </p>
        </div>
      </div>
    </div>
  );
}
