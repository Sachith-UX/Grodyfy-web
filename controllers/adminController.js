// =============================================
//  controllers/adminController.js
// =============================================

const Order = require('../models/Order');
const Product = require('../models/Product');
const User = require('../models/User');
const { PromoCode, DeliveryZone } = require('../models/Misc');
const logger = require('../utils/logger');

// =============================================
//  GET /api/admin/dashboard  – Analytics
// =============================================
exports.getDashboard = async (req, res) => {
  try {
    const now = new Date();
    const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const weekStart  = new Date(now - 7 * 24 * 60 * 60 * 1000);
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);

    // Parallel queries for performance
    const [
      totalOrders, todayOrders, weekOrders, monthOrders,
      totalRevenue, todayRevenue, monthRevenue,
      totalUsers, newUsersToday, newUsersWeek,
      totalProducts, lowStockProducts,
      pendingOrders, activeOrders,
      topProducts, recentOrders,
      ordersByStatus, revenueByDay,
    ] = await Promise.all([
      // Order counts
      Order.countDocuments(),
      Order.countDocuments({ createdAt: { $gte: todayStart } }),
      Order.countDocuments({ createdAt: { $gte: weekStart } }),
      Order.countDocuments({ createdAt: { $gte: monthStart } }),

      // Revenue
      Order.aggregate([{ $group: { _id: null, total: { $sum: '$total' } } }]),
      Order.aggregate([{ $match: { createdAt: { $gte: todayStart }, status: { $ne: 'cancelled' } } }, { $group: { _id: null, total: { $sum: '$total' } } }]),
      Order.aggregate([{ $match: { createdAt: { $gte: monthStart }, status: { $ne: 'cancelled' } } }, { $group: { _id: null, total: { $sum: '$total' } } }]),

      // Users
      User.countDocuments({ role: 'customer' }),
      User.countDocuments({ role: 'customer', createdAt: { $gte: todayStart } }),
      User.countDocuments({ role: 'customer', createdAt: { $gte: weekStart } }),

      // Products
      Product.countDocuments({ isActive: true }),
      Product.countDocuments({ isActive: true, stock: { $lte: 10 } }),

      // Active orders
      Order.countDocuments({ status: 'pending' }),
      Order.countDocuments({ status: { $in: ['confirmed','packing','out_for_delivery'] } }),

      // Top selling products (last 30 days)
      Order.aggregate([
        { $match: { createdAt: { $gte: monthStart }, status: { $ne: 'cancelled' } } },
        { $unwind: '$items' },
        { $group: { _id: '$items.product', name: { $first: '$items.name' }, totalQty: { $sum: '$items.qty' }, totalRevenue: { $sum: '$items.itemTotal' } } },
        { $sort: { totalQty: -1 } },
        { $limit: 5 },
      ]),

      // Recent orders
      Order.find().sort({ createdAt: -1 }).limit(8).populate('user', 'name phone').select('orderRef status total createdAt deliveryAddress.city paymentMethod'),

      // Orders by status
      Order.aggregate([
        { $group: { _id: '$status', count: { $sum: 1 } } },
        { $sort: { count: -1 } },
      ]),

      // Revenue last 7 days
      Order.aggregate([
        { $match: { createdAt: { $gte: weekStart }, status: { $ne: 'cancelled' } } },
        { $group: { _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } }, revenue: { $sum: '$total' }, orders: { $sum: 1 } } },
        { $sort: { _id: 1 } },
      ]),
    ]);

    res.json({
      success: true,
      dashboard: {
        summary: {
          totalOrders, todayOrders, weekOrders, monthOrders,
          totalRevenue:   (totalRevenue[0]?.total || 0),
          todayRevenue:   (todayRevenue[0]?.total || 0),
          monthRevenue:   (monthRevenue[0]?.total || 0),
          totalUsers, newUsersToday, newUsersWeek,
          totalProducts, lowStockProducts,
          pendingOrders, activeOrders,
        },
        topProducts,
        recentOrders,
        ordersByStatus,
        revenueByDay,
      },
    });
  } catch (err) {
    logger.error(`Dashboard error: ${err.message}`);
    res.status(500).json({ success: false, message: err.message });
  }
};

// =============================================
//  GET /api/admin/users
// =============================================
exports.getUsers = async (req, res) => {
  try {
    const { page = 1, limit = 20, search, role } = req.query;
    const filter = {};
    if (role)   filter.role = role;
    if (search) filter.$or = [
      { name: { $regex: search, $options: 'i' } },
      { phone: { $regex: search, $options: 'i' } },
      { email: { $regex: search, $options: 'i' } },
    ];

    const [users, total] = await Promise.all([
      User.find(filter).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(Number(limit)).select('-password'),
      User.countDocuments(filter),
    ]);

    res.json({ success: true, users, total });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// =============================================
//  PATCH /api/admin/users/:id/toggle
// =============================================
exports.toggleUserStatus = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });
    user.isActive = !user.isActive;
    await user.save();
    res.json({ success: true, message: `User ${user.isActive ? 'activated' : 'deactivated'}`, isActive: user.isActive });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// =============================================
//  Promo Code Management
// =============================================
exports.createPromo = async (req, res) => {
  try {
    const promo = await PromoCode.create(req.body);
    res.status(201).json({ success: true, message: 'Promo code created', promo });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
};

exports.getPromos = async (req, res) => {
  try {
    const promos = await PromoCode.find().sort({ createdAt: -1 });
    res.json({ success: true, promos });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.togglePromo = async (req, res) => {
  try {
    const promo = await PromoCode.findById(req.params.id);
    if (!promo) return res.status(404).json({ success: false, message: 'Not found' });
    promo.isActive = !promo.isActive;
    await promo.save();
    res.json({ success: true, promo });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// =============================================
//  Delivery Zones
// =============================================
exports.getZones = async (req, res) => {
  try {
    const zones = await DeliveryZone.find().sort({ city: 1 });
    res.json({ success: true, zones });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.createZone = async (req, res) => {
  try {
    const zone = await DeliveryZone.create(req.body);
    res.status(201).json({ success: true, zone });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
};

exports.updateZone = async (req, res) => {
  try {
    const zone = await DeliveryZone.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!zone) return res.status(404).json({ success: false, message: 'Zone not found' });
    res.json({ success: true, zone });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
};
