// =============================================
//  models/User.js – User Schema & Model
// =============================================

const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const AddressSchema = new mongoose.Schema({
  label:    { type: String, default: 'Home' }, // Home, Work, Other
  name:     { type: String, required: true },
  phone:    { type: String, required: true },
  line1:    { type: String, required: true },
  line2:    { type: String },
  city:     { type: String, required: true },
  district: { type: String },
  isDefault:{ type: Boolean, default: false },
}, { _id: true });

const UserSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Name is required'],
    trim: true,
    minlength: [2, 'Name must be at least 2 characters'],
    maxlength: [80, 'Name cannot exceed 80 characters'],
  },
  phone: {
    type: String,
    required: [true, 'Phone number is required'],
    unique: true,
    trim: true,
    match: [/^(\+94|0)[0-9]{9}$/, 'Enter a valid Sri Lankan phone number'],
  },
  email: {
    type: String,
    lowercase: true,
    trim: true,
    sparse: true,
    match: [/^\S+@\S+\.\S+$/, 'Enter a valid email address'],
  },
  password: {
    type: String,
    required: [true, 'Password is required'],
    minlength: [6, 'Password must be at least 6 characters'],
    select: false, // Never return password in queries
  },
  role: {
    type: String,
    enum: ['customer', 'admin', 'delivery_rider'],
    default: 'customer',
  },
  avatar:     { type: String, default: null },
  addresses:  { type: [AddressSchema], default: [] },
  wishlist:   [{ type: mongoose.Schema.Types.ObjectId, ref: 'Product' }],
  loyaltyPoints: { type: Number, default: 0 },
  totalOrders:   { type: Number, default: 0 },
  totalSpent:    { type: Number, default: 0 },
  isActive:   { type: Boolean, default: true },
  isVerified: { type: Boolean, default: false },
  verifyOTP:  { type: String, select: false },
  verifyOTPExpiry: { type: Date, select: false },
  resetToken: { type: String, select: false },
  resetTokenExpiry: { type: Date, select: false },
  lastLogin:  { type: Date },
  pushToken:  { type: String }, // For mobile notifications
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true },
});

// ---- VIRTUAL: Display name ----
UserSchema.virtual('displayName').get(function () {
  return this.name.split(' ')[0];
});

// ---- INDEX ----
UserSchema.index({ phone: 1 });
UserSchema.index({ email: 1 }, { sparse: true });
UserSchema.index({ role: 1 });

// ---- PRE-SAVE: Hash password ----
UserSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 12);
  next();
});

// ---- METHOD: Compare password ----
UserSchema.methods.comparePassword = async function (candidate) {
  return bcrypt.compare(candidate, this.password);
};

// ---- METHOD: Get default address ----
UserSchema.methods.getDefaultAddress = function () {
  return this.addresses.find(a => a.isDefault) || this.addresses[0] || null;
};

// ---- METHOD: Add loyalty points ----
UserSchema.methods.addLoyaltyPoints = function (orderTotal) {
  // 1 point per Rs. 100 spent
  const points = Math.floor(orderTotal / 100);
  this.loyaltyPoints += points;
  return points;
};

const User = mongoose.model('User', UserSchema);
module.exports = User;
