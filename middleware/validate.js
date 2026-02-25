// =============================================
//  middleware/validate.js
// =============================================

const { body, validationResult } = require('express-validator');

// ---- Middleware runner ----
const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(422).json({
      success: false,
      message: 'Validation failed',
      errors: errors.array().map(e => ({ field: e.path, message: e.msg })),
    });
  }
  next();
};

// ---- Register rules ----
exports.registerRules = [
  body('name')
    .trim().notEmpty().withMessage('Name is required')
    .isLength({ min: 2, max: 80 }).withMessage('Name must be 2–80 characters'),
  body('phone')
    .trim().notEmpty().withMessage('Phone is required')
    .matches(/^(\+94|0)[0-9]{9}$/).withMessage('Enter a valid Sri Lankan phone number (e.g. +94771234567)'),
  body('password')
    .isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
  body('email')
    .optional().isEmail().withMessage('Enter a valid email address')
    .normalizeEmail(),
  validate,
];

// ---- Login rules ----
exports.loginRules = [
  body('phone').trim().notEmpty().withMessage('Phone is required'),
  body('password').notEmpty().withMessage('Password is required'),
  validate,
];

// ---- Order rules ----
exports.orderRules = [
  body('items').isArray({ min: 1 }).withMessage('Items array is required'),
  body('items.*.productId').notEmpty().withMessage('Product ID required for each item'),
  body('items.*.qty').isInt({ min: 1 }).withMessage('Quantity must be at least 1'),
  body('deliveryAddress.name').trim().notEmpty().withMessage('Recipient name is required'),
  body('deliveryAddress.phone').trim().notEmpty().withMessage('Phone is required'),
  body('deliveryAddress.line1').trim().notEmpty().withMessage('Address line 1 is required'),
  body('deliveryAddress.city').trim().notEmpty().withMessage('City is required'),
  body('paymentMethod')
    .optional()
    .isIn(['cod','card','ez_cash','mcash','online'])
    .withMessage('Invalid payment method'),
  validate,
];

// ---- Review rules ----
exports.reviewRules = [
  body('rating').isInt({ min: 1, max: 5 }).withMessage('Rating must be 1–5'),
  body('comment').optional().isLength({ max: 500 }).withMessage('Comment too long'),
  validate,
];

// ---- Update profile rules ----
exports.updateProfileRules = [
  body('name')
    .optional()
    .trim().isLength({ min: 2, max: 80 }).withMessage('Name must be 2–80 characters'),
  body('email')
    .optional().isEmail().withMessage('Enter a valid email address')
    .normalizeEmail(),
  validate,
];
