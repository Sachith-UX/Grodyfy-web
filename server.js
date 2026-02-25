// =============================================
//  GROCYFY LANKA – Backend Server (Node.js/Express)
// =============================================

const express = require('express');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;
const JWT_SECRET = process.env.JWT_SECRET || 'grocyfy-lanka-secret-2025';

// ---- MIDDLEWARE ----
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public'))); // serve frontend

// ---- MOCK DATABASE (replace with MongoDB/MySQL in production) ----
let users = [];
let orders = [];
let orderCounter = 100001;

// ---- PRODUCTS DATA ----
const products = [
  { id:1, category:'vegetables', name:'Fresh Kankun', unit:'500g', price:55, oldPrice:80, rating:4.8, img:'https://images.unsplash.com/photo-1576045057995-568f588f82fb?w=400&q=80' },
  { id:2, category:'vegetables', name:'Red Onions', unit:'1kg', price:160, oldPrice:200, rating:4.7, img:'https://images.unsplash.com/photo-1518977822534-7049a61ee0c2?w=400&q=80' },
  { id:3, category:'vegetables', name:'Green Chilli', unit:'250g', price:85, oldPrice:null, rating:4.9, img:'https://images.unsplash.com/photo-1627735557937-4f7fac2a7a63?w=400&q=80' },
  { id:16, category:'rice-grains', name:'Samba Rice', unit:'5kg', price:890, oldPrice:1050, rating:4.8, img:'https://images.unsplash.com/photo-1536304993881-ff86e0c9ef53?w=400&q=80' },
  { id:18, category:'rice-grains', name:'Red Dhal', unit:'1kg', price:220, oldPrice:260, rating:4.9, img:'https://images.unsplash.com/photo-1585032226651-759b368d7246?w=400&q=80' },
  { id:21, category:'dairy', name:'Farm Eggs', unit:'10 pack', price:340, oldPrice:380, rating:4.8, img:'https://images.unsplash.com/photo-1582722872445-44dc5f7e3c8f?w=400&q=80' },
  { id:25, category:'spices', name:'Ceylon Cinnamon', unit:'100g', price:145, oldPrice:170, rating:5.0, img:'https://images.unsplash.com/photo-1532336414038-cf19250c5757?w=400&q=80' },
  { id:29, category:'beverages', name:'Ceylon Tea', unit:'200g', price:280, oldPrice:320, rating:5.0, img:'https://images.unsplash.com/photo-1556679343-c7306c1976bc?w=400&q=80' },
];

// ---- AUTH MIDDLEWARE ----
function authMiddleware(req, res, next) {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) return res.status(401).json({ error: 'No token provided' });
  try {
    req.user = jwt.verify(token, JWT_SECRET);
    next();
  } catch {
    res.status(401).json({ error: 'Invalid token' });
  }
}

// ---- ROUTES ----

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', service: 'Grocyfy Lanka API', time: new Date() });
});

// Get all products
app.get('/api/products', (req, res) => {
  const { category, search, sort } = req.query;
  let result = [...products];

  if (category && category !== 'all') {
    result = result.filter(p => p.category === category);
  }
  if (search) {
    result = result.filter(p => p.name.toLowerCase().includes(search.toLowerCase()));
  }
  if (sort === 'price-low') result.sort((a, b) => a.price - b.price);
  else if (sort === 'price-high') result.sort((a, b) => b.price - a.price);
  else if (sort === 'rating') result.sort((a, b) => b.rating - a.rating);

  res.json({ success: true, products: result, total: result.length });
});

// Get single product
app.get('/api/products/:id', (req, res) => {
  const product = products.find(p => p.id === parseInt(req.params.id));
  if (!product) return res.status(404).json({ error: 'Product not found' });
  res.json({ success: true, product });
});

// Register
app.post('/api/auth/register', async (req, res) => {
  const { name, phone, password } = req.body;

  if (!name || !phone || !password) {
    return res.status(400).json({ error: 'All fields required' });
  }
  if (users.find(u => u.phone === phone)) {
    return res.status(409).json({ error: 'Phone number already registered' });
  }

  const hash = await bcrypt.hash(password, 10);
  const user = { id: users.length + 1, name, phone, password: hash, createdAt: new Date() };
  users.push(user);

  const token = jwt.sign({ id: user.id, phone }, JWT_SECRET, { expiresIn: '7d' });
  res.json({ success: true, token, user: { id: user.id, name, phone } });
});

// Login
app.post('/api/auth/login', async (req, res) => {
  const { phone, password } = req.body;
  const user = users.find(u => u.phone === phone);

  if (!user || !(await bcrypt.compare(password, user.password))) {
    return res.status(401).json({ error: 'Invalid phone or password' });
  }

  const token = jwt.sign({ id: user.id, phone }, JWT_SECRET, { expiresIn: '7d' });
  res.json({ success: true, token, user: { id: user.id, name: user.name, phone } });
});

// Place order
app.post('/api/orders', (req, res) => {
  const { items, address, city, phone, name, paymentMethod } = req.body;

  if (!items || items.length === 0) {
    return res.status(400).json({ error: 'Cart is empty' });
  }

  // Validate items and calculate total
  let subtotal = 0;
  const validatedItems = items.map(item => {
    const product = products.find(p => p.id === item.id);
    if (!product) throw new Error(`Product ${item.id} not found`);
    subtotal += product.price * item.qty;
    return { ...product, qty: item.qty, itemTotal: product.price * item.qty };
  });

  const order = {
    id: orderCounter++,
    orderRef: `GL${orderCounter}`,
    items: validatedItems,
    subtotal,
    deliveryFee: 0,
    total: subtotal,
    address: { name, phone, line1: address, city },
    paymentMethod: paymentMethod || 'cod',
    status: 'confirmed',
    estimatedDelivery: '30 minutes',
    createdAt: new Date(),
  };

  orders.push(order);

  res.json({
    success: true,
    message: 'Order placed successfully!',
    order: {
      id: order.id,
      orderRef: order.orderRef,
      total: order.total,
      estimatedDelivery: order.estimatedDelivery,
      status: order.status,
    }
  });
});

// Get order by ID
app.get('/api/orders/:id', (req, res) => {
  const order = orders.find(o => o.id === parseInt(req.params.id));
  if (!order) return res.status(404).json({ error: 'Order not found' });
  res.json({ success: true, order });
});

// ---- ADMIN MIDDLEWARE ----
function adminMiddleware(req, res, next) {
  const adminKey = req.headers['admin-key'];
  if (adminKey !== 'grocyfy-admin-2025') return res.status(403).json({ error: 'Admin access denied' });
  next();
}

// ---- ADMIN ROUTES ----

// Get all orders (admin)
app.get('/api/admin/orders', adminMiddleware, (req, res) => {
  res.json({ success: true, orders, total: orders.length });
});

// Update order status (admin)
app.put('/api/admin/orders/:id', adminMiddleware, (req, res) => {
  const order = orders.find(o => o.id === parseInt(req.params.id));
  if (!order) return res.status(404).json({ error: 'Order not found' });
  order.status = req.body.status || order.status;
  res.json({ success: true, order });
});

// Get all products (admin)
app.get('/api/admin/products', adminMiddleware, (req, res) => {
  res.json({ success: true, products, total: products.length });
});

// Add new product (admin)
app.post('/api/admin/products', adminMiddleware, (req, res) => {
  const newProduct = {
    id: products.length + 1,
    ...req.body,
    rating: req.body.rating || 4.5,
    reviews: req.body.reviews || 0
  };
  products.push(newProduct);
  res.json({ success: true, product: newProduct });
});

// Update product (admin)
app.put('/api/admin/products/:id', adminMiddleware, (req, res) => {
  const product = products.find(p => p.id === parseInt(req.params.id));
  if (!product) return res.status(404).json({ error: 'Product not found' });
  Object.assign(product, req.body);
  res.json({ success: true, product });
});

// Delete product (admin)
app.delete('/api/admin/products/:id', adminMiddleware, (req, res) => {
  const index = products.findIndex(p => p.id === parseInt(req.params.id));
  if (index === -1) return res.status(404).json({ error: 'Product not found' });
  products.splice(index, 1);
  res.json({ success: true, message: 'Product deleted' });
});

// Get all users (admin)
app.get('/api/admin/users', adminMiddleware, (req, res) => {
  res.json({ success: true, users, total: users.length });
});

// Serve admin page
app.get('/admin', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'admin.html'));
});

// Serve frontend (catch-all)
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// ---- START ----
app.listen(PORT, () => {
  console.log(`
  ====================================
   🛒 GROCYFY LANKA API
   Running on http://localhost:${PORT}
  ====================================
  `);
});

module.exports = app;
