import Alpine from 'alpinejs';
import './style.css';
import {
  loadTasks, createTask, updateTask, deleteTask, replaceTasks,
  toggleSubtask as toggleSubtaskDb, addSession,
  loadProfile, saveProfile, creditGrowth, mergeProfile
} from './db.js';
import { playZenChime, primeZenAudio } from './audio.js';
import { pickNextSubtask, summarizeSteps } from './task-utils.js';
import { serializeBackup, parseBackup } from './backup.js';
import { getDueState, duePriority } from './due.js';
import { stageFor, stageProgress } from './growth.js';
import { progressOf } from './timer-core.js';
import { registerSW } from 'virtual:pwa-register';

window.Alpine = Alpine;

const STORAGE_THEME = 'mula-theme';
const STORAGE_FOCUS = 'mula-focus-minutes';
const STORAGE_MOMENTUM = 'mula-momentum-minutes';
const DEFAULT_FOCUS_MINUTES = 2;
const DEFAULT_MOMENTUM_MINUTES = 15;
const MAX_FOCUS_MINUTES = 60;
const MAX_MOMENTUM_MINUTES = 120;

const clampMinutes = (value, fallback, max) => {
  const n = Math.round(Number(value));
  if (!Number.isFinite(n) || n < 1) return fallback;
  return Math.min(n, max);
};
const readMinutes = (key, fallback, max) => {
  const stored = localStorage.getItem(key);
  return stored === null ? fallback : clampMinutes(stored, fallback, max);
};

const APP_VERSION = typeof __APP_VERSION__ !== 'undefined' ? __APP_VERSION__ : 'dev';
const BUILD_TIME = typeof __BUILD_TIME__ !== 'undefined' ? __BUILD_TIME__ : '';

function uuid() { return (crypto.randomUUID && crypto.randomUUID()) || Math.random().toString(36).slice(2); }

// Objek di state Alpine adalah Proxy; IndexedDB tidak bisa menyimpan Proxy.
const plain = (value) => JSON.parse(JSON.stringify(value));

const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

Alpine.data('appShell', () => ({
  view: 'dashboard',
  modal: null,
  theme: localStorage.getItem(STORAGE_THEME) === 'light' ? 'light' : 'dark',
  loaded: false,
  tasks: [],
  newTitle: '',
  newTags: '',
  newTargetDate: '',
  showOptional: false,
  justAdded: false,
  filterTag: '',
  expandedSteps: {},

  editTaskId: null,
  editTitle: '',
  editTags: '',
  editTargetDate: '',
  editSubtasks: [],

  focusMinutes: readMinutes(STORAGE_FOCUS, DEFAULT_FOCUS_MINUTES, MAX_FOCUS_MINUTES),
  momentumMinutes: readMinutes(STORAGE_MOMENTUM, DEFAULT_MOMENTUM_MINUTES, MAX_MOMENTUM_MINUTES),
  formFocusMinutes: DEFAULT_FOCUS_MINUTES,
  formMomentumMinutes: DEFAULT_MOMENTUM_MINUTES,
  notifHint: '',

  clockLabel: '',
  clockISO: '',
  dateLabel: '',
  clockTimer: null,
  nowMs: Date.now(),

  profile: { points: 0, name: '', updatedAt: 0 },
  formPetName: '',
  growthJustGrew: false,
  decisionGrew: false,
  decisionStageUp: false,
  decisionFromStage: null,

  pendingImport: null,
  pendingProfile: null,
  importMsg: '',
  importError: '',

  pendingDeleteId: null,
  lastDeleted: null,
  undoTimer: null,

  announcement: '',
  currentStep: '',
  remaining: DEFAULT_FOCUS_MINUTES * 60,
  activeTotalSeconds: DEFAULT_FOCUS_MINUTES * 60,
  timerMode: 'focus',
  activeTaskId: null,
  activeSubtaskId: null,
  timerWorker: null,
  zenReset: false,

  deferredInstall: null,
  installHint: '',
  appVersion: APP_VERSION,
  buildTime: BUILD_TIME,

  get filteredTasks() {
    const base = !this.filterTag
      ? this.tasks
      : this.tasks.filter(t => (t.tags || []).some(x => x.toLowerCase().includes(this.filterTag.toLowerCase())));
    // Pin tugas hari ini / lewat ke atas; sort stabil mempertahankan urutan createdAt.
    return [...base].sort((a, b) => this.dueRank(a) - this.dueRank(b));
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
  get nearestUrgentId() {
    const urgent = this.filteredTasks.find(t => {
      const { level } = getDueState(t.targetDate, this.nowMs);
      return level === 'today' || level === 'overdue';
    });
    return urgent ? urgent.id : null;
  },
  get firstNoStepId() {
    // Undangan memecah tugas hanya di satu kartu, dan tidak untuk tugas lewat waktu.
    const candidate = this.filteredTasks.find(t =>
      !(t.subtasks && t.subtasks.length) && this.dueFor(t).level !== 'overdue'
    );
    return candidate ? candidate.id : null;
  },
  get growth() {
    return stageFor(this.profile.points);
  },
  get zenProgress() {
    return progressOf(this.remaining, this.activeTotalSeconds);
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
  get decisionTitle() {
    if (this.timerMode === 'momentum') {
      const word = this.momentumMinutes === 15 ? 'Lima belas' : this.momentumMinutes;
      return `${word} menit fokus sudah kamu beri.`;
    }
    const word = this.focusMinutes === 2 ? 'Dua' : this.focusMinutes;
    return `${word} menit pertama berhasil kamu lewati.`;
  },
  get decisionBody() {
    return this.timerMode === 'momentum'
      ? 'Satu hal sudah mendapat ruang penuh. Pilih yang paling pas untukmu sekarang.'
      : 'Titik tersulit adalah memulai — dan kamu sudah melewatinya.';
  },
  get decisionPrimary() {
    return this.timerMode === 'momentum'
      ? `Tambah ${this.momentumMinutes} menit lagi`
      : 'Sedang semangat, lanjut!';
  },
  get decisionSecondary() {
    return this.timerMode === 'momentum' ? 'Cukup di sini' : 'Saya berhenti sekarang';
  },
  get growthMeta() {
    const g = this.growth;
    if (!g.nextAt) return `${g.name} · sudah mekar penuh`;
    return `${g.name} · ${g.remaining} titik lagi menuju ${g.nextName}`;
  },
  get growthProgress() {
    return stageProgress(this.profile.points);
  },
  get growthLine() {
    if (!this.decisionGrew) return '';
    if (this.decisionStageUp) {
      const who = this.profile.name || (this.decisionFromStage === 0 ? 'Benihmu' : 'Tunasmu');
      return `${who} naik ke tahap ${this.growth.name}.`;
    }
    const who = this.profile.name || (this.growth.stage === 0 ? 'Benihmu' : 'Tunasmu');
    return `${who} bertambah satu titik.`;
  },
  get tunasLabel() {
    return this.profile.name || 'Tunas Mula';
  },
  get isStandalone() {
    try {
      return window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true;
    } catch (_) {
      return false;
    }
  },
  get isIOS() {
    const ua = window.navigator.userAgent || '';
    return /iPad|iPhone|iPod/.test(ua)
      || (window.navigator.platform === 'MacIntel' && window.navigator.maxTouchPoints > 1);
  },
  get isIOSSafari() {
    if (!this.isIOS) return false;
    const ua = window.navigator.userAgent || '';
    return /Safari\//.test(ua) && !/(CriOS|FxiOS|EdgiOS|OPiOS)\//.test(ua);
  },

  dueFor(task) {
    return getDueState(task.targetDate, this.nowMs);
  },
  dueRank(task) {
    return duePriority(task.targetDate, this.nowMs);
  },

  async init() {
    this.applyTheme();
    this.updateClock();
    this.clockTimer = setInterval(() => this.updateClock(), 15000);
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden) this.updateClock();
    });

    const [tasks, profile] = await Promise.all([loadTasks(), loadProfile()]);
    this.tasks = tasks;
    this.profile = profile;
    this.loaded = true;

    this.timerWorker = new Worker(new URL('./timer-worker.js', import.meta.url), { type: 'module' });
    this.timerWorker.onmessage = (e) => {
      if (e.data.type === 'tick') this.remaining = e.data.remaining;
      if (e.data.type === 'done') {
        this.remaining = 0;
        // Dialog harus tampil lebih dulu; audio/notifikasi bersifat opsional.
        this.modal = 'decision';
        this.decisionGrew = false;
        this.decisionStageUp = false;
        this.decisionFromStage = null;
        this.announce('Waktu fokus selesai. Pilih lanjut atau berhenti.');
        playZenChime();
        // Safari iOS (tab biasa) tidak menyediakan Notification API.
        if (typeof Notification !== 'undefined' && Notification.permission === 'granted') {
          try { new Notification('Mula', { body: 'Waktu fokus selesai. Pilih lanjut atau berhenti.' }); } catch (_) {}
        }
        // Satu sesi yang benar-benar selesai selalu berarti satu titik,
        // diberikan sebelum pengguna memilih agar pertumbuhannya terlihat.
        this.awardGrowth(1, { session: true });
      }
    };

    this.$watch('modal', (value) => this.handleModalChange(value));
    this._onKeydown = (e) => this.handleKeydown(e);
    document.addEventListener('keydown', this._onKeydown);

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

  announce(message) {
    this.announcement = '';
    this.$nextTick(() => { this.announcement = message; });
  },

  updateClock() {
    const now = new Date();
    const pad = (n) => String(n).padStart(2, '0');
    this.nowMs = now.getTime();
    this.clockLabel = now.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
    this.dateLabel = now.toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'short' });
    this.clockISO = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}T${pad(now.getHours())}:${pad(now.getMinutes())}`;
  },

  handleModalChange(value) {
    const open = !!value;
    document.body.classList.toggle('mula-modal-open', open);
    document.querySelectorAll('[data-screen]').forEach((el) => { el.inert = open; });

    if (!open) {
      if (this._lastFocus && document.contains(this._lastFocus)) this._lastFocus.focus();
      this._lastFocus = null;
      return;
    }

    this._lastFocus = document.activeElement;
    this.$nextTick(() => {
      const root = document.querySelector(`[data-modal="${value}"] .mula-modal`);
      if (root) root.focus();
    });
  },

  handleKeydown(e) {
    if (!this.modal) return;
    if (e.key === 'Escape') {
      // Decision loop harus dipilih secara sadar; modal lain boleh ditutup.
      if (this.modal !== 'decision') {
        e.preventDefault();
        this.closeModal();
      }
      return;
    }
    if (e.key !== 'Tab') return;

    const root = document.querySelector(`[data-modal="${this.modal}"] .mula-modal`);
    if (!root) return;
    const items = [...root.querySelectorAll(FOCUSABLE)].filter((el) => el.offsetParent !== null);
    if (!items.length) return;
    const first = items[0];
    const last = items[items.length - 1];

    if (e.shiftKey && (document.activeElement === first || document.activeElement === root)) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  },

  closeModal() {
    this.modal = null;
    this.decisionGrew = false;
    this.decisionStageUp = false;
    this.decisionFromStage = null;
  },

  applyTheme() {
    const dark = this.theme === 'dark';
    document.documentElement.classList.toggle('dark', dark);
    document.documentElement.style.colorScheme = dark ? 'dark' : 'light';
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', dark ? '#0F172A' : '#3B7A57');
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
    // Umpan balik visual singkat di bar bawah: tugas baru tidak selalu terlihat di layar.
    this.justAdded = true;
    clearTimeout(this._addedTimer);
    this._addedTimer = setTimeout(() => { this.justAdded = false; }, 1200);
    this.announce('Tugas ditambahkan.');
  },

  async toggleSubtask(taskId, subtaskId) {
    await this.completeSubtask(taskId, subtaskId);
    await this.refreshTasks();
  },

  async completeSubtask(taskId, subtaskId) {
    const result = await toggleSubtaskDb(taskId, subtaskId);
    if (result && result.completed) await this.awardGrowth(1);
    return result;
  },

  stepsOf(task) {
    return summarizeSteps(task);
  },
  isStepsExpanded(taskId) {
    return !!this.expandedSteps[taskId];
  },
  toggleSteps(taskId) {
    this.expandedSteps[taskId] = !this.expandedSteps[taskId];
  },
  openBreakdown(task) {
    this.openEdit(task);
    if (!this.editSubtasks.length) this.addEditSubtask();
    // Fokus setelah modal selesai memindahkan fokus ke root-nya.
    setTimeout(() => {
      const input = document.getElementById('edit-step-0');
      if (input) input.focus();
    }, 80);
  },

  async awardGrowth(delta = 1, { session = false } = {}) {
    const before = this.growth.stage;
    this.profile = await creditGrowth(delta);
    const after = this.growth.stage;
    if (session) {
      this.decisionFromStage = before;
      this.decisionStageUp = after > before;
      this.decisionGrew = true;
    }
    if (after > before) {
      this.growthJustGrew = true;
      clearTimeout(this._growthTimer);
      this._growthTimer = setTimeout(() => { this.growthJustGrew = false; }, 1400);
      // Saat decision modal terbuka, baris pertumbuhan di dalam dialog sudah
      // menjadi pengumuman; hindari pengumuman ganda.
      if (this.modal !== 'decision') this.announce(`${this.tunasLabel} tumbuh: ${this.growth.name}.`);
    }
  },

  askDelete(id) {
    this.pendingDeleteId = id;
  },
  cancelDelete() {
    this.pendingDeleteId = null;
  },
  async confirmDelete(task) {
    // Simpan salinan polos (bukan Proxy Alpine) agar bisa dipulihkan ke IndexedDB.
    const snapshot = plain(task);
    await deleteTask(task.id);
    this.tasks = this.tasks.filter(t => t.id !== task.id);
    this.pendingDeleteId = null;
    this.lastDeleted = snapshot;
    clearTimeout(this.undoTimer);
    this.undoTimer = setTimeout(() => { this.lastDeleted = null; }, 6000);
    this.announce('Tugas dihapus. Kamu bisa mengurungkannya.');
  },
  async undoDelete() {
    if (!this.lastDeleted) return;
    await replaceTasks([plain(this.lastDeleted)]);
    clearTimeout(this.undoTimer);
    this.lastDeleted = null;
    await this.refreshTasks();
    this.announce('Tugas dipulihkan.');
  },

  openEdit(task) {
    this.editTaskId = task.id;
    this.editTitle = task.title;
    this.editTags = (task.tags || []).join(', ');
    this.editTargetDate = task.targetDate ? task.targetDate.slice(0, 16) : '';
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
    this.closeModal();
    this.announce('Perubahan tugas disimpan.');
  },

  startFocus(task) {
    const next = pickNextSubtask(task);
    const seconds = this.focusMinutes * 60;
    this.activeTaskId = task.id;
    this.activeSubtaskId = next ? next.id : null;
    this.currentStep = next ? next.title : task.title;
    this.remaining = seconds;
    this.activeTotalSeconds = seconds;
    this.timerMode = 'focus';
    this.view = 'zen';
    this.resetZenArc();
    primeZenAudio();
    this.timerWorker.postMessage({ type: 'start', seconds });
  },

  resetZenArc() {
    // Matikan transisi satu frame agar busur tidak "terisi mundur" saat timer direset.
    this.zenReset = true;
    this.$nextTick(() => {
      setTimeout(() => { this.zenReset = false; }, 80);
    });
  },

  permissiveExit() {
    this.timerWorker.postMessage({ type: 'stop' });
    this.view = 'dashboard';
  },

  async recordSession(outcome) {
    if (!this.activeTaskId) return;
    const total = this.activeTotalSeconds;
    await addSession(this.activeTaskId, {
      id: uuid(),
      startedAt: Date.now() - Math.max(0, total - this.remaining) * 1000,
      durationSeconds: Math.max(0, total - this.remaining),
      outcome
    });
  },

  async stopNow() {
    this.timerWorker.postMessage({ type: 'stop' });
    const outcome = this.timerMode === 'momentum' ? 'extended_focus' : 'stopped_at_2min';
    await this.recordSession(outcome);
    // Titik sesi sudah diberikan saat timer selesai (sebelum memilih).
    if (this.activeSubtaskId) {
      await this.completeSubtask(this.activeTaskId, this.activeSubtaskId);
    }
    await this.refreshTasks();
    this.closeModal();
    this.view = 'dashboard';
    this.announce('Sesi disimpan. Tidak ada yang terlewat.');
  },

  async continueMomentum() {
    if (this.activeTaskId && this.activeSubtaskId) {
      await this.completeSubtask(this.activeTaskId, this.activeSubtaskId);
    }
    // Langkah sudah selesai; lepaskan penanda agar tidak ter-toggle dua kali saat sesi berakhir.
    this.activeSubtaskId = null;
    const seconds = this.momentumMinutes * 60;
    this.timerMode = 'momentum';
    this.remaining = seconds;
    this.activeTotalSeconds = seconds;
    this.resetZenArc();
    this.closeModal();
    this.view = 'zen';
    primeZenAudio();
    this.timerWorker.postMessage({ type: 'start', seconds });
    await this.refreshTasks();
    this.announce(`${this.momentumMinutes} menit momentum dimulai.`);
  },

  async refreshTasks() {
    this.tasks = await loadTasks();
  },

  openSettings() {
    this.formFocusMinutes = this.focusMinutes;
    this.formMomentumMinutes = this.momentumMinutes;
    this.formPetName = this.profile.name;
    this.notifHint = '';
    this.pendingImport = null;
    this.pendingProfile = null;
    this.importMsg = '';
    this.importError = '';
    this.modal = 'settings';
  },
  async saveSettings() {
    const focus = clampMinutes(this.formFocusMinutes, DEFAULT_FOCUS_MINUTES, MAX_FOCUS_MINUTES);
    const momentum = clampMinutes(this.formMomentumMinutes, DEFAULT_MOMENTUM_MINUTES, MAX_MOMENTUM_MINUTES);
    this.focusMinutes = focus;
    this.momentumMinutes = momentum;
    this.profile = await saveProfile({ name: this.formPetName });
    localStorage.setItem(STORAGE_FOCUS, String(focus));
    localStorage.setItem(STORAGE_MOMENTUM, String(momentum));
    this.closeModal();
    this.announce(`Durasi disimpan: ${focus} menit dan ${momentum} menit.`);
  },

  async requestNotif() {
    if (typeof Notification === 'undefined' || typeof Notification.requestPermission !== 'function') {
      this.notifHint = 'Browser ini tidak mendukung notifikasi. Timer tetap berbunyi.';
      return;
    }
    const permission = await Notification.requestPermission();
    this.notifHint = permission === 'granted'
      ? 'Notifikasi aktif saat timer selesai.'
      : 'Izin notifikasi belum diberikan. Timer tetap berbunyi saat selesai.';
    this.announce(this.notifHint);
  },

  exportData() {
    const payload = serializeBackup(this.tasks, this.profile);
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `mula-backup-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    this.announce('Cadangan data diunduh.');
  },

  async importData(event) {
    const file = event.target.files && event.target.files[0];
    event.target.value = '';
    if (!file) return;
    this.importError = '';
    this.pendingImport = null;
    this.pendingProfile = null;
    try {
      const parsed = parseBackup(await file.text());
      this.pendingImport = parsed.tasks;
      this.pendingProfile = parsed.profile;
      this.importMsg = `${parsed.tasks.length} tugas siap diimpor. Tugas dengan ID sama akan ditimpa.`;
      this.announce(this.importMsg);
    } catch (e) {
      this.importError = e.message || 'Berkas tidak bisa dibaca.';
    }
  },
  cancelImport() {
    this.pendingImport = null;
    this.pendingProfile = null;
    this.importMsg = '';
  },
  async confirmImport() {
    if (!this.pendingImport) return;
    await replaceTasks(plain(this.pendingImport));
    if (this.pendingProfile) {
      this.profile = await mergeProfile(this.pendingProfile);
    }
    const count = this.pendingImport.length;
    this.pendingImport = null;
    this.pendingProfile = null;
    this.importMsg = '';
    await this.refreshTasks();
    this.announce(`${count} tugas diimpor.`);
  },

  async installApp() {
    if (this.isStandalone) {
      this.installHint = 'Mula sudah terpasang dan sedang dibuka dari layar utama.';
      return;
    }
    if (this.isIOS) {
      this.installHint = this.isIOSSafari
        ? 'Di iPhone/iPad: ketuk ikon Bagikan (kotak dengan panah ke atas), lalu pilih "Tambah ke Layar Utama".'
        : 'Instalasi di iPhone/iPad hanya tersedia lewat Safari. Buka halaman ini di Safari, lalu ketuk Bagikan → "Tambah ke Layar Utama".';
      return;
    }
    if (!this.deferredInstall) {
      this.installHint = 'Browser ini belum menawarkan instalasi otomatis. Gunakan ikon instal di address bar atau menu browser → "Install Mula" / "Tambahkan ke layar utama".';
      return;
    }
    this.deferredInstall.prompt();
    const choice = await this.deferredInstall.userChoice;
    this.deferredInstall = null;
    if (choice && choice.outcome === 'dismissed') {
      this.installHint = 'Instalasi dibatalkan. Kamu bisa mencoba lagi kapan saja.';
    }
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
