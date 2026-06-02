// main.js - 永續食光 前端邏輯與狀態管理 (Clean Rewrite v2.1)

const DEFAULT_USERS = [
    { username: '逢甲小明@o365.fcu.edu.tw', nickname: '逢甲小明', password: '123', role: 'user', points: 150, carbon_credits: 25.5, status: 'approved' },
    { username: '逢甲阿伯便當', password: '123', role: 'merchant', points: 0, carbon_credits: 0, status: 'approved' },
    { username: '逢甲滷味王', password: '123', role: 'merchant', points: 0, carbon_credits: 0, status: 'approved' },
    { username: '巷口紅豆餅', password: '123', role: 'merchant', points: 0, carbon_credits: 0, status: 'approved' },
    { username: '永續健康餐盒', password: '123', role: 'merchant', points: 0, carbon_credits: 0, status: 'approved' },
    { username: '逢甲健康蔬食', password: '123', role: 'merchant', points: 0, carbon_credits: 0, status: 'approved' },
    { username: '福星鐵板燒', password: '123', role: 'merchant', points: 0, carbon_credits: 0, status: 'approved' },
    { username: '夜市日式串燒', password: '123', role: 'merchant', points: 0, carbon_credits: 0, status: 'approved' },
    { username: 'admin', password: '123', role: 'admin', points: 0, carbon_credits: 0, status: 'approved' }
];

const DEFAULT_STORES = [
    {id: 1, name: '逢甲阿伯便當', address: '逢甲路20巷', lat: 24.1800, lng: 120.6480, food_boxes: [
        {id: 101, name: '招牌排骨飯 (即期)', quantity: 3, price: 80, pickup_time: '19:00 - 20:00'},
        {id: 102, name: '雞腿飯 (即期)', quantity: 1, price: 95, pickup_time: '19:00 - 20:00'}
    ]},
    {id: 2, name: '永續健康餐盒', address: '文華路100號', lat: 24.1770, lng: 120.6450, food_boxes: [
        {id: 103, name: '舒肥雞胸餐 (即期)', quantity: 5, price: 120, pickup_time: '20:00 - 21:00'}
    ]},
    {id: 3, name: '逢甲滷味王', address: '福星路300號', lat: 24.1810, lng: 120.6475, food_boxes: [
        {id: 104, name: '綜合滷味拼盤 (即期)', quantity: 8, price: 50, pickup_time: '21:30 - 23:00'}
    ]},
    {id: 4, name: '巷口紅豆餅', address: '文華路71巷', lat: 24.1765, lng: 120.6460, food_boxes: [
        {id: 105, name: '爆漿奶油餅 3入 (打烊前)', quantity: 10, price: 30, pickup_time: '21:00 - 22:00'},
        {id: 106, name: '紅豆餅 2入 (打烊前)', quantity: 4, price: 20, pickup_time: '21:00 - 22:00'}
    ]},
    {id: 5, name: '逢甲健康蔬食', address: '福星路100號', lat: 24.1795, lng: 120.6445, food_boxes: [
        {id: 107, name: '招牌鮮蔬便當 (即期)', quantity: 4, price: 70, pickup_time: '19:30 - 20:30'}
    ]},
    {id: 6, name: '福星鐵板燒', address: '福星路200號', lat: 24.1815, lng: 120.6465, food_boxes: [
        {id: 108, name: '菲力牛排套餐 (打烊前)', quantity: 2, price: 150, pickup_time: '22:00 - 23:00'},
        {id: 109, name: '鐵板豆腐餐盒', quantity: 3, price: 50, pickup_time: '22:00 - 23:00'}
    ]},
    {id: 7, name: '夜市日式串燒', address: '文華路50號', lat: 24.1780, lng: 120.6470, food_boxes: [
        {id: 110, name: '綜合串燒福袋 (即期)', quantity: 5, price: 100, pickup_time: '23:30 - 00:30'}
    ]}
];

const DEFAULT_ORDERS = [];
const DEFAULT_REVIEWS = [
    { id: 1, storeId: 1, username: '逢甲小明@o365.fcu.edu.tw', nickname: '逢甲小明', rating: 5, comment: '阿伯的排骨飯超有誠意，份量很大！', date: '2026-05-24' },
    { id: 2, storeId: 2, username: '環保小尖兵@o365.fcu.edu.tw', nickname: '環保小尖兵', rating: 4, comment: '雞胸肉很嫩，可惜配菜有點冷掉，但還是很推。', date: '2026-05-25' },
    { id: 3, storeId: 3, username: '逢甲小明@o365.fcu.edu.tw', nickname: '逢甲小明', rating: 5, comment: '滷味超讚，打烊前的組合超划算！', date: '2026-05-25' }
];

// Cloud DB Settings
const CRUDCRUD_API_URL = "https://crudcrud.com/api/1dee9b93faa344749f7d57adbeaf1f1f/app_state";
let CLOUD_STATE_ID = null;

let lastSeenOrderCount = 0;
let lastSeenPoints = 0;
let pollingInterval = null;

function showToast(title, message, type = 'success') {
    let container = document.getElementById('toast-container');
    if (!container) {
        container = document.createElement('div');
        container.id = 'toast-container';
        document.body.appendChild(container);
    }
    const icon = type === 'success' ? '🎉' : '🔔';
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.innerHTML = `
        <div style="font-size: 1.5rem;">${icon}</div>
        <div>
            <h4 style="margin-bottom: 0.2rem; color: var(--text-main);">${title}</h4>
            <p style="font-size: 0.9rem; color: var(--text-muted); margin: 0;">${message}</p>
        </div>
    `;
    container.appendChild(toast);
    
    setTimeout(() => {
        toast.style.animation = 'toast-slide-out 0.4s forwards';
        setTimeout(() => toast.remove(), 400);
    }, 5000);
}

function startPolling() {
    // Polling is disabled per user request to save API quota.
}

function initDB() {
    const dbVersion = 'v2.5'; 
    if (localStorage.getItem('sf_db_version') !== dbVersion) {
        localStorage.removeItem('sf_users');
        localStorage.removeItem('sf_stores');
        localStorage.removeItem('sf_orders');
        localStorage.removeItem('sf_reviews');
        localStorage.setItem('sf_db_version', dbVersion);
    }
    
    // Robust checks to handle string "undefined" or null
    const checkAndSet = (key, defaultData) => {
        const val = localStorage.getItem(key);
        if (!val || val === "undefined" || val === "null") {
            localStorage.setItem(key, JSON.stringify(defaultData));
        } else {
            try { JSON.parse(val); } catch(e) { localStorage.setItem(key, JSON.stringify(defaultData)); }
        }
    };

    checkAndSet('sf_users', DEFAULT_USERS);
    checkAndSet('sf_stores', DEFAULT_STORES);
    checkAndSet('sf_orders', DEFAULT_ORDERS);
    checkAndSet('sf_reviews', DEFAULT_REVIEWS);
}

async function loadCloudDB() {
    try {
        const response = await fetch(CRUDCRUD_API_URL);
        const data = await response.json();
        
        if (data && data.length > 0 && data[0].users && data[0].stores) {
            CLOUD_STATE_ID = data[0]._id;
            localStorage.setItem('sf_users', JSON.stringify(data[0].users || []));
            localStorage.setItem('sf_stores', JSON.stringify(data[0].stores || []));
            localStorage.setItem('sf_orders', JSON.stringify(data[0].orders || []));
            localStorage.setItem('sf_reviews', JSON.stringify(data[0].reviews || []));
            
            const currentUser = getCurrentUser();
            if (currentUser && currentUser.role === 'merchant') {
                const storeOrders = data[0].orders.filter(o => o.storeName === currentUser.username);
                lastSeenOrderCount = storeOrders.length;
            } else if (currentUser && currentUser.role === 'user') {
                const freshUser = data[0].users.find(u => u.username === currentUser.username);
                if (freshUser) lastSeenPoints = freshUser.points;
            }
        } else {
            initDB();
            const initialState = {
                users: getUsers(),
                stores: getStores(),
                orders: getOrders(),
                reviews: getReviews()
            };
            const postResponse = await fetch(CRUDCRUD_API_URL, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(initialState)
            });
            const result = await postResponse.json();
            CLOUD_STATE_ID = result._id;
        }
    } catch (e) {
        console.error("Cloud DB Load Error:", e);
        initDB();
    }
}

async function syncToCloud() {
    if (!CLOUD_STATE_ID) return;
    const currentState = {
        users: getUsers(),
        stores: getStores(),
        orders: getOrders(),
        reviews: getReviews()
    };
    try {
        const response = await fetch(`${CRUDCRUD_API_URL}/${CLOUD_STATE_ID}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(currentState)
        });
        if (!response.ok) {
            console.error('Sync failed:', response.status);
            if (response.status === 413) {
                alert('上傳失敗！圖片檔案太大，超過雲端免費額度限制。');
            } else {
                alert('雲端同步失敗 (' + response.status + ')，請重試！');
            }
        }
    } catch (e) {
        console.error("Cloud DB Sync Error:", e);
    }
}

async function saveAndSync() {
    document.body.insertAdjacentHTML('beforeend', '<div id="sync-loader" style="position:fixed; top:0; left:0; width:100%; height:100%; background:rgba(255,255,255,0.7); z-index:9999; display:flex; justify-content:center; align-items:center; flex-direction:column;"><div class="spinner"></div><p style="margin-top:1rem; font-weight:bold; color:var(--primary-dark);">資料同步中...</p></div>');
    await syncToCloud();
    const loader = document.getElementById('sync-loader');
    if (loader) loader.remove();
}

function getUsers() { return JSON.parse(localStorage.getItem('sf_users')); }
function getStores() { return JSON.parse(localStorage.getItem('sf_stores')); }
function getOrders() { return JSON.parse(localStorage.getItem('sf_orders')); }
function getReviews() { return JSON.parse(localStorage.getItem('sf_reviews')) || []; }

function saveUsers(users) { localStorage.setItem('sf_users', JSON.stringify(users)); }
function saveStores(stores) { localStorage.setItem('sf_stores', JSON.stringify(stores)); }
function saveOrders(orders) { localStorage.setItem('sf_orders', JSON.stringify(orders)); }
function saveReviews(reviews) { localStorage.setItem('sf_reviews', JSON.stringify(reviews)); }

function getCurrentUser() { return JSON.parse(localStorage.getItem('sf_currentUser')); }
function setCurrentUser(user) { localStorage.setItem('sf_currentUser', JSON.stringify(user)); }
function logout() {
    localStorage.removeItem('sf_currentUser');
    window.location.href = 'index.html';
}

function updateNav() {
    const user = getCurrentUser();
    const navUl = document.getElementById('nav-links');
    if (!navUl) return;

    if (!user) {
        navUl.innerHTML = `
            <li><a href="index.html" class="nav-link">剩食地圖</a></li>
            <li><a href="login.html" class="nav-link" style="background: var(--primary); color: white;">登入 / 註冊</a></li>
        `;
    } else if (user.role === 'admin') {
        navUl.innerHTML = `
            <li><a href="index.html" class="nav-link">首頁</a></li>
            <li><a href="admin.html" class="nav-link" style="color: #EF4444; font-weight: bold;">系統管理後台</a></li>
            <li><a href="#" class="nav-link" onclick="logout()">登出 (Admin)</a></li>
        `;
    } else if (user.role === 'merchant') {
        navUl.innerHTML = `
            <li><a href="index.html" class="nav-link">剩食地圖</a></li>
            <li><a href="store.html" class="nav-link">店家後台 (上架與訂單)</a></li>
            <li><a href="#" class="nav-link" onclick="logout()">登出 (${user.nickname || user.username})</a></li>
        `;
    } else {
        navUl.innerHTML = `
            <li><a href="index.html" class="nav-link">剩食地圖</a></li>
            <li><a href="profile.html" class="nav-link">個人中心</a></li>
            <li><a href="#" class="nav-link" onclick="logout()">登出 (${user.nickname || user.username})</a></li>
        `;
    }
}

document.addEventListener('DOMContentLoaded', async () => {
    // Show loading indicator
    document.body.insertAdjacentHTML('beforeend', '<div id="global-loader" style="position:fixed; top:0; left:0; width:100%; height:100%; background:rgba(255,255,255,0.9); z-index:9999; display:flex; justify-content:center; align-items:center; flex-direction:column;"><div class="spinner"></div><h2 style="margin-top:1rem; color:var(--primary-dark);">同步雲端資料中...</h2></div>');
    
    await loadCloudDB();
    document.getElementById('global-loader').remove();
    
    updateNav();
    const currentPath = window.location.pathname;

    if (currentPath.endsWith('admin.html')) {
        const user = getCurrentUser();
        if (!user || user.role !== 'admin') {
            alert('此頁面僅限管理員存取！');
            window.location.href = 'login.html';
            return;
        }
        renderAdminDashboard();
    } else if (currentPath.endsWith('store.html')) {
        const user = getCurrentUser();
        if (!user || user.role !== 'merchant') {
            alert('此頁面僅限店家存取！請使用商家帳號登入。');
            window.location.href = 'login.html';
            return;
        }
        if (user.status === 'pending') {
            alert('您的店家帳號正在等待管理員審核中，暫時無法進入後台。');
            window.location.href = 'index.html';
            return;
        }
        setupStoreForm(user);
        renderStoreOrders(user);
        renderStoreDashboard(user);
    } else if (currentPath.endsWith('profile.html')) {
        const user = getCurrentUser();
        if (!user || user.role !== 'user') {
            alert('此頁面僅限一般使用者存取！請登入您的帳號。');
            window.location.href = 'login.html';
            return;
        }
        renderProfile(user);
    } else if (currentPath.endsWith('login.html')) {
        setupLogin();
    } else if (currentPath.endsWith('register.html')) {
        setupRegister();
    } else {
        renderIndex();
    }
});

function setupLogin() {
    const form = document.getElementById('login-form');
    if (!form) return;
    form.addEventListener('submit', (e) => {
        e.preventDefault();
        const u = document.getElementById('username').value;
        const p = document.getElementById('password').value;
        const users = getUsers();
        const found = users.find(x => x.username === u && x.password === p);
        if (found) {
            if (found.role === 'merchant' && found.status === 'pending') {
                alert('登入成功！\n注意：您的店家帳號目前正在等待管理員審核中，部分功能可能受限。');
            }
            setCurrentUser(found);
            window.location.href = found.role === 'admin' ? 'admin.html' : 'index.html';
        } else {
            alert('帳號或密碼錯誤！');
        }
    });
}

function setupRegister() {
    const form = document.getElementById('register-form');
    if (!form) return;
    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const role = document.querySelector('input[name="role"]:checked').value;
        const u = document.getElementById('reg_username').value;
        const p = document.getElementById('reg_password').value;
        
        const nicknameInput = document.getElementById('reg_nickname');
        const nickname = nicknameInput && nicknameInput.value.trim() !== '' ? nicknameInput.value.trim() : u.split('@')[0];
        
        const users = getUsers();
        if (users.find(x => x.username === u)) {
            alert('此帳號/店家名稱已存在！請更換一個名稱。');
            return;
        }

        if (role === 'user') {
            if (!u.endsWith('@o365.fcu.edu.tw') && !u.endsWith('@mail.fcu.edu.tw')) {
                alert('學生請使用逢甲信箱註冊 (@o365.fcu.edu.tw 或 @mail.fcu.edu.tw)！');
                return;
            }
        }

        const newUser = { username: u, password: p, role: role, points: 0, carbon_credits: 0, nickname: role === 'user' ? nickname : u };
        if (role === 'merchant') {
            newUser.status = 'pending';
        } else {
            newUser.status = 'approved';
        }
        
        users.push(newUser);
        saveUsers(users);
        setCurrentUser(newUser);
        
        await saveAndSync();
        
        if (role === 'merchant') {
            alert('註冊成功！您的店家帳號已送交管理員審核。');
        } else {
            alert('註冊成功！歡迎加入永續食光。');
        }
        window.location.href = 'index.html';
    });
}

let mapInstance = null;
let markersLayer = null;

function renderIndex() {
    const container = document.getElementById('boxes-container');
    const stores = getStores();
    
    let available_boxes = [];
    stores.forEach(store => {
        store.food_boxes.forEach(box => {
            if (box.quantity > 0) {
                available_boxes.push({ store, box });
            }
        });
    });

    if (document.getElementById('map')) {
        if (!mapInstance) {
            mapInstance = L.map('map').setView([24.1788, 120.6467], 16);
            L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
                maxZoom: 19,
                attribution: '&copy; <a href="http://www.openstreetmap.org/copyright">OpenStreetMap</a>'
            }).addTo(mapInstance);
            markersLayer = L.layerGroup().addTo(mapInstance);
        } else {
            markersLayer.clearLayers();
        }

        const storesWithBoxes = stores.filter(store => store.food_boxes.some(b => b.quantity > 0));
        storesWithBoxes.forEach(store => {
            if (store.lat && store.lng) {
                const totalBoxes = store.food_boxes.reduce((sum, box) => sum + (box.quantity > 0 ? box.quantity : 0), 0);
                const marker = L.marker([store.lat, store.lng]).addTo(markersLayer);
                marker.bindPopup(`
                    <div style="text-align:center; padding: 5px;">
                        <strong style="color: var(--primary-dark); font-size: 1.1rem;">${store.name}</strong><br>
                        <span style="color: var(--text-muted); font-size: 0.9rem;">${store.address}</span><br>
                        <div style="display: inline-block; background: #FEF3C7; color: #D97706; padding: 4px 8px; border-radius: 4px; margin-top: 8px; font-weight: bold;">
                            目前有 ${totalBoxes} 份餐盒
                        </div>
                    </div>
                `);
            }
        });
    }

    if (!container) return;

    if (available_boxes.length === 0) {
        container.innerHTML = `
            <div style="grid-column: 1 / -1; text-align: center; padding: 4rem; background: var(--bg-card); border-radius: var(--border-radius-lg); box-shadow: var(--shadow-sm);">
                <p style="font-size: 1.25rem; color: var(--text-muted);">目前周邊沒有店家提供剩食，晚點再來看看吧！</p>
            </div>
        `;
        return;
    }

    const reviews = getReviews();

    container.innerHTML = available_boxes.map(item => {
        const storeReviews = reviews.filter(r => r.storeId === item.store.id);
        const avgRating = storeReviews.length > 0 
            ? (storeReviews.reduce((sum, r) => sum + parseInt(r.rating), 0) / storeReviews.length).toFixed(1)
            : '暫無';
        const reviewText = storeReviews.length > 0 ? `${avgRating} (${storeReviews.length})` : '點我評價';
        
        const imageHtml = item.box.image ? `<img src="${item.box.image}" alt="餐盒照片" style="width: 100%; height: 150px; object-fit: cover; border-radius: 8px; margin-bottom: 10px;">` : '';

        return `
        <div class="card">
            ${imageHtml}
            <span class="tag">剩餘份數 ${item.box.quantity} 份</span>
            <h3>${item.box.name}</h3>
            <p style="display: flex; align-items: center; gap: 8px;">
                <strong>提供店家：</strong> ${item.store.name}
                <span class="store-rating-badge" onclick="openReviewModal(${item.store.id}, '${item.store.name}')">⭐ ${reviewText}</span>
            </p>
            <p><strong>領取地點：</strong> ${item.store.address}</p>
            <p><strong>領取時間：</strong> ${item.box.pickup_time}</p>
            <p style="color: var(--primary-dark); font-weight: bold; font-size: 1.4rem; margin-top: auto; margin-bottom: 1rem;">優惠價 NT$ ${item.box.price}</p>
            <button onclick="openReserveModal(${item.store.id}, ${item.box.id})">立即預定搶購</button>
        </div>
        `;
    }).join('');
}

let currentStoreId = null;
let currentBoxId = null;

window.openReserveModal = function(storeId, boxId) {
    const user = getCurrentUser();
    if (!user) {
        alert('請先登入才能預約喔！');
        window.location.href = 'login.html';
        return;
    }
    if (user.role === 'merchant') {
        alert('店家帳號無法預約餐盒！');
        return;
    }
    
    currentStoreId = storeId;
    currentBoxId = boxId;
    
    const store = getStores().find(s => s.id === storeId);
    const box = store.food_boxes.find(b => b.id === boxId);
    
    document.getElementById('modal-box-name').textContent = box.name;
    document.getElementById('modal-store-name').textContent = store.name;
    document.getElementById('modal-price').textContent = box.price;
    document.getElementById('modal-user-points').textContent = Math.floor(user.points);
    
    const pointInput = document.getElementById('point-input');
    pointInput.max = Math.floor(user.points);
    pointInput.value = 0;
    
    document.getElementById('modal-discount').textContent = '-0';
    document.getElementById('modal-final').textContent = box.price;
    
    document.getElementById('checkout-modal').classList.add('active');
    
    window.updateFinalPrice = function() {
        let val = parseInt(pointInput.value) || 0;
        if (val < 0) val = 0;
        if (val > Math.floor(user.points)) val = Math.floor(user.points);
        if (val > box.price) val = box.price;
        pointInput.value = val;
        document.getElementById('modal-discount').textContent = '-' + val;
        document.getElementById('modal-final').textContent = box.price - val;
    };
};

window.closeReserveModal = function() {
    document.getElementById('checkout-modal').classList.remove('active');
    currentStoreId = null;
    currentBoxId = null;
};

window.confirmCheckout = function() {
    const usePoints = parseInt(document.getElementById('point-input').value) || 0;
    const paymentMethod = document.querySelector('input[name="payment_method"]:checked').value;
    
    if (paymentMethod === 'store') {
        processOrder(usePoints, 'unpaid');
    } else {
        const loadingModal = document.getElementById('payment-simulation-modal');
        const processingDiv = document.getElementById('payment-processing');
        const successDiv = document.getElementById('payment-success');
        
        loadingModal.classList.add('active');
        if (processingDiv) processingDiv.style.display = 'block';
        if (successDiv) successDiv.style.display = 'none';
        
        setTimeout(() => {
            if (processingDiv) processingDiv.style.display = 'none';
            if (successDiv) successDiv.style.display = 'block';
            
            setTimeout(() => {
                loadingModal.classList.remove('active');
                processOrder(usePoints, 'paid_online');
            }, 1000);
        }, 2000);
    }
};

async function processOrder(pointsToUse, status) {
    const stores = getStores();
    const user = getCurrentUser();
    
    let store = stores.find(s => s.id === currentStoreId);
    let box = store.food_boxes.find(b => b.id === currentBoxId);
    
    if (box.quantity <= 0) {
        alert('很抱歉，這份餐盒剛好被搶完了！');
        window.closeReserveModal();
        renderIndex();
        return;
    }

    const finalPrice = box.price - pointsToUse;
    const earnedPoints = Math.floor(finalPrice * 0.1); 

    box.quantity -= 1;
    saveStores(stores);

    const users = getUsers();
    const dbUser = users.find(u => u.username === user.username);
    dbUser.points -= pointsToUse;
    saveUsers(users);
    setCurrentUser(dbUser); 

    const orders = getOrders();
    const today = new Date().toISOString().split('T')[0];
    
    // Generate a formatted order number: ORD-YYYYMMDD-XXXX
    const dateStr = today.replace(/-/g, '');
    const todaysOrdersCount = orders.filter(o => o.date === today).length + 1;
    const orderNumber = `ORD-${dateStr}-${String(todaysOrdersCount).padStart(4, '0')}`;
    
    const newOrder = {
        id: Date.now().toString(),
        orderNumber: orderNumber,
        date: today,
        username: user.username,
        userNickname: user.nickname || user.username,
        storeName: store.name,
        boxName: box.name,
        finalPrice: finalPrice,
        pointsUsed: pointsToUse,
        earnedPoints: earnedPoints,
        carbonSaved: 1.2,
        status: status 
    };
    orders.push(newOrder);
    saveOrders(orders);

    await saveAndSync();

    if (status === 'unpaid') {
        alert(`預約成功！\n應付金額：NT$ ${finalPrice} \n請於指定時間前往取餐，並於現場結帳。\n店家確認取餐後，您將獲得 ${earnedPoints} 點回饋與 1.2kg 減碳貢獻！`);
        window.closeReserveModal();
    } else {
        window.closeReserveModal();
    }
    renderIndex();
}

function setupStoreForm(user) {
    const form = document.getElementById('store-form');
    if (!form) return;
    
    const storeInput = document.getElementById('store_name');
    storeInput.value = user.username;
    storeInput.readOnly = true;
    storeInput.style.backgroundColor = '#E5E7EB';

    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        document.body.insertAdjacentHTML('beforeend', '<div id="sync-loader" style="position:fixed; top:0; left:0; width:100%; height:100%; background:rgba(255,255,255,0.7); z-index:9999; display:flex; justify-content:center; align-items:center; flex-direction:column;"><div class="spinner"></div><p style="margin-top:1rem; font-weight:bold; color:var(--primary-dark);">資料處理中...</p></div>');
        await loadCloudDB();
        
        const box_name = document.getElementById('box_name').value;
        const quantity = document.getElementById('quantity').value;
        const price = document.getElementById('price').value;
        const pickup_time = document.getElementById('pickup_time').value;

        const stores = getStores();
        let store = stores.find(s => s.name === user.username);
        
        const saveBoxData = async (imageUrl) => {
            if (store) {
                store.food_boxes.push({
                    id: Date.now(), 
                    name: box_name,
                    quantity: parseInt(quantity),
                    price: parseInt(price),
                    pickup_time: pickup_time,
                    image: imageUrl
                });
            } else {
                const randomLat = 24.1788 + (Math.random() - 0.5) * 0.005;
                const randomLng = 120.6467 + (Math.random() - 0.5) * 0.005;
                stores.push({
                    id: Date.now(),
                    name: user.username,
                    address: '系統預設地點，請聯絡管理員更新',
                    lat: randomLat,
                    lng: randomLng,
                    food_boxes: [{
                        id: Date.now() + 1,
                        name: box_name,
                        quantity: parseInt(quantity),
                        price: parseInt(price),
                        pickup_time: pickup_time,
                        image: imageUrl
                    }]
                });
            }
            saveStores(stores);
            await syncToCloud();
            alert('成功上架！餐盒已同步更新。');
            window.location.reload();
        };

        const box_image_input = document.getElementById('box_image');
        if (box_image_input && box_image_input.files.length > 0) {
            const file = box_image_input.files[0];
            const reader = new FileReader();
            reader.onload = function(evt) {
                const img = new Image();
                img.onload = function() {
                    try {
                        const canvas = document.createElement('canvas');
                        const MAX_WIDTH = 600;
                        const MAX_HEIGHT = 600;
                        let width = img.width;
                        let height = img.height;
                        
                        if (width > height) {
                            if (width > MAX_WIDTH) {
                                height *= MAX_WIDTH / width;
                                width = MAX_WIDTH;
                            }
                        } else {
                            if (height > MAX_HEIGHT) {
                                width *= MAX_HEIGHT / height;
                                height = MAX_HEIGHT;
                            }
                        }
                        canvas.width = width;
                        canvas.height = height;
                        const ctx = canvas.getContext('2d');
                        ctx.drawImage(img, 0, 0, width, height);
                        const dataUrl = canvas.toDataURL('image/jpeg', 0.6);
                        saveBoxData(dataUrl);
                    } catch(err) {
                        console.error('Image compression failed:', err);
                        alert('圖片壓縮失敗，可能不支援此圖片格式。將以無圖片方式上架。');
                        saveBoxData(null);
                    }
                };
                img.onerror = function() {
                    alert('無法讀取此圖片格式（可能為 iPhone HEIC 格式）。將以無圖片方式上架。');
                    saveBoxData(null);
                };
                img.src = evt.target.result;
            };
            reader.onerror = function() {
                alert('圖片讀取失敗，將以無圖片方式上架。');
                saveBoxData(null);
            };
            reader.readAsDataURL(file);
        } else {
            saveBoxData(null);
        }
    });
}

function renderStoreOrders(user) {
    const tbody = document.getElementById('store-orders-tbody');
    if (!tbody) return;

    const orders = getOrders().filter(o => o.storeName === user.username);
    
    if (orders.length === 0) {
        tbody.innerHTML = `<tr><td colspan="6" style="text-align: center; padding: 2rem;">目前還沒有訂單</td></tr>`;
        return;
    }

    orders.sort((a, b) => {
        if (a.status !== 'completed' && b.status === 'completed') return -1;
        if (a.status === 'completed' && b.status !== 'completed') return 1;
        return b.id - a.id;
    });

    tbody.innerHTML = orders.map(o => `
        <tr>
            <td style="font-size: 0.85rem; color: #6B7280; font-weight: 600;">${o.orderNumber || '#' + o.id.slice(-6)}</td>
            <td><strong>${o.userNickname || o.username}</strong></td>
            <td>${o.boxName}</td>
            <td style="color: var(--primary-dark); font-weight: bold;">NT$ ${o.finalPrice}</td>
            <td>
                ${o.status === 'unpaid' 
                    ? '<span class="status-badge" style="background: #FEF3C7; color: #D97706;">待到店付款</span>' 
                    : o.status === 'paid_online' 
                        ? '<span class="status-badge" style="background: #DBEAFE; color: #1D4ED8;">已線上付款</span>'
                        : '<span class="status-badge" style="background: #D1FAE5; color: #047857;">已結清</span>'}
            </td>
            <td>
                ${o.status === 'unpaid' 
                    ? `<button onclick="merchantConfirmOrder('${o.id}')" style="padding: 0.5rem 1rem; font-size: 0.9rem; margin-top: 0; background: linear-gradient(135deg, var(--secondary), #FBBF24);">確認收款</button>` 
                    : o.status === 'paid_online'
                        ? `<button onclick="merchantConfirmOrder('${o.id}')" style="padding: 0.5rem 1rem; font-size: 0.9rem; margin-top: 0; background: linear-gradient(135deg, #3B82F6, #2563EB);">確認取餐</button>
                           <button onclick="merchantConfirmOrder('${o.id}', true)" style="padding: 0.5rem 1rem; font-size: 0.9rem; margin-top: 0.5rem; width: 100%; background: #10B981; color: white;">📷 掃碼核銷</button>`
                        : '<span style="color: var(--text-muted);">已結清</span>'}
            </td>
        </tr>
    `).join('');
}

window.merchantConfirmOrder = async function(orderId, isQR = false) {
    const orders = getOrders();
    const order = orders.find(o => o.id === orderId);
    if (!order) return;

    if (isQR) {
        if(!confirm('模擬掃描成功！確認核銷此訂單？')) return;
    } else {
        if (order.status === 'unpaid') {
            if(!confirm('確認該顧客已到店取餐並付清款項？')) return;
        } else {
            if(!confirm('確認該顧客已到店取走餐點？')) return;
        }
    }

    order.status = 'completed';
    saveOrders(orders);

    const users = getUsers();
    const customer = users.find(u => u.username === order.username);
    if (customer) {
        customer.points += order.earnedPoints;
        customer.carbon_credits += order.carbonSaved;
        saveUsers(users);
    }

    await saveAndSync();

    const message = order.status === 'unpaid' ? '已確認收款！' : '已確認取餐！';
    alert(`${message}\n已將 ${order.earnedPoints} 點發送給消費者 ${order.username}。`);
    renderStoreOrders(getCurrentUser());
    if (typeof renderStoreDashboard === 'function') renderStoreDashboard(getCurrentUser());
};

function renderProfile(user) {
    const users = getUsers();
    const freshUser = users.find(u => u.username === user.username);
    if (!freshUser) return;

    const userNameEl = document.getElementById('user-name');
    const userPointsEl = document.getElementById('user-points');
    const userCarbonEl = document.getElementById('user-carbon');
    const historyTbody = document.getElementById('history-tbody');

    if (userNameEl) userNameEl.textContent = freshUser.nickname || freshUser.username;
    if (userPointsEl) userPointsEl.textContent = freshUser.points;
    if (userCarbonEl) userCarbonEl.textContent = freshUser.carbon_credits.toFixed(1);

    if (historyTbody) {
        const myOrders = getOrders().filter(o => o.username === freshUser.username);
        myOrders.sort((a, b) => b.id - a.id);

        if (myOrders.length === 0) {
            historyTbody.innerHTML = `
                <tr>
                    <td colspan="6" style="text-align: center; padding: 3rem;">目前沒有領取紀錄，趕快去拯救第一份餐盒吧！</td>
                </tr>
            `;
        } else {
            historyTbody.innerHTML = myOrders.map(record => `
                <tr>
                    <td>${record.date}</td>
                    <td><strong>${record.storeName}</strong></td>
                    <td>${record.boxName}</td>
                    <td>${record.pointsUsed > 0 ? `<span style="color: #EF4444; font-weight: 600;">-${record.pointsUsed}</span>` : '-'}</td>
                    <td>
                        ${record.status === 'unpaid'
                            ? `<span class="status-badge" style="background: #FEF3C7; color: #D97706;">待到店付款</span> <button onclick="showQRCode('${record.id}')" style="margin-left:8px; padding: 2px 8px; font-size: 0.8rem; background: #10B981; color: white; border-radius: 4px;">QR 憑證</button>`
                            : record.status === 'paid_online'
                                ? `<span class="status-badge" style="background: #DBEAFE; color: #1D4ED8;">已線上付款</span> <button onclick="showQRCode('${record.id}')" style="margin-left:8px; padding: 2px 8px; font-size: 0.8rem; background: #10B981; color: white; border-radius: 4px;">QR 憑證</button>`
                                : `<span class="status-badge status-completed">已完成</span> <span class="points-earned" style="margin-left: 8px;">+${record.earnedPoints}</span>`
                        }
                    </td>
                    <td>${record.status === 'completed' ? record.carbonSaved : '-'}</td>
                </tr>
            `).join('');
        }
    }
}

let currentReviewStoreId = null;

window.openReviewModal = function(storeId, storeName) {
    currentReviewStoreId = storeId;
    const modal = document.getElementById('review-modal');
    if (!modal) return;
    
    document.getElementById('review-store-name').textContent = `${storeName} - 店家評價`;
    
    const user = getCurrentUser();
    const formContainer = document.getElementById('review-form-container');
    const loginPrompt = document.getElementById('review-login-prompt');
    const form = document.getElementById('submit-review-form');

    if (user && user.role === 'user') {
        formContainer.style.display = 'block';
        loginPrompt.style.display = 'none';
        
        const newForm = form.cloneNode(true);
        form.parentNode.replaceChild(newForm, form);
        
        newForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const rating = document.getElementById('review-rating').value;
            const comment = document.getElementById('review-comment').value;
            
            const allReviews = getReviews();
            const today = new Date().toISOString().split('T')[0];
            
            allReviews.push({
                id: Date.now(),
                storeId: currentReviewStoreId,
                username: user.username,
                nickname: user.nickname || user.username,
                rating: parseInt(rating),
                comment: comment,
                date: today
            });
            
            saveReviews(allReviews);
            await saveAndSync();
            
            alert('感謝您的評價！');
            window.openReviewModal(currentReviewStoreId, storeName);
            renderIndex();
        });
    } else {
        formContainer.style.display = 'none';
        loginPrompt.style.display = 'block';
    }

    const container = document.getElementById('reviews-container');
    const storeReviews = getReviews().filter(r => r.storeId === storeId);
    storeReviews.sort((a, b) => b.id - a.id); 

    if (storeReviews.length === 0) {
        container.innerHTML = `<p style="text-align: center; color: var(--text-muted); padding: 2rem 0;">目前還沒有人留下評價，來當第一個吧！</p>`;
    } else {
        container.innerHTML = storeReviews.map(r => `
            <div class="review-item">
                <div class="review-header">
                    <span class="review-author">${r.nickname || r.username}</span>
                    <span class="review-date">${r.date}</span>
                </div>
                <div style="margin-bottom: 5px; color: #F59E0B; font-size: 0.9rem;">
                    ${'★'.repeat(r.rating)}${'☆'.repeat(5 - r.rating)}
                </div>
                <div class="review-comment">${r.comment}</div>
            </div>
        `).join('');
    }

    modal.classList.add('active');
};

window.closeReviewModal = function() {
    const modal = document.getElementById('review-modal');
    if (modal) modal.classList.remove('active');
    currentReviewStoreId = null;
};

window.renderAdminDashboard = function() {
    const orders = getOrders();
    const users = getUsers();
    
    const completedOrders = orders.filter(o => o.status === 'completed');
    const totalFood = completedOrders.length;
    const totalCarbon = completedOrders.reduce((sum, o) => sum + (o.carbonSaved || 0), 0).toFixed(1);
    const totalPoints = completedOrders.reduce((sum, o) => sum + (o.earnedPoints || 0), 0);
    
    const foodEl = document.getElementById('admin-total-food');
    const carbonEl = document.getElementById('admin-total-carbon');
    const pointsEl = document.getElementById('admin-total-points');
    
    if (foodEl) foodEl.textContent = totalFood;
    if (carbonEl) carbonEl.textContent = totalCarbon;
    if (pointsEl) pointsEl.textContent = totalPoints;

    const pendingTbody = document.getElementById('admin-pending-tbody');
    const merchantsTbody = document.getElementById('admin-merchants-tbody');

    if (pendingTbody) {
        const pendingMerchants = users.filter(u => u.role === 'merchant' && u.status === 'pending');
        
        if (pendingMerchants.length === 0) {
            pendingTbody.innerHTML = '<tr><td colspan="4" style="text-align: center; padding: 2rem; color: var(--text-muted);">目前沒有等待審核的店家</td></tr>';
        } else {
            pendingTbody.innerHTML = pendingMerchants.map(m => 
                '<tr style="border-bottom: 1px solid var(--glass-border);">' +
                    '<td style="padding: 1rem;"><strong>' + m.username + '</strong></td>' +
                    '<td style="padding: 1rem;">商圈店家</td>' +
                    '<td style="padding: 1rem;"><span style="background: #FEF3C7; color: #D97706; padding: 4px 8px; border-radius: 999px; font-size: 0.85rem; font-weight: bold;">待審核</span></td>' +
                    '<td style="padding: 1rem;">' +
                        '<button onclick="approveMerchant(\'' + m.username + '\')" style="background: #10B981; margin: 0 0.5rem 0 0; padding: 0.4rem 0.8rem; font-size: 0.85rem;">核准</button>' +
                        '<button onclick="rejectMerchant(\'' + m.username + '\')" style="background: #EF4444; margin: 0; padding: 0.4rem 0.8rem; font-size: 0.85rem;">退回</button>' +
                    '</td>' +
                '</tr>'
            ).join('');
        }
    }

    if (merchantsTbody) {
        const approvedMerchants = users.filter(u => u.role === 'merchant' && u.status === 'approved');
        const stores = getStores();
        
        if (approvedMerchants.length === 0) {
            merchantsTbody.innerHTML = '<tr><td colspan="5" style="text-align: center; padding: 2rem; color: var(--text-muted);">目前沒有已核准的合作店家</td></tr>';
        } else {
            merchantsTbody.innerHTML = approvedMerchants.map(m => {
                const storeData = stores.find(s => s.name === m.username);
                const currentBoxes = storeData ? storeData.food_boxes.reduce((sum, b) => sum + b.quantity, 0) : 0;
                
                const storeOrders = orders.filter(o => o.storeName === m.username && o.status === 'completed');
                const totalSold = storeOrders.length;
                const storeCarbon = storeOrders.reduce((sum, o) => sum + (o.carbonSaved || 0), 0).toFixed(1);
                
                return `
                <tr>
                    <td><strong>${m.nickname || m.username}</strong></td>
                    <td><span style="font-weight: bold; color: var(--primary-dark);">${currentBoxes}</span> 份</td>
                    <td><span style="font-weight: bold; color: #1D4ED8;">${totalSold}</span> 份</td>
                    <td>${storeCarbon}</td>
                    <td><span class="status-badge" style="background: #D1FAE5; color: #047857;">營運中</span></td>
                </tr>`;
            }).join('');
        }
    }
};

window.approveMerchant = async function(username) {
    if(!confirm('確定要核准店家 ' + username + ' 嗎？')) return;
    
    document.body.insertAdjacentHTML('beforeend', '<div id="sync-loader" style="position:fixed; top:0; left:0; width:100%; height:100%; background:rgba(255,255,255,0.7); z-index:9999; display:flex; justify-content:center; align-items:center; flex-direction:column;"><div class="spinner"></div><p style="margin-top:1rem; font-weight:bold; color:var(--primary-dark);">安全同步中...</p></div>');
    await loadCloudDB(); 
    
    const users = getUsers();
    const user = users.find(u => u.username === username);
    if (user) {
        user.status = 'approved';
        saveUsers(users);
        await syncToCloud();
        alert('已核准店家 ' + username + '！');
        renderAdminDashboard();
    }
    document.getElementById('sync-loader').remove();
};

window.rejectMerchant = async function(username) {
    if(!confirm('確定要退回店家 ' + username + ' 的申請嗎？此操作將刪除該帳號。')) return;
    
    document.body.insertAdjacentHTML('beforeend', '<div id="sync-loader" style="position:fixed; top:0; left:0; width:100%; height:100%; background:rgba(255,255,255,0.7); z-index:9999; display:flex; justify-content:center; align-items:center; flex-direction:column;"><div class="spinner"></div><p style="margin-top:1rem; font-weight:bold; color:var(--primary-dark);">安全同步中...</p></div>');
    await loadCloudDB();
    
    let users = getUsers();
    users = users.filter(u => u.username !== username);
    saveUsers(users);
    await syncToCloud();
    alert('已退回店家 ' + username + '。');
    renderAdminDashboard();
    
    document.getElementById('sync-loader').remove();
};

window.renderStoreDashboard = function(user) {
    const orders = getOrders().filter(o => o.storeName === user.username && o.status === 'completed');
    const totalFood = orders.length;
    const totalCarbon = orders.reduce((sum, o) => sum + (o.carbonSaved || 0), 0).toFixed(1);
    
    const foodEl = document.getElementById('store-total-food');
    const carbonEl = document.getElementById('store-total-carbon');
    
    if (foodEl) foodEl.textContent = totalFood;
    if (carbonEl) carbonEl.textContent = totalCarbon;

    const boxesTbody = document.getElementById('store-boxes-tbody');
    if (boxesTbody) {
        const store = getStores().find(s => s.name === user.username);
        if (!store || !store.food_boxes || store.food_boxes.length === 0) {
            boxesTbody.innerHTML = '<tr><td colspan="5" style="text-align: center; padding: 2rem; color: var(--text-muted);">目前架上沒有餐盒，趕快上架吧！</td></tr>';
        } else {
            boxesTbody.innerHTML = store.food_boxes.map(box => `
                <tr style="border-bottom: 1px solid var(--glass-border);">
                    <td style="padding: 1rem;"><strong>${box.name}</strong></td>
                    <td style="padding: 1rem;"><span style="color: var(--primary-dark); font-weight: bold;">${box.quantity}</span> 份</td>
                    <td style="padding: 1rem; color: #1D4ED8; font-weight: bold;">NT$ ${box.price}</td>
                    <td style="padding: 1rem;">${box.pickup_time}</td>
                    <td style="padding: 1rem;">
                        <button onclick="removeStoreBox(${box.id})" style="background: #EF4444; padding: 0.4rem 0.8rem; font-size: 0.85rem;">下架</button>
                    </td>
                </tr>
            `).join('');
        }
    }
};

window.removeStoreBox = async function(boxId) {
    if(!confirm('確定要下架這個餐盒嗎？')) return;
    
    document.body.insertAdjacentHTML('beforeend', '<div id="sync-loader" style="position:fixed; top:0; left:0; width:100%; height:100%; background:rgba(255,255,255,0.7); z-index:9999; display:flex; justify-content:center; align-items:center; flex-direction:column;"><div class="spinner"></div><p style="margin-top:1rem; font-weight:bold; color:var(--primary-dark);">安全同步中...</p></div>');
    await loadCloudDB();
    
    const stores = getStores();
    const user = getCurrentUser();
    const store = stores.find(s => s.name === user.username);
    if (store) {
        store.food_boxes = store.food_boxes.filter(b => b.id !== boxId);
        saveStores(stores);
        await syncToCloud();
        alert('餐盒已成功下架！');
        renderStoreDashboard(user);
    }
    
    const loader = document.getElementById('sync-loader');
    if (loader) loader.remove();
};

window.redeemReward = async function(cost, itemName) {
    const users = getUsers();
    const user = getCurrentUser();
    const dbUser = users.find(u => u.username === user.username);
    
    if (dbUser.points < cost) {
        alert('點數不足！兌換 ' + itemName + ' 需要 ' + cost + ' 點，您目前只有 ' + dbUser.points + ' 點。');
        return;
    }
    
    if (confirm('確定要花費 ' + cost + ' 點兌換「' + itemName + '」嗎？')) {
        dbUser.points -= cost;
        saveUsers(users);
        setCurrentUser(dbUser);
        await saveAndSync();
        alert('兌換成功！已扣除 ' + cost + ' 點。請至對應地點出示畫面領取或使用。');
        if (typeof renderProfile === 'function') renderProfile(getCurrentUser());
    }
};

window.showQRCode = function(orderId) {
    const modal = document.getElementById('qr-modal');
    const orderIdText = document.getElementById('qr-order-id');
    if (modal && orderIdText) {
        orderIdText.textContent = '訂單編號: #' + orderId.slice(-6);
        modal.classList.add('active');
    }
};
