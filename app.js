const STORAGE_KEY = 'goodswell-commerce-v1';

const seedState = {
  products: [
    { id: 'p-101', name: 'Everyday Ceramic Mug', category: 'Home & Living', price: 1290, stock: 32, sku: 'HM-001', icon: '☕', color: '#ede3d3', description: 'A calm start to the day, made from durable stoneware.' },
    { id: 'p-102', name: 'Studio Desk Lamp', category: 'Home & Living', price: 3490, stock: 18, sku: 'HM-014', icon: '💡', color: '#e5eadc', description: 'Soft, focused light with a sculptural, space-saving profile.' },
    { id: 'p-103', name: 'Canvas Market Tote', category: 'Accessories', price: 1650, stock: 7, sku: 'AC-027', icon: '👜', color: '#f0e2df', description: 'An everyday carryall in sturdy natural cotton canvas.' },
    { id: 'p-104', name: 'Linen Table Runner', category: 'Textiles', price: 2390, stock: 24, sku: 'TX-008', icon: '🧵', color: '#e6e9ef', description: 'Relaxed European linen that makes the everyday table feel special.' },
    { id: 'p-105', name: 'Sunday Pour-over Set', category: 'Kitchen', price: 2890, stock: 3, sku: 'KT-011', icon: '🫖', color: '#eee9d8', description: 'A simple pour-over set for slow mornings and good coffee.' },
    { id: 'p-106', name: 'Botanical Candle', category: 'Home & Living', price: 1350, stock: 41, sku: 'HM-031', icon: '🕯️', color: '#e1ece5', description: 'A hand-poured soy candle with cedar, moss and bergamot.' },
    { id: 'p-107', name: 'Pocket Sketchbook', category: 'Stationery', price: 790, stock: 0, sku: 'ST-006', icon: '📓', color: '#e9e1ee', description: 'A cloth-bound sketchbook with thick, uncoated paper.' },
    { id: 'p-108', name: 'Woven Plant Basket', category: 'Home & Living', price: 2190, stock: 14, sku: 'HM-046', icon: '🪴', color: '#f0e7d7', description: 'Handwoven natural fiber planter cover for leafy corners.' }
  ],
  orders: [
    { id: 'GW-24081', customer: 'Maya Santos', email: 'maya.santos@example.com', date: '2026-11-04T08:35:00', items: [{ productId: 'p-101', name: 'Everyday Ceramic Mug', qty: 2, price: 1290 }, { productId: 'p-106', name: 'Botanical Candle', qty: 1, price: 1350 }], subtotal: 3930, shipping: 250, total: 4180, status: 'Processing', paymentMethod: 'Card', paymentStatus: 'Paid', address: '18 Oak Street, Quezon City' },
    { id: 'GW-24080', customer: 'Noah Lim', email: 'noah.lim@example.com', date: '2026-11-03T15:12:00', items: [{ productId: 'p-102', name: 'Studio Desk Lamp', qty: 1, price: 3490 }], subtotal: 3490, shipping: 250, total: 3740, status: 'Shipped', paymentMethod: 'E-wallet', paymentStatus: 'Paid', address: '42 Rizal Avenue, Makati' },
    { id: 'GW-24079', customer: 'Ava Reyes', email: 'ava.reyes@example.com', date: '2026-11-03T10:22:00', items: [{ productId: 'p-104', name: 'Linen Table Runner', qty: 1, price: 2390 }, { productId: 'p-103', name: 'Canvas Market Tote', qty: 1, price: 1650 }], subtotal: 4040, shipping: 250, total: 4290, status: 'Delivered', paymentMethod: 'Card', paymentStatus: 'Paid', address: '7 Palm Drive, Pasig' },
    { id: 'GW-24078', customer: 'Ethan Cruz', email: 'ethan.cruz@example.com', date: '2026-11-02T17:44:00', items: [{ productId: 'p-105', name: 'Sunday Pour-over Set', qty: 1, price: 2890 }], subtotal: 2890, shipping: 250, total: 3140, status: 'Pending', paymentMethod: 'Cash on delivery', paymentStatus: 'Pending', address: '23 Pine Lane, Taguig' }
  ],
  payments: [],
  cart: []
};

let state = loadState();
let currentPage = 'overview';
let productFilter = 'All products';
let productStockFilter = 'all';
let orderFilter = 'All orders';
let paymentFilter = 'All payments';
let productQuery = '';
let storeQuery = '';
let storeCategory = 'All categories';
let toastTimer;
let storageWarningShown = false;

function loadState() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (saved && Array.isArray(saved.products) && Array.isArray(saved.orders)) {
      return { ...seedState, ...saved, payments: Array.isArray(saved.payments) ? saved.payments : [], cart: Array.isArray(saved.cart) ? saved.cart : [] };
    }
  } catch (error) { console.warn('Could not read saved store data.', error); }
  const initial = structuredClone(seedState);
  initial.payments = initial.orders.map(order => ({ id: `PAY-${order.id.slice(-5)}`, orderId: order.id, customer: order.customer, date: order.date, method: order.paymentMethod, amount: order.total, status: order.paymentStatus }));
  return initial;
}

function saveState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    return true;
  } catch (error) {
    console.warn('Browser storage is unavailable; changes remain in memory for this tab.', error);
    return false;
  }
}
function money(value) { return new Intl.NumberFormat('en-PH', { style: 'currency', currency: 'PHP', maximumFractionDigits: 0 }).format(Number(value) || 0); }
function esc(value) { return String(value ?? '').replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char])); }
function dateLabel(value, options = { month: 'short', day: 'numeric', year: 'numeric' }) { return new Intl.DateTimeFormat('en', options).format(new Date(value)); }
function statusClass(value) { return String(value).toLowerCase().replaceAll(' ', '-'); }
function getProduct(id) { return state.products.find(product => product.id === id); }
function cartCount() { return state.cart.reduce((sum, row) => sum + row.qty, 0); }
function cartSubtotal() { return state.cart.reduce((sum, row) => sum + (getProduct(row.productId)?.price || 0) * row.qty, 0); }
function shippingFee(subtotal) { return subtotal >= 5000 ? 0 : subtotal ? 250 : 0; }

function render() {
  const app = document.querySelector('#app');
  const isStore = currentPage === 'store' || currentPage === 'cart';
  app.innerHTML = `<div class="shell ${isStore ? 'store-shell' : ''}">
    ${isStore ? '' : renderSidebar()}
    <main class="main">
      ${renderTopbar(isStore)}
      <section class="page">${renderPage()}</section>
    </main>
  </div>`;
}

function renderSidebar() {
  const nav = [
    { id: 'overview', icon: '◫', label: 'Overview' },
    { id: 'products', icon: '▧', label: 'Products' },
    { id: 'orders', icon: '▤', label: 'Orders', count: state.orders.filter(order => order.status === 'Pending' || order.status === 'Processing').length },
    { id: 'payments', icon: '◉', label: 'Payments' }
  ];
  return `<aside class="sidebar">
    <div class="brand"><div class="brand-mark">g</div><div><div class="brand-name">goodswell</div><span class="brand-caption">commerce workspace</span></div></div>
    <div class="nav-label">Workspace</div><nav class="nav-list">${nav.map(item => `<button class="nav-item ${currentPage === item.id ? 'active' : ''}" data-page="${item.id}"><span class="nav-icon">${item.icon}</span><span>${item.label}</span>${item.count ? `<span class="nav-count">${item.count}</span>` : ''}</button>`).join('')}</nav>
    <div class="sidebar-spacer"></div>
    <div class="help-card"><div class="help-icon">✦</div><strong>Make your next move</strong><p>Your store is looking good. Add products or review recent orders.</p><button data-page="products">Manage your catalog →</button></div>
    <div class="profile"><div class="avatar">JD</div><div class="profile-copy"><strong>Jamie Diaz</strong><small>Store administrator</small></div><span class="profile-more">•••</span></div>
  </aside>`;
}

function renderTopbar(isStore) {
  const title = ({ overview: 'Overview', products: 'Products', orders: 'Orders', payments: 'Payments', store: 'Storefront', cart: 'Your cart' })[currentPage] || 'Overview';
  return `<header class="topbar">
    <div class="breadcrumb"><button class="icon-button mobile-menu" data-action="mobile-nav" aria-label="Open navigation">☰</button> ${isStore ? `<span>Goodswell store</span> / <strong>${title}</strong>` : `<span>Admin</span> / <strong>${title}</strong>`}</div>
    <div class="top-actions">
      ${isStore ? `<button class="secondary-button" data-page="overview">← Admin workspace</button>` : `<button class="secondary-button" data-page="store">↗ &nbsp; View storefront</button>`}
      <button class="icon-button" data-action="notifications" aria-label="Notifications">♧<i class="notification-dot"></i></button>
      <button class="icon-button" data-action="cart" aria-label="Shopping cart">🛒${cartCount() ? `<span class="notification-dot"></span>` : ''}</button>
    </div>
  </header>`;
}

function renderPage() {
  switch (currentPage) {
    case 'products': return renderProducts();
    case 'orders': return renderOrders();
    case 'payments': return renderPayments();
    case 'store': return renderStore();
    case 'cart': return renderCartPage();
    default: return renderOverview();
  }
}

function renderOverview() {
  const revenue = state.orders.filter(order => order.paymentStatus === 'Paid').reduce((sum, order) => sum + order.total, 0);
  const awaiting = state.orders.filter(order => ['Pending', 'Processing'].includes(order.status)).length;
  const inventory = state.products.reduce((sum, product) => sum + product.stock, 0);
  const lowStock = state.products.filter(product => product.stock > 0 && product.stock <= 8).length;
  const recent = [...state.orders].sort((a, b) => new Date(b.date) - new Date(a.date)).slice(0, 4);
  return `<div class="page-heading"><div><div class="eyebrow">${dateLabel(new Date(), { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}</div><h1>Good morning, Jamie <span>☀️</span></h1><p class="page-subtitle">Here's what's happening with your store today.</p></div><div class="heading-actions"><div class="date-chip">◷ &nbsp; Last 30 days &nbsp;⌄</div><button class="primary-button" data-action="add-product">＋ &nbsp; Add product</button></div></div>
    <div class="metric-grid">
      ${metric('Total revenue', money(revenue), '↗ From paid orders', '↗')}
      ${metric('Orders', state.orders.length.toLocaleString(), `${awaiting} need attention`, '▤')}
      ${metric('Products', state.products.length.toLocaleString(), `${inventory} units in stock`, '▧')}
      ${metric('Low stock items', String(lowStock).padStart(2, '0'), 'Products to restock', '⚑')}
    </div>
    <div class="dashboard-grid">
      <div class="panel"><div class="panel-heading"><div><h2>Sales overview</h2><p>Your revenue performance over the last 7 days</p></div><button class="text-link">This week⌄</button></div>${renderChart()}</div>
      <div class="panel"><div class="panel-heading"><div><h2>Recent orders</h2><p>Latest activity from your store</p></div><button class="text-link" data-page="orders">View all →</button></div><div class="activity-list">${recent.length ? recent.map(order => `<div class="activity-row"><div class="activity-avatar">${order.customer.split(' ').map(part => part[0]).slice(0, 2).join('')}</div><div class="activity-copy"><strong>${esc(order.customer)}</strong><small>${esc(order.id)} · ${dateLabel(order.date, { month: 'short', day: 'numeric' })}</small></div><div class="activity-amount">${money(order.total)}</div></div>`).join('') : `<div class="empty-state">No orders yet</div>`}</div></div>
    </div>
    <div class="panel" style="margin-top:17px"><div class="panel-heading"><div><h2>Products to keep an eye on</h2><p>Items with low inventory or no stock</p></div><button class="text-link" data-page="products">Manage products →</button></div>${renderProductTable(state.products.filter(product => product.stock <= 8).slice(0, 4), false)}</div>`;
}

function metric(label, value, foot, icon) { return `<div class="metric-card"><div class="metric-top"><span>${label}</span><span class="metric-icon">${icon}</span></div><div class="metric-value">${value}</div><div class="metric-foot"><span class="trend">${foot}</span></div></div>`; }

function renderChart() {
  const values = state.orders.filter(order => order.paymentStatus === 'Paid').slice(0, 7).map(order => order.total);
  const base = [54, 63, 48, 72, 61, 86, 69];
  const nums = Array.from({ length: 7 }, (_, i) => values[i] ? Math.min(91, 30 + values[i] * .65) : base[i]);
  const points = nums.map((value, index) => `${index * 100},${110 - value}`).join(' ');
  return `<div class="chart-wrap"><div class="y-labels"><span>₱10k</span><span>₱7.5k</span><span>₱5k</span><span>₱2.5k</span><span>₱0</span></div><div class="chart-area"><svg viewBox="0 0 600 110" preserveAspectRatio="none" aria-label="Illustrative weekly revenue chart"><defs><linearGradient id="chartFill" x1="0" x2="0" y1="0" y2="1"><stop offset="0%" stop-color="#86a78a" stop-opacity=".25"/><stop offset="100%" stop-color="#86a78a" stop-opacity="0"/></linearGradient></defs><polygon class="chart-area-fill" points="0,110 ${points} 600,110"/><polyline class="chart-line" points="${points}"/></svg><div class="chart-labels"><span>Mon</span><span>Tue</span><span>Wed</span><span>Thu</span><span>Fri</span><span>Sat</span><span>Sun</span></div></div></div>`;
}

function stockStatus(product) { return product.stock === 0 ? 'Out of stock' : product.stock <= 8 ? 'Low stock' : 'Active'; }
function renderProductTable(products, actions = true) {
  if (!products.length) return `<div class="empty-state"><div class="empty-icon">▧</div><strong>No products found</strong>Try another search or add a product to your catalog.</div>`;
  return `<div class="table-wrap"><table><thead><tr><th>Product</th><th>SKU</th><th>Price</th><th>Inventory</th><th>Status</th>${actions ? '<th></th>' : ''}</tr></thead><tbody>${products.map(product => `<tr><td><div class="product-cell"><span class="product-thumb" style="background:${esc(product.color)}">${esc(product.icon)}</span><span><strong>${esc(product.name)}</strong><small>${esc(product.category)}</small></span></div></td><td>${esc(product.sku)}</td><td>${money(product.price)}</td><td>${product.stock} in stock</td><td><span class="status ${statusClass(stockStatus(product))}">${stockStatus(product)}</span></td>${actions ? `<td><button class="table-action" data-action="edit-product" data-id="${esc(product.id)}">Edit</button></td>` : ''}</tr>`).join('')}</tbody></table></div>`;
}

function renderProducts() {
  const categories = ['All products', ...new Set(state.products.map(product => product.category))];
  const list = state.products.filter(product => (productFilter === 'All products' || product.category === productFilter) && (productStockFilter === 'all' || (productStockFilter === 'low' ? product.stock > 0 && product.stock <= 8 : product.stock === 0)) && `${product.name} ${product.sku}`.toLowerCase().includes(productQuery.toLowerCase()));
  return `<div class="page-heading"><div><div class="eyebrow">Catalog management</div><h1>Products</h1><p class="page-subtitle">Keep your catalog organized and up to date.</p></div><div class="heading-actions"><button class="secondary-button" data-action="export-products">↓ &nbsp; Export</button><button class="primary-button" data-action="add-product">＋ &nbsp; Add product</button></div></div>
    <div class="section-tabs"><button class="tab-button ${productStockFilter === 'all' ? 'active' : ''}" data-action="filter-all">All products <span class="nav-count">${state.products.length}</span></button><button class="tab-button ${productStockFilter === 'low' ? 'active' : ''}" data-action="filter-low">Low stock <span class="nav-count">${state.products.filter(product => product.stock > 0 && product.stock <= 8).length}</span></button><button class="tab-button ${productStockFilter === 'oos' ? 'active' : ''}" data-action="filter-oos">Out of stock <span class="nav-count">${state.products.filter(product => product.stock === 0).length}</span></button></div>
    <div class="panel"><div class="toolbar"><div class="search-wrap"><span>⌕</span><input class="search-input" id="product-search" value="${esc(productQuery)}" placeholder="Search products or SKU..." /></div><select class="select-input" id="category-filter">${categories.map(category => `<option ${category === productFilter ? 'selected' : ''}>${esc(category)}</option>`).join('')}</select><div class="toolbar-spacer"></div><button class="secondary-button" data-action="sort-products">↕ &nbsp; Sort</button></div>${renderProductTable(list)}</div>`;
}

function renderOrders() {
  const statuses = ['All orders', 'Pending', 'Processing', 'Shipped', 'Delivered', 'Cancelled'];
  const orders = [...state.orders].filter(order => orderFilter === 'All orders' || order.status === orderFilter).sort((a, b) => new Date(b.date) - new Date(a.date));
  return `<div class="page-heading"><div><div class="eyebrow">Fulfillment</div><h1>Orders</h1><p class="page-subtitle">Track, fulfill, and update customer orders.</p></div><div class="heading-actions"><div class="date-chip">◷ &nbsp; All time &nbsp;⌄</div><button class="secondary-button" data-action="export-orders">↓ &nbsp; Export orders</button></div></div>
    <div class="section-tabs">${statuses.slice(0, 4).map(status => `<button class="tab-button ${status === orderFilter ? 'active' : ''}" data-order-filter="${esc(status)}">${esc(status)}${status === 'All orders' ? ` <span class="nav-count">${state.orders.length}</span>` : ''}</button>`).join('')}<button class="tab-button" data-action="more-order-filters">More⌄</button></div>
    <div class="panel"><div class="toolbar"><div class="search-wrap"><span>⌕</span><input class="search-input" id="order-search" placeholder="Search order or customer..." /></div><div class="toolbar-spacer"></div><button class="secondary-button" data-action="order-date">▦ &nbsp; Date range</button></div>${renderOrderTable(orders)}</div>`;
}

function renderOrderTable(orders) {
  if (!orders.length) return `<div class="empty-state"><div class="empty-icon">▤</div><strong>No orders found</strong>Orders from checkout will appear here.</div>`;
  return `<div class="table-wrap"><table id="orders-table"><thead><tr><th>Order</th><th>Customer</th><th>Date</th><th>Items</th><th>Total</th><th>Payment</th><th>Status</th><th></th></tr></thead><tbody>${orders.map(order => `<tr data-search="${esc(`${order.id} ${order.customer}`.toLowerCase())}"><td><button class="table-action" data-action="view-order" data-id="${esc(order.id)}">#${esc(order.id)}</button></td><td>${esc(order.customer)}</td><td>${dateLabel(order.date)}</td><td>${order.items.reduce((sum, item) => sum + item.qty, 0)} items</td><td>${money(order.total)}</td><td><span class="status ${statusClass(order.paymentStatus)}">${esc(order.paymentStatus)}</span></td><td><select class="select-input" style="height:28px;min-width:105px;padding:0 7px" data-action="update-order" data-id="${esc(order.id)}">${['Pending', 'Processing', 'Shipped', 'Delivered', 'Cancelled'].map(status => `<option ${status === order.status ? 'selected' : ''}>${status}</option>`).join('')}</select></td><td><button class="table-action" data-action="view-order" data-id="${esc(order.id)}">View</button></td></tr>`).join('')}</tbody></table></div>`;
}

function renderPayments() {
  const payments = state.payments.filter(payment => paymentFilter === 'All payments' || payment.status === paymentFilter).sort((a, b) => new Date(b.date) - new Date(a.date));
  const total = state.payments.filter(payment => payment.status === 'Paid').reduce((sum, payment) => sum + payment.amount, 0);
  return `<div class="page-heading"><div><div class="eyebrow">Money in, clearly tracked</div><h1>Payments</h1><p class="page-subtitle">Review payment activity from all your orders.</p></div><div class="heading-actions"><button class="secondary-button" data-action="export-payments">↓ &nbsp; Export report</button></div></div>
    <div class="metric-grid">${metric('Collected payments', money(total), `${state.payments.filter(payment => payment.status === 'Paid').length} successful`, '↗')}${metric('Awaiting payment', String(state.payments.filter(payment => payment.status === 'Pending').length).padStart(2, '0'), 'Cash on delivery', '◷')}${metric('Payment methods', String(new Set(state.payments.map(payment => payment.method)).size).padStart(2, '0'), 'Available at checkout', '▣')}${metric('Transactions', String(state.payments.length).padStart(2, '0'), 'All recorded payments', '◉')}</div>
    <div class="panel"><div class="toolbar"><div class="search-wrap"><span>⌕</span><input class="search-input" id="payment-search" placeholder="Search payment or customer..." /></div><select class="select-input" id="payment-filter"><option>All payments</option><option>Paid</option><option>Pending</option><option>Refunded</option></select><div class="toolbar-spacer"></div><button class="secondary-button" data-action="payment-date">▦ &nbsp; Date range</button></div>${renderPaymentTable(payments)}</div>`;
}

function renderPaymentTable(payments) {
  if (!payments.length) return `<div class="empty-state"><div class="empty-icon">◉</div><strong>No payments found</strong>Payment records are created when an order is placed.</div>`;
  return `<div class="table-wrap"><table id="payments-table"><thead><tr><th>Payment</th><th>Order</th><th>Customer</th><th>Date</th><th>Method</th><th>Amount</th><th>Status</th></tr></thead><tbody>${payments.map(payment => `<tr data-search="${esc(`${payment.id} ${payment.orderId} ${payment.customer}`.toLowerCase())}"><td><strong>${esc(payment.id)}</strong></td><td><button class="table-action" data-action="view-order" data-id="${esc(payment.orderId)}">#${esc(payment.orderId)}</button></td><td>${esc(payment.customer)}</td><td>${dateLabel(payment.date)}</td><td>${esc(payment.method)}</td><td>${money(payment.amount)}</td><td><span class="status ${statusClass(payment.status)}">${esc(payment.status)}</span></td></tr>`).join('')}</tbody></table></div>`;
}

function categories() { return ['All categories', ...new Set(state.products.map(product => product.category))]; }
function renderStore() {
  const available = state.products.filter(product => product.stock > 0 && (storeCategory === 'All categories' || product.category === storeCategory) && `${product.name} ${product.category}`.toLowerCase().includes(storeQuery.toLowerCase()));
  return `<div class="store-banner"><div class="store-banner-copy"><div class="eyebrow">Thoughtful things for everyday</div><h1>Make room for good things.</h1><p>Meet the considered essentials, small comforts, and everyday favorites from Goodswell.</p></div><div class="banner-art">🌿</div></div>
    <div class="store-toolbar"><div><h2>Shop our collection</h2><p>${available.length} carefully chosen pieces</p></div><select class="select-input" id="store-category">${categories().map(category => `<option ${category === storeCategory ? 'selected' : ''}>${esc(category)}</option>`).join('')}</select></div>
    <div class="toolbar"><div class="search-wrap"><span>⌕</span><input class="search-input" id="store-search" value="${esc(storeQuery)}" placeholder="Find something lovely..." /></div><div class="toolbar-spacer"></div><button class="secondary-button" data-action="cart">🛒 &nbsp; Cart${cartCount() ? ` (${cartCount()})` : ''}</button></div>
    ${available.length ? `<div class="store-grid">${available.map(product => `<article class="store-card"><div class="store-image" style="background:${esc(product.color)}"><span>${esc(product.icon)}</span></div><div class="store-card-body"><div class="store-category">${esc(product.category)}</div><h3>${esc(product.name)}</h3><div class="muted-note">${esc(product.description)}</div><div class="store-card-foot"><span class="store-price">${money(product.price)}</span><button class="add-cart" data-action="add-cart" data-id="${esc(product.id)}" aria-label="Add ${esc(product.name)} to cart">+</button></div></div></article>`).join('')}</div>` : `<div class="panel empty-state"><div class="empty-icon">⌕</div><strong>No pieces found</strong>Try a different search or category.</div>`}`;
}

function renderCartPage() {
  return `<div class="page-heading"><div><div class="eyebrow">A few good things</div><h1>Your cart</h1><p class="page-subtitle">Review your items, then head to checkout.</p></div><div class="heading-actions"><button class="secondary-button" data-page="store">← &nbsp; Continue shopping</button></div></div><div class="panel">${renderCartContents()}</div>`;
}

function renderCartContents() {
  if (!state.cart.length) return `<div class="empty-state"><div class="empty-icon">🛒</div><strong>Your cart is taking a little break.</strong>Find something lovely in our collection.<br><button class="primary-button" style="margin-top:15px" data-page="store">Browse the store</button></div>`;
  const subtotal = cartSubtotal(), shipping = shippingFee(subtotal);
  return `<div class="cart-items">${state.cart.map(row => { const product = getProduct(row.productId); if (!product) return ''; return `<div class="cart-row"><span class="product-thumb" style="background:${esc(product.color)}">${esc(product.icon)}</span><div class="cart-info"><strong>${esc(product.name)}</strong><small>${money(product.price)} each</small></div><div class="qty-control"><button data-action="cart-dec" data-id="${esc(product.id)}">−</button><span>${row.qty}</span><button data-action="cart-inc" data-id="${esc(product.id)}">+</button></div><strong style="font-size:11px;min-width:55px;text-align:right">${money(product.price * row.qty)}</strong></div>`; }).join('')}</div><div class="cart-summary"><div class="summary-line"><span>Subtotal</span><span>${money(subtotal)}</span></div><div class="summary-line"><span>Shipping</span><span>${shipping ? money(shipping) : 'Free'}</span></div><div class="summary-line total"><span>Total</span><span>${money(subtotal + shipping)}</span></div><button class="primary-button" data-action="checkout">Continue to checkout &nbsp; →</button><p class="muted-note" style="text-align:center;margin:10px 0 0">Free shipping on orders from ₱5,000</p></div>`;
}

function openModal(content, className = '') {
  closeModal();
  const wrapper = document.createElement('div');
  wrapper.id = 'modal-root';
  wrapper.className = 'modal-backdrop';
  wrapper.innerHTML = `<div class="modal ${className}" role="dialog" aria-modal="true">${content}</div>`;
  wrapper.addEventListener('click', event => { if (event.target === wrapper) closeModal(); });
  document.body.appendChild(wrapper);
}
function closeModal() { document.querySelector('#modal-root')?.remove(); }
function toast(message) {
  const region = document.querySelector('#toast-region');
  region.innerHTML = `<div class="toast">${esc(message)}</div>`;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { region.innerHTML = ''; }, 2600);
}

function openProductForm(product = null) {
  const editing = Boolean(product);
  openModal(`<div class="modal-title"><div><div class="eyebrow">Catalog management</div><h2>${editing ? 'Edit product' : 'Add a product'}</h2><p>${editing ? 'Update the product details in your catalog.' : 'Add something new to your Goodswell collection.'}</p></div><button class="close-button" data-action="close-modal">×</button></div>
    <form id="product-form"><input type="hidden" name="id" value="${esc(product?.id || '')}"/><div class="form-grid">
      <div class="form-field full"><label for="product-name">Product name</label><input id="product-name" name="name" required maxlength="70" value="${esc(product?.name || '')}" placeholder="e.g. Handmade ceramic bowl"/></div>
      <div class="form-field"><label for="product-category">Category</label><input id="product-category" name="category" required maxlength="35" value="${esc(product?.category || '')}" placeholder="Home & Living"/></div>
      <div class="form-field"><label for="product-sku">SKU</label><input id="product-sku" name="sku" required maxlength="24" value="${esc(product?.sku || '')}" placeholder="HM-001"/></div>
      <div class="form-field"><label for="product-price">Price (₱)</label><input id="product-price" name="price" type="number" required min="1" step="1" value="${esc(product?.price ?? '')}" placeholder="1200"/></div>
      <div class="form-field"><label for="product-stock">Inventory</label><input id="product-stock" name="stock" type="number" required min="0" step="1" value="${esc(product?.stock ?? 0)}" placeholder="25"/></div>
      <div class="form-field"><label for="product-icon">Product icon</label><select id="product-icon" name="icon">${['📦','☕','💡','👜','🧵','🫖','🕯️','📓','🪴','🍵','🌷','🧺'].map(icon => `<option ${icon === (product?.icon || '📦') ? 'selected' : ''}>${icon}</option>`).join('')}</select></div>
      <div class="form-field"><label for="product-color">Image background</label><select id="product-color" name="color">${['#ede3d3','#e5eadc','#f0e2df','#e6e9ef','#eee9d8','#e1ece5','#e9e1ee','#f0e7d7','#eadfd1'].map(color => `<option value="${color}" ${color === (product?.color || '#ede3d3') ? 'selected' : ''}>${color}</option>`).join('')}</select></div>
      <div class="form-field full"><label for="product-description">Description</label><textarea id="product-description" name="description" maxlength="180" placeholder="A few words about this product">${esc(product?.description || '')}</textarea></div>
    </div><div class="form-actions">${editing ? `<button type="button" class="danger-button" data-action="delete-product" data-id="${esc(product.id)}">Delete product</button>` : ''}<span style="flex:1"></span><button type="button" class="secondary-button" data-action="close-modal">Cancel</button><button type="submit" class="primary-button">${editing ? 'Save changes' : 'Add product'}</button></div></form>`);
}

function openCheckout() {
  if (!state.cart.length) { toast('Your cart is empty.'); return; }
  const subtotal = cartSubtotal(), shipping = shippingFee(subtotal);
  const rows = state.cart.map(row => { const product = getProduct(row.productId); return product ? `<div class="checkout-item"><span>${esc(product.name)} × ${row.qty}</span><span>${money(product.price * row.qty)}</span></div>` : ''; }).join('');
  openModal(`<div class="modal-title"><div><div class="eyebrow">Secure checkout</div><h2>Delivery details</h2><p>Just a few details and your order is on its way.</p></div><button class="close-button" data-action="close-modal">×</button></div>
    <div class="checkout-items">${rows}<div class="checkout-item"><span>Shipping</span><span>${shipping ? money(shipping) : 'Free'}</span></div><div class="checkout-total"><span>Total</span><span>${money(subtotal + shipping)}</span></div></div>
    <form id="checkout-form"><div class="form-grid"><div class="form-field"><label for="checkout-name">Full name</label><input id="checkout-name" name="customer" required autocomplete="name" placeholder="Your name"/></div><div class="form-field"><label for="checkout-email">Email</label><input id="checkout-email" name="email" type="email" required autocomplete="email" placeholder="you@example.com"/></div><div class="form-field full"><label for="checkout-address">Delivery address</label><textarea id="checkout-address" name="address" required autocomplete="street-address" placeholder="House number, street, city"></textarea></div><div class="form-field full"><label for="checkout-payment">Payment method</label><select id="checkout-payment" name="paymentMethod"><option>Card (demo)</option><option>E-wallet (demo)</option><option>Cash on delivery</option></select></div></div><div class="payment-note">Demo checkout: no payment details are collected and no external payment is processed. Card and e-wallet choices create a sample paid record.</div><div class="form-actions"><button type="button" class="secondary-button" data-action="close-modal">Back to cart</button><button type="submit" class="primary-button">Place order · ${money(subtotal + shipping)}</button></div></form>`);
}

function placeOrder(form) {
  const data = new FormData(form), subtotal = cartSubtotal(), shipping = shippingFee(subtotal);
  for (const row of state.cart) {
    const product = getProduct(row.productId);
    if (!product || product.stock < row.qty) { closeModal(); toast(`${product?.name || 'An item'} no longer has enough stock.`); return; }
  }
  const orderId = `GW-${String(Date.now()).slice(-6)}`;
  const rawMethod = data.get('paymentMethod');
  const method = String(rawMethod).replace(' (demo)', '');
  const paymentStatus = method === 'Cash on delivery' ? 'Pending' : 'Paid';
  const order = { id: orderId, customer: String(data.get('customer')).trim(), email: String(data.get('email')).trim(), date: new Date().toISOString(), items: state.cart.map(row => { const product = getProduct(row.productId); return { productId: product.id, name: product.name, qty: row.qty, price: product.price }; }), subtotal, shipping, total: subtotal + shipping, status: 'Processing', paymentMethod: method, paymentStatus, address: String(data.get('address')).trim() };
  for (const row of state.cart) getProduct(row.productId).stock -= row.qty;
  state.orders.push(order);
  state.payments.push({ id: `PAY-${orderId.slice(-5)}`, orderId, customer: order.customer, date: order.date, method, amount: order.total, status: paymentStatus });
  state.cart = [];
  saveState();
  openModal(`<div class="checkout-success"><div class="success-mark">✓</div><div class="eyebrow">Order confirmed</div><h2>Thank you, ${esc(order.customer.split(' ')[0])}.</h2><p>Your order <strong>#${esc(order.id)}</strong> is in. We’ve recorded your ${esc(method.toLowerCase())} payment as ${esc(paymentStatus.toLowerCase())}.</p><button class="primary-button" data-action="finish-checkout" data-id="${esc(order.id)}">View your order</button></div>`);
}

function addToCart(id) {
  const product = getProduct(id);
  if (!product || product.stock < 1) { toast('This product is out of stock.'); return; }
  const row = state.cart.find(item => item.productId === id);
  if (row) {
    if (row.qty >= product.stock) { toast('That is all the stock available.'); return; }
    row.qty += 1;
  } else state.cart.push({ productId: id, qty: 1 });
  saveState(); render(); toast(`${product.name} added to cart.`);
}

function updateCart(id, delta) {
  const row = state.cart.find(item => item.productId === id), product = getProduct(id);
  if (!row || !product) return;
  if (delta > 0 && row.qty >= product.stock) { toast('That is all the stock available.'); return; }
  row.qty += delta;
  if (row.qty <= 0) state.cart = state.cart.filter(item => item.productId !== id);
  saveState(); render();
}

function viewOrder(id) {
  const order = state.orders.find(item => item.id === id);
  if (!order) { toast('Order not found.'); return; }
  openModal(`<div class="modal-title"><div><div class="eyebrow">Order details</div><h2>#${esc(order.id)}</h2><p>Placed ${dateLabel(order.date, { month: 'long', day: 'numeric', year: 'numeric' })}</p></div><button class="close-button" data-action="close-modal">×</button></div><div class="order-detail"><div class="order-detail-row"><span>Customer</span><strong>${esc(order.customer)}</strong></div><div class="order-detail-row"><span>Email</span><strong>${esc(order.email)}</strong></div><div class="order-detail-row"><span>Delivery</span><strong>${esc(order.address)}</strong></div><div class="order-detail-row"><span>Payment</span><strong>${esc(order.paymentMethod)} · ${esc(order.paymentStatus)}</strong></div><div class="order-detail-row"><span>Order status</span><strong><span class="status ${statusClass(order.status)}">${esc(order.status)}</span></strong></div></div><div class="checkout-items">${order.items.map(item => `<div class="checkout-item"><span>${esc(item.name)} × ${item.qty}</span><span>${money(item.price * item.qty)}</span></div>`).join('')}<div class="checkout-item"><span>Shipping</span><span>${order.shipping ? money(order.shipping) : 'Free'}</span></div><div class="checkout-total"><span>Total</span><span>${money(order.total)}</span></div></div><div class="form-actions"><button class="secondary-button" data-action="close-modal">Close</button><button class="primary-button" data-action="go-orders">Manage orders</button></div>`);
}

function downloadCsv(filename, rows) {
  const csv = rows.map(row => row.map(value => `"${String(value ?? '').replaceAll('"', '""')}"`).join(',')).join('\r\n');
  const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
  const link = document.createElement('a'); link.href = url; link.download = filename; link.click(); URL.revokeObjectURL(url);
  toast('Your CSV export is ready.');
}

function exportProducts() { downloadCsv('goodswell-products.csv', [['Name','Category','SKU','Price (PHP)','Stock','Status'], ...state.products.map(product => [product.name, product.category, product.sku, product.price, product.stock, stockStatus(product)])]); }
function exportOrders() { downloadCsv('goodswell-orders.csv', [['Order','Customer','Email','Date','Items','Total (PHP)','Payment','Payment status','Order status'], ...state.orders.map(order => [order.id, order.customer, order.email, order.date, order.items.reduce((sum, item) => sum + item.qty, 0), order.total, order.paymentMethod, order.paymentStatus, order.status])]); }
function exportPayments() { downloadCsv('goodswell-payments.csv', [['Payment','Order','Customer','Date','Method','Amount (PHP)','Status'], ...state.payments.map(payment => [payment.id, payment.orderId, payment.customer, payment.date, payment.method, payment.amount, payment.status])]); }

document.addEventListener('click', event => {
  const pageButton = event.target.closest('[data-page]');
  if (pageButton) { closeModal(); currentPage = pageButton.dataset.page; render(); return; }
  const button = event.target.closest('[data-action]');
  if (!button) return;
  const { action, id } = button.dataset;
  if (action === 'add-product') openProductForm();
  else if (action === 'edit-product') openProductForm(getProduct(id));
  else if (action === 'delete-product') {
    const product = getProduct(id);
    if (product && confirm(`Remove ${product.name} from your catalog?`)) {
      state.products = state.products.filter(item => item.id !== id);
      state.cart = state.cart.filter(item => item.productId !== id);
      saveState(); closeModal(); render(); toast('Product removed from your catalog.');
    }
  }
  else if (action === 'close-modal') closeModal();
  else if (action === 'add-cart') addToCart(id);
  else if (action === 'cart') { if (currentPage === 'store') { currentPage = 'cart'; render(); } else openCartDrawer(); }
  else if (action === 'cart-inc' || action === 'cart-dec') { const inDrawer = Boolean(button.closest('#cart-backdrop')); updateCart(id, action === 'cart-inc' ? 1 : -1); if (inDrawer) { document.querySelector('#cart-backdrop')?.remove(); openCartDrawer(); } }
  else if (action === 'checkout') { document.querySelector('#cart-backdrop')?.remove(); openCheckout(); }
  else if (action === 'view-order') viewOrder(id);
  else if (action === 'finish-checkout') { closeModal(); currentPage = 'orders'; render(); viewOrder(id); }
  else if (action === 'go-orders') { closeModal(); currentPage = 'orders'; render(); }
  else if (action === 'export-products') exportProducts();
  else if (action === 'export-orders') exportOrders();
  else if (action === 'export-payments') exportPayments();
  else if (action === 'notifications') toast('You’re all caught up.');
  else if (action === 'filter-all') { productStockFilter = 'all'; render(); }
  else if (action === 'filter-low') { productStockFilter = 'low'; render(); }
  else if (action === 'filter-oos') { productStockFilter = 'oos'; render(); }
  else if (action === 'sort-products') { state.products.reverse(); saveState(); render(); }
  else if (action === 'more-order-filters') { const chosen = prompt('Show which orders? Enter Pending, Processing, Shipped, Delivered, or Cancelled:'); if (chosen && ['Pending','Processing','Shipped','Delivered','Cancelled'].includes(chosen)) { orderFilter = chosen; render(); } }
  else if (action === 'order-date' || action === 'payment-date') toast('Showing all recorded activity.');
  else if (action === 'mobile-nav') {
    openModal(`<div class="modal-title"><div><div class="eyebrow">Goodswell</div><h2>Go to</h2></div><button class="close-button" data-action="close-modal">×</button></div><div class="nav-list">${[['overview','◫','Overview'],['products','▧','Products'],['orders','▤','Orders'],['payments','◉','Payments'],['store','↗','Storefront']].map(([page,icon,label]) => `<button class="nav-item" data-page="${page}"><span class="nav-icon">${icon}</span><span>${label}</span></button>`).join('')}</div>`);
  }
  else if (action === 'close-cart') { document.querySelector('#cart-backdrop')?.remove(); }
});

function openCartDrawer() {
  document.querySelector('#cart-backdrop')?.remove();
  const backdrop = document.createElement('div'); backdrop.id = 'cart-backdrop'; backdrop.className = 'cart-drawer-backdrop';
  backdrop.innerHTML = `<aside class="cart-drawer" aria-label="Shopping cart"><div class="drawer-head"><h2>Your cart <span style="color:#9a9f95;font:500 11px 'DM Sans'">(${cartCount()} items)</span></h2><button class="close-button" data-action="close-cart">×</button></div>${renderCartContents()}</aside>`;
  backdrop.addEventListener('click', event => { if (event.target === backdrop) backdrop.remove(); });
  document.body.appendChild(backdrop);
}

document.addEventListener('submit', event => {
  if (event.target.id === 'product-form') {
    event.preventDefault();
    const data = new FormData(event.target), id = data.get('id'), existing = id ? getProduct(id) : null;
    const product = { id: id || `p-${Date.now()}`, name: String(data.get('name')).trim(), category: String(data.get('category')).trim(), sku: String(data.get('sku')).trim().toUpperCase(), price: Number(data.get('price')), stock: Number(data.get('stock')), icon: String(data.get('icon')), color: String(data.get('color')), description: String(data.get('description')).trim() };
    if (existing) Object.assign(existing, product); else state.products.unshift(product);
    const persisted = saveState();
    closeModal(); render();
    if (!persisted && !storageWarningShown) {
      storageWarningShown = true;
      toast(`${existing ? 'Product updated' : 'Product added'}. Browser storage is unavailable, so changes last until this tab closes.`);
    } else toast(existing ? 'Product updated.' : 'Product added to your catalog.');
  } else if (event.target.id === 'checkout-form') {
    event.preventDefault(); placeOrder(event.target);
  }
});

document.addEventListener('change', event => {
  if (event.target.id === 'category-filter') { productFilter = event.target.value; render(); }
  else if (event.target.id === 'payment-filter') { paymentFilter = event.target.value; render(); }
  else if (event.target.id === 'store-category') { storeCategory = event.target.value; render(); }
  else if (event.target.matches('[data-action="update-order"]')) {
    const order = state.orders.find(item => item.id === event.target.dataset.id);
    if (order) { order.status = event.target.value; saveState(); render(); toast(`Order ${order.id} marked ${order.status.toLowerCase()}.`); }
  }
});

document.addEventListener('input', event => {
  if (event.target.id === 'product-search') { productQuery = event.target.value; const caret = event.target.selectionStart; render(); const next = document.querySelector('#product-search'); next?.focus(); next?.setSelectionRange(caret, caret); }
  else if (event.target.id === 'store-search') { storeQuery = event.target.value; const caret = event.target.selectionStart; render(); const next = document.querySelector('#store-search'); next?.focus(); next?.setSelectionRange(caret, caret); }
  else if (event.target.id === 'order-search' || event.target.id === 'payment-search') {
    const query = event.target.value.toLowerCase();
    document.querySelectorAll(`#${event.target.id === 'order-search' ? 'orders-table' : 'payments-table'} tbody tr`).forEach(row => { row.style.display = row.dataset.search.includes(query) ? '' : 'none'; });
  }
});

render();
