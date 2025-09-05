const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs').promises;
const { v4: uuidv4 } = require('uuid');
const multer = require('multer');

const app = express();
const PORT = process.env.PORT || 3000;

// 中间件
app.use(cors());
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));
app.use(express.static('public'));

// 数据存储路径 - 支持通过环境变量自定义
const DATA_DIR = process.env.COGNOTE_DATA_DIR || path.join(__dirname, 'data');

// 文件上传配置
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    const uploadsDir = path.join(DATA_DIR, 'uploads');
    cb(null, uploadsDir);
  },
  filename: function (req, file, cb) {
    cb(null, Date.now() + '-' + file.originalname);
  }
});
const upload = multer({ storage: storage });
const NOTES_FILE = path.join(DATA_DIR, 'notes.json');
const NOTEBOOKS_FILE = path.join(DATA_DIR, 'notebooks.json');
const TAGS_FILE = path.join(DATA_DIR, 'tags.json');
const TASKS_FILE = path.join(DATA_DIR, 'tasks.json');

// 打印数据存储路径信息
console.log('CogniNote 数据存储路径:', DATA_DIR);

// 确保数据目录存在
async function ensureDataDir() {
  try {
    await fs.access(DATA_DIR);
  } catch {
    await fs.mkdir(DATA_DIR, { recursive: true });
    await fs.mkdir(path.join(DATA_DIR, 'uploads'), { recursive: true });
  }
}

// 读取JSON文件
async function readJsonFile(filePath, defaultValue = []) {
  try {
    const data = await fs.readFile(filePath, 'utf8');
    return JSON.parse(data);
  } catch {
    return defaultValue;
  }
}

// 写入JSON文件
async function writeJsonFile(filePath, data) {
  await fs.writeFile(filePath, JSON.stringify(data, null, 2));
}

// API 路由

// 获取所有笔记本
app.get('/api/notebooks', async (req, res) => {
  try {
    const notebooks = await readJsonFile(NOTEBOOKS_FILE, [
      { id: 'default', name: '默认笔记本', createdAt: new Date().toISOString() }
    ]);
    res.json(notebooks);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// 创建笔记本
app.post('/api/notebooks', async (req, res) => {
  try {
    const { name } = req.body;
    const notebooks = await readJsonFile(NOTEBOOKS_FILE, []);
    const newNotebook = {
      id: uuidv4(),
      name,
      createdAt: new Date().toISOString()
    };
    notebooks.push(newNotebook);
    await writeJsonFile(NOTEBOOKS_FILE, notebooks);
    res.json(newNotebook);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// 获取所有笔记
app.get('/api/notes', async (req, res) => {
  try {
    const { notebookId } = req.query;
    let notes = await readJsonFile(NOTES_FILE, []);
    
    if (notebookId) {
      notes = notes.filter(note => note.notebookId === notebookId);
    }
    
    res.json(notes);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// 创建笔记
app.post('/api/notes', async (req, res) => {
  try {
    const { title, content, notebookId = 'default', tags = [] } = req.body;
    const notes = await readJsonFile(NOTES_FILE, []);
    const newNote = {
      id: uuidv4(),
      title: title || '无标题笔记',
      content: content || '',
      notebookId,
      tags,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      color: '#ffffff',
      completed: false
    };
    notes.push(newNote);
    await writeJsonFile(NOTES_FILE, notes);
    res.json(newNote);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// 更新笔记
app.put('/api/notes/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const updates = req.body;
    const notes = await readJsonFile(NOTES_FILE, []);
    const noteIndex = notes.findIndex(note => note.id === id);
    
    if (noteIndex === -1) {
      return res.status(404).json({ error: '笔记未找到' });
    }
    
    notes[noteIndex] = {
      ...notes[noteIndex],
      ...updates,
      updatedAt: new Date().toISOString()
    };
    
    await writeJsonFile(NOTES_FILE, notes);
    res.json(notes[noteIndex]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// 删除笔记
app.delete('/api/notes/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const notes = await readJsonFile(NOTES_FILE, []);
    const filteredNotes = notes.filter(note => note.id !== id);
    await writeJsonFile(NOTES_FILE, filteredNotes);
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// 获取所有标签
app.get('/api/tags', async (req, res) => {
  try {
    const tags = await readJsonFile(TAGS_FILE, []);
    res.json(tags);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// 创建标签
app.post('/api/tags', async (req, res) => {
  try {
    const { name, color } = req.body;
    const tags = await readJsonFile(TAGS_FILE);
    
    const newTag = {
      id: uuidv4(),
      name,
      color: color || '#3b82f6',
      createdAt: new Date().toISOString()
    };
    
    tags.push(newTag);
    await writeJsonFile(TAGS_FILE, tags);
    
    res.json(newTag);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// 任务管理 API
app.get('/api/tasks', async (req, res) => {
  try {
    const tasks = await readJsonFile(TASKS_FILE);
    res.json(tasks);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/tasks', async (req, res) => {
  try {
    const { title, description, priority, dueDate, notebookId } = req.body;
    const tasks = await readJsonFile(TASKS_FILE);
    
    const newTask = {
      id: uuidv4(),
      title,
      description: description || '',
      priority: priority || 'medium',
      dueDate: dueDate || null,
      completed: false,
      notebookId: notebookId || 'default',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    
    tasks.push(newTask);
    await writeJsonFile(TASKS_FILE, tasks);
    
    res.json(newTask);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.put('/api/tasks/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const updates = req.body;
    const tasks = await readJsonFile(TASKS_FILE);
    
    const taskIndex = tasks.findIndex(task => task.id === id);
    if (taskIndex === -1) {
      return res.status(404).json({ error: 'Task not found' });
    }
    
    tasks[taskIndex] = {
      ...tasks[taskIndex],
      ...updates,
      updatedAt: new Date().toISOString()
    };
    
    await writeJsonFile(TASKS_FILE, tasks);
    res.json(tasks[taskIndex]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.delete('/api/tasks/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const tasks = await readJsonFile(TASKS_FILE);
    
    const filteredTasks = tasks.filter(task => task.id !== id);
    await writeJsonFile(TASKS_FILE, filteredTasks);
    
    res.json({ message: 'Task deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// AI 功能接口（模拟）
app.post('/api/ai/summarize', async (req, res) => {
  try {
    const { text } = req.body;
    // 这里应该调用真实的AI API，现在返回模拟结果
    const summary = `这是对以下内容的摘要：\n\n${text.substring(0, 100)}...\n\n主要要点：\n- 关键信息1\n- 关键信息2\n- 关键信息3`;
    res.json({ summary });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/ai/continue', async (req, res) => {
  try {
    const { text } = req.body;
    // 模拟AI续写
    const continuation = `\n\n基于上述内容，我们可以进一步探讨以下几个方面：\n\n1. 深入分析当前情况\n2. 探索可能的解决方案\n3. 制定具体的行动计划\n\n这样的方法能够帮助我们更好地理解和处理相关问题。`;
    res.json({ continuation });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/ai/translate', async (req, res) => {
  try {
    const { text, targetLang = 'en' } = req.body;
    // 模拟翻译
    const translation = targetLang === 'en' 
      ? `[English Translation] ${text}`
      : `[中文翻译] ${text}`;
    res.json({ translation });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// 启动服务器
async function startServer() {
  await ensureDataDir();
  app.listen(PORT, () => {
    console.log(`🚀 CogniNote server running on http://localhost:${PORT}`);
    console.log(`📝 AI-powered note-taking application ready!`);
  });
}

startServer().catch(console.error);