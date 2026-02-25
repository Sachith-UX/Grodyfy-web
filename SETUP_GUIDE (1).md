# 🛒 GROCYFY LANKA – Complete Setup & Hosting Guide

---

## 📁 Project Structure
```
grocyfy/
├── index.html       ← Main frontend page
├── style.css        ← All styles
├── app.js           ← Frontend JavaScript
├── server.js        ← Node.js/Express backend
├── package.json     ← Dependencies
└── SETUP_GUIDE.md   ← This file
```

---

## 🖥️ OPTION 1: Run Frontend Only (Simplest – No Backend Needed)

The website works completely standalone in the browser with:
- ✅ Full shopping experience
- ✅ Cart with localStorage persistence
- ✅ Search, filters, sort
- ✅ Product modals
- ✅ Checkout flow (frontend simulation)
- ✅ Cash on delivery UI

**Steps:**
1. Place all 3 files (`index.html`, `style.css`, `app.js`) in one folder
2. Double-click `index.html` to open in browser
3. **Done!** The site works fully offline.

---

## 🌐 OPTION 2: Host on Netlify (FREE – Recommended for Frontend)

### Step-by-Step:
1. Go to **https://netlify.com** → Sign up free
2. Drag & drop your `grocyfy/` folder onto the Netlify deploy screen
3. Your site is live instantly at `https://grocyfy-lanka.netlify.app` (or custom URL)

**Custom Domain:**
- In Netlify → Domain Settings → Add custom domain
- Buy `grocyfy.lk` from **domains.lk** (~Rs. 2,000/year)
- Point DNS to Netlify → Done! Your site is at `grocyfy.lk`

---

## ☁️ OPTION 3: Full Stack Deploy (Frontend + Backend API)

### A) Deploy on Render.com (FREE tier available)

1. Create account at **https://render.com**
2. Push your code to GitHub:
   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   git remote add origin https://github.com/yourusername/grocyfy-lanka
   git push
   ```
3. In Render: New → Web Service → Connect GitHub repo
4. Settings:
   - **Build Command:** `npm install`
   - **Start Command:** `node server.js`
   - **Environment Variables:** `JWT_SECRET=your_secret_here`
5. Move frontend files into a `public/` folder so Express can serve them
6. Click Deploy → Live in minutes!

### B) Deploy on Railway.app (FREE $5 credit/month)

1. Go to **https://railway.app** → New Project → Deploy from GitHub
2. Add environment variables: `JWT_SECRET`, `PORT`
3. Railway auto-detects Node.js and deploys!

### C) Deploy on DigitalOcean / AWS / Hostinger VPS

```bash
# On your Ubuntu VPS:
sudo apt update
sudo apt install nodejs npm nginx

# Clone your project
git clone your-repo
cd grocyfy-lanka
npm install

# Run with PM2 (process manager)
npm install -g pm2
pm2 start server.js --name grocyfy
pm2 startup
pm2 save

# Configure Nginx
sudo nano /etc/nginx/sites-available/grocyfy
```

**Nginx config:**
```nginx
server {
    listen 80;
    server_name grocyfy.lk www.grocyfy.lk;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
    }
}
```

```bash
sudo ln -s /etc/nginx/sites-available/grocyfy /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl restart nginx

# Add SSL (HTTPS) – FREE with Let's Encrypt
sudo apt install certbot python3-certbot-nginx
sudo certbot --nginx -d grocyfy.lk -d www.grocyfy.lk
```

---

## 🗄️ OPTION 4: Add Real Database (Production-Ready)

### Using MongoDB Atlas (FREE cloud MongoDB):

1. Sign up at **https://mongodb.com/atlas** → Free cluster
2. Install mongoose: `npm install mongoose`
3. Replace mock arrays in `server.js` with MongoDB models:

```javascript
const mongoose = require('mongoose');
mongoose.connect(process.env.MONGODB_URI);

const UserSchema = new mongoose.Schema({
  name: String,
  phone: { type: String, unique: true },
  password: String,
  createdAt: { type: Date, default: Date.now }
});

const OrderSchema = new mongoose.Schema({
  items: Array,
  total: Number,
  address: Object,
  paymentMethod: String,
  status: { type: String, default: 'confirmed' },
  createdAt: { type: Date, default: Date.now }
});

const User = mongoose.model('User', UserSchema);
const Order = mongoose.model('Order', OrderSchema);
```

---

## 📱 Making It a Progressive Web App (PWA)

Add this to `index.html` `<head>`:
```html
<link rel="manifest" href="manifest.json">
<meta name="theme-color" content="#16a34a">
```

Create `manifest.json`:
```json
{
  "name": "Grocyfy Lanka",
  "short_name": "Grocyfy",
  "start_url": "/",
  "display": "standalone",
  "background_color": "#f8faf8",
  "theme_color": "#16a34a",
  "icons": [
    { "src": "icon-192.png", "sizes": "192x192", "type": "image/png" },
    { "src": "icon-512.png", "sizes": "512x512", "type": "image/png" }
  ]
}
```
Users can now **install it on their phone like a native app!**

---

## 💰 Cost Breakdown

| Service                | Cost             |
|------------------------|------------------|
| Domain (grocyfy.lk)    | ~Rs. 2,000/year  |
| Netlify (frontend)     | FREE             |
| Render.com (backend)   | FREE tier        |
| MongoDB Atlas          | FREE (512MB)     |
| **Total to start**     | **~Rs. 2,000/year** |

For scaling (1000+ orders/day):
| Service                | Cost             |
|------------------------|------------------|
| DigitalOcean Droplet   | ~$12/month       |
| MongoDB Atlas M10      | ~$57/month       |
| Cloudflare CDN         | FREE             |
| SendGrid Email         | FREE (100/day)   |

---

## 🚀 Quick Start Commands

```bash
# 1. Install dependencies
npm install

# 2. Run backend locally
npm run dev   # with auto-reload
# OR
npm start     # production mode

# 3. Visit: http://localhost:3000
```

---

## 📲 WhatsApp Order Notifications (Bonus!)

Add this to your order endpoint to send WhatsApp notifications:
```javascript
// Using Twilio WhatsApp API
const twilio = require('twilio');
const client = twilio(process.env.TWILIO_SID, process.env.TWILIO_TOKEN);

await client.messages.create({
  from: 'whatsapp:+14155238886',
  to: `whatsapp:${order.address.phone}`,
  body: `✅ Order #${order.orderRef} confirmed! Your groceries arrive in 30 min. Total: Rs. ${order.total}`
});
```

---

## 🔧 Tech Stack Summary

| Layer         | Technology              |
|---------------|-------------------------|
| Frontend      | HTML5, CSS3, Vanilla JS |
| Backend       | Node.js + Express.js    |
| Database      | MongoDB (Atlas)         |
| Auth          | JWT + bcrypt            |
| Hosting       | Netlify / Render / VPS  |
| Domain        | domains.lk / Cloudflare |
| SSL           | Let's Encrypt (FREE)    |
| CDN           | Cloudflare (FREE)       |

---

Built with ❤️ for Sri Lanka 🇱🇰
