const pinnedList = document.getElementById('pinnedList');
const userList = document.getElementById('userList');
const titleInput = document.getElementById('titleInput');
const contentInput = document.getElementById('contentInput');
const imageUrlInput = document.getElementById('imageUrlInput');
const submitPost = document.getElementById('submitPost');
const primaryColor = document.getElementById('primaryColor');
const bgColor = document.getElementById('bgColor');
const saveTheme = document.getElementById('saveTheme');
const boardTitle = document.getElementById('boardTitle');
const boardNameInput = document.getElementById('boardName');
const siteAudio = document.getElementById('siteAudio');
const siteAudioUrl = document.getElementById('siteAudioUrl');
const siteAudioAutoplay = document.getElementById('siteAudioAutoplay');
const siteAudioLoop = document.getElementById('siteAudioLoop');
const siteAudioVolume = document.getElementById('siteAudioVolume');
const saveAudio = document.getElementById('saveAudio');
const soundToggle = document.getElementById('soundToggle');

const template = document.getElementById('postCardTemplate');

async function fetchJSON(url, options) {
  const res = await fetch(url, options).catch(err => {
    console.error('Network error', err);
    throw err;
  });
  if (!res.ok) {
    const text = await res.text().catch(() => '');
    console.error('Request failed', res.status, text);
    throw new Error(text || `HTTP ${res.status}`);
  }
  return res.json();
}

function renderList(container, posts, isPinned) {
  container.innerHTML = '';
  posts.forEach(post => {
    const clone = template.content.firstElementChild.cloneNode(true);
    const img = clone.querySelector('.card-image');
    const titleEl = clone.querySelector('.card-title');
    const textEl = clone.querySelector('.card-text');
    const pinBtn = clone.querySelector('.pin-btn');
    const unpinBtn = clone.querySelector('.unpin-btn');
    const editBtn = clone.querySelector('.edit-btn');
    const delBtn = clone.querySelector('.delete-btn');

    if (post.imageUrl) {
      img.src = post.imageUrl;
      img.alt = post.title || 'image';
      clone.classList.add('has-image');
    }
    titleEl.textContent = post.title || '(no title)';
    textEl.textContent = post.content || '';
    

    pinBtn.style.display = isPinned ? 'none' : 'inline-flex';
    unpinBtn.style.display = isPinned ? 'inline-flex' : 'none';

    pinBtn.addEventListener('click', async () => {
      await fetchJSON(`/api/posts/${post.id}/pin`, { method: 'POST' });
      loadAll();
    });
    unpinBtn.addEventListener('click', async () => {
      await fetchJSON(`/api/posts/${post.id}/unpin`, { method: 'POST' });
      loadAll();
    });
    editBtn.addEventListener('click', async () => {
      const title = prompt('New title', post.title || '') ?? post.title;
      const content = prompt('New content', post.content || '') ?? post.content;
      const imageUrl = prompt('New image URL', post.imageUrl || '') ?? post.imageUrl;
      await fetchJSON(`/api/posts/${post.id}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ title, content, imageUrl }) });
      loadAll();
    });
    delBtn.addEventListener('click', async () => {
      if (!confirm('Delete this post?')) return;
      await fetchJSON(`/api/posts/${post.id}`, { method: 'DELETE' });
      loadAll();
    });

    container.appendChild(clone);
  });
}

async function loadAll() {
  const posts = await fetchJSON('/api/posts');
  renderList(pinnedList, posts.pinned || [], true);
  renderList(userList, posts.user || [], false);
}

async function loadTheme() {
  const settings = await fetchJSON('/api/settings');
  const { theme } = settings;
  if (theme?.primary) document.documentElement.style.setProperty('--primary', theme.primary);
  if (theme?.background) document.documentElement.style.setProperty('--bg', theme.background);
  if (theme?.primary) primaryColor.value = theme.primary;
  if (theme?.background) bgColor.value = theme.background;
  if (settings?.boardName) {
    boardTitle.textContent = settings.boardName;
    boardNameInput.value = settings.boardName;
  }
  if (settings?.siteAudio && siteAudio) {
    siteAudio.src = settings.siteAudio.url || '';
    siteAudio.autoplay = !!settings.siteAudio.autoplay;
    siteAudio.loop = settings.siteAudio.loop ?? true;
    const vol = typeof settings.siteAudio.volume === 'number' ? settings.siteAudio.volume : 0.5;
    siteAudio.volume = vol;
    if (siteAudioUrl) siteAudioUrl.value = settings.siteAudio.url || '';
    if (siteAudioAutoplay) siteAudioAutoplay.checked = !!settings.siteAudio.autoplay;
    if (siteAudioLoop) siteAudioLoop.checked = settings.siteAudio.loop ?? true;
    if (siteAudioVolume) siteAudioVolume.value = String(vol);
    if (settings.siteAudio.autoplay && settings.siteAudio.url) {
      setTimeout(async () => {
        try { await siteAudio.play(); } catch {}
      }, 0);
    }
  }
}

submitPost?.addEventListener('click', async () => {
  const title = titleInput.value.trim();
  const content = contentInput.value.trim();
  const imageUrl = imageUrlInput.value.trim();
  if (!title && !content && !imageUrl) return alert('Please enter text or image');
  await fetchJSON('/api/posts', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ title, content, imageUrl }) });
  titleInput.value = '';
  contentInput.value = '';
  imageUrlInput.value = '';
  loadAll();
});

saveTheme?.addEventListener('click', async () => {
  const primary = primaryColor.value || '#333333';
  const background = bgColor.value || '#f6f7f9';
  const boardName = boardNameInput.value.trim() || 'Imageboard';
  await fetchJSON('/api/settings', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ theme: { primary, background }, boardName }) });
  await loadTheme();
});

window.addEventListener('DOMContentLoaded', async () => {
  await Promise.all([loadTheme(), loadAll()]);
});

// Save site audio settings
const saveAudio = document.getElementById('saveAudio');
saveAudio?.addEventListener('click', async () => {
  const url = siteAudioUrl.value.trim();
  const autoplay = siteAudioAutoplay.checked;
  const loop = siteAudioLoop.checked;
  const volume = parseFloat(siteAudioVolume.value || '0.5');
  await fetchJSON('/api/settings', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ siteAudio: { url, autoplay, loop, volume } }) });
  await loadTheme();
  if (url && autoplay) {
    try { await siteAudio.play(); } catch {}
  }
});

// Header sound toggle
let soundEnabled = true;
function updateSoundIcon() {
  if (!soundToggle) return;
  soundToggle.textContent = soundEnabled ? '🔊' : '🔇';
}
updateSoundIcon();

if (soundToggle) {
  soundToggle.addEventListener('click', async () => {
    soundEnabled = !soundEnabled;
    siteAudio.muted = !soundEnabled;
    updateSoundIcon();
    if (soundEnabled) {
      try { await siteAudio.play(); } catch {}
    }
  });
}


