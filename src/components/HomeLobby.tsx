import React, { useState, useEffect } from 'react';
import { ArrowRight, Diamond, Truck, Recycle, ArrowUpRight, CheckCircle2, Plus, Minus } from 'lucide-react';
import { Product, ScreenType } from '../types';
// @ts-ignore
import heroImage1 from '../assets/images/premium_tshirts_hero_1780749317595.png';
// @ts-ignore
import heroImage2 from '../assets/images/hero_carousel_1_1780749811731.png';
// @ts-ignore
import heroImage3 from '../assets/images/hero_carousel_2_1780749827664.png';
// @ts-ignore
import heroImage4 from '../assets/images/hero_carousel_3_1780749842544.png';
// @ts-ignore
import heroImage5 from '../assets/images/hero_carousel_4_1780749853822.png';

const carouselImages = [heroImage1, heroImage2, heroImage3, heroImage4, heroImage5];

interface HomeLobbyProps {
  products: Product[];
  setScreen: (screen: ScreenType) => void;
  onSelectProduct: (product: Product) => void;
  setSelectedCategoryFilter: (category: string) => void;
}

export default function HomeLobby({
  products,
  setScreen,
  onSelectProduct,
  setSelectedCategoryFilter
}: HomeLobbyProps) {
  const [emailSub, setEmailSub] = useState('');
  const [subscribed, setSubscribed] = useState(false);
  const [openFaq, setOpenFaq] = useState<number | null>(null);
  const [currentSlide, setCurrentSlide] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % carouselImages.length);
    }, 5000);
    return () => clearInterval(timer);
  }, []);

  const faqs = [
    {
      question: "What is the standard shipping time?",
      answer: "Express shipping takes 2-3 business days domestically. All orders over $50 include complimentary tracked shipping automatically applied at checkout."
    },
    {
      question: "Do you offer international shipping?",
      answer: "Yes, we ship worldwide. International delivery typically takes 5-10 business days depending on the destination and customs processing."
    },
    {
      question: "What is your return policy?",
      answer: "We accept returns within 30 days of delivery for unworn, unwashed items in their original condition with all tags attached. Returns are processed within 3-5 days."
    },
    {
      question: "How do your t-shirts fit?",
      answer: "Our core essentials feature a tailored, modern fit. For our Oversized Silhouette collection, we recommend ordering your true size to achieve the intended relaxed streetwear drape."
    },
    {
      question: "Are your fabrics sustainably sourced?",
      answer: "Absolutely. We exclusively use ethically sourced Peruvian cotton and are deeply committed to carbon-neutral packaging and fair conscious manufacturing practices."
    }
  ];

  // Best sellers: filter from list
  const bestSellers = products.filter(p => p.isBestSeller || p.rating >= 4.7).slice(0, 3);

  const handleCategoryNav = (cat: string) => {
    setSelectedCategoryFilter(cat);
    setScreen('shop');
  };

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!emailSub.trim()) return;
    setSubscribed(true);
    setTimeout(() => {
      setSubscribed(false);
      setEmailSub('');
    }, 4000);
  };

  return (
    <div className="animate-fade-in">
      {/* 1. Hero Section */}
      <section className="relative min-h-[580px] md:min-h-[660px] flex items-center justify-center overflow-hidden bg-white">
        <div className="absolute inset-0 z-0 select-none bg-gray-100">
          {carouselImages.map((img, index) => (
            <img
              key={index}
              alt={`Hero Carousel ${index + 1}`}
              className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-1000 ${
                index === currentSlide ? 'opacity-100 z-10' : 'opacity-0 z-0'
              }`}
              src={img}
            />
          ))}
          {/* Subtle text legibility gradient */}
          <div className="absolute inset-0 bg-gradient-to-r from-white/60 via-white/10 to-transparent pointer-events-none z-10"></div>
        </div>

        <div className="relative z-10 w-full w-full px-6 md:px-12 lg:px-24 py-16 md:py-24 text-left">
          <div className="max-w-2xl">
            <h1 className="font-display text-4xl sm:text-5xl md:text-6xl font-extrabold tracking-tight text-[#0c1014] leading-none mb-6">
              Premium T-Shirts <br />
              <span className="text-gray-600 font-normal">for Everyday Style</span>
            </h1>
            <p className="font-sans text-base sm:text-lg text-gray-600 leading-relaxed max-w-lg mb-8">
              Experience uncompromising comfort and minimalist design. Tailored from the world's finest organic cottons to give you a silhouette of effortless elegance.
            </p>
            <div className="flex flex-col sm:flex-row gap-4">
              <button
                onClick={() => handleCategoryNav('All')}
                className="bg-[#0c1014] text-white font-sans text-sm font-semibold tracking-widest uppercase py-4 px-8 rounded-lg hover:bg-black hover:-translate-y-0.5 active:translate-y-0 transition-all duration-200 shadow-sm"
              >
                Shop Now
              </button>
              <button
                onClick={() => handleCategoryNav('Minimalist')}
                className="bg-transparent text-[#0c1014] border border-gray-300 font-sans text-sm font-semibold tracking-widest uppercase py-4 px-8 rounded-lg hover:bg-white/50 hover:border-black transition-all duration-200"
              >
                Explore Minimalist
              </button>
            </div>
          </div>
        </div>


      </section>

      {/* 2. Bento Category Section */}
      <section className="py-20 w-full px-6 md:px-12 lg:px-24">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-10">
          <div>
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-gray-900">
              Shop by Category
            </h2>
            <p className="text-sm text-gray-500 font-sans mt-1">Carefully organized garments for effortless wardrobes</p>
          </div>
          <button
            onClick={() => handleCategoryNav('All')}
            className="group flex items-center gap-1 text-sm font-semibold tracking-wider text-gray-905 hover:text-black mt-2 md:mt-0 transition-colors"
          >
            Explore Catalog <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
          </button>
        </div>

        {/* Bento Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 h-[800px] md:h-[500px]">
          {/* Main Large Column (Oversized Fit) */}
          <button
            onClick={() => handleCategoryNav('Oversized')}
            className="md:col-span-2 md:row-span-2 group relative rounded-2xl overflow-hidden block text-left h-full focus:outline-none"
          >
            <img
              alt="Oversized Streetwear Fitting"
              className="w-full h-full object-cover transition-transform duration-[8s] group-hover:scale-105"
              src="https://lh3.googleusercontent.com/aida-public/AB6AXuB9D3RmkNGvlPGitkzrT72J0MBRBmzOdcO0-Y_LhEcEj6ZhpkfSxTNu8nO70xJmXXr99GekKCCZQ255EJXChSJenFJcc3N3ayQ1bvavp9QCzMnHo5jtPQtqvUWpSA6T0R8qlYo0GqSYS4EJGDwzEE5frbaPBrYZl1_Zx22rWYebigFMKsWpW5Yj5PGJv5NdPGsx34lBAT-G_7Ldp61n6InXOwO2ojgTqgH0zsTzDuFnIhusexv62Hmg0f6glhojzOiWBr--MoiHoQ"
            />
            {/* Overlay gradient */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/10 to-transparent"></div>
            <div className="absolute bottom-6 left-6 pr-6">
              <span className="text-[10px] uppercase tracking-widest font-bold text-white/70 bg-white/10 px-2.5 py-1 rounded-full backdrop-blur-sm border border-white/10">Essentials Collection</span>
              <h3 className="font-display text-2xl sm:text-3xl font-bold text-white mt-3">Oversized Silhouette</h3>
              <p className="text-sm text-white/80 font-sans max-w-sm mt-1 mb-3">Heavy drape relaxed fitting tees perfect for casual high-fashion streetwear styling.</p>
              <span className="font-sans text-xs font-bold text-white uppercase tracking-wider flex items-center gap-2 group-hover:underline">
                Shop Now <ArrowUpRight className="h-3.5 w-3.5" />
              </span>
            </div>
          </button>

          {/* Smaller Category 1 (Graphic Folded stack) */}
          <button
            onClick={() => handleCategoryNav('Graphic')}
            className="group relative rounded-2xl overflow-hidden block text-left h-full focus:outline-none"
          >
            <img
              alt="Folded Graphic T-Shirts Stack"
              className="w-full h-full object-cover transition-transform duration-[8s] group-hover:scale-105"
              src="https://lh3.googleusercontent.com/aida-public/AB6AXuCZWmjM5EwFa4DskEWWi71oiyX16l4X6uzSt0Ab8dogpyozl59BbyyRcWT2xF9VrMSe5DyYmm_NNiMnE4VL4KcsoR2QMwqJ4-7952dPgGIK88iF6UjiRgDv3n1GAoH5c1SWWu5vfukMQh_rbtu47SUY38optTTeRTgvMKlpwKHK1H_GRVmJ26sP_mqYFIgpGC-rvUvNFm8ecpm4Jf00BNM_dRA9mbc8TCX9xU5H3RciNerabghTpyL9g90ybRH9C_KsL1wY935IZg"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent"></div>
            <div className="absolute bottom-6 left-6">
              <h3 className="font-display text-lg font-bold text-white">Graphic Tees</h3>
              <span className="text-xs font-sans text-white/90 group-hover:underline">View Graphic Art</span>
            </div>
          </button>

          {/* Smaller Category 2 (Minimalisty Flatlay) */}
          <button
            onClick={() => handleCategoryNav('Minimalist')}
            className="group relative rounded-2xl overflow-hidden block text-left h-full focus:outline-none"
          >
            <img
              alt="White Polo Flatlay With Accessories"
              className="w-full h-full object-cover transition-transform duration-[8s] group-hover:scale-105"
              src="https://lh3.googleusercontent.com/aida-public/AB6AXuDL8P01OEnB4x-QQrXOj4JWeg2FmGwL1eRZy1nN26FaD1aIhIl-XymkogE6Zm2RNWusKGslnmQQnij2I2pOCHMSHA1AnxrbyWDAw4uGErgWTFh4hLE2D6xenh4lc4MbhnLC1KM9-lp6fu_w9nbG65Gz8gehx3MLnhi53e95iIUb2yAqjuMM7fZ8SCIz-HOtGXWjyMoIL5PbIOKXe-HEgNfwLP9NLzMgmW4BkUNaYHG-sq1GHgtNb9eVn_eA7tFZZo9rCdHMgZjU7A"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent"></div>
            <div className="absolute bottom-6 left-6">
              <h3 className="font-display text-lg font-bold text-white">Core Minimalist Essentials</h3>
              <span className="text-xs font-sans text-white/90 group-hover:underline">Explore Clean Cuts</span>
            </div>
          </button>
        </div>
      </section>

      {/* 3. Best Sellers Section */}
      <section className="py-20 bg-[#f7fafd]">
        <div className="w-full px-6 md:px-12 lg:px-24">
          <div className="flex justify-between items-baseline mb-12">
            <div>
              <h2 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-gray-900">
                Best Sellers
              </h2>
              <p className="text-sm text-gray-500 font-sans mt-1">Approved by our design community as wardrobe foundations</p>
            </div>
            <button
              onClick={() => handleCategoryNav('All')}
              className="text-sm font-bold tracking-wider uppercase text-gray-950 hover:underline underline-offset-4"
            >
              View All
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {bestSellers.map(product => (
              <div
                key={product.id}
                onClick={() => {
                  onSelectProduct(product);
                  setScreen('product-detail');
                }}
                className="group cursor-pointer flex flex-col bg-white rounded-xl overflow-hidden shadow-sm hover:shadow-md transition-all duration-300 transform hover:-translate-y-1"
              >
                <div className="aspect-[4/5] overflow-hidden bg-gray-100 relative">
                  <img
                    alt={product.name}
                    className="w-full h-full object-cover object-center transition-transform duration-500 group-hover:scale-104"
                    src={product.imageUrl}
                  />
                  {product.isNew && (
                    <span className="absolute top-4 left-4 bg-black text-white text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded">
                      New
                    </span>
                  )}
                  {product.originalPrice && (
                    <span className="absolute top-4 right-4 bg-red-600 text-white text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded">
                      Sale
                    </span>
                  )}
                </div>
                <div className="p-5 flex flex-col flex-1 justify-between">
                  <div>
                    <span className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">{product.brand}</span>
                    <h3 className="font-sans text-base font-semibold text-gray-900 mt-0.5 group-hover:text-brand-secondary transition-colors truncate">
                      {product.name}
                    </h3>
                  </div>
                  <div className="flex items-center justify-between mt-4 border-t border-gray-50 pt-3">
                    <p className="font-sans text-sm font-semibold text-gray-900">
                      ₹{product.price ? product.price.toFixed(2) : '35.00'}
                      {product.originalPrice && (
                        <span className="text-xs text-gray-400 line-through font-normal ml-2">
                          ₹{product.originalPrice.toFixed(2)}
                        </span>
                      )}
                    </p>
                    <span className="text-xs font-semibold text-[#0c1014] flex items-center gap-1 group-hover:translate-x-1.5 transition-transform duration-300">
                      View Details <ArrowRight className="h-3 w-3" />
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 4. Brand Values Section */}
      <section className="py-24 bg-[#0a0a0a] text-white">
        <div className="w-full px-6 md:px-12 lg:px-24">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-16">
            <div className="flex flex-col items-center text-center group cursor-pointer">
              <div className="h-20 w-20 rounded-full bg-neutral-900 flex items-center justify-center mb-8 border border-neutral-800 group-hover:border-white transition-all duration-500 group-hover:scale-110 shadow-lg group-hover:shadow-white/10">
                <Diamond className="h-8 w-8 text-neutral-400 group-hover:text-white transition-colors duration-500" />
              </div>
              <h3 className="font-display text-xl font-bold tracking-wider uppercase mb-3">Premium Fabric</h3>
              <p className="font-sans text-sm text-neutral-400 leading-relaxed max-w-sm group-hover:text-neutral-300 transition-colors duration-500">
                Ethically sourced, ultra-soft Peruvian cotton blends designed to withstand the test of time.
              </p>
            </div>

            <div className="flex flex-col items-center text-center group cursor-pointer">
              <div className="h-20 w-20 rounded-full bg-neutral-900 flex items-center justify-center mb-8 border border-neutral-800 group-hover:border-white transition-all duration-500 group-hover:scale-110 shadow-lg group-hover:shadow-white/10">
                <Truck className="h-8 w-8 text-neutral-400 group-hover:text-white transition-colors duration-500" />
              </div>
              <h3 className="font-display text-xl font-bold tracking-wider uppercase mb-3">Fast Express Delivery</h3>
              <p className="font-sans text-sm text-neutral-400 leading-relaxed max-w-sm group-hover:text-neutral-300 transition-colors duration-500">
                Complimentary tracked express direct shipping on of all orders exceeding $50.
              </p>
            </div>

            <div className="flex flex-col items-center text-center group cursor-pointer">
              <div className="h-20 w-20 rounded-full bg-neutral-900 flex items-center justify-center mb-8 border border-neutral-800 group-hover:border-white transition-all duration-500 group-hover:scale-110 shadow-lg group-hover:shadow-white/10">
                <Recycle className="h-8 w-8 text-neutral-400 group-hover:text-white transition-colors duration-500" />
              </div>
              <h3 className="font-display text-xl font-bold tracking-wider uppercase mb-3">Sustainable Circle</h3>
              <p className="font-sans text-sm text-neutral-400 leading-relaxed max-w-sm group-hover:text-neutral-300 transition-colors duration-500">
                Deeply committed to carbon neutral, eco-friendly packaging and fair conscious manufacturing.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 5. Testimonials Marquee */}
      <section className="py-24 bg-white overflow-hidden border-t border-gray-100">
        <div className="text-center mb-16">
          <h2 className="font-display text-3xl font-extrabold tracking-tight text-gray-900 sm:text-4xl">
            What Our Community Says
          </h2>
        </div>
        <div className="relative w-full overflow-hidden flex whitespace-nowrap before:content-[''] before:absolute before:left-0 before:top-0 before:w-32 before:h-full before:bg-gradient-to-r before:from-white before:to-transparent before:z-10 after:content-[''] after:absolute after:right-0 after:top-0 after:w-32 after:h-full after:bg-gradient-to-l after:from-white after:to-transparent after:z-10">
          <div className="flex animate-marquee min-w-full items-center">
            {[
              { text: "The fit is absolutely perfect. I've never worn anything this comfortable.", author: "James T." },
              { text: "UrbanThread has completely redefined my wardrobe. Simply amazing quality.", author: "Sarah L." },
              { text: "I love the minimalist aesthetic. Fast shipping and excellent service.", author: "Michael B." },
              { text: "Durable, stylish, and incredibly soft. These are my new go-to essentials.", author: "Emily R." },
              { text: "The premium fabrics make a huge difference. I'm a customer for life.", author: "David K." },
              { text: "Every piece feels tailored specifically for me. Highly recommended!", author: "Jessica M." },
              { text: "Finally, a brand that delivers on both style and sustainability. 10/10.", author: "Chris W." },
              // Duplicate for seamless loop
              { text: "The fit is absolutely perfect. I've never worn anything this comfortable.", author: "James T." },
              { text: "UrbanThread has completely redefined my wardrobe. Simply amazing quality.", author: "Sarah L." },
              { text: "I love the minimalist aesthetic. Fast shipping and excellent service.", author: "Michael B." },
              { text: "Durable, stylish, and incredibly soft. These are my new go-to essentials.", author: "Emily R." },
              { text: "The premium fabrics make a huge difference. I'm a customer for life.", author: "David K." },
              { text: "Every piece feels tailored specifically for me. Highly recommended!", author: "Jessica M." },
              { text: "Finally, a brand that delivers on both style and sustainability. 10/10.", author: "Chris W." }
            ].map((testimonial, idx) => (
              <div key={idx} className="mx-6 w-96 shrink-0 bg-gray-50 border border-gray-100 rounded-2xl p-8 shadow-sm hover:shadow-md transition-shadow duration-300 whitespace-normal text-center">
                <p className="text-gray-600 font-sans italic mb-6 leading-relaxed">
                  "{testimonial.text}"
                </p>
                <div className="flex items-center justify-center gap-1 text-yellow-400 mb-2">
                  {[...Array(5)].map((_, i) => <svg key={i} xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor"><path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" /></svg>)}
                </div>
                <p className="font-display font-bold text-gray-900 text-sm tracking-wide uppercase">
                  — {testimonial.author}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 6. FAQ Section */}
      <section className="py-24 bg-white border-t border-gray-100">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="font-display text-3xl font-extrabold tracking-tight text-gray-900 sm:text-4xl">
              Frequently Asked Questions
            </h2>
            <p className="mt-4 text-base text-gray-500 font-sans">
              Everything you need to know about our products, shipping, and policies.
            </p>
          </div>

          <div className="space-y-4">
            {faqs.map((faq, index) => (
              <div 
                key={index} 
                className="border border-gray-200 rounded-2xl overflow-hidden transition-all duration-200 hover:border-gray-300"
              >
                <button
                  onClick={() => setOpenFaq(openFaq === index ? null : index)}
                  className="w-full px-6 py-5 flex items-center justify-between text-left focus:outline-none bg-white"
                >
                  <span className="font-sans font-semibold text-gray-900 text-sm sm:text-base">
                    {faq.question}
                  </span>
                  <span className="ml-6 flex items-center justify-center h-6 w-6 text-gray-400 bg-gray-50 rounded-full">
                    {openFaq === index ? (
                      <Minus className="h-3.5 w-3.5 text-black" />
                    ) : (
                      <Plus className="h-3.5 w-3.5" />
                    )}
                  </span>
                </button>
                
                {openFaq === index && (
                  <div className="px-6 pb-6 pt-0 animate-fade-in">
                    <p className="text-sm text-gray-500 font-sans leading-relaxed">
                      {faq.answer}
                    </p>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
