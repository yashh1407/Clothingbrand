import { useState, FormEvent } from 'react';
import { ShieldCheck, User as UserIcon, Lock, ArrowRight, CornerUpLeft, Loader2 } from 'lucide-react';
import { User as UserType } from '../types';

interface AdminLoginProps {
  onLogin: (user: UserType) => void;
  onBackToStore: () => void;
}

export default function AdminLogin({ onLogin, onBackToStore }: AdminLoginProps) {
  const [username, setUsername] = useState('admin');
  const [password, setPassword] = useState('admin123');
  const [isAuthenticating, setIsAuthenticating] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMessage('');

    if (!username.trim() || !password.trim()) {
      setErrorMessage('Please provide both administrative username and passcode.');
      return;
    }

    setIsAuthenticating(true);

    try {
      const response = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: username.trim(), password })
      });

      setIsAuthenticating(false);

      if (!response.ok) {
        setErrorMessage('Access Denied. Incorrect administrative credentials.');
        return;
      }
      
      const adminUser: UserType = {
        email: username.trim() + '@urbanthread.co',
        isAdmin: true,
        isLoggedIn: true
      };

      onLogin(adminUser);
    } catch (error) {
      setIsAuthenticating(false);
      setErrorMessage('Network error attempting to verify credentials.');
    }
  };

  return (
    <div className="min-h-[80vh] flex flex-col items-center justify-center bg-gray-50/50 px-4 py-16 font-sans">
      <div className="w-full max-w-md bg-white border border-gray-150 rounded-3xl p-8 sm:p-10 shadow-xl shadow-gray-100 animate-fade-in">
        {/* Brand Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center h-14 w-14 rounded-2xl bg-black text-white mb-4 shadow-md">
            <ShieldCheck className="h-7 w-7" />
          </div>
          <span className="text-xs font-bold text-gray-400 uppercase tracking-widest block mb-1">
            Secure Entry Point
          </span>
          <h2 className="font-display text-2xl font-black text-gray-900 tracking-tight">
            Merchant Workspace
          </h2>
          <p className="text-sm text-gray-550 mt-1.5 leading-relaxed">
            Please authenticate using authorized workspace administrator credentials.
          </p>
        </div>

        {/* Warning notification */}
        <div className="mb-6 p-4 bg-amber-50/80 border border-amber-200/60 rounded-2xl text-xs text-amber-800 leading-relaxed font-medium">
          <p className="flex gap-2 items-start">
            <span className="font-bold">NOTICE:</span>
            Enterprise restricted terminal. All navigation traces and configuration edits are stored in diagnostic system registries.
          </p>
        </div>

        {errorMessage && (
          <div className="mb-6 p-3 bg-red-50 border border-red-200 rounded-xl text-xs text-red-650 font-medium">
            {errorMessage}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Username input field */}
          <div>
            <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">
              Administrator Username
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-gray-400 pointer-events-none">
                <UserIcon className="h-4 w-4" />
              </span>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full pl-10 pr-4 h-12 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-black focus:bg-white transition-all font-medium text-gray-900"
                placeholder="admin"
                required
              />
            </div>
          </div>

          {/* Password field */}
          <div>
            <div className="flex justify-between items-center mb-2">
              <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider">
                Access Token / Passcode
              </label>
              <span className="text-[11px] text-gray-450 hover:underline cursor-pointer">
                Forgot Token?
              </span>
            </div>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-gray-400 pointer-events-none">
                <Lock className="h-4 w-4" />
              </span>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full pl-10 pr-4 h-12 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-black focus:bg-white transition-all font-medium text-gray-900"
                placeholder="••••••••"
                required
              />
            </div>
          </div>

          {/* Submitting button */}
          <button
            type="submit"
            disabled={isAuthenticating}
            className="w-full h-12 bg-black hover:bg-gray-900 text-white font-semibold text-sm rounded-xl px-4 py-3 transition-colors flex items-center justify-center gap-2 cursor-pointer shadow-md select-none disabled:opacity-75 disabled:cursor-wait"
          >
            {isAuthenticating ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin text-white" />
                Validating Security Tokens...
              </>
            ) : (
              <>
                Grant System Authorization
                <ArrowRight className="h-4 w-4" />
              </>
            )}
          </button>
        </form>

        {/* Back to main storefront trigger */}
        <div className="mt-8 pt-6 border-t border-gray-100 text-center">
          <button
            onClick={onBackToStore}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-gray-500 hover:text-black transition-colors"
          >
            <CornerUpLeft className="h-3.5 w-3.5" />
            Return to Public Storefront
          </button>
        </div>
      </div>
    </div>
  );
}
