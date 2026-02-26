/* =====================================================
   EISENHOWER MATRIX — app.js
   Full-featured task manager with drag & drop,
   local storage persistence, and rich interactions.
   ===================================================== */

// ─── State ───────────────────────────────────────────
let tasks = {};       // { q1: [...], q2: [...], q3: [...], q4: [...] }
let editingId = null; // Currently editing task id
let currentQ = 'q1'; // Currently active quadrant for modal
let deleteTargetId = null;
let dragTaskId = null;
let dragFromQ = null;
let selectedTag = 'none';

const QUADRANT_META = {
  q1: { label: 'Do First',  subtitle: 'Urgent & Important',          icon: '🔥' },
  q2: { label: 'Schedule',  subtitle: 'Not Urgent & Important',      icon: '📅' },
  q3: { label: 'Delegate',  subtitle: 'Urgent & Not Important',      icon: '🤝' },
  q4: { label: 'Eliminate', subtitle: 'Not Urgent & Not Important',  icon: '🗑️' },
};

// ─── Init ─────────────────────────────────────────────
function init() {
  loadFromStorage();
  renderAll();
  updateStats();
  setupInputListeners();
}

// ─── Storage ──────────────────────────────────────────
function loadFromStorage() {
  const saved = localStorage.getItem('eisenhower_tasks_v2');
  if (saved) {
    try { tasks = JSON.parse(saved); } catch { tasks = {}; }
  }
  ['q1','q2','q3','q4'].forEach(q => {
    if (!Array.isArray(tasks[q])) tasks[q] = [];
  });
}

function saveToStorage() {
  localStorage.setItem('eisenhower_tasks_v2', JSON.stringify(tasks));
}

// ─── Render ───────────────────────────────────────────
function renderAll() {
  ['q1','q2','q3','q4'].forEach(renderQuadrant);
}

function renderQuadrant(q) {
  const list = document.getElementById(`${q}-list`);
  const countEl = document.getElementById(`${q}-count`);
  const qTasks = tasks[q] || [];

  countEl.textContent = qTasks.length;

  if (qTasks.length === 0) {
    list.innerHTML = `
      <div class="empty-state">
        <div class="empty-icon">${QUADRANT_META[q].icon}</div>
        <span>No tasks yet — add one below</span>
      </div>`;
    return;
  }

  list.innerHTML = '';
  qTasks.forEach(task => {
    list.appendChild(createTaskCard(task, q));
  });
}

function createTaskCard(task, q) {
  const card = document.createElement('div');
  card.className = `task-card${task.done ? ' done-card' : ''}`;
  card.setAttribute('draggable', 'true');
  card.dataset.id = task.id;
  card.dataset.q = q;

  // Drag events
  card.addEventListener('dragstart', e => {
    dragTaskId = task.id;
    dragFromQ = q;
    setTimeout(() => card.classList.add('dragging'), 0);
    e.dataTransfer.effectAllowed = 'move';
  });
  card.addEventListener('dragend', () => {
    card.classList.remove('dragging');
    document.querySelectorAll('.quadrant').forEach(el => el.classList.remove('drag-over'));
  });

  // Due date formatting
  let dueHTML = '';
  if (task.due) {
    const dueDate = new Date(task.due + 'T00:00:00');
    const today = new Date();
    today.setHours(0,0,0,0);
    const isOverdue = !task.done && dueDate < today;
    const dateStr = dueDate.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
    dueHTML = `<span class="task-due${isOverdue ? ' overdue' : ''}">📅 ${dateStr}${isOverdue ? ' (overdue)' : ''}</span>`;
  }

  // Tag HTML
  let tagHTML = '';
  if (task.tag && task.tag !== 'none') {
    const tagMap = { high: '🔴 High', medium: '🟡 Medium', low: '🟢 Low' };
    tagHTML = `<span class="task-tag tag-${task.tag}">${tagMap[task.tag]}</span>`;
  }

  const notesHTML = task.notes ? `<div class="task-note">${escapeHtml(task.notes)}</div>` : '';
  const metaHTML = (dueHTML || tagHTML)
    ? `<div class="task-meta">${dueHTML}${tagHTML}</div>`
    : '';

  card.innerHTML = `
    <div class="task-check${task.done ? ' checked' : ''}" onclick="toggleDone('${q}', '${task.id}')" title="Mark complete"></div>
    <div class="task-body">
      <div class="task-title">${escapeHtml(task.title)}</div>
      ${notesHTML}
      ${metaHTML}
    </div>
    <div class="task-actions">
      <button class="task-action-btn" onclick="openEditModal('${q}', '${task.id}')" title="Edit">✏️</button>
      <button class="task-action-btn del" onclick="promptDelete('${q}', '${task.id}')" title="Delete">🗑</button>
    </div>`;

  return card;
}

// ─── Drag & Drop ──────────────────────────────────────
function handleDragOver(event) {
  event.preventDefault();
  event.dataTransfer.dropEffect = 'move';
  const q = event.currentTarget.dataset.quadrant;
  document.querySelectorAll('.quadrant').forEach(el => el.classList.remove('drag-over'));
  document.getElementById(q).classList.add('drag-over');
}

function handleDrop(event, targetQ) {
  event.preventDefault();
  document.querySelectorAll('.quadrant').forEach(el => el.classList.remove('drag-over'));

  if (!dragTaskId || !dragFromQ) return;
  if (dragFromQ === targetQ) return;

  const taskIdx = tasks[dragFromQ].findIndex(t => t.id === dragTaskId);
  if (taskIdx === -1) return;

  const [task] = tasks[dragFromQ].splice(taskIdx, 1);
  tasks[targetQ].push(task);
  saveToStorage();
  renderAll();
  updateStats();
  showToast(`Task moved to "${QUADRANT_META[targetQ].label}" ✅`);

  dragTaskId = null;
  dragFromQ = null;
}

// ─── Modal ────────────────────────────────────────────
function openModal(q) {
  editingId = null;
  currentQ = q;
  const meta = QUADRANT_META[q];

  document.getElementById('modal-title').textContent = 'Add Task';
  document.getElementById('modal-subtitle').textContent = `${meta.label} — ${meta.subtitle}`;
  document.getElementById('modal-icon').textContent = meta.icon;
  document.getElementById('task-input').value = '';
  document.getElementById('task-notes').value = '';
  document.getElementById('task-due').value = '';
  document.getElementById('char-count').textContent = '0';
  setActiveTag('none');
  selectedTag = 'none';

  document.getElementById('modal-overlay').classList.add('active');
  setTimeout(() => document.getElementById('task-input').focus(), 100);
}

function openEditModal(q, id) {
  const task = tasks[q]?.find(t => t.id === id);
  if (!task) return;

  editingId = id;
  currentQ = q;
  const meta = QUADRANT_META[q];

  document.getElementById('modal-title').textContent = 'Edit Task';
  document.getElementById('modal-subtitle').textContent = `${meta.label} — ${meta.subtitle}`;
  document.getElementById('modal-icon').textContent = meta.icon;
  document.getElementById('task-input').value = task.title;
  document.getElementById('task-notes').value = task.notes || '';
  document.getElementById('task-due').value = task.due || '';
  document.getElementById('char-count').textContent = task.title.length;
  selectedTag = task.tag || 'none';
  setActiveTag(selectedTag);

  document.getElementById('modal-overlay').classList.add('active');
  setTimeout(() => document.getElementById('task-input').focus(), 100);
}

function closeModal() {
  document.getElementById('modal-overlay').classList.remove('active');
  editingId = null;
}

function saveTask() {
  const title = document.getElementById('task-input').value.trim();
  if (!title) {
    document.getElementById('task-input').focus();
    shake(document.getElementById('task-input'));
    return;
  }

  const notes = document.getElementById('task-notes').value.trim();
  const due   = document.getElementById('task-due').value;
  const tag   = selectedTag;

  if (editingId) {
    // Edit existing
    const idx = tasks[currentQ].findIndex(t => t.id === editingId);
    if (idx > -1) {
      tasks[currentQ][idx] = { ...tasks[currentQ][idx], title, notes, due, tag };
      showToast('Task updated ✅');
    }
  } else {
    // New task
    const newTask = {
      id: generateId(),
      title,
      notes,
      due,
      tag,
      done: false,
      createdAt: Date.now(),
    };
    tasks[currentQ].push(newTask);
    showToast('Task added 🎉');
  }

  saveToStorage();
  renderAll();
  updateStats();
  closeModal();
}

// ─── Toggle Done ──────────────────────────────────────
function toggleDone(q, id) {
  const task = tasks[q]?.find(t => t.id === id);
  if (!task) return;
  task.done = !task.done;
  saveToStorage();
  renderAll();
  updateStats();
  if (task.done) showToast('Great work! Task completed 🎉');
}

// ─── Delete ───────────────────────────────────────────
function promptDelete(q, id) {
  deleteTargetId = { q, id };
  document.getElementById('confirm-overlay').classList.add('active');
}

function closeConfirm() {
  document.getElementById('confirm-overlay').classList.remove('active');
  deleteTargetId = null;
}

function confirmDelete() {
  if (!deleteTargetId) return;
  const { q, id } = deleteTargetId;
  tasks[q] = tasks[q].filter(t => t.id !== id);
  saveToStorage();
  renderAll();
  updateStats();
  closeConfirm();
  showToast('Task deleted 🗑️');
}

// ─── Clear Done ───────────────────────────────────────
document.getElementById('btn-clear-done').addEventListener('click', () => {
  let removed = 0;
  ['q1','q2','q3','q4'].forEach(q => {
    const before = tasks[q].length;
    tasks[q] = tasks[q].filter(t => !t.done);
    removed += before - tasks[q].length;
  });
  if (removed === 0) { showToast('No completed tasks to clear'); return; }
  saveToStorage();
  renderAll();
  updateStats();
  showToast(`Cleared ${removed} completed task${removed > 1 ? 's' : ''} 🧹`);
});

// ─── Stats & Progress ─────────────────────────────────
function updateStats() {
  let total = 0, done = 0;
  ['q1','q2','q3','q4'].forEach(q => {
    tasks[q].forEach(t => {
      total++;
      if (t.done) done++;
    });
  });
  document.getElementById('count-total').textContent = total;
  document.getElementById('count-done').textContent = done;
  const pct = total === 0 ? 0 : Math.round((done / total) * 100);
  document.getElementById('progress-bar').style.width = pct + '%';
}

// ─── Tag Selection ────────────────────────────────────
function selectTag(btn) {
  selectedTag = btn.dataset.tag;
  setActiveTag(selectedTag);
}

function setActiveTag(tag) {
  document.querySelectorAll('.tag-btn').forEach(b => {
    b.classList.toggle('active', b.dataset.tag === tag);
  });
}

// ─── Input Listeners ──────────────────────────────────
function setupInputListeners() {
  const input = document.getElementById('task-input');
  const count = document.getElementById('char-count');

  input.addEventListener('input', () => {
    count.textContent = input.value.length;
  });

  input.addEventListener('keydown', e => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      saveTask();
    }
    if (e.key === 'Escape') closeModal();
  });

  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') {
      closeModal();
      closeConfirm();
    }
  });
}

// ─── Toast ────────────────────────────────────────────
let toastTimer = null;
function showToast(msg) {
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove('show'), 2800);
}

// ─── Helpers ──────────────────────────────────────────
function generateId() {
  return Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
}

function escapeHtml(str) {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

function shake(el) {
  el.style.animation = 'none';
  el.offsetHeight; // reflow
  el.style.animation = 'shake 0.3s ease';
  el.addEventListener('animationend', () => { el.style.animation = ''; }, { once: true });
}

// Add shake keyframe dynamically
const shakeStyle = document.createElement('style');
shakeStyle.textContent = `
@keyframes shake {
  0%,100% { transform: translateX(0); }
  20%      { transform: translateX(-8px); }
  40%      { transform: translateX(8px); }
  60%      { transform: translateX(-5px); }
  80%      { transform: translateX(5px); }
}`;
document.head.appendChild(shakeStyle);

// ─── Seed Demo Data (first visit) ─────────────────────
function seedDemoData() {
  const alreadySeeded = localStorage.getItem('eisenhower_seeded_v2');
  if (alreadySeeded) return;

  tasks = {
    q1: [
      { id: generateId(), title: 'Fix critical login bug in production', notes: 'Users unable to authenticate after last deploy', due: getTodayStr(0), tag: 'high', done: false, createdAt: Date.now() },
      { id: generateId(), title: 'Submit quarterly report to management', notes: 'Deadline is today EOD', due: getTodayStr(0), tag: 'high', done: false, createdAt: Date.now() },
    ],
    q2: [
      { id: generateId(), title: 'Learn TypeScript advanced patterns', notes: 'Focus on generics and utility types', due: getTodayStr(7), tag: 'medium', done: false, createdAt: Date.now() },
      { id: generateId(), title: 'Plan Q2 product roadmap', notes: 'Include stakeholders in planning session', due: getTodayStr(5), tag: 'medium', done: false, createdAt: Date.now() },
      { id: generateId(), title: 'Read "Deep Work" book', notes: '', due: '', tag: 'low', done: true, createdAt: Date.now() },
    ],
    q3: [
      { id: generateId(), title: 'Reply to non-urgent team emails', notes: '', due: getTodayStr(1), tag: 'low', done: false, createdAt: Date.now() },
      { id: generateId(), title: 'Schedule weekly team sync', notes: 'Can be handled by team lead', due: '', tag: 'none', done: false, createdAt: Date.now() },
    ],
    q4: [
      { id: generateId(), title: 'Browse social media feeds', notes: 'Low-value time sink', due: '', tag: 'none', done: false, createdAt: Date.now() },
      { id: generateId(), title: 'Reorganize desktop icons', notes: '', due: '', tag: 'none', done: false, createdAt: Date.now() },
    ],
  };

  saveToStorage();
  localStorage.setItem('eisenhower_seeded_v2', '1');
}

function getTodayStr(offsetDays) {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  return d.toISOString().split('T')[0];
}

// ─── Bootstrap ────────────────────────────────────────
seedDemoData();
init();
