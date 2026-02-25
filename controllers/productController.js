// =============================================
//  controllers/productController.js
// =============================================

const Product = require('../models/Product');
const logger = require('../utils/logger');

// =============================================
//  GET /api/products  – List + Filter + Search
// =============================================
exports.getProducts = async (req, res) => {
  try {
    const {
      category, search, sort = 'createdAt',
      page = 1, limit = 20,
      minPrice, maxPrice, badge,
      isFresh, isOrganic, inStock,
    } = req.query;

    const filter = { isActive: true };

    if (category && category !== 'all') filter.category = category;
    if (badge)    filter.badge = badge;
    if (isFresh === 'true')   filter.isFresh = true;
    if (isOrganic === 'true') filter.isOrganic = true;
    if (inStock === 'true')   filter.stock = { $gt: 0 };
    if (minPrice || maxPrice) {
      filter.price = {};
      if (minPrice) filter.price.$gte = Number(minPrice);
      if (maxPrice) filter.price.$lte = Number(maxPrice);
    }

    // Full-text search
    if (search) {
      filter.$text = { $search: search };
    }

    // Sort options
    const sortMap = {
      'price-low':   { price: 1 },
      'price-high':  { price: -1 },
      'rating':      { averageRating: -1 },
      'newest':      { createdAt: -1 },
      'featured':    { isFeatured: -1, createdAt: -1 },
      'discount':    { discountPct: -1 },
    };
    const sortObj = sortMap[sort] || { createdAt: -1 };

    const skip = (Number(page) - 1) * Number(limit);
    const [products, total] = await Promise.all([
      Product.find(filter)
        .sort(sortObj)
        .skip(skip)
        .limit(Number(limit))
        .select('-reviews'),
      Product.countDocuments(filter),
    ]);

    res.json({
      success: true,
      products,
      pagination: {
        total,
        page: Number(page),
        limit: Number(limit),
        pages: Math.ceil(total / Number(limit)),
        hasMore: skip + products.length < total,
      },
    });
  } catch (err) {
    logger.error(`getProducts error: ${err.message}`);
    res.status(500).json({ success: false, message: err.message });
  }
};

// =============================================
//  GET /api/products/featured
// =============================================
exports.getFeatured = async (req, res) => {
  try {
    const products = await Product.find({ isActive: true, isFeatured: true })
      .sort({ averageRating: -1 }).limit(12).select('-reviews');
    res.json({ success: true, products });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// =============================================
//  GET /api/products/deals
// =============================================
exports.getDeals = async (req, res) => {
  try {
    const products = await Product.find({ isActive: true, badge: 'deal' })
      .sort({ createdAt: -1 }).limit(12).select('-reviews');
    res.json({ success: true, products });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// =============================================
//  GET /api/products/:id
// =============================================
exports.getProduct = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id)
      .populate('reviews.user', 'name avatar');
    if (!product || !product.isActive) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }
    res.json({ success: true, product });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// =============================================
//  GET /api/products/:id/related
// =============================================
exports.getRelated = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id).select('category');
    if (!product) return res.status(404).json({ success: false, message: 'Not found' });

    const related = await Product.find({
      category: product.category,
      _id: { $ne: product._id },
      isActive: true,
    }).limit(8).select('-reviews');

    res.json({ success: true, products: related });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// =============================================
//  POST /api/products/:id/review
// =============================================
exports.addReview = async (req, res) => {
  try {
    const { rating, comment } = req.body;
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ success: false, message: 'Product not found' });

    // Check if already reviewed
    const existing = product.reviews.find(r => r.user.toString() === req.user.id);
    if (existing) {
      return res.status(400).json({ success: false, message: 'You already reviewed this product' });
    }

    product.reviews.push({
      user: req.user.id,
      userName: req.user.name,
      rating: Number(rating),
      comment,
    });
    product.recalculateRating();
    await product.save();

    res.status(201).json({ success: true, message: 'Review added', product: { averageRating: product.averageRating, numReviews: product.numReviews } });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// =============================================
//  POST /api/admin/products  (Admin only)
// =============================================
exports.createProduct = async (req, res) => {
  try {
    const product = await Product.create(req.body);
    logger.info(`Product created: ${product.name}`);
    res.status(201).json({ success: true, message: 'Product created', product });
  } catch (err) {
    logger.error(`createProduct error: ${err.message}`);
    res.status(400).json({ success: false, message: err.message });
  }
};

// =============================================
//  PUT /api/admin/products/:id  (Admin only)
// =============================================
exports.updateProduct = async (req, res) => {
  try {
    const product = await Product.findByIdAndUpdate(
      req.params.id, req.body,
      { new: true, runValidators: true }
    );
    if (!product) return res.status(404).json({ success: false, message: 'Not found' });
    res.json({ success: true, message: 'Product updated', product });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
};

// =============================================
//  DELETE /api/admin/products/:id  (Admin only)
// =============================================
exports.deleteProduct = async (req, res) => {
  try {
    await Product.findByIdAndUpdate(req.params.id, { isActive: false });
    res.json({ success: true, message: 'Product deactivated' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
