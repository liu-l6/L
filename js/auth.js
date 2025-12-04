// 用户认证模块
class AuthManager {
    constructor() {
        this.currentUser = null;
        this.users = this.loadUsers();
        this.init();
    }

    init() {
        // 检查本地存储的用户信息
        const savedUser = localStorage.getItem('currentUser');
        if (savedUser) {
            this.currentUser = JSON.parse(savedUser);
            this.updateUI();
        }
    }

    loadUsers() {
        // 从本地存储加载用户数据
        const savedUsers = localStorage.getItem('users');
        if (savedUsers) {
            return JSON.parse(savedUsers);
        }
        
        // 初始化一些默认用户
        const defaultUsers = [
            {
                id: 1,
                username: '张同学',
                studentId: '202301001',
                phone: '13800138000',
                password: 'zhang123',
                wechatAvatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=zhang'
            },
            {
                id: 2,
                username: '李同学',
                studentId: '202301002',
                phone: '13900139000',
                password: 'li123',
                wechatAvatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=li'
            }
        ];
        
        localStorage.setItem('users', JSON.stringify(defaultUsers));
        return defaultUsers;
    }

    saveUsers() {
        localStorage.setItem('users', JSON.stringify(this.users));
    }

    // 用户注册
    register(userData) {
        // 验证学号格式
        if (!this.validateStudentId(userData.studentId)) {
            throw new Error('学号格式不正确，应为10位数字（4位年份+6位序号）');
        }

        // 验证密码格式
        if (!this.validatePassword(userData.password)) {
            throw new Error('密码格式不正确，至少6位且包含数字和字母');
        }

        // 检查学号是否已存在
        if (this.users.some(u => u.studentId === userData.studentId)) {
            throw new Error('该学号已被注册');
        }

        // 检查手机号是否已存在
        if (userData.phone && this.users.some(u => u.phone === userData.phone)) {
            throw new Error('该手机号已被注册');
        }

        // 创建新用户
        const newUser = {
            id: Date.now(),
            username: userData.username,
            studentId: userData.studentId,
            phone: userData.phone || '',
            password: userData.password,
            wechatAvatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${userData.studentId}`,
            createTime: new Date().toISOString()
        };

        this.users.push(newUser);
        this.saveUsers();
        
        // 自动登录
        this.login(userData.studentId, userData.password);
        
        return newUser;
    }

    // 用户登录
    login(studentId, password) {
        const user = this.users.find(u => u.studentId === studentId && u.password === password);
        
        if (!user) {
            throw new Error('学号或密码错误');
        }

        this.currentUser = user;
        localStorage.setItem('currentUser', JSON.stringify(user));
        this.updateUI();
        
        return user;
    }

    // 微信登录（模拟）
    wechatLogin() {
        // 模拟微信登录，随机选择一个用户
        const randomUser = this.users[Math.floor(Math.random() * this.users.length)];
        this.currentUser = randomUser;
        localStorage.setItem('currentUser', JSON.stringify(randomUser));
        this.updateUI();
        
        return randomUser;
    }

    // 用户登出
    logout() {
        this.currentUser = null;
        localStorage.removeItem('currentUser');
        this.updateUI();
        
        // 返回首页
        window.location.href = '#';
        location.reload();
    }

    // 更新UI
    updateUI() {
        const userInfo = document.getElementById('userInfo');
        const authButtons = document.getElementById('authButtons');
        const fabContainer = document.getElementById('fabContainer');
        const filterBar = document.getElementById('filterBar');

        if (this.currentUser) {
            // 已登录状态
            userInfo.style.display = 'flex';
            authButtons.style.display = 'none';
            fabContainer.style.display = 'block';
            filterBar.style.display = 'block';

            // 更新用户信息
            document.getElementById('userAvatar').src = this.currentUser.wechatAvatar;
            document.getElementById('userName').textContent = this.currentUser.username;
        } else {
            // 未登录状态
            userInfo.style.display = 'none';
            authButtons.style.display = 'flex';
            fabContainer.style.display = 'none';
            filterBar.style.display = 'none';
        }
    }

    // 验证学号格式
    validateStudentId(studentId) {
        return /^\d{10}$/.test(studentId);
    }

    // 验证密码格式
    validatePassword(password) {
        return password.length >= 6 && /\d/.test(password) && /[a-zA-Z]/.test(password);
    }

    // 获取当前用户
    getCurrentUser() {
        return this.currentUser;
    }

    // 检查是否登录
    isLoggedIn() {
        return this.currentUser !== null;
    }
}

// 初始化认证管理器
const authManager = new AuthManager();

// 全局函数
function showLogin() {
    document.getElementById('loginModal').classList.add('show');
}

function showRegister() {
    document.getElementById('registerModal').classList.add('show');
}

function closeModal(modalId) {
    document.getElementById(modalId).classList.remove('show');
}

function switchTab(tabName) {
    // 切换标签
    document.querySelectorAll('.tab').forEach(tab => tab.classList.remove('active'));
    document.querySelectorAll('.tab-pane').forEach(pane => pane.classList.remove('active'));
    
    event.target.classList.add('active');
    document.getElementById(tabName + 'Tab').classList.add('active');
}

function toggleDropdown() {
    const dropdown = document.getElementById('dropdownContent');
    dropdown.classList.toggle('show');
}

// 点击外部关闭下拉菜单
document.addEventListener('click', function(event) {
    const dropdown = document.querySelector('.dropdown');
    if (!dropdown.contains(event.target)) {
        document.getElementById('dropdownContent').classList.remove('show');
    }
});

// 微信登录（模拟）
function wechatLogin() {
    try {
        authManager.wechatLogin();
        closeModal('loginModal');
        showToast('登录成功！');
        
        // 刷新页面
        setTimeout(() => {
            location.reload();
        }, 1000);
    } catch (error) {
        showToast(error.message, 'error');
    }
}

// 手机号登录
function phoneLogin(event) {
    event.preventDefault();
    
    const formData = new FormData(event.target);
    const phone = formData.get('phone');
    const password = formData.get('password');
    
    try {
        authManager.login(phone, password);
        closeModal('loginModal');
        showToast('登录成功！');
        
        // 刷新页面
        setTimeout(() => {
            location.reload();
        }, 1000);
    } catch (error) {
        showToast(error.message, 'error');
    }
}

// 用户注册
function register(event) {
    event.preventDefault();
    
    const formData = new FormData(event.target);
    const userData = {
        username: formData.get('username'),
        studentId: formData.get('studentId'),
        phone: formData.get('phone'),
        password: formData.get('password'),
        confirmPassword: formData.get('confirmPassword')
    };
    
    // 验证密码确认
    if (userData.password !== userData.confirmPassword) {
        showToast('两次输入的密码不一致', 'error');
        return;
    }
    
    try {
        authManager.register(userData);
        closeModal('registerModal');
        showToast('注册成功！已自动登录');
        
        // 刷新页面
        setTimeout(() => {
            location.reload();
        }, 1000);
    } catch (error) {
        showToast(error.message, 'error');
    }
}

// 退出登录
function logout() {
    if (confirm('确定要退出登录吗？')) {
        authManager.logout();
        showToast('已退出登录');
    }
}

// 显示提示信息
function showToast(message, type = 'success') {
    // 创建提示元素
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.innerHTML = `
        <div class="toast-content">
            <i class="ri-${type === 'success' ? 'check-line' : 'alert-line'}"></i>
            <span>${message}</span>
        </div>
    `;
    
    // 添加样式
    const style = document.createElement('style');
    style.textContent = `
        .toast {
            position: fixed;
            top: 20px;
            right: 20px;
            background: ${type === 'success' ? '#4caf50' : '#f44336'};
            color: white;
            padding: 16px 24px;
            border-radius: 8px;
            box-shadow: 0 4px 20px rgba(0, 0, 0, 0.2);
            z-index: 3000;
            animation: slideInRight 0.3s ease-out;
        }
        .toast-content {
            display: flex;
            align-items: center;
            gap: 8px;
        }
        @keyframes slideInRight {
            from {
                transform: translateX(100%);
                opacity: 0;
            }
            to {
                transform: translateX(0);
                opacity: 1;
            }
        }
    `;
    
    if (!document.querySelector('#toastStyle')) {
        style.id = 'toastStyle';
        document.head.appendChild(style);
    }
    
    document.body.appendChild(toast);
    
    // 3秒后自动移除
    setTimeout(() => {
        toast.style.animation = 'slideInRight 0.3s ease-out reverse';
        setTimeout(() => {
            document.body.removeChild(toast);
        }, 300);
    }, 3000);
}