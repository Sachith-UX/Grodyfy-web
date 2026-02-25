// =============================================
//  routes/orders.js
// =============================================

const router = require('express').Router();
const oc = require('../controllers/orderController');
const { protect, optionalAuth, restrictTo } = require('../middleware/auth');
const { orderRules } = require('../middleware/validate');

// Customer
router.post  ('/',           optionalAuth, orderRules, oc.placeOrder);
router.get   ('/my',         protect,                  oc.getMyOrders);
router.get   ('/track/:ref',                           oc.trackOrder);
router.get   ('/:id',        protect,                  oc.getOrder);
router.post  ('/:id/cancel', protect,                  oc.cancelOrder);
router.post  ('/:id/rate',   protect,                  oc.rateOrder);

// Admin
router.get   ('/admin/all',         protect, restrictTo('admin'), oc.adminGetOrders);
router.patch ('/admin/:id/status',  protect, restrictTo('admin'), oc.adminUpdateStatus);

module.exports = router;


// =============================================
//  routes/admin.js
// =============================================

const adminRouter = require('express').Router();
const ac = require('../controllers/adminController');
const { protect, restrictTo } = require('../middleware/auth');

const adminOnly = [protect, restrictTo('admin')];

// Dashboard
adminRouter.get('/dashboard',       ...adminOnly, ac.getDashboard);

// Users
adminRouter.get('/users',           ...adminOnly, ac.getUsers);
adminRouter.patch('/users/:id/toggle', ...adminOnly, ac.toggleUserStatus);

// Promo codes
adminRouter.get('/promos',          ...adminOnly, ac.getPromos);
adminRouter.post('/promos',         ...adminOnly, ac.createPromo);
adminRouter.patch('/promos/:id',    ...adminOnly, ac.togglePromo);

// Delivery zones
adminRouter.get('/zones',           ...adminOnly, ac.getZones);
adminRouter.post('/zones',          ...adminOnly, ac.createZone);
adminRouter.put('/zones/:id',       ...adminOnly, ac.updateZone);

module.exports = adminRouter;


// =============================================
//  routes/misc.js  – Promo verify, categories, notifications
// =============================================

const miscRouter = require('express').Router();
const { PromoCode, DeliveryZone, Notification } = require('../models/Misc');
const { Category } = require('../models/Misc');
const { protect } = require('../middleware/auth');

// Verify promo code
miscRouter.post('/verify-promo', async (req, res) => {
  try {
    const { code, subtotal } = req.body;
    if (!code) return res.status(400).json({ success: false, message: 'Code required' });

    const promo = await PromoCode.findOne({ code: code.toUpperCase() });
    if (!promo || !promo.isValid()) {
      return res.status(400).json({ success: false, message: 'Invalid or expired promo code' });
    }
    if (subtotal < promo.minOrderValue) {
      return res.status(400).json({ success: false, message: `Minimum order of Rs. ${promo.minOrderValue} required for this code` });
    }

    const discount = promo.calculate(Number(subtotal));
    res.json({
      success: true,
      message: `Promo applied! You save Rs. ${discount}`,
      discount,
      code: promo.code,
      description: promo.description,
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// Delivery fee check
miscRouter.post('/delivery-fee', async (req, res) => {
  try {
    const { city, subtotal } = req.body;
    const zone = await DeliveryZone.findOne({ city: { $regex: new RegExp(city, 'i') }, isActive: true });
    if (!zone) return res.json({ success: true, fee: 0, estimatedMins: 30, message: 'Free delivery' });

    const fee = Number(subtotal) >= zone.freeAbove ? 0 : zone.deliveryFee;
    res.json({ success: true, fee, freeAbove: zone.freeAbove, estimatedMins: zone.estimatedMins });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// Categories
miscRouter.get('/categories', async (req, res) => {
  try {
    const categories = await Category.find({ isActive: true }).sort({ sortOrder: 1 });
    res.json({ success: true, categories });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// Notifications (authenticated)
miscRouter.get('/notifications', protect, async (req, res) => {
  try {
    const notifs = await Notification.find({ user: req.user.id })
      .sort({ createdAt: -1 }).limit(20);
    const unreadCount = await Notification.countDocuments({ user: req.user.id, isRead: false });
    res.json({ success: true, notifications: notifs, unreadCount });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

miscRouter.patch('/notifications/read-all', protect, async (req, res) => {
  try {
    await Notification.updateMany({ user: req.user.id, isRead: false }, { isRead: true, readAt: new Date() });
    res.json({ success: true, message: 'All notifications marked as read' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = { miscRouter };
