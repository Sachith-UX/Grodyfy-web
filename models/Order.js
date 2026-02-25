// =============================================
//  models/Order.js – Order Schema & Model
// =============================================

const mongoose = require('mongoose');
const { v4: uuidv4 } = require('uuid');

const OrderItemSchema = new mongoose.Schema({
  product:      { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
  name:         { type: String, required: true },    // Snapshot at order time
  thumbnail:    { type: String },
  price:        { type: Number, required: true },    // Price at order time
  qty:          { type: Number, required: true, min: 1 },
  unit:         { type: String },
  itemTotal:    { type: Number, required: true },
}, { _id: false });

const TimelineSchema = new mongoose.Schema({
  status:    { type: String, required: true },
  message:   { type: String },
  timestamp: { type: Date, default: Date.now },
  updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
}, { _id: false });

const OrderSchema = new mongoose.Schema({
  // Human-readable reference
  orderRef: {
    type: String,
    unique: true,
  },

  // Who ordered
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    index: true,
  },
  guestInfo: {
    // For guest checkout
    name:  String,
    phone: String,
    email: String,
  },

  // Items
  items: {
    type: [OrderItemSchema],
    required: true,
    validate: { validator: v => v.length > 0, message: 'Order must have at least 1 item' },
  },

  // Delivery address (snapshot)
  deliveryAddress: {
    name:     { type: String, required: true },
    phone:    { type: String, required: true },
    line1:    { type: String, required: true },
    line2:    String,
    city:     { type: String, required: true },
    district: String,
    lat:      Number,
    lng:      Number,
  },

  // Pricing
  subtotal:       { type: Number, required: true },
  deliveryFee:    { type: Number, default: 0 },
  discount:       { type: Number, default: 0 },
  promoCode:      { type: String },
  promoDiscount:  { type: Number, default: 0 },
  total:          { type: Number, required: true },

  // Payment
  paymentMethod: {
    type: String,
    enum: ['cod', 'card', 'ez_cash', 'mcash', 'online'],
    required: true,
    default: 'cod',
  },
  paymentStatus: {
    type: String,
    enum: ['pending', 'paid', 'failed', 'refunded'],
    default: 'pending',
  },
  transactionId: String,

  // Status flow: pending → confirmed → packing → out_for_delivery → delivered | cancelled
  status: {
    type: String,
    enum: ['pending','confirmed','packing','out_for_delivery','delivered','cancelled','refunded'],
    default: 'pending',
    index: true,
  },

  // Status history timeline
  timeline: { type: [TimelineSchema], default: [] },

  // Assigned delivery rider
  rider: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  riderName: String,

  // Estimated & actual delivery
  estimatedDelivery: { type: Date },
  deliveredAt:       { type: Date },

  // Instructions
  deliveryNote:      { type: String, maxlength: 300 },
  isUrgent:          { type: Boolean, default: false },

  // Ratings
  ratingGiven:    { type: Number, min: 1, max: 5 },
  ratingComment:  { type: String },

  // Loyalty points earned
  loyaltyPointsEarned: { type: Number, default: 0 },
}, {
  timestamps: true,
  toJSON: { virtuals: true },
});

// ---- INDEXES ----
OrderSchema.index({ createdAt: -1 });
OrderSchema.index({ status: 1, createdAt: -1 });
OrderSchema.index({ 'deliveryAddress.city': 1 });

// ---- PRE-SAVE: Generate orderRef ----
OrderSchema.pre('save', function (next) {
  if (!this.orderRef) {
    const ts = Date.now().toString(36).toUpperCase();
    const rand = Math.floor(1000 + Math.random() * 9000);
    this.orderRef = `GL-${ts}-${rand}`;
  }
  // Ensure total = subtotal + deliveryFee - discount - promoDiscount
  this.total = this.subtotal + this.deliveryFee - this.discount - this.promoDiscount;
  next();
});

// ---- METHOD: Add timeline event ----
OrderSchema.methods.addTimeline = function (status, message, userId = null) {
  this.timeline.push({ status, message, updatedBy: userId });
  this.status = status;
  if (status === 'delivered') this.deliveredAt = new Date();
};

// ---- VIRTUAL: Is active (not delivered/cancelled) ----
OrderSchema.virtual('isActive').get(function () {
  return !['delivered', 'cancelled', 'refunded'].includes(this.status);
});

// ---- VIRTUAL: Duration minutes ----
OrderSchema.virtual('durationMinutes').get(function () {
  if (!this.deliveredAt) return null;
  return Math.round((this.deliveredAt - this.createdAt) / 60000);
});

const Order = mongoose.model('Order', OrderSchema);
module.exports = Order;
