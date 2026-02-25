// =============================================
//  routes/index.js – Main Routes Index
// =============================================

const router = require('express').Router();

// Import route modules
const authRoutes = require('./auth');
const productRoutes = require('./products');
const orderRoutes = require('./orders');
const adminRoutes = require('./admin');

// Mount routes
router.use('/auth', authRoutes);
router.use('/products', productRoutes);
router.use('/orders', orderRoutes);
router.use('/admin', adminRoutes);

// Health check
router.get('/health', (req, res) => {
  res.json({
    success: true,
    service: 'Grocyfy Lanka API',
    version: '1.0.0',
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV || 'development'
  });
});

// API info
router.get('/', (req, res) => {
  res.json({
    name: 'Grocyfy Lanka API',
    version: '1.0.0',
    description: 'Sri Lanka\'s #1 Grocery Delivery Platform',
    docs: '/api/docs',
    endpoints: {
      auth: '/api/auth',
      products: '/api/products',
      orders: '/api/orders',
      admin: '/api/admin'
    }
  });
});

module.exports = router;