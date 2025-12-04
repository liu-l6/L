// 聊天管理模块
class ChatManager {
    constructor() {
        this.chats = this.loadChats();
        this.currentChat = null;
        this.unreadCount = 0;
    }

    loadChats() {
        const savedChats = localStorage.getItem('chats');
        if (savedChats) {
            return JSON.parse(savedChats);
        }
        
        // 初始化一些默认聊天数据
        const defaultChats = [
            {
                id: 1,
                bookId: 1,
                bookName: '高等数学（上册）',
                buyerId: 2,
                buyerName: '李四',
                buyerAvatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100&h=100&fit=crop&crop=face',
                sellerId: 1,
                sellerName: '张三',
                sellerAvatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&h=100&fit=crop&crop=face',
                lastMessage: '这本书还在吗？',
                lastMessageTime: '2024-01-15T15:30:00Z',
                unreadCount: 2,
                status: 0,
                createTime: '2024-01-15T15:30:00Z',
                updateTime: '2024-01-15T15:30:00Z'
            },
            {
                id: 2,
                bookId: 3,
                bookName: '数据结构',
                buyerId: 3,
                buyerName: '王五',
                buyerAvatar: 'https://images.unsplash.com/photo-1494790108755-2616b612b5bc?w=100&h=100&fit=crop&crop=face',
                sellerId: 1,
                sellerName: '张三',
                sellerAvatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&h=100&fit=crop&crop=face',
                lastMessage: '好的，明天见面交易',
                lastMessageTime: '2024-01-14T10:20:00Z',
                unreadCount: 0,
                status: 1,
                createTime: '2024-01-14T10:20:00Z',
                updateTime: '2024-01-14T10:20:00Z'
            }
        ];
        
        localStorage.setItem('chats', JSON.stringify(defaultChats));
        return defaultChats;
    }

    saveChats() {
        localStorage.setItem('chats', JSON.stringify(this.chats));
    }

    // 开始聊天
    startChat(bookId, sellerId) {
        const user = authManager.getCurrentUser();
        if (!user) {
            throw new Error('请先登录');
        }

        const book = bookManager.getBookDetail(bookId);
        if (!book) {
            throw new Error('未找到该教材');
        }

        // 检查是否已经存在聊天
        let chat = this.chats.find(c => 
            c.bookId === bookId && 
            ((c.buyerId === user.id && c.sellerId === sellerId) || 
             (c.buyerId === sellerId && c.sellerId === user.id))
        );

        if (!chat) {
            // 创建新聊天
            chat = {
                id: Date.now(),
                bookId: bookId,
                bookName: book.bookName,
                buyerId: user.id,
                buyerName: user.nickname,
                buyerAvatar: user.avatar,
                sellerId: sellerId,
                sellerName: book.wechat,
                sellerAvatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&h=100&fit=crop&crop=face',
                lastMessage: '',
                lastMessageTime: new Date().toISOString(),
                unreadCount: 0,
                status: 0,
                createTime: new Date().toISOString(),
                updateTime: new Date().toISOString(),
                messages: []
            };
            
            this.chats.unshift(chat);
            this.saveChats();
        }

        return chat;
    }

    // 获取用户的聊天列表
    getUserChats() {
        const user = authManager.getCurrentUser();
        if (!user) {
            return [];
        }

        return this.chats
            .filter(chat => chat.buyerId === user.id || chat.sellerId === user.id)
            .sort((a, b) => new Date(b.lastMessageTime) - new Date(a.lastMessageTime));
    }

    // 获取聊天详情
    getChat(chatId) {
        const chat = this.chats.find(c => c.id === chatId);
        if (!chat) {
            return null;
        }

        // 加载消息
        if (!chat.messages) {
            chat.messages = this.loadMessages(chatId);
        }

        return chat;
    }

    // 发送消息
    sendMessage(chatId, content, type = 'text') {
        const user = authManager.getCurrentUser();
        if (!user) {
            throw new Error('请先登录');
        }

        const chat = this.getChat(chatId);
        if (!chat) {
            throw new Error('未找到该聊天');
        }

        const message = {
            id: Date.now(),
            chatId: chatId,
            senderId: user.id,
            senderName: user.nickname,
            senderAvatar: user.avatar,
            content: content,
            type: type,
            createTime: new Date().toISOString()
        };

        if (!chat.messages) {
            chat.messages = [];
        }
        
        chat.messages.push(message);
        chat.lastMessage = content;
        chat.lastMessageTime = message.createTime;
        chat.updateTime = message.createTime;

        // 更新未读数
        if (chat.buyerId === user.id) {
            // 当前用户是买家，增加卖家的未读数
            chat.unreadCount = (chat.unreadCount || 0) + 1;
        } else {
            // 当前用户是卖家，增加买家的未读数
            chat.unreadCount = (chat.unreadCount || 0) + 1;
        }

        this.saveMessages(chatId, chat.messages);
        this.saveChats();

        // 发送新消息通知事件
        document.dispatchEvent(new CustomEvent('newMessage', {
            detail: { chatId, message }
        }));

        // 模拟对方回复
        setTimeout(() => {
            this.simulateReply(chatId);
        }, 2000 + Math.random() * 3000);

        return message;
    }

    // 模拟回复
    simulateReply(chatId) {
        const chat = this.getChat(chatId);
        if (!chat) return;

        const user = authManager.getCurrentUser();
        if (!user) return;

        const replies = [
            '这本书还在吗？',
            '可以便宜一点吗？',
            '什么时候可以交易？',
            '书的新旧程度如何？',
            '有笔记吗？',
            '可以见面交易吗？',
            '支持快递吗？',
            '书有破损吗？',
            '可以发更多照片吗？',
            '好的，我考虑一下'
        ];

        const randomReply = replies[Math.floor(Math.random() * replies.length)];
        
        const replyMessage = {
            id: Date.now() + 1,
            chatId: chatId,
            senderId: user.id === chat.buyerId ? chat.sellerId : chat.buyerId,
            senderName: user.id === chat.buyerId ? chat.sellerName : chat.buyerName,
            senderAvatar: user.id === chat.buyerId ? chat.sellerAvatar : chat.buyerAvatar,
            content: randomReply,
            type: 'text',
            createTime: new Date().toISOString()
        };

        chat.messages.push(replyMessage);
        chat.lastMessage = randomReply;
        chat.lastMessageTime = replyMessage.createTime;
        chat.updateTime = replyMessage.createTime;

        this.saveMessages(chatId, chat.messages);
        this.saveChats();

        // 更新未读数
        this.unreadCount++;
        this.updateUnreadBadge();

        // 如果当前正在查看这个聊天，更新界面
        if (this.currentChat && this.currentChat.id === chatId) {
            displayMessages(chat.messages);
            scrollToBottom();
        }

        // 显示新消息通知
        showNewMessageNotification(replyMessage);
    }

    // 标记已读
    markAsRead(chatId) {
        const chat = this.chats.find(c => c.id === chatId);
        if (chat) {
            chat.unreadCount = 0;
            this.saveChats();
            this.updateUnreadBadge();
        }
    }

    // 更新未读徽章
    updateUnreadBadge() {
        const totalUnread = this.chats.reduce((sum, chat) => sum + (chat.unreadCount || 0), 0);
        this.unreadCount = totalUnread;
        
        const badge = document.querySelector('.nav-item[data-tab="chats"] .badge');
        if (badge) {
            if (totalUnread > 0) {
                badge.textContent = totalUnread > 99 ? '99+' : totalUnread;
                badge.style.display = 'block';
            } else {
                badge.style.display = 'none';
            }
        }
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
        } else {
            return date.toLocaleDateString('zh-CN');
        }
    }

    // 加载消息
    loadMessages(chatId) {
        const savedMessages = localStorage.getItem(`chat_${chatId}_messages`);
        return savedMessages ? JSON.parse(savedMessages) : [];
    }

    // 保存消息
    saveMessages(chatId, messages) {
        localStorage.setItem(`chat_${chatId}_messages`, JSON.stringify(messages));
    }
}

// 初始化聊天管理器
const chatManager = new ChatManager();

// 全局函数
function startChat(bookId, sellerId) {
    try {
        const chat = chatManager.startChat(bookId, sellerId);
        openChat(chat.id);
    } catch (error) {
        showToast(error.message, 'error');
    }
}

function openChat(chatId) {
    const chat = chatManager.getChat(chatId);
    if (!chat) {
        showToast('未找到该聊天', 'error');
        return;
    }

    chatManager.currentChat = chat;
    chatManager.markAsRead(chatId);

    // 显示聊天界面
    const chatModal = document.getElementById('chatModal');
    const chatContent = document.getElementById('chatContent');
    const chatHeader = document.getElementById('chatHeader');

    // 设置聊天头部信息
    const currentUser = authManager.getCurrentUser();
    const otherParty = currentUser.id === chat.buyerId ? 
        { name: chat.sellerName, avatar: chat.sellerAvatar } : 
        { name: chat.buyerName, avatar: chat.buyerAvatar };

    chatHeader.innerHTML = `
        <div class="chat-header-info">
            <img src="${otherParty.avatar}" alt="${otherParty.name}" class="chat-avatar">
            <div class="chat-user-info">
                <h4>${otherParty.name}</h4>
                <p>关于：${chat.bookName}</p>
            </div>
        </div>
        <button class="btn btn-outline" onclick="closeChat()">
            <i class="ri-close-line"></i>
        </button>
    `;

    // 显示消息
    displayMessages(chat.messages || []);

    // 显示聊天模态框
    chatModal.classList.add('show');
    
    // 滚动到底部
    setTimeout(() => {
        scrollToBottom();
    }, 100);
}

function displayMessages(messages) {
    const chatContent = document.getElementById('chatContent');
    const currentUser = authManager.getCurrentUser();
    
    chatContent.innerHTML = '';
    
    messages.forEach(message => {
        const messageElement = createMessageElement(message, currentUser.id === message.senderId);
        chatContent.appendChild(messageElement);
    });
}

function createMessageElement(message, isOwn) {
    const messageDiv = document.createElement('div');
    messageDiv.className = `message ${isOwn ? 'message-own' : 'message-other'}`;
    
    const time = new Date(message.createTime).toLocaleTimeString('zh-CN', { 
        hour: '2-digit', 
        minute: '2-digit' 
    });
    
    messageDiv.innerHTML = `
        <div class="message-avatar">
            <img src="${message.senderAvatar}" alt="${message.senderName}">
        </div>
        <div class="message-content">
            <div class="message-bubble">
                ${message.content}
            </div>
            <div class="message-time">${time}</div>
        </div>
    `;
    
    return messageDiv;
}

function sendMessage() {
    const input = document.getElementById('messageInput');
    const content = input.value.trim();
    
    if (!content) {
        return;
    }
    
    if (!chatManager.currentChat) {
        showToast('请先选择聊天', 'error');
        return;
    }
    
    try {
        const message = chatManager.sendMessage(chatManager.currentChat.id, content);
        
        // 清空输入框
        input.value = '';
        
        // 添加消息到界面
        const chatContent = document.getElementById('chatContent');
        const messageElement = createMessageElement(message, true);
        chatContent.appendChild(messageElement);
        
        // 滚动到底部
        scrollToBottom();
        
    } catch (error) {
        showToast(error.message, 'error');
    }
}

function scrollToBottom() {
    const chatContent = document.getElementById('chatContent');
    chatContent.scrollTop = chatContent.scrollHeight;
}

function closeChat() {
    document.getElementById('chatModal').classList.remove('show');
    chatManager.currentChat = null;
}

function loadChatList() {
    const chats = chatManager.getUserChats();
    displayChatList(chats);
    chatManager.updateUnreadBadge();
}

function displayChatList(chats) {
    const chatList = document.getElementById('chatList');
    chatList.innerHTML = '';
    
    if (chats.length === 0) {
        chatList.innerHTML = '<div class="no-chats">暂无聊天消息</div>';
        return;
    }
    
    const currentUser = authManager.getCurrentUser();
    
    chats.forEach(chat => {
        const otherParty = currentUser.id === chat.buyerId ? 
            { name: chat.sellerName, avatar: chat.sellerAvatar } : 
            { name: chat.buyerName, avatar: chat.buyerAvatar };
        
        const chatItem = document.createElement('div');
        chatItem.className = 'chat-item';
        chatItem.onclick = () => openChat(chat.id);
        
        chatItem.innerHTML = `
            <div class="chat-item-avatar">
                <img src="${otherParty.avatar}" alt="${otherParty.name}">
                ${chat.unreadCount > 0 ? `<span class="unread-badge">${chat.unreadCount > 99 ? '99+' : chat.unreadCount}</span>` : ''}
            </div>
            <div class="chat-item-content">
                <div class="chat-item-header">
                    <h4>${otherParty.name}</h4>
                    <span class="chat-time">${chatManager.formatTime(chat.lastMessageTime)}</span>
                </div>
                <p class="chat-item-book">关于：${chat.bookName}</p>
                <p class="chat-item-message">${chat.lastMessage || '暂无消息'}</p>
            </div>
            <div class="chat-item-status">
                <span class="status-badge ${bookManager.getStatusClass(chat.status)}">
                    ${chatManager.getStatusText(chat.status)}
                </span>
            </div>
        `;
        
        chatList.appendChild(chatItem);
    });
}

function showNewMessageNotification(message) {
    // 创建通知元素
    const notification = document.createElement('div');
    notification.className = 'message-notification fade-in';
    notification.innerHTML = `
        <div class="notification-content">
            <img src="${message.senderAvatar}" alt="${message.senderName}" class="notification-avatar">
            <div class="notification-info">
                <h4>${message.senderName}</h4>
                <p>${message.content}</p>
            </div>
        </div>
    `;
    
    document.body.appendChild(notification);
    
    // 3秒后自动移除
    setTimeout(() => {
        notification.remove();
    }, 3000);
    
    // 点击通知打开聊天
    notification.onclick = () => {
        const chat = chatManager.chats.find(c => c.messages && c.messages.some(m => m.id === message.id));
        if (chat) {
            openChat(chat.id);
        }
        notification.remove();
    };
}

// 监听Enter键发送消息
document.addEventListener('DOMContentLoaded', function() {
    const messageInput = document.getElementById('messageInput');
    if (messageInput) {
        messageInput.addEventListener('keypress', function(e) {
            if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                sendMessage();
            }
        });
    }
});