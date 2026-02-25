// =============================================
//  models/Category.js
// =============================================

const mongoose = require('mongoose');

const CategorySchema = new mongoose.Schema({
  id:          { type: String, required: true, unique: true },  // 'vegetables'
  name:        { type: String, required: true },
  emoji:       { type: String, default: '🛒' },
  image:       { type: String },
  description: { type: String },
  sortOrder:   { type: Number, default: 0 },
  isActive:    { type: Boolean, default: true },
}, { timestamps: true });

const Category = mongoose.model('Category', CategorySchema);


// =============================================
//  models/PromoCode.js
// =============================================

const PromoSchema = new mongoose.Schema({
  code:          { type: String, required: true, unique: true, uppercase: true },
  description:   { type: String },
  discountType:  { type: String, enum: ['percent', 'fixed'], required: true },
  discountValue: { type: Number, required: true },
  minOrderValue: { type: Number, default: 0 },
  maxDiscount:   { type: Number },       // Cap for percent discounts
  usageLimit:    { type: Number, default: null }, // null = unlimited
  usedCount:     { type: Number, default: 0 },
  validFrom:     { type: Date, default: Date.now },
  validUntil:    { type: Date, required: true },
  isActive:      { type: Boolean, default: true },
  applicableTo:  [{ type: String }],    // category IDs, empty = all
}, { timestamps: true });

PromoSchema.methods.isValid = function () {
  const now = new Date();
  return (
    this.isActive &&
    now >= this.validFrom &&
    now <= this.validUntil &&
    (this.usageLimit === null || this.usedCount < this.usageLimit)
  );
};

PromoSchema.methods.calculate = function (subtotal) {
  if (!this.isValid()) return 0;
  if (subtotal < this.minOrderValue) return 0;

  let discount = this.discountType === 'percent'
    ? (subtotal * this.discountValue) / 100
    : this.discountValue;

  if (this.maxDiscount && discount > this.maxDiscount) {
    discount = this.maxDiscount;
  }
  return Math.round(discount);
};

const PromoCode = mongoose.model('PromoCode', PromoSchema);


// =============================================
//  models/DeliveryZone.js
// =============================================

const ZoneSchema = new mongoose.Schema({
  city:           { type: String, required: true },
  district:       { type: String, required: true },
  deliveryFee:    { type: Number, default: 0 },
  freeAbove:      { type: Number, default: 1500 }, // Free delivery above this amount
  estimatedMins:  { type: Number, default: 30 },   // Avg delivery time
  isActive:       { type: Boolean, default: true },
}, { timestamps: true });

const DeliveryZone = mongoose.model('DeliveryZone', ZoneSchema);


// =============================================
//  models/Notification.js
// =============================================

const NotifSchema = new mongoose.Schema({
  user:    { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  title:   { type: String, required: true },
  message: { type: String, required: true },
  type:    { type: String, enum: ['order','promo','system','delivery'], default: 'system' },
  orderId: { type: mongoose.Schema.Types.ObjectId, ref: 'Order' },
  isRead:  { type: Boolean, default: false },
  readAt:  { type: Date },
}, { timestamps: true });

NotifSchema.index({ user: 1, isRead: 1, createdAt: -1 });

const Notification = mongoose.model('Notification', NotifSchema);


module.exports = { Category, PromoCode, DeliveryZone, Notification };
