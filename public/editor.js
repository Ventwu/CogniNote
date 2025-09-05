// 块编辑器组件 - 支持Markdown和富文本
class BlockEditor {
    constructor(container, options = {}) {
        this.container = container;
        this.options = {
            placeholder: '开始写作...',
            autoSave: true,
            autoSaveDelay: 1000,
            ...options
        };
        
        this.blocks = [];
        this.currentBlock = null;
        this.isMarkdownMode = false;
        this.autoSaveTimer = null;
        
        this.init();
    }
    
    init() {
        this.createEditor();
        this.bindEvents();
        this.addInitialBlock();
    }
    
    createEditor() {
        this.container.innerHTML = `
            <div class="editor-toolbar">
                <div class="toolbar-group">
                    <button class="toolbar-btn" data-action="bold" title="粗体 (Ctrl+B)">
                        <i class="icon-bold">B</i>
                    </button>
                    <button class="toolbar-btn" data-action="italic" title="斜体 (Ctrl+I)">
                        <i class="icon-italic">I</i>
                    </button>
                    <button class="toolbar-btn" data-action="underline" title="下划线 (Ctrl+U)">
                        <i class="icon-underline">U</i>
                    </button>
                    <button class="toolbar-btn" data-action="strikethrough" title="删除线">
                        <i class="icon-strikethrough">S</i>
                    </button>
                </div>
                <div class="toolbar-group">
                    <button class="toolbar-btn" data-action="heading1" title="标题1">
                        H1
                    </button>
                    <button class="toolbar-btn" data-action="heading2" title="标题2">
                        H2
                    </button>
                    <button class="toolbar-btn" data-action="heading3" title="标题3">
                        H3
                    </button>
                </div>
                <div class="toolbar-group">
                    <button class="toolbar-btn" data-action="bulletList" title="无序列表">
                        •
                    </button>
                    <button class="toolbar-btn" data-action="numberedList" title="有序列表">
                        1.
                    </button>
                    <button class="toolbar-btn" data-action="checkbox" title="待办事项">
                        ☐
                    </button>
                </div>
                <div class="toolbar-group">
                    <button class="toolbar-btn" data-action="link" title="链接">
                        🔗
                    </button>
                    <button class="toolbar-btn" data-action="image" title="图片">
                        🖼️
                    </button>
                    <button class="toolbar-btn" data-action="code" title="代码块">
                        </>
                    </button>
                </div>
                <div class="toolbar-group">
                    <button class="toolbar-btn mode-toggle" data-action="toggleMode" title="切换Markdown模式">
                        MD
                    </button>
                </div>
            </div>
            <div class="editor-content" id="editor-content">
                <!-- 编辑器内容区域 -->
            </div>
        `;
        
        this.toolbar = this.container.querySelector('.editor-toolbar');
        this.content = this.container.querySelector('.editor-content');
    }
    
    bindEvents() {
        // 工具栏按钮事件
        this.toolbar.addEventListener('click', (e) => {
            const btn = e.target.closest('.toolbar-btn');
            if (btn) {
                const action = btn.dataset.action;
                this.executeCommand(action);
            }
        });
        
        // 键盘快捷键
        this.content.addEventListener('keydown', (e) => {
            this.handleKeydown(e);
        });
        
        // 内容变化监听
        this.content.addEventListener('input', () => {
            this.handleContentChange();
        });
        
        // 粘贴事件
        this.content.addEventListener('paste', (e) => {
            this.handlePaste(e);
        });
    }
    
    addInitialBlock() {
        this.addBlock('paragraph', '');
    }
    
    addBlock(type = 'paragraph', content = '', position = -1) {
        const blockId = 'block_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
        const block = {
            id: blockId,
            type: type,
            content: content,
            element: null
        };
        
        if (position === -1) {
            this.blocks.push(block);
        } else {
            this.blocks.splice(position, 0, block);
        }
        
        this.renderBlock(block);
        return block;
    }
    
    renderBlock(block) {
        const blockElement = document.createElement('div');
        blockElement.className = `editor-block block-${block.type}`;
        blockElement.dataset.blockId = block.id;
        
        let innerHTML = '';
        
        switch (block.type) {
            case 'paragraph':
                innerHTML = `<div class="block-content" contenteditable="true" data-placeholder="${this.options.placeholder}">${block.content}</div>`;
                break;
            case 'heading1':
                innerHTML = `<h1 class="block-content" contenteditable="true" data-placeholder="标题1">${block.content}</h1>`;
                break;
            case 'heading2':
                innerHTML = `<h2 class="block-content" contenteditable="true" data-placeholder="标题2">${block.content}</h2>`;
                break;
            case 'heading3':
                innerHTML = `<h3 class="block-content" contenteditable="true" data-placeholder="标题3">${block.content}</h3>`;
                break;
            case 'bulletList':
                innerHTML = `<ul><li class="block-content" contenteditable="true" data-placeholder="列表项">${block.content}</li></ul>`;
                break;
            case 'numberedList':
                innerHTML = `<ol><li class="block-content" contenteditable="true" data-placeholder="列表项">${block.content}</li></ol>`;
                break;
            case 'checkbox':
                const checked = block.content.startsWith('[x]') ? 'checked' : '';
                const text = block.content.replace(/^\[[ x]\]\s*/, '');
                innerHTML = `
                    <div class="checkbox-block">
                        <input type="checkbox" ${checked} class="task-checkbox">
                        <span class="block-content" contenteditable="true" data-placeholder="待办事项">${text}</span>
                    </div>
                `;
                break;
            case 'code':
                innerHTML = `
                    <div class="code-block">
                        <div class="code-header">
                            <select class="language-select">
                                <option value="javascript">JavaScript</option>
                                <option value="python">Python</option>
                                <option value="html">HTML</option>
                                <option value="css">CSS</option>
                                <option value="json">JSON</option>
                                <option value="markdown">Markdown</option>
                            </select>
                        </div>
                        <pre class="block-content" contenteditable="true" data-placeholder="输入代码...">${block.content}</pre>
                    </div>
                `;
                break;
            default:
                innerHTML = `<div class="block-content" contenteditable="true" data-placeholder="${this.options.placeholder}">${block.content}</div>`;
        }
        
        blockElement.innerHTML = innerHTML;
        block.element = blockElement;
        
        // 添加到DOM
        this.content.appendChild(blockElement);
        
        // 绑定块级事件
        this.bindBlockEvents(block);
    }
    
    bindBlockEvents(block) {
        const contentElement = block.element.querySelector('.block-content');
        
        if (contentElement) {
            // 焦点事件
            contentElement.addEventListener('focus', () => {
                this.currentBlock = block;
                block.element.classList.add('active');
            });
            
            contentElement.addEventListener('blur', () => {
                block.element.classList.remove('active');
            });
            
            // 内容变化
            contentElement.addEventListener('input', () => {
                block.content = contentElement.textContent || contentElement.innerHTML;
                this.triggerAutoSave();
            });
            
            // 回车键处理
            contentElement.addEventListener('keydown', (e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    this.handleEnterKey(block);
                }
            });
        }
        
        // 复选框事件
        const checkbox = block.element.querySelector('.task-checkbox');
        if (checkbox) {
            checkbox.addEventListener('change', () => {
                const text = block.element.querySelector('.block-content').textContent;
                block.content = checkbox.checked ? `[x] ${text}` : `[ ] ${text}`;
                this.triggerAutoSave();
            });
        }
    }
    
    handleEnterKey(currentBlock) {
        const currentIndex = this.blocks.indexOf(currentBlock);
        const newBlock = this.addBlock('paragraph', '', currentIndex + 1);
        
        // 重新渲染所有块
        this.renderAllBlocks();
        
        // 聚焦到新块
        setTimeout(() => {
            const newElement = newBlock.element.querySelector('.block-content');
            if (newElement) {
                newElement.focus();
            }
        }, 0);
    }
    
    renderAllBlocks() {
        this.content.innerHTML = '';
        this.blocks.forEach(block => {
            this.renderBlock(block);
        });
    }
    
    executeCommand(action) {
        switch (action) {
            case 'bold':
                document.execCommand('bold');
                break;
            case 'italic':
                document.execCommand('italic');
                break;
            case 'underline':
                document.execCommand('underline');
                break;
            case 'strikethrough':
                document.execCommand('strikeThrough');
                break;
            case 'heading1':
                this.convertCurrentBlock('heading1');
                break;
            case 'heading2':
                this.convertCurrentBlock('heading2');
                break;
            case 'heading3':
                this.convertCurrentBlock('heading3');
                break;
            case 'bulletList':
                this.convertCurrentBlock('bulletList');
                break;
            case 'numberedList':
                this.convertCurrentBlock('numberedList');
                break;
            case 'checkbox':
                this.convertCurrentBlock('checkbox');
                break;
            case 'code':
                this.convertCurrentBlock('code');
                break;
            case 'link':
                this.insertLink();
                break;
            case 'image':
                this.insertImage();
                break;
            case 'toggleMode':
                this.toggleMarkdownMode();
                break;
        }
    }
    
    convertCurrentBlock(newType) {
        if (!this.currentBlock) return;
        
        const oldContent = this.currentBlock.element.querySelector('.block-content').textContent;
        this.currentBlock.type = newType;
        this.currentBlock.content = oldContent;
        
        this.renderAllBlocks();
    }
    
    insertLink() {
        const url = prompt('请输入链接地址:');
        if (url) {
            const text = window.getSelection().toString() || '链接文本';
            document.execCommand('insertHTML', false, `<a href="${url}" target="_blank">${text}</a>`);
        }
    }
    
    insertImage() {
        const url = prompt('请输入图片地址:');
        if (url) {
            document.execCommand('insertHTML', false, `<img src="${url}" alt="图片" style="max-width: 100%; height: auto;">`);
        }
    }
    
    toggleMarkdownMode() {
        this.isMarkdownMode = !this.isMarkdownMode;
        const modeBtn = this.toolbar.querySelector('[data-action="toggleMode"]');
        
        if (this.isMarkdownMode) {
            modeBtn.classList.add('active');
            this.showMarkdownSource();
        } else {
            modeBtn.classList.remove('active');
            this.parseMarkdownToBlocks();
        }
    }
    
    showMarkdownSource() {
        const markdown = this.blocksToMarkdown();
        this.content.innerHTML = `
            <div class="markdown-editor">
                <textarea class="markdown-source" placeholder="输入Markdown内容...">${markdown}</textarea>
            </div>
        `;
        
        const textarea = this.content.querySelector('.markdown-source');
        textarea.addEventListener('input', () => {
            this.triggerAutoSave();
        });
    }
    
    parseMarkdownToBlocks() {
        const textarea = this.content.querySelector('.markdown-source');
        if (textarea) {
            const markdown = textarea.value;
            this.blocks = this.markdownToBlocks(markdown);
            this.renderAllBlocks();
        }
    }
    
    blocksToMarkdown() {
        return this.blocks.map(block => {
            switch (block.type) {
                case 'heading1':
                    return `# ${block.content}`;
                case 'heading2':
                    return `## ${block.content}`;
                case 'heading3':
                    return `### ${block.content}`;
                case 'bulletList':
                    return `- ${block.content}`;
                case 'numberedList':
                    return `1. ${block.content}`;
                case 'checkbox':
                    return block.content.startsWith('[x]') ? `- [x] ${block.content.substring(4)}` : `- [ ] ${block.content}`;
                case 'code':
                    return `\`\`\`\n${block.content}\n\`\`\``;
                default:
                    return block.content;
            }
        }).join('\n\n');
    }
    
    markdownToBlocks(markdown) {
        const lines = markdown.split('\n');
        const blocks = [];
        let i = 0;
        
        while (i < lines.length) {
            const line = lines[i].trim();
            
            if (line === '') {
                i++;
                continue;
            }
            
            let block;
            
            if (line.startsWith('# ')) {
                block = { type: 'heading1', content: line.substring(2) };
            } else if (line.startsWith('## ')) {
                block = { type: 'heading2', content: line.substring(3) };
            } else if (line.startsWith('### ')) {
                block = { type: 'heading3', content: line.substring(4) };
            } else if (line.startsWith('- [x]') || line.startsWith('- [ ]')) {
                block = { type: 'checkbox', content: line.substring(2) };
            } else if (line.startsWith('- ')) {
                block = { type: 'bulletList', content: line.substring(2) };
            } else if (/^\d+\. /.test(line)) {
                block = { type: 'numberedList', content: line.replace(/^\d+\. /, '') };
            } else if (line.startsWith('```')) {
                // 代码块处理
                const codeLines = [];
                i++;
                while (i < lines.length && !lines[i].trim().startsWith('```')) {
                    codeLines.push(lines[i]);
                    i++;
                }
                block = { type: 'code', content: codeLines.join('\n') };
            } else {
                block = { type: 'paragraph', content: line };
            }
            
            block.id = 'block_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
            blocks.push(block);
            i++;
        }
        
        return blocks.length > 0 ? blocks : [{ id: 'block_initial', type: 'paragraph', content: '' }];
    }
    
    handleKeydown(e) {
        // 快捷键处理
        if (e.ctrlKey || e.metaKey) {
            switch (e.key) {
                case 'b':
                    e.preventDefault();
                    this.executeCommand('bold');
                    break;
                case 'i':
                    e.preventDefault();
                    this.executeCommand('italic');
                    break;
                case 'u':
                    e.preventDefault();
                    this.executeCommand('underline');
                    break;
                case 's':
                    e.preventDefault();
                    this.save();
                    break;
            }
        }
        
        // 斜杠命令
        if (e.key === '/' && this.currentBlock) {
            setTimeout(() => {
                this.showSlashMenu();
            }, 0);
        }
    }
    
    showSlashMenu() {
        // 简单的斜杠命令菜单
        const menu = document.createElement('div');
        menu.className = 'slash-menu';
        menu.innerHTML = `
            <div class="slash-item" data-type="heading1">📝 标题1</div>
            <div class="slash-item" data-type="heading2">📝 标题2</div>
            <div class="slash-item" data-type="heading3">📝 标题3</div>
            <div class="slash-item" data-type="bulletList">• 无序列表</div>
            <div class="slash-item" data-type="numberedList">1. 有序列表</div>
            <div class="slash-item" data-type="checkbox">☐ 待办事项</div>
            <div class="slash-item" data-type="code">💻 代码块</div>
        `;
        
        // 定位菜单
        const selection = window.getSelection();
        if (selection.rangeCount > 0) {
            const range = selection.getRangeAt(0);
            const rect = range.getBoundingClientRect();
            menu.style.position = 'fixed';
            menu.style.left = rect.left + 'px';
            menu.style.top = (rect.bottom + 5) + 'px';
        }
        
        document.body.appendChild(menu);
        
        // 菜单事件
        menu.addEventListener('click', (e) => {
            const item = e.target.closest('.slash-item');
            if (item) {
                const type = item.dataset.type;
                this.convertCurrentBlock(type);
                document.body.removeChild(menu);
            }
        });
        
        // 点击外部关闭
        setTimeout(() => {
            document.addEventListener('click', function closeMenu(e) {
                if (!menu.contains(e.target)) {
                    if (document.body.contains(menu)) {
                        document.body.removeChild(menu);
                    }
                    document.removeEventListener('click', closeMenu);
                }
            });
        }, 0);
    }
    
    handlePaste(e) {
        e.preventDefault();
        const text = e.clipboardData.getData('text/plain');
        
        // 检查是否为Markdown格式
        if (this.isMarkdownContent(text)) {
            const blocks = this.markdownToBlocks(text);
            const currentIndex = this.blocks.indexOf(this.currentBlock);
            
            // 插入新块
            blocks.forEach((block, index) => {
                this.blocks.splice(currentIndex + index + 1, 0, block);
            });
            
            this.renderAllBlocks();
        } else {
            // 普通文本粘贴
            document.execCommand('insertText', false, text);
        }
    }
    
    isMarkdownContent(text) {
        const markdownPatterns = [
            /^#{1,6}\s/m,  // 标题
            /^[-*+]\s/m,   // 列表
            /^\d+\.\s/m,   // 有序列表
            /```/,         // 代码块
            /\*\*.*\*\*/,   // 粗体
            /_.*_/,        // 斜体
        ];
        
        return markdownPatterns.some(pattern => pattern.test(text));
    }
    
    handleContentChange() {
        this.triggerAutoSave();
    }
    
    triggerAutoSave() {
        if (!this.options.autoSave) return;
        
        clearTimeout(this.autoSaveTimer);
        this.autoSaveTimer = setTimeout(() => {
            this.save();
        }, this.options.autoSaveDelay);
    }
    
    save() {
        const content = this.getContent();
        
        // 触发保存事件
        const saveEvent = new CustomEvent('editor:save', {
            detail: { content, blocks: this.blocks }
        });
        this.container.dispatchEvent(saveEvent);
        
        return content;
    }
    
    getContent() {
        if (this.isMarkdownMode) {
            const textarea = this.content.querySelector('.markdown-source');
            return textarea ? textarea.value : '';
        }
        
        return {
            blocks: this.blocks,
            markdown: this.blocksToMarkdown(),
            html: this.blocksToHTML()
        };
    }
    
    blocksToHTML() {
        return this.blocks.map(block => {
            switch (block.type) {
                case 'heading1':
                    return `<h1>${block.content}</h1>`;
                case 'heading2':
                    return `<h2>${block.content}</h2>`;
                case 'heading3':
                    return `<h3>${block.content}</h3>`;
                case 'bulletList':
                    return `<ul><li>${block.content}</li></ul>`;
                case 'numberedList':
                    return `<ol><li>${block.content}</li></ol>`;
                case 'checkbox':
                    const checked = block.content.startsWith('[x]') ? 'checked' : '';
                    const text = block.content.replace(/^\[[ x]\]\s*/, '');
                    return `<div class="task-item"><input type="checkbox" ${checked} disabled> ${text}</div>`;
                case 'code':
                    return `<pre><code>${block.content}</code></pre>`;
                default:
                    return `<p>${block.content}</p>`;
            }
        }).join('');
    }
    
    setContent(content) {
        if (typeof content === 'string') {
            // Markdown字符串
            this.blocks = this.markdownToBlocks(content);
        } else if (content.blocks) {
            // 块数据
            this.blocks = content.blocks;
        }
        
        this.renderAllBlocks();
    }
    
    clear() {
        this.blocks = [];
        this.addInitialBlock();
    }
    
    formatSelection(prefix, suffix = '') {
        const selection = window.getSelection();
        if (selection.rangeCount > 0) {
            const range = selection.getRangeAt(0);
            const selectedText = range.toString();
            const replacement = prefix + selectedText + suffix;
            
            range.deleteContents();
            range.insertNode(document.createTextNode(replacement));
            
            // 重新选择格式化后的文本
            const newRange = document.createRange();
            newRange.setStart(range.startContainer, range.startOffset + prefix.length);
            newRange.setEnd(range.startContainer, range.startOffset + prefix.length + selectedText.length);
            selection.removeAllRanges();
            selection.addRange(newRange);
            
            this.triggerAutoSave();
        }
    }
    
    getSelectedText() {
        const selection = window.getSelection();
        return selection.toString();
    }
    
    replaceSelection(text) {
        const selection = window.getSelection();
        if (selection.rangeCount > 0) {
            const range = selection.getRangeAt(0);
            range.deleteContents();
            range.insertNode(document.createTextNode(text));
            this.triggerAutoSave();
        }
    }
    
    appendContent(text) {
        if (this.blocks.length > 0) {
            const lastBlock = this.blocks[this.blocks.length - 1];
            lastBlock.content += text;
        } else {
            this.addBlock('paragraph', text);
        }
        this.renderAllBlocks();
        this.triggerAutoSave();
    }
    
    destroy() {
        clearTimeout(this.autoSaveTimer);
        this.container.innerHTML = '';
    }
}

// 导出编辑器类
window.BlockEditor = BlockEditor;