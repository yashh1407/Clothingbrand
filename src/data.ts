import { Product, Order } from './types';

export const INITIAL_PRODUCTS: Product[] = [
  {
    id: 'classic-tee',
    name: 'Classic Essential Tee',
    price: 29.00,
    originalPrice: 35.00,
    imageUrl: 'https://images.unsplash.com/photo-1521572267360-ee0c2909d518?auto=format&fit=crop&q=80&w=600',
    gallery: [
      'https://images.unsplash.com/photo-1521572267360-ee0c2909d518?auto=format&fit=crop&q=80&w=600'
    ],
    category: 'Minimalist',
    rating: 4.8,
    reviewsCount: 128,
    colors: ['#ffffff', '#2a2a2a', '#8c9182'],
    colorNames: ['White', 'Onyx', 'Sage'],
    sizes: ['S', 'M', 'L', 'XL'],
    description: 'Crafted from 100% organic Peruvian Pima cotton for exceptional softness and durability. Featuring a relaxed, modern fit and sturdy double-needle ribbed collar, this is the definitive everyday staple.',
    isBestSeller: true,
    isFeatured: true,
    stock: 250,
    sku: 'UT-TEE-001',
    brand: 'UrbanThread Essentials'
  },
  {
    id: 'heavyweight-boxy-tee',
    name: 'Heavyweight Boxy Tee',
    price: 45.00,
    imageUrl: 'https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?auto=format&fit=crop&q=80&w=600',
    gallery: [
      'https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?auto=format&fit=crop&q=80&w=600'
    ],
    category: 'Heavyweight',
    rating: 4.7,
    reviewsCount: 84,
    colors: ['#1c1c1c', '#ffffff'],
    colorNames: ['Deep Charcoal', 'White'],
    sizes: ['S', 'M', 'L', 'XL'],
    description: 'Perfectly retro boxy silhouette t-shirt constructed using coarse open-end carded cotton. Robust dry hand feel that molds to your shape, conveying structured quiet luxury in a timeless heavy weave.',
    isFeatured: true,
    stock: 80,
    sku: 'UT-TEE-002',
    brand: 'UrbanThread Atelier'
  },
  {
    id: 'oversized-pocket-tee',
    name: 'Streetwear Oversized Pocket Tee',
    price: 39.00,
    originalPrice: 48.00,
    imageUrl: 'https://images.unsplash.com/photo-1503342217505-b0a15ec3261c?auto=format&fit=crop&q=80&w=600',
    gallery: [
      'https://images.unsplash.com/photo-1503342217505-b0a15ec3261c?auto=format&fit=crop&q=80&w=600'
    ],
    category: 'Oversized',
    rating: 4.6,
    reviewsCount: 52,
    colors: ['#3c3d3e', '#8c8270'],
    colorNames: ['Charcoal', 'Sand'],
    sizes: ['S', 'M', 'L', 'XL'],
    description: 'Designed with dropped shoulders and a heavy ribbed neck, this heavyweight tee features a reinforced pocket and a modern street-inspired relaxed drape.',
    stock: 120,
    sku: 'UT-TEE-003',
    brand: 'UrbanThread Essentials'
  },
  {
    id: 'vintage-crest-tee',
    name: 'Vintage Crest Graphic Tee',
    price: 49.00,
    originalPrice: 58.05,
    imageUrl: 'https://images.unsplash.com/photo-1576566588028-4147f3842f27?auto=format&fit=crop&q=80&w=600',
    gallery: [
      'https://images.unsplash.com/photo-1576566588028-4147f3842f27?auto=format&fit=crop&q=80&w=600'
    ],
    category: 'Graphic',
    rating: 4.9,
    reviewsCount: 198,
    colors: ['#d2c9bd', '#1a1a1a', '#5c6e7a'],
    colorNames: ['Chalk Sand', 'Onyx', 'Slate Blue'],
    sizes: ['S', 'M', 'L', 'XL'],
    description: 'Features a beautifully cracked retro screenprint on custom fade-washed jersey. Pre-shrunk and silicon-washed for a genuine lived-in handfeel from the very first wear.',
    isNew: true,
    stock: 150,
    sku: 'UT-TEE-004',
    brand: 'UrbanThread Essentials'
  },
  {
    id: 'retro-athletics-tee',
    name: 'Retro Athletics Club Tee',
    price: 42.00,
    imageUrl: 'https://images.unsplash.com/photo-1562157873-818bc0726f68?auto=format&fit=crop&q=80&w=600',
    gallery: [
      'https://images.unsplash.com/photo-1562157873-818bc0726f68?auto=format&fit=crop&q=80&w=600'
    ],
    category: 'Vintage',
    rating: 4.7,
    reviewsCount: 45,
    colors: ['#4a5342', '#1a1a1a'],
    colorNames: ['Forest Moss', 'Onyx'],
    sizes: ['S', 'M', 'L', 'XL'],
    description: 'Inspired by 90s athletic club wear. Made with a heavy mock-neck collar and slightly longer sleeves, perfect for throwing over shorts or denims for an effortless casual fit.',
    stock: 80,
    sku: 'UT-TEE-005',
    brand: 'UrbanThread Atelier'
  },
  {
    id: 'supima-crewneck-tee',
    name: 'Supima Luxe Crewneck Tee',
    price: 55.00,
    imageUrl: 'https://images.unsplash.com/photo-1489987707025-afc232f7ea0f?auto=format&fit=crop&q=80&w=600',
    gallery: [
      'https://images.unsplash.com/photo-1489987707025-afc232f7ea0f?auto=format&fit=crop&q=80&w=600'
    ],
    category: 'Minimalist',
    rating: 4.9,
    reviewsCount: 36,
    colors: ['#eedfcb', '#1a1a1a'],
    colorNames: ['Oatmeal', 'Onyx'],
    sizes: ['S', 'M', 'L'],
    description: 'Indulgently soft Supima cotton knit with an incredibly fluid drape and subtle satin sheen. Interlock knit stitching prevents warping or stretching over hundreds of washes.',
    stock: 30,
    sku: 'UT-TEE-006',
    brand: 'UrbanThread Atelier'
  },
  {
    id: 'acid-wash-tee',
    name: 'Acid-Wash Distressed Tee',
    price: 52.00,
    imageUrl: 'https://images.unsplash.com/photo-1503341504253-dff4815485f1?auto=format&fit=crop&q=80&w=600',
    gallery: [
      'https://images.unsplash.com/photo-1503341504253-dff4815485f1?auto=format&fit=crop&q=80&w=600'
    ],
    category: 'Vintage',
    rating: 4.7,
    reviewsCount: 48,
    colors: ['#2d2e30'],
    colorNames: ['Charcoal Gray'],
    sizes: ['S', 'M', 'L', 'XL'],
    description: 'Individually dyed and acid-washed to achieve a unique vintage texture on each piece. Features custom subtle hand-distressed detailing along the cuffs and bottom hem.',
    stock: 55,
    sku: 'UT-TEE-007',
    brand: 'UrbanThread Atelier'
  },
  {
    id: 'abstract-geometry-tee',
    name: 'Abstract Geometry Graphic Tee',
    price: 48.00,
    imageUrl: 'https://images.unsplash.com/photo-1554568218-0f1715e72254?auto=format&fit=crop&q=80&w=600',
    gallery: [
      'https://images.unsplash.com/photo-1554568218-0f1715e72254?auto=format&fit=crop&q=80&w=600'
    ],
    category: 'Graphic',
    rating: 4.9,
    reviewsCount: 310,
    colors: ['#ffffff', '#1a1a1a'],
    colorNames: ['Pristine White', 'Onyx'],
    sizes: ['S', 'M', 'L', 'XL'],
    description: 'An artistic composition screenprinted using water-based breathable inks. Crafted from ultra-compact combed cotton with a clean modern semi-structured silhouette.',
    stock: 65,
    sku: 'UT-TEE-008',
    brand: 'UrbanThread Artistry'
  }
];

export const INITIAL_ORDERS: Order[] = [
  {
    id: 'ORD-092',
    date: '2 mins ago',
    status: 'Pending',
    amount: 55.00,
    email: 'guest@urbanthread.com',
    items: [
      {
        productId: 'supima-crewneck-tee',
        name: 'Supima Luxe Crewneck Tee',
        price: 55.00,
        quantity: 1,
        color: '#eedfcb',
        size: 'M'
      }
    ]
  },
  {
    id: 'ORD-091',
    date: '1 hr ago',
    status: 'Shipped',
    amount: 29.00,
    email: 'alice@example.com',
    items: [
      {
        productId: 'classic-tee',
        name: 'Classic Essential Tee',
        price: 29.00,
        quantity: 1,
        color: '#ffffff',
        size: 'M'
      }
    ]
  },
  {
    id: 'ORD-090',
    date: '3 hrs ago',
    status: 'Delivered',
    amount: 136.00,
    email: 'john.smith@gmail.com',
    items: [
      {
        productId: 'abstract-geometry-tee',
        name: 'Abstract Geometry Graphic Tee',
        price: 48.00,
        quantity: 1,
        color: '#ffffff',
        size: 'L'
      },
      {
        productId: 'oversized-pocket-tee',
        name: 'Streetwear Oversized Pocket Tee',
        price: 39.00,
        quantity: 1,
        color: '#3c3d3e',
        size: 'M'
      },
      {
        productId: 'vintage-crest-tee',
        name: 'Vintage Crest Graphic Tee',
        price: 49.00,
        quantity: 1,
        color: '#1a1a1a',
        size: 'M'
      }
    ]
  }
];
