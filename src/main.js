import Alpine from 'alpinejs';
import './style.css';
import {
  db, loadTasks, createTask, updateTask, deleteTask,
  toggleSubtask as toggleSubtaskDb, addSession
} from './db.js';
import { playZenChime } from './audio.js';
import { parseIcal } from './ical.js';
import { pickNextSubtask } from './task-utils.js';
import { registerSW } from 'virtual:pwa-register';

window.Alpine = Alpine;

const STORAGE_THEME = 'mula-theme';
const STORAGE_ICAL = 'mula-ical-url';
const STORAGE_PROXY = 'mula-proxy-url';

const APP_VERSION = typeof __APP_VERSION__ !== 'undefined' ? __APP_VERSION__ : 'dev';
const BUILD_TIME = typeof __BUILD_TIME__ !== 'undefined' ? __BUILD_TIME__ : '';

function uuid() { return (crypto.randomUUID && crypto.randomUUID()) || Math.random().toString(36).slice(2); }

Alpine.data('appShell', () => ({
  view: 'dashboard',
  modal: null,
  theme: localStorage.getItem(STORAGE_THEME) || 'light',
  tasks: [],
  newTitle: '',
  newTags: '',
  newTargetDate: '',
  showOptional: false,
  filterTag: '',

  editTaskId: null,
  editTitle: '',
  editTags: '',
  editTargetDate: '',
  editSubtasks: [],

  icalUrl: localStorage.getItem(STORAGE_ICAL) || '',
  proxyUrl: localStorage.getItem(STORAGE_PROXY) || '',
  loading: false,

  currentStep: '',
  remaining: 120,
  timerMode: '2min',
  activeTaskId: null,
  activeSubtaskId: null,
  timerWorker: null,

  deferredInstall: null,
  installHint: '',
  appVersion: APP_VERSION,
  buildTime: BUILD_TIME,

  get filteredTasks() {
    if (!this.filterTag) return this.tasks;
    const tag = this.filterTag.toLowerCase();
    return this.tasks.filter(t => (t.tags || []).some(x => x.toLowerCase().includes(tag)));
  },
  get allTags() {
    const set = new Set();
    this.tasks.forEach(t => (t.tags || []).forEach(x => set.add(x)));
    return [...set];
  },
  get continuedCount() {
    let n = 0;
    this.tasks.forEach(t => (t.sessions || []).forEach(s => { if (s.outcome === 'extended_focus') n++; }));
    return n;
  },
  get activeTask() {
    return this.tasks.find(t => t.id === this.activeTaskId) || null;
  },
  get zenOtherSubtasks() {
    const t = this.activeTask;
    if (!t) return [];
    return (t.subtasks || [])
      .map((s, i) => ({ ...s, stepNo: i + 1 }))
      .filter(s => !s.completed && s.id !== this.activeSubtaskId);
  },
  get buildLabel() {
    if (!this.buildTime) return 'build lokal';
    try {
      return new Date(this.buildTime).toLocaleString('id-ID', {
        day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit'
      });
    } catch (_) {
      return this.buildTime;
    }
  },
  get formattedTime() {
    const m = Math.floor(this.remaining / 60).toString().padStart(2, '0');
    const s = (this.remaining % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  },

  async init() {
    this.applyTheme();
    this.tasks = await loadTasks();
    this.timerWorker = new Worker(new URL('./timer-worker.js', import.meta.url), { type: 'module' });
    this.timerWorker.onmessage = (e) => {
      if (e.data.type === 'tick') this.remaining = e.data.remaining;
      if (e.data.type === 'done') {
        playZenChime();
        if (Notification.permission === 'granted') {
          try { new Notification('Mula', { body: 'Dua menit selesai. Pilih lanjut atau berhenti.' }); } catch(_) {}
        }
        this.modal = 'decision';
      }
    };
    window.addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault();
      this.deferredInstall = e;
    });
    window.addEventListener('appinstalled', () => {
      this.deferredInstall = null;
      this.installHint = '';
    });

    // Reload otomatis sekali saat service worker baru mengambil alih halaman,
    // sehingga versi terbaru langsung tampil tanpa hard reload.
    if ('serviceWorker' in navigator) {
      // Hanya reload jika halaman sebelumnya sudah dikontrol SW (skenario update),
      // bukan saat instalasi pertama.
      const hadController = !!navigator.serviceWorker.controller;
      let reloading = false;
      navigator.serviceWorker.addEventListener('controllerchange', () => {
        if (!hadController || reloading) return;
        reloading = true;
        window.location.reload();
      });
      registerSW({ immediate: true });
    }
  },

  applyTheme() {
    document.documentElement.classList.toggle('dark', this.theme === 'dark');
  },
  toggleTheme() {
    this.theme = this.theme === 'dark' ? 'light' : 'dark';
    localStorage.setItem(STORAGE_THEME, this.theme);
    this.applyTheme();
  },

  async addTask() {
    if (!this.newTitle.trim()) return;
    const tags = this.newTags.split(',').map(s => s.trim()).filter(Boolean).map(t => t.startsWith('#') ? t : '#' + t);
    const t = await createTask(this.newTitle.trim(), tags, this.newTargetDate || null);
    this.tasks.unshift(t);
    this.newTitle = '';
    this.newTags = '';
    this.newTargetDate = '';
    this.showOptional = false;
  },

  async toggleSubtask(taskId, subtaskId) {
    await toggleSubtaskDb(taskId, subtaskId);
    await this.refreshTasks();
  },

  async deleteTask(id) {
    if (!confirm('Hapus tugas ini?')) return;
    await deleteTask(id);
    this.tasks = this.tasks.filter(t => t.id !== id);
  },

  openEdit(task) {
    this.editTaskId = task.id;
    this.editTitle = task.title;
    this.editTags = (task.tags || []).join(', ');
    this.editTargetDate = task.targetDate ? task.targetDate.slice(0,16) : '';
    this.editSubtasks = (task.subtasks || []).map(s => ({ ...s }));
    this.modal = 'edit';
  },
  addEditSubtask() { this.editSubtasks.push({ id: uuid(), title: '', isFirstStep: this.editSubtasks.length === 0, completed: false, order: this.editSubtasks.length }); },
  removeEditSubtask(i) { this.editSubtasks.splice(i, 1); },
  async saveEdit() {
    if (!this.editTitle.trim()) return;
    const tags = this.editTags.split(',').map(s => s.trim()).filter(Boolean).map(t => t.startsWith('#') ? t : '#' + t);
    const subs = this.editSubtasks.map((s, i) => ({
      id: s.id || uuid(),
      title: (s.title || '').trim(),
      isFirstStep: i === 0,
      completed: !!s.completed,
      order: i
    })).filter(s => s.title);
    await updateTask(this.editTaskId, { title: this.editTitle.trim(), tags, targetDate: this.editTargetDate || null, subtasks: subs });
    await this.refreshTasks();
    this.modal = null;
  },

  startTwoMinutes(task) {
    const next = pickNextSubtask(task);
    this.activeTaskId = task.id;
    this.activeSubtaskId = next ? next.id : null;
    this.currentStep = next ? next.title : task.title;
    this.remaining = 120;
    this.timerMode = '2min';
    this.view = 'zen';
    this.timerWorker.postMessage({ type: 'start', seconds: 120 });
  },

  permissiveExit() {
    this.timerWorker.postMessage({ type: 'stop' });
    this.view = 'dashboard';
  },

  async stopNow() {
    this.timerWorker.postMessage({ type: 'stop' });
    if (this.activeTaskId) {
      await addSession(this.activeTaskId, {
        id: uuid(),
        startedAt: Date.now() - (120 - this.remaining) * 1000,
        durationSeconds: 120 - this.remaining,
        outcome: 'stopped_at_2min'
      });
      if (this.activeSubtaskId) await toggleSubtaskDb(this.activeTaskId, this.activeSubtaskId);
    }
    await this.refreshTasks();
    this.modal = null;
    this.view = 'dashboard';
  },

  async continueMomentum() {
    this.timerMode = 'momentum';
    this.remaining = 900;
    this.modal = null;
    this.view = 'zen';
    this.timerWorker.postMessage({ type: 'start', seconds: 900 });
    if (this.activeTaskId) {
      await addSession(this.activeTaskId, {
        id: uuid(),
        startedAt: Date.now(),
        durationSeconds: 900,
        outcome: 'extended_focus'
      });
      if (this.activeSubtaskId) await toggleSubtaskDb(this.activeTaskId, this.activeSubtaskId);
      await this.refreshTasks();
    }
  },

  async refreshTasks() {
    this.tasks = await loadTasks();
  },

  openSettings() {
    this.modal = 'settings';
  },
  saveSettings() {
    localStorage.setItem(STORAGE_ICAL, this.icalUrl);
    localStorage.setItem(STORAGE_PROXY, this.proxyUrl);
    this.modal = null;
  },

  async fetchCalendar() {
    if (!this.icalUrl) return;
    this.loading = true;
    try {
      const url = this.proxyUrl ? this.proxyUrl + encodeURIComponent(this.icalUrl) : this.icalUrl;
      const res = await fetch(url);
      if (!res.ok) throw new Error('fetch failed');
      const text = await res.text();
      const events = parseIcal(text);
      const today = new Date().toDateString();
      for (const ev of events) {
        if (new Date(ev.start).toDateString() !== today) continue;
        if (this.tasks.some(t => t.externalId === ev.uid)) continue;
        const t = await createTask(ev.summary || 'Event kalender', [], ev.start);
        await updateTask(t.id, { source: 'calendar', externalId: ev.uid, targetDate: ev.start });
        this.tasks.unshift({ ...t, source: 'calendar', externalId: ev.uid, targetDate: ev.start });
      }
      await this.refreshTasks();
    } catch (e) {
      console.warn(e);
      alert('Gagal mengambil kalender (mungkin CORS). Coba gunakan proxy URL di Settings.');
    } finally {
      this.loading = false;
    }
  },

  async installApp() {
    if (!this.deferredInstall) {
      this.installHint = 'Browser ini belum menawarkan instalasi otomatis. Di Chrome desktop, gunakan ikon instal di address bar atau menu ⋮ → "Install Mula". Pastikan dibuka via localhost atau HTTPS.';
      return;
    }
    this.deferredInstall.prompt();
    await this.deferredInstall.userChoice;
    this.deferredInstall = null;
  },

  requestNotif() {
    if ('Notification' in window) Notification.requestPermission();
  },

  async forceRefresh() {
    try {
      if ('serviceWorker' in navigator) {
        const regs = await navigator.serviceWorker.getRegistrations();
        await Promise.all(regs.map((r) => r.unregister()));
      }
      if (window.caches) {
        const keys = await caches.keys();
        await Promise.all(keys.map((k) => caches.delete(k)));
      }
    } catch (e) {
      console.warn('Gagal membersihkan cache:', e);
    } finally {
      window.location.reload();
    }
  }
}));

Alpine.start();