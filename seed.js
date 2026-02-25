// =============================================
//  scripts/seed.js  – Database Seeder
//  Run: node scripts/seed.js
// =============================================

require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const Product = require('../models/Product');
const User = require('../models/User');
const { Category, PromoCode, DeliveryZone } = require('../models/Misc');

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/grocyfy_lanka';

// ---- CATEGORIES ----
const categories = [
  { id: 'vegetables',   name: 'Vegetables',       emoji: '🥬', sortOrder: 1 },
  { id: 'fruits',       name: 'Fruits',            emoji: '🍎', sortOrder: 2 },
  { id: 'rice-grains',  name: 'Rice & Grains',     emoji: '🌾', sortOrder: 3 },
  { id: 'dairy',        name: 'Dairy & Eggs',      emoji: '🥚', sortOrder: 4 },
  { id: 'spices',       name: 'Spices & Herbs',    emoji: '🌶️', sortOrder: 5 },
  { id: 'beverages',    name: 'Beverages & Oils',  emoji: '🍵', sortOrder: 6 },
  { id: 'meat-seafood', name: 'Meat & Seafood',    emoji: '🐟', sortOrder: 7 },
  { id: 'bakery',       name: 'Bakery & Bread',    emoji: '🍞', sortOrder: 8 },
  { id: 'snacks',       name: 'Snacks & Sweets',   emoji: '🍫', sortOrder: 9 },
  { id: 'cleaning',     name: 'Cleaning & Care',   emoji: '🧹', sortOrder: 10 },
];

// ---- PRODUCTS (50 Sri Lankan grocery items) ----
const products = [
  // VEGETABLES
  { name: 'Fresh Kankun (Water Spinach)', slug: 'fresh-kankun', category: 'vegetables', price: 55, oldPrice: 80, stock: 200, unit: 'bunch (500g)', isFresh: true, isLocal: true, badge: 'deal', images: ['https://images.unsplash.com/photo-1576045057995-568f588f82fb?w=600'], thumbnail: 'https://images.unsplash.com/photo-1576045057995-568f588f82fb?w=400', description: 'Freshly harvested water spinach (kankun) from local farms. Perfect for mallung, stir fries, and coconut curries.', tags: ['leafy','green','fresh','local'], averageRating: 4.8, numReviews: 234 },
  { name: 'Red Onions', slug: 'red-onions', category: 'vegetables', price: 160, oldPrice: 200, stock: 500, unit: '1 kg', isFresh: true, isLocal: true, badge: 'deal', images: ['https://images.unsplash.com/photo-1518977822534-7049a61ee0c2?w=600'], thumbnail: 'https://images.unsplash.com/photo-1518977822534-7049a61ee0c2?w=400', description: 'Premium quality red onions, essential for every Sri Lankan kitchen. Crispy and pungent – ideal for sambols and curries.', tags: ['onion','cooking','essential'], averageRating: 4.7, numReviews: 512 },
  { name: 'Green Chilli', slug: 'green-chilli', category: 'vegetables', price: 85, stock: 300, unit: '250g pack', isFresh: true, isLocal: true, badge: 'fresh', images: ['https://images.unsplash.com/photo-1627735557937-4f7fac2a7a63?w=600'], thumbnail: 'https://images.unsplash.com/photo-1627735557937-4f7fac2a7a63?w=400', description: 'Locally grown fresh green chillies. Essential spice for all Sri Lankan curries, sambols, and devilled dishes.', tags: ['chilli','spicy','fresh','hot'], averageRating: 4.9, numReviews: 178 },
  { name: 'Drumstick (Murunga)', slug: 'drumstick-murunga', category: 'vegetables', price: 90, oldPrice: 120, stock: 150, unit: '500g', isFresh: true, isLocal: true, badge: 'fresh', images: ['https://images.unsplash.com/photo-1590779033100-9f60a05a013d?w=600'], thumbnail: 'https://images.unsplash.com/photo-1590779033100-9f60a05a013d?w=400', description: 'Fresh murunga (drumstick) pods, rich in iron and vitamins. Perfect for dhal curry and coconut milk curries.', tags: ['murunga','drumstick','healthy','superfood'], averageRating: 4.6, numReviews: 89 },
  { name: 'Carrot', slug: 'carrot', category: 'vegetables', price: 110, stock: 400, unit: '500g', isFresh: true, isLocal: true, images: ['https://images.unsplash.com/photo-1445282768818-728615cc910a?w=600'], thumbnail: 'https://images.unsplash.com/photo-1445282768818-728615cc910a?w=400', description: 'Farm-fresh carrots, sweet and crunchy. Great for curries, salads, juices, and desserts.', tags: ['carrot','vitamin','sweet'], averageRating: 4.7, numReviews: 320 },
  { name: 'Pumpkin (Wattakka)', slug: 'pumpkin-wattakka', category: 'vegetables', price: 120, oldPrice: 150, stock: 80, unit: '~1kg piece', isFresh: true, isLocal: true, badge: 'deal', images: ['https://images.unsplash.com/photo-1570586437263-ab629fccc818?w=600'], thumbnail: 'https://images.unsplash.com/photo-1570586437263-ab629fccc818?w=400', description: 'Large sweet pumpkin (wattakka), perfect for the classic Sri Lankan pumpkin curry with coconut milk.', tags: ['pumpkin','wattakka','sweet','curry'], averageRating: 4.5, numReviews: 145 },
  { name: 'Raw Banana (Alu Kesel)', slug: 'raw-banana-alu-kesel', category: 'vegetables', price: 95, stock: 200, unit: '1 kg', isFresh: true, isLocal: true, badge: 'fresh', images: ['https://images.unsplash.com/photo-1528825871115-3581a5387919?w=600'], thumbnail: 'https://images.unsplash.com/photo-1528825871115-3581a5387919?w=400', description: 'Fresh alu kesel (raw banana), essential ingredient in Sri Lankan curries and devilled preparations.', tags: ['banana','alu','curry','traditional'], averageRating: 4.8, numReviews: 267 },
  { name: 'Tomatoes', slug: 'tomatoes', category: 'vegetables', price: 75, oldPrice: 100, stock: 600, unit: '500g', isFresh: true, isLocal: true, badge: 'deal', images: ['https://images.unsplash.com/photo-1594282486552-05b4d80fbb9f?w=600'], thumbnail: 'https://images.unsplash.com/photo-1594282486552-05b4d80fbb9f?w=400', description: 'Ripe red tomatoes, locally grown. Perfect for curries, salads, chutneys, and rice-and-curry accompaniments.', tags: ['tomato','red','fresh','local'], averageRating: 4.6, numReviews: 410 },
  { name: 'Capsicum (Bell Pepper)', slug: 'capsicum', category: 'vegetables', price: 95, stock: 180, unit: '3 pieces', isFresh: true, images: ['https://images.unsplash.com/photo-1563565375-f3fdfdbefa83?w=600'], thumbnail: 'https://images.unsplash.com/photo-1563565375-f3fdfdbefa83?w=400', description: 'Colourful mixed capsicum – great for stir fries, devilled chicken, fried rice, and sandwiches.', tags: ['capsicum','pepper','colourful','crunchy'], averageRating: 4.4, numReviews: 123 },
  { name: 'Bitter Gourd (Pavakka)', slug: 'bitter-gourd-pavakka', category: 'vegetables', price: 80, stock: 120, unit: '500g', isFresh: true, isLocal: true, images: ['https://images.unsplash.com/photo-1596280363505-3f8e91c582f4?w=600'], thumbnail: 'https://images.unsplash.com/photo-1596280363505-3f8e91c582f4?w=400', description: 'Fresh pavakka (bitter gourd), excellent for health-conscious cooking. A traditional Sri Lankan staple rich in antioxidants.', tags: ['bitter','gourd','diabetic','healthy'], averageRating: 4.3, numReviews: 88 },

  // FRUITS
  { name: 'Kolikuttu Bananas', slug: 'kolikuttu-bananas', category: 'fruits', price: 120, stock: 300, unit: '~800g bunch', isFresh: true, isLocal: true, badge: 'fresh', images: ['https://images.unsplash.com/photo-1571771894821-ce9b6c11b08e?w=600'], thumbnail: 'https://images.unsplash.com/photo-1571771894821-ce9b6c11b08e?w=400', description: 'Sweet, creamy kolikuttu (finger bananas) from Kandyan hill country. Sri Lanka\'s best-loved banana variety.', tags: ['banana','sweet','local','kandyan'], averageRating: 4.9, numReviews: 678 },
  { name: 'King Coconut (Thambili)', slug: 'king-coconut-thambili', category: 'fruits', price: 80, stock: 500, unit: '1 piece', isFresh: true, isLocal: true, isFeatured: true, images: ['https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=600'], thumbnail: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400', description: 'Fresh thambili (king coconut) – Sri Lanka\'s iconic natural energy drink. Served chilled. Rich in electrolytes.', tags: ['coconut','thambili','drink','refreshing','electrolytes'], averageRating: 5.0, numReviews: 1240 },
  { name: 'Rambutan', slug: 'rambutan', category: 'fruits', price: 150, oldPrice: 180, stock: 200, unit: '500g', isFresh: true, isLocal: true, badge: 'deal', images: ['https://images.unsplash.com/photo-1597711046684-87ace70ea9a4?w=600'], thumbnail: 'https://images.unsplash.com/photo-1597711046684-87ace70ea9a4?w=400', description: 'Fresh rambutan from Matale district. Juicy, sweet, and bursting with tropical flavour. Seasonal variety.', tags: ['rambutan','tropical','sweet','seasonal'], averageRating: 4.8, numReviews: 290 },
  { name: 'Papaya (Gaspitu)', slug: 'papaya', category: 'fruits', price: 110, stock: 150, unit: '~1kg piece', isFresh: true, isLocal: true, badge: 'fresh', images: ['https://images.unsplash.com/photo-1517282009859-f000ec3b26fe?w=600'], thumbnail: 'https://images.unsplash.com/photo-1517282009859-f000ec3b26fe?w=400', description: 'Ripe papaya, rich in vitamins C and A. Great for breakfast or as a dessert. Local farms, daily fresh.', tags: ['papaya','tropical','vitamin','breakfast'], averageRating: 4.6, numReviews: 198 },
  { name: 'Mangosteen', slug: 'mangosteen', category: 'fruits', price: 200, oldPrice: 250, stock: 80, unit: '500g', isFresh: true, isLocal: true, badge: 'deal', images: ['https://images.unsplash.com/photo-1583848008543-a951e7c6e58d?w=600'], thumbnail: 'https://images.unsplash.com/photo-1583848008543-a951e7c6e58d?w=400', description: 'Prized mangosteen from the Southern hills. Delicately sweet with a tart note. Known as the "Queen of Fruits".', tags: ['mangosteen','queen','sweet','premium'], averageRating: 4.9, numReviews: 134 },

  // RICE & GRAINS
  { name: 'Samba Rice', slug: 'samba-rice', category: 'rice-grains', price: 890, oldPrice: 1050, stock: 100, unit: '5 kg bag', badge: 'deal', isFeatured: true, images: ['https://images.unsplash.com/photo-1536304993881-ff86e0c9ef53?w=600'], thumbnail: 'https://images.unsplash.com/photo-1536304993881-ff86e0c9ef53?w=400', description: 'Premium quality samba rice, the most popular rice variety in Sri Lanka. Perfectly milled with authentic flavour.', tags: ['rice','samba','staple','daily'], averageRating: 4.8, numReviews: 1560 },
  { name: 'Red Raw Rice (Kakuluhaal)', slug: 'red-raw-rice', category: 'rice-grains', price: 950, stock: 80, unit: '5 kg bag', isLocal: true, images: ['https://images.unsplash.com/photo-1619031935426-d4b3c71c6b2a?w=600'], thumbnail: 'https://images.unsplash.com/photo-1619031935426-d4b3c71c6b2a?w=400', description: 'Traditional Sri Lankan red rice, packed with fibre and nutrients. Authentically stone-milled for maximum goodness.', tags: ['rice','red','fibre','healthy','traditional'], averageRating: 4.7, numReviews: 890 },
  { name: 'Red Dhal (Parippu)', slug: 'red-dhal-parippu', category: 'rice-grains', price: 220, oldPrice: 260, stock: 300, unit: '1 kg', badge: 'deal', isFeatured: true, images: ['https://images.unsplash.com/photo-1585032226651-759b368d7246?w=600'], thumbnail: 'https://images.unsplash.com/photo-1585032226651-759b368d7246?w=400', description: 'High quality red lentils for making the iconic Sri Lankan parippu dhal curry with coconut milk and green chilli.', tags: ['dhal','lentil','curry','protein'], averageRating: 4.9, numReviews: 723 },
  { name: 'Kurakkan Flour', slug: 'kurakkan-flour', category: 'rice-grains', price: 180, stock: 150, unit: '1 kg', isLocal: true, images: ['https://images.unsplash.com/photo-1574323347407-f5e1ad6d020b?w=600'], thumbnail: 'https://images.unsplash.com/photo-1574323347407-f5e1ad6d020b?w=400', description: 'Stone-ground finger millet (kurakkan) flour, nutritious and fibre-rich. Traditional ingredient for Sri Lankan porridge.', tags: ['kurakkan','millet','flour','traditional','healthy'], averageRating: 4.5, numReviews: 234 },

  // DAIRY & EGGS
  { name: 'Farm Eggs', slug: 'farm-eggs', category: 'dairy', price: 340, oldPrice: 380, stock: 500, unit: '10 pack', isFresh: true, badge: 'deal', isFeatured: true, images: ['https://images.unsplash.com/photo-1582722872445-44dc5f7e3c8f?w=600'], thumbnail: 'https://images.unsplash.com/photo-1582722872445-44dc5f7e3c8f?w=400', description: 'Farm-fresh large eggs, rich golden yolk, perfect for every occasion. Free-range hens from local farms.', tags: ['eggs','protein','fresh','free-range'], averageRating: 4.8, numReviews: 2130 },
  { name: 'Fresh Milk', slug: 'fresh-milk', category: 'dairy', price: 110, stock: 200, unit: '1 Litre', isFresh: true, images: ['https://images.unsplash.com/photo-1550583724-b2692b85b150?w=600'], thumbnail: 'https://images.unsplash.com/photo-1550583724-b2692b85b150?w=400', description: 'Pure fresh cow\'s milk from local Sri Lankan farms, delivered daily and kept chilled. No preservatives.', tags: ['milk','dairy','fresh','calcium'], averageRating: 4.7, numReviews: 456 },
  { name: 'Buffalo Curd (Kiri)', slug: 'buffalo-curd', category: 'dairy', price: 195, oldPrice: 220, stock: 100, unit: '500g pot', isFresh: true, badge: 'deal', isFeatured: true, images: ['https://images.unsplash.com/photo-1488477181946-6428a0291777?w=600'], thumbnail: 'https://images.unsplash.com/photo-1488477181946-6428a0291777?w=400', description: 'Authentic Sri Lankan buffalo curd – thick, creamy, and delicious with kithul treacle. A national favourite.', tags: ['curd','yogurt','kiri','traditional','buffalo'], averageRating: 4.9, numReviews: 890 },
  { name: 'Cheese Slices', slug: 'cheese-slices', category: 'dairy', price: 380, stock: 60, unit: '200g pack', images: ['https://images.unsplash.com/photo-1486297678162-eb2a19b0a32d?w=600'], thumbnail: 'https://images.unsplash.com/photo-1486297678162-eb2a19b0a32d?w=400', description: 'Individually wrapped cheese slices, perfect for sandwiches, burgers, and toast.', tags: ['cheese','dairy','sandwich'], averageRating: 4.4, numReviews: 156 },

  // SPICES
  { name: 'Ceylon Cinnamon (Kurundu)', slug: 'ceylon-cinnamon', category: 'spices', price: 145, oldPrice: 170, stock: 200, unit: '100g pack', isLocal: true, badge: 'fresh', isFeatured: true, images: ['https://images.unsplash.com/photo-1532336414038-cf19250c5757?w=600'], thumbnail: 'https://images.unsplash.com/photo-1532336414038-cf19250c5757?w=400', description: '100% pure Ceylon cinnamon (true cinnamon / kurundu), internationally renowned for mild sweetness and aroma. Grown in Matale.', tags: ['cinnamon','spice','ceylon','aromatic','premium'], averageRating: 5.0, numReviews: 567 },
  { name: 'Roasted Curry Powder', slug: 'roasted-curry-powder', category: 'spices', price: 125, stock: 300, unit: '200g', isLocal: true, isFeatured: true, images: ['https://images.unsplash.com/photo-1596040033229-a9821ebd058d?w=600'], thumbnail: 'https://images.unsplash.com/photo-1596040033229-a9821ebd058d?w=400', description: 'Traditional Sri Lankan roasted curry powder blend – 15+ hand-roasted spices for authentic, deep curry flavour.', tags: ['curry','powder','roasted','authentic','blend'], averageRating: 4.8, numReviews: 1023 },
  { name: 'Black Pepper (Gammiris)', slug: 'black-pepper', category: 'spices', price: 195, oldPrice: 220, stock: 150, unit: '100g', isLocal: true, badge: 'deal', images: ['https://images.unsplash.com/photo-1577234286642-fc512a5f8f11?w=600'], thumbnail: 'https://images.unsplash.com/photo-1577234286642-fc512a5f8f11?w=400', description: 'Premium Ceylon black pepper (gammiris), famous worldwide for its intense flavour. Grown in Kandy and Matale.', tags: ['pepper','black','spice','ceylon','strong'], averageRating: 4.9, numReviews: 345 },
  { name: 'Turmeric Powder (Kaha)', slug: 'turmeric-powder', category: 'spices', price: 85, stock: 250, unit: '100g', isLocal: true, images: ['https://images.unsplash.com/photo-1615485500704-8e990f9900f7?w=600'], thumbnail: 'https://images.unsplash.com/photo-1615485500704-8e990f9900f7?w=400', description: 'Pure turmeric powder (kaha), essential for colour and anti-inflammatory benefits in Sri Lankan cooking.', tags: ['turmeric','kaha','yellow','anti-inflammatory','health'], averageRating: 4.7, numReviews: 290 },
  { name: 'Cardamom (Enasal)', slug: 'cardamom', category: 'spices', price: 280, oldPrice: 320, stock: 80, unit: '50g', isLocal: true, badge: 'deal', images: ['https://images.unsplash.com/photo-1598679253544-2c97992403cd?w=600'], thumbnail: 'https://images.unsplash.com/photo-1598679253544-2c97992403cd?w=400', description: 'Aromatic green cardamom pods (enasal), essential for Sri Lankan milk tea, biriyani, and desserts.', tags: ['cardamom','enasal','aromatic','premium'], averageRating: 4.8, numReviews: 178 },

  // BEVERAGES & OILS
  { name: 'Ceylon Tea (Black)', slug: 'ceylon-tea-black', category: 'beverages', price: 280, oldPrice: 320, stock: 200, unit: '200g pack', isLocal: true, badge: 'deal', isFeatured: true, images: ['https://images.unsplash.com/photo-1556679343-c7306c1976bc?w=600'], thumbnail: 'https://images.unsplash.com/photo-1556679343-c7306c1976bc?w=400', description: 'World-famous Ceylon black tea from the Uva highlands – rich, bold, and aromatic. Direct from estate to your cup.', tags: ['tea','ceylon','black','uva','estate'], averageRating: 5.0, numReviews: 2890 },
  { name: 'Cold Pressed Coconut Oil', slug: 'coconut-oil', category: 'beverages', price: 350, oldPrice: 395, stock: 100, unit: '500ml', isLocal: true, badge: 'deal', isFeatured: true, images: ['https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?w=600'], thumbnail: 'https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?w=400', description: 'Cold-pressed virgin coconut oil from Sri Lankan coconuts. Pure, unrefined, with natural aroma and nutrients preserved.', tags: ['coconut','oil','virgin','cold-pressed','pure'], averageRating: 4.8, numReviews: 678 },
  { name: 'Mango Juice (No Preservatives)', slug: 'mango-juice', category: 'beverages', price: 165, stock: 120, unit: '1 Litre', images: ['https://images.unsplash.com/photo-1600271886742-f049cd451bba?w=600'], thumbnail: 'https://images.unsplash.com/photo-1600271886742-f049cd451bba?w=400', description: 'Refreshing mango juice made from Sri Lankan Willard mangoes. No added preservatives or artificial colours.', tags: ['mango','juice','refreshing','natural'], averageRating: 4.5, numReviews: 234 },

  // MEAT & SEAFOOD
  { name: 'Seer Fish (Thora Massa)', slug: 'seer-fish-thora', category: 'meat-seafood', price: 680, oldPrice: 750, stock: 60, unit: '500g', isFresh: true, badge: 'deal', images: ['https://images.unsplash.com/photo-1565680018434-b513d5e5fd47?w=600'], thumbnail: 'https://images.unsplash.com/photo-1565680018434-b513d5e5fd47?w=400', description: 'Fresh Sri Lankan seer fish (thora), perfect for the classic ambul thiyal (sour fish curry) or pan-fried.', tags: ['fish','thora','seer','seafood','fresh'], averageRating: 4.9, numReviews: 456 },
  { name: 'Jumbo Prawns', slug: 'jumbo-prawns', category: 'meat-seafood', price: 850, oldPrice: 950, stock: 40, unit: '500g (cleaned)', isFresh: true, badge: 'deal', images: ['https://images.unsplash.com/photo-1565557623262-b51c2513a641?w=600'], thumbnail: 'https://images.unsplash.com/photo-1565557623262-b51c2513a641?w=400', description: 'Fresh jumbo prawns, cleaned and deveined. Perfect for devilled prawns, prawn curry, or grilled with butter.', tags: ['prawns','seafood','fresh','deveined'], averageRating: 4.8, numReviews: 312 },
  { name: 'Chicken Breast (Boneless)', slug: 'chicken-breast', category: 'meat-seafood', price: 480, stock: 100, unit: '500g', isFresh: true, images: ['https://images.unsplash.com/photo-1604503468506-a8da13d82791?w=600'], thumbnail: 'https://images.unsplash.com/photo-1604503468506-a8da13d82791?w=400', description: 'Fresh boneless, skinless chicken breast, hygienically packed on the day of processing.', tags: ['chicken','breast','boneless','protein','fresh'], averageRating: 4.7, numReviews: 890 },
  { name: 'Dried Fish (Karawala)', slug: 'dried-fish-karawala', category: 'meat-seafood', price: 380, stock: 80, unit: '250g pack', isLocal: true, images: ['https://images.unsplash.com/photo-1580822184713-fc5400e7fe10?w=600'], thumbnail: 'https://images.unsplash.com/photo-1580822184713-fc5400e7fe10?w=400', description: 'Sun-dried Sri Lankan karawala (dried fish), a kitchen essential. Adds authentic depth to curries and sambols.', tags: ['karawala','dried','fish','traditional'], averageRating: 4.6, numReviews: 234 },

  // BAKERY
  { name: 'Pol Roti (Coconut Flatbread)', slug: 'pol-roti', category: 'bakery', price: 150, stock: 60, unit: '5 pieces', isFresh: true, isLocal: true, badge: 'fresh', images: ['https://images.unsplash.com/photo-1586444248902-2f64eddc13df?w=600'], thumbnail: 'https://images.unsplash.com/photo-1586444248902-2f64eddc13df?w=400', description: 'Freshly baked coconut roti (pol roti), a Sri Lankan breakfast classic. Made with grated coconut and green chilli.', tags: ['roti','pol','coconut','breakfast','traditional'], averageRating: 4.8, numReviews: 567 },
  { name: 'White Bread Loaf', slug: 'white-bread-loaf', category: 'bakery', price: 95, stock: 100, unit: '450g', isFresh: true, badge: 'fresh', images: ['https://images.unsplash.com/photo-1509440159596-0249088772ff?w=600'], thumbnail: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?w=400', description: 'Freshly baked white bread loaf. Soft, fluffy, and perfect for toast, sandwiches, or with butter and jam.', tags: ['bread','loaf','white','toast'], averageRating: 4.5, numReviews: 1234 },
  { name: 'Hoppers Mix (String Hoppers)', slug: 'string-hoppers-mix', category: 'bakery', price: 180, stock: 150, unit: '500g pack', isLocal: true, images: ['https://images.unsplash.com/photo-1546833999-b9f581a1996d?w=600'], thumbnail: 'https://images.unsplash.com/photo-1546833999-b9f581a1996d?w=400', description: 'Premium rice flour mix for making traditional Sri Lankan string hoppers (indiappa). Just add water and steam.', tags: ['string hoppers','indiappa','breakfast','rice'], averageRating: 4.6, numReviews: 345 },

  // SNACKS
  { name: 'Kokis (Rice Flour Snack)', slug: 'kokis', category: 'snacks', price: 250, stock: 100, unit: '250g pack', isLocal: true, badge: 'fresh', images: ['https://images.unsplash.com/photo-1599490659213-e2b9527bd087?w=600'], thumbnail: 'https://images.unsplash.com/photo-1599490659213-e2b9527bd087?w=400', description: 'Traditional Sri Lankan kokis – crispy, golden rice flour snacks. A festive favourite, especially during Avurudu.', tags: ['kokis','traditional','snack','crispy','festive'], averageRating: 4.7, numReviews: 289 },
  { name: 'Kithul Treacle', slug: 'kithul-treacle', category: 'snacks', price: 280, stock: 80, unit: '250ml bottle', isLocal: true, isOrganic: true, isFeatured: true, images: ['https://images.unsplash.com/photo-1471943311424-646960669fbc?w=600'], thumbnail: 'https://images.unsplash.com/photo-1471943311424-646960669fbc?w=400', description: 'Pure kithul palm treacle – Sri Lanka\'s natural sweetener. Dark, rich and perfect poured over buffalo curd.', tags: ['kithul','treacle','natural','sweetener','curd'], averageRating: 5.0, numReviews: 412 },

  // CLEANING
  { name: 'Dettol Antibacterial Soap', slug: 'dettol-soap', category: 'cleaning', price: 210, oldPrice: 240, stock: 200, unit: '3 bar pack', badge: 'deal', images: ['https://images.unsplash.com/photo-1584305574647-0cc949a2bb9f?w=600'], thumbnail: 'https://images.unsplash.com/photo-1584305574647-0cc949a2bb9f?w=400', description: 'Antibacterial Dettol soap, kills 99.9% of germs. Pack of 3 bars for the whole family.', tags: ['dettol','soap','antibacterial','hygiene'], averageRating: 4.7, numReviews: 890 },
  { name: 'Washing Powder (Family Pack)', slug: 'washing-powder', category: 'cleaning', price: 320, stock: 150, unit: '1 kg', images: ['https://images.unsplash.com/photo-1563453392212-326f5e854473?w=600'], thumbnail: 'https://images.unsplash.com/photo-1563453392212-326f5e854473?w=400', description: 'Premium washing powder for bright, clean clothes with a fresh fragrance. Works in hand and machine wash.', tags: ['washing','powder','detergent','clean'], averageRating: 4.6, numReviews: 456 },
  { name: 'Coconut Shell Broom', slug: 'coconut-shell-broom', category: 'cleaning', price: 185, stock: 60, unit: '1 piece', isLocal: true, images: ['https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=600'], thumbnail: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=400', description: 'Traditional Sri Lankan coconut shell broom (coconut midrib broom), eco-friendly and long-lasting.', tags: ['broom','eco','coconut','cleaning','traditional'], averageRating: 4.4, numReviews: 123 },
];

// ---- PROMO CODES ----
const promoCodes = [
  { code: 'WELCOME100', description: 'Rs. 100 off your first order!', discountType: 'fixed', discountValue: 100, minOrderValue: 500, usageLimit: 1, validUntil: new Date('2026-12-31') },
  { code: 'FRESH20', description: '20% off on vegetables & fruits', discountType: 'percent', discountValue: 20, maxDiscount: 300, minOrderValue: 800, validUntil: new Date('2026-06-30') },
  { code: 'GROCYFY10', description: '10% off any order', discountType: 'percent', discountValue: 10, maxDiscount: 500, minOrderValue: 1000, validUntil: new Date('2026-12-31') },
  { code: 'FREEDEL', description: 'Free delivery on any order', discountType: 'fixed', discountValue: 100, minOrderValue: 0, validUntil: new Date('2026-12-31') },
];

// ---- DELIVERY ZONES ----
const zones = [
  { city: 'Colombo 01', district: 'Colombo', deliveryFee: 0,   freeAbove: 0,    estimatedMins: 20 },
  { city: 'Colombo 02', district: 'Colombo', deliveryFee: 0,   freeAbove: 0,    estimatedMins: 22 },
  { city: 'Colombo 03', district: 'Colombo', deliveryFee: 0,   freeAbove: 0,    estimatedMins: 22 },
  { city: 'Colombo 04', district: 'Colombo', deliveryFee: 0,   freeAbove: 0,    estimatedMins: 25 },
  { city: 'Colombo 05', district: 'Colombo', deliveryFee: 0,   freeAbove: 0,    estimatedMins: 25 },
  { city: 'Colombo 06', district: 'Colombo', deliveryFee: 0,   freeAbove: 0,    estimatedMins: 28 },
  { city: 'Colombo 07', district: 'Colombo', deliveryFee: 0,   freeAbove: 0,    estimatedMins: 25 },
  { city: 'Colombo 10', district: 'Colombo', deliveryFee: 0,   freeAbove: 0,    estimatedMins: 30 },
  { city: 'Colombo 15', district: 'Colombo', deliveryFee: 100, freeAbove: 2000, estimatedMins: 35 },
  { city: 'Nugegoda',   district: 'Colombo', deliveryFee: 150, freeAbove: 2000, estimatedMins: 35 },
  { city: 'Dehiwala',   district: 'Colombo', deliveryFee: 150, freeAbove: 2500, estimatedMins: 40 },
  { city: 'Maharagama', district: 'Colombo', deliveryFee: 200, freeAbove: 2500, estimatedMins: 45 },
  { city: 'Negombo',    district: 'Gampaha', deliveryFee: 200, freeAbove: 3000, estimatedMins: 50 },
  { city: 'Kandy',      district: 'Kandy',   deliveryFee: 250, freeAbove: 3000, estimatedMins: 60 },
  { city: 'Galle',      district: 'Galle',   deliveryFee: 300, freeAbove: 3500, estimatedMins: 70 },
  { city: 'Matara',     district: 'Matara',  deliveryFee: 300, freeAbove: 3500, estimatedMins: 75 },
  { city: 'Jaffna',     district: 'Jaffna',  deliveryFee: 350, freeAbove: 4000, estimatedMins: 90 },
];

// ---- SEED FUNCTION ----
async function seed() {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log('\n🌱 Connected to MongoDB. Starting seed...\n');

    // Clear existing data
    await Promise.all([
      Product.deleteMany({}),
      Category.deleteMany({}),
      PromoCode.deleteMany({}),
      DeliveryZone.deleteMany({}),
      User.deleteMany({ role: 'admin' }),
    ]);
    console.log('🗑️  Cleared existing seed data');

    // Insert categories
    await Category.insertMany(categories);
    console.log(`✅ Inserted ${categories.length} categories`);

    // Insert products
    await Product.insertMany(products);
    console.log(`✅ Inserted ${products.length} products`);

    // Insert promo codes
    await PromoCode.insertMany(promoCodes);
    console.log(`✅ Inserted ${promoCodes.length} promo codes`);

    // Insert delivery zones
    await DeliveryZone.insertMany(zones);
    console.log(`✅ Inserted ${zones.length} delivery zones`);

    // Create admin user
    const adminPassword = await bcrypt.hash(process.env.ADMIN_PASSWORD || 'Admin@123', 12);
    await User.create({
      name: process.env.ADMIN_NAME || 'Grocyfy Admin',
      phone: process.env.ADMIN_PHONE || '+94711234567',
      email: process.env.ADMIN_EMAIL || 'admin@grocyfy.lk',
      password: adminPassword,
      role: 'admin',
      isActive: true,
      isVerified: true,
    });
    console.log('✅ Admin user created');
    console.log(`   Phone: ${process.env.ADMIN_PHONE || '+94711234567'}`);
    console.log(`   Password: ${process.env.ADMIN_PASSWORD || 'Admin@123'}`);

    // Create sample customer
    const custPassword = await bcrypt.hash('Test@123', 12);
    await User.create({
      name: 'Nishanthi Kumari',
      phone: '+94771234567',
      email: 'nishanthi@example.com',
      password: custPassword,
      role: 'customer',
      isActive: true,
      isVerified: true,
    });
    console.log('\n✅ Sample customer created');
    console.log('   Phone: +94771234567 | Password: Test@123');

    console.log('\n🎉 Database seeded successfully!\n');
    console.log('='.repeat(50));
    console.log('  Run: npm start   →  http://localhost:3000');
    console.log('='.repeat(50) + '\n');

    process.exit(0);
  } catch (err) {
    console.error('❌ Seed error:', err.message);
    process.exit(1);
  }
}

seed();
