// =============================================
//  models/Product.js – Product Schema & Model
// =============================================

const mongoose = require('mongoose');

const ReviewSchema = new mongoose.Schema({
  user:      { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  userName:  { type: String, required: true },
  rating:    { type: Number, required: true, min: 1, max: 5 },
  comment:   { type: String, maxlength: 500 },
  createdAt: { type: Date, default: Date.now },
}, { _id: true });

const NutritionSchema = new mongoose.Schema({
  calories:     Number,
  protein:      String,
  carbs:        String,
  fat:          String,
  fiber:        String,
  vitamins:     [String],
}, { _id: false });

const ProductSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Product name is required'],
    trim: true,
    maxlength: [120, 'Name too long'],
  },
  slug: {
    type: String,
    unique: true,
    lowercase: true,
    trim: true,
  },
  description: {
    type: String,
    maxlength: [1000, 'Description too long'],
  },
  category: {
    type: String,
    required: [true, 'Category is required'],
    enum: ['vegetables','fruits','rice-grains','dairy','spices','beverages','meat-seafood','bakery','cleaning','snacks','personal-care','frozen'],
    index: true,
  },
  subCategory: { type: String },
  brand:       { type: String },

  // Pricing
  price: {
    type: Number,
    required: [true, 'Price is required'],
    min: [0, 'Price cannot be negative'],
  },
  oldPrice:    { type: Number, default: null },
  discountPct: {
    type: Number,
    get: function() {
      if (!this.oldPrice || this.oldPrice <= this.price) return 0;
      return Math.round(((this.oldPrice - this.price) / this.oldPrice) * 100);
    },
  },

  // Variants (e.g. 250g / 500g / 1kg)
  variants: [{
    label:     { type: String, required: true },  // "500g", "1kg"
    price:     { type: Number, required: true },
    oldPrice:  { type: Number },
    stock:     { type: Number, default: 0 },
    sku:       { type: String },
    _id:       false,
  }],

  // Stock
  stock:       { type: Number, default: 0, min: 0 },
  unit:        { type: String, default: 'piece' }, // kg, g, litre, piece, pack
  minOrderQty: { type: Number, default: 1 },
  maxOrderQty: { type: Number, default: 50 },

  // Media
  images:      [{ type: String }],
  thumbnail:   { type: String },

  // Ratings
  averageRating: { type: Number, default: 0, min: 0, max: 5 },
  numReviews:    { type: Number, default: 0 },
  reviews:       [ReviewSchema],

  // Meta tags
  tags:          [{ type: String }],
  isFresh:       { type: Boolean, default: false },
  isOrganic:     { type: Boolean, default: false },
  isLocal:       { type: Boolean, default: false },
  isFeatured:    { type: Boolean, default: false },

  // Badge: "deal" | "fresh" | "new" | "bestseller" | null
  badge:         { type: String, enum: ['deal','fresh','new','bestseller',null], default: null },

  // Nutrition info (optional)
  nutrition:     NutritionSchema,

  // Origin
  origin:        { type: String, default: 'Sri Lanka' },

  isActive: { type: Boolean, default: true, index: true },
}, {
  timestamps: true,
  toJSON: { getters: true, virtuals: true },
});

// ---- INDEXES ----
ProductSchema.index({ name: 'text', description: 'text', tags: 'text' });
ProductSchema.index({ category: 1, isActive: 1 });
ProductSchema.index({ price: 1 });
ProductSchema.index({ averageRating: -1 });
ProductSchema.index({ isFeatured: 1 });
ProductSchema.index({ createdAt: -1 });

// ---- PRE-SAVE: Auto-generate slug ----
ProductSchema.pre('save', function (next) {
  if (this.isModified('name') && !this.slug) {
    this.slug = this.name
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, '')
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-')
      .trim();
  }
  next();
});

// ---- METHOD: Recalculate rating ----
ProductSchema.methods.recalculateRating = function () {
  if (this.reviews.length === 0) {
    this.averageRating = 0;
    this.numReviews = 0;
  } else {
    const total = this.reviews.reduce((sum, r) => sum + r.rating, 0);
    this.averageRating = Math.round((total / this.reviews.length) * 10) / 10;
    this.numReviews = this.reviews.length;
  }
};

// ---- VIRTUAL: In stock ----
ProductSchema.virtual('inStock').get(function () {
  return this.stock > 0;
});

// ---- VIRTUAL: Discount percent (string) ----
ProductSchema.virtual('discountLabel').get(function () {
  if (!this.oldPrice || this.oldPrice <= this.price) return null;
  const pct = Math.round(((this.oldPrice - this.price) / this.oldPrice) * 100);
  return `${pct}% OFF`;
});

const Product = mongoose.model('Product', ProductSchema);
module.exports = Product;
