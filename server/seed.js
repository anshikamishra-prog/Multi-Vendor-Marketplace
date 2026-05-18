/**
 * server/seed.js
 * Comprehensive Seed for Vaizai Marketplace.
 * Includes diverse products, vendors, and high-quality images.
 */

require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('./models/User');
const Vendor = require('./models/Vendor');
const Product = require('./models/Product');

const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/vaizai';

const mockVendors = [
  { name: 'Nexus Electronics', storeName: 'Nexus Official', email: 'nexus@vaizai.com', description: 'Premium electronics and gadgets for the modern world.' },
  { name: 'Vogue Boutique', storeName: 'Vogue Official', email: 'vogue@vaizai.com', description: 'Curated high-fashion and luxury apparel.' },
  { name: 'Culina Pro', storeName: 'Kitchen & Co', email: 'culina@vaizai.com', description: 'Professional grade kitchenware and home essentials.' },
  { name: 'Aura Beauty', storeName: 'Aura Cosmetics', email: 'aura@vaizai.com', description: 'Organic and premium skincare and beauty products.' },
  { name: 'Velocity Sports', storeName: 'Velocity Performance', email: 'velocity@vaizai.com', description: 'High-performance sports gear and outdoor equipment.' },
];

const mockProducts = [
  // --- ELECTRONICS ---
  {
    name: 'iPhone 15 Pro Max',
    category: 'electronics',
    subcategory: 'Mobiles',
    basePrice: 159900,
    salePrice: 154900,
    description: 'The ultimate iPhone with titanium design, A17 Pro chip, and pro-level cameras.',
    stock: 25,
    isFeatured: true,
    vendorIdx: 0,
    images: [{ url: 'https://images.unsplash.com/photo-1696446701796-da61225697cc?auto=format&fit=crop&q=80&w=1200', alt: 'iPhone 15 Pro Max' }]
  },
  {
    name: 'MacBook Pro 16" M3 Max',
    category: 'electronics',
    subcategory: 'Laptops',
    basePrice: 349900,
    salePrice: 329900,
    description: 'Unleash extreme performance with the M3 Max chip. Built for pro workflows.',
    stock: 10,
    isFeatured: true,
    vendorIdx: 0,
    images: [{ url: 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&q=80&w=1200', alt: 'MacBook Pro' }]
  },
  {
    name: 'Sony WH-1000XM5',
    category: 'electronics',
    subcategory: 'Audio',
    basePrice: 29990,
    salePrice: 24990,
    description: 'Industry-leading noise cancellation and premium sound quality.',
    stock: 50,
    isFeatured: true,
    vendorIdx: 0,
    images: [{ url: 'https://images.unsplash.com/photo-1618366712010-f4ae9c647dcb?auto=format&fit=crop&q=80&w=1200', alt: 'Sony Headphones' }]
  },
  {
    name: 'Samsung Odyssey G9',
    category: 'electronics',
    subcategory: 'Accessories',
    basePrice: 145000,
    salePrice: 125000,
    description: '49-inch curved gaming monitor for an immersive experience.',
    stock: 15,
    isFeatured: false,
    vendorIdx: 0,
    images: [{ url: 'https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?auto=format&fit=crop&q=80&w=1200', alt: 'Gaming Monitor' }]
  },

  // --- FASHION ---
  {
    name: 'Italian Wool Overcoat',
    category: 'fashion',
    subcategory: "Men's Clothing",
    basePrice: 24999,
    salePrice: 18999,
    description: 'A timeless silhouette crafted from premium Italian virgin wool.',
    stock: 30,
    isFeatured: true,
    vendorIdx: 1,
    images: [{ url: 'https://images.unsplash.com/photo-1539533018447-63fcce2678e3?auto=format&fit=crop&q=80&w=1200', alt: 'Wool Overcoat' }]
  },
  {
    name: 'Silk Evening Gown',
    category: 'fashion',
    subcategory: "Women's Clothing",
    basePrice: 35000,
    salePrice: 28000,
    description: 'Elegant floor-length gown made from 100% pure mulberry silk.',
    stock: 12,
    isFeatured: true,
    vendorIdx: 1,
    images: [{ url: 'https://images.unsplash.com/photo-1595777457583-95e059d581b8?auto=format&fit=crop&q=80&w=1200', alt: 'Silk Gown' }]
  },
  {
    name: 'Heritage Chronograph',
    category: 'fashion',
    subcategory: 'Watches',
    basePrice: 12500,
    salePrice: 9999,
    description: 'Classic chronograph watch with sapphire glass and leather strap.',
    stock: 40,
    isFeatured: true,
    vendorIdx: 1,
    images: [{ url: 'https://images.unsplash.com/photo-1524592094714-0f0654e20314?auto=format&fit=crop&q=80&w=1200', alt: 'Chronograph Watch' }]
  },
  {
    name: 'Premium Leather Tote',
    category: 'fashion',
    subcategory: 'Bags',
    basePrice: 8500,
    salePrice: 6499,
    description: 'Spacious everyday tote handcrafted from full-grain leather.',
    stock: 60,
    isFeatured: false,
    vendorIdx: 1,
    images: [{ url: 'https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&q=80&w=1200', alt: 'Leather Tote' }]
  },

  // --- HOME & KITCHEN ---
  {
    name: 'Precision Espresso Machine',
    category: 'home_kitchen',
    subcategory: 'Kitchen Appliances',
    basePrice: 45000,
    salePrice: 39999,
    description: 'Barista-quality espresso at home with precise PID temperature control.',
    stock: 20,
    isFeatured: true,
    vendorIdx: 2,
    images: [{ url: 'https://images.unsplash.com/photo-1517668808822-9ebb02f2a0e6?auto=format&fit=crop&q=80&w=1200', alt: 'Espresso Machine' }]
  },
  {
    name: 'Minimalist Oak Desk',
    category: 'home_kitchen',
    subcategory: 'Furniture',
    basePrice: 28000,
    salePrice: 22000,
    description: 'Sustainable solid oak desk with clean lines and cable management.',
    stock: 15,
    isFeatured: true,
    vendorIdx: 2,
    images: [{ url: 'https://images.unsplash.com/photo-1518455027359-f3f8164ba6bd?auto=format&fit=crop&q=80&w=1200', alt: 'Oak Desk' }]
  },
  {
    name: 'Smart Ambient Lighting',
    category: 'home_kitchen',
    subcategory: 'Lighting',
    basePrice: 12000,
    salePrice: 8999,
    description: 'Set the mood with millions of colors and smart home integration.',
    stock: 100,
    isFeatured: false,
    vendorIdx: 2,
    images: [{ url: 'https://images.unsplash.com/photo-1507413245164-6160d8298b31?auto=format&fit=crop&q=80&w=1200', alt: 'Smart Light' }]
  },

  // --- BEAUTY ---
  {
    name: 'Revitalizing Serum',
    category: 'beauty',
    subcategory: 'Skin Care',
    basePrice: 4500,
    salePrice: 3200,
    description: 'Advanced formula with Hyaluronic acid and Vitamin C for glowing skin.',
    stock: 200,
    isFeatured: true,
    vendorIdx: 3,
    images: [{ url: 'https://images.unsplash.com/photo-1620916566398-39f1143ab7be?auto=format&fit=crop&q=80&w=1200', alt: 'Face Serum' }]
  },
  {
    name: 'Luxury Oud Fragrance',
    category: 'beauty',
    subcategory: 'Fragrances',
    basePrice: 12000,
    salePrice: 9500,
    description: 'Rich and exotic oud perfume with notes of saffron and rose.',
    stock: 45,
    isFeatured: true,
    vendorIdx: 3,
    images: [{ url: 'https://images.unsplash.com/photo-1544467328-3a9170298f98?auto=format&fit=crop&q=80&w=1200', alt: 'Perfume' }]
  },

  // --- SPORTS ---
  {
    name: 'Carbon Fiber Road Bike',
    category: 'sports',
    subcategory: 'Cycling',
    basePrice: 185000,
    salePrice: 165000,
    description: 'Ultra-lightweight carbon frame for professional racing performance.',
    stock: 5,
    isFeatured: true,
    vendorIdx: 4,
    images: [{ url: 'https://images.unsplash.com/photo-1485965120184-e220f721d03e?auto=format&fit=crop&q=80&w=1200', alt: 'Road Bike' }]
  },
  {
    name: 'Professional Yoga Mat',
    category: 'sports',
    subcategory: 'Exercise',
    basePrice: 4500,
    salePrice: 3500,
    description: 'High-density cushioning and superior grip for intense practices.',
    stock: 150,
    isFeatured: false,
    vendorIdx: 4,
    images: [{ url: 'https://images.unsplash.com/photo-1592431690279-bb73642b92da?auto=format&fit=crop&q=80&w=1200', alt: 'Yoga Mat' }]
  }
];

const seed = async () => {
  try {
    console.log('Connecting to MongoDB...');
    await mongoose.connect(MONGO_URI);
    
    // Clear existing data
    console.log('Clearing existing data...');
    await User.deleteMany({});
    await Vendor.deleteMany({});
    await Product.deleteMany({});

    // Create Passwords
    const commonPassword = 'Password123!';

    // Create Admin
    await User.create({
      name: 'Platform Administrator',
      email: 'admin@vaizai.com',
      password: commonPassword,
      role: 'admin'
    });
    console.log('Admin created.');

    // Create Vendors
    const createdVendors = [];
    for (const v of mockVendors) {
      const user = await User.create({
        name: v.name,
        email: v.email,
        password: commonPassword,
        role: 'vendor'
      });

      const vendor = await Vendor.create({
        user: user._id,
        storeName: v.storeName,
        description: v.description,
        status: 'approved',
        stripeOnboarded: true,
        logo: `https://ui-avatars.com/api/?name=${encodeURIComponent(v.storeName)}&background=random&size=200`,
        banner: 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&q=80&w=1200'
      });
      createdVendors.push(vendor);
    }
    console.log(`${createdVendors.length} vendors created.`);

    // Create Products
    for (const p of mockProducts) {
      const vendor = createdVendors[p.vendorIdx];
      await Product.create({
        ...p,
        vendor: vendor._id,
        status: 'active',
        averageRating: 4 + Math.random(),
        totalReviews: Math.floor(Math.random() * 50) + 10,
        tags: [p.category, p.subcategory]
      });
    }
    console.log(`${mockProducts.length} products created.`);

    // Create a demo buyer
    await User.create({
      name: 'John Doe',
      email: 'john@gmail.com',
      password: commonPassword,
      role: 'buyer'
    });
    console.log('Demo buyer created.');

    console.log('--------------------------------------------------');
    console.log('SEEDING COMPLETED SUCCESSFULLY');
    console.log('--------------------------------------------------');
    console.log('Admin Email: admin@vaizai.com');
    console.log('Vendor Email: nexus@vaizai.com');
    console.log('Buyer Email: john@gmail.com');
    console.log('Common Password: Password123!');
    console.log('--------------------------------------------------');

    process.exit(0);
  } catch (err) {
    console.error('Seeding failed:', err);
    process.exit(1);
  }
};

seed();
