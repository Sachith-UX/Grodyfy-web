/* =============================================
   GROCYFY LANKA – app.js
   ============================================= */

// ---- DATA ----
const categories = [
  { id: 'all',           name: 'All Items',       emoji: '🏪', count: 52 },
  { id: 'vegetables',    name: 'Vegetables',      emoji: '🥬', count: 10 },
  { id: 'fruits',        name: 'Fruits',          emoji: '🍎', count: 8  },
  { id: 'rice-grains',   name: 'Rice & Grains',   emoji: '🌾', count: 7  },
  { id: 'dairy',         name: 'Dairy & Eggs',    emoji: '🥚', count: 6  },
  { id: 'spices',        name: 'Spices',          emoji: '🌶️', count: 8  },
  { id: 'beverages',     name: 'Beverages',       emoji: '🍵', count: 5  },
  { id: 'meat-seafood',  name: 'Meat & Seafood',  emoji: '🐟', count: 6  },
  { id: 'bakery',        name: 'Bakery',          emoji: '🍞', count: 4  },
  { id: 'cleaning',      name: 'Cleaning',        emoji: '🧹', count: 5  },
];

const products = [
  // VEGETABLES
  { id:1,  category:'vegetables',   name:'Fresh Kankun',         unit:'500g bunch',  price:55,  oldPrice:80,  rating:4.8, reviews:234, badge:'deal',  fresh:true,  img:'https://images.unsplash.com/photo-1576045057995-568f588f82fb?w=400&q=80',    desc:'Freshly harvested water spinach (kankun) from local farms. Perfect for mallung and stir-fries.' },
  { id:2,  category:'vegetables',   name:'Red Onions',           unit:'1 kg',        price:160, oldPrice:200, rating:4.7, reviews:512, badge:'deal',  fresh:true,  img:'https://images.unsplash.com/photo-1518977822534-7049a61ee0c2?w=400&q=80',    desc:'Premium quality red onions, essential for every Sri Lankan kitchen. Crispy and pungent.' },
  { id:3,  category:'vegetables',   name:'Green Chilli',         unit:'250g pack',   price:85,  oldPrice:null, rating:4.9, reviews:178, badge:'fresh', fresh:true,  img:'https://images.unsplash.com/photo-1627735557937-4f7fac2a7a63?w=400&q=80',    desc:'Locally grown fresh green chillies. Essential spice for all Sri Lankan curries and sambols.' },
  { id:4,  category:'vegetables',   name:'Drumstick (Murunga)', unit:'500g',         price:90,  oldPrice:120, rating:4.6, reviews:89,  badge:'fresh', fresh:true,  img:'https://images.unsplash.com/photo-1590779033100-9f60a05a013d?w=400&q=80',    desc:'Fresh murunga (drumstick) pods, rich in nutrients and perfect for dhal curry.' },
  { id:5,  category:'vegetables',   name:'Carrot',               unit:'500g',        price:110, oldPrice:null, rating:4.7, reviews:320, badge:null,    fresh:true,  img:'https://images.unsplash.com/photo-1445282768818-728615cc910a?w=400&q=80',    desc:'Farm-fresh carrots, sweet and crunchy. Great for curries, salads, and juices.' },
  { id:6,  category:'vegetables',   name:'Pumpkin',              unit:'1 piece ~1kg',price:120, oldPrice:150, rating:4.5, reviews:145, badge:'deal',  fresh:true,  img:'https://images.unsplash.com/photo-1570586437263-ab629fccc818?w=400&q=80',    desc:'Large sweet pumpkin, perfect for making classic Sri Lankan pumpkin curry.' },
  { id:7,  category:'vegetables',   name:'Ash Plantain (Alu)',  unit:'1 kg',         price:95,  oldPrice:null, rating:4.8, reviews:267, badge:'fresh', fresh:true,  img:'https://images.unsplash.com/photo-1528825871115-3581a5387919?w=400&q=80',    desc:'Fresh alu (raw banana), essential ingredient for many Sri Lankan curries.' },
  { id:8,  category:'vegetables',   name:'Tomatoes',             unit:'500g',        price:75,  oldPrice:100, rating:4.6, reviews:410, badge:'deal',  fresh:true,  img:'https://images.unsplash.com/photo-1594282486552-05b4d80fbb9f?w=400&q=80',    desc:'Ripe red tomatoes, locally grown. Perfect for curries, salads, and chutneys.' },
  { id:9,  category:'vegetables',   name:'Capsicum',             unit:'3 pcs',       price:95,  oldPrice:null, rating:4.4, reviews:123, badge:null,    fresh:true,  img:'https://images.unsplash.com/photo-1563565375-f3fdfdbefa83?w=400&q=80',    desc:'Colourful mixed capsicum – great for stir fries, fried rice, and sandwiches.' },
  { id:10, category:'vegetables',   name:'Bitter Gourd',         unit:'500g',        price:80,  oldPrice:null, rating:4.3, reviews:88,  badge:null,    fresh:true,  img:'https://images.unsplash.com/photo-1596280363505-3f8e91c582f4?w=400&q=80',    desc:'Fresh pavakkai (bitter gourd), great for health-conscious cooking and diabetic diets.' },

  // FRUITS
  { id:11, category:'fruits',       name:'Kolikuttu Bananas',    unit:'1 bunch ~800g',price:120, oldPrice:null,rating:4.9, reviews:678, badge:'fresh', fresh:true,  img:'https://images.unsplash.com/photo-1571771894821-ce9b6c11b08e?w=400&q=80',    desc:'Sweet, creamy kolikuttu (finger bananas) from Kandyan hill country. Sri Lanka\'s best.' },
  { id:12, category:'fruits',       name:'Woodapple',            unit:'2 pcs',       price:100, oldPrice:null, rating:4.6, reviews:145, badge:'fresh', fresh:true,  img:'https://images.unsplash.com/photo-1608286022920-8fd53d5c6e5b?w=400&q=80',    desc:'Ripe woodapple (del), perfect for woodapple juice – a Sri Lankan favourite.' },
  { id:13, category:'fruits',       name:'King Coconut',         unit:'1 piece',     price:80,  oldPrice:null, rating:5.0, reviews:1240, badge:null,   fresh:true,  img:'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&q=80',    desc:'Fresh thambili (king coconut) – Sri Lanka\'s natural energy drink. Served cold.' },
  { id:14, category:'fruits',       name:'Rambutan',             unit:'500g',        price:150, oldPrice:180, rating:4.8, reviews:290, badge:'deal',  fresh:true,  img:'https://images.unsplash.com/photo-1597711046684-87ace70ea9a4?w=400&q=80',    desc:'Fresh rambutan from Matale. Juicy, sweet, and bursting with tropical flavour.' },
  { id:15, category:'fruits',       name:'Papaya',               unit:'1 piece ~1kg',price:110, oldPrice:null, rating:4.6, reviews:198, badge:'fresh', fresh:true,  img:'https://images.unsplash.com/photo-1517282009859-f000ec3b26fe?w=400&q=80',    desc:'Ripe papaya, rich in vitamins. Great for breakfast or as a dessert.' },

  // RICE & GRAINS
  { id:16, category:'rice-grains',  name:'Samba Rice',           unit:'5 kg bag',    price:890, oldPrice:1050, rating:4.8, reviews:1560, badge:'deal', fresh:false, img:'https://images.unsplash.com/photo-1536304993881-ff86e0c9ef53?w=400&q=80',    desc:'Premium quality samba rice, the most popular rice variety in Sri Lanka. Perfectly milled.' },
  { id:17, category:'rice-grains',  name:'Red Raw Rice',         unit:'5 kg bag',    price:950, oldPrice:null, rating:4.7, reviews:890, badge:null,    fresh:false, img:'https://images.unsplash.com/photo-1619031935426-d4b3c71c6b2a?w=400&q=80',    desc:'Traditional Sri Lankan red rice, packed with fibre and nutrients. Authentically milled.' },
  { id:18, category:'rice-grains',  name:'Red Dhal (Lentils)',   unit:'1 kg',        price:220, oldPrice:260, rating:4.9, reviews:723, badge:'deal',  fresh:false, img:'https://images.unsplash.com/photo-1585032226651-759b368d7246?w=400&q=80',    desc:'High quality red lentils for making the iconic Sri Lankan parippu dhal curry.' },
  { id:19, category:'rice-grains',  name:'Kurakkan Flour',       unit:'1 kg',        price:180, oldPrice:null, rating:4.5, reviews:234, badge:null,    fresh:false, img:'https://images.unsplash.com/photo-1574323347407-f5e1ad6d020b?w=400&q=80',    desc:'Stone-ground finger millet (kurakkan) flour, nutritious and gluten-friendly.' },
  { id:20, category:'rice-grains',  name:'Coconut Flour',        unit:'500g',        price:195, oldPrice:null, rating:4.4, reviews:156, badge:null,    fresh:false, img:'https://images.unsplash.com/photo-1606760227091-3dd870d97f1d?w=400&q=80',    desc:'Freshly milled coconut flour – great for hoppers, pittu, and kottu roti.' },

  // DAIRY & EGGS
  { id:21, category:'dairy',        name:'Farm Eggs',            unit:'10 pack',     price:340, oldPrice:380, rating:4.8, reviews:2130, badge:'deal', fresh:true,  img:'https://images.unsplash.com/photo-1582722872445-44dc5f7e3c8f?w=400&q=80',    desc:'Farm-fresh large eggs, rich yellow yolk, perfect for every occasion.' },
  { id:22, category:'dairy',        name:'Fresh Milk',           unit:'1 Litre',     price:110, oldPrice:null, rating:4.7, reviews:456, badge:null,    fresh:true,  img:'https://images.unsplash.com/photo-1550583724-b2692b85b150?w=400&q=80',    desc:'Pure fresh cow\'s milk from local farms, delivered daily and chilled.' },
  { id:23, category:'dairy',        name:'Yogurt (Curd)',        unit:'500g pot',    price:195, oldPrice:220, rating:4.9, reviews:890, badge:'deal',  fresh:true,  img:'https://images.unsplash.com/photo-1488477181946-6428a0291777?w=400&q=80',    desc:'Authentic Sri Lankan buffalo curd – thick, creamy, and delicious with treacle.' },
  { id:24, category:'dairy',        name:'Butter',               unit:'200g block',  price:275, oldPrice:null, rating:4.6, reviews:312, badge:null,    fresh:false, img:'https://images.unsplash.com/photo-1589985270826-4b7bb135bc9d?w=400&q=80',    desc:'Rich, creamy butter made from fresh milk. Perfect for cooking and baking.' },

  // SPICES
  { id:25, category:'spices',       name:'Ceylon Cinnamon',      unit:'100g pack',   price:145, oldPrice:170, rating:5.0, reviews:567, badge:'fresh', fresh:false, img:'https://images.unsplash.com/photo-1532336414038-cf19250c5757?w=400&q=80',    desc:'100% pure Ceylon cinnamon (true cinnamon), internationally renowned. Aromatic & mild.' },
  { id:26, category:'spices',       name:'Curry Powder',         unit:'200g',        price:125, oldPrice:null, rating:4.8, reviews:1023, badge:null,   fresh:false, img:'https://images.unsplash.com/photo-1596040033229-a9821ebd058d?w=400&q=80',    desc:'Traditional Sri Lankan curry powder blend – roasted spices for authentic flavour.' },
  { id:27, category:'spices',       name:'Black Pepper',         unit:'100g',        price:195, oldPrice:220, rating:4.9, reviews:345, badge:'deal',  fresh:false, img:'https://images.unsplash.com/photo-1577234286642-fc512a5f8f11?w=400&q=80',    desc:'Premium Ceylon black pepper, famous worldwide for its intense flavour and aroma.' },
  { id:28, category:'spices',       name:'Turmeric Powder',      unit:'100g',        price:85,  oldPrice:null, rating:4.7, reviews:290, badge:null,    fresh:false, img:'https://images.unsplash.com/photo-1615485500704-8e990f9900f7?w=400&q=80',    desc:'Pure turmeric powder, essential for colour and health benefits in Sri Lankan cooking.' },

  // BEVERAGES
  { id:29, category:'beverages',    name:'Ceylon Tea',           unit:'200g pack',   price:280, oldPrice:320, rating:5.0, reviews:2890, badge:'deal', fresh:false, img:'https://images.unsplash.com/photo-1556679343-c7306c1976bc?w=400&q=80',    desc:'World-famous Ceylon tea from the Uva highlands – rich, bold and aromatic.' },
  { id:30, category:'beverages',    name:'Coconut Oil',          unit:'500ml',       price:350, oldPrice:395, rating:4.8, reviews:678, badge:'deal',  fresh:false, img:'https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?w=400&q=80',    desc:'Cold-pressed virgin coconut oil from Sri Lankan coconuts. Pure, unrefined.' },
  { id:31, category:'beverages',    name:'Mango Juice',          unit:'1 Litre',     price:165, oldPrice:null, rating:4.5, reviews:234, badge:null,    fresh:false, img:'https://images.unsplash.com/photo-1600271886742-f049cd451bba?w=400&q=80',    desc:'Refreshing mango juice made from Sri Lankan mangoes. No added preservatives.' },

  // MEAT & SEAFOOD
  { id:32, category:'meat-seafood', name:'Seer Fish (Thora)',    unit:'500g',        price:680, oldPrice:750, rating:4.9, reviews:456, badge:'deal',  fresh:true,  img:'https://images.unsplash.com/photo-1565680018434-b513d5e5fd47?w=400&q=80',    desc:'Fresh Sri Lankan seer fish (thora), perfect for fish curry or grilled dishes.' },
  { id:33, category:'meat-seafood', name:'Jumbo Prawns',         unit:'500g',        price:850, oldPrice:950, rating:4.8, reviews:312, badge:'deal',  fresh:true,  img:'https://images.unsplash.com/photo-1565557623262-b51c2513a641?w=400&q=80',    desc:'Fresh jumbo prawns, cleaned and deveined. Perfect for devilled prawns or curry.' },
  { id:34, category:'meat-seafood', name:'Chicken Breast',       unit:'500g',        price:480, oldPrice:null, rating:4.7, reviews:890, badge:null,    fresh:true,  img:'https://images.unsplash.com/photo-1604503468506-a8da13d82791?w=400&q=80',    desc:'Fresh boneless chicken breast, hygienically packed. Great for all preparations.' },

  // BAKERY
  { id:35, category:'bakery',       name:'Pol Roti',             unit:'5 pieces',    price:150, oldPrice:null, rating:4.8, reviews:567, badge:'fresh', fresh:true,  img:'https://images.unsplash.com/photo-1586444248902-2f64eddc13df?w=400&q=80',    desc:'Freshly baked coconut roti (pol roti), a Sri Lankan breakfast classic.' },
  { id:36, category:'bakery',       name:'Bread Loaf',           unit:'450g',        price:95,  oldPrice:null, rating:4.5, reviews:1234, badge:null,   fresh:true,  img:'https://images.unsplash.com/photo-1509440159596-0249088772ff?w=400&q=80',    desc:'Freshly baked white bread loaf. Soft, fluffy and perfect for toast or sandwiches.' },

  // CLEANING
  { id:37, category:'cleaning',     name:'Dettol Soap',          unit:'3 pack',      price:210, oldPrice:240, rating:4.7, reviews:890, badge:'deal',  fresh:false, img:'https://images.unsplash.com/photo-1584305574647-0cc949a2bb9f?w=400&q=80',    desc:'Antibacterial Dettol soap, kills 99.9% of germs. Pack of 3 bars.' },
  { id:38, category:'cleaning',     name:'Washing Powder',       unit:'1 kg',        price:320, oldPrice:null, rating:4.6, reviews:456, badge:null,    fresh:false, img:'https://images.unsplash.com/photo-1563453392212-326f5e854473?w=400&q=80',    desc:'Premium washing powder for bright, clean clothes with a fresh fragrance.' },
];

// ---- STATE ----
let cart = JSON.parse(localStorage.getItem('grocyfy-cart') || '[]');
let currentCategory = 'all';
let displayCount = 12;
let currentSort = 'default';

// ---- INIT ----
document.addEventListener('DOMContentLoaded', () => {
  // Loader
  setTimeout(() => document.getElementById('loader').classList.add('hidden'), 2000);

  // Header scroll effect
  window.addEventListener('scroll', () => {
    document.getElementById('header').classList.toggle('scrolled', window.scrollY > 10);
  });

  renderCategories();
  renderFilterTabs();
  renderProducts();
  updateCart();
  startCountdown();
  initSearch();
});

// ---- CATEGORIES ----
function renderCategories() {
  const grid = document.getElementById('categoriesGrid');
  grid.innerHTML = categories.map(c => `
    <div class="category-card ${currentCategory === c.id ? 'active' : ''}" onclick="filterCategory('${c.id}')">
      <span class="cat-emoji">${c.emoji}</span>
      <div class="cat-name">${c.name}</div>
      <div class="cat-count">${c.count} items</div>
    </div>
  `).join('');
}

// ---- FILTER TABS ----
function renderFilterTabs() {
  const tabs = document.getElementById('filterTabs');
  const tabCats = categories.slice(0, 8);
  tabs.innerHTML = tabCats.map(c => `
    <button class="filter-tab ${currentCategory === c.id ? 'active' : ''}" onclick="filterCategory('${c.id}')">${c.emoji} ${c.name}</button>
  `).join('');
}

// ---- FILTER ----
function filterCategory(cat) {
  currentCategory = cat;
  displayCount = 12;
  renderCategories();
  renderFilterTabs();
  renderProducts();
  document.getElementById('shop').scrollIntoView({ behavior: 'smooth', block: 'start' });
}

// ---- SORT ----
function sortProducts() {
  currentSort = document.getElementById('sortSelect').value;
  renderProducts();
}

// ---- RENDER PRODUCTS ----
function renderProducts() {
  let filtered = currentCategory === 'all' ? [...products] : products.filter(p => p.category === currentCategory);

  if (currentSort === 'price-low') filtered.sort((a, b) => a.price - b.price);
  else if (currentSort === 'price-high') filtered.sort((a, b) => b.price - a.price);
  else if (currentSort === 'rating') filtered.sort((a, b) => b.rating - a.rating);

  const visible = filtered.slice(0, displayCount);
  const grid = document.getElementById('productsGrid');
  const loadBtn = document.getElementById('loadMoreBtn');

  grid.innerHTML = visible.map(p => productCard(p)).join('');
  loadBtn.style.display = filtered.length > displayCount ? 'block' : 'none';
}

function productCard(p) {
  const inCart = cart.find(i => i.id === p.id);
  const qty = inCart ? inCart.qty : 0;

  return `
    <div class="product-card" onclick="openProductModal(${p.id})">
      <div class="product-img-wrap">
        <img src="${p.img}" alt="${p.name}" class="product-img" loading="lazy" onerror="this.src='https://images.unsplash.com/photo-1542838132-92c53300491e?w=400&q=80'">
        ${p.badge ? `<div class="product-badge ${p.badge}">${p.badge === 'deal' ? '🔥 Deal' : '🌿 Fresh'}</div>` : ''}
        <button class="wishlist-btn" onclick="event.stopPropagation();wishlist(${p.id})">🤍</button>
      </div>
      <div class="product-info">
        <div class="product-category">${p.category.replace('-', ' ')}</div>
        <div class="product-name">${p.name}</div>
        <div class="product-unit">${p.unit}</div>
        <div class="product-footer">
          <div class="product-price">
            <span class="price-main">Rs. ${p.price}</span>
            ${p.oldPrice ? `<span class="price-old">Rs. ${p.oldPrice}</span>` : ''}
          </div>
          ${qty > 0
            ? `<div class="in-cart-controls" onclick="event.stopPropagation()">
                <button class="qty-btn" onclick="changeQty(${p.id}, -1)">−</button>
                <span class="qty-num">${qty}</span>
                <button class="qty-btn" onclick="changeQty(${p.id}, 1)">+</button>
              </div>`
            : `<button class="add-btn" onclick="event.stopPropagation();addToCart(${p.id})">+</button>`
          }
        </div>
      </div>
    </div>
  `;
}

// ---- LOAD MORE ----
function loadMore() {
  displayCount += 8;
  renderProducts();
}

// ---- CART LOGIC ----
function addToCart(id) {
  const product = products.find(p => p.id === id);
  const existing = cart.find(i => i.id === id);
  if (existing) {
    existing.qty++;
  } else {
    cart.push({ id, qty: 1 });
  }
  saveCart();
  updateCart();
  renderProducts();
  showToast(`🛒 ${product.name} added to cart!`);
}

function changeQty(id, delta) {
  const item = cart.find(i => i.id === id);
  if (!item) return;
  item.qty += delta;
  if (item.qty <= 0) cart = cart.filter(i => i.id !== id);
  saveCart();
  updateCart();
  renderProducts();
  renderCartItems();
}

function removeFromCart(id) {
  cart = cart.filter(i => i.id !== id);
  saveCart();
  updateCart();
  renderCartItems();
  renderProducts();
}

function saveCart() {
  localStorage.setItem('grocyfy-cart', JSON.stringify(cart));
}

function updateCart() {
  const total = cart.reduce((sum, i) => sum + (products.find(p => p.id === i.id)?.price || 0) * i.qty, 0);
  const count = cart.reduce((sum, i) => sum + i.qty, 0);

  document.getElementById('cartTotal').textContent = `Rs. ${total.toLocaleString()}`;
  const badge = document.getElementById('cartBadge');
  badge.textContent = count;
  badge.classList.toggle('show', count > 0);

  document.getElementById('summarySubtotal').textContent = `Rs. ${total.toLocaleString()}`;
  document.getElementById('summaryTotal').textContent = `Rs. ${total.toLocaleString()}`;

  const footer = document.getElementById('cartFooter');
  const empty = document.getElementById('cartEmpty');
  footer.style.display = cart.length > 0 ? 'block' : 'none';
  empty.style.display = cart.length === 0 ? 'block' : 'none';
}

function renderCartItems() {
  const container = document.getElementById('cartItems');
  container.innerHTML = cart.map(item => {
    const p = products.find(pr => pr.id === item.id);
    if (!p) return '';
    return `
      <div class="cart-item">
        <img src="${p.img}" alt="${p.name}" class="cart-item-img" onerror="this.src='https://images.unsplash.com/photo-1542838132-92c53300491e?w=300&q=80'">
        <div class="cart-item-info">
          <div class="cart-item-name">${p.name}</div>
          <div class="cart-item-price">Rs. ${(p.price * item.qty).toLocaleString()}</div>
          <div class="cart-item-controls">
            <button class="qty-btn" onclick="changeQty(${p.id}, -1)">−</button>
            <span class="qty-num">${item.qty}</span>
            <button class="qty-btn" onclick="changeQty(${p.id}, 1)">+</button>
          </div>
        </div>
        <button class="remove-btn" onclick="removeFromCart(${p.id})">🗑️</button>
      </div>
    `;
  }).join('');
}

// ---- CART SIDEBAR ----
function toggleCart() {
  const sidebar = document.getElementById('cartSidebar');
  const overlay = document.getElementById('cartOverlay');
  const isOpen = sidebar.classList.contains('open');
  if (!isOpen) renderCartItems();
  sidebar.classList.toggle('open', !isOpen);
  overlay.classList.toggle('active', !isOpen);
}
function closeCart() {
  document.getElementById('cartSidebar').classList.remove('open');
  document.getElementById('cartOverlay').classList.remove('active');
}

// ---- SEARCH ----
function initSearch() {
  const input = document.getElementById('searchInput');
  const results = document.getElementById('searchResults');

  input.addEventListener('input', () => {
    const q = input.value.trim().toLowerCase();
    if (q.length < 2) { results.classList.remove('active'); return; }

    const matches = products.filter(p =>
      p.name.toLowerCase().includes(q) || p.category.includes(q)
    ).slice(0, 6);

    if (matches.length === 0) { results.classList.remove('active'); return; }

    results.innerHTML = matches.map(p => `
      <div class="search-result-item" onclick="selectSearchResult(${p.id})">
        <img src="${p.img}" alt="${p.name}" style="width:36px;height:36px;border-radius:8px;object-fit:cover;">
        <div>
          <div style="font-weight:600;font-size:13px">${p.name}</div>
          <div style="color:#6b7280;font-size:11px">${p.unit} · Rs. ${p.price}</div>
        </div>
        <span style="margin-left:auto;color:#16a34a;font-weight:700;font-size:13px">Rs. ${p.price}</span>
      </div>
    `).join('');
    results.classList.add('active');
  });

  document.addEventListener('click', e => {
    if (!e.target.closest('.search-bar')) results.classList.remove('active');
  });
}

function selectSearchResult(id) {
  const p = products.find(pr => pr.id === id);
  document.getElementById('searchInput').value = p.name;
  document.getElementById('searchResults').classList.remove('active');
  openProductModal(id);
}

// ---- PRODUCT MODAL ----
function openProductModal(id) {
  const p = products.find(pr => pr.id === id);
  if (!p) return;
  const inCart = cart.find(i => i.id === id);
  const qty = inCart ? inCart.qty : 0;

  document.getElementById('productModalContent').innerHTML = `
    <div class="product-modal-grid">
      <div>
        <img src="${p.img}" alt="${p.name}" class="product-modal-img" onerror="this.src='https://images.unsplash.com/photo-1542838132-92c53300491e?w=400&q=80'">
      </div>
      <div class="product-modal-info">
        <div class="product-category" style="margin-bottom:8px">${p.category.replace('-', ' ')}</div>
        <h2>${p.name}</h2>
        <div class="pm-price">Rs. ${p.price} ${p.oldPrice ? `<span style="font-size:16px;color:#6b7280;text-decoration:line-through;font-weight:400">Rs. ${p.oldPrice}</span>` : ''}</div>
        <div class="pm-meta">
          <span class="pm-tag">📦 ${p.unit}</span>
          <span class="pm-tag">⭐ ${p.rating} (${p.reviews})</span>
          ${p.fresh ? '<span class="pm-tag" style="background:#f0fdf4;color:#15803d">🌿 Fresh</span>' : ''}
        </div>
        <p>${p.desc}</p>
        <div style="display:flex;align-items:center;gap:16px;margin-top:8px">
          ${qty > 0
            ? `<div style="display:flex;align-items:center;gap:10px">
                <button class="qty-btn" onclick="changeQty(${id}, -1);refreshProductModal(${id})" style="width:38px;height:38px;font-size:20px">−</button>
                <span style="font-size:20px;font-weight:800;min-width:28px;text-align:center">${qty}</span>
                <button class="qty-btn" onclick="changeQty(${id}, 1);refreshProductModal(${id})" style="width:38px;height:38px;font-size:20px">+</button>
              </div>`
            : `<button class="btn-primary" style="margin-top:0;flex:1" onclick="addToCart(${id});refreshProductModal(${id})">Add to Cart +</button>`
          }
        </div>
        <div style="margin-top:20px;padding:14px;background:#f0fdf4;border-radius:12px;font-size:13px;color:#15803d">
          <strong>⚡ Fast Delivery</strong> – Ready in 30 minutes<br>
          <strong>💵 Cash on Delivery</strong> available
        </div>
      </div>
    </div>
  `;
  openModal('productModal');
}

function refreshProductModal(id) {
  openProductModal(id);
}

// ---- CHECKOUT ----
function placeOrder() {
  const name = document.getElementById('co-name').value.trim();
  const phone = document.getElementById('co-phone').value.trim();
  const addr = document.getElementById('co-addr1').value.trim();

  if (!name || !phone || !addr) {
    showToast('⚠️ Please fill in all required fields');
    return;
  }

  const orderId = Math.floor(100000 + Math.random() * 900000);
  document.getElementById('orderId').textContent = orderId;

  closeModal('checkoutModal');
  openModal('successModal');

  // Clear cart
  setTimeout(() => {
    cart = [];
    saveCart();
    updateCart();
    renderProducts();
  }, 500);
}

// ---- MODALS ----
function openModal(id) {
  document.getElementById(id).classList.add('open');
  document.body.style.overflow = 'hidden';
  if (id === 'checkoutModal') {
    const total = cart.reduce((s, i) => s + (products.find(p => p.id === i.id)?.price || 0) * i.qty, 0);
    document.getElementById('co-subtotal').textContent = `Rs. ${total.toLocaleString()}`;
    document.getElementById('co-total').textContent = `Rs. ${total.toLocaleString()}`;
  }
}
function closeModal(id) {
  document.getElementById(id).classList.remove('open');
  document.body.style.overflow = '';
}

// Close modal on overlay click
document.addEventListener('click', e => {
  if (e.target.classList.contains('modal-overlay')) {
    e.target.classList.remove('open');
    document.body.style.overflow = '';
  }
});

// ---- MODAL TABS ----
function switchTab(tab) {
  document.getElementById('loginForm').style.display = tab === 'login' ? 'block' : 'none';
  document.getElementById('registerForm').style.display = tab === 'register' ? 'block' : 'none';
  document.querySelectorAll('.modal-tab').forEach((t, i) => {
    t.classList.toggle('active', (tab === 'login' && i === 0) || (tab === 'register' && i === 1));
  });
}

// ---- AUTH ----
function loginUser() {
  showToast('✅ Welcome back! Logged in successfully');
  closeModal('loginModal');
  document.querySelector('.btn-login').textContent = '👤 My Account';
}
function registerUser() {
  showToast('🎉 Account created! Welcome to Grocyfy Lanka!');
  closeModal('loginModal');
  document.querySelector('.btn-login').textContent = '👤 My Account';
}

// ---- PAYMENT ----
function selectPayment(label) {
  document.querySelectorAll('.pay-option').forEach(el => el.classList.remove('active'));
  label.classList.add('active');
  // Add/remove check mark
  document.querySelectorAll('.pay-opt-check').forEach(el => el.remove());
  const check = document.createElement('span');
  check.className = 'pay-opt-check';
  check.textContent = '✓';
  label.querySelector('.pay-opt-content').appendChild(check);
}

// ---- WISHLIST ----
function wishlist(id) {
  const p = products.find(pr => pr.id === id);
  showToast(`❤️ ${p.name} saved to wishlist!`);
}

// ---- COUNTDOWN ----
function startCountdown() {
  let total = 5 * 3600 + 23 * 60 + 47;
  setInterval(() => {
    if (total <= 0) { total = 8 * 3600; return; }
    total--;
    const h = Math.floor(total / 3600);
    const m = Math.floor((total % 3600) / 60);
    const s = total % 60;
    document.getElementById('cd-h').textContent = String(h).padStart(2, '0');
    document.getElementById('cd-m').textContent = String(m).padStart(2, '0');
    document.getElementById('cd-s').textContent = String(s).padStart(2, '0');
  }, 1000);
}

// ---- SCROLL ----
function scrollToShop() {
  document.getElementById('shop').scrollIntoView({ behavior: 'smooth' });
}

// ---- TOAST ----
let toastTimer;
function showToast(msg) {
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove('show'), 2500);
}

// ---- LOCATION ----
document.querySelector('.location-pill')?.addEventListener('click', () => {
  const cities = ['Colombo 01', 'Colombo 03', 'Colombo 07', 'Kandy', 'Galle', 'Negombo'];
  const city = prompt('Enter your city:', 'Colombo 03');
  if (city) {
    document.getElementById('location-text').textContent = city;
    showToast(`📍 Location updated to ${city}`);
  }
});
