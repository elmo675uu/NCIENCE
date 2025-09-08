import express from 'express';
import cors from 'cors';
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'fs';
import { join } from 'path';
import { fileURLToPath } from 'url';
import { v4 as uuidv4 } from 'uuid';

const __filename = fileURLToPath(import.meta.url);
const __dirname = __filename.substring(0, __filename.lastIndexOf('\\'));

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json({ limit: '5mb' }));

const dataDir = join(__dirname, '..', 'data');
const postsPath = join(dataDir, 'posts.json');
const settingsPath = join(dataDir, 'settings.json');
const publicDir = join(__dirname, '..', 'public');

function ensureStorage() {
  if (!existsSync(dataDir)) mkdirSync(dataDir, { recursive: true });
  if (!existsSync(postsPath)) writeFileSync(postsPath, JSON.stringify({ pinned: [], user: [] }, null, 2));
  if (!existsSync(settingsPath)) writeFileSync(settingsPath, JSON.stringify({ theme: { primary: '#333', background: '#f6f7f9' } }, null, 2));
}

function readJson(path) {
  return JSON.parse(readFileSync(path, 'utf8'));
}

function writeJson(path, data) {
  writeFileSync(path, JSON.stringify(data, null, 2));
}

ensureStorage();

// Static files
app.use('/', express.static(publicDir));

// Posts API
app.get('/api/posts', (req, res) => {
  const posts = readJson(postsPath);
  res.json(posts);
});

app.post('/api/posts', (req, res) => {
  const { title, content, imageUrl } = req.body || {};
  if (!title && !content && !imageUrl) return res.status(400).json({ error: 'Empty post' });
  const all = readJson(postsPath);
  const newPost = { id: uuidv4(), title: title || '', content: content || '', imageUrl: imageUrl || '', createdAt: Date.now(), updatedAt: Date.now() };
  all.user.unshift(newPost);
  writeJson(postsPath, all);
  res.status(201).json(newPost);
});

app.put('/api/posts/:id', (req, res) => {
  const id = req.params.id;
  const { title, content, imageUrl } = req.body || {};
  const all = readJson(postsPath);
  const lists = ['pinned', 'user'];
  for (const list of lists) {
    const idx = all[list].findIndex(p => p.id === id);
    if (idx !== -1) {
      all[list][idx] = { ...all[list][idx], title: title ?? all[list][idx].title, content: content ?? all[list][idx].content, imageUrl: imageUrl ?? all[list][idx].imageUrl, updatedAt: Date.now() };
      writeJson(postsPath, all);
      return res.json(all[list][idx]);
    }
  }
  return res.status(404).json({ error: 'Post not found' });
});

app.delete('/api/posts/:id', (req, res) => {
  const id = req.params.id;
  const all = readJson(postsPath);
  const lists = ['pinned', 'user'];
  for (const list of lists) {
    const before = all[list].length;
    all[list] = all[list].filter(p => p.id !== id);
    if (all[list].length !== before) {
      writeJson(postsPath, all);
      return res.json({ ok: true });
    }
  }
  return res.status(404).json({ error: 'Post not found' });
});

// Pin/unpin
app.post('/api/posts/:id/pin', (req, res) => {
  const id = req.params.id;
  const all = readJson(postsPath);
  const fromIdx = all.user.findIndex(p => p.id === id);
  if (fromIdx === -1) return res.status(404).json({ error: 'Post not found in user list' });
  const [post] = all.user.splice(fromIdx, 1);
  all.pinned.unshift({ ...post, updatedAt: Date.now() });
  writeJson(postsPath, all);
  res.json({ ok: true });
});

app.post('/api/posts/:id/unpin', (req, res) => {
  const id = req.params.id;
  const all = readJson(postsPath);
  const fromIdx = all.pinned.findIndex(p => p.id === id);
  if (fromIdx === -1) return res.status(404).json({ error: 'Post not found in pinned list' });
  const [post] = all.pinned.splice(fromIdx, 1);
  all.user.unshift({ ...post, updatedAt: Date.now() });
  writeJson(postsPath, all);
  res.json({ ok: true });
});

// Settings API
app.get('/api/settings', (req, res) => {
  res.json(readJson(settingsPath));
});

app.put('/api/settings', (req, res) => {
  const settings = readJson(settingsPath);
  const incoming = req.body || {};
  const merged = {
    ...settings,
    ...incoming,
    theme: { ...(settings.theme || {}), ...(incoming.theme || {}) }
  };
  writeJson(settingsPath, merged);
  res.json(merged);
});

app.listen(PORT, () => {
  console.log(`Server listening on http://localhost:${PORT}`);
});


