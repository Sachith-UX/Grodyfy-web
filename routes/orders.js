// =============================================
//  routes/orders.js – Order Routes
// =============================================

const router = require('express').Router();
const oc = require('../controllers/orderController');
const { protect, optionalAuth, restrictTo } = require('../middleware/auth');
const { orderRules } = require('../middleware/validate');

// Customer routes
router.post('/',           optionalAuth, orderRules, oc.placeOrder);
router.get('/my',          protect,                   oc.getMyOrders);
router.get('/track/:ref',                               oc.trackOrder);
router.get('/:id',         protect,                   oc.getOrder);
router.post('/:id/cancel', protect,                   oc.cancelOrder);
router.post('/:id/rate',   protect,                   oc.rateOrder);

// Admin routes
router.get('/admin/all',         protect, restrictTo('admin'), oc.adminGetOrders);
router.patch('/admin/:id/status', protect, restrictTo('admin'), oc.adminUpdateStatus);

module.exports = router;