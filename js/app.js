// 主应用文件
class CampusBookApp {
    constructor() {
        this.init();
    }

    init() {
        // 初始化应用
        this.setupEventListeners();
        this.loadInitialData();
        this.setupUI();
        this.setupNotificationSystem();
    }

    // 设置通知系统
    setupNotificationSystem() {
        // 监听新消息
        document.addEventListener('newMessage', (event) => {
            const { chatId, message } = event.detail;
            this.showMessageNotification(chatId, message);
        });

        // 监听交易状态变化
        document.addEventListener('transactionStatusChanged', (event) => {
            const { transaction, oldStatus, newStatus } = event.detail;
            this.showTransactionNotification(transaction, oldStatus, newStatus);
        });
    }

    // 显示消息通知
    showMessageNotification(chatId, message) {
        const chat = window.chatManager.getChat(chatId);
        if (!chat || chat.isOpen) return;

        const notification = document.createElement('div');
        notification.className = 'message-notification';
        notification.innerHTML = `
            <div class="notification-content">
                <img class="notification-avatar" src="${chat.otherUser.avatar}" alt="头像">
                <div class="notification-info">
                    <h4>${chat.otherUser.nickname}</h4>
                    <p>${message.content}</p>
                </div>
            </div>
        `;

        notification.addEventListener('click', () => {
            window.chatManager.openChat(chatId);
            notification.remove();
        });

        document.body.appendChild(notification);

        // 3秒后自动消失
        setTimeout(() => {
            if (notification.parentNode) {
                notification.remove();
            }
        }, 3000);
    }

    // 显示交易状态通知
    showTransactionNotification(transaction, oldStatus, newStatus) {
        const notification = document.createElement('div');
        notification.className = 'message-notification';
        notification.innerHTML = `
            <div class="notification-content">
                <div class="notification-info">
                    <h4>交易状态更新</h4>
                    <p>您的交易已从${this.getStatusText(oldStatus)}变为${this.getStatusText(newStatus)}</p>
                </div>
            </div>
        `;

        notification.addEventListener('click', () => {
            window.transactionManager.showTransactionDetail(transaction.id);
            notification.remove();
        });

        document.body.appendChild(notification);

        setTimeout(() => {
            if (notification.parentNode) {
                notification.remove();
            }
        }, 3000);
    }

    // 获取状态文本
    getStatusText(status) {
        const statusMap = {
            'pending': '待确认',
            'confirmed': '已确认',
            'in_progress': '进行中',
            'completed': '已完成',
            'cancelled': '已取消'
        };
        return statusMap[status] || status;
    }

    setupEventListeners() {
        // 搜索功能
        const searchInput = document.getElementById('searchInput');
        if (searchInput) {
            searchInput.addEventListener('keypress', (e) => {
                if (e.key === 'Enter') {
                    searchBooks();
                }
            });
        }

        // 筛选功能
        const filterBtn = document.querySelector('.filter-btn');
        if (filterBtn) {
            filterBtn.addEventListener('click', () => {
                const filterPanel = document.querySelector('.filter-panel');
                filterPanel.classList.toggle('show');
            });
        }

        // 模态框关闭功能
        document.addEventListener('click', (e) => {
            if (e.target.classList.contains('modal')) {
                e.target.classList.remove('show');
            }
        });

        // ESC键关闭模态框
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                const openModals = document.querySelectorAll('.modal.show');
                openModals.forEach(modal => {
                    modal.classList.remove('show');
                });
            }
        });

        // 导航切换
        document.querySelectorAll('.nav-item').forEach(item => {
            item.addEventListener('click', (e) => {
                const tab = e.currentTarget.dataset.tab;
                this.switchTab(tab);
            });
        });

        // 返回首页按钮
        document.querySelectorAll('.back-home').forEach(btn => {
            btn.addEventListener('click', goHome);
        });

        // 返回首页按钮（交易页面）
        document.querySelectorAll('.back-home-transactions').forEach(btn => {
            btn.addEventListener('click', goHomeFromTransactions);
        });
    }

    loadInitialData() {
        // 检查用户登录状态
        authManager.checkLoginStatus();
        
        // 加载教材列表
        loadBooks();
        
        // 更新未读消息数
        chatManager.updateUnreadBadge();
    }

    setupUI() {
        // 设置页面标题
        document.title = '校园易书 - 二手教材交易平台';
        
        // 添加加载动画
        this.addLoadingAnimation();
        
        // 设置响应式处理
        this.setupResponsive();
    }

    addLoadingAnimation() {
        // 为所有按钮添加点击动画
        document.querySelectorAll('.btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                // 创建波纹效果
                const ripple = document.createElement('span');
                ripple.className = 'ripple';
                
                const rect = btn.getBoundingClientRect();
                const size = Math.max(rect.width, rect.height);
                const x = e.clientX - rect.left - size / 2;
                const y = e.clientY - rect.top - size / 2;
                
                ripple.style.width = ripple.style.height = size + 'px';
                ripple.style.left = x + 'px';
                ripple.style.top = y + 'px';
                
                btn.appendChild(ripple);
                
                setTimeout(() => {
                    ripple.remove();
                }, 600);
            });
        });
    }

    setupResponsive() {
        // 处理窗口大小变化
        window.addEventListener('resize', () => {
            this.handleResize();
        });
        
        // 初始处理
        this.handleResize();
    }

    handleResize() {
        const width = window.innerWidth;
        
        // 移动端适配
        if (width <= 768) {
            document.body.classList.add('mobile');
        } else {
            document.body.classList.remove('mobile');
        }
        
        // 调整模态框大小
        this.adjustModalSize();
    }

    adjustModalSize() {
        const modals = document.querySelectorAll('.modal-content');
        const width = window.innerWidth;
        
        modals.forEach(modal => {
            if (width <= 768) {
                modal.style.maxWidth = '95%';
                modal.style.margin = '10px';
            } else {
                modal.style.maxWidth = '';
                modal.style.margin = '';
            }
        });
    }

    switchTab(tab) {
        // 移除所有导航项的激活状态
        document.querySelectorAll('.nav-item').forEach(item => {
            item.classList.remove('active');
        });
        
        // 激活当前选项卡
        const activeItem = document.querySelector(`[data-tab="${tab}"]`);
        if (activeItem) {
            activeItem.classList.add('active');
        }
        
        // 执行相应的功能
        switch (tab) {
            case 'home':
                goHome();
                break;
            case 'publish':
                showPublishBook();
                break;
            case 'my-books':
                showMyBooks();
                break;
            case 'chats':
                showMyChats();
                break;
            case 'transactions':
                showTransactions();
                break;
            case 'profile':
                if (authManager.isLoggedIn()) {
                    // 显示用户信息
                    showUserProfile();
                } else {
                    showLogin();
                }
                break;
        }
    }
}

// 工具函数
function showToast(message, type = 'success', duration = 3000) {
    // 创建提示元素
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    toast.innerHTML = `
        <div class="toast-content">
            <i class="ri-${type === 'success' ? 'check-circle' : 'error-warning'}-line"></i>
            <span>${message}</span>
        </div>
    `;
    
    // 添加到页面
    document.body.appendChild(toast);
    
    // 显示动画
    setTimeout(() => {
        toast.classList.add('show');
    }, 10);
    
    // 自动隐藏
    setTimeout(() => {
        toast.classList.remove('show');
        setTimeout(() => {
            toast.remove();
        }, 300);
    }, duration);
}

function closeModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.classList.remove('show');
    }
}

function showUserProfile() {
    const user = authManager.getCurrentUser();
    if (!user) {
        showToast('请先登录', 'error');
        showLogin();
        return;
    }
    
    // 创建用户信息模态框
    const modal = document.createElement('div');
    modal.className = 'modal show';
    modal.innerHTML = `
        <div class="modal-content">
            <div class="modal-header">
                <h3>用户信息</h3>
                <button class="btn btn-text" onclick="this.closest('.modal').remove()">
                    <i class="ri-close-line"></i>
                </button>
            </div>
            <div class="modal-body">
                <div class="user-profile">
                    <div class="profile-avatar">
                        <img src="${user.avatar}" alt="${user.nickname}">
                    </div>
                    <div class="profile-info">
                        <h4>${user.nickname}</h4>
                        <p>微信号：${user.wechat}</p>
                        ${user.phone ? `<p>手机号：${user.phone}</p>` : ''}
                        <p>注册时间：${new Date(user.createTime).toLocaleDateString('zh-CN')}</p>
                    </div>
                </div>
                
                <div class="profile-actions">
                    <button class="btn btn-outline" onclick="editProfile()">
                        <i class="ri-edit-line"></i> 编辑资料
                    </button>
                    <button class="btn btn-primary" onclick="logout()">
                        <i class="ri-logout-box-line"></i> 退出登录
                    </button>
                </div>
            </div>
        </div>
    `;
    
    document.body.appendChild(modal);
}

function editProfile() {
    const user = authManager.getCurrentUser();
    if (!user) return;
    
    // 创建编辑资料模态框
    const modal = document.createElement('div');
    modal.className = 'modal show';
    modal.innerHTML = `
        <div class="modal-content">
            <div class="modal-header">
                <h3>编辑资料</h3>
                <button class="btn btn-text" onclick="this.closest('.modal').remove()">
                    <i class="ri-close-line"></i>
                </button>
            </div>
            <div class="modal-body">
                <form class="profile-form" onsubmit="saveProfile(event)">
                    <div class="form-group">
                        <label>昵称</label>
                        <input type="text" name="nickname" value="${user.nickname}" required>
                    </div>
                    <div class="form-group">
                        <label>微信号</label>
                        <input type="text" name="wechat" value="${user.wechat}" required>
                    </div>
                    <div class="form-group">
                        <label>手机号（选填）</label>
                        <input type="tel" name="phone" value="${user.phone || ''}">
                    </div>
                    <div class="form-group">
                        <label>头像URL</label>
                        <input type="url" name="avatar" value="${user.avatar}" placeholder="请输入头像链接">
                    </div>
                    
                    <div class="form-actions">
                        <button type="button" class="btn btn-outline" onclick="this.closest('.modal').remove()">
                            取消
                        </button>
                        <button type="submit" class="btn btn-primary">
                            保存
                        </button>
                    </div>
                </form>
            </div>
        </div>
    `;
    
    document.body.appendChild(modal);
}

function saveProfile(event) {
    event.preventDefault();
    
    const formData = new FormData(event.target);
    const user = authManager.getCurrentUser();
    
    // 更新用户信息
    user.nickname = formData.get('nickname');
    user.wechat = formData.get('wechat');
    user.phone = formData.get('phone');
    user.avatar = formData.get('avatar') || user.avatar;
    user.updateTime = new Date().toISOString();
    
    // 保存到localStorage
    localStorage.setItem('currentUser', JSON.stringify(user));
    
    // 更新用户列表
    const users = JSON.parse(localStorage.getItem('users') || '[]');
    const userIndex = users.findIndex(u => u.id === user.id);
    if (userIndex !== -1) {
        users[userIndex] = user;
        localStorage.setItem('users', JSON.stringify(users));
    }
    
    showToast('资料保存成功！');
    
    // 关闭模态框
    document.querySelectorAll('.modal').forEach(modal => {
        if (modal.querySelector('.profile-form')) {
            modal.remove();
        }
    });
    
    // 更新界面显示
    authManager.updateUserDisplay();
}

function logout() {
    if (confirm('确定要退出登录吗？')) {
        authManager.logout();
        showToast('已退出登录');
        
        // 关闭所有模态框
        document.querySelectorAll('.modal').forEach(modal => {
            modal.remove();
        });
        
        // 返回首页
        goHome();
    }
}

// 页面加载完成后初始化应用
document.addEventListener('DOMContentLoaded', function() {
    // 初始化应用
    window.app = new CampusBookApp();
    
    // 显示加载完成提示
    console.log('校园易书应用已加载完成');
});