// =============================================
//  routes/products.js
// =============================================

const router = require('express').Router();
const pc = require('../controllers/productController');
const { protect, restrictTo } = require('../middleware/auth');
const { reviewRules, productRules } = require('../middleware/validate');

// Public
router.get('/',           pc.getProducts);
router.get('/featured',   pc.getFeatured);
router.get('/deals',      pc.getDeals);
router.get('/:id',        pc.getProduct);
router.get('/:id/related',pc.getRelated);

// Authenticated
router.post('/:id/review', protect, reviewRules, pc.addReview);

// Admin
router.post  ('/',     protect, restrictTo('admin'), productRules, pc.createProduct);
router.put   ('/:id',  protect, restrictTo('admin'), pc.updateProduct);
router.delete('/:id',  protect, restrictTo('admin'), pc.deleteProduct);

module.exports = router;
