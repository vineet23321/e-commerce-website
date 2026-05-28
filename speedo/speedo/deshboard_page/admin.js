// Utility functions
function formatCurrency(amount) {
    return '₹' + amount.toFixed(2);
}

function formatDate(dateString) {
    return new Date(dateString).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
}

// Load user data from localStorage
function loadUserData() {
    return {
        currentUser: JSON.parse(localStorage.getItem('currentUser')) || null,
        orders: JSON.parse(localStorage.getItem('orders')) || [],
        walletData: JSON.parse(localStorage.getItem('walletData')) || { balance: 0, transactions: [] },
        addresses: JSON.parse(localStorage.getItem('userAddresses')) || [],
        users: JSON.parse(localStorage.getItem('users')) || []
    };
}

// Initialize charts
function initializeCharts() {
    const { orders, users } = loadUserData();
    const events = JSON.parse(localStorage.getItem('analyticsEvents') || '[]');

    // Helpers
    const toDay = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
    const fmtDay = (d) => d.toISOString().slice(0,10);
    const sum = (arr) => arr.reduce((a,b)=>a+b,0);

    // Build daily series for last 60 days
    const today = toDay(new Date());
    const days = [...Array(60)].map((_,i)=>{
        const d = new Date(today); d.setDate(d.getDate() - (59 - i)); return d;
    });
    const dailyRevenue = Object.fromEntries(days.map(d=>[fmtDay(d),0]));
    const dailyOrders = Object.fromEntries(days.map(d=>[fmtDay(d),0]));
    const paymentMethodCounts = {};

    orders.forEach(o=>{
        const key = fmtDay(new Date(o.date));
        const total = typeof o.total === 'string' ? parseFloat(String(o.total).replace(/[^0-9.]/g,'')) : (o.total||0);
        if (dailyRevenue[key] !== undefined) dailyRevenue[key]+= total;
        if (dailyOrders[key] !== undefined) dailyOrders[key]+= 1;
        const pm = o.paymentMethod || 'Unknown';
        paymentMethodCounts[pm] = (paymentMethodCounts[pm]||0)+1;
    });

    const labels = days.map(fmtDay);
    const revSeries = labels.map(l=>dailyRevenue[l]);
    const ordSeries = labels.map(l=>dailyOrders[l]);
    const ma7 = revSeries.map((_,i)=>{
        const start = Math.max(0,i-6); const window = revSeries.slice(start,i+1); return window.length? sum(window)/window.length : 0;
    });

    // Revenue & Orders line with MA7
    const roCtx = document.getElementById('revenueOrdersChart').getContext('2d');
    new Chart(roCtx, {
        type: 'line',
        data: {
            labels,
            datasets: [
                { label:'Revenue', data: revSeries, borderColor:'#4F46E5', backgroundColor:'rgba(79,70,229,0.08)', tension:.2, fill:true },
                { label:'Orders', data: ordSeries, borderColor:'#10B981', tension:.2, yAxisID:'y1' },
                { label:'MA7', data: ma7, borderColor:'#F59E0B', borderDash:[4,4], tension:.2 }
            ]
        },
        options: { responsive:true, maintainAspectRatio:false, scales:{ y:{ beginAtZero:true }, y1:{ beginAtZero:true, position:'right', grid:{ display:false } } } }
    });

    // Sparklines for KPI tiles
    function spark(ctxId, values, color){
        const ctx = document.getElementById(ctxId).getContext('2d');
        new Chart(ctx,{type:'line',data:{labels:values.map((_,i)=>i),datasets:[{data:values,borderColor:color,pointRadius:0,tension:.3}]},options:{plugins:{legend:{display:false}},scales:{x:{display:false},y:{display:false}},elements:{line:{borderWidth:2}},responsive:true,maintainAspectRatio:false}});
    }
    spark('revenueSpark', revSeries.slice(-14), '#4F46E5');
    spark('ordersSpark', ordSeries.slice(-14), '#10B981');
    spark('usersSpark', labels.slice(-14).map(()=>users.length||0), '#64748B');
    spark('convSpark', labels.slice(-14).map((_,i)=> ordSeries[i]? Math.min(100, (ordSeries[i]/Math.max(1,events.filter(e=>e.type==='product_view').length))*100):0), '#F59E0B');

    // Payment method share pie
    const pieCtx = document.getElementById('paymentPie').getContext('2d');
    new Chart(pieCtx,{type:'pie',data:{labels:Object.keys(paymentMethodCounts),datasets:[{data:Object.values(paymentMethodCounts),backgroundColor:['#4F46E5','#10B981','#F59E0B','#EF4444','#64748B']} ]},options:{responsive:true,maintainAspectRatio:false}});

    // Product revenue bar
    const productMap = new Map();
    orders.forEach(o=>{ (o.items||[]).forEach(it=>{ const rev = it.price*it.quantity; productMap.set(it.name,(productMap.get(it.name)||0)+rev); }); });
    const topProducts = Array.from(productMap.entries()).sort((a,b)=>b[1]-a[1]).slice(0,10);
    const barCtx = document.getElementById('productBar').getContext('2d');
    new Chart(barCtx,{type:'bar',data:{labels:topProducts.map(x=>x[0]),datasets:[{label:'Revenue',data:topProducts.map(x=>x[1]),backgroundColor:'#4F46E5'}]},options:{responsive:true,maintainAspectRatio:false,plugins:{legend:{display:false}},scales:{y:{beginAtZero:true}}}});

    // Funnel from events
    const views = events.filter(e=>e.type==='product_view').length;
    const atc = events.filter(e=>e.type==='add_to_cart').length;
    const paid = orders.length;
    const funnelCtx = document.getElementById('funnelChart').getContext('2d');
    new Chart(funnelCtx,{type:'bar',data:{labels:['Views','Add to Cart','Paid'],datasets:[{data:[views,atc,paid],backgroundColor:['#64748B','#10B981','#4F46E5']} ]},options:{responsive:true,maintainAspectRatio:false,plugins:{legend:{display:false}},scales:{y:{beginAtZero:true}}}});

    // New vs returning customers trend
    const firstOrderByUser = new Map();
    orders.forEach(o=>{ const id = o.userId||o.userName||'Guest'; const d = new Date(o.date); if(!firstOrderByUser.has(id) || d<firstOrderByUser.get(id)) firstOrderByUser.set(id,d); });
    const newSeries = labels.map(l=>0), retSeries = labels.map(l=>0);
    orders.forEach(o=>{ const id = o.userId||o.userName||'Guest'; const key = fmtDay(new Date(o.date)); const idx = labels.indexOf(key); if(idx>=0){ if (fmtDay(firstOrderByUser.get(id))===key) newSeries[idx]++; else retSeries[idx]++; }});
    const nrCtx = document.getElementById('newReturningChart').getContext('2d');
    new Chart(nrCtx,{type:'line',data:{labels,datasets:[{label:'New',data:newSeries,borderColor:'#4F46E5',tension:.2},{label:'Returning',data:retSeries,borderColor:'#10B981',tension:.2}]},options:{responsive:true,maintainAspectRatio:false}});

    // High-value buyers (RFM-lite by Monetary)
    const spendByUser = new Map();
    orders.forEach(o=>{ const id = o.userId||o.userName||'Guest'; const total= typeof o.total==='string'? parseFloat(String(o.total).replace(/[^0-9.]/g,'')) : (o.total||0); spendByUser.set(id,(spendByUser.get(id)||0)+total); });
    const high = Array.from(spendByUser.entries()).sort((a,b)=>b[1]-a[1]).slice(0,10);
    const list = document.getElementById('highValueList');
    if (list) list.innerHTML = high.map(([id,val])=>`<li><strong>${id}</strong> — ₹${val.toFixed(2)}</li>`).join('');
}

// Update overview statistics
function updateOverviewStats() {
    const { orders, users } = loadUserData();
    
    // Calculate total revenue from all orders
    const totalRevenue = orders.reduce((sum, order) => {
        const total = typeof order.total === 'string'
            ? parseFloat(order.total.replace(/[^0-9.-]+/g, ""))
            : order.total;
        return sum + (total || 0);
    }, 0);

    // Calculate completed orders
    const completedOrders = orders.filter(o => o.status === 'Delivered').length;
    const completionRate = orders.length ? (completedOrders / orders.length) * 100 : 0;

    // Update DOM elements
    document.getElementById('totalOrders').textContent = orders.length;
    document.getElementById('totalRevenue').textContent = '₹' + totalRevenue.toFixed(2);
    document.getElementById('totalUsers').textContent = users.length;
    document.getElementById('growthRate').textContent = completionRate.toFixed(1) + '%';
}

// Load and display orders
function loadOrders() {
    const { orders } = loadUserData();
    const ordersTable = document.querySelector('#recentOrdersTable tbody');

    if (!ordersTable) return;

    if (orders.length === 0) {
        ordersTable.innerHTML = '<tr><td colspan="6" class="no-orders">No orders found</td></tr>';
        return;
    }

    const sortedOrders = [...orders].sort((a, b) => new Date(b.date) - new Date(a.date));

    ordersTable.innerHTML = sortedOrders.map(order => {
        const itemsList = order.items.map(item => `
            <div class="item-row">
                <span>${item.name}</span>
                <span>Qty: ${item.quantity}</span>
                <span>₹${(item.price * item.quantity).toFixed(2)}</span>
            </div>
        `).join('');

        return `
            <tr>
                <td>
                    <div class="order-info">
                        <span class="order-id">Order #${order.id}</span>
                        <span class="order-date">${formatDate(order.date)}</span>
                        <span class="status-badge ${order.status.toLowerCase()}">${order.status}</span>
                    </div>
                </td>
                <td>
                    <div class="order-items">
                        ${itemsList}
                    </div>
                </td>
                <td>₹${order.total.toFixed(2)}</td>
                <td>
                    <div class="order-summary">
                        <span><i class="fas fa-map-marker-alt"></i> ${order.shippingAddress}</span>
                        <span class="payment-method"><i class="fas fa-credit-card"></i> ${order.paymentMethod}</span>
                    </div>
                </td>
                <td>
                    <div class="order-actions">
                        <button class="action-btn view-btn" onclick="viewOrder('${order.id}')" title="View Details">
                            <i class="fas fa-eye"></i>
                        </button>
                        <button class="action-btn edit-btn" onclick="editOrder('${order.id}')" title="Edit Order">
                            <i class="fas fa-edit"></i>
                        </button>
                        <button class="action-btn delete-btn" onclick="deleteOrder('${order.id}')" title="Delete Order">
                            <i class="fas fa-trash-alt"></i>
                        </button>
                    </div>
                </td>
            </tr>
        `;
    }).join('');

    // Setup search functionality
    const searchInput = document.querySelector('#orders .search-bar input');
    if (searchInput) {
        searchInput.addEventListener('input', (e) => {
            const searchTerm = e.target.value.toLowerCase();
            const rows = ordersTable.querySelectorAll('tr');
            rows.forEach(row => {
                const text = row.textContent.toLowerCase();
                row.style.display = text.includes(searchTerm) ? '' : 'none';
            });
        });
        // Enter key support for search
        searchInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                e.preventDefault();
                searchInput.blur();
            }
        });
    }
}

// View order details
function viewOrder(orderId) {
    const { orders } = loadUserData();
    const order = orders.find(o => o.id === orderId);
    if (!order) return;

    const modal = document.createElement('div');
    modal.className = 'modal';
    modal.innerHTML = `
        <div class="modal-content">
            <span class="close-modal">&times;</span>
            <h2>Order Details</h2>
            <div class="order-info">
                <p><strong>Order ID:</strong> ${order.id}</p>
                <p><strong>Date:</strong> ${formatDate(order.date)}</p>
                <p><strong>Status:</strong> <span class="status-badge ${order.status.toLowerCase()}">${order.status}</span></p>
                <p><strong>Total:</strong> ₹${order.total.toFixed(2)}</p>
                <p><strong>Payment Method:</strong> ${order.paymentMethod}</p>
                <p><strong>Shipping Address:</strong> ${order.shippingAddress}</p>
                <p><strong>Tracking Number:</strong> ${order.trackingNumber || 'Not assigned'}</p>
            </div>
            <div class="order-items">
                <h3>Items</h3>
                <table>
                    <thead>
                        <tr>
                            <th>Item</th>
                            <th>Quantity</th>
                            <th>Price</th>
                            <th>Total</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${order.items.map(item => `
                            <tr>
                                <td>${item.name}</td>
                                <td>${item.quantity}</td>
                                <td>₹${item.price.toFixed(2)}</td>
                                <td>₹${(item.price * item.quantity).toFixed(2)}</td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            </div>
        </div>
    `;

    document.body.appendChild(modal);
    setupModalClose(modal);
}

// Edit order details
function editOrder(orderId) {
    const { orders } = loadUserData();
    const order = orders.find(o => o.id === orderId);
    if (!order) return;

    const modal = document.createElement('div');
    modal.className = 'modal';
    modal.innerHTML = `
        <div class="modal-content">
            <span class="close-modal">&times;</span>
            <h2>Edit Order</h2>
            <div class="order-edit-form">
                <div class="form-group">
                    <label>Order Status:</label>
                    <select id="orderStatus">
                        <option value="Processing" ${order.status === 'Processing' ? 'selected' : ''}>Processing</option>
                        <option value="Shipped" ${order.status === 'Shipped' ? 'selected' : ''}>Shipped</option>
                        <option value="Delivered" ${order.status === 'Delivered' ? 'selected' : ''}>Delivered</option>
                        <option value="Cancelled" ${order.status === 'Cancelled' ? 'selected' : ''}>Cancelled</option>
                </select>
                </div>
                <div class="form-group">
                    <label>Tracking Number:</label>
                    <input type="text" id="trackingNumber" value="${order.trackingNumber || ''}" placeholder="Enter tracking number">
                </div>
                <div class="form-actions">
                    <button class="save-btn" onclick="saveOrderChanges('${orderId}')">Save Changes</button>
                    <button class="cancel-btn" onclick="closeModal()">Cancel</button>
                </div>
            </div>
        </div>
    `;

    document.body.appendChild(modal);
    setupModalClose(modal);

    // Enter key support for edit order form
    const orderStatusSelect = document.getElementById('orderStatus');
    const trackingNumberInput = document.getElementById('trackingNumber');
    
    if (orderStatusSelect) {
        orderStatusSelect.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                e.preventDefault();
                trackingNumberInput?.focus();
            }
        });
    }
    
    if (trackingNumberInput) {
        trackingNumberInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                e.preventDefault();
                saveOrderChanges(orderId);
            }
        });
    }
}

// Save order changes
function saveOrderChanges(orderId) {
    const newStatus = document.getElementById('orderStatus').value;
    const trackingNumber = document.getElementById('trackingNumber').value;
    
    const orders = JSON.parse(localStorage.getItem('orders')) || [];
    const orderIndex = orders.findIndex(order => order.id === orderId);
    
    if (orderIndex !== -1) {
        orders[orderIndex].status = newStatus;
        orders[orderIndex].trackingNumber = trackingNumber;
        localStorage.setItem('orders', JSON.stringify(orders));
        closeModal();
        loadOrders();
        updateOverviewStats();
        showMessage('Order updated successfully');
    }
}

// Show message to admin
function showMessage(message) {
    const messageDiv = document.createElement('div');
    messageDiv.className = 'admin-message';
    messageDiv.textContent = message;
    document.body.appendChild(messageDiv);
    
    setTimeout(() => {
        messageDiv.remove();
    }, 3000);
}

// Close modal
function closeModal() {
    const modal = document.querySelector('.modal');
    if (modal) {
        modal.remove();
    }
}

// Setup modal close functionality
function setupModalClose(modal) {
    const closeBtn = modal.querySelector('.close-modal');
    closeBtn.onclick = () => modal.remove();
    
    window.onclick = (event) => {
        if (event.target === modal) {
            modal.remove();
        }
    };

    // Escape key to close modal
    const escapeHandler = (e) => {
        if (e.key === 'Escape' && document.body.contains(modal)) {
            modal.remove();
            document.removeEventListener('keydown', escapeHandler);
        }
    };
    document.addEventListener('keydown', escapeHandler);
}

// Load and display users
function loadUsers() {
    const { users, orders } = loadUserData();
    const usersTable = document.querySelector('#usersTable tbody');

    if (!usersTable) return;

    if (users.length === 0) {
        usersTable.innerHTML = '<tr><td colspan="4" class="no-users">No users found</td></tr>';
        return;
    }

    usersTable.innerHTML = users.map(user => {
        return `
            <tr>
                <td>
                    <div class="user-info">
                        <span class="user-name">${user.userName || 'N/A'}</span>
                        <span class="user-age"><i class="fas fa-birthday-cake"></i> Age: ${user.userAge || 'N/A'}</span>
                    </div>
                </td>
                <td>
                    <div class="user-phone">
                        <i class="fas fa-id-card"></i> ${user.userId || user.mobile || 'N/A'}
                    </div>
                </td>
                <td>${formatDate(user.createdAt || new Date().toISOString())}</td>
                <td>
                    <div class="user-actions">
                        <button class="action-btn view-btn" onclick="viewUser('${user.userId || user.mobile}')" title="View Details">
                            <i class="fas fa-eye"></i>
                        </button>
                        <button class="action-btn edit-btn" onclick="editUser('${user.userId || user.mobile}')" title="Edit User">
                            <i class="fas fa-edit"></i>
                        </button>
                        <button class="action-btn delete-btn" onclick="deleteUser('${user.userId || user.mobile}')" title="Delete User">
                            <i class="fas fa-trash"></i>
                        </button>
                    </div>
                </td>
            </tr>
        `;
    }).join('');

    // Setup search functionality
    const searchInput = document.querySelector('#users .search-bar input');
    if (searchInput) {
        searchInput.addEventListener('input', (e) => {
            const searchTerm = e.target.value.toLowerCase();
            const rows = usersTable.querySelectorAll('tr');
            rows.forEach(row => {
                const text = row.textContent.toLowerCase();
                row.style.display = text.includes(searchTerm) ? '' : 'none';
            });
        });
        // Enter key support for search
        searchInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                e.preventDefault();
                searchInput.blur();
            }
        });
    }
}

// View user details
function viewUser(userIdentifier) {
    const { users, orders } = loadUserData();
    const user = users.find(u => u.userId === userIdentifier || u.mobile === userIdentifier);
    if (!user) return;

    // Calculate user's orders and total amount
    const userOrders = orders.filter(order => order.userId === user.mobile || order.userName === user.userName);
    const totalAmount = userOrders.reduce((sum, order) => {
        const total = typeof order.total === 'string'
            ? parseFloat(order.total.replace(/[^0-9.-]+/g, ""))
            : order.total;
        return sum + (total || 0);
    }, 0);

    // Calculate orders by status
    const ordersByStatus = userOrders.reduce((acc, order) => {
        acc[order.status] = (acc[order.status] || 0) + 1;
        return acc;
    }, {});

    const modal = document.createElement('div');
    modal.className = 'modal';
    modal.innerHTML = `
        <div class="modal-content">
            <span class="close-modal">&times;</span>
            <h2>User Details</h2>
            <div class="user-details">
                <div class="detail-group">
                    <h3>Personal Information</h3>
                    <p><strong>Name:</strong> ${user.userName || 'N/A'}</p>
                    <p><strong>User ID:</strong> ${user.userId || user.mobile || 'N/A'}</p>
                    <p><strong>Age:</strong> ${user.userAge || 'N/A'}</p>
                    <p><strong>Join Date:</strong> ${formatDate(user.createdAt || new Date().toISOString())}</p>
                </div>
                <div class="detail-group">
                    <h3>Order Statistics</h3>
                    <div class="stats-grid">
                        <div class="stat-card">
                            <i class="fas fa-shopping-cart"></i>
                            <div class="stat-info">
                                <span class="stat-label">Total Orders</span>
                                <span class="stat-value">${userOrders.length}</span>
                            </div>
                        </div>
                        <div class="stat-card">
                            <i class="fas fa-dollar-sign"></i>
                            <div class="stat-info">
                                <span class="stat-label">Total Spent</span>
                                <span class="stat-value">${formatCurrency(totalAmount)}</span>
                            </div>
                        </div>
                        <div class="stat-card">
                            <i class="fas fa-wallet"></i>
                            <div class="stat-info">
                                <span class="stat-label">Wallet Balance</span>
                                <span class="stat-value">${formatCurrency(user.walletBalance || 0)}</span>
                            </div>
                        </div>
                    </div>
                    <div class="order-status-breakdown">
                        <h4>Orders by Status</h4>
                        <div class="status-grid">
                            ${Object.entries(ordersByStatus).map(([status, count]) => `
                                <div class="status-item">
                                    <span class="status-badge ${status.toLowerCase()}">${status}</span>
                                    <span class="status-count">${count} orders</span>
                                </div>
                            `).join('')}
                        </div>
                    </div>
                </div>
                <div class="detail-group">
                    <h3>Recent Orders</h3>
                    ${userOrders.length > 0 ? `
                        <div class="recent-orders">
                            ${userOrders.slice(0, 5).map(order => `
                                <div class="order-card">
                                    <div class="order-header">
                                        <span class="order-id">Order #${order.id}</span>
                                        <span class="status-badge ${order.status.toLowerCase()}">${order.status}</span>
                                    </div>
                                    <div class="order-details">
                                        <p><strong>Date:</strong> ${formatDate(order.date)}</p>
                                        <p><strong>Total:</strong> ${formatCurrency(order.total)}</p>
                                        <p><strong>Items:</strong> ${order.items.length}</p>
                                    </div>
                                </div>
                            `).join('')}
                        </div>
                    ` : '<p class="no-orders">No orders found</p>'}
                </div>
            </div>
        </div>
    `;

    document.body.appendChild(modal);
    setupModalClose(modal);
}

// Edit user details
function editUser(userIdentifier) {
    const { users } = loadUserData();
    const user = users.find(u => u.userId === userIdentifier || u.mobile === userIdentifier);
    if (!user) return;

    const modal = document.createElement('div');
    modal.className = 'modal';
    modal.innerHTML = `
        <div class="modal-content">
            <span class="close-modal">&times;</span>
            <h2>Edit User</h2>
            <div class="user-edit-form">
                <div class="form-group">
                    <label>Name:</label>
                    <input type="text" id="userName" value="${user.userName || ''}" placeholder="Enter name">
                </div>
                <div class="form-group">
                    <label>Age:</label>
                    <input type="number" id="userAge" value="${user.userAge || ''}" placeholder="Enter age">
                </div>
                <div class="form-group">
                    <label>Wallet Balance:</label>
                    <input type="number" id="userBalance" value="${user.walletBalance || 0}" step="0.01">
                </div>
                <div class="form-actions">
                    <button class="save-btn" onclick="saveUserChanges('${userMobile}')">Save Changes</button>
                    <button class="cancel-btn" onclick="closeModal()">Cancel</button>
                </div>
            </div>
        </div>
    `;

    document.body.appendChild(modal);
    setupModalClose(modal);

    // Enter key support for edit user form
    const userNameInput = document.getElementById('userName');
    const userAgeInput = document.getElementById('userAge');
    const userBalanceInput = document.getElementById('userBalance');
    
    if (userNameInput) {
        userNameInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                e.preventDefault();
                userAgeInput?.focus();
            }
        });
    }
    
    if (userAgeInput) {
        userAgeInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                e.preventDefault();
                userBalanceInput?.focus();
            }
        });
    }
    
    if (userBalanceInput) {
        userBalanceInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                e.preventDefault();
                saveUserChanges(userMobile);
            }
        });
    }
}

// Save user changes
function saveUserChanges(userIdentifier) {
    const name = document.getElementById('userName').value;
    const age = document.getElementById('userAge').value;
    const balance = parseFloat(document.getElementById('userBalance').value);

    const users = JSON.parse(localStorage.getItem('users')) || [];
    const userIndex = users.findIndex(u => u.userId === userIdentifier || u.mobile === userIdentifier);

    if (userIndex !== -1) {
        users[userIndex] = {
            ...users[userIndex],
            userName: name,
            userAge: age,
            walletBalance: balance
        };
        localStorage.setItem('users', JSON.stringify(users));
        closeModal();
        loadUsers();
        showMessage('User updated successfully');
    }
}

// Delete user
function deleteUser(userIdentifier) {
    if (!confirm('Are you sure you want to delete this user? This action cannot be undone and will also delete all associated orders.')) {
        return;
    }

    const users = JSON.parse(localStorage.getItem('users')) || [];
    const userIndex = users.findIndex(u => u.userId === userIdentifier || u.mobile === userIdentifier);

    if (userIndex !== -1) {
        const deletedUser = users.splice(userIndex, 1)[0];
        localStorage.setItem('users', JSON.stringify(users));

        // Remove associated orders
        const orders = JSON.parse(localStorage.getItem('orders')) || [];
        const filteredOrders = orders.filter(order =>
            !(order.userId === userIdentifier ||
              order.userId === deletedUser.mobile ||
              order.userName === deletedUser.userName)
        );

        if (filteredOrders.length !== orders.length) {
            localStorage.setItem('orders', JSON.stringify(filteredOrders));
        }

        // Also remove from currentUser if it's the logged-in user
        const currentUser = JSON.parse(localStorage.getItem('currentUser'));
        if (currentUser && (currentUser.userId === userIdentifier || currentUser.mobile === userIdentifier)) {
            localStorage.removeItem('currentUser');
        }

        loadUsers();
        showMessage(`User "${deletedUser.userName || deletedUser.userId || deletedUser.mobile}" and all associated data have been deleted successfully`);
    }
}

// Clear all users and associated data
function clearAllUsers() {
    if (!confirm('⚠️ WARNING: This will permanently delete ALL users and their associated orders. This action CANNOT be undone. Are you absolutely sure?')) {
        return;
    }

    if (!confirm('This is your final confirmation. All user data will be permanently deleted. Continue?')) {
        return;
    }

    try {
        // Clear users
        localStorage.setItem('users', JSON.stringify([]));

        // Clear orders
        localStorage.setItem('orders', JSON.stringify([]));

        // Clear current user session
        localStorage.removeItem('currentUser');

        // Clear wallet data
        localStorage.setItem('walletData', JSON.stringify({ balance: 0, transactions: [] }));

        // Clear user addresses
        localStorage.setItem('userAddresses', JSON.stringify([]));

        // Reload the users table
        loadUsers();

        showMessage('All user data has been permanently deleted from the system');
    } catch (error) {
        console.error('Error clearing user data:', error);
        showMessage('Error clearing user data. Please try again.', false);
    }
}

// Load and display products
function loadProducts() {
    const { orders } = loadUserData();
    const productsTable = document.querySelector('#productsTable tbody');

    if (!productsTable) return;

    // Create a map to store product statistics
    const productStats = new Map();

    // Process all orders to gather product statistics
    orders.forEach(order => {
        order.items.forEach(item => {
            if (!productStats.has(item.name)) {
                productStats.set(item.name, {
                    totalOrders: 0,
                    completedOrders: 0,
                    cancelledOrders: 0
                });
            }

            const stats = productStats.get(item.name);
            stats.totalOrders += item.quantity;

            if (order.status === 'Delivered') {
                stats.completedOrders += item.quantity;
            } else if (order.status === 'Cancelled') {
                stats.cancelledOrders += item.quantity;
            }
        });
    });

    if (productStats.size === 0) {
        productsTable.innerHTML = '<tr><td colspan="6" class="no-products">No products found</td></tr>';
        return;
    }

    // Convert Map to Array and sort by total orders
    const sortedProducts = Array.from(productStats.entries())
        .sort((a, b) => b[1].totalOrders - a[1].totalOrders);

    productsTable.innerHTML = sortedProducts.map(([productName, stats]) => {
        const successRate = stats.totalOrders > 0 
            ? ((stats.completedOrders / stats.totalOrders) * 100).toFixed(1) 
            : 0;

        return `
            <tr>
                <td>
                    <div class="product-info">
                        <span class="product-name">${productName}</span>
                    </div>
                </td>
                <td>${stats.totalOrders}</td>
                <td>${stats.completedOrders}</td>
                <td>${stats.cancelledOrders}</td>
                <td>
                    <div class="success-rate">
                        <span class="rate-value">${successRate}%</span>
                        <div class="progress-bar">
                            <div class="progress" style="width: ${successRate}%"></div>
                        </div>
                    </div>
                </td>
                <td>
                    <button class="action-btn delete-btn" data-product-name="${productName.replace(/"/g, '&quot;')}" onclick="deleteProductFromTable(this)" title="Delete Product">
                        <i class="fas fa-trash-alt"></i>
                    </button>
                </td>
            </tr>
        `;
    }).join('');

    // Setup search functionality
    const searchInput = document.querySelector('#products .search-bar input');
    if (searchInput) {
        searchInput.addEventListener('input', (e) => {
            const searchTerm = e.target.value.toLowerCase();
            const rows = productsTable.querySelectorAll('tr');
            rows.forEach(row => {
                const text = row.textContent.toLowerCase();
                row.style.display = text.includes(searchTerm) ? '' : 'none';
            });
        });
        // Enter key support for search
        searchInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                e.preventDefault();
                searchInput.blur();
            }
        });
    }
}

// Handle section navigation
function handleSectionNavigation(section) {
    // Hide all sections
    document.querySelectorAll('.content-section').forEach(s => s.classList.remove('active'));
    
    // Show selected section
    document.getElementById(section).classList.add('active');
    
    // Update navigation active state
    document.querySelectorAll('.nav-links li').forEach(li => {
        li.classList.toggle('active', li.getAttribute('data-section') === section);
    });

    // Reload data for specific sections
    if (section === 'orders') {
        loadOrders();
    } else if (section === 'overview') {
        updateOverviewStats();
        initializeCharts();
    } else if (section === 'users') {
        loadUsers();
    } else if (section === 'products') {
        loadProducts();
    } else if (section === 'feedback') {
        loadFeedbacks();
    }
}

// Initialize admin dashboard
document.addEventListener('DOMContentLoaded', () => {
    // Initialize all sections
    updateOverviewStats();
    initializeCharts();
    loadOrders();
    
    // Setup navigation
    const navLinks = document.querySelectorAll('.nav-links li');
    navLinks.forEach(link => {
        link.addEventListener('click', () => {
            const section = link.getAttribute('data-section');
            handleSectionNavigation(section);
        });
    });

    // Show orders section by default
    handleSectionNavigation('orders');
});
// Load and display feedbacks
function loadFeedbacks() {
    const tableBody = document.querySelector('#feedbackTable tbody');
    if (!tableBody) return;

    let feedbacks = [];
    try {
        feedbacks = JSON.parse(localStorage.getItem('paymentFeedback') || '[]');
    } catch (e) {
        feedbacks = [];
    }
    
    // Also load product feedback from product detail pages
    try {
        const allKeys = Object.keys(localStorage);
        allKeys.forEach(key => {
            if (key.startsWith('productFeedback:')) {
                const productName = key.replace('productFeedback:', '');
                const productFeedbacks = JSON.parse(localStorage.getItem(key) || '[]');
                productFeedbacks.forEach(pf => {
                    feedbacks.push({
                        ...pf,
                        productName: productName,
                        source: 'product',
                        storageKey: key
                    });
                });
            }
        });
    } catch (e) {
        console.error('Error loading product feedback:', e);
    }

    if (!Array.isArray(feedbacks) || feedbacks.length === 0) {
        tableBody.innerHTML = '<tr><td colspan="6" class="no-feedback">No feedback found</td></tr>';
        return;
    }

    // Sort newest first and preserve original index and source info
    const sorted = feedbacks
        .map((f, idx) => ({
            ...f, 
            _originalIdx: idx,
            _isProductFeedback: f.source === 'product',
            _storageKey: f.storageKey || null
        }))
        .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));

    tableBody.innerHTML = sorted.map((f, index) => {
        const stars = '★★★★★'.slice(0, f.rating);
        const empty = '☆☆☆☆☆'.slice(f.rating);
        const safeComment = (f.comment || '').replace(/</g,'&lt;').replace(/>/g,'&gt;');
        const customer = (f.customerName || f.userName || 'Unknown');
        // Get product name from items, orderId, or productName field
        let productNames = '';
        if (f.productName) {
            // Product feedback from product detail page
            productNames = `<strong>${f.productName}</strong>`;
        } else if (Array.isArray(f.items) && f.items.length) {
            productNames = f.items.map(it => `<strong>${it.name}</strong>${it.quantity?` (x${it.quantity})`:''}`).join(', ');
        } else if (f.orderId) {
            // Try to get product name from order
            const orders = JSON.parse(localStorage.getItem('orders') || '[]');
            const order = orders.find(o => o.id === f.orderId);
            if (order && order.items && order.items.length) {
                productNames = order.items.map(it => `<strong>${it.name}</strong>`).join(', ');
            } else {
                productNames = '<span class="muted">(not captured)</span>';
            }
        } else {
            productNames = '<span class="muted">(not captured)</span>';
        }
        // Create unique identifier for deletion - use base64 encoding to avoid escaping issues
        const deleteData = {
            idx: f._originalIdx,
            isProduct: f._isProductFeedback || false,
            storageKey: f._storageKey || null,
            timestamp: f.timestamp,
            rating: f.rating,
            comment: f.comment || ''
        };
        const deleteId = btoa(JSON.stringify(deleteData));
        return `
            <tr data-feedback-id="${deleteId}">
                <td>${formatDate(f.timestamp)}</td>
                <td>${customer}</td>
                <td>${productNames}</td>
                <td><span class="rating-stars" title="${f.rating} / 5">${stars}${empty}</span></td>
                <td>${safeComment || '<span class="muted">(no comment)</span>'}</td>
                <td>
                    <button class="action-btn delete-btn" data-feedback-id="${deleteId}" onclick="deleteFeedbackFromTable(this)" title="Delete Feedback">
                        <i class="fas fa-trash-alt"></i>
                    </button>
                </td>
            </tr>
        `;
    }).join('');

    // Wire search
    const searchInput = document.querySelector('#feedback .search-bar input');
    if (searchInput) {
        searchInput.oninput = (e) => {
            const q = e.target.value.toLowerCase();
            const rows = tableBody.querySelectorAll('tr');
            rows.forEach(row => {
                const text = row.textContent.toLowerCase();
                row.style.display = text.includes(q) ? '' : 'none';
            });
        };
        // Enter key support for search
        searchInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                e.preventDefault();
                searchInput.blur();
            }
        });
    }
}

// Delete order function
function deleteOrder(orderId) {
    if (!confirm('Are you sure you want to delete this order? This action cannot be undone.')) {
        return;
    }
    
    const orders = JSON.parse(localStorage.getItem('orders') || '[]');
    const orderIndex = orders.findIndex(order => order.id === orderId);
    
    if (orderIndex !== -1) {
        orders.splice(orderIndex, 1);
        localStorage.setItem('orders', JSON.stringify(orders));
        loadOrders();
        updateOverviewStats();
        initializeCharts();
        showMessage('Order deleted successfully');
    } else {
        showMessage('Order not found');
    }
}

// Delete feedback function by button element
function deleteFeedbackFromTable(button) {
    const encodedData = button.getAttribute('data-feedback-id');
    if (!encodedData) {
        showMessage('Error: Feedback data not found');
        return;
    }
    
    if (!confirm('Are you sure you want to delete this feedback? This action cannot be undone.')) {
        return;
    }
    
    try {
        // Decode base64 data
        const dataString = atob(encodedData);
        const data = JSON.parse(dataString);
        
        if (data.isProduct && data.storageKey) {
            // Delete from product feedback storage
            const productFeedbacks = JSON.parse(localStorage.getItem(data.storageKey) || '[]');
            const updatedProductFeedbacks = productFeedbacks.filter(pf => 
                !(pf.timestamp === data.timestamp && 
                  pf.rating === data.rating && 
                  (pf.comment || '') === (data.comment || ''))
            );
            localStorage.setItem(data.storageKey, JSON.stringify(updatedProductFeedbacks));
        } else {
            // Delete from payment feedback
            let paymentFeedbacks = [];
            try {
                paymentFeedbacks = JSON.parse(localStorage.getItem('paymentFeedback') || '[]');
            } catch (e) {
                paymentFeedbacks = [];
            }
            
            const updatedPaymentFeedbacks = paymentFeedbacks.filter((pf, idx) => 
                !(idx === data.idx && 
                  pf.timestamp === data.timestamp && 
                  pf.rating === data.rating && 
                  (pf.comment || '') === (data.comment || ''))
            );
            localStorage.setItem('paymentFeedback', JSON.stringify(updatedPaymentFeedbacks));
        }
        
        loadFeedbacks();
        showMessage('Feedback deleted successfully');
    } catch (e) {
        console.error('Error deleting feedback:', e);
        showMessage('Error deleting feedback');
    }
}

// Delete product function - removes product from orders but keeps order history
function deleteProductFromTable(button) {
    const productName = button.getAttribute('data-product-name');
    if (!productName) {
        showMessage('Error: Product name not found');
        return;
    }
    
    if (!confirm(`Are you sure you want to remove product "${productName}" from all orders? This will update order totals. This action cannot be undone.`)) {
        return;
    }
    
    const orders = JSON.parse(localStorage.getItem('orders') || '[]');
    let ordersUpdated = 0;
    
    // Remove the product from orders (not the entire order)
    const updatedOrders = orders.map(order => {
        const hasProduct = order.items.some(item => item.name === productName);
        if (!hasProduct) {
            return order; // Keep order as is if it doesn't have this product
        }
        
        const updatedItems = order.items.filter(item => item.name !== productName);
        if (updatedItems.length === 0) {
            // If order has no items left, remove the entire order
            ordersUpdated++;
            return null;
        }
        // Recalculate order total
        const newTotal = updatedItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);
        ordersUpdated++;
        return {
            ...order,
            items: updatedItems,
            total: newTotal
        };
    }).filter(order => order !== null); // Remove null orders
    
    localStorage.setItem('orders', JSON.stringify(updatedOrders));
    loadProducts();
    loadOrders();
    updateOverviewStats();
    initializeCharts();
    showMessage(`Product "${productName}" removed from ${ordersUpdated} order(s) successfully`);
}

// Reset overview data function
function resetOverviewData() {
    if (!confirm('Are you sure you want to reset all overview data? This will delete:\n\n- All orders\n- All feedback\n- All analytics events\n- All product feedback\n\nThis action CANNOT be undone. Continue?')) {
        return;
    }
    
    // Double confirmation
    if (!confirm('This will permanently delete all data. Are you absolutely sure?')) {
        return;
    }
    
    try {
        // Clear orders
        localStorage.removeItem('orders');
        
        // Clear payment feedback
        localStorage.removeItem('paymentFeedback');
        
        // Clear analytics events
        localStorage.removeItem('analyticsEvents');
        
        // Clear all product feedback
        const allKeys = Object.keys(localStorage);
        allKeys.forEach(key => {
            if (key.startsWith('productFeedback:')) {
                localStorage.removeItem(key);
            }
        });
        
        // Refresh all sections
        loadOrders();
        loadFeedbacks();
        loadProducts();
        updateOverviewStats();
        initializeCharts();
        
        showMessage('Overview data has been reset successfully. All data has been cleared.');
    } catch (e) {
        console.error('Error resetting overview data:', e);
        showMessage('Error resetting overview data');
    }
}

// Handle logout
function handleLogout() {
    window.location.href = '../first_page/first_page.html';
}
