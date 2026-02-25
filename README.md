# 🛒 GROCYFY LANKA – Backend API Documentation

## Tech Stack
- **Runtime:** Node.js 18+
- **Framework:** Express.js 4.x
- **Database:** MongoDB (via Mongoose)
- **Auth:** JWT (access + refresh tokens)
- **Security:** Helmet, CORS, Rate Limiting, bcrypt
- **Logging:** Winston (file + console)
- **Validation:** express-validator

---

## 📁 Project Structure
```
grocyfy-backend/
├── server.js              ← Entry point
├── package.json
├── .env.example           ← Copy to .env
├── config/
│   └── database.js        ← MongoDB connection
├── models/
│   ├── User.js            ← User schema
│   ├── Product.js         ← Product schema
│   ├── Order.js           ← Order schema
│   └── Misc.js            ← Category, PromoCode, Zone, Notification
├── controllers/
│   ├── authController.js  ← Register, login, profile
│   ├── productController.js ← CRUD, search, reviews
│   ├── orderController.js ← Place, track, update orders
│   └── adminController.js ← Dashboard, analytics
├── routes/
│   ├── auth.js
│   ├── products.js
│   └── index.js           ← Orders, admin, misc routes
├── middleware/
│   ├── auth.js            ← JWT protection
│   └── validate.js        ← Request validation
├── utils/
│   └── logger.js          ← Winston logger
├── scripts/
│   └── seed.js            ← Database seeder
└── logs/                  ← Auto-created
    ├── error.log
    └── combined.log
```

---

## 🚀 Quick Start

### 1. Install MongoDB locally
```bash
# macOS
brew tap mongodb/brew && brew install mongodb-community && brew services start mongodb-community

# Ubuntu/Debian
sudo apt install mongodb && sudo systemctl start mongodb

# Windows – download installer from mongodb.com
```

### 2. Setup project
```bash
cd grocyfy-backend
npm install
cp .env.example .env
# Edit .env with your MongoDB URI and other settings
```

### 3. Seed database
```bash
node scripts/seed.js
```
Output:
```
✅ Inserted 10 categories
✅ Inserted 40 products
✅ Inserted 4 promo codes
✅ Inserted 17 delivery zones
✅ Admin user created
✅ Sample customer created
```

### 4. Start server
```bash
npm run dev     # Development (auto-restart)
npm start       # Production
```

### 5. Test API
```bash
curl http://localhost:3000/api/health
```
Response:
```json
{ "status": "ok", "service": "Grocyfy Lanka API v2.0", "db": "connected" }
```

---

## 📡 API Reference

### Base URL
```
Development:  http://localhost:3000/api
Production:   https://api.grocyfy.lk/api
```

### Authentication
Most endpoints require a Bearer token in the Authorization header:
```
Authorization: Bearer <jwt_token>
```

---

### 🔐 Auth Endpoints

#### Register
```http
POST /api/auth/register
Content-Type: application/json

{
  "name": "Nishanthi Kumari",
  "phone": "+94771234567",
  "password": "Secure@123",
  "email": "nishanthi@example.com"  // optional
}
```
**Response 201:**
```json
{
  "success": true,
  "token": "eyJhbGc...",
  "refreshToken": "eyJhbGc...",
  "user": { "id": "...", "name": "Nishanthi Kumari", "phone": "+94771234567" }
}
```

#### Login
```http
POST /api/auth/login
{
  "phone": "+94771234567",
  "password": "Secure@123"
}
```

#### Get Profile
```http
GET /api/auth/me
Authorization: Bearer <token>
```

#### Update Profile
```http
PATCH /api/auth/update-profile
Authorization: Bearer <token>
{ "name": "Nishanthi Silva", "email": "new@email.com" }
```

#### Change Password
```http
PATCH /api/auth/change-password
Authorization: Bearer <token>
{ "currentPassword": "old", "newPassword": "new" }
```

#### Add Address
```http
POST /api/auth/add-address
Authorization: Bearer <token>
{
  "label": "Home",
  "name": "Nishanthi Kumari",
  "phone": "+94771234567",
  "line1": "No. 45, Galle Road",
  "city": "Colombo 03",
  "district": "Western",
  "isDefault": true
}
```

#### Toggle Wishlist
```http
POST /api/auth/wishlist/:productId
Authorization: Bearer <token>
```

---

### 🛒 Product Endpoints

#### List Products
```http
GET /api/products?category=vegetables&sort=price-low&page=1&limit=20&search=kankun
```
**Query params:**
- `category` – Filter by category (e.g. vegetables, fruits)
- `search` – Full-text search
- `sort` – price-low, price-high, rating, newest, featured, discount
- `page`, `limit` – Pagination
- `minPrice`, `maxPrice` – Price range
- `badge` – deal, fresh, new, bestseller
- `isFresh`, `isOrganic` – Boolean filters
- `inStock` – Show only available items

#### Get Featured
```http
GET /api/products/featured
```

#### Get Deals
```http
GET /api/products/deals
```

#### Get Single Product
```http
GET /api/products/:id
```

#### Get Related Products
```http
GET /api/products/:id/related
```

#### Add Review (Auth required)
```http
POST /api/products/:id/review
Authorization: Bearer <token>
{ "rating": 5, "comment": "Excellent quality!" }
```

---

### 📦 Order Endpoints

#### Place Order
```http
POST /api/orders
Authorization: Bearer <token>   // OR provide guestInfo

{
  "items": [
    { "productId": "...", "qty": 2, "name": "Red Onions" },
    { "productId": "...", "qty": 1, "name": "Ceylon Tea" }
  ],
  "deliveryAddress": {
    "name": "Nishanthi Kumari",
    "phone": "+94771234567",
    "line1": "No. 45, Galle Road",
    "city": "Colombo 03",
    "district": "Western"
  },
  "paymentMethod": "cod",
  "promoCode": "WELCOME100",
  "deliveryNote": "Please call before arriving"
}
```
**Response 201:**
```json
{
  "success": true,
  "message": "Order placed successfully!",
  "order": {
    "orderRef": "GL-LJ9K2A-4821",
    "subtotal": 1240,
    "deliveryFee": 0,
    "promoDiscount": 100,
    "total": 1140,
    "paymentMethod": "cod",
    "estimatedMins": 30
  }
}
```

#### My Orders
```http
GET /api/orders/my?page=1&limit=10&status=delivered
Authorization: Bearer <token>
```

#### Track Order (Public)
```http
GET /api/orders/track/GL-LJ9K2A-4821
```

#### Cancel Order
```http
POST /api/orders/:id/cancel
Authorization: Bearer <token>
{ "reason": "Changed my mind" }
```

#### Rate Order
```http
POST /api/orders/:id/rate
Authorization: Bearer <token>
{ "rating": 5, "comment": "Super fast delivery!" }
```

---

### 🛠️ Utility Endpoints

#### Verify Promo Code
```http
POST /api/verify-promo
{ "code": "WELCOME100", "subtotal": 1500 }
```

#### Check Delivery Fee
```http
POST /api/delivery-fee
{ "city": "Colombo 03", "subtotal": 1500 }
```

#### Get Categories
```http
GET /api/categories
```

#### Notifications (Auth)
```http
GET /api/notifications
PATCH /api/notifications/read-all
```

---

### 👑 Admin Endpoints (Admin role required)

#### Dashboard Analytics
```http
GET /api/admin/dashboard
Authorization: Bearer <admin_token>
```
Returns: total orders, revenue, users, top products, charts data

#### All Orders
```http
GET /api/admin/orders?page=1&status=pending&city=Colombo
```

#### Update Order Status
```http
PATCH /api/admin/orders/:id/status
{ "status": "out_for_delivery", "message": "Rider assigned", "riderId": "..." }
```
Status flow: `pending → confirmed → packing → out_for_delivery → delivered`

#### Manage Users
```http
GET /api/admin/users?search=nishanthi&role=customer
PATCH /api/admin/users/:id/toggle
```

#### Promo Codes
```http
GET  /api/admin/promos
POST /api/admin/promos
{
  "code": "NEWDEAL50",
  "description": "Rs. 50 off",
  "discountType": "fixed",
  "discountValue": 50,
  "minOrderValue": 500,
  "usageLimit": 100,
  "validUntil": "2026-12-31"
}
PATCH /api/admin/promos/:id   // Toggle active
```

#### Delivery Zones
```http
GET  /api/admin/zones
POST /api/admin/zones
PUT  /api/admin/zones/:id
```

---

## 🌐 Deployment Guide

### Option A: MongoDB Atlas + Render.com (FREE)

1. **MongoDB Atlas:**
   - Go to mongodb.com/atlas → Create free cluster
   - Create database user → Get connection string
   - Update `.env`: `MONGODB_URI=mongodb+srv://user:pass@cluster.mongodb.net/grocyfy_lanka`

2. **Render.com:**
   ```bash
   git init && git add . && git commit -m "init"
   git remote add origin https://github.com/yourname/grocyfy-backend
   git push
   ```
   - New Web Service → Connect repo
   - Build: `npm install` | Start: `node server.js`
   - Add env vars from `.env`
   - Click Deploy!

3. **Update frontend API URL:**
   ```javascript
   // In app.js, add:
   const API_BASE = 'https://grocyfy-backend.onrender.com/api';
   ```

### Option B: VPS (DigitalOcean / Hostinger)
```bash
# Install Node.js 20
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo bash -
sudo apt install nodejs

# Install MongoDB
sudo apt install mongodb-org
sudo systemctl start mongod

# Deploy
git clone your-repo && cd grocyfy-backend
npm install
cp .env.example .env  # fill in values
node scripts/seed.js  # seed database
pm2 start server.js --name grocyfy
pm2 startup && pm2 save
```

---

## 🔑 Default Credentials (After Seeding)

| Role     | Phone          | Password  |
|----------|----------------|-----------|
| Admin    | +94711234567   | Admin@123 |
| Customer | +94771234567   | Test@123  |

**Promo Codes:**
| Code        | Discount        | Min Order |
|-------------|-----------------|-----------|
| WELCOME100  | Rs. 100 off     | Rs. 500   |
| FRESH20     | 20% off         | Rs. 800   |
| GROCYFY10   | 10% off         | Rs. 1000  |

---

Built with ❤️ for Sri Lanka 🇱🇰
