// =============================================
//  routes/products.js – Product Routes
// =============================================

const router = require('express').Router();
const pc = require('../controllers/productController');
const { protect, optionalAuth, restrictTo } = require('../middleware/auth');

// Public routes
router.get('/',              pc.getProducts);
router.get('/featured',      pc.getFeatured);
router.get('/deals',         pc.getDeals);
router.get('/:id',           pc.getProduct);
router.get('/:id/related',   pc.getRelated);

// Protected routes
router.post('/:id/reviews',  protect, pc.addReview);

// Admin routes
router.post('/',             protect, restrictTo('admin'), pc.createProduct);
router.put('/:id',           protect, restrictTo('admin'), pc.updateProduct);
router.delete('/:id',        protect, restrictTo('admin'), pc.deleteProduct);

module.exports = router;