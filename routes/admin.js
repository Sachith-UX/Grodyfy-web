// =============================================
//  routes/admin.js – Admin Routes
// =============================================

const router = require('express').Router();
const ac = require('../controllers/adminController');
const { protect, restrictTo } = require('../middleware/auth');

const adminOnly = [protect, restrictTo('admin')];

// Dashboard
router.get('/dashboard', ...adminOnly, ac.getDashboard);

// Users
router.get('/users',           ...adminOnly, ac.getUsers);
router.patch('/users/:id/toggle', ...adminOnly, ac.toggleUserStatus);

// Promo codes
router.get('/promos',          ...adminOnly, ac.getPromos);
router.post('/promos',         ...adminOnly, ac.createPromo);
router.patch('/promos/:id',    ...adminOnly, ac.togglePromo);

// Delivery zones
router.get('/zones',           ...adminOnly, ac.getZones);
router.post('/zones',          ...adminOnly, ac.createZone);
router.put('/zones/:id',       ...adminOnly, ac.updateZone);

module.exports = router;