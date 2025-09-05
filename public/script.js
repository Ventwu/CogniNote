// 全局状态管理
class AppState {
    constructor() {
        this.currentNote = null;
        this.currentNotebook = 'default';
        this.notes = [];
        this.notebooks = [];
        this.tags = [];
        this.tasks = [];
        this.isPreviewMode = false;
        this.theme = localStorage.getItem('theme') || 'light';
        this.selectedText = '';
        this.lastAiResult = '';
        this.selectedTag = null;
        this.taskFilter = 'all';
        this.isHomePage = true; // 新增：标记是否在主页
        this.isRecording = false; // 新增：语音录制状态
        this.recognition = null; // 新增：语音识别对象
        this.isChartView = false; // 新增：图表视图状态
    }
    
    // 新增：切换到主页
    showHomePage() {
        this.isHomePage = true;
        document.getElementById('homeContainer').style.display = 'flex';
        document.getElementById('appContainer').style.display = 'none';
        this.loadRecentTodos();
    }
    
    // 新增：切换到记事本界面
    showNotebookApp() {
        this.isHomePage = false;
        document.getElementById('homeContainer').style.display = 'none';
        document.getElementById('appContainer').style.display = 'flex';
        // 加载待办事项到任务中心
        this.loadRecentTodos();
        // 更新任务统计
        this.updateTaskSummary();
    }
    
    // 新增：加载近期待办事项
    async loadRecentTodos() {
        try {
            const tasks = await ApiService.getTasks();
            const recentTasks = tasks
                .filter(task => !task.completed)
                .sort((a, b) => new Date(a.dueDate || a.createdAt) - new Date(b.dueDate || b.createdAt))
                .slice(0, 5); // 只显示前5个
            
            this.renderTodos(recentTasks);
        } catch (error) {
            console.error('加载待办事项失败:', error);
        }
    }
    
    // 新增：渲染待办事项
    renderTodos(todos) {
        // 根据当前页面选择不同的容器
        const todosList = this.isHomePage ? 
            document.getElementById('todosList') : 
            document.getElementById('tasksList');
        
        if (!todosList) return;
        
        if (todos.length === 0) {
            const emptyMessage = this.isHomePage ? 
                '<div class="todo-item"><div class="todo-text">暂无待办事项</div></div>' :
                '<div class="task-item"><div class="task-content"><div class="task-title">暂无待办事项</div></div></div>';
            todosList.innerHTML = emptyMessage;
            return;
        }
        
        if (this.isHomePage) {
            // 主页样式
            todosList.innerHTML = todos.map(todo => {
                const dueDate = todo.dueDate ? new Date(todo.dueDate) : null;
                let deadlineClass = '';
                let deadlineText = '';
                
                if (dueDate) {
                    const today = new Date();
                    const timeDiff = dueDate.getTime() - today.getTime();
                    const daysDiff = Math.ceil(timeDiff / (1000 * 3600 * 24));
                    
                    if (daysDiff < 0) {
                        deadlineClass = 'overdue';
                        deadlineText = `逾期 ${Math.abs(daysDiff)} 天`;
                    } else if (daysDiff === 0) {
                        deadlineClass = 'today';
                        deadlineText = '今天截止';
                    } else if (daysDiff <= 3) {
                        deadlineClass = 'upcoming';
                        deadlineText = `${daysDiff} 天后截止`;
                    } else {
                        deadlineText = dueDate.toLocaleDateString();
                    }
                }
                
                return `
                    <div class="todo-item" data-id="${todo.id}">
                        <div class="todo-checkbox ${todo.completed ? 'completed' : ''}" onclick="app.toggleTodo('${todo.id}')"></div>
                        <div class="todo-content">
                            <div class="todo-text ${todo.completed ? 'completed' : ''}">${todo.title}</div>
                            ${deadlineText ? `<div class="todo-deadline ${deadlineClass}">${deadlineText}</div>` : ''}
                        </div>
                    </div>
                `;
            }).join('');
        } else {
            // 记事本页面任务中心样式
            todosList.innerHTML = todos.map(todo => {
                const dueDate = todo.dueDate ? new Date(todo.dueDate).toLocaleDateString() : '';
                const isOverdue = todo.dueDate && !todo.completed && new Date(todo.dueDate) < new Date();
                return `
                    <div class="task-item ${todo.completed ? 'completed' : ''} ${isOverdue ? 'overdue' : ''}" data-id="${todo.id}">
                        <input type="checkbox" class="task-checkbox" ${todo.completed ? 'checked' : ''} onchange="app.toggleTodo('${todo.id}')">
                        <div class="task-content">
                            <div class="task-title">${todo.title}</div>
                            ${dueDate ? `<div class="task-meta"><span class="task-due-date ${isOverdue ? 'overdue' : ''}">${dueDate}</span></div>` : ''}
                        </div>
                    </div>
                `;
            }).join('');
        }
    }
    
    // 新增：切换待办事项状态
    async toggleTodo(todoId) {
        try {
            const todo = this.tasks.find(t => t.id === todoId);
            if (todo) {
                await ApiService.updateTask(todoId, { completed: !todo.completed });
                await this.loadRecentTodos();
            }
        } catch (error) {
            console.error('更新待办事项失败:', error);
        }
    }
    
    // 新增：初始化语音识别
    initSpeechRecognition() {
        if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
            const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
            this.recognition = new SpeechRecognition();
            this.recognition.continuous = false;
            this.recognition.interimResults = false;
            this.recognition.lang = 'zh-CN';
            
            this.recognition.onstart = () => {
                this.isRecording = true;
                const voiceBtn = document.getElementById('voiceBtn');
                if (voiceBtn) {
                    voiceBtn.innerHTML = '<i class="fas fa-stop"></i>';
                    voiceBtn.style.background = 'linear-gradient(135deg, #ff4757, #ff3742)';
                }
            };
            
            this.recognition.onresult = (event) => {
                const transcript = event.results[0][0].transcript;
                const quickInput = document.getElementById('quickInput');
                if (quickInput) {
                    // 追加模式：如果已有内容，在后面添加空格和新内容
                    const currentValue = quickInput.value.trim();
                    quickInput.value = currentValue ? currentValue + ' ' + transcript : transcript;
                }
            };
            
            this.recognition.onend = () => {
                this.isRecording = false;
                const voiceBtn = document.getElementById('voiceBtn');
                if (voiceBtn) {
                    voiceBtn.innerHTML = '<i class="fas fa-microphone"></i>';
                    voiceBtn.style.background = '';
                }
            };
            
            this.recognition.onerror = (event) => {
                console.error('语音识别错误:', event.error);
                this.isRecording = false;
                const voiceBtn = document.getElementById('voiceBtn');
                if (voiceBtn) {
                    voiceBtn.innerHTML = '<i class="fas fa-microphone"></i>';
                    voiceBtn.style.background = '';
                }
            };
        }
    }
    
    // 新增：开始/停止语音输入
    toggleVoiceInput() {
        if (!this.recognition) {
            alert('您的浏览器不支持语音识别功能');
            return;
        }
        
        if (this.isRecording) {
            this.recognition.stop();
        } else {
            this.recognition.start();
        }
    }
    
    // 新增：快速保存输入内容
    async quickSave() {
        const quickInput = document.getElementById('quickInput');
        if (!quickInput || !quickInput.value.trim()) {
            alert('请输入内容');
            return;
        }
        
        try {
            const noteData = {
                title: quickInput.value.substring(0, 50) + (quickInput.value.length > 50 ? '...' : ''),
                content: quickInput.value,
                notebookId: this.currentNotebook,
                tags: [],
                color: '#ffffff'
            };
            
            await ApiService.createNote(noteData);
            quickInput.value = '';
            
            // 显示保存成功提示
            this.showToast('保存成功！', 'success');
            
            // 刷新数据 - 通过全局app对象调用
            if (window.app) {
                await window.app.loadData();
            }
        } catch (error) {
            console.error('保存失败:', error);
            this.showToast('保存失败，请重试', 'error');
        }
    }
    
    // 新增：显示提示消息
    showToast(message, type = 'info') {
        const toast = document.createElement('div');
        toast.className = `toast toast-${type}`;
        toast.textContent = message;
        toast.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: ${type === 'success' ? '#4caf50' : type === 'error' ? '#f44336' : '#2196f3'};
            color: white;
            padding: 12px 24px;
            border-radius: 8px;
            box-shadow: 0 4px 12px rgba(0,0,0,0.15);
            z-index: 10000;
            animation: slideIn 0.3s ease;
        `;
        
        document.body.appendChild(toast);
        
        setTimeout(() => {
            toast.style.animation = 'slideOut 0.3s ease';
            setTimeout(() => {
                document.body.removeChild(toast);
            }, 300);
        }, 3000);
    }

    setCurrentNote(note) {
        this.currentNote = note;
        this.updateEditor();
    }

    updateEditor() {
        const noteTitle = document.getElementById('noteTitle');
        const noteColor = document.getElementById('noteColor');
        const noteCompleted = document.getElementById('noteCompleted');
        const noteDueDate = document.getElementById('noteDueDate');
        const noteDate = document.getElementById('noteDate');
        const noteTags = document.getElementById('noteTags');
        
        if (!this.currentNote) {
            if (noteTitle) noteTitle.value = '';
            if (noteColor) noteColor.value = '#ffffff';
            if (noteCompleted) noteCompleted.checked = false;
            if (noteDueDate) noteDueDate.value = '';
            if (noteDate) noteDate.textContent = '';
            if (noteTags) noteTags.innerHTML = '';
            return;
        }

        if (noteTitle) noteTitle.value = this.currentNote.title || '';
        if (noteColor) noteColor.value = this.currentNote.color || '#ffffff';
        if (noteCompleted) noteCompleted.checked = this.currentNote.completed || false;
        if (noteDueDate) {
            if (this.currentNote.dueDate) {
                const dueDate = new Date(this.currentNote.dueDate);
                const localDate = new Date(dueDate.getTime() - dueDate.getTimezoneOffset() * 60000);
                noteDueDate.value = localDate.toISOString().slice(0, 16);
            } else {
                noteDueDate.value = '';
            }
        }
        
        if (noteDate) {
            const date = new Date(this.currentNote.updatedAt || this.currentNote.createdAt);
            noteDate.textContent = `更新于 ${date.toLocaleString()}`;
        }
        
        this.renderNoteTags();
        this.updateMarkdownPreview();
    }

    renderNoteTags() {
        const container = document.getElementById('noteTags');
        container.innerHTML = '';
        
        if (this.currentNote && this.currentNote.tags) {
            this.currentNote.tags.forEach(tagName => {
                const tag = this.tags.find(t => t.name === tagName);
                const tagElement = document.createElement('div');
                tagElement.className = 'note-tag-item';
                tagElement.style.backgroundColor = tag ? tag.color : '#007bff';
                tagElement.innerHTML = `
                    <span>${tagName}</span>
                    <button class="note-tag-remove" onclick="app.removeTag('${tagName}')">
                        <i class="fas fa-times"></i>
                    </button>
                `;
                container.appendChild(tagElement);
            });
        }
    }

    updateMarkdownPreview() {
        const preview = document.getElementById('markdownPreview');
        
        if (preview && this.currentNote) {
            const content = this.currentNote.content || '';
            if (content) {
                const html = marked.parse(content);
                preview.innerHTML = DOMPurify.sanitize(html);
            } else {
                preview.innerHTML = '<p class="ai-placeholder">开始写作以查看预览...</p>';
            }
        }
    }
}

// API 服务
class ApiService {
    static async request(url, options = {}) {
        try {
            const response = await fetch(url, {
                headers: {
                    'Content-Type': 'application/json',
                    ...options.headers
                },
                ...options
            });
            
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            
            return await response.json();
        } catch (error) {
            console.error('API request failed:', error);
            throw error;
        }
    }

    static async getNotebooks() {
        return await this.request('/api/notebooks');
    }

    static async createNotebook(name) {
        return await this.request('/api/notebooks', {
            method: 'POST',
            body: JSON.stringify({ name })
        });
    }

    static async getNotes(notebookId = null) {
        const url = notebookId ? `/api/notes?notebookId=${notebookId}` : '/api/notes';
        return await this.request(url);
    }

    static async createNote(noteData) {
        return await this.request('/api/notes', {
            method: 'POST',
            body: JSON.stringify(noteData)
        });
    }

    static async updateNote(id, updates) {
        return await this.request(`/api/notes/${id}`, {
            method: 'PUT',
            body: JSON.stringify(updates)
        });
    }

    static async deleteNote(id) {
        return await this.request(`/api/notes/${id}`, {
            method: 'DELETE'
        });
    }

    static async getTags() {
        return await this.request('/api/tags');
    }

    static async createTag(name, color) {
        return await this.request('/api/tags', {
            method: 'POST',
            body: JSON.stringify({ name, color })
        });
    }

    static async getTasks() {
        return await this.request('/api/tasks');
    }

    static async createTask(taskData) {
        return await this.request('/api/tasks', {
            method: 'POST',
            body: JSON.stringify(taskData)
        });
    }

    static async updateTask(id, updates) {
        return await this.request(`/api/tasks/${id}`, {
            method: 'PUT',
            body: JSON.stringify(updates)
        });
    }

    static async deleteTask(id) {
        return await this.request(`/api/tasks/${id}`, {
            method: 'DELETE'
        });
    }


}

// 主应用类
class CogniNoteApp {
    constructor() {
        this.state = new AppState();
        this.init();
    }

    async init() {
        this.setupTheme();
        this.setupEventListeners();
        await this.loadData();
        
        // 初始化语音识别
        this.state.initSpeechRecognition();
        
        // 显示主页
        this.state.showHomePage();
        
        // 初始化块编辑器
        this.initBlockEditor();
        
        // 加载背景设置
        this.loadBackgroundSettings();
    }

    loadNoteContent(note) {
        const noteTitle = document.getElementById('noteTitle');
        
        if (noteTitle) {
            noteTitle.value = note.title;
        }
        
        // 加载内容到块编辑器
        if (this.blockEditor) {
            if (note.blocks) {
                // 如果有块数据，直接加载
                this.blockEditor.setContent({ blocks: note.blocks });
            } else if (note.content) {
                // 如果只有文本内容，转换为块
                this.blockEditor.setContent(note.content);
            } else {
                // 清空编辑器
                this.blockEditor.clear();
            }
        }
        
        this.state.updateMarkdownPreview();
    }

    initBlockEditor() {
        const editorContainer = document.getElementById('note-content');
        if (editorContainer) {
            // 清空原有内容
            editorContainer.innerHTML = '';
            
            // 初始化块编辑器实例
            this.blockEditor = new BlockEditor(editorContainer, {
                placeholder: '开始写作...',
                autoSave: true,
                autoSaveDelay: 1000
            });
            
            // 监听编辑器保存事件
            editorContainer.addEventListener('editor:save', (e) => {
                const { content, blocks } = e.detail;
                if (this.state.currentNote) {
                    this.updateCurrentNote({ 
                        content: content.markdown || content,
                        blocks: blocks
                    });
                }
            });
        }
    }

    setupTheme() {
        document.documentElement.setAttribute('data-theme', this.state.theme);
        const themeIcon = document.querySelector('#themeToggle i');
        themeIcon.className = this.state.theme === 'dark' ? 'fas fa-sun' : 'fas fa-moon';
    }

    setupEventListeners() {
        // 主题切换
        document.getElementById('themeToggle').addEventListener('click', () => {
            this.toggleTheme();
        });

        // 新建笔记
        document.getElementById('newNoteBtn').addEventListener('click', () => {
            this.createNewNote();
        });

        // 新建笔记本按钮
        document.getElementById('newNotebookBtn').addEventListener('click', () => {
            this.showCreateNotebookModal();
        });
        
        // 新建标签按钮
        document.getElementById('newTagBtn').addEventListener('click', () => {
            this.showCreateTagModal();
        });
        
        // 新建任务按钮
        const newTaskBtn = document.getElementById('newTaskBtn');
        if (newTaskBtn) {
            newTaskBtn.addEventListener('click', () => {
                this.showCreateTaskModal();
            });
        }
        
        // 任务过滤器
        const filterBtns = document.querySelectorAll('.filter-btn');
        filterBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                filterBtns.forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                this.state.taskFilter = btn.dataset.filter;
                this.renderTasks();
            });
        });

        // 搜索
        document.getElementById('searchInput').addEventListener('input', (e) => {
            this.searchNotes(e.target.value);
        });

        // 笔记标题变化
        document.getElementById('noteTitle').addEventListener('input', (e) => {
            this.updateCurrentNote({ title: e.target.value });
        });

        // 笔记内容变化 - 块编辑器会通过自定义事件处理
        // document.getElementById('noteContent') 已被块编辑器替换

        // 笔记颜色变化
        document.getElementById('noteColor').addEventListener('change', (e) => {
            this.updateCurrentNote({ color: e.target.value });
        });

        // 笔记完成状态变化
        document.getElementById('noteCompleted').addEventListener('change', (e) => {
            this.updateCurrentNote({ completed: e.target.checked });
        });

        // 笔记截止日期变化
        document.getElementById('noteDueDate').addEventListener('change', (e) => {
            const dueDate = e.target.value ? new Date(e.target.value).toISOString() : null;
            this.updateCurrentNote({ dueDate: dueDate });
        });

        // 标签输入
        const tagInput = document.getElementById('tagInput');
        
        // 创建标签下拉列表
        const tagDropdown = document.createElement('div');
        tagDropdown.className = 'tag-dropdown';
        tagDropdown.style.display = 'none';
        tagInput.parentNode.appendChild(tagDropdown);
        
        // 输入事件 - 显示匹配的标签
        tagInput.addEventListener('input', (e) => {
            const value = e.target.value.trim().toLowerCase();
            if (value.length === 0) {
                tagDropdown.style.display = 'none';
                return;
            }
            
            const matchingTags = this.state.tags.filter(tag => 
                tag.name.toLowerCase().includes(value) &&
                (!this.state.currentNote?.tags || !this.state.currentNote.tags.includes(tag.name))
            );
            
            if (matchingTags.length > 0) {
                tagDropdown.innerHTML = matchingTags.map(tag => 
                    `<div class="tag-dropdown-item" data-tag="${tag.name}">
                        <div class="tag-color" style="background-color: ${tag.color}"></div>
                        <span>${tag.name}</span>
                    </div>`
                ).join('');
                
                // 添加下拉项点击事件
                tagDropdown.querySelectorAll('.tag-dropdown-item').forEach(item => {
                    item.addEventListener('click', () => {
                        const tagName = item.dataset.tag;
                        this.addTag(tagName);
                        tagInput.value = '';
                        tagDropdown.style.display = 'none';
                    });
                });
                
                tagDropdown.style.display = 'block';
            } else {
                tagDropdown.style.display = 'none';
            }
        });
        
        // 键盘事件
        tagInput.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') {
                e.preventDefault();
                const value = e.target.value.trim();
                if (value) {
                    this.addTag(value);
                    e.target.value = '';
                    tagDropdown.style.display = 'none';
                }
            } else if (e.key === 'Escape') {
                tagDropdown.style.display = 'none';
                e.target.blur();
            }
        });
        
        // 失去焦点时隐藏下拉列表
        tagInput.addEventListener('blur', () => {
            setTimeout(() => {
                tagDropdown.style.display = 'none';
            }, 200); // 延迟隐藏，允许点击下拉项
        });

        // 保存按钮
        document.getElementById('saveBtn').addEventListener('click', () => {
            this.saveCurrentNote();
        });

        // 预览按钮 - 块编辑器有自己的预览功能
        const previewBtn = document.getElementById('previewBtn');
        if (previewBtn) {
            previewBtn.addEventListener('click', () => {
                this.togglePreview();
            });
        }



        // 表单提交事件
        const aiSettingsForm = document.getElementById('aiSettingsForm');
        if (aiSettingsForm) {
            aiSettingsForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.handleAiSettingsSubmit();
            });
        }

        // 模态框控制
        document.getElementById('closeModal').addEventListener('click', () => {
            this.hideModal();
        });

        document.getElementById('modalCancel').addEventListener('click', () => {
            this.hideModal();
        });



        // 背景图片上传
        const backgroundImage = document.getElementById('backgroundImage');
        if (backgroundImage) {
            backgroundImage.addEventListener('change', (e) => {
                this.handleBackgroundImageUpload(e);
            });
        }

        // 背景预览点击
        const backgroundPreview = document.getElementById('backgroundPreview');
        if (backgroundPreview) {
            backgroundPreview.addEventListener('click', () => {
                backgroundImage.click();
            });
        }

        // 背景透明度滑块
        const backgroundOpacity = document.getElementById('backgroundOpacity');
        if (backgroundOpacity) {
            backgroundOpacity.addEventListener('input', (e) => {
                this.updateBackgroundOpacity(e.target.value);
                document.getElementById('backgroundOpacityValue').textContent = e.target.value;
            });
        }

        // 背景模糊度滑块
        const backgroundBlur = document.getElementById('backgroundBlur');
        if (backgroundBlur) {
            backgroundBlur.addEventListener('input', (e) => {
                this.updateBackgroundBlur(e.target.value);
                document.getElementById('backgroundBlurValue').textContent = e.target.value + 'px';
            });
        }

        // 移除背景图片
        const removeBackground = document.getElementById('removeBackground');
        if (removeBackground) {
            removeBackground.addEventListener('click', () => {
                this.removeBackgroundImage();
            });
        }

        // 文本选择处理 - 块编辑器会处理文本选择
        // document.getElementById('noteContent') 已被块编辑器替换

        // 笔记本选择器
        const notebookSelect = document.getElementById('notebookSelect');
        if (notebookSelect) {
            notebookSelect.addEventListener('change', (e) => {
                this.state.currentNotebook = e.target.value;
                this.renderNotes();
            });
        }
        
        // 图表视图按钮
        const chartViewBtn = document.getElementById('chartViewBtn');
        if (chartViewBtn) {
            chartViewBtn.addEventListener('click', () => {
                this.toggleChartView();
            });
        }

        // 工具栏按钮
        this.setupToolbarButtons();

        // 快捷键
        document.addEventListener('keydown', (e) => {
            this.handleKeyboardShortcuts(e);
        });
        
        // 主页相关事件监听器
        this.setupHomeEventListeners();
    }

    setupHomeEventListeners() {
        
        // 设置按钮
        const settingsBtn = document.getElementById('settingsBtn');
        if (settingsBtn) {
            settingsBtn.addEventListener('click', () => {
                console.log('设置按钮被点击');
                this.showAiSettingsModal();
            });
        } else {
            console.log('未找到设置按钮元素');
        }
        
        // 语音输入按钮
        const voiceBtn = document.getElementById('voiceBtn');
        if (voiceBtn) {
            voiceBtn.addEventListener('click', () => {
                this.state.toggleVoiceInput();
            });
        }
        
        // 快速保存按钮
        const quickSaveBtn = document.getElementById('quickSaveBtn');
        if (quickSaveBtn) {
            quickSaveBtn.addEventListener('click', () => {
                this.state.quickSave();
            });
        }
        
        // AI对话按钮
        const aiChatBtn = document.getElementById('aiChatBtn');
        if (aiChatBtn) {
            aiChatBtn.addEventListener('click', () => {
                this.showAiChatModal();
            });
        }
        
        // 关闭AI对话框
        const closeAiChat = document.getElementById('closeAiChat');
        if (closeAiChat) {
            closeAiChat.addEventListener('click', () => {
                this.hideAiChatModal();
            });
        }
        
        // 发送AI消息
        const sendAiMessage = document.getElementById('sendAiMessage');
        if (sendAiMessage) {
            sendAiMessage.addEventListener('click', () => {
                this.sendAiMessage();
            });
        }
        
        // AI输入框回车发送
        const aiChatInput = document.getElementById('aiChatInput');
        if (aiChatInput) {
            aiChatInput.addEventListener('keypress', (e) => {
                if (e.key === 'Enter') {
                    this.sendAiMessage();
                }
            });
        }
        
        // 保存对话到记事本
        const saveToNote = document.getElementById('saveToNote');
        if (saveToNote) {
            saveToNote.addEventListener('click', () => {
                this.saveAiChatToNote();
            });
        }
        
        // 清除对话按钮
        const clearChatBtn = document.getElementById('clearChatBtn');
        if (clearChatBtn) {
            clearChatBtn.addEventListener('click', () => {
                this.clearChat();
            });
        }
        
        // AI设置按钮
        const aiSettingsBtn = document.getElementById('aiSettingsBtn');
        if (aiSettingsBtn) {
            aiSettingsBtn.addEventListener('click', () => {
                this.showAiSettingsModal();
            });
        }
        
        // 关闭AI设置模态框
        const closeAiSettings = document.getElementById('closeAiSettings');
        if (closeAiSettings) {
            closeAiSettings.addEventListener('click', () => {
                this.hideAiSettingsModal();
            });
        }
        
        // AI设置表单提交
        const aiSettingsForm = document.getElementById('aiSettingsForm');
        if (aiSettingsForm) {
            aiSettingsForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.handleAiSettingsSubmit();
            });
        }
        
        // AI模型选择变化时更新API密钥可见性
        const aiModelSelect = document.getElementById('aiModelSelect');
        if (aiModelSelect) {
            aiModelSelect.addEventListener('change', () => {
                this.updateApiKeyVisibility();
            });
        }
        
        // AI设置取消按钮
        const aiSettingsCancel = document.getElementById('aiSettingsCancel');
        if (aiSettingsCancel) {
            aiSettingsCancel.addEventListener('click', () => {
                this.hideAiSettingsModal();
            });
        }
        
        // 创造性滑块值更新
        const creativitySlider = document.getElementById('aiTemperature');
        const creativityValue = document.getElementById('temperatureValue');
        if (creativitySlider && creativityValue) {
            creativitySlider.addEventListener('input', () => {
                creativityValue.textContent = creativitySlider.value;
            });
        }
        
        // 最大回复长度滑块值更新
        const maxLengthSlider = document.getElementById('aiMaxTokens');
        const maxLengthValue = document.getElementById('maxTokensValue');
        if (maxLengthSlider && maxLengthValue) {
            maxLengthSlider.addEventListener('input', () => {
                maxLengthValue.textContent = maxLengthSlider.value;
            });
        }
        
        // 进入记事本按钮
        const accessBtn = document.getElementById('accessBtn');
        if (accessBtn) {
            accessBtn.addEventListener('click', () => {
                this.state.showNotebookApp();
            });
        }
        
        // 返回主页按钮
        const homeBtn = document.getElementById('homeBtn');
        if (homeBtn) {
            homeBtn.addEventListener('click', () => {
                this.state.showHomePage();
            });
        }
        
        // 快速输入框回车事件
        const quickInput = document.getElementById('quickInput');
        if (quickInput) {
            quickInput.addEventListener('keypress', (e) => {
                if (e.key === 'Enter') {
                    this.state.quickSave();
                }
            });
        }
        
        // 时钟样式选择按钮
        const clockStyleBtn = document.getElementById('clockStyleBtn');
        if (clockStyleBtn) {
            clockStyleBtn.addEventListener('click', () => {
                window.open('clock-preview.html', '_blank');
            });
        }
        
        // 移除背景图片按钮
        const removeBgBtn = document.getElementById('removeBgBtn');
        if (removeBgBtn) {
            removeBgBtn.addEventListener('click', () => {
                this.removeBackgroundImage();
            });
        }
    }

    setupToolbarButtons() {
        const buttons = {
            'boldBtn': () => this.formatText('**', '**'),
            'italicBtn': () => this.formatText('*', '*'),
            'underlineBtn': () => this.formatText('<u>', '</u>'),
            'h1Btn': () => this.formatText('# ', ''),
            'h2Btn': () => this.formatText('## ', ''),
            'h3Btn': () => this.formatText('### ', ''),
            'listBtn': () => this.formatText('- ', ''),
            'numberedListBtn': () => this.formatText('1. ', ''),
            'checklistBtn': () => this.formatText('- [ ] ', '')
        };

        Object.entries(buttons).forEach(([id, handler]) => {
            const element = document.getElementById(id);
            if (element) {
                element.addEventListener('click', handler);
            }
        });
        
        // 设置工具栏交互逻辑
        this.setupToolbarInteraction();
    }
    
    setupToolbarInteraction() {
        const toolbar = document.querySelector('.editor-toolbar');
        const editorBody = document.querySelector('.editor-body');
        const noteContent = document.getElementById('note-content');
        
        if (!toolbar || !editorBody || !noteContent) return;
        
        // 编辑器获得焦点时显示工具栏
        noteContent.addEventListener('focus', () => {
            toolbar.classList.add('active');
        });
        
        // 编辑器失去焦点时隐藏工具栏（延迟执行，避免点击工具栏按钮时立即隐藏）
        noteContent.addEventListener('blur', () => {
            setTimeout(() => {
                if (!toolbar.matches(':hover') && !noteContent.matches(':focus')) {
                    toolbar.classList.remove('active');
                }
            }, 200);
        });
        
        // 工具栏悬停时保持显示
        toolbar.addEventListener('mouseenter', () => {
            toolbar.classList.add('active');
        });
        
        // 工具栏失去悬停时隐藏（如果编辑器也没有焦点）
        toolbar.addEventListener('mouseleave', () => {
            setTimeout(() => {
                if (!noteContent.matches(':focus')) {
                    toolbar.classList.remove('active');
                }
            }, 200);
        });
        

    }

    async loadData() {
        try {
            this.state.notebooks = await ApiService.getNotebooks();
            this.state.tags = await ApiService.getTags();
            this.state.notes = await ApiService.getNotes();
            this.state.tasks = await ApiService.getTasks();
            
            // 加载数据后渲染界面
            this.render();
            
            // 更新笔记本选择器
            this.updateNotebookSelector();
            
            // 如果在主页，也要更新待办事项显示
            if (this.state.isHomePage) {
                this.state.loadRecentTodos();
            }
        } catch (error) {
            console.error('Failed to load data:', error);
            this.showNotification('加载数据失败', 'error');
        }
    }

    render() {
        this.renderNotebooks();
        this.renderTags();
        this.renderNotes();
        this.renderTasks();
        this.updateTaskSummary();
    }

    renderNotebooks() {
        const container = document.getElementById('notebooksList');
        container.innerHTML = '';

        this.state.notebooks.forEach(notebook => {
            const item = document.createElement('div');
            item.className = `notebook-item ${notebook.id === this.state.currentNotebook ? 'active' : ''}`;
            item.innerHTML = `
                <i class="fas fa-folder"></i>
                <span>${notebook.name}</span>
                ${notebook.id !== 'default' ? '<i class="fas fa-ellipsis-v notebook-menu-btn"></i>' : ''}
            `;
            
            item.addEventListener('click', (e) => {
                if (!e.target.classList.contains('notebook-menu-btn')) {
                    this.selectNotebook(notebook.id);
                }
            });
            
            // 添加右键菜单
            if (notebook.id !== 'default') {
                const menuBtn = item.querySelector('.notebook-menu-btn');
                if (menuBtn) {
                    menuBtn.addEventListener('click', (e) => {
                        e.stopPropagation();
                        this.showNotebookContextMenu(e, notebook);
                    });
                }
            }
            
            container.appendChild(item);
        });
    }

    renderTags() {
        const container = document.getElementById('tagsList');
        container.innerHTML = '';

        this.state.tags.forEach(tag => {
            const item = document.createElement('div');
            item.className = 'tag-item';
            item.innerHTML = `
                <div class="tag-info">
                    <div class="tag-color" style="background-color: ${tag.color}"></div>
                    <span>${tag.name}</span>
                </div>
                <button class="tag-menu-btn" title="更多操作">
                    <i class="fas fa-ellipsis-h"></i>
                </button>
            `;
            
            const menuBtn = item.querySelector('.tag-menu-btn');
            const tagInfo = item.querySelector('.tag-info');
            
            // 标签信息点击事件
            tagInfo.addEventListener('click', () => {
                this.state.selectedTag = this.state.selectedTag === tag.name ? null : tag.name;
                this.renderTags();
                this.renderNotes();
            });
            
            // 菜单按钮点击事件
            menuBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                this.showTagContextMenu(e, tag);
            });
            
            if (this.state.selectedTag === tag.name) {
                item.classList.add('active');
            }
            
            container.appendChild(item);
        });
    }

    renderNotes() {
        const container = document.getElementById('notesList');
        container.innerHTML = '';

        const filteredNotes = this.state.notes.filter(note => {
            // 如果currentNotebook为空或null，显示所有笔记
            if (!this.state.currentNotebook || this.state.currentNotebook === '') {
                return true;
            }
            // 否则只显示匹配的笔记本的笔记
            return note.notebookId === this.state.currentNotebook;
        });

        if (filteredNotes.length === 0) {
            container.innerHTML = '<div class="ai-placeholder">暂无笔记，点击"新建笔记"开始创作</div>';
            return;
        }

        filteredNotes.forEach(note => {
            const item = document.createElement('div');
            item.className = `note-item ${note.id === this.state.currentNote?.id ? 'active' : ''}`;
            
            // 设置整个note-item的背景色
            if (note.color && note.color !== '#ffffff') {
                item.style.backgroundColor = note.color + '40'; // 添加透明度
                item.style.borderColor = note.color + '80';
            }
            
            const preview = note.content ? note.content.substring(0, 100) + '...' : '无内容';
            const date = new Date(note.updatedAt || note.createdAt).toLocaleDateString();
            
            item.innerHTML = `
                <div class="note-item-header">
                    <div class="note-item-title">${note.title || '无标题'}</div>
                    <div class="note-item-date">${date}</div>
                    <button class="note-menu-btn" title="更多操作">
                        <i class="fas fa-ellipsis-v"></i>
                    </button>
                </div>
                <div class="note-item-preview">${preview}</div>
                <div class="note-item-footer">
                    <div class="note-item-tags">
                        ${(note.tags || []).map(tag => `<span class="note-tag">${tag}</span>`).join('')}
                    </div>
                    <div class="note-item-status">
                        <div class="note-completion-toggle ${note.completed ? 'completed' : 'pending'}" 
                             title="${note.completed ? '标记为待办' : '标记为已完成'}" 
                             data-note-id="${note.id}">
                            <i class="fas ${note.completed ? 'fa-check-circle' : 'fa-circle'}"></i>
                        </div>
                    </div>
                </div>
            `;
            
            // 添加点击事件（排除菜单按钮和完成状态切换按钮）
            item.addEventListener('click', (e) => {
                if (!e.target.closest('.note-menu-btn') && !e.target.closest('.note-completion-toggle')) {
                    this.selectNote(note);
                }
            });
            
            // 添加菜单按钮事件
            const menuBtn = item.querySelector('.note-menu-btn');
            menuBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                this.showNoteContextMenu(e, note);
            });
            
            // 添加完成状态切换事件
            const completionToggle = item.querySelector('.note-completion-toggle');
            completionToggle.addEventListener('click', (e) => {
                e.stopPropagation();
                this.toggleNoteCompletion(note);
            });
            
            container.appendChild(item);
        });
    }

    updateTaskSummary() {
        const pendingTasks = document.getElementById('pendingTasks');
        const completedTasks = document.getElementById('completedTasks');
        
        const pending = this.state.tasks.filter(task => !task.completed).length;
        const completed = this.state.tasks.filter(task => task.completed).length;
        
        if (pendingTasks) pendingTasks.textContent = pending;
        if (completedTasks) completedTasks.textContent = completed;
    }

    // 切换图表视图
    toggleChartView() {
        this.state.isChartView = !this.state.isChartView;
        const chartViewBtn = document.getElementById('chartViewBtn');
        const notesContainer = document.getElementById('notesContainer');
        
        if (this.state.isChartView) {
            chartViewBtn.innerHTML = '<i class="fas fa-list"></i>';
            chartViewBtn.title = '列表视图';
            notesContainer.classList.add('chart-view');
            this.renderNotesChart();
        } else {
            chartViewBtn.innerHTML = '<i class="fas fa-chart-bar"></i>';
            chartViewBtn.title = '图表视图';
            notesContainer.classList.remove('chart-view');
            this.renderNotes();
        }
    }

    // 渲染笔记图表视图
    renderNotesChart() {
        const container = document.getElementById('notesContainer');
        const filteredNotes = this.getFilteredNotes();
        
        if (filteredNotes.length === 0) {
            container.innerHTML = '<div class="ai-placeholder">暂无笔记，点击"新建笔记"开始创作</div>';
            return;
        }

        // 按颜色分组笔记
        const notesByColor = {};
        filteredNotes.forEach(note => {
            const color = note.color || '#ffffff';
            if (!notesByColor[color]) {
                notesByColor[color] = [];
            }
            notesByColor[color].push(note);
        });

        let chartHTML = '<div class="notes-chart">';
        
        Object.entries(notesByColor).forEach(([color, notes]) => {
            chartHTML += `
                <div class="chart-group" style="border-left: 4px solid ${color}">
                    <div class="chart-group-header">
                        <div class="chart-color-indicator" style="background-color: ${color}"></div>
                        <span class="chart-group-title">颜色分组 (${notes.length})</span>
                    </div>
                    <div class="chart-notes">
            `;
            
            notes.forEach(note => {
                const preview = note.content ? note.content.substring(0, 50) + '...' : '无内容';
                const date = new Date(note.updatedAt || note.createdAt).toLocaleDateString();
                
                chartHTML += `
                    <div class="chart-note-item ${note.id === this.state.currentNote?.id ? 'active' : ''}" 
                         data-note-id="${note.id}" style="background-color: ${color}20">
                        <div class="chart-note-title">${note.title || '无标题'}</div>
                        <div class="chart-note-preview">${preview}</div>
                        <div class="chart-note-date">${date}</div>
                        ${note.completed ? '<i class="fas fa-check chart-note-completed"></i>' : ''}
                    </div>
                `;
            });
            
            chartHTML += '</div></div>';
        });
        
        chartHTML += '</div>';
        container.innerHTML = chartHTML;
        
        // 添加点击事件
        container.querySelectorAll('.chart-note-item').forEach(item => {
            item.addEventListener('click', () => {
                const noteId = item.dataset.noteId;
                const note = this.state.notes.find(n => n.id === noteId);
                if (note) {
                    this.selectNote(note);
                }
            });
        });
    }

    // 更新笔记本选择器
    updateNotebookSelector() {
        const notebookSelect = document.getElementById('notebookSelect');
        if (!notebookSelect) return;
        
        notebookSelect.innerHTML = '<option value="">所有笔记本</option>';
        
        this.state.notebooks.forEach(notebook => {
            const option = document.createElement('option');
            option.value = notebook.id;
            option.textContent = notebook.name;
            if (notebook.id === this.state.currentNotebook) {
                option.selected = true;
            }
            notebookSelect.appendChild(option);
        });
    }

    toggleTheme() {
        this.state.theme = this.state.theme === 'light' ? 'dark' : 'light';
        localStorage.setItem('theme', this.state.theme);
        this.setupTheme();
    }

    async createNewNote() {
        try {
            const newNote = await ApiService.createNote({
                title: '新笔记',
                content: '',
                notebookId: this.state.currentNotebook
            });
            
            this.state.notes.push(newNote);
            this.state.setCurrentNote(newNote);
            this.renderNotes();
            this.updateTaskSummary();
            
            // 聚焦到标题输入框
            const noteTitle = document.getElementById('noteTitle');
            if (noteTitle) {
                noteTitle.focus();
                noteTitle.select();
            }
        } catch (error) {
            this.showNotification('创建笔记失败', 'error');
        }
    }

    // 智能检测笔记中的待办事项关键词
    detectTodoKeywords(text) {
        const todoKeywords = [
            '待办', '任务', '需要', '要做', '计划', '安排', '提醒',
            'todo', 'task', '完成', '处理', '解决', '实现', '开发',
            '修复', '优化', '测试', '检查', '准备', '联系', '购买',
            '预约', '会议', '截止', 'deadline', '紧急'
        ];
        
        const urgentKeywords = ['紧急', '重要', '优先', '急', 'urgent', 'important'];
        const timeKeywords = ['今天', '明天', '本周', '下周', '月底', '季度'];
        
        const lowerText = text.toLowerCase();
        
        // 检测是否包含待办关键词
        const hasTodoKeyword = todoKeywords.some(keyword => 
            lowerText.includes(keyword.toLowerCase())
        );
        
        if (!hasTodoKeyword) return null;
        
        // 检测优先级
        let priority = 'medium';
        if (urgentKeywords.some(keyword => lowerText.includes(keyword.toLowerCase()))) {
            priority = 'high';
        }
        
        // 检测时间相关信息
        const hasTimeKeyword = timeKeywords.some(keyword => 
            lowerText.includes(keyword.toLowerCase())
        );
        
        return {
            hasTodo: true,
            priority,
            hasTimeInfo: hasTimeKeyword,
            text: text
        };
    }

    // 显示智能待办事项建议
    showTodoSuggestion(note, todoInfo) {
        const suggestionDiv = document.createElement('div');
        suggestionDiv.className = 'todo-suggestion';
        suggestionDiv.innerHTML = `
            <div class="todo-suggestion-content">
                <i class="fas fa-lightbulb"></i>
                <span>检测到待办事项，是否创建任务？</span>
                <div class="todo-suggestion-actions">
                    <button class="btn btn-sm btn-primary" id="createTodoBtn">创建任务</button>
                    <button class="btn btn-sm btn-secondary" id="dismissTodoBtn">忽略</button>
                </div>
            </div>
        `;
        
        // 插入到编辑器下方
        const editorFooter = document.querySelector('.editor-footer');
        if (editorFooter) {
            editorFooter.parentNode.insertBefore(suggestionDiv, editorFooter);
            
            // 添加事件监听器
            document.getElementById('createTodoBtn').addEventListener('click', () => {
                this.createTaskFromNote(note, todoInfo);
                suggestionDiv.remove();
            });
            
            document.getElementById('dismissTodoBtn').addEventListener('click', () => {
                suggestionDiv.remove();
            });
            
            // 5秒后自动消失
            setTimeout(() => {
                if (suggestionDiv.parentNode) {
                    suggestionDiv.remove();
                }
            }, 5000);
        }
    }

    // 从笔记创建任务
    async createTaskFromNote(note, todoInfo) {
        try {
            const newTask = await ApiService.createTask({
                title: note.title || '来自笔记的任务',
                description: note.content,
                priority: todoInfo.priority,
                notebookId: note.notebookId,
                sourceNoteId: note.id
            });
            
            this.state.tasks.push(newTask);
            this.renderTasks();
            this.updateTaskSummary();
            this.showNotification('任务创建成功', 'success');
        } catch (error) {
            this.showNotification('创建任务失败', 'error');
        }
    }

    selectNote(note) {
        this.state.setCurrentNote(note);
        this.loadNoteContent(note);
        this.renderNotes();
    }

    selectNotebook(notebookId) {
        this.state.currentNotebook = notebookId;
        this.state.setCurrentNote(null);
        this.renderNotebooks();
        this.renderNotes();
        
        const notebook = this.state.notebooks.find(nb => nb.id === notebookId);
        document.getElementById('panelTitle').textContent = notebook ? notebook.name : '所有笔记';
    }

    async updateCurrentNote(updates) {
        if (!this.state.currentNote) return;
        
        Object.assign(this.state.currentNote, updates);
        
        // 如果更新了内容或标题，检测待办关键词
        if (updates.content || updates.title) {
            const textToCheck = (updates.content || this.state.currentNote.content || '') + ' ' + 
                               (updates.title || this.state.currentNote.title || '');
            const todoInfo = this.detectTodoKeywords(textToCheck);
            
            if (todoInfo && !this.state.currentNote.todoSuggestionShown) {
                // 标记已显示建议，避免重复显示
                this.state.currentNote.todoSuggestionShown = true;
                setTimeout(() => {
                    this.showTodoSuggestion(this.state.currentNote, todoInfo);
                }, 500); // 延迟显示，让用户先看到输入效果
            }
        }
        
        // 防抖保存
        clearTimeout(this.saveTimeout);
        this.saveTimeout = setTimeout(() => {
            this.saveCurrentNote();
        }, 1000);
    }

    async saveCurrentNote() {
        if (!this.state.currentNote) return;
        
        try {
            const updated = await ApiService.updateNote(this.state.currentNote.id, this.state.currentNote);
            Object.assign(this.state.currentNote, updated);
            this.renderNotes();
            this.updateTaskSummary();
            this.showNotification('笔记已保存', 'success');
        } catch (error) {
            this.showNotification('保存失败', 'error');
        }
    }

    async addTag(tagName) {
        if (!tagName || !this.state.currentNote) return;
        
        if (!this.state.currentNote.tags) {
            this.state.currentNote.tags = [];
        }
        
        if (this.state.currentNote.tags.includes(tagName)) {
            this.showNotification('标签已存在', 'warning');
            return;
        }
        
        // 如果标签不存在，创建新标签
        if (!this.state.tags.find(tag => tag.name === tagName)) {
            try {
                const newTag = await ApiService.createTag(tagName, this.getRandomColor());
                this.state.tags.push(newTag);
                this.renderTags();
            } catch (error) {
                console.error('Failed to create tag:', error);
            }
        }
        
        this.state.currentNote.tags.push(tagName);
        this.state.renderNoteTags();
        this.saveCurrentNote();
    }

    removeTag(tagName) {
        if (!this.state.currentNote || !this.state.currentNote.tags) return;
        
        this.state.currentNote.tags = this.state.currentNote.tags.filter(tag => tag !== tagName);
        this.state.renderNoteTags();
        this.saveCurrentNote();
    }

    getRandomColor() {
        const colors = ['#007bff', '#28a745', '#ffc107', '#dc3545', '#6f42c1', '#fd7e14', '#20c997', '#6c757d'];
        return colors[Math.floor(Math.random() * colors.length)];
    }

    async toggleNoteCompletion(note) {
        try {
            const updatedNote = await ApiService.updateNote(note.id, {
                ...note,
                completed: !note.completed
            });
            
            // 更新本地状态
            const noteIndex = this.state.notes.findIndex(n => n.id === note.id);
            if (noteIndex !== -1) {
                this.state.notes[noteIndex] = { ...this.state.notes[noteIndex], ...updatedNote };
            }
            
            // 如果是当前笔记，也更新当前笔记状态
            if (this.state.currentNote?.id === note.id) {
                this.state.currentNote = { ...this.state.currentNote, ...updatedNote };
            }
            
            this.renderNotes();
            this.updateTaskSummary();
            this.showNotification(
                updatedNote.completed ? '笔记已标记为完成' : '笔记已标记为待办', 
                'success'
            );
        } catch (error) {
            this.showNotification('更新笔记状态失败', 'error');
        }
    }

    togglePreview() {
        this.state.isPreviewMode = !this.state.isPreviewMode;
        const editorContainer = document.getElementById('note-content');
        const preview = document.getElementById('markdownPreview');
        const btn = document.getElementById('previewBtn');
        
        if (this.state.isPreviewMode) {
            if (editorContainer) editorContainer.style.display = 'none';
            if (preview) preview.classList.add('active');
            if (btn) btn.innerHTML = '<i class="fas fa-edit"></i> 编辑';
            this.state.updateMarkdownPreview();
        } else {
            if (editorContainer) editorContainer.style.display = 'block';
            if (preview) preview.classList.remove('active');
            if (btn) btn.innerHTML = '<i class="fas fa-eye"></i> 预览';
        }
    }

    formatText(prefix, suffix) {
        // 使用块编辑器的格式化功能
        if (this.blockEditor) {
            this.blockEditor.formatSelection(prefix, suffix);
        }
    }

    handleTextSelection() {
        // 块编辑器会处理文本选择
        if (this.blockEditor) {
            this.state.selectedText = this.blockEditor.getSelectedText();
        }
    }





    searchNotes(query) {
        if (!query.trim()) {
            this.renderNotes();
            return;
        }
        
        const container = document.getElementById('notesList');
        const filteredNotes = this.state.notes.filter(note => 
            note.notebookId === this.state.currentNotebook &&
            (note.title.toLowerCase().includes(query.toLowerCase()) ||
             note.content.toLowerCase().includes(query.toLowerCase()))
        );
        
        container.innerHTML = '';
        
        if (filteredNotes.length === 0) {
            container.innerHTML = '<div class="ai-placeholder">未找到匹配的笔记</div>';
            return;
        }
        
        filteredNotes.forEach(note => {
            const item = document.createElement('div');
            item.className = `note-item ${note.id === this.state.currentNote?.id ? 'active' : ''}`;
            
            const preview = note.content ? note.content.substring(0, 100) + '...' : '无内容';
            const date = new Date(note.updatedAt || note.createdAt).toLocaleDateString();
            
            item.innerHTML = `
                <div class="note-item-header">
                    <div class="note-item-title">${this.highlightText(note.title || '无标题', query)}</div>
                    <div class="note-item-date">${date}</div>
                </div>
                <div class="note-item-preview">${this.highlightText(preview, query)}</div>
                <div class="note-item-footer">
                    <div class="note-item-tags">
                        ${(note.tags || []).map(tag => `<span class="note-tag">${tag}</span>`).join('')}
                    </div>
                    <div class="note-item-status">
                        <div class="note-color-indicator" style="background-color: ${note.color || '#ffffff'}"></div>
                        ${note.completed ? '<i class="fas fa-check note-completed-indicator"></i>' : ''}
                    </div>
                </div>
            `;
            
            item.addEventListener('click', () => {
                this.selectNote(note);
            });
            
            container.appendChild(item);
        });
    }

    highlightText(text, query) {
        if (!query) return text;
        const regex = new RegExp(`(${query})`, 'gi');
        return text.replace(regex, '<mark>$1</mark>');
    }

    filterByTag(tagName) {
        const container = document.getElementById('notesList');
        const filteredNotes = this.state.notes.filter(note => 
            note.tags && note.tags.includes(tagName)
        );
        
        container.innerHTML = '';
        
        if (filteredNotes.length === 0) {
            container.innerHTML = '<div class="ai-placeholder">该标签下暂无笔记</div>';
            return;
        }
        
        filteredNotes.forEach(note => {
            const item = document.createElement('div');
            item.className = `note-item ${note.id === this.state.currentNote?.id ? 'active' : ''}`;
            
            const preview = note.content ? note.content.substring(0, 100) + '...' : '无内容';
            const date = new Date(note.updatedAt || note.createdAt).toLocaleDateString();
            
            item.innerHTML = `
                <div class="note-item-header">
                    <div class="note-item-title">${note.title || '无标题'}</div>
                    <div class="note-item-date">${date}</div>
                </div>
                <div class="note-item-preview">${preview}</div>
                <div class="note-item-footer">
                    <div class="note-item-tags">
                        ${(note.tags || []).map(tag => `<span class="note-tag">${tag}</span>`).join('')}
                    </div>
                    <div class="note-item-status">
                        <div class="note-color-indicator" style="background-color: ${note.color || '#ffffff'}"></div>
                        ${note.completed ? '<i class="fas fa-check note-completed-indicator"></i>' : ''}
                    </div>
                </div>
            `;
            
            item.addEventListener('click', () => {
                this.selectNote(note);
            });
            
            container.appendChild(item);
        });
    }

    showCreateNotebookModal() {
        this.showModal('创建笔记本', `
            <div class="form-group">
                <label for="notebookName">笔记本名称</label>
                <input type="text" id="notebookName" placeholder="输入笔记本名称...">
            </div>
        `, async () => {
            const name = document.getElementById('notebookName').value.trim();
            if (!name) {
                this.showNotification('请输入笔记本名称', 'warning');
                return;
            }
            
            try {
                const newNotebook = await ApiService.createNotebook(name);
                this.state.notebooks.push(newNotebook);
                this.renderNotebooks();
                this.hideModal();
                this.showNotification('笔记本创建成功', 'success');
            } catch (error) {
                this.showNotification('创建笔记本失败', 'error');
            }
        });
    }
    
    showCreateTagModal() {
        this.showModal('创建标签', `
            <div class="form-group">
                <label for="tagName">标签名称</label>
                <input type="text" id="tagName" placeholder="输入标签名称...">
            </div>
            <div class="form-group">
                <label for="tagColor">标签颜色</label>
                <input type="color" id="tagColor" value="#007bff">
            </div>
        `, async () => {
            const name = document.getElementById('tagName').value.trim();
            const color = document.getElementById('tagColor').value;
            
            if (!name) {
                this.showNotification('请输入标签名称', 'warning');
                return;
            }
            
            // 检查标签是否已存在
            if (this.state.tags.find(tag => tag.name === name)) {
                this.showNotification('标签已存在', 'warning');
                return;
            }
            
            try {
                const newTag = await ApiService.createTag(name, color);
                this.state.tags.push(newTag);
                this.renderTags();
                this.hideModal();
                this.showNotification('标签创建成功', 'success');
            } catch (error) {
                this.showNotification('创建标签失败', 'error');
            }
        });
    }
    
    showNotebookContextMenu(event, notebook) {
        const contextMenu = document.getElementById('contextMenu');
        contextMenu.innerHTML = `
            <div class="context-menu-item" data-action="rename">
                <i class="fas fa-edit"></i>
                重命名
            </div>
            <div class="context-menu-item danger" data-action="delete">
                <i class="fas fa-trash"></i>
                删除
            </div>
        `;
        
        // 设置菜单位置
        contextMenu.style.left = event.pageX + 'px';
        contextMenu.style.top = event.pageY + 'px';
        contextMenu.classList.add('active');
        
        // 添加菜单项事件监听
        contextMenu.querySelectorAll('.context-menu-item').forEach(item => {
            item.addEventListener('click', () => {
                const action = item.dataset.action;
                this.hideContextMenu();
                
                if (action === 'rename') {
                    this.showRenameNotebookModal(notebook);
                } else if (action === 'delete') {
                    this.showDeleteNotebookConfirm(notebook);
                }
            });
        });
        
        // 点击其他地方隐藏菜单
        setTimeout(() => {
            document.addEventListener('click', this.hideContextMenu.bind(this), { once: true });
        }, 0);
    }
    
    hideContextMenu() {
        const contextMenu = document.getElementById('contextMenu');
        contextMenu.classList.remove('active');
    }
    
    showRenameNotebookModal(notebook) {
        this.showModal('重命名笔记本', `
            <div class="form-group">
                <label for="newNotebookName">笔记本名称</label>
                <input type="text" id="newNotebookName" value="${notebook.name}" placeholder="输入新的笔记本名称...">
            </div>
        `, async () => {
            const newName = document.getElementById('newNotebookName').value.trim();
            if (!newName) {
                this.showNotification('请输入笔记本名称', 'warning');
                return;
            }
            
            if (newName === notebook.name) {
                this.hideModal();
                return;
            }
            
            try {
                // 更新本地状态
                const notebookIndex = this.state.notebooks.findIndex(nb => nb.id === notebook.id);
                if (notebookIndex !== -1) {
                    this.state.notebooks[notebookIndex].name = newName;
                    this.renderNotebooks();
                }
                
                this.hideModal();
                this.showNotification('笔记本重命名成功', 'success');
            } catch (error) {
                this.showNotification('重命名笔记本失败', 'error');
            }
        });
    }
    
    showDeleteNotebookConfirm(notebook) {
        this.showModal('删除笔记本', `
            <p>确定要删除笔记本 "${notebook.name}" 吗？</p>
            <p class="text-danger">此操作将同时删除该笔记本中的所有笔记，且无法恢复。</p>
        `, async () => {
            try {
                // 删除笔记本中的所有笔记
                this.state.notes = this.state.notes.filter(note => note.notebookId !== notebook.id);
                
                // 删除笔记本
                this.state.notebooks = this.state.notebooks.filter(nb => nb.id !== notebook.id);
                
                // 如果删除的是当前笔记本，切换到默认笔记本
                if (this.state.currentNotebook === notebook.id) {
                    this.selectNotebook('default');
                } else {
                    this.renderNotebooks();
                    this.renderNotes();
                }
                
                this.hideModal();
                this.showNotification('笔记本删除成功', 'success');
            } catch (error) {
                this.showNotification('删除笔记本失败', 'error');
            }
        });
     }
     
     renderTasks() {
         const tasksList = document.getElementById('tasksList');
         if (!tasksList) return;
         
         tasksList.innerHTML = '';
         
         let filteredTasks = this.state.tasks;
         
         // 应用过滤器
         switch (this.state.taskFilter) {
             case 'pending':
                 filteredTasks = this.state.tasks.filter(task => !task.completed);
                 break;
             case 'completed':
                 filteredTasks = this.state.tasks.filter(task => task.completed);
                 break;
             case 'overdue':
                 const now = new Date();
                 filteredTasks = this.state.tasks.filter(task => 
                     !task.completed && task.dueDate && new Date(task.dueDate) < now
                 );
                 break;
             default:
                 filteredTasks = this.state.tasks;
         }
         
         filteredTasks.forEach(task => {
             const taskElement = document.createElement('div');
             taskElement.className = 'task-item';
             
             if (task.completed) {
                 taskElement.classList.add('completed');
             }
             
             if (task.priority) {
                 taskElement.classList.add(`${task.priority}-priority`);
             }
             
             // 检查是否逾期
             const isOverdue = task.dueDate && !task.completed && new Date(task.dueDate) < new Date();
             if (isOverdue) {
                 taskElement.classList.add('overdue');
             }
             
             taskElement.innerHTML = `
                 <input type="checkbox" class="task-checkbox" ${task.completed ? 'checked' : ''}>
                 <div class="task-content">
                     <div class="task-title">${task.title}</div>
                     <div class="task-meta">
                         <span class="task-priority ${task.priority}">${this.getPriorityText(task.priority)}</span>
                         ${task.dueDate ? `<span class="task-due-date ${isOverdue ? 'overdue' : ''}">${this.formatDueDate(task.dueDate)}</span>` : ''}
                     </div>
                 </div>
                 <button class="task-menu-btn" title="更多操作">
                     <i class="fas fa-ellipsis-h"></i>
                 </button>
             `;
             
             // 任务完成状态切换
             const checkbox = taskElement.querySelector('.task-checkbox');
             checkbox.addEventListener('change', async () => {
                 try {
                     await ApiService.updateTask(task.id, { completed: checkbox.checked });
                     task.completed = checkbox.checked;
                     this.renderTasks();
                     this.updateTaskSummary();
                 } catch (error) {
                     console.error('Failed to update task:', error);
                     checkbox.checked = !checkbox.checked; // 回滚
                 }
             });
             
             // 任务菜单
             const menuBtn = taskElement.querySelector('.task-menu-btn');
             menuBtn.addEventListener('click', (e) => {
                 e.stopPropagation();
                 this.showTaskContextMenu(e, task);
             });
             
             tasksList.appendChild(taskElement);
         });
     }
     
     getPriorityText(priority) {
         const priorityMap = {
             'high': '高',
             'medium': '中',
             'low': '低'
         };
         return priorityMap[priority] || '中';
     }
     
     formatDueDate(dueDate) {
         const date = new Date(dueDate);
         const now = new Date();
         const diffTime = date - now;
         const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
         
         if (diffDays < 0) {
             return `逾期 ${Math.abs(diffDays)} 天`;
         } else if (diffDays === 0) {
             return '今天到期';
         } else if (diffDays === 1) {
             return '明天到期';
         } else {
             return `${diffDays} 天后到期`;
         }
     }
     
     showCreateTaskModal() {
        this.showModal('新建任务', `
            <div class="form-group">
                <label for="taskTitle">任务标题</label>
                <input type="text" id="taskTitle" placeholder="输入任务标题..." required>
            </div>
            <div class="form-group">
                <label for="taskDescription">任务描述</label>
                <textarea id="taskDescription" placeholder="输入任务描述..." rows="3"></textarea>
            </div>
            <div class="form-group">
                <label for="fromNote">从笔记选择内容</label>
                <select id="fromNote">
                    <option value="">-- 选择笔记 --</option>
                    ${this.state.notes.map(note => 
                        `<option value="${note.id}">${note.title || '无标题'}</option>`
                    ).join('')}
                </select>
                <div id="notePreview" class="note-preview" style="display: none;">
                    <div class="note-preview-content"></div>
                    <button type="button" id="useNoteContent" class="btn btn-sm btn-primary">使用此内容</button>
                </div>
            </div>
            <div class="form-group">
                <label for="taskPriority">优先级</label>
                <select id="taskPriority">
                    <option value="low">低</option>
                    <option value="medium" selected>中</option>
                    <option value="high">高</option>
                </select>
            </div>
            <div class="form-group">
                <label for="taskDueDate">截止日期</label>
                <input type="datetime-local" id="taskDueDate">
            </div>
            <div class="form-group">
                <label for="taskNotebook">所属笔记本</label>
                <select id="taskNotebook">
                    ${this.state.notebooks.map(nb => 
                        `<option value="${nb.id}" ${nb.id === this.state.currentNotebook ? 'selected' : ''}>${nb.name}</option>`
                    ).join('')}
                </select>
            </div>
        `, async () => {
             const title = document.getElementById('taskTitle').value.trim();
             const description = document.getElementById('taskDescription').value.trim();
             const priority = document.getElementById('taskPriority').value;
             const dueDate = document.getElementById('taskDueDate').value;
             const notebookId = document.getElementById('taskNotebook').value;
             
             if (!title) {
                 this.showNotification('请输入任务标题', 'warning');
                 return;
             }
             
             try {
                 const newTask = await ApiService.createTask({
                     title,
                     description,
                     priority,
                     dueDate: dueDate || null,
                     notebookId
                 });
                 
                 this.state.tasks.push(newTask);
                 this.renderTasks();
                 this.updateTaskSummary();
                 this.hideModal();
                 this.showNotification('任务创建成功', 'success');
             } catch (error) {
                 this.showNotification('创建任务失败', 'error');
             }
         });
         
         // 添加笔记选择事件监听器
         setTimeout(() => {
             const fromNoteSelect = document.getElementById('fromNote');
             const notePreview = document.getElementById('notePreview');
             const notePreviewContent = document.querySelector('.note-preview-content');
             const useNoteContentBtn = document.getElementById('useNoteContent');
             
             if (fromNoteSelect) {
                 fromNoteSelect.addEventListener('change', (e) => {
                     const noteId = e.target.value;
                     if (noteId) {
                         const selectedNote = this.state.notes.find(note => note.id === noteId);
                         if (selectedNote) {
                             notePreviewContent.innerHTML = `
                                 <h4>${selectedNote.title || '无标题'}</h4>
                                 <p>${(selectedNote.content || '').substring(0, 200)}${selectedNote.content && selectedNote.content.length > 200 ? '...' : ''}</p>
                             `;
                             notePreview.style.display = 'block';
                         }
                     } else {
                         notePreview.style.display = 'none';
                     }
                 });
             }
             
             if (useNoteContentBtn) {
                 useNoteContentBtn.addEventListener('click', () => {
                     const noteId = fromNoteSelect.value;
                     if (noteId) {
                         const selectedNote = this.state.notes.find(note => note.id === noteId);
                         if (selectedNote) {
                             document.getElementById('taskTitle').value = selectedNote.title || '';
                             document.getElementById('taskDescription').value = selectedNote.content || '';
                             // 设置笔记本为选中笔记所属的笔记本
                             if (selectedNote.notebookId) {
                                 document.getElementById('taskNotebook').value = selectedNote.notebookId;
                             }
                             notePreview.style.display = 'none';
                             fromNoteSelect.value = '';
                         }
                     }
                 });
             }
         }, 100);
     }
      
      showTaskContextMenu(event, task) {
          const contextMenu = document.getElementById('contextMenu');
          contextMenu.innerHTML = `
              <div class="context-menu-item" data-action="edit">
                  <i class="fas fa-edit"></i>
                  编辑
              </div>
              <div class="context-menu-item danger" data-action="delete">
                  <i class="fas fa-trash"></i>
                  删除
              </div>
          `;
          
          // 设置菜单位置
          contextMenu.style.left = event.pageX + 'px';
          contextMenu.style.top = event.pageY + 'px';
          contextMenu.classList.add('active');
          
          // 添加菜单项事件监听
          contextMenu.querySelectorAll('.context-menu-item').forEach(item => {
              item.addEventListener('click', () => {
                  const action = item.dataset.action;
                  this.hideContextMenu();
                  
                  if (action === 'edit') {
                      this.showEditTaskModal(task);
                  } else if (action === 'delete') {
                      this.showDeleteTaskConfirm(task);
                  }
              });
          });
          
          // 点击其他地方隐藏菜单
          setTimeout(() => {
              document.addEventListener('click', this.hideContextMenu.bind(this), { once: true });
          }, 0);
      }
      
      showEditTaskModal(task) {
          this.showModal('编辑任务', `
              <div class="form-group">
                  <label for="editTaskTitle">任务标题</label>
                  <input type="text" id="editTaskTitle" value="${task.title}" required>
              </div>
              <div class="form-group">
                  <label for="editTaskDescription">任务描述</label>
                  <textarea id="editTaskDescription" rows="3">${task.description || ''}</textarea>
              </div>
              <div class="form-group">
                  <label for="editTaskPriority">优先级</label>
                  <select id="editTaskPriority">
                      <option value="low" ${task.priority === 'low' ? 'selected' : ''}>低</option>
                      <option value="medium" ${task.priority === 'medium' ? 'selected' : ''}>中</option>
                      <option value="high" ${task.priority === 'high' ? 'selected' : ''}>高</option>
                  </select>
              </div>
              <div class="form-group">
                  <label for="editTaskDueDate">截止日期</label>
                  <input type="datetime-local" id="editTaskDueDate" value="${task.dueDate ? new Date(task.dueDate).toISOString().slice(0, 16) : ''}">
              </div>
              <div class="form-group">
                  <label for="editTaskNotebook">所属笔记本</label>
                  <select id="editTaskNotebook">
                      ${this.state.notebooks.map(nb => 
                          `<option value="${nb.id}" ${nb.id === task.notebookId ? 'selected' : ''}>${nb.name}</option>`
                      ).join('')}
                  </select>
              </div>
          `, async () => {
              const title = document.getElementById('editTaskTitle').value.trim();
              const description = document.getElementById('editTaskDescription').value.trim();
              const priority = document.getElementById('editTaskPriority').value;
              const dueDate = document.getElementById('editTaskDueDate').value;
              const notebookId = document.getElementById('editTaskNotebook').value;
              
              if (!title) {
                  this.showNotification('请输入任务标题', 'warning');
                  return;
              }
              
              try {
                  const updatedTask = await ApiService.updateTask(task.id, {
                      title,
                      description,
                      priority,
                      dueDate: dueDate || null,
                      notebookId
                  });
                  
                  // 更新本地状态
                  const taskIndex = this.state.tasks.findIndex(t => t.id === task.id);
                  if (taskIndex !== -1) {
                      this.state.tasks[taskIndex] = { ...this.state.tasks[taskIndex], ...updatedTask };
                  }
                  
                  this.renderTasks();
                  this.updateTaskSummary();
                  this.hideModal();
                  this.showNotification('任务更新成功', 'success');
              } catch (error) {
                  this.showNotification('更新任务失败', 'error');
              }
          });
      }
      
      showDeleteTaskConfirm(task) {
          this.showModal('删除任务', `
              <p>确定要删除任务 "${task.title}" 吗？</p>
              <p class="text-warning">此操作不可撤销。</p>
          `, async () => {
              try {
                  await ApiService.deleteTask(task.id);
                  
                  // 从本地状态中移除任务
                  this.state.tasks = this.state.tasks.filter(t => t.id !== task.id);
                  
                  this.renderTasks();
                  this.updateTaskSummary();
                  this.hideModal();
                  this.showNotification('任务删除成功', 'success');
              } catch (error) {
                  this.showNotification('删除任务失败', 'error');
              }
          });
      }
      
      showNoteContextMenu(event, note) {
        const contextMenu = document.getElementById('contextMenu');
        contextMenu.innerHTML = `
            <div class="context-menu-item" data-action="duplicate">
                <i class="fas fa-copy"></i>
                复制笔记
            </div>
            <div class="context-menu-item danger" data-action="delete">
                <i class="fas fa-trash"></i>
                删除笔记
            </div>
        `;
        
        // 设置菜单位置
        contextMenu.style.left = event.pageX + 'px';
        contextMenu.style.top = event.pageY + 'px';
        contextMenu.classList.add('active');
        
        // 添加菜单项事件监听
        contextMenu.querySelectorAll('.context-menu-item').forEach(item => {
            item.addEventListener('click', () => {
                const action = item.dataset.action;
                this.hideContextMenu();
                
                if (action === 'duplicate') {
                    this.duplicateNote(note);
                } else if (action === 'delete') {
                    this.showDeleteNoteConfirm(note);
                }
            });
        });
        
        // 点击其他地方隐藏菜单
        setTimeout(() => {
            document.addEventListener('click', this.hideContextMenu.bind(this), { once: true });
        }, 0);
    }

    showTagContextMenu(event, tag) {
        const contextMenu = document.getElementById('contextMenu');
        contextMenu.innerHTML = `
            <div class="context-menu-item" data-action="edit">
                <i class="fas fa-edit"></i>
                编辑
            </div>
            <div class="context-menu-item danger" data-action="delete">
                <i class="fas fa-trash"></i>
                删除
            </div>
        `;
        
        // 设置菜单位置
        contextMenu.style.left = event.pageX + 'px';
        contextMenu.style.top = event.pageY + 'px';
        contextMenu.classList.add('active');
        
        // 添加菜单项事件监听
        contextMenu.querySelectorAll('.context-menu-item').forEach(item => {
            item.addEventListener('click', () => {
                const action = item.dataset.action;
                this.hideContextMenu();
                
                if (action === 'edit') {
                    this.showEditTagModal(tag);
                } else if (action === 'delete') {
                    this.showDeleteTagConfirm(tag);
                }
            });
        });
        
        // 点击其他地方隐藏菜单
        setTimeout(() => {
            document.addEventListener('click', this.hideContextMenu.bind(this), { once: true });
        }, 0);
    }
     
     showEditTagModal(tag) {
         this.showModal('编辑标签', `
             <div class="form-group">
                 <label for="editTagName">标签名称</label>
                 <input type="text" id="editTagName" value="${tag.name}" placeholder="输入标签名称...">
             </div>
             <div class="form-group">
                 <label for="editTagColor">标签颜色</label>
                 <input type="color" id="editTagColor" value="${tag.color}">
             </div>
         `, async () => {
             const newName = document.getElementById('editTagName').value.trim();
             const newColor = document.getElementById('editTagColor').value;
             
             if (!newName) {
                 this.showNotification('请输入标签名称', 'warning');
                 return;
             }
             
             // 检查标签名是否已存在（排除当前标签）
             if (newName !== tag.name && this.state.tags.find(t => t.name === newName)) {
                 this.showNotification('标签名已存在', 'warning');
                 return;
             }
             
             try {
                 // 更新本地状态
                 const tagIndex = this.state.tags.findIndex(t => t.id === tag.id);
                 if (tagIndex !== -1) {
                     const oldName = this.state.tags[tagIndex].name;
                     this.state.tags[tagIndex].name = newName;
                     this.state.tags[tagIndex].color = newColor;
                     
                     // 更新所有笔记中的标签名
                     if (oldName !== newName) {
                         this.state.notes.forEach(note => {
                             if (note.tags && note.tags.includes(oldName)) {
                                 const tagIndex = note.tags.indexOf(oldName);
                                 note.tags[tagIndex] = newName;
                             }
                         });
                     }
                     
                     this.renderTags();
                     this.renderNotes();
                     if (this.state.currentNote) {
                         this.state.renderNoteTags();
                     }
                 }
                 
                 this.hideModal();
                 this.showNotification('标签编辑成功', 'success');
             } catch (error) {
                 this.showNotification('编辑标签失败', 'error');
             }
         });
     }
     
     async duplicateNote(note) {
         try {
             const duplicatedNote = await ApiService.createNote({
                 title: `${note.title} - 副本`,
                 content: note.content,
                 notebookId: note.notebookId,
                 tags: [...(note.tags || [])],
                 color: note.color
             });
             
             this.state.notes.push(duplicatedNote);
             this.renderNotes();
             this.showNotification('笔记复制成功', 'success');
         } catch (error) {
             this.showNotification('复制笔记失败', 'error');
         }
     }

     showDeleteNoteConfirm(note) {
         this.showModal('删除笔记', `
             <p>确定要删除笔记 "${note.title || '无标题'}" 吗？</p>
             <p class="text-danger">此操作无法撤销。</p>
         `, async () => {
             try {
                 await ApiService.deleteNote(note.id);
                 
                 // 从本地状态中移除笔记
                 this.state.notes = this.state.notes.filter(n => n.id !== note.id);
                 
                 // 如果删除的是当前笔记，清空编辑器
                 if (this.state.currentNote?.id === note.id) {
                     this.state.setCurrentNote(null);
                 }
                 
                 this.renderNotes();
                 this.hideModal();
                 this.showNotification('笔记删除成功', 'success');
             } catch (error) {
                 this.showNotification('删除笔记失败', 'error');
             }
         });
     }

     showDeleteTagConfirm(tag) {
         this.showModal('删除标签', `
             <p>确定要删除标签 "${tag.name}" 吗？</p>
             <p class="text-warning">此操作将从所有笔记中移除该标签。</p>
         `, async () => {
             try {
                 // 从所有笔记中移除该标签
                 this.state.notes.forEach(note => {
                     if (note.tags && note.tags.includes(tag.name)) {
                         note.tags = note.tags.filter(t => t !== tag.name);
                     }
                 });
                 
                 // 删除标签
                 this.state.tags = this.state.tags.filter(t => t.id !== tag.id);
                 
                 this.renderTags();
                 this.renderNotes();
                 if (this.state.currentNote) {
                     this.state.renderNoteTags();
                 }
                 
                 this.hideModal();
                 this.showNotification('标签删除成功', 'success');
             } catch (error) {
                 this.showNotification('删除标签失败', 'error');
             }
         });
      }

    showModal(title, body, onConfirm) {
        document.getElementById('modalTitle').textContent = title;
        document.getElementById('modalBody').innerHTML = body;
        document.getElementById('modal').classList.add('active');
        
        // 重新绑定确认按钮事件
        const confirmBtn = document.getElementById('modalConfirm');
        confirmBtn.onclick = onConfirm;
    }

    hideModal() {
        document.getElementById('modal').classList.remove('active');
    }

    showLoading() {
        document.getElementById('loading').classList.add('active');
    }

    hideLoading() {
        document.getElementById('loading').classList.remove('active');
    }

    showNotification(message, type = 'info') {
        // 创建通知元素
        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        notification.innerHTML = `
            <i class="fas fa-${this.getNotificationIcon(type)}"></i>
            <span>${message}</span>
        `;
        
        // 添加样式
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: var(--bg-primary);
            color: var(--text-primary);
            padding: 12px 16px;
            border-radius: var(--radius);
            box-shadow: var(--shadow-lg);
            border-left: 4px solid ${this.getNotificationColor(type)};
            z-index: 4000;
            display: flex;
            align-items: center;
            gap: 8px;
            animation: slideIn 0.3s ease-out;
        `;
        
        document.body.appendChild(notification);
        
        // 3秒后自动移除
        setTimeout(() => {
            notification.style.animation = 'fadeOut 0.3s ease-in';
            setTimeout(() => {
                document.body.removeChild(notification);
            }, 300);
        }, 3000);
    }

    getNotificationIcon(type) {
        const icons = {
            success: 'check-circle',
            error: 'exclamation-circle',
            warning: 'exclamation-triangle',
            info: 'info-circle'
        };
        return icons[type] || 'info-circle';
    }

    getNotificationColor(type) {
        const colors = {
            success: '#28a745',
            error: '#dc3545',
            warning: '#ffc107',
            info: '#007bff'
        };
        return colors[type] || '#007bff';
    }

    handleKeyboardShortcuts(e) {
        // Ctrl/Cmd + S: 保存
        if ((e.ctrlKey || e.metaKey) && e.key === 's') {
            e.preventDefault();
            this.saveCurrentNote();
        }
        
        // Ctrl/Cmd + N: 新建笔记
        if ((e.ctrlKey || e.metaKey) && e.key === 'n') {
            e.preventDefault();
            this.createNewNote();
        }
        
        // Ctrl/Cmd + P: 预览
        if ((e.ctrlKey || e.metaKey) && e.key === 'p') {
            e.preventDefault();
            this.togglePreview();
        }
        
        // Ctrl/Cmd + K: 搜索
        if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
            e.preventDefault();
            document.getElementById('searchInput').focus();
        }
    }

    // AI设置相关方法




    // 背景图片处理方法
    handleBackgroundImageUpload(event) {
        const file = event.target.files[0];
        if (!file) return;

        if (!file.type.startsWith('image/')) {
            this.showNotification('请选择图片文件', 'error');
            return;
        }

        const reader = new FileReader();
        reader.onload = (e) => {
            const imageData = e.target.result;
            this.setBackgroundImage(imageData);
            this.saveBackgroundSettings({ image: imageData });
            this.showNotification('背景图片已设置', 'success');
        };
        reader.readAsDataURL(file);
    }

    setBackgroundImage(imageData) {
        const backgroundContainer = document.getElementById('backgroundContainer');
        const backgroundPreview = document.getElementById('backgroundPreview');
        const removeBgBtn = document.getElementById('removeBgBtn');
        
        if (imageData) {
            backgroundContainer.style.backgroundImage = `url(${imageData})`;
            backgroundPreview.style.backgroundImage = `url(${imageData})`;
            backgroundPreview.classList.add('has-image');
            backgroundPreview.querySelector('.preview-text').textContent = '点击更换';
            if (removeBgBtn) {
                removeBgBtn.style.display = 'flex';
            }
        } else {
            backgroundContainer.style.backgroundImage = 'none';
            backgroundPreview.style.backgroundImage = 'none';
            backgroundPreview.classList.remove('has-image');
            backgroundPreview.querySelector('.preview-text').textContent = '点击上传背景图片';
            if (removeBgBtn) {
                removeBgBtn.style.display = 'none';
            }
        }
    }

    updateBackgroundOpacity(opacity) {
        const backgroundContainer = document.getElementById('backgroundContainer');
        backgroundContainer.style.opacity = opacity;
        this.saveBackgroundSettings({ opacity: opacity });
    }

    updateBackgroundBlur(blur) {
        const backgroundContainer = document.getElementById('backgroundContainer');
        backgroundContainer.style.filter = `blur(${blur}px)`;
        this.saveBackgroundSettings({ blur: blur });
    }

    removeBackgroundImage() {
        this.setBackgroundImage(null);
        document.getElementById('backgroundImage').value = '';
        document.getElementById('backgroundOpacity').value = '0.3';
        document.getElementById('backgroundBlur').value = '5';
        document.getElementById('backgroundOpacityValue').textContent = '0.3';
        document.getElementById('backgroundBlurValue').textContent = '5px';
        this.updateBackgroundOpacity('0.3');
        this.updateBackgroundBlur('5');
        localStorage.removeItem('cogninote_background_settings');
        this.showNotification('背景图片已移除', 'success');
    }

    saveBackgroundSettings(updates) {
        const currentSettings = this.getBackgroundSettings();
        const newSettings = { ...currentSettings, ...updates };
        localStorage.setItem('cogninote_background_settings', JSON.stringify(newSettings));
    }

    getBackgroundSettings() {
        try {
            return JSON.parse(localStorage.getItem('cogninote_background_settings')) || {};
        } catch {
            return {};
        }
    }

    loadBackgroundSettings() {
        const settings = this.getBackgroundSettings();
        
        if (settings.image) {
            this.setBackgroundImage(settings.image);
        }
        
        if (settings.opacity !== undefined) {
            document.getElementById('backgroundOpacity').value = settings.opacity;
            document.getElementById('backgroundOpacityValue').textContent = settings.opacity;
            this.updateBackgroundOpacity(settings.opacity);
        }
        
        if (settings.blur !== undefined) {
            document.getElementById('backgroundBlur').value = settings.blur;
            document.getElementById('backgroundBlurValue').textContent = settings.blur + 'px';
            this.updateBackgroundBlur(settings.blur);
        }
    }

    // 添加toggleTodo方法供HTML调用
    async toggleTodo(todoId) {
        await this.state.toggleTodo(todoId);
    }
    
    // AI对话框相关方法
    showAiChatModal() {
        const modal = document.getElementById('aiChatModal');
        if (modal) {
            modal.style.display = 'flex';
            // 加载对话历史到界面
            this.loadChatHistoryToUI();
        }
    }
    
    hideAiChatModal() {
        const modal = document.getElementById('aiChatModal');
        if (modal) {
            modal.style.display = 'none';
        }
    }
    
    loadChatHistoryToUI() {
        const messagesContainer = document.getElementById('aiChatMessages');
        if (!messagesContainer) return;
        
        // 清空现有消息
        messagesContainer.innerHTML = '';
        
        // 加载历史消息
        const history = this.getChatHistory();
        history.forEach(message => {
            this.addMessageToChat(message.role === 'user' ? 'user' : 'ai', message.content);
        });
    }
    
    clearChat() {
        const messagesContainer = document.getElementById('aiChatMessages');
        if (messagesContainer) {
            messagesContainer.innerHTML = '';
        }
        this.clearChatHistory();
        this.showNotification('对话历史已清除', 'info');
    }
    
    async sendAiMessage() {
        const input = document.getElementById('aiChatInput');
        const messagesContainer = document.getElementById('aiChatMessages');
        const modelDropdown = document.getElementById('aiModelDropdown');
        
        console.log('sendAiMessage called');
        console.log('Elements found:', { input: !!input, messagesContainer: !!messagesContainer, modelDropdown: !!modelDropdown });
        
        if (!input || !messagesContainer || !modelDropdown) {
            console.error('Missing required elements for AI chat');
            return;
        }
        
        const message = input.value.trim();
        const selectedModel = modelDropdown.value;
        
        console.log('Message:', message, 'Selected model:', selectedModel);
        
        if (!message) {
            console.log('Empty message, returning');
            return;
        }
        
        // 添加用户消息
        this.addMessageToChat('user', message);
        input.value = '';
        
        // 显示加载状态
        const loadingMessage = this.addMessageToChat('ai', '<i class="fas fa-spinner fa-spin"></i> 正在思考中...');
        
        try {
            // 获取AI设置
            const aiSettings = this.getAiSettings();
            aiSettings.model = selectedModel;
            
            console.log('AI Settings:', aiSettings);
            
            // 检查是否为Kimi模型
            if (selectedModel && (selectedModel.includes('kimi') || selectedModel.includes('moonshot'))) {
                console.log('使用Kimi API');
                const response = await this.sendToKimi(message, aiSettings);
                console.log('Kimi Response:', response);
                
                // 移除加载消息
                if (loadingMessage && loadingMessage.parentNode) {
                    loadingMessage.parentNode.removeChild(loadingMessage);
                }
                
                this.addMessageToChat('ai', response);
            } else {
                // 调用通用AI服务（支持本地和外部API）
                const response = await this.callAiService(message, aiSettings);
                console.log('AI Response:', response);
                
                // 移除加载消息
                if (loadingMessage && loadingMessage.parentNode) {
                    loadingMessage.parentNode.removeChild(loadingMessage);
                }
                
                this.addMessageToChat('ai', response);
            }
            
        } catch (error) {
            console.error('AI调用失败:', error);
            
            // 移除加载消息
            if (loadingMessage && loadingMessage.parentNode) {
                loadingMessage.parentNode.removeChild(loadingMessage);
            }
            
            this.addMessageToChat('ai', '抱歉，AI服务暂时不可用，请稍后再试。如果使用外部API，请检查API密钥设置。错误信息: ' + error.message);
        }
    }
    
    async sendToKimi(message, settings) {
        const apiKey = settings?.kimiApiKey;
        
        if (!apiKey) {
            throw new Error('Kimi API密钥未设置，请前往AI设置中配置');
        }
        
        // 获取对话历史（支持多轮对话）
        const messages = this.getChatHistory();
        messages.push({ role: 'user', content: message });
        
        // 构建Kimi API请求
        const requestBody = {
            model: this.getKimiModelName(settings.model || 'kimi-8k'),
            messages: [
                { role: 'system', content: `你是CogniNote智能笔记应用的AI助手，基于Kimi-K1大模型。你的主要职责是帮助用户管理笔记、待办事项和提高工作效率。

你可以帮助用户：
1. 整理和优化笔记内容
2. 创建和管理待办事项
3. 提供写作建议和灵感
4. 搜索和组织信息
5. 时间管理建议
6. 多语言支持和翻译
7. 代码片段整理和解释

请用友好、专业的语气回复，并尽量提供具体可行的建议。回复要简洁明了，避免过于冗长。` },
                ...messages
            ],
            max_tokens: settings.maxLength || 2000,
            temperature: settings.creativity || 0.7,
            top_p: 0.9,
            stream: false
        };
        
        const apiUrl = 'https://api.moonshot.cn/v1/chat/completions';
        const headers = {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${apiKey}`,
            'User-Agent': 'CogniNote/1.0'
        };
        
        try {
            console.log('发送Kimi API请求:', { url: apiUrl, model: requestBody.model });
            
            // 创建 AbortController 用于超时控制
            const controller = new AbortController();
            const timeoutId = setTimeout(() => controller.abort(), 30000); // 30秒超时
            
            const response = await fetch(apiUrl, {
                method: 'POST',
                headers: headers,
                body: JSON.stringify(requestBody),
                signal: controller.signal
            });
            
            clearTimeout(timeoutId);
            
            if (!response.ok) {
                const errorData = await response.json().catch(() => ({}));
                throw new Error(`Kimi API请求失败: ${response.status} - ${errorData.error?.message || response.statusText}`);
            }
            
            const data = await response.json();
            
            // 验证响应格式
            if (!data.choices || !data.choices[0] || !data.choices[0].message) {
                throw new Error('Kimi API响应格式不正确');
            }
            
            const aiResponse = data.choices[0].message.content.trim();
            
            // 保存对话历史
            this.saveChatHistory([
                ...messages,
                { role: 'assistant', content: aiResponse }
            ]);
            
            return aiResponse;
            
        } catch (error) {
            console.error('Kimi API调用失败:', error);
            
            // 处理不同类型的错误
            if (error.name === 'AbortError') {
                throw new Error('请求超时，请检查网络连接');
            } else if (error.message.includes('401')) {
                throw new Error('API密钥无效，请检查Kimi API密钥设置');
            } else if (error.message.includes('429')) {
                throw new Error('请求过于频繁，请稍后再试');
            } else {
                throw new Error(`Kimi API调用失败: ${error.message}`);
            }
        }
    }
    
    addMessageToChat(type, content) {
        const messagesContainer = document.getElementById('aiChatMessages');
        if (!messagesContainer) return;
        
        const messageDiv = document.createElement('div');
        messageDiv.className = type === 'user' ? 'user-message' : 'ai-message';
        
        const avatar = type === 'user' ? '<i class="fas fa-user"></i>' : '<i class="fas fa-robot"></i>';
        
        messageDiv.innerHTML = `
            <div class="message-avatar">
                ${avatar}
            </div>
            <div class="message-content">
                ${content}
            </div>
        `;
        
        messagesContainer.appendChild(messageDiv);
        messagesContainer.scrollTop = messagesContainer.scrollHeight;
        
        return messageDiv;
    }
    
    async callAiService(message, settings) {
        try {
            const model = settings?.model || 'gpt-3.5-turbo';
            
            // 根据模型选择对应的API密钥
            let apiKey;
            if (model.startsWith('gpt-')) {
                apiKey = settings?.openaiApiKey;
            } else if (model.startsWith('claude-')) {
                apiKey = settings?.anthropicApiKey;
            } else if (model.startsWith('moonshot-')) {
                apiKey = settings?.kimiApiKey;
            }
            
            // 如果是本地模式或没有配置API密钥，使用本地智能响应
            if (model === 'local' || !apiKey) {
                return this.getLocalAiResponse(message);
            }
            
            // 调用实际的AI API
            const response = await this.callExternalAiApi(message, apiKey, model);
            return response;
            
        } catch (error) {
            console.error('AI服务调用失败:', error);
            // 如果API调用失败，回退到本地响应
            return this.getLocalAiResponse(message);
        }
    }
    
    getLocalAiResponse(message) {
        // 智能本地响应逻辑
        const lowerMessage = message.toLowerCase();
        
        // 保存相关
        if (message.includes('保存') || message.includes('记录') || message.includes('存储')) {
            return '我可以帮您保存这些内容到记事本中。请点击下方的保存按钮，或者告诉我具体要保存什么内容。您也可以直接说出要保存的内容，我会为您创建新的笔记。';
        }
        
        // 时间相关
        if (message.includes('时间') || message.includes('日期') || message.includes('现在几点')) {
            const now = new Date();
            const timeStr = now.toLocaleString('zh-CN', {
                year: 'numeric',
                month: 'long',
                day: 'numeric',
                hour: '2-digit',
                minute: '2-digit',
                second: '2-digit',
                weekday: 'long'
            });
            return `当前时间是：${timeStr}。需要我帮您设置提醒或者创建时间相关的待办事项吗？`;
        }
        
        // 待办事项相关
        if (message.includes('待办') || message.includes('任务') || message.includes('提醒') || message.includes('计划')) {
            return '我可以帮您管理待办事项！您可以：\n• 告诉我要添加什么任务，我会帮您记录\n• 设置截止时间和优先级\n• 查看当前的待办列表\n• 标记任务完成状态\n\n请告诉我具体要做什么吧！';
        }
        
        // 笔记相关
        if (message.includes('笔记') || message.includes('记录') || message.includes('写') || message.includes('文档')) {
            return '我可以帮您管理笔记！您可以：\n• 创建新的笔记和笔记本\n• 整理和分类现有笔记\n• 添加标签便于查找\n• 搜索特定内容\n\n需要我帮您做什么呢？';
        }
        
        // 搜索相关
        if (message.includes('搜索') || message.includes('查找') || message.includes('找')) {
            return '我可以帮您搜索笔记内容！您可以：\n• 按关键词搜索笔记\n• 按标签筛选\n• 按时间范围查找\n• 搜索特定笔记本\n\n请告诉我您要搜索什么内容？';
        }
        
        // 帮助相关
        if (message.includes('帮助') || message.includes('怎么') || message.includes('如何') || lowerMessage.includes('help')) {
            return '我是您的智能笔记助手，可以帮您：\n\n📝 **笔记管理**\n• 创建、编辑、删除笔记\n• 组织笔记本和标签\n• 搜索和筛选内容\n\n✅ **待办事项**\n• 添加和管理任务\n• 设置截止时间\n• 跟踪完成状态\n\n🤖 **智能功能**\n• 自动识别待办事项\n• 内容建议和整理\n• 快速保存和检索\n\n有什么具体需要帮助的吗？';
        }
        
        // 问候语
        if (message.includes('你好') || message.includes('hello') || message.includes('hi') || message.includes('嗨')) {
            const greetings = [
                '您好！我是您的智能笔记助手，很高兴为您服务！',
                '嗨！有什么可以帮您整理的笔记或待办事项吗？',
                '您好！准备好开始高效的笔记管理了吗？'
            ];
            return greetings[Math.floor(Math.random() * greetings.length)];
        }
        
        // 默认智能响应
        const responses = [
            `关于"${message}"，我建议您可以将这个想法记录到笔记中，或者创建相关的待办事项。需要我帮您操作吗？`,
            `我理解您提到了"${message}"。这听起来很有趣！要不要我帮您创建一个笔记来详细记录这个想法？`,
            `"${message}"是个不错的话题。我可以帮您：\n• 创建相关笔记进行深入思考\n• 设置提醒稍后处理\n• 搜索相关的历史记录\n\n您希望怎么做？`
        ];
        
        return responses[Math.floor(Math.random() * responses.length)];
    }
    
    async callExternalAiApi(message, apiKey, model) {
        // Kimi API 专用的调用逻辑
        const systemPrompt = `你是CogniNote智能笔记应用的AI助手，基于Kimi-K2大模型。你的主要职责是帮助用户管理笔记、待办事项和提高工作效率。

你可以帮助用户：
1. 整理和优化笔记内容
2. 创建和管理待办事项
3. 提供写作建议和灵感
4. 搜索和组织信息
5. 时间管理建议
6. 多语言支持和翻译
7. 代码片段整理和解释

请用友好、专业的语气回复，并尽量提供具体可行的建议。回复要简洁明了，避免过于冗长。`;
        
        // 获取对话历史（支持多轮对话）
        const messages = this.getChatHistory();
        messages.push({ role: 'user', content: message });
        
        // 构建Kimi API请求
        const requestBody = {
            model: this.getKimiModelName(model),
            messages: [
                { role: 'system', content: systemPrompt },
                ...messages
            ],
            max_tokens: 2000,
            temperature: 0.7,
            top_p: 0.9,
            stream: false
        };
        
        const apiUrl = 'https://api.moonshot.cn/v1/chat/completions';
        const headers = {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${apiKey}`
        };
        
        try {
            const response = await fetch(apiUrl, {
                method: 'POST',
                headers: headers,
                body: JSON.stringify(requestBody)
            });
            
            if (!response.ok) {
                const errorData = await response.json().catch(() => ({}));
                throw new Error(`Kimi API请求失败: ${response.status} - ${errorData.error?.message || response.statusText}`);
            }
            
            const data = await response.json();
            
            // 验证响应格式
            if (!data.choices || !data.choices[0] || !data.choices[0].message) {
                throw new Error('Kimi API响应格式不正确');
            }
            
            const aiResponse = data.choices[0].message.content.trim();
            
            // 保存对话历史
            this.saveChatHistory([
                ...messages,
                { role: 'assistant', content: aiResponse }
            ]);
            
            return aiResponse;
            
        } catch (error) {
            console.error('Kimi API调用失败:', error);
            throw error;
        }
    }
    
    getKimiModelName(model) {
        // 将用户选择的模型名称映射到实际的Kimi模型名称
        const modelMap = {
            'kimi': 'moonshot-v1-8k',
            'kimi-8k': 'moonshot-v1-8k',
            'kimi-32k': 'moonshot-v1-32k',
            'kimi-128k': 'moonshot-v1-128k',
            'moonshot-v1-8k': 'moonshot-v1-8k',
            'moonshot-v1-32k': 'moonshot-v1-32k',
            'moonshot-v1-128k': 'moonshot-v1-128k',
            'kimi-latest': 'moonshot-v1-8k',
            'kimi-pro': 'moonshot-v1-32k',
            'kimi-max': 'moonshot-v1-128k'
        };
        return modelMap[model] || 'moonshot-v1-8k';
    }
    
    getChatHistory() {
        // 从本地存储获取对话历史
        try {
            const history = localStorage.getItem('kimiChatHistory');
            return history ? JSON.parse(history) : [];
        } catch (error) {
            console.error('获取对话历史失败:', error);
            return [];
        }
    }
    
    saveChatHistory(messages) {
        // 保存对话历史到本地存储（限制最近10条消息）
        try {
            const limitedMessages = messages.slice(-10); // 只保留最近10条消息
            localStorage.setItem('kimiChatHistory', JSON.stringify(limitedMessages));
        } catch (error) {
            console.error('保存对话历史失败:', error);
        }
    }
    
    clearChatHistory() {
        // 清除对话历史
        try {
            localStorage.removeItem('kimiChatHistory');
        } catch (error) {
            console.error('清除对话历史失败:', error);
        }
    }

    showAiSettingsModal() {
        console.log('showAiSettingsModal方法被调用');
        const modal = document.getElementById('aiSettingsModal');
        if (modal) {
            console.log('找到aiSettingsModal元素，显示模态框');
            modal.style.display = 'block';
            this.loadAiSettings();
        } else {
            console.log('未找到aiSettingsModal元素');
        }
    }

    hideAiSettingsModal() {
        const modal = document.getElementById('aiSettingsModal');
        if (modal) {
            modal.style.display = 'none';
        }
    }

    loadAiSettings() {
        const settings = this.getAiSettings();
        
        // 加载AI模型选择
        const modelSelect = document.getElementById('aiModelSelect');
        if (modelSelect) {
            modelSelect.value = settings.model || 'gpt-3.5-turbo';
            this.updateApiKeyVisibility();
        }
        
        // 加载API密钥
        const openaiApiKeyInput = document.getElementById('openaiApiKey');
        if (openaiApiKeyInput) {
            openaiApiKeyInput.value = settings.openaiApiKey || '';
        }
        
        const anthropicApiKeyInput = document.getElementById('anthropicApiKey');
        if (anthropicApiKeyInput) {
            anthropicApiKeyInput.value = settings.anthropicApiKey || '';
        }
        
        const kimiApiKeyInput = document.getElementById('kimiApiKey');
        if (kimiApiKeyInput) {
            kimiApiKeyInput.value = settings.kimiApiKey || '';
        }
        
        // 加载高级设置
        const creativitySlider = document.getElementById('aiTemperature');
        const creativityValue = document.getElementById('temperatureValue');
        if (creativitySlider && creativityValue) {
            creativitySlider.value = settings.creativity || 0.7;
            creativityValue.textContent = creativitySlider.value;
        }
        
        const maxLengthSlider = document.getElementById('aiMaxTokens');
        const maxLengthValue = document.getElementById('maxTokensValue');
        if (maxLengthSlider && maxLengthValue) {
            maxLengthSlider.value = settings.maxLength || 500;
            maxLengthValue.textContent = maxLengthSlider.value;
        }
        
        // 加载自定义提示词
        const customPromptTextarea = document.getElementById('aiCustomPrompt');
        if (customPromptTextarea) {
            customPromptTextarea.value = settings.customPrompt || '';
        }
    }

    getAiSettings() {
        const settings = localStorage.getItem('aiSettings');
        return settings ? JSON.parse(settings) : {};
    }

    saveAiSettings(settings) {
        localStorage.setItem('aiSettings', JSON.stringify(settings));
    }

    handleAiSettingsSubmit() {
        const modelSelect = document.getElementById('aiModelSelect');
        const openaiApiKeyInput = document.getElementById('openaiApiKey');
        const anthropicApiKeyInput = document.getElementById('anthropicApiKey');
        const kimiApiKeyInput = document.getElementById('kimiApiKey');
        const creativitySlider = document.getElementById('aiTemperature');
        const maxLengthSlider = document.getElementById('aiMaxTokens');
        const customPromptTextarea = document.getElementById('aiCustomPrompt');
        
        const settings = {
            model: modelSelect?.value || 'gpt-3.5-turbo',
            openaiApiKey: openaiApiKeyInput?.value || '',
            anthropicApiKey: anthropicApiKeyInput?.value || '',
            kimiApiKey: kimiApiKeyInput?.value || '',
            creativity: parseFloat(creativitySlider?.value || 0.7),
            maxLength: parseInt(maxLengthSlider?.value || 500),
            customPrompt: customPromptTextarea?.value || ''
        };
        
        this.saveAiSettings(settings);
        this.hideAiSettingsModal();
        this.showNotification('AI设置已保存', 'success');
    }

    updateApiKeyVisibility() {
        const modelSelect = document.getElementById('aiModelSelect');
        const apiKeysContainer = document.querySelector('.api-keys-container');
        const openaiGroup = document.querySelector('.api-key-group[data-model="openai"]');
        const anthropicGroup = document.querySelector('.api-key-group[data-model="anthropic"]');
        const kimiGroup = document.querySelector('.api-key-group[data-model="kimi"]');
        const localGroup = document.querySelector('.api-key-group[data-model="local"]');
        
        if (modelSelect && apiKeysContainer) {
            const selectedModel = modelSelect.value;
            
            // 隐藏所有API密钥组
            if (openaiGroup) openaiGroup.style.display = 'none';
            if (anthropicGroup) anthropicGroup.style.display = 'none';
            if (kimiGroup) kimiGroup.style.display = 'none';
            if (localGroup) localGroup.style.display = 'none';
            
            // 根据选择的模型显示对应的API密钥输入框
            if (selectedModel === 'local' || selectedModel === 'mock') {
                if (localGroup) localGroup.style.display = 'block';
            } else if (selectedModel.startsWith('gpt-') && openaiGroup) {
                openaiGroup.style.display = 'block';
            } else if (selectedModel.startsWith('claude-') && anthropicGroup) {
                anthropicGroup.style.display = 'block';
            } else if ((selectedModel.startsWith('moonshot-') || selectedModel === 'kimi') && kimiGroup) {
                kimiGroup.style.display = 'block';
            }
        }
    }

    async saveAiChatToNote() {
        const messagesContainer = document.getElementById('aiChatMessages');
        if (!messagesContainer) return;
        
        const messages = messagesContainer.querySelectorAll('.ai-message, .user-message');
        let chatContent = '# AI对话记录\n\n';
        chatContent += `**时间：** ${new Date().toLocaleString('zh-CN')}\n\n`;
        
        messages.forEach((message, index) => {
            const isUser = message.classList.contains('user-message');
            const content = message.querySelector('.message-content').textContent;
            const speaker = isUser ? '**用户**' : '**AI助手**';
            chatContent += `${speaker}：${content}\n\n`;
        });
        
        try {
            // 创建新笔记保存对话
            const noteData = {
                title: `AI对话记录 - ${new Date().toLocaleDateString('zh-CN')}`,
                content: chatContent,
                tags: ['AI对话'],
                notebookId: this.state.currentNotebook || 'default',
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString()
            };
            
            const newNote = await ApiService.createNote(noteData);
            this.showNotification('对话已保存到记事本', 'success');
            
            // 刷新笔记列表以显示新保存的笔记
            await this.loadData();
            this.render();
            
            this.hideAiChatModal();
            
        } catch (error) {
            console.error('保存对话失败:', error);
            this.showNotification('保存失败，请重试', 'error');
        }
    }
}

// 初始化应用
// 数字时钟功能
class DigitalClock {
    constructor() {
        this.hoursElement = document.getElementById('hours');
        this.minutesElement = document.getElementById('minutes');
        this.secondsElement = document.getElementById('seconds');
        this.dateElement = document.getElementById('dateDisplay');
        this.previousTime = { hours: '', minutes: '', seconds: '' };
        this.init();
    }

    init() {
        this.updateTime();
        // 使用更精确的定时器，确保与系统时间同步
        this.syncWithSystemTime();
    }

    syncWithSystemTime() {
        const now = new Date();
        const msUntilNextSecond = 1000 - now.getMilliseconds();
        
        setTimeout(() => {
            this.updateTime();
            // 每秒精确更新
            setInterval(() => this.updateTime(), 1000);
        }, msUntilNextSecond);
    }

    updateTime() {
        const now = new Date();
        const hours = String(now.getHours()).padStart(2, '0');
        const minutes = String(now.getMinutes()).padStart(2, '0');
        const seconds = String(now.getSeconds()).padStart(2, '0');
        
        // 更新时间并添加发光效果
        this.updateTimePartWithGlow(this.hoursElement, hours, this.previousTime.hours);
        this.updateTimePartWithGlow(this.minutesElement, minutes, this.previousTime.minutes);
        this.updateTimePartWithGlow(this.secondsElement, seconds, this.previousTime.seconds);
        
        // 更新日期
        const weekdays = ['星期日', '星期一', '星期二', '星期三', '星期四', '星期五', '星期六'];
        const year = now.getFullYear();
        const month = now.getMonth() + 1;
        const date = now.getDate();
        const weekday = weekdays[now.getDay()];
        
        this.dateElement.textContent = `${year}年${month}月${date}日 ${weekday}`;
        
        // 保存当前时间
        this.previousTime = { hours, minutes, seconds };
    }

    updateTimePartWithGlow(element, newValue, oldValue) {
        if (element) {
            // 先更新数字
            element.textContent = newValue;
            
            // 只有当数字真正变化时才添加发光效果
            if (newValue !== oldValue) {
                element.classList.remove('glow');
                // 强制重绘
                element.offsetHeight;
                element.classList.add('glow');
                
                setTimeout(() => {
                    element.classList.remove('glow');
                }, 600);
            }
        }
    }
}

let app;
let digitalClock;
document.addEventListener('DOMContentLoaded', () => {
    app = new CogniNoteApp();
    digitalClock = new DigitalClock();
});

// 添加一些CSS动画
const style = document.createElement('style');
style.textContent = `
    @keyframes fadeOut {
        from { opacity: 1; transform: translateX(0); }
        to { opacity: 0; transform: translateX(100%); }
    }
    
    mark {
        background-color: var(--warning-color);
        color: var(--text-primary);
        padding: 1px 2px;
        border-radius: 2px;
    }
`;
document.head.appendChild(style);