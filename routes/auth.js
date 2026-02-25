// =============================================
//  routes/auth.js – Authentication Routes
// =============================================

const router = require('express').Router();
const ac = require('../controllers/authController');
const { protect } = require('../middleware/auth');
const { registerRules, loginRules, updateProfileRules } = require('../middleware/validate');

// Public routes
router.post('/register', registerRules, ac.register);
router.post('/login',    loginRules,    ac.login);
router.post('/refresh',                ac.refreshToken);

// Protected routes
router.get('/me',         protect, ac.getMe);
router.patch('/me',       protect, updateProfileRules, ac.updateProfile);
router.post('/change-password', protect, ac.changePassword);

module.exports = router;