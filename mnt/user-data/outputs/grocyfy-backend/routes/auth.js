// =============================================
//  routes/auth.js
// =============================================

const router = require('express').Router();
const auth = require('../controllers/authController');
const { protect } = require('../middleware/auth');
const { registerRules, loginRules } = require('../middleware/validate');

router.post('/register',         registerRules,   auth.register);
router.post('/login',            loginRules,      auth.login);
router.post('/refresh-token',                     auth.refreshToken);

// Protected
router.get   ('/me',             protect,         auth.getMe);
router.patch ('/update-profile', protect,         auth.updateProfile);
router.patch ('/change-password',protect,         auth.changePassword);
router.post  ('/add-address',    protect,         auth.addAddress);
router.delete('/address/:addressId', protect,     auth.deleteAddress);
router.post  ('/wishlist/:productId', protect,    auth.toggleWishlist);

module.exports = router;


// =============================================
//  routes/products.js  (save as routes/products.js)
// =============================================
// NOTE: This file exports ALL product routes
