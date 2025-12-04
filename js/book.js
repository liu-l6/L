// 教材管理模块
class BookManager {
    constructor() {
        this.books = this.loadBooks();
        this.currentFilter = {};
        this.uploadedImages = [];
    }

    loadBooks() {
        const savedBooks = localStorage.getItem('books');
        if (savedBooks) {
            return JSON.parse(savedBooks);
        }
        
        // 初始化一些默认教材数据
        const defaultBooks = [
            {
                id: 1,
                userId: 1,
                bookName: '高等数学（上册）',
                author: '同济大学数学系',
                isbn: '9787040396628',
                courseName: '高等数学A',
                condition: 1,
                price: 35.00,
                hasNote: 1,
                wechat: 'math_student',
                phone: '13800138000',
                images: [
                    'https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=400&h=300&fit=crop',
                    'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&h=300&fit=crop'
                ],
                status: 0,
                createTime: '2024-01-15T10:30:00Z',
                updateTime: '2024-01-15T10:30:00Z'
            },
            {
                id: 2,
                userId: 2,
                bookName: '大学物理（上）',
                author: '张三慧',
                isbn: '9787302164737',
                courseName: '大学物理',
                condition: 2,
                price: 28.50,
                hasNote: 0,
                wechat: 'physics_student',
                phone: '13900139000',
                images: [
                    'https://images.unsplash.com/photo-1419242902214-272b3f66ee7a?w=400&h=300&fit=crop'
                ],
                status: 0,
                createTime: '2024-01-14T14:20:00Z',
                updateTime: '2024-01-14T14:20:00Z'
            },
            {
                id: 3,
                userId: 1,
                bookName: '数据结构',
                author: '严蔚敏',
                isbn: '9787111217980',
                courseName: '数据结构',
                condition: 1,
                price: 42.00,
                hasNote: 1,
                wechat: 'cs_student',
                phone: '13800138000',
                images: [
                    'https://images.unsplash.com/photo-1515378960530-7c0da6231fb1?w=400&h=300&fit=crop',
                    'https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?w=400&h=300&fit=crop'
                ],
                status: 1,
                createTime: '2024-01-13T09:15:00Z',
                updateTime: '2024-01-13T09:15:00Z'
            },
            {
                id: 4,
                userId: 3,
                bookName: '线性代数（第六版）',
                author: '同济大学数学系',
                isbn: '9787040396611',
                courseName: '线性代数',
                condition: 1,
                price: 32.00,
                hasNote: 0,
                wechat: 'linear_math',
                phone: '13700137000',
                images: [
                    'https://images.unsplash.com/photo-1565537420149-76a0c0c3d2f5?w=400&h=300&fit=crop'
                ],
                status: 0,
                createTime: '2024-01-12T10:30:00Z',
                updateTime: '2024-01-12T10:30:00Z'
            },
            {
                id: 5,
                userId: 4,
                bookName: '概率论与数理统计（第四版）',
                author: '盛骤',
                isbn: '9787040238966',
                courseName: '概率论与数理统计',
                condition: 2,
                price: 28.00,
                hasNote: 1,
                wechat: 'prob_stats',
                phone: '13600136000',
                images: [
                    'https://images.unsplash.com/photo-1559757148-5c350d0d3c56?w=400&h=300&fit=crop'
                ],
                status: 0,
                createTime: '2024-01-11T09:15:00Z',
                updateTime: '2024-01-11T09:15:00Z'
            },
            {
                id: 6,
                userId: 5,
                bookName: 'C程序设计（第五版）',
                author: '谭浩强',
                isbn: '9787302481447',
                courseName: 'C语言程序设计',
                condition: 1,
                price: 42.00,
                hasNote: 1,
                wechat: 'c_programmer',
                phone: '13500135000',
                images: [
                    'https://images.unsplash.com/photo-1516116216624-53e697fedbea?w=400&h=300&fit=crop'
                ],
                status: 0,
                createTime: '2024-01-10T14:20:00Z',
                updateTime: '2024-01-10T14:20:00Z'
            },
            {
                id: 7,
                userId: 6,
                bookName: '离散数学（第二版）',
                author: '屈婉玲',
                isbn: '9787040396215',
                courseName: '离散数学',
                condition: 2,
                price: 33.00,
                hasNote: 0,
                wechat: 'discrete_math',
                phone: '13400134000',
                images: [
                    'https://images.unsplash.com/photo-1607706189992-eae578626c86?w=400&h=300&fit=crop'
                ],
                status: 0,
                createTime: '2024-01-09T10:30:00Z',
                updateTime: '2024-01-09T10:30:00Z'
            },
            {
                id: 8,
                userId: 7,
                bookName: '大学物理（下）',
                author: '马文蔚',
                isbn: '9787040264903',
                courseName: '大学物理B',
                condition: 3,
                price: 25.00,
                hasNote: 1,
                wechat: 'physics_two',
                phone: '13300133000',
                images: [
                    'https://images.unsplash.com/photo-1636466497217-61a126b90175?w=400&h=300&fit=crop'
                ],
                status: 0,
                createTime: '2024-01-08T09:15:00Z',
                updateTime: '2024-01-08T09:15:00Z'
            }
        ];
        
        localStorage.setItem('books', JSON.stringify(defaultBooks));
        return defaultBooks;
    }

    saveBooks() {
        localStorage.setItem('books', JSON.stringify(this.books));
    }

    // 发布教材
    publishBook(bookData) {
        const user = authManager.getCurrentUser();
        if (!user) {
            throw new Error('请先登录');
        }

        const newBook = {
            id: Date.now(),
            userId: user.id,
            bookName: bookData.bookName,
            author: bookData.author,
            isbn: bookData.isbn,
            courseName: bookData.courseName || '',
            condition: parseInt(bookData.condition),
            price: parseFloat(bookData.price),
            hasNote: parseInt(bookData.hasNote),
            wechat: bookData.wechat,
            phone: bookData.phone || '',
            images: this.uploadedImages.length > 0 ? this.uploadedImages : ['https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=400&h=300&fit=crop'],
            status: 0, // 待交易
            createTime: new Date().toISOString(),
            updateTime: new Date().toISOString()
        };

        this.books.unshift(newBook);
        this.saveBooks();
        this.uploadedImages = []; // 清空上传的图片
        
        return newBook;
    }

    // 编辑教材
    editBook(bookId, bookData) {
        const user = authManager.getCurrentUser();
        if (!user) {
            throw new Error('请先登录');
        }

        const bookIndex = this.books.findIndex(b => b.id === bookId && b.userId === user.id);
        if (bookIndex === -1) {
            throw new Error('未找到该教材或无权编辑');
        }

        const book = this.books[bookIndex];
        if (book.status !== 0) {
            throw new Error('只有待交易状态的教材才能编辑');
        }

        // 更新教材信息
        Object.assign(book, {
            ...bookData,
            condition: parseInt(bookData.condition),
            price: parseFloat(bookData.price),
            hasNote: parseInt(bookData.hasNote),
            updateTime: new Date().toISOString()
        });

        this.saveBooks();
        return book;
    }

    // 搜索教材
    searchBooks(keyword) {
        const keywordLower = keyword.toLowerCase();
        return this.books.filter(book => 
            book.status === 0 && ( // 只显示待交易的教材
                book.bookName.toLowerCase().includes(keywordLower) ||
                book.author.toLowerCase().includes(keywordLower) ||
                book.isbn.includes(keyword) ||
                book.courseName.toLowerCase().includes(keywordLower)
            )
        ).sort((a, b) => new Date(b.createTime) - new Date(a.createTime));
    }

    // 筛选教材
    filterBooks(filters) {
        let filteredBooks = this.books.filter(book => book.status === 0);

        if (filters.condition) {
            filteredBooks = filteredBooks.filter(book => book.condition === parseInt(filters.condition));
        }

        if (filters.minPrice) {
            filteredBooks = filteredBooks.filter(book => book.price >= parseFloat(filters.minPrice));
        }

        if (filters.maxPrice) {
            filteredBooks = filteredBooks.filter(book => book.price <= parseFloat(filters.maxPrice));
        }

        if (filters.hasNote !== '') {
            filteredBooks = filteredBooks.filter(book => book.hasNote === parseInt(filters.hasNote));
        }

        return filteredBooks.sort((a, b) => new Date(b.createTime) - new Date(a.createTime));
    }

    // 获取我的教材
    getMyBooks() {
        const user = authManager.getCurrentUser();
        if (!user) {
            return [];
        }
        
        return this.books.filter(book => book.userId === user.id)
            .sort((a, b) => new Date(b.createTime) - new Date(a.createTime));
    }

    // 获取教材详情
    getBookDetail(bookId) {
        return this.books.find(book => book.id === bookId);
    }

    // 更新交易状态
    updateBookStatus(bookId, status) {
        const user = authManager.getCurrentUser();
        if (!user) {
            throw new Error('请先登录');
        }

        const book = this.books.find(b => b.id === bookId && b.userId === user.id);
        if (!book) {
            throw new Error('未找到该教材或无权操作');
        }

        book.status = status;
        book.updateTime = new Date().toISOString();
        this.saveBooks();
        
        return book;
    }

    // 获取状态文本
    getStatusText(status) {
        const statusMap = {
            0: '待交易',
            1: '交易中',
            2: '交易完成'
        };
        return statusMap[status] || '未知';
    }

    // 获取状态样式类
    getStatusClass(status) {
        const classMap = {
            0: 'status-pending',
            1: 'status-trading',
            2: 'status-completed'
        };
        return classMap[status] || '';
    }

    // 获取新旧程度文本
    getConditionText(condition) {
        const conditionMap = {
            0: '全新',
            1: '9成新',
            2: '8成新',
            3: '7成新',
            4: '7成以下'
        };
        return conditionMap[condition] || '未知';
    }

    // 格式化时间
    formatTime(timeString) {
        const date = new Date(timeString);
        const now = new Date();
        const diff = now - date;
        
        if (diff < 60000) {
            return '刚刚';
        } else if (diff < 3600000) {
            return Math.floor(diff / 60000) + '分钟前';
        } else if (diff < 86400000) {
            return Math.floor(diff / 3600000) + '小时前';
        } else if (diff < 604800000) {
            return Math.floor(diff / 86400000) + '天前';
        } else {
            return date.toLocaleDateString('zh-CN');
        }
    }
}

// 初始化教材管理器
const bookManager = new BookManager();

// 全局函数
function showPublishBook() {
    if (!authManager.isLoggedIn()) {
        showToast('请先登录', 'error');
        showLogin();
        return;
    }
    
    document.getElementById('publishModal').classList.add('show');
}

function handleImageUpload(event) {
    const files = event.target.files;
    const preview = document.getElementById('imagePreview');
    
    if (bookManager.uploadedImages.length + files.length > 3) {
        showToast('最多只能上传3张图片', 'error');
        return;
    }
    
    Array.from(files).forEach(file => {
        if (file.size > 5 * 1024 * 1024) {
            showToast('图片大小不能超过5MB', 'error');
            return;
        }
        
        const reader = new FileReader();
        reader.onload = function(e) {
            const imageUrl = e.target.result;
            bookManager.uploadedImages.push(imageUrl);
            
            const container = document.createElement('div');
            container.className = 'preview-image-container';
            container.innerHTML = `
                <img src="${imageUrl}" class="preview-image">
                <button type="button" class="remove-image" onclick="removeImage('${imageUrl}')">×</button>
            `;
            preview.appendChild(container);
        };
        reader.readAsDataURL(file);
    });
}

function removeImage(imageUrl) {
    const index = bookManager.uploadedImages.indexOf(imageUrl);
    if (index > -1) {
        bookManager.uploadedImages.splice(index, 1);
    }
    
    // 重新渲染预览
    const preview = document.getElementById('imagePreview');
    preview.innerHTML = '';
    bookManager.uploadedImages.forEach(url => {
        const container = document.createElement('div');
        container.className = 'preview-image-container';
        container.innerHTML = `
            <img src="${url}" class="preview-image">
            <button type="button" class="remove-image" onclick="removeImage('${url}')">×</button>
        `;
        preview.appendChild(container);
    });
}

// 发布教材
function publishBook(event) {
    event.preventDefault();
    
    if (!authManager.isLoggedIn()) {
        showToast('请先登录', 'error');
        return;
    }
    
    const formData = new FormData(event.target);
    const bookData = {
        bookName: formData.get('bookName'),
        author: formData.get('author'),
        isbn: formData.get('isbn'),
        courseName: formData.get('courseName'),
        condition: formData.get('condition'),
        price: formData.get('price'),
        hasNote: formData.get('hasNote'),
        wechat: formData.get('wechat'),
        phone: formData.get('phone')
    };
    
    try {
        bookManager.publishBook(bookData);
        closeModal('publishModal');
        showToast('教材发布成功！');
        
        // 重置表单
        event.target.reset();
        document.getElementById('imagePreview').innerHTML = '';
        bookManager.uploadedImages = [];
        
        // 刷新教材列表
        loadBooks();
    } catch (error) {
        showToast(error.message, 'error');
    }
}

// 显示教材详情
function showBookDetail(bookId) {
    const book = bookManager.getBookDetail(bookId);
    if (!book) {
        showToast('未找到该教材', 'error');
        return;
    }
    
    const user = authManager.getCurrentUser();
    const isOwner = user && book.userId === user.id;
    
    const content = document.getElementById('bookDetailContent');
    content.innerHTML = `
        <div class="book-detail">
            <div class="book-images">
                ${book.images.map(img => `<img src="${img}" alt="教材图片" class="detail-image">`).join('')}
            </div>
            <div class="book-info-detail">
                <h2>${book.bookName}</h2>
                <p class="book-author">作者：${book.author}</p>
                <p class="book-isbn">ISBN：${book.isbn}</p>
                ${book.courseName ? `<p class="book-course">课程：${book.courseName}</p>` : ''}
                <div class="book-meta-detail">
                    <span class="condition">新旧程度：${bookManager.getConditionText(book.condition)}</span>
                    <span class="has-note">${book.hasNote ? '含重点标注' : '无标注'}</span>
                    <span class="status ${bookManager.getStatusClass(book.status)}">
                        ${bookManager.getStatusText(book.status)}
                    </span>
                </div>
                <div class="book-price-detail">
                    <span class="price-label">售价：</span>
                    <span class="price">¥${book.price.toFixed(2)}</span>
                </div>
                <div class="seller-info">
                    <h4>卖家信息</h4>
                    <p>微信号：${book.wechat}</p>
                    ${book.phone ? `<p>手机号：${book.phone}</p>` : ''}
                </div>
                <div class="book-actions-detail">
                    ${!isOwner && book.status === 0 ? `
                        <button class="btn btn-primary" onclick="startChat(${book.id}, ${book.userId})">
                            <i class="ri-message-3-line"></i> 联系卖家
                        </button>
                    ` : ''}
                    ${isOwner ? `
                        <button class="btn btn-outline" onclick="editBook(${book.id})">
                            <i class="ri-edit-line"></i> 编辑
                        </button>
                        <button class="btn btn-outline" onclick="updateBookStatus(${book.id}, 1)">
                            <i class="ri-hand-coin-line"></i> 标记为交易中
                        </button>
                        <button class="btn btn-outline" onclick="updateBookStatus(${book.id}, 2)">
                            <i class="ri-check-line"></i> 标记为完成
                        </button>
                    ` : ''}
                </div>
            </div>
        </div>
    `;
    
    document.getElementById('bookDetailModal').classList.add('show');
}

// 搜索教材
function searchBooks() {
    const keyword = document.getElementById('searchInput').value.trim();
    if (!keyword) {
        loadBooks();
        return;
    }
    
    const results = bookManager.searchBooks(keyword);
    displayBooks(results);
    
    if (results.length === 0) {
        showNoResults('未找到相关教材，试试其他关键词吧');
    }
}

// 应用筛选
function applyFilters() {
    const filters = {
        condition: document.getElementById('conditionFilter').value,
        minPrice: document.getElementById('minPrice').value,
        maxPrice: document.getElementById('maxPrice').value,
        hasNote: document.getElementById('noteFilter').value
    };
    
    const results = bookManager.filterBooks(filters);
    displayBooks(results);
    
    if (results.length === 0) {
        showNoResults('没有符合筛选条件的教材');
    }
}

// 重置筛选
function resetFilters() {
    document.getElementById('conditionFilter').value = '';
    document.getElementById('minPrice').value = '';
    document.getElementById('maxPrice').value = '';
    document.getElementById('noteFilter').value = '';
    
    loadBooks();
}

// 显示我的教材
function showMyBooks() {
    if (!authManager.isLoggedIn()) {
        showToast('请先登录', 'error');
        showLogin();
        return;
    }
    
    const myBooks = bookManager.getMyBooks();
    
    // 隐藏主内容，显示我的教材页面
    document.querySelector('.main-content').style.display = 'none';
    document.getElementById('myBooksPage').style.display = 'block';
    document.getElementById('myChatsPage').style.display = 'none';
    
    displayMyBooks(myBooks);
}

// 显示聊天页面
function showMyChats() {
    if (!authManager.isLoggedIn()) {
        showToast('请先登录', 'error');
        showLogin();
        return;
    }
    
    document.querySelector('.main-content').style.display = 'none';
    document.getElementById('myBooksPage').style.display = 'none';
    document.getElementById('myChatsPage').style.display = 'block';
    
    loadChatList();
}

// 更新教材状态
function updateBookStatus(bookId, status) {
    if (!confirm('确定要更新教材状态吗？')) {
        return;
    }
    
    try {
        bookManager.updateBookStatus(bookId, status);
        showToast('状态更新成功！');
        
        // 关闭详情模态框
        closeModal('bookDetailModal');
        
        // 刷新当前页面
        if (document.getElementById('myBooksPage').style.display === 'block') {
            showMyBooks();
        } else {
            loadBooks();
        }
    } catch (error) {
        showToast(error.message, 'error');
    }
}

// 加载教材列表
function loadBooks() {
    const books = bookManager.filterBooks({});
    displayBooks(books);
}

// 显示教材列表
function displayBooks(books) {
    const container = document.getElementById('booksGrid');
    container.innerHTML = '';
    
    if (books.length === 0) {
        showNoResults('暂无教材信息');
        return;
    }
    
    books.forEach(book => {
        const card = createBookCard(book);
        container.appendChild(card);
    });
}

// 创建教材卡片
function createBookCard(book) {
    const card = document.createElement('div');
    card.className = 'book-card fade-in';
    card.onclick = () => showBookDetail(book.id);
    
    card.innerHTML = `
        <img src="${book.images[0]}" alt="${book.bookName}" class="book-image">
        <div class="book-info">
            <h3 class="book-title" title="${book.bookName}">${book.bookName}</h3>
            <p class="book-author">作者：${book.author}</p>
            <div class="book-meta">
                <span class="book-condition">${bookManager.getConditionText(book.condition)}</span>
                <span class="book-price">¥${book.price.toFixed(2)}</span>
            </div>
            <div class="book-footer">
                <span class="book-time">${bookManager.formatTime(book.createTime)}</span>
                <div class="book-actions">
                    <span class="status-badge ${bookManager.getStatusClass(book.status)}">
                        ${bookManager.getStatusText(book.status)}
                    </span>
                </div>
            </div>
        </div>
    `;
    
    return card;
}

// 显示我的教材
function displayMyBooks(books) {
    const container = document.getElementById('myBooksGrid');
    container.innerHTML = '';
    
    if (books.length === 0) {
        container.innerHTML = '<div class="no-books">您还没有发布任何教材</div>';
        return;
    }
    
    books.forEach(book => {
        const card = createMyBookCard(book);
        container.appendChild(card);
    });
}

// 创建我的教材卡片
function createMyBookCard(book) {
    const card = document.createElement('div');
    card.className = 'book-card fade-in';
    
    card.innerHTML = `
        <img src="${book.images[0]}" alt="${book.bookName}" class="book-image">
        <div class="book-info">
            <h3 class="book-title" title="${book.bookName}">${book.bookName}</h3>
            <p class="book-author">作者：${book.author}</p>
            <div class="book-meta">
                <span class="book-condition">${bookManager.getConditionText(book.condition)}</span>
                <span class="book-price">¥${book.price.toFixed(2)}</span>
            </div>
            <div class="book-footer">
                <span class="status-badge ${bookManager.getStatusClass(book.status)}">
                    ${bookManager.getStatusText(book.status)}
                </span>
                <span class="book-time">${bookManager.formatTime(book.createTime)}</span>
            </div>
            <div class="book-actions" style="margin-top: 12px;">
                <button class="btn btn-outline" onclick="event.stopPropagation(); showBookDetail(${book.id})">
                    <i class="ri-eye-line"></i> 查看
                </button>
                ${book.status === 0 ? `
                    <button class="btn btn-outline" onclick="event.stopPropagation(); editBook(${book.id})">
                        <i class="ri-edit-line"></i> 编辑
                    </button>
                ` : ''}
            </div>
        </div>
    `;
    
    return card;
}

// 显示无结果
function showNoResults(message) {
    const container = document.getElementById('booksGrid');
    container.innerHTML = `
        <div class="no-results">
            <i class="ri-search-line" style="font-size: 48px; color: #ccc; margin-bottom: 16px;"></i>
            <p>${message}</p>
        </div>
    `;
}

// 编辑教材
function editBook(bookId) {
    const book = bookManager.getBookDetail(bookId);
    if (!book) {
        showToast('未找到该教材', 'error');
        return;
    }
    
    // 填充编辑表单
    const form = document.getElementById('publishForm');
    form.bookName.value = book.bookName;
    form.author.value = book.author;
    form.isbn.value = book.isbn;
    form.courseName.value = book.courseName;
    form.condition.value = book.condition;
    form.price.value = book.price;
    form.hasNote.value = book.hasNote;
    form.wechat.value = book.wechat;
    form.phone.value = book.phone || '';
    
    // 显示图片预览
    const preview = document.getElementById('imagePreview');
    preview.innerHTML = '';
    bookManager.uploadedImages = [...book.images];
    
    book.images.forEach((url, index) => {
        const container = document.createElement('div');
        container.className = 'preview-image-container';
        container.innerHTML = `
            <img src="${url}" class="preview-image">
            <button type="button" class="remove-image" onclick="removeImage('${url}')">×</button>
        `;
        preview.appendChild(container);
    });
    
    // 修改表单提交处理
    form.onsubmit = function(event) {
        event.preventDefault();
        
        const formData = new FormData(event.target);
        const bookData = {
            bookName: formData.get('bookName'),
            author: formData.get('author'),
            isbn: formData.get('isbn'),
            courseName: formData.get('courseName'),
            condition: formData.get('condition'),
            price: formData.get('price'),
            hasNote: formData.get('hasNote'),
            wechat: formData.get('wechat'),
            phone: formData.get('phone')
        };
        
        try {
            bookManager.editBook(bookId, bookData);
            closeModal('publishModal');
            showToast('教材编辑成功！');
            
            // 重置表单
            event.target.reset();
            document.getElementById('imagePreview').innerHTML = '';
            bookManager.uploadedImages = [];
            
            // 恢复原始提交处理
            form.onsubmit = publishBook;
            
            // 刷新我的教材页面
            showMyBooks();
        } catch (error) {
            showToast(error.message, 'error');
        }
    };
    
    // 显示发布模态框
    document.getElementById('publishModal').classList.add('show');
}

// 返回首页
function goHome() {
    document.querySelector('.main-content').style.display = 'block';
    document.getElementById('myBooksPage').style.display = 'none';
    document.getElementById('myChatsPage').style.display = 'none';
    loadBooks();
}