import React from 'react';
import { Facebook, Twitter, Instagram, Youtube, ArrowRight, MapPin, Phone, Mail } from 'lucide-react';
import { ScreenType } from '../types';

interface FooterProps {
  setScreen: (screen: ScreenType) => void;
}

export default function Footer({ setScreen }: FooterProps) {
  return (
    <footer className="bg-[#050505] text-neutral-300 font-sans border-t border-neutral-900">
      <div className="w-full px-6 md:px-12 lg:px-24 py-20">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-16 lg:gap-12">
          
          {/* Brand & About */}
          <div className="space-y-8">
            <h3 className="font-display text-4xl font-extrabold tracking-tighter text-white">
              UrbanThread<span className="text-brand-secondary">.</span>
            </h3>
            <p className="text-sm leading-relaxed text-neutral-400 font-light pr-4">
              Pre-assembled collection of contemporary garments balancing geometry, textile structure, and durability standards for the modern urbanite.
            </p>
            <div className="flex items-center gap-4 pt-2">
              <a href="#" className="w-11 h-11 rounded-full bg-neutral-900/50 flex items-center justify-center text-neutral-400 hover:bg-[#1877F2] hover:text-white transition-all duration-300 hover:scale-110 shadow-lg hover:shadow-[#1877F2]/20">
                <Facebook size={18} />
              </a>
              <a href="#" className="w-11 h-11 rounded-full bg-neutral-900/50 flex items-center justify-center text-neutral-400 hover:bg-gradient-to-tr hover:from-[#f09433] hover:via-[#e6683c] hover:to-[#bc1888] hover:text-white transition-all duration-300 hover:scale-110 shadow-lg hover:shadow-[#bc1888]/20">
                <Instagram size={18} />
              </a>
              <a href="#" className="w-11 h-11 rounded-full bg-neutral-900/50 flex items-center justify-center text-neutral-400 hover:bg-[#1DA1F2] hover:text-white transition-all duration-300 hover:scale-110 shadow-lg hover:shadow-[#1DA1F2]/20">
                <Twitter size={18} />
              </a>
              <a href="#" className="w-11 h-11 rounded-full bg-neutral-900/50 flex items-center justify-center text-neutral-400 hover:bg-[#FF0000] hover:text-white transition-all duration-300 hover:scale-110 shadow-lg hover:shadow-[#FF0000]/20">
                <Youtube size={18} />
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div className="space-y-8">
            <h4 className="text-sm font-bold tracking-[0.2em] text-white uppercase">Explore</h4>
            <ul className="space-y-4">
              {['Home Lobby', 'Shop Catalog', 'Authenticate', 'Merchant Portal'].map((label, idx) => {
                const screenMap: Record<string, ScreenType> = {
                  'Home Lobby': 'home',
                  'Shop Catalog': 'shop',
                  'Authenticate': 'auth',
                  'Merchant Portal': 'admin-dashboard'
                };
                return (
                  <li key={idx}>
                    <button 
                      onClick={() => setScreen(screenMap[label])} 
                      className="text-sm font-light text-neutral-400 hover:text-white transition-colors duration-300 flex items-center gap-2 group"
                    >
                      <span className="w-0 h-px bg-white transition-all duration-300 group-hover:w-4"></span>
                      {label}
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>

          {/* Contact Info */}
          <div className="space-y-8">
            <h4 className="text-sm font-bold tracking-[0.2em] text-white uppercase">Contact</h4>
            <ul className="space-y-5">
              <li className="flex items-start gap-4 group cursor-pointer">
                <div className="w-8 h-8 rounded-full bg-neutral-900 flex items-center justify-center text-neutral-400 group-hover:text-white group-hover:bg-neutral-800 transition-all duration-300 shrink-0">
                  <MapPin size={14} />
                </div>
                <span className="text-sm text-neutral-400 font-light leading-relaxed group-hover:text-neutral-200 transition-colors">120 Fashion Avenue<br/>New York, NY 10001</span>
              </li>
              <li className="flex items-center gap-4 group cursor-pointer">
                <div className="w-8 h-8 rounded-full bg-neutral-900 flex items-center justify-center text-neutral-400 group-hover:text-white group-hover:bg-neutral-800 transition-all duration-300 shrink-0">
                  <Phone size={14} />
                </div>
                <span className="text-sm text-neutral-400 font-light group-hover:text-neutral-200 transition-colors">+1 (555) 123-4567</span>
              </li>
              <li className="flex items-center gap-4 group cursor-pointer">
                <div className="w-8 h-8 rounded-full bg-neutral-900 flex items-center justify-center text-neutral-400 group-hover:text-white group-hover:bg-neutral-800 transition-all duration-300 shrink-0">
                  <Mail size={14} />
                </div>
                <span className="text-sm text-neutral-400 font-light group-hover:text-neutral-200 transition-colors">hello@urbanthread.co</span>
              </li>
            </ul>
          </div>

          {/* Newsletter */}
          <div className="space-y-8">
            <h4 className="text-sm font-bold tracking-[0.2em] text-white uppercase">Newsletter</h4>
            <p className="text-sm font-light text-neutral-400 leading-relaxed">
              Subscribe to receive exclusive updates and early access to new collections.
            </p>
            <form className="relative mt-2" onSubmit={(e) => { e.preventDefault(); alert("Subscribed to the UrbanThread newsletter!"); }}>
              <input 
                type="email" 
                placeholder="Enter your email" 
                required
                className="w-full bg-black border-b border-neutral-800 py-3 pl-2 pr-12 text-sm font-light text-white placeholder-neutral-600 focus:outline-none focus:border-white transition-all duration-300"
              />
              <button 
                type="submit" 
                className="absolute right-0 top-1/2 -translate-y-1/2 w-8 h-8 flex items-center justify-center text-neutral-500 hover:text-white hover:translate-x-1 transition-all duration-300"
              >
                <ArrowRight size={18} />
              </button>
            </form>
          </div>
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="border-t border-neutral-900 bg-[#020202]">
        <div className="w-full px-6 md:px-12 lg:px-24 py-8 flex flex-col md:flex-row justify-between items-center gap-6">
          <p className="text-xs font-light text-neutral-500">
            &copy; {new Date().getFullYear()} UrbanThread Essentials CO. All rights reserved.
          </p>
          <div className="flex flex-wrap justify-center gap-8 text-xs font-light text-neutral-500">
            <a href="#" className="hover:text-white transition-colors duration-300">Privacy Policy</a>
            <a href="#" className="hover:text-white transition-colors duration-300">Terms of Service</a>
            <a href="#" className="hover:text-white transition-colors duration-300">Shipping Info</a>
          </div>
        </div>
      </div>
    </footer>
  );
}
