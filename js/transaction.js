// 交易管理模块
class TransactionManager {
    constructor() {
        this.transactions = this.loadTransactions();
    }

    loadTransactions() {
        const savedTransactions = localStorage.getItem('transactions');
        if (savedTransactions) {
            return JSON.parse(savedTransactions);
        }
        
        // 初始化一些默认交易数据
        const defaultTransactions = [
            {
                id: 1,
                bookId: 1,
                bookName: '高等数学（上册）',
                bookImage: 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=400&h=300&fit=crop',
                buyerId: 2,
                buyerName: '李四',
                buyerAvatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100&h=100&fit=crop&crop=face',
                sellerId: 1,
                sellerName: '张三',
                sellerAvatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&h=100&fit=crop&crop=face',
                price: 35.00,
                status: 0, // 0: 待交易, 1: 交易中, 2: 交易完成, 3: 交易取消
                paymentMethod: 'wechat', // wechat, alipay, cash
                transactionTime: null,
                completionTime: null,
                notes: '',
                createTime: '2024-01-15T15:30:00Z',
                updateTime: '2024-01-15T15:30:00Z'
            },
            {
                id: 2,
                bookId: 3,
                bookName: '数据结构',
                bookImage: 'https://images.unsplash.com/photo-1515378960530-7c0da6231fb1?w=400&h=300&fit=crop',
                buyerId: 3,
                buyerName: '王五',
                buyerAvatar: 'https://images.unsplash.com/photo-1494790108755-2616b612b5bc?w=100&h=100&fit=crop&crop=face',
                sellerId: 1,
                sellerName: '张三',
                sellerAvatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&h=100&fit=crop&crop=face',
                price: 42.00,
                status: 1,
                paymentMethod: 'wechat',
                transactionTime: '2024-01-14T10:20:00Z',
                completionTime: null,
                notes: '明天下午见面交易',
                createTime: '2024-01-14T10:20:00Z',
                updateTime: '2024-01-14T10:20:00Z'
            }
        ];
        
        localStorage.setItem('transactions', JSON.stringify(defaultTransactions));
        return defaultTransactions;
    }

    saveTransactions() {
        localStorage.setItem('transactions', JSON.stringify(this.transactions));
    }

    // 创建交易
    createTransaction(bookId, buyerId, sellerId, price) {
        const book = bookManager.getBookDetail(bookId);
        const buyer = this.getUserById(buyerId);
        const seller = this.getUserById(sellerId);
        
        if (!book || !buyer || !seller) {
            throw new Error('创建交易失败：缺少必要信息');
        }

        const transaction = {
            id: Date.now(),
            bookId: bookId,
            bookName: book.bookName,
            bookImage: book.images[0],
            buyerId: buyerId,
            buyerName: buyer.nickname,
            buyerAvatar: buyer.avatar,
            sellerId: sellerId,
            sellerName: seller.nickname,
            sellerAvatar: seller.avatar,
            price: price,
            status: 0,
            paymentMethod: 'wechat',
            transactionTime: null,
            completionTime: null,
            notes: '',
            createTime: new Date().toISOString(),
            updateTime: new Date().toISOString()
        };

        this.transactions.unshift(transaction);
        this.saveTransactions();

        // 更新教材状态为交易中
        bookManager.updateBookStatus(bookId, 1);

        return transaction;
    }

    // 更新交易状态
    updateTransactionStatus(transactionId, status, notes = '') {
        const transaction = this.transactions.find(t => t.id === transactionId);
        if (!transaction) {
            throw new Error('未找到该交易');
        }

        const user = authManager.getCurrentUser();
        if (!user || (user.id !== transaction.buyerId && user.id !== transaction.sellerId)) {
            throw new Error('无权操作该交易');
        }

        const oldStatus = transaction.status;
        transaction.status = status;
        transaction.notes = notes;
        transaction.updateTime = new Date().toISOString();

        if (status === 1) { // 交易中
            transaction.transactionTime = new Date().toISOString();
        } else if (status === 2) { // 交易完成
            transaction.completionTime = new Date().toISOString();
            // 更新教材状态为已完成
            bookManager.updateBookStatus(transaction.bookId, 2);
        } else if (status === 3) { // 交易取消
            // 恢复教材状态为待交易
            bookManager.updateBookStatus(transaction.bookId, 0);
        }

        this.saveTransactions();

        // 发送交易状态变化通知事件
        document.dispatchEvent(new CustomEvent('transactionStatusChanged', {
            detail: { transaction, oldStatus, newStatus: status }
        }));

        return transaction;
    }

    // 获取用户的交易列表
    getUserTransactions(userId, status = null) {
        let transactions = this.transactions.filter(t => 
            t.buyerId === userId || t.sellerId === userId
        );

        if (status !== null) {
            transactions = transactions.filter(t => t.status === status);
        }

        return transactions.sort((a, b) => new Date(b.updateTime) - new Date(a.updateTime));
    }

    // 获取交易详情
    getTransactionDetail(transactionId) {
        return this.transactions.find(t => t.id === transactionId);
    }

    // 获取交易统计
    getTransactionStats(userId) {
        const userTransactions = this.getUserTransactions(userId);
        
        const stats = {
            total: userTransactions.length,
            pending: userTransactions.filter(t => t.status === 0).length,
            trading: userTransactions.filter(t => t.status === 1).length,
            completed: userTransactions.filter(t => t.status === 2).length,
            cancelled: userTransactions.filter(t => t.status === 3).length,
            totalAmount: userTransactions
                .filter(t => t.status === 2)
                .reduce((sum, t) => sum + t.price, 0)
        };

        return stats;
    }

    // 获取状态文本
    getStatusText(status) {
        const statusMap = {
            0: '待交易',
            1: '交易中',
            2: '交易完成',
            3: '交易取消'
        };
        return statusMap[status] || '未知';
    }

    // 获取状态样式类
    getStatusClass(status) {
        const classMap = {
            0: 'status-pending',
            1: 'status-trading',
            2: 'status-completed',
            3: 'status-cancelled'
        };
        return classMap[status] || '';
    }

    // 获取支付方式文本
    getPaymentMethodText(method) {
        const methodMap = {
            wechat: '微信支付',
            alipay: '支付宝',
            cash: '现金支付'
        };
        return methodMap[method] || '未知';
    }

    // 格式化时间
    formatTime(timeString) {
        if (!timeString) return '';
        
        const date = new Date(timeString);
        const now = new Date();
        const diff = now - date;
        
        if (diff < 60000) {
            return '刚刚';
        } else if (diff < 3600000) {
            return Math.floor(diff / 60000) + '分钟前';
        } else if (diff < 86400000) {
            return Math.floor(diff / 3600000) + '小时前';
        } else {
            return date.toLocaleDateString('zh-CN');
        }
    }

    // 获取用户（模拟函数）
    getUserById(userId) {
        const users = JSON.parse(localStorage.getItem('users') || '[]');
        return users.find(u => u.id === userId);
    }
}

// 初始化交易管理器
const transactionManager = new TransactionManager();

// 全局函数
function showTransactions() {
    if (!authManager.isLoggedIn()) {
        showToast('请先登录', 'error');
        showLogin();
        return;
    }
    
    const user = authManager.getCurrentUser();
    const transactions = transactionManager.getUserTransactions(user.id);
    const stats = transactionManager.getTransactionStats(user.id);
    
    // 显示交易页面
    document.querySelector('.main-content').style.display = 'none';
    document.getElementById('myBooksPage').style.display = 'none';
    document.getElementById('myChatsPage').style.display = 'none';
    document.getElementById('transactionsPage').style.display = 'block';
    
    // 显示交易统计
    displayTransactionStats(stats);
    
    // 显示交易列表
    displayTransactions(transactions);
}

function displayTransactionStats(stats) {
    const statsContainer = document.getElementById('transactionStats');
    statsContainer.innerHTML = `
        <div class="stats-grid">
            <div class="stat-card">
                <div class="stat-number">${stats.total}</div>
                <div class="stat-label">总交易数</div>
            </div>
            <div class="stat-card">
                <div class="stat-number">${stats.pending}</div>
                <div class="stat-label">待交易</div>
            </div>
            <div class="stat-card">
                <div class="stat-number">${stats.trading}</div>
                <div class="stat-label">交易中</div>
            </div>
            <div class="stat-card">
                <div class="stat-number">${stats.completed}</div>
                <div class="stat-label">已完成</div>
            </div>
            <div class="stat-card">
                <div class="stat-number">¥${stats.totalAmount.toFixed(2)}</div>
                <div class="stat-label">总交易额</div>
            </div>
        </div>
    `;
}

function displayTransactions(transactions) {
    const container = document.getElementById('transactionsList');
    container.innerHTML = '';
    
    if (transactions.length === 0) {
        container.innerHTML = '<div class="no-transactions">暂无交易记录</div>';
        return;
    }
    
    const currentUser = authManager.getCurrentUser();
    
    transactions.forEach(transaction => {
        const transactionCard = createTransactionCard(transaction, currentUser);
        container.appendChild(transactionCard);
    });
}

function createTransactionCard(transaction, currentUser) {
    const card = document.createElement('div');
    card.className = 'transaction-card fade-in';
    
    const isBuyer = transaction.buyerId === currentUser.id;
    const otherParty = isBuyer ? 
        { name: transaction.sellerName, avatar: transaction.sellerAvatar, role: '卖家' } : 
        { name: transaction.buyerName, avatar: transaction.buyerAvatar, role: '买家' };
    
    card.innerHTML = `
        <div class="transaction-header">
            <div class="transaction-book-info">
                <img src="${transaction.bookImage}" alt="${transaction.bookName}" class="transaction-book-image">
                <div class="transaction-book-details">
                    <h4>${transaction.bookName}</h4>
                    <p class="transaction-price">¥${transaction.price.toFixed(2)}</p>
                </div>
            </div>
            <div class="transaction-status">
                <span class="status-badge ${transactionManager.getStatusClass(transaction.status)}">
                    ${transactionManager.getStatusText(transaction.status)}
                </span>
            </div>
        </div>
        
        <div class="transaction-party">
            <img src="${otherParty.avatar}" alt="${otherParty.name}" class="party-avatar">
            <div class="party-info">
                <p class="party-role">${otherParty.role}</p>
                <p class="party-name">${otherParty.name}</p>
            </div>
        </div>
        
        <div class="transaction-meta">
            <p class="transaction-time">创建时间：${transactionManager.formatTime(transaction.createTime)}</p>
            ${transaction.transactionTime ? 
                `<p class="transaction-time">交易时间：${transactionManager.formatTime(transaction.transactionTime)}</p>` : ''}
            ${transaction.completionTime ? 
                `<p class="transaction-time">完成时间：${transactionManager.formatTime(transaction.completionTime)}</p>` : ''}
            ${transaction.notes ? 
                `<p class="transaction-notes">备注：${transaction.notes}</p>` : ''}
        </div>
        
        <div class="transaction-actions">
            ${transaction.status === 0 ? `
                <button class="btn btn-primary" onclick="startTransaction(${transaction.id})">
                    <i class="ri-hand-coin-line"></i> 开始交易
                </button>
                <button class="btn btn-outline" onclick="cancelTransaction(${transaction.id})">
                    <i class="ri-close-line"></i> 取消交易
                </button>
            ` : ''}
            
            ${transaction.status === 1 ? `
                <button class="btn btn-primary" onclick="completeTransaction(${transaction.id})">
                    <i class="ri-check-line"></i> 完成交易
                </button>
                <button class="btn btn-outline" onclick="cancelTransaction(${transaction.id})">
                    <i class="ri-close-line"></i> 取消交易
                </button>
            ` : ''}
            
            <button class="btn btn-outline" onclick="viewTransactionDetail(${transaction.id})">
                <i class="ri-eye-line"></i> 查看详情
            </button>
            
            <button class="btn btn-outline" onclick="openChatForTransaction(${transaction.id})">
                <i class="ri-message-3-line"></i> 联系对方
            </button>
        </div>
    `;
    
    return card;
}

function startTransaction(transactionId) {
    if (!confirm('确定要开始交易吗？')) {
        return;
    }
    
    try {
        const transaction = transactionManager.updateTransactionStatus(transactionId, 1, '开始交易');
        showToast('交易已开始！');
        
        // 刷新交易列表
        showTransactions();
        
        // 发送系统消息
        sendSystemMessage(transaction, '交易已开始，请尽快完成交易');
    } catch (error) {
        showToast(error.message, 'error');
    }
}

function completeTransaction(transactionId) {
    if (!confirm('确定要完成交易吗？交易完成后将无法撤销。')) {
        return;
    }
    
    try {
        const transaction = transactionManager.updateTransactionStatus(transactionId, 2, '交易完成');
        showToast('交易已完成！');
        
        // 刷新交易列表
        showTransactions();
        
        // 发送系统消息
        sendSystemMessage(transaction, '交易已完成，感谢您的使用！');
    } catch (error) {
        showToast(error.message, 'error');
    }
}

function cancelTransaction(transactionId) {
    if (!confirm('确定要取消交易吗？')) {
        return;
    }
    
    try {
        const transaction = transactionManager.updateTransactionStatus(transactionId, 3, '交易取消');
        showToast('交易已取消');
        
        // 刷新交易列表
        showTransactions();
        
        // 发送系统消息
        sendSystemMessage(transaction, '交易已取消');
    } catch (error) {
        showToast(error.message, 'error');
    }
}

function viewTransactionDetail(transactionId) {
    const transaction = transactionManager.getTransactionDetail(transactionId);
    if (!transaction) {
        showToast('未找到该交易', 'error');
        return;
    }
    
    const currentUser = authManager.getCurrentUser();
    const isBuyer = transaction.buyerId === currentUser.id;
    const otherParty = isBuyer ? 
        { name: transaction.sellerName, role: '卖家' } : 
        { name: transaction.buyerName, role: '买家' };
    
    const modal = document.getElementById('transactionDetailModal');
    const content = document.getElementById('transactionDetailContent');
    
    content.innerHTML = `
        <div class="transaction-detail">
            <div class="detail-section">
                <h4>教材信息</h4>
                <div class="book-info">
                    <img src="${transaction.bookImage}" alt="${transaction.bookName}" class="detail-book-image">
                    <div class="detail-book-details">
                        <h5>${transaction.bookName}</h5>
                        <p>价格：¥${transaction.price.toFixed(2)}</p>
                    </div>
                </div>
            </div>
            
            <div class="detail-section">
                <h4>交易双方</h4>
                <div class="party-details">
                    <div class="party-info">
                        <p><strong>您的角色：</strong>${isBuyer ? '买家' : '卖家'}</p>
                        <p><strong>${otherParty.role}：</strong>${otherParty.name}</p>
                        <p><strong>支付方式：</strong>${transactionManager.getPaymentMethodText(transaction.paymentMethod)}</p>
                    </div>
                </div>
            </div>
            
            <div class="detail-section">
                <h4>交易状态</h4>
                <div class="status-timeline">
                    <div class="timeline-item ${transaction.status >= 0 ? 'active' : ''}">
                        <div class="timeline-marker"></div>
                        <div class="timeline-content">
                            <h5>创建交易</h5>
                            <p>${transactionManager.formatTime(transaction.createTime)}</p>
                        </div>
                    </div>
                    
                    <div class="timeline-item ${transaction.status >= 1 ? 'active' : ''}">
                        <div class="timeline-marker"></div>
                        <div class="timeline-content">
                            <h5>开始交易</h5>
                            <p>${transactionManager.formatTime(transaction.transactionTime) || '待开始'}</p>
                        </div>
                    </div>
                    
                    <div class="timeline-item ${transaction.status >= 2 ? 'active' : ''}">
                        <div class="timeline-marker"></div>
                        <div class="timeline-content">
                            <h5>交易完成</h5>
                            <p>${transactionManager.formatTime(transaction.completionTime) || '待完成'}</p>
                        </div>
                    </div>
                </div>
            </div>
            
            ${transaction.notes ? `
                <div class="detail-section">
                    <h4>备注</h4>
                    <p>${transaction.notes}</p>
                </div>
            ` : ''}
        </div>
    `;
    
    modal.classList.add('show');
}

function openChatForTransaction(transactionId) {
    const transaction = transactionManager.getTransactionDetail(transactionId);
    if (!transaction) {
        showToast('未找到该交易', 'error');
        return;
    }
    
    // 打开聊天
    const currentUser = authManager.getCurrentUser();
    const otherPartyId = currentUser.id === transaction.buyerId ? transaction.sellerId : transaction.buyerId;
    
    startChat(transaction.bookId, otherPartyId);
}

function sendSystemMessage(transaction, content) {
    // 这里可以扩展为真正的系统消息发送功能
    console.log('系统消息:', content);
}

// 返回首页
function goHomeFromTransactions() {
    document.querySelector('.main-content').style.display = 'block';
    document.getElementById('transactionsPage').style.display = 'none';
    loadBooks();
}