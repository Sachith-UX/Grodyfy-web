// =============================================
//  controllers/orderController.js
// =============================================

const Order = require('../models/Order');
const Product = require('../models/Product');
const User = require('../models/User');
const { PromoCode, DeliveryZone, Notification } = require('../models/Misc');
const logger = require('../utils/logger');

// =============================================
//  POST /api/orders  – Place Order
// =============================================
exports.placeOrder = async (req, res) => {
  try {
    const {
      items, deliveryAddress,
      paymentMethod = 'cod',
      promoCode, deliveryNote,
      isGuest, guestInfo,
    } = req.body;

    if (!items || items.length === 0) {
      return res.status(400).json({ success: false, message: 'Cart is empty' });
    }

    // ---- Validate & price all items ----
    let subtotal = 0;
    const validatedItems = [];

    for (const item of items) {
      const product = await Product.findById(item.productId);
      if (!product || !product.isActive) {
        return res.status(400).json({ success: false, message: `Product "${item.name}" is no longer available` });
      }
      if (product.stock < item.qty) {
        return res.status(400).json({ success: false, message: `Only ${product.stock} units of "${product.name}" left in stock` });
      }

      const itemTotal = product.price * item.qty;
      subtotal += itemTotal;

      validatedItems.push({
        product: product._id,
        name: product.name,
        thumbnail: product.thumbnail || (product.images && product.images[0]),
        price: product.price,
        qty: item.qty,
        unit: product.unit,
        itemTotal,
      });
    }

    // ---- Delivery fee ----
    const zone = await DeliveryZone.findOne({
      city: { $regex: new RegExp(deliveryAddress.city, 'i') },
      isActive: true,
    });
    let deliveryFee = zone ? (subtotal >= zone.freeAbove ? 0 : zone.deliveryFee) : 0;
    const estimatedMins = zone ? zone.estimatedMins : 30;

    // ---- Promo code ----
    let promoDiscount = 0;
    let promoDoc = null;
    if (promoCode) {
      promoDoc = await PromoCode.findOne({ code: promoCode.toUpperCase() });
      if (!promoDoc || !promoDoc.isValid()) {
        return res.status(400).json({ success: false, message: 'Invalid or expired promo code' });
      }
      promoDiscount = promoDoc.calculate(subtotal);
    }

    const total = subtotal + deliveryFee - promoDiscount;

    // ---- Create order ----
    const orderData = {
      items: validatedItems,
      deliveryAddress,
      subtotal,
      deliveryFee,
      promoCode: promoCode ? promoCode.toUpperCase() : undefined,
      promoDiscount,
      total,
      paymentMethod,
      status: 'pending',
      estimatedDelivery: new Date(Date.now() + estimatedMins * 60000),
      deliveryNote,
      timeline: [{ status: 'pending', message: 'Order received' }],
    };

    if (req.user) {
      orderData.user = req.user.id;
    } else if (isGuest && guestInfo) {
      orderData.guestInfo = guestInfo;
    } else {
      return res.status(401).json({ success: false, message: 'Login required or provide guest info' });
    }

    const order = await Order.create(orderData);

    // ---- Post-order side effects (run async, don't block response) ----
    setImmediate(async () => {
      try {
        // Decrement stock
        for (const item of validatedItems) {
          await Product.findByIdAndUpdate(item.product, { $inc: { stock: -item.qty } });
        }

        // Promo usage
        if (promoDoc) {
          await PromoCode.findByIdAndUpdate(promoDoc._id, { $inc: { usedCount: 1 } });
        }

        // Update user stats & loyalty
        if (req.user) {
          const pointsEarned = Math.floor(total / 100);
          await User.findByIdAndUpdate(req.user.id, {
            $inc: { totalOrders: 1, totalSpent: total, loyaltyPoints: pointsEarned },
          });
          await Order.findByIdAndUpdate(order._id, { loyaltyPointsEarned: pointsEarned });

          // Notification
          await Notification.create({
            user: req.user.id,
            title: '🎉 Order Confirmed!',
            message: `Order ${order.orderRef} confirmed! Delivering in ~${estimatedMins} minutes. Total: Rs. ${total.toLocaleString()}`,
            type: 'order',
            orderId: order._id,
          });
        }

        // Auto-confirm after 10 seconds (simulating business logic)
        setTimeout(async () => {
          const o = await Order.findById(order._id);
          if (o && o.status === 'pending') {
            o.addTimeline('confirmed', 'Order confirmed by store');
            await o.save();
          }
        }, 10000);

      } catch (e) {
        logger.error(`Post-order side effects error: ${e.message}`);
      }
    });

    logger.info(`Order placed: ${order.orderRef} | Total: Rs. ${total}`);
    res.status(201).json({
      success: true,
      message: 'Order placed successfully!',
      order: {
        id: order._id,
        orderRef: order.orderRef,
        subtotal,
        deliveryFee,
        promoDiscount,
        total,
        paymentMethod,
        estimatedDelivery: order.estimatedDelivery,
        status: order.status,
        estimatedMins,
      },
    });

  } catch (err) {
    logger.error(`placeOrder error: ${err.message}`);
    res.status(500).json({ success: false, message: 'Failed to place order. Please try again.' });
  }
};

// =============================================
//  GET /api/orders/my  – My Orders
// =============================================
exports.getMyOrders = async (req, res) => {
  try {
    const { page = 1, limit = 10, status } = req.query;
    const filter = { user: req.user.id };
    if (status) filter.status = status;

    const [orders, total] = await Promise.all([
      Order.find(filter)
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(Number(limit))
        .select('-timeline'),
      Order.countDocuments(filter),
    ]);

    res.json({ success: true, orders, total, page: Number(page) });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// =============================================
//  GET /api/orders/:id  – Order Detail
// =============================================
exports.getOrder = async (req, res) => {
  try {
    const query = { _id: req.params.id };
    if (req.user.role !== 'admin') query.user = req.user.id;

    const order = await Order.findOne(query)
      .populate('user', 'name phone')
      .populate('rider', 'name phone');

    if (!order) return res.status(404).json({ success: false, message: 'Order not found' });
    res.json({ success: true, order });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// =============================================
//  GET /api/orders/track/:ref  – Track by ref
// =============================================
exports.trackOrder = async (req, res) => {
  try {
    const order = await Order.findOne({ orderRef: req.params.ref.toUpperCase() })
      .select('orderRef status timeline estimatedDelivery deliveredAt deliveryAddress.city paymentMethod total');

    if (!order) return res.status(404).json({ success: false, message: 'Order not found' });
    res.json({ success: true, order });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// =============================================
//  POST /api/orders/:id/cancel  – Cancel Order
// =============================================
exports.cancelOrder = async (req, res) => {
  try {
    const order = await Order.findOne({ _id: req.params.id, user: req.user.id });
    if (!order) return res.status(404).json({ success: false, message: 'Order not found' });

    if (!['pending', 'confirmed'].includes(order.status)) {
      return res.status(400).json({ success: false, message: `Cannot cancel order in "${order.status}" status` });
    }

    order.addTimeline('cancelled', req.body.reason || 'Cancelled by customer');
    await order.save();

    // Restore stock
    for (const item of order.items) {
      await Product.findByIdAndUpdate(item.product, { $inc: { stock: item.qty } });
    }

    res.json({ success: true, message: 'Order cancelled successfully', orderRef: order.orderRef });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// =============================================
//  POST /api/orders/:id/rate  – Rate Order
// =============================================
exports.rateOrder = async (req, res) => {
  try {
    const { rating, comment } = req.body;
    const order = await Order.findOne({ _id: req.params.id, user: req.user.id });

    if (!order) return res.status(404).json({ success: false, message: 'Order not found' });
    if (order.status !== 'delivered') return res.status(400).json({ success: false, message: 'You can only rate delivered orders' });
    if (order.ratingGiven) return res.status(400).json({ success: false, message: 'You already rated this order' });

    order.ratingGiven = rating;
    order.ratingComment = comment;
    await order.save();

    res.json({ success: true, message: 'Thank you for your rating!' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// =============================================
//  ADMIN: GET /api/admin/orders
// =============================================
exports.adminGetOrders = async (req, res) => {
  try {
    const { page = 1, limit = 20, status, city, from, to } = req.query;
    const filter = {};
    if (status) filter.status = status;
    if (city)   filter['deliveryAddress.city'] = { $regex: city, $options: 'i' };
    if (from || to) {
      filter.createdAt = {};
      if (from) filter.createdAt.$gte = new Date(from);
      if (to)   filter.createdAt.$lte = new Date(to);
    }

    const [orders, total] = await Promise.all([
      Order.find(filter)
        .populate('user', 'name phone')
        .populate('rider', 'name phone')
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(Number(limit)),
      Order.countDocuments(filter),
    ]);

    res.json({ success: true, orders, total, pages: Math.ceil(total / limit) });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// =============================================
//  ADMIN: PATCH /api/admin/orders/:id/status
// =============================================
exports.adminUpdateStatus = async (req, res) => {
  try {
    const { status, message, riderId } = req.body;
    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ success: false, message: 'Order not found' });

    order.addTimeline(status, message || `Status updated to ${status}`, req.user.id);
    if (riderId) {
      order.rider = riderId;
      const rider = await User.findById(riderId);
      if (rider) order.riderName = rider.name;
    }
    await order.save();

    // Notify customer
    if (order.user) {
      const msgs = {
        confirmed:       '✅ Your order is confirmed and being prepared!',
        packing:         '📦 Your groceries are being packed!',
        out_for_delivery:'🚴 Your order is on the way!',
        delivered:       '🏠 Your order has been delivered! Enjoy your groceries!',
      };
      if (msgs[status]) {
        await Notification.create({
          user: order.user,
          title: `Order ${order.orderRef}`,
          message: msgs[status],
          type: 'order',
          orderId: order._id,
        });
      }
    }

    res.json({ success: true, message: 'Status updated', order: { orderRef: order.orderRef, status: order.status } });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
