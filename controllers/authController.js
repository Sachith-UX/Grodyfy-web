// =============================================
//  controllers/authController.js
// =============================================

const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { Notification } = require('../models/Misc');
const logger = require('../utils/logger');

// ---- Helpers ----
const signToken = (userId) =>
  jwt.sign({ id: userId }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });

const signRefreshToken = (userId) =>
  jwt.sign({ id: userId }, process.env.JWT_REFRESH_SECRET, {
    expiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '30d',
  });

const sendAuth = (res, statusCode, user, message) => {
  const token = signToken(user._id);
  const refreshToken = signRefreshToken(user._id);
  const safe = { id: user._id, name: user.name, phone: user.phone, email: user.email, role: user.role, avatar: user.avatar, loyaltyPoints: user.loyaltyPoints };
  res.status(statusCode).json({ success: true, message, token, refreshToken, user: safe });
};

// Generate random 6-digit OTP
const genOTP = () => String(Math.floor(100000 + Math.random() * 900000));

// =============================================
//  POST /api/auth/register
// =============================================
exports.register = async (req, res) => {
  try {
    const { name, phone, password, email } = req.body;

    // Check existing
    const exists = await User.findOne({ phone });
    if (exists) {
      return res.status(409).json({ success: false, message: 'Phone number is already registered' });
    }

    const user = await User.create({ name, phone, password, email });

    // Welcome notification
    await Notification.create({
      user: user._id,
      title: 'Welcome to Grocyfy Lanka! 🛒',
      message: `Hi ${user.name.split(' ')[0]}! Your account is ready. Enjoy fresh groceries delivered in 30 minutes!`,
      type: 'system',
    });

    logger.info(`New user registered: ${phone}`);
    sendAuth(res, 201, user, 'Account created successfully!');
  } catch (err) {
    logger.error(`Register error: ${err.message}`);
    res.status(500).json({ success: false, message: 'Registration failed. Please try again.' });
  }
};

// =============================================
//  POST /api/auth/login
// =============================================
exports.login = async (req, res) => {
  try {
    const { phone, password } = req.body;

    const user = await User.findOne({ phone }).select('+password');
    if (!user || !(await user.comparePassword(password))) {
      return res.status(401).json({ success: false, message: 'Invalid phone number or password' });
    }
    if (!user.isActive) {
      return res.status(403).json({ success: false, message: 'Your account has been deactivated. Contact support.' });
    }

    user.lastLogin = new Date();
    await user.save({ validateBeforeSave: false });

    logger.info(`User logged in: ${phone}`);
    sendAuth(res, 200, user, 'Logged in successfully!');
  } catch (err) {
    logger.error(`Login error: ${err.message}`);
    res.status(500).json({ success: false, message: 'Login failed. Please try again.' });
  }
};

// =============================================
//  POST /api/auth/refresh-token
// =============================================
exports.refreshToken = async (req, res) => {
  try {
    const { refreshToken } = req.body;
    if (!refreshToken) return res.status(400).json({ success: false, message: 'Refresh token required' });

    const decoded = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET);
    const user = await User.findById(decoded.id);
    if (!user || !user.isActive) {
      return res.status(401).json({ success: false, message: 'Invalid refresh token' });
    }

    const newToken = signToken(user._id);
    res.json({ success: true, token: newToken });
  } catch (err) {
    res.status(401).json({ success: false, message: 'Invalid or expired refresh token' });
  }
};

// =============================================
//  GET /api/auth/me
// =============================================
exports.getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user.id)
      .select('-password')
      .populate('wishlist', 'name price thumbnail averageRating');
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });
    res.json({ success: true, user });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// =============================================
//  PATCH /api/auth/update-profile
// =============================================
exports.updateProfile = async (req, res) => {
  try {
    const { name, email } = req.body;
    const user = await User.findByIdAndUpdate(
      req.user.id,
      { name, email },
      { new: true, runValidators: true }
    );
    res.json({ success: true, message: 'Profile updated', user });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// =============================================
//  PATCH /api/auth/change-password
// =============================================
exports.changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;
    const user = await User.findById(req.user.id).select('+password');

    if (!(await user.comparePassword(currentPassword))) {
      return res.status(400).json({ success: false, message: 'Current password is incorrect' });
    }
    user.password = newPassword;
    await user.save();
    res.json({ success: true, message: 'Password changed successfully' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// =============================================
//  POST /api/auth/add-address
// =============================================
exports.addAddress = async (req, res) => {
  try {
    const { label, name, phone, line1, line2, city, district, isDefault } = req.body;
    const user = await User.findById(req.user.id);

    if (isDefault) {
      // Unset all existing defaults
      user.addresses.forEach(a => { a.isDefault = false; });
    }
    user.addresses.push({ label, name, phone, line1, line2, city, district, isDefault: !!isDefault });
    await user.save();
    res.json({ success: true, message: 'Address added', addresses: user.addresses });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// =============================================
//  DELETE /api/auth/address/:addressId
// =============================================
exports.deleteAddress = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    user.addresses = user.addresses.filter(a => a._id.toString() !== req.params.addressId);
    await user.save();
    res.json({ success: true, message: 'Address removed', addresses: user.addresses });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// =============================================
//  POST /api/auth/wishlist/:productId
// =============================================
exports.toggleWishlist = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    const pid = req.params.productId;
    const idx = user.wishlist.findIndex(id => id.toString() === pid);

    let added;
    if (idx > -1) { user.wishlist.splice(idx, 1); added = false; }
    else          { user.wishlist.push(pid); added = true; }

    await user.save();
    res.json({ success: true, added, message: added ? 'Added to wishlist' : 'Removed from wishlist' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
