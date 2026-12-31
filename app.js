/**
 * ------------------------------------------------------------
 * Loqme (Habit Tracker) - app.js
 * Version: 0.1.0
 * Created: 2026-11-27
 * ------------------------------------------------------------
 * مسئولیت:
 * رابط کاربری و ذخیره‌سازی محلی. تمام قوانین کسب‌وکار در core.js است
 * و این فایل فقط آن‌ها را صدا می‌زند و نمایش می‌دهد.
 * ------------------------------------------------------------
 */
(async function () {
  'use strict';
  const C = window.Core;
  const CFG = C.CONFIG;
  // انتقال یک‌باره‌ی کلیدهای نام قدیمی؛ اگر نوشتن ناموفق شد، کلید قدیمی برمی‌گردد
  const OLD = 'lugh' + 'meh';
  let wiping = false;
  try {
    Object.keys(localStorage).filter((k) => k.indexOf(OLD + ':') === 0).forEach((k) => {
      const nk = 'loqme' + k.slice(OLD.length); const v = localStorage.getItem(k);
      if (localStorage.getItem(nk) !== null) return;
      localStorage.removeItem(k);
      try { localStorage.setItem(nk, v); } catch (e) { localStorage.setItem(k, v); }
    });
  } catch (e) { /* private mode */ }
  const fa = C.fa;
  const $ = (sel, el) => (el || document).querySelector(sel);

  /* ------------------------- DOM helpers ------------------------- */
  function add(el, c) {
    if (c === null || c === undefined || c === false) return;
    if (Array.isArray(c)) c.forEach((x) => add(el, x));
    else if (c instanceof Node) el.appendChild(c);
    else el.appendChild(document.createTextNode(String(c)));
  }
  function h(tag, props) {
    const el = document.createElement(tag);
    if (props) {
      for (const k in props) {
        const v = props[k];
        if (v === null || v === undefined || v === false) continue;
        if (k === 'class') el.className = v;
        else if (k.slice(0, 2) === 'on') el.addEventListener(k.slice(2).toLowerCase(), v);
        else if (k === 'value' || k === 'checked' || k === 'disabled' || k === 'selected' || k === 'readOnly') el[k] = v;
        else el.setAttribute(k, v === true ? '' : v);
      }
    }
    for (let i = 2; i < arguments.length; i++) add(el, arguments[i]);
    return el;
  }
  const ICONS = {
    today: '<path d="M8 2v4"/><path d="M16 2v4"/><rect width="18" height="18" x="3" y="4" rx="2"/><path d="M3 10h18"/><path d="m9 16 2 2 4-4"/>',
    dashboard: '<path d="M12 16v5"/><path d="M16 14v7"/><path d="M20 10v11"/><path d="m22 3-8.646 8.646a.5.5 0 0 1-.708 0L9.354 8.354a.5.5 0 0 0-.707 0L2 15"/><path d="M4 18v3"/><path d="M8 14v7"/>',
    habits: '<path d="m3 17 2 2 4-4"/><path d="m3 7 2 2 4-4"/><path d="M13 6h8"/><path d="M13 12h8"/><path d="M13 18h8"/>',
    cycles: '<rect width="18" height="18" x="3" y="4" rx="2"/><path d="M16 2v4"/><path d="M3 10h18"/><path d="M8 2v4"/><path d="M17 14h-6"/><path d="M13 18H7"/><path d="M7 14h.01"/><path d="M17 18h.01"/>',
    palette: '<path d="M12 3a9 9 0 1 0 0 18c1.4 0 2-1 2-2 0-1.5-1.2-1.6-1.2-3 0-1 .8-1.8 1.8-1.8H17a4 4 0 0 0 4-4C21 6.5 17 3 12 3z"/><circle cx="7.5" cy="11" r="1"/><circle cx="10" cy="7" r="1"/><circle cx="15" cy="7" r="1"/>',
    sliders: '<path d="M4 7h10M18 7h2M4 17h2M10 17h10"/><circle cx="16" cy="7" r="2"/><circle cx="8" cy="17" r="2"/>',
    lock: '<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
    data: '<ellipse cx="12" cy="6" rx="7" ry="3"/><path d="M5 6v6c0 1.7 3.1 3 7 3s7-1.3 7-3V6M5 12v6c0 1.7 3.1 3 7 3s7-1.3 7-3v-6"/>',
    chat: '<path d="M5 5h14a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-8l-5 4v-4H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2z"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.5"/>',
    analysis: '<path d="M21 12c.552 0 1.005-.449.95-.998a10 10 0 0 0-8.953-8.951c-.55-.055-.998.398-.998.95v8a1 1 0 0 0 1 1z"/><path d="M21.21 15.89A10 10 0 1 1 8 2.83"/>',
    chains: '<path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/>',
    prefs: '<path d="M20 7h-9"/><path d="M14 17H5"/><circle cx="17" cy="17" r="3"/><circle cx="7" cy="7" r="3"/>',
    chevR: '<path d="M9 6l6 6-6 6"/>',
    chevL: '<path d="M15 6l-6 6 6 6"/>',
    chevD: '<path d="M6 9l6 6 6-6"/>',
    image: '<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="1.6"/><path d="M21 16l-5-5-8 8"/>',
    share: '<path d="M12 15V4M8 8l4-4 4 4M5 13v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6"/>',
    extend: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4M12 13v5M9.5 15.5h5"/>',
    flag: '<path d="M6 21V4M6 5h11l-2 4 2 4H6"/>',
    pause: '<path d="M8 5v14M16 5v14"/>',
    play: '<path d="M8 5l11 7-11 7z"/>',
    grid: '<rect x="4" y="4" width="16" height="16" rx="2"/><path d="M4 10h16M4 15h16M10 4v16M15 4v16"/>',
    close: '<path d="M6 6l12 12M18 6L6 18"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    pencil: '<path d="M4 20l1-4L16.5 4.5a2 2 0 0 1 3 3L8 19l-4 1z"/><path d="M14.5 6.5l3 3"/>',
    trash: '<path d="M4 7h16M10 11v6M14 11v6M6 7l1 12a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-12M9 7V4h6v3"/>',
  };
  function icon(name, size) {
    const s = h('span', { 'aria-hidden': 'true', style: 'display:inline-flex' });
    s.innerHTML = '<svg viewBox="0 0 24 24" width="' + (size || 24) + '" height="' + (size || 24) + '" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">' + ICONS[name] + '</svg>';
    return s;
  }

  /* ------------------------- Storage ----------------------------- */
  // داده‌ی اصلی در IndexedDB نگهداری می‌شود؛ localStorage تا پایان دوره‌ی گذار
  // به‌عنوان نسخه‌ی سازگار/پشتیبان باقی می‌ماند تا نسخه‌های قدیمی‌تر نیز داده را ببینند.
  const Store = {
    ok: true, failed: false, idbFailed: false, corrupt: false, db: null, writeQueue: Promise.resolve(),
    base: null, rev: 0, frozen: false, saveFailed: false, needsSlim: null, onStale: null, onStatus: null,
    REV_KEY: 'loqme:rev', SAVED_KEY: 'loqme:saved',
    DB: 'loqme-main', DB_VERSION: 1, STORE: 'records', STATE_KEY: 'main-state', MIGRATION_KEY: 'migration-v1',
    open() {
      if (this.db) return Promise.resolve(this.db);
      return new Promise((resolve, reject) => {
        if (!('indexedDB' in window)) { reject(new Error('IndexedDB در این مرورگر در دسترس نیست.')); return; }
        let req;
        try { req = indexedDB.open(this.DB, this.DB_VERSION); } catch (e) { reject(e); return; }
        req.onupgradeneeded = () => {
          const db = req.result;
          if (!db.objectStoreNames.contains(this.STORE)) db.createObjectStore(this.STORE, { keyPath: 'key' });
        };
        req.onsuccess = () => { const dbh = req.result; this.db = dbh; dbh.onversionchange = () => { try { dbh.close(); } catch (e) { /* already closed */ } if (this.db === dbh) this.db = null; }; resolve(dbh); };
        req.onerror = () => reject(req.error || new Error('باز کردن پایگاه داده ناموفق بود.'));
        req.onblocked = () => reject(new Error('پایگاه داده توسط پنجره‌ی دیگری قفل شده است.'));
      });
    },
    request(mode, action) {
      return this.open().then((db) => new Promise((resolve, reject) => {
        let tx;
        try { tx = db.transaction(this.STORE, mode); action(tx.objectStore(this.STORE), tx); }
        catch (e) { if (e && e.name === 'InvalidStateError') this.db = null; reject(e); return; }
        tx.oncomplete = () => resolve(); tx.onerror = () => reject(tx.error || new Error('خطای پایگاه داده.'));
        tx.onabort = () => reject(tx.error || new Error('تراکنش پایگاه داده لغو شد.'));
      }));
    },
    async get(key) {
      const db = await this.open();
      return new Promise((resolve, reject) => {
        const tx = db.transaction(this.STORE, 'readonly'); const req = tx.objectStore(this.STORE).get(key);
        req.onsuccess = () => resolve(req.result ? req.result.value : null);
        req.onerror = () => reject(req.error || new Error('خواندن داده ناموفق بود.'));
      });
    },
    async init() {
      try { localStorage.setItem('__lq', '1'); localStorage.removeItem('__lq'); }
      catch (e) { this.ok = false; this.failed = true; }
      try {
        await this.open();
        const marker = await this.get(this.MIGRATION_KEY);
        if (marker && marker.version === 1 && marker.complete === true) return;
        // مهاجرت فقط یک‌بار: خواندن، نرمال‌سازی و نوشتن اتمیکِ داده‌ی فعلی.
        let legacy = null; const raw = localStorage.getItem(CFG.STORAGE_KEY);
        if (raw) {
          try { legacy = C.normalizeState(JSON.parse(raw)); }
          catch (e) {
            this.corrupt = true;
            try { localStorage.setItem(CFG.STORAGE_KEY + ':corrupt', raw); } catch (_) { /* ignore */ }
            throw new Error('داده‌ی قدیمی قابل اعتبارسنجی نیست؛ نسخه‌ی خام آن حفظ شد.');
          }
        }
        await this.request('readwrite', (store) => {
          if (legacy) store.put({ key: this.STATE_KEY, value: legacy });
          store.put({ key: this.MIGRATION_KEY, value: { version: 1, complete: true, at: new Date().toISOString() } });
        });
        this.idbFailed = false;
      } catch (e) {
        // در صورت نبود IndexedDB/خطای مهاجرت، اجرای برنامه از نسخه‌ی محلی ادامه می‌یابد.
        this.idbFailed = true; this.failed = true;
      }
    },
    // هر دو محل خوانده می‌شوند و تازه‌ترین نسخه (شماره‌ی بازنگری بزرگ‌تر) برمی‌گردد
    async load() {
      const found = [];
      try {
        if (!this.idbFailed) {
          const marker = await this.get(this.MIGRATION_KEY);
          if (marker && marker.complete) {
            const value = await this.get(this.STATE_KEY);
            if (value) {
              try { found.push({ s: C.normalizeState(value), raw: value }); }
              catch (e) {
                this.corrupt = true;
                await this.request('readwrite', (st) => { st.put({ key: 'corrupt-state', value: value }); });
              }
            }
          }
        }
      } catch (e) { this.idbFailed = true; this.failed = true; }
      let text = null;
      try {
        text = localStorage.getItem(CFG.STORAGE_KEY);
        if (text) { const value = JSON.parse(text); found.push({ s: C.normalizeState(value), raw: value }); }
      } catch (e) {
        this.corrupt = true;
        try { if (text) localStorage.setItem(CFG.STORAGE_KEY + ':corrupt', text); } catch (_) { /* ignore */ }
      }
      if (!found.length) return null;
      const rank = (x) => [x.s.meta.rev, x.s.meta.sync.changeSeq];
      found.sort((a, b) => rank(b)[0] - rank(a)[0] || rank(b)[1] - rank(a)[1]); // در تساوی IndexedDB اول می‌ماند
      const best = found[0];
      this.loadedRaw = best.raw;
      const sy = best.raw.meta && best.raw.meta.sync;
      this.needsSlim = !(best.raw.meta && best.raw.meta.rev) || (sy && sy.changes && sy.changes.length) ? best.raw : null;
      return best.s;
    },
    // نسخه‌ی ایمنی «قبل از ۳٫۴» که ۳٫۴٫۰ می‌ساخت دیگر لازم نیست و اگر مانده باشد پاک می‌شود
    async dropPre() {
      if (this.idbFailed) return;
      try { await this.request('readwrite', (st) => { st.delete('pre-3.4'); }); } catch (e) { /* ignore */ }
    },

    // امضای هر رکورد (بدون برچسب همگام‌سازی) برای تشخیص تغییر در ذخیره‌ی بعد
    sigs(s) {
      const map = (list, id) => new Map((list || []).map((x) => { const { _sync, ...rest } = x; return [String(id(x)), JSON.stringify(rest)]; }));
      const byId = (x) => x.id;
      return {
        habits: map(s.habits, byId), cycles: map(s.cycles, byId), logs: map(s.logs, byId), chains: map(s.chains, byId),
        chainDone: map(s.chainDone, (x) => x.date + '|' + x.stepId), microDone: map(s.microDone, (x) => x.date + '|' + x.microId),
      };
    },
    baseline(s) { this.base = this.sigs(s); this.rev = Math.max(this.rev, (s.meta && s.meta.rev) || 0); },
    // فقط برچسب هر رکوردِ تغییرکرده و نشان حذف‌شده‌ها نگه داشته می‌شود؛ صف تغییرات انباشته نمی‌شود
    prepareSync(s) {
      const meta = s.meta || (s.meta = {});
      const sync = meta.sync || (meta.sync = { deviceId: null, changeSeq: 0, tombstones: [], lastSyncAt: null, ackSeq: 0 });
      let device = null;
      try { device = localStorage.getItem('loqme:device-id'); } catch (_) { /* private mode */ }
      if (!device) device = sync.deviceId || C.uuid();
      sync.deviceId = device;
      try { localStorage.setItem('loqme:device-id', device); } catch (_) { /* keep in IndexedDB */ }
      if (!Array.isArray(sync.tombstones)) sync.tombstones = [];
      if (!Number.isInteger(sync.changeSeq) || sync.changeSeq < 0) sync.changeSeq = 0;
      sync.changes = []; sync.stamps = {}; sync.bootstrapDone = true;
      const now = new Date().toISOString();
      const cur = this.sigs(s); const before = this.base;
      if (before) {
        Object.keys(cur).forEach((entity) => {
          const old = before[entity] || new Map();
          const tagged = ['habits', 'cycles', 'logs', 'chains'].indexOf(entity) >= 0;
          const byId = tagged ? new Map(s[entity].map((x) => [String(x.id), x])) : null;
          cur[entity].forEach((sig, id) => {
            if (old.get(id) === sig) return;
            sync.changeSeq += 1;
            if (!tagged) return;
            const r = byId.get(id); const prev = r._sync || {};
            r._sync = { createdAt: prev.createdAt || r.createdAt || now, updatedAt: now, revision: (prev.revision || 0) + 1, deviceId: device, deletedAt: null };
          });
          old.forEach((sig, id) => {
            if (cur[entity].has(id)) return;
            sync.changeSeq += 1;
            sync.tombstones.push({ id: id, entity: entity, deletedAt: now, deviceId: device });
          });
        });
        sync.tombstones = sync.tombstones.slice(-500);
      }
      this.base = cur;
    },
    marker() { try { return Number(localStorage.getItem(this.REV_KEY)) || 0; } catch (e) { return 0; } },
    stale() { return this.marker() > this.rev; }, // پنجره‌ی دیگری بعد از ما ذخیره کرده است
    report(ok) { if (this.saveFailed === ok) { this.saveFailed = !ok; if (this.onStatus) this.onStatus(); } },
    writeLocal(json) {
      for (;;) {
        try { localStorage.setItem(CFG.STORAGE_KEY, json); return true; }
        catch (e) {
          // فضا کم است: داده‌ی اصلی از قدیمی‌ترین نسخه‌ی خودکار مهم‌تر است
          try {
            const a = JSON.parse(localStorage.getItem('loqme:autobackups') || '[]');
            if (a.length <= 1) return false;
            a.shift(); localStorage.setItem('loqme:autobackups', JSON.stringify(a));
          } catch (_) { return false; }
        }
      }
    },
    save(s) {
      if (this.frozen) return Promise.resolve(false);
      if (this.stale()) { this.frozen = true; if (this.onStale) setTimeout(() => this.onStale(true), 0); return Promise.resolve(false); }
      this.prepareSync(s);
      this.rev += 1; s.meta.rev = this.rev;
      const rev = this.rev;
      const json = JSON.stringify(s);
      const local = this.writeLocal(json);
      if (!local) this.failed = true;
      try { localStorage.setItem(this.REV_KEY, String(rev)); } catch (e) { /* ignore */ }
      const tell = () => { try { localStorage.setItem(this.SAVED_KEY, String(rev)); } catch (e) { /* ignore */ } };
      if (this.idbFailed) { this.report(local); tell(); return Promise.resolve(local); }
      this.writeQueue = this.writeQueue.then(() => this.request('readwrite', (store) => {
        store.put({ key: this.STATE_KEY, value: JSON.parse(json) });
      })).then(() => { this.report(true); tell(); return true; })
        .catch(() => { this.db = null; this.failed = true; this.report(local); tell(); return false; }); // دفعه‌ی بعد دوباره تلاش می‌شود
      return this.writeQueue;
    },
    wipe() {
      try { localStorage.removeItem(CFG.STORAGE_KEY); } catch (e) { /* ignore */ }
      this.base = null;
      this.writeQueue = this.writeQueue.then(() => this.request('readwrite', (store) => { store.delete(this.STATE_KEY); }))
        .catch(() => { this.db = null; this.failed = true; });
      return this.writeQueue;
    },
  };

  /* ------------------------- App state --------------------------- */
  await Store.init();
  let S = await Store.load() || C.newState();
  const STARTUP_RAW = Store.loadedRaw || null;
  Store.baseline(S);
  Store.rev = Math.max(Store.rev, Store.marker());
  let microFixed = false;
  // انتقال یک‌باره: اهداف دوره‌ی فعالِ ساخته‌شده پیش از ذخیره‌ی ریزلقمه‌ها، ریزلقمه‌های فعلی عادت را می‌گیرد
  (function () {
    const cy = C.activeCycle(S); if (!cy) return; let ch = false;
    cy.goals.forEach((g) => { const hb = C.habitById(S, g.habitId); if (hb && hb.micros && hb.micros.length && !(g.micros && g.micros.length)) { g.micros = hb.micros.map((m) => ({ id: m.id, name: m.name, amount: m.amount })); ch = true; } });
    if (ch) microFixed = true;
  })();
  const pad2 = (n) => (n < 10 ? '0' + n : '' + n);
  /* اهداف سه‌ماهه (goals.html): کلید جدا؛ ساختار داخلش دست نمی‌خورد */
  const GOALS_KEY = 'loqme:goals';
  const isGoals = (g) => !!g && typeof g === 'object' && !Array.isArray(g);
  function goalsGet() { try { const g = JSON.parse(localStorage.getItem(GOALS_KEY) || 'null'); return isGoals(g) ? g : null; } catch (e) { return null; } }
  // پشتیبانِ بدون اهداف، اهداف فعلی را دست نمی‌زند؛ false یعنی نوشتن ناموفق بود
  function goalsRestore(g) {
    if (!isGoals(g)) return true;
    const t = JSON.stringify(g);
    for (;;) {
      try { localStorage.setItem(GOALS_KEY, t); return true; }
      catch (e) {
        const a = AB.list(); if (a.length <= 1) return false;
        a.shift(); if (!AB.write(a)) return false;
      }
    }
  }
  // پشتیبان خودکار داخل برنامه: آخرین MAX نسخه، هنگام خروج و قبل از حذف/بازیابی
  const AB = {
    KEY: 'loqme:autobackups', MAX: 8,
    list() {
      try { const a = JSON.parse(localStorage.getItem(this.KEY) || '[]'); return Array.isArray(a) ? a : []; } catch (e) { return []; }
    },
    write(arr) {
      while (arr.length) {
        try { localStorage.setItem(this.KEY, JSON.stringify(arr)); return true; } catch (e) { arr.shift(); }
      }
      try { localStorage.removeItem(this.KEY); } catch (e) { /* ignore */ }
      return false;
    },
    // صف تغییرات انباشته را از نسخه‌های خودکار قبلی برمی‌دارد (داده‌ی عادت‌ها دست نمی‌خورد)
    compact() {
      const a = this.list(); let changed = false;
      a.forEach((x) => {
        try {
          const o = JSON.parse(x.json); const sy = o.meta && o.meta.sync;
          if (!sy || !(sy.changes && sy.changes.length)) return;
          sy.changes = []; sy.stamps = {}; x.json = JSON.stringify(o); changed = true;
        } catch (e) { /* نسخه همان‌طور می‌ماند */ }
      });
      if (changed) this.write(a);
    },
    take(reason) {
      if (!Store.ok || wiping || Store.stale()) return;
      const goals = goalsGet();
      // داده‌ی خالی فقط وقتی اهداف هست و پیش از حذف یا بازیابی نگه داشته می‌شود
      if (!S.habits.length && !S.cycles.length && !S.logs.length && (!goals || reason === 'exit')) return;
      const json = JSON.stringify(S);
      const arr = this.list();
      const last = arr[arr.length - 1];
      if (last && last.json === json && JSON.stringify(last.goals || null) === JSON.stringify(goals)) return;
      arr.push({ at: new Date().toISOString(), reason: reason, summary: C.summarize(S), json: json, lib: userLib || null, goals: goals });
      while (arr.length > this.MAX) arr.shift();
      this.write(arr);
    },
  };
  // نسخه‌ی روزانه: روزی یک نسخه (به وقت تهران) در IndexedDB، ۱۴ روز آخر. نسخه‌ی امروز هنگام خروج به‌روز می‌شود.
  const DAILY = {
    DB: 'loqme-daily', ST: 'snaps', MAX: 14, items: [], ready: false, busy: false, failed: false,
    open() {
      return new Promise((res, rej) => {
        try { const q = indexedDB.open(this.DB, 1); q.onupgradeneeded = () => { q.result.createObjectStore(this.ST, { keyPath: 'day' }); }; q.onsuccess = () => res(q.result); q.onerror = () => rej(q.error); } catch (e) { rej(e); }
      });
    },
    // نسخه‌های روزانه‌ی پایگاه قدیمی را منتقل می‌کند و بعد آن را پاک می‌کند
    async moveOld(db) {
      const name = OLD + '-daily';
      const old = await new Promise((res) => {
        const q = indexedDB.open(name);
        q.onupgradeneeded = () => q.transaction.abort(); // وجود نداشته
        q.onsuccess = () => res(q.result); q.onerror = (e) => { e.preventDefault(); res(null); };
      });
      if (!old) return;
      const list = await new Promise((res, rej) => { const r = old.transaction(this.ST).objectStore(this.ST).getAll(); r.onsuccess = () => res(r.result || []); r.onerror = () => rej(r.error); });
      old.close();
      await new Promise((res, rej) => {
        const tx = db.transaction(this.ST, 'readwrite'); const st = tx.objectStore(this.ST);
        list.forEach((x) => { const q = st.add(x); q.onerror = (e) => { e.preventDefault(); e.stopPropagation(); }; });
        tx.oncomplete = () => res(); tx.onerror = () => rej(tx.error); tx.onabort = () => rej(tx.error);
      });
      indexedDB.deleteDatabase(name);
    },
    async load() {
      const db = await this.open();
      try { await this.moveOld(db); } catch (e) { /* دفعه‌ی بعد */ }
      const items = await new Promise((res, rej) => { const r = db.transaction(this.ST).objectStore(this.ST).getAll(); r.onsuccess = () => res(r.result || []); r.onerror = () => rej(r.error); });
      db.close(); items.sort((a, b) => (a.day < b.day ? -1 : 1)); this.items = items; this.ready = true;
    },
    // force=true: نسخه‌ی امروز را حتی اگر هست به‌روز کن (هنگام خروج)
    async save(force) {
      if (this.busy || !Store.ok || wiping || Store.stale()) return;
      this.busy = true;
      try {
        if (!this.ready) await this.load();
        const day = C.todayISO(); const had = this.items.some((x) => x.day === day);
        const goals = goalsGet();
        // داده‌ی خالی هیچ‌وقت روی نسخه‌ی امروز نوشته نمی‌شود
        if (!S.habits.length && !S.cycles.length && !S.logs.length && (!goals || had)) return;
        if (had && !force) return;
        const entry = { day: day, at: new Date().toISOString(), summary: C.summarize(S), json: JSON.stringify(S), lib: userLib || null, goals: goals };
        const db = await this.open();
        await new Promise((res, rej) => {
          const tx = db.transaction(this.ST, 'readwrite'); const st = tx.objectStore(this.ST);
          st.put(entry);
          const keys = this.items.map((x) => x.day).filter((d) => d !== day).concat([day]).sort();
          keys.slice(0, Math.max(0, keys.length - this.MAX)).forEach((k) => st.delete(k));
          tx.oncomplete = () => res(); tx.onerror = () => rej(tx.error); tx.onabort = () => rej(tx.error);
        });
        db.close(); await this.load(); this.failed = false;
        if (!had) softRefreshPrefs();
      } catch (e) { this.failed = true; } finally { this.busy = false; }
    },
  };
  // «ذخیره‌ی پایدار»: درخواست از مرورگر که داده‌ی سایت را هنگام کمبود فضا پاک نکند
  const PERSIST = {
    state: 'unknown',
    async check(ask) {
      try {
        if (!navigator.storage || !navigator.storage.persisted) { this.state = 'unsupported'; return; }
        let p = await navigator.storage.persisted();
        if (!p && ask && navigator.storage.persist) p = await navigator.storage.persist();
        this.state = p ? 'yes' : 'no';
      } catch (e) { this.state = 'unsupported'; }
    },
  };
  function softRefreshPrefs() { try { const a = document.activeElement; if (ui.tab === 'prefs' && !ui.sheet && !(a && /^(INPUT|SELECT|TEXTAREA)$/.test(a.tagName))) render(); } catch (e) { /* ignore */ } }
  const ui = { tab: 'today', date: null, today: C.todayISO(), dashCycle: null, openCycle: null, showInactive: false, sheet: null, anTab: 'overview', anRange: 'recent', anCmp: 'prev', anHabit: 'all', anDailyHabit: 'all', anCycleHabit: null, anScope: 'cycle', prefTab: null, todayTab: null };
  const TABS = [
    ['today', 'امروز'], ['dashboard', 'آمار'], ['habits', 'عادت‌ها'], ['cycles', 'دوره‌ها'], ['prefs', 'تنظیمات'],
  ];

  function commit() { holdOrder(); Store.save(S); render(); }
  // پنجره‌ی دیگری داده را تغییر داده: نسخه‌ی تازه خوانده می‌شود تا چیزی بازنویسی نشود
  let refreshing = false;
  async function refreshFromStore(warn) {
    if (refreshing) return;
    refreshing = true; Store.frozen = true;
    try {
      let next = null;
      for (let i = 0; i < 15; i += 1) {
        next = await Store.load();
        if (next && next.meta.rev >= Store.marker()) break;
        await new Promise((r) => setTimeout(r, 150));
      }
      if (next) { S = next; Store.baseline(S); Store.rev = Math.max(Store.rev, Store.marker()); }
      closeSheet(); $('#toast').classList.remove('show'); render();
      if (warn) toast('داده در پنجره‌ی دیگری تغییر کرده بود و تازه شد؛ اگر کارت ثبت نشده، دوباره انجامش بده.');
    } finally { Store.frozen = false; refreshing = false; }
  }
  Store.onStale = refreshFromStore;
  Store.onStatus = () => softRefresh();
  function softRefresh() { try { if (!ui.sheet) render(); } catch (e) { /* ignore */ } }
  window.addEventListener('storage', (e) => { if (e.key === Store.SAVED_KEY && Number(e.newValue) > Store.rev && !ui.sheet) refreshFromStore(false); });
  // ترتیب عادت‌های تکی در امروز: تا ۵ ثانیه بعد از آخرین لمس ثابت می‌ماند و بعد نرم جابه‌جا می‌شود
  let orderTimer = null;
  function holdOrder() {
    if (ui.tab !== 'today') return;
    ui.orderHold = true;
    clearTimeout(orderTimer);
    orderTimer = setTimeout(() => {
      ui.orderHold = false;
      if (ui.tab !== 'today') return;
      const before = {};
      document.querySelectorAll('[data-habit-card]').forEach((el) => { before[el.getAttribute('data-habit-card')] = el.getBoundingClientRect().top; });
      render();
      const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (reduce || !document.body.animate) return;
      document.querySelectorAll('[data-habit-card]').forEach((el) => {
        const k = el.getAttribute('data-habit-card'); if (before[k] === undefined) return;
        const d = before[k] - el.getBoundingClientRect().top;
        if (Math.abs(d) > 2) el.animate([{ transform: 'translateY(' + d + 'px)' }, { transform: 'none' }], { duration: 320, easing: 'ease-out' });
      });
    }, 3500);
  }
  function safe(fn) {
    return function (e) {
      try { return fn(e); } catch (err) { toast(err && err.message ? err.message : 'مشکلی پیش آمد. دوباره امتحان کن؛ اگر تکرار شد، از تنظیمات (بخش «داده‌ها») پشتیبان بگیر.'); }
    };
  }
  let toastTimer = null;
  function toast(msg, action) {
    const t = $('#toast');
    t.replaceChildren(h('span', {}, msg));
    if (action) t.append(h('button', { class: 'toast-act', type: 'button', id: 'toast-undo', onclick: () => { t.classList.remove('show'); t.classList.remove('has-act'); action.fn(); } }, action.label));
    t.classList.toggle('has-act', !!action);
    t.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { t.classList.remove('show'); t.classList.remove('has-act'); }, action ? 6000 : 2400);
  }
  // دکمه‌ی آیکونی با برچسب دسترس‌پذیر (aria-label) و راهنمای لمسی (title)
  function ibtn(ic, label, o, fn) {
    o = o || {};
    return h('button', Object.assign({ class: 'btn icon-btn sm' + (o.cls ? ' ' + o.cls : ''), type: 'button', 'aria-label': label, title: label, onclick: fn }, o.attrs || {}), icon(ic, 20));
  }
  function buzz(p) { try { if (navigator.vibrate) navigator.vibrate(p); } catch (e) { /* ignore */ } }

  /* ------------------------- Sheets ------------------------------ */
  function closeSheet() {
    if (typeof sheetCleanup === 'function') { try { sheetCleanup(); } catch (e) { /* ignore */ } sheetCleanup = null; }
    if (ui.sheet) { ui.sheet.remove(); ui.sheet = null; }
    document.body.classList.remove('sheet-open');
    const upb = document.getElementById('pwa-update'); if (upb) upb.style.display = '';
  }
  function openSheet(title, build) {
    closeSheet();
    const body = build({ close: closeSheet });
    const panel = h('div', { class: 'sheet', role: 'dialog', 'aria-modal': 'true', 'aria-label': title, tabindex: '-1' },
      h('div', { class: 'sheet-head' },
        h('h2', {}, title),
        h('button', { class: 'btn ghost icon-btn', type: 'button', 'aria-label': 'بستن', onclick: closeSheet }, icon('close'))),
      body);
    const overlay = h('div', { class: 'sheet-overlay', onclick: (e) => { if (e.target === overlay) closeSheet(); } }, panel);
    $('#sheet-root').appendChild(overlay);
    document.body.classList.add('sheet-open');
    ui.sheet = overlay;
    panel.focus();
  }
  function errBox() { return h('div', { class: 'notice err', role: 'alert', hidden: true }); }
  function showErr(box, msg) { box.textContent = msg; box.hidden = false; }
  function field(label, input, hint) {
    return h('div', { class: 'field' },
      h('label', { for: input.id }, label), input,
      hint ? h('span', { class: 'tiny muted' }, hint) : null);
  }
  function fitLabel(f) { const l = f.querySelector('label'); if (l) l.classList.add('fit'); return f; }
  function amountValue(v) { return v === null || v === undefined ? '' : (typeof v === 'string' ? v : fa(v)); }
  function amountInput(id, value, hasUnit) {
    const t = h('textarea', { class: 'input amt', id: id, rows: '1', inputmode: hasUnit ? 'decimal' : 'text', autocomplete: 'off', maxlength: hasUnit ? null : '300' });
    t.value = amountValue(value);
    t.addEventListener('keydown', (e) => { if (e.key === 'Enter') e.preventDefault(); });
    t.addEventListener('input', () => growBox(t));
    setTimeout(() => growBox(t), 0);
    return t;
  }
  function growBox(t) { try { t.style.height = 'auto'; if (t.scrollHeight) t.style.height = Math.max(46, t.scrollHeight + 2) + 'px'; } catch (e) { /* ignore */ } }

  /* ------------------------- Shared bits ------------------------- */
  function levelChip(level) {
    return h('span', { class: 'chip' + (level === 'SEMI' ? ' pro' : '') }, CFG.LEVEL[level]);
  }
  function amountText(goal, unit, field) {
    const v = goal[field];
    if (v === null || v === undefined || v === '') return '';
    if (typeof v === 'string') return v;
    return C.fmtNum(v) + (unit ? ' ' + unit : '');
  }
  function goalChips(goal, unit) {
    return h('div', { class: 'goal-chips' }, ['small', 'special', 'emergency'].filter((f) => !(f === 'emergency' && goal.noEmergency)).map((f) => {
      const t = f === 'small' && goal.micros && goal.micros.length ? goal.micros.map((m) => m.amount || m.name).join(' | ') : amountText(goal, unit, f);
      return h('span', { class: 'chip' }, CFG.GOAL_LABELS[f] + (t ? ': ' + t : ''));
    }));
  }
  function compactGoals(goals) {
    return h('div', { class: 'cgoals' }, goals.map((g) => {
      const hb = C.habitById(S, g.habitId);
      const t = amountText(g, hb ? hb.unit : '', 'small');
      const ms = g.micros && g.micros.length ? g.micros : null; const tx = ms ? ms.map((m) => m.amount || m.name).join(' | ') : (t || '—'); return h('div', { class: 'cg' + (ms || tx.length > 14 || g.name.length > 14 ? ' wide' : '') }, h('b', {}, g.name), h('span', {}, '🟢 ' + tx));
    }));
  }
  function emptyState(title, text, btn) {
    return h('div', { class: 'card empty' }, h('h2', {}, title), h('p', {}, text), btn);
  }
  function goTab(tab) {
    if (tab === ui.tab && tab === 'prefs') { ui.prefTab = null; window.scrollTo(0, 0); render(); return; }
    location.hash = '#' + tab;
  }
  function tabBtn(tab, label, cls) {
    return h('button', { class: 'btn ' + (cls || 'primary'), type: 'button', onclick: () => goTab(tab) }, label);
  }
  function unitOf(habitId) { const hb = C.habitById(S, habitId); return hb ? hb.unit : ''; }
  function backupDays() { return S.meta.lastBackupAt ? Math.floor((Date.now() - Date.parse(S.meta.lastBackupAt)) / 86400000) : null; }
  // «خاموش» یعنی فقط هر ۶۰ روز؛ پشتیبان هیچ‌وقت کاملاً بی‌یادآور نمی‌ماند
  function backupLimit() { return S.settings.backupEvery || 60; }
  function backupStale() {
    const n = backupLimit();
    if (S.logs.length < 3) return false;
    const d = backupDays();
    return d === null || d >= n;
  }
  // دوره‌ای که تازه تمام شده و بعد از آن پشتیبانی گرفته نشده
  function endedCycleNeedsBackup() {
    if (S.logs.length < 3) return null;
    const today = C.todayISO();
    const last = S.meta.lastBackupAt ? Date.parse(S.meta.lastBackupAt) : 0;
    let hit = null;
    S.cycles.forEach((c) => {
      if (c.status === 'ACTIVE') return;
      const end = c.closedAt || C.effectiveEnd(c);
      if (!end || end > today || C.diffDays(today, end) > 14) return;
      if (Date.parse(end + 'T23:59:59') > last && (!hit || end > hit.end)) hit = { c: c, end: end };
    });
    return hit;
  }
  // ارسال پشتیبان با برگه‌ی اشتراک‌گذاری گوشی (مثلاً به پیام‌های ذخیره‌شده‌ی بله یا ایتا)؛ در نبودش ذخیره‌ی عادی
  async function shareBackup() {
    const text = appBackupText(); const name = fileName('backup', 'json');
    try {
      const f = new File([text], name, { type: 'application/json' });
      if (navigator.canShare && navigator.canShare({ files: [f] })) { await navigator.share({ files: [f], title: CFG.APP_NAME + ' - پشتیبان' }); markBackup(); toast('پشتیبان فرستاده شد'); return; }
    } catch (e) { if (e && e.name === 'AbortError') return; }
    return openShareSheet(text);
  }
  function openShareSheet(text) {
    openSheet('ارسال پشتیبان', ({ close }) => {
      const msg = h('p', { class: 'small muted', 'aria-live': 'polite' }, 'مرورگر در این حالت اجازه‌ی فرستادن مستقیم فایل را نمی‌دهد. یکی از راه‌های زیر را انتخاب کن.');
      const done = (m) => { markBackup(); msg.textContent = m; };
      const row = h('div', { class: 'stack' });
      if (navigator.share) {
        row.append(h('button', { class: 'btn primary', type: 'button', id: 'share-text', onclick: async () => {
          try { await navigator.share({ title: CFG.APP_NAME + ' - پشتیبان', text }); done('فرستاده شد.'); }
          catch (e) { if (!(e && e.name === 'AbortError')) msg.textContent = 'مرورگر اجازه نداد؛ «کپی متن» یا «ذخیره فایل» را بزن.'; }
        } }, icon('share', 20), 'ارسال متن پشتیبان'));
      }
      row.append(h('button', { class: 'btn ' + (navigator.share ? '' : 'primary'), type: 'button', id: 'share-copy', onclick: async () => {
        if (await copyText(text)) done('کپی شد؛ در «پیام‌های ذخیره‌شده» بله یا ایتا بچسبان.');
        else msg.textContent = 'کپی خودکار ممکن نشد. «ذخیره فایل» را بزن.';
      } }, 'کپی متن پشتیبان'));
      row.append(h('button', { class: 'btn', type: 'button', id: 'share-file', onclick: () => { close(); exportFile(); } }, 'ذخیره فایل'));
      return h('div', { class: 'stack' }, msg, row);
    });
  }
  function backupTask() {
    const ended = endedCycleNeedsBackup();
    if (!backupStale() && !ended) return null;
    const d = backupDays();
    const n = backupLimit();
    const red = d !== null && d >= Math.max(n, Math.min(2 * n, 30));
    let text;
    if (d === null) text = 'هنوز پشتیبان بیرونی نگرفته‌ای؛ داده‌ها فقط روی همین گوشی‌اند.';
    else if (!backupStale() && ended) text = 'دوره‌ی ' + fa(ended.c.number) + ' تمام شد؛ حالا که داده‌ی ارزشمندی ثبت شده، پشتیبان بگیر.';
    else text = (red ? 'مدت زیادی از آخرین پشتیبان گذشته است (' + fa(d) + ' روز). ' : fa(d) + ' روز از آخرین پشتیبان گذشته است. ') + 'یک فایل پشتیبان بگیر.';
    return { id: 'backup', short: 'پشتیبان', tone: red ? 'danger' : 'warn', btn: 'پشتیبان‌گیری', text: text, go: openBackupSheet };
  }
  // نسخه‌ی ایمنی پیش از تغییرات بزرگ نزدیک پاک شدن است
  function preTask() {
    const l = PRE.left();
    if (l === null || l > PRE.WARN) return null;
    return { id: 'pre', short: 'نسخه‌ی ایمنی', tone: 'warn', btn: 'پشتیبان‌گیری', go: openBackupSheet, btn2: 'نگه‌دار (۳۰ روز دیگر)', go2: () => { PRE.keep(); },
      text: 'نسخه‌ی ایمنی «' + PRE.label() + '» ' + (l <= 0 ? 'به‌زودی' : 'تا ' + fa(l) + ' روز دیگر') + ' پاک می‌شود. اگر لازم داری، پشتیبان بگیر یا «نگه‌دار» را بزن.' };
  }

  /* ------------------------- Screen: امروز ------------------------ */
  function screenToday(today) {
    const root = h('div', { class: 'stack' });
    if (Store.saveFailed) root.append(h('div', { class: 'notice err', role: 'alert' }, 'آخرین تغییر ذخیره نشد (احتمالاً حافظه پر است). برنامه را نبند؛ از تنظیمات «پشتیبان‌گیری» را بزن و کمی فضا آزاد کن.'))
    if (Store.idbFailed) root.append(h('div', { class: 'notice warn', role: 'alert' }, 'ذخیره‌سازی IndexedDB در دسترس نیست؛ برنامه از ذخیره‌سازی محلی جایگزین استفاده می‌کند. برای اطمینان، مرتباً پشتیبان بگیر.'));
    if (Store.corrupt) root.append(h('div', { class: 'notice warn' }, 'داده‌های قبلی خوانده نشد و نسخه‌ای از آن‌ها کنار گذاشته شد. اگر پشتیبان داری، از تنظیمات بازیابی کن.'));
    const cyc = C.activeCycle(S);
    if (!cyc) {
      const prevC = C.previousCycle(S);
      if (prevC && C.activeHabits(S).length) {
        root.append(emptyState('دوره ' + fa(prevC.number) + ' تمام شد', 'برای شروع دوره‌ی بعد، وضعیت هر عادت را انتخاب کن: تثبیت لقمه، افزایش یا کاهش لقمه کوچک، ورود به ملکه‌سازی یا ملکه شده.',
          h('button', { class: 'btn primary', type: 'button', id: 'next-cycle', onclick: () => openStartCycleSheet() }, 'شروع دوره‌ی بعد و انتخاب وضعیت عادت‌ها')));
      } else root.append(emptyState('دوره فعالی نداری',
        S.habits.length ? 'یک دوره شروع کن تا ثبت روزانه فعال شود.' : 'اول عادت‌هایت را اضافه کن، بعد یک دوره ۴۰ روزه شروع کن.',
        S.habits.length ? tabBtn('cycles', 'شروع دوره') : tabBtn('habits', 'افزودن عادت')));
      const tG0 = tasksCard([goalsTask(today)].filter(Boolean)); if (tG0) root.append(tG0);
      return root;
    }
    const end = C.plannedEnd(cyc);
    if (today < cyc.startDate) {
      root.append(h('div', { class: 'notice' }, 'دوره ' + fa(cyc.number) + ' از ' + C.formatJalali(cyc.startDate, { weekday: true }) + ' شروع می‌شود.'));
      return root;
    }
    const last = today < end ? today : end;
    if (!ui.date || ui.date < cyc.startDate || ui.date > last) ui.date = last;
    const date = ui.date;
    const total = C.plannedLength(cyc);
    const dayNo = C.diffDays(date, cyc.startDate) + 1;

    if (today > end) {
      root.append(h('div', { class: 'notice warn' },
        h('p', {}, 'دوره تمام شد. اگر ادامه می‌دهی تمدید کن، وگرنه دوره را پایان بده؛ بعد از آن برای دوره‌ی بعد وضعیت هر عادت را انتخاب می‌کنی.'),
        h('div', { class: 'row', style: 'margin-top:8px' },
          ibtn('extend', 'تمدید', { cls: 'primary' }, () => openExtendSheet()),
          ibtn('flag', 'پایان دوره', {}, () => openCloseSheet('DONE')))));
    }

    const wn = C.cycleWarnings(S, cyc, today);
    if (wn.length) {
      const red = wn.filter((w) => w.level === 'red').length, yel = wn.length - red;
      const parts = [];
      if (red) parts.push(fa(red) + ' قرمز');
      if (yel) parts.push(fa(yel) + ' زرد');
      root.append(h('a', { class: 'alert-row ' + (red ? 'red' : 'yellow'), href: '#dashboard' },
        h('b', {}, '⚠ ' + fa(wn.length) + ' هشدار (' + parts.join(' + ') + ')'),
        h('span', { class: 'small' }, 'برای دیدن جزئیات به صفحه‌ی آمار برو')));
    }
    const cst = C.cycleStats(S, cyc, today);
    root.append(h('div', { class: 'card stack', id: 'cycle-time', style: 'gap:6px' },
      h('b', { class: 'small tabular' }, 'دوره ' + fa(cyc.number) + ' · روز ' + fa(cst.elapsed) + ' از ' + fa(cst.total)),
      h('div', { class: 'row', style: 'gap:10px' },
        h('div', { class: 'meter', style: 'flex:1', role: 'progressbar', 'aria-valuemin': '0', 'aria-valuemax': String(cst.total), 'aria-valuenow': String(cst.elapsed), 'aria-label': 'پیشرفت دوره' },
          h('i', { class: 'fill', style: 'width:' + (cst.total ? (cst.elapsed / cst.total) * 100 : 0) + '%' })),
        h('b', { class: 'small tabular', style: 'white-space:nowrap' }, cst.remaining > 0 ? fa(cst.remaining) + ' روز مانده' : 'آخرین روز'))));
    const tasks = [];
    const pend = C.pendingReasons(S, cyc);
    if (pend.length) {
      const first = pend[0];
      tasks.push({ id: 'reason', short: fa(pend.length) + ' دلیل', text: fa(pend.length) + ' ثبت بدون دلیل داری (شکست، اضطراری یا ویژه).', btn: 'ثبت دلیل', tone: 'warn',
        go: () => { ui.date = first.date <= last ? first.date : last; render(); const g = cyc.goals.find((x) => x.habitId === first.habitId); openReasonSheet(first.date, first.habitId, g ? g.name : ''); } });
    }
    if (date === today && new Date().getHours() < CFG.SAME_DAY_GRACE_HOURS) {
      const yd = C.addDays(today, -1); const ycyc = S.cycles.find((c) => c.status === 'ACTIVE' && c.startDate <= yd);
      const yp = ycyc ? C.dayProgress(S, ycyc, yd) : null;
      if (yp && yp.logged < yp.total) tasks.push({ id: 'yesterday', short: 'دیروز', tone: '', btn: 'ثبت دیروز', text: 'تا ساعت ' + fa(CFG.SAME_DAY_GRACE_HOURS) + ' بامداد، ثبت دیروز هنوز «هم‌روز» حساب می‌شود (' + fa(yp.total - yp.logged) + ' عادت ثبت‌نشده).', go: () => { ui.date = yd; render(); } });
    }
    if (C.chainsUnlocked(S)) {
      const late = date < today || new Date().getHours() >= 20;
      const gaps = late ? C.chainGaps(S, date) : [];
      if (gaps.length) {
        const parts = [];
        gaps.forEach((g) => g.steps.forEach((t) => { const hb = C.habitById(S, t.habitId); parts.push((t.label ? t.label + ' (' + (hb ? hb.name : '؟') + ')' : (hb ? hb.name : '؟')) + ' از زنجیره‌ی ' + g.chain.name); }));
        tasks.push({ id: 'chaingap', short: 'زنجیره‌ی ناقص', tone: 'warn', btn: 'دیدن زنجیره‌ها', text: 'ثبت یا انجام نشده: ' + parts.join('، ') + '.', go: () => { ui.todayTab = 'chains'; render(); const el = document.querySelector('.chain-card'); if (el) el.scrollIntoView(); } });
      }
    }
    const tA = analysisTask(cyc, today);
    if (tA) tasks.push(tA);
    const tB = backupTask();
    if (tB) tasks.push(tB);
    const tP = preTask();
    if (tP) tasks.push(tP);
    const tG = goalsTask(today);
    if (tG) tasks.push(tG);
    const tc = tasksCard(tasks);
    if (tc) root.append(tc);
    const prog = C.dayProgress(S, cyc, date);
    root.append(
      h('div', { class: 'datebar' },
        h('button', { class: 'btn icon-btn', type: 'button', 'aria-label': 'روز قبل', disabled: date <= cyc.startDate, onclick: () => { ui.date = C.addDays(date, -1); render(); } }, icon('chevR')),
        h('button', { class: 'label', type: 'button', onclick: () => openDayPicker(cyc, last) },
          h('b', {}, C.formatJalali(date, { weekday: true })),
          h('span', {}, 'روز ' + fa(dayNo) + ' از ' + fa(total) + (date === today ? ' · امروز' : ''))),
        h('button', { class: 'btn icon-btn', type: 'button', 'aria-label': 'روز بعد', disabled: date >= last, onclick: () => { ui.date = C.addDays(date, 1); render(); } }, icon('chevL'))));
    if (date !== last) {
      root.append(h('div', { class: 'row' }, h('button', { class: 'btn sm', type: 'button', onclick: () => { ui.date = last; render(); } }, 'برگشت به ' + (last === today ? 'امروز' : 'آخرین روز'))));
    }
    root.append(h('div', { class: 'card stack', style: 'gap:10px' },
      h('div', { class: 'big-line' },
        h('span', { class: 'small muted' }, 'ثبت این روز'),
        h('b', { class: 'tabular' }, fa(prog.logged) + ' از ' + fa(prog.total))),
      h('div', { class: 'meter', role: 'progressbar', 'aria-valuemin': '0', 'aria-valuemax': String(prog.total), 'aria-valuenow': String(prog.logged), 'aria-label': 'پیشرفت ثبت این روز' },
        h('i', { class: 'fill', style: 'width:' + (prog.total ? (prog.logged / prog.total) * 100 : 0) + '%' }))));

    const goals = cyc.goals.filter((g) => { const hb = C.habitById(S, g.habitId); return hb && hb.active; });
    if (!goals.length) root.append(h('div', { class: 'notice' }, 'عادت فعالی در این دوره نیست.'));
    const liveChains = C.chainsUnlocked(S) ? S.chains.filter((c) => c.active && c.steps.length) : [];
    const orderedGoals = () => {
      const key = date + '|' + cyc.id;
      if (ui.orderHold && ui.orderKey === key && ui.orderIds) { const m = {}; goals.forEach((g) => { m[g.habitId] = g; }); const ids = ui.orderIds.filter((id) => m[id]); goals.forEach((g) => { if (ids.indexOf(g.habitId) < 0) ids.push(g.habitId); }); return ids.map((id) => m[id]); }
      const sorted = goals.map((g, i) => ({ g: g, i: i, k: C.todayGroup(S, date, g.habitId) })).sort((x, y) => x.k - y.k || x.i - y.i).map((x) => x.g);
      ui.orderKey = key; ui.orderIds = sorted.map((g) => g.habitId);
      return sorted;
    };
    if (!liveChains.length) { orderedGoals().forEach((g) => root.append(habitLogCard(g, date, today))); return root; }
    if (ui.todayTab !== 'chains' && ui.todayTab !== 'habits') ui.todayTab = S.settings.todayTab === 'habits' ? 'habits' : 'chains';
    // نگه‌داشتن روی یک تب = پیش‌فرض‌کردن آن (در تنظیمات ذخیره می‌شود و در پشتیبان می‌آید)
    const defTab = S.settings.todayTab === 'habits' ? 'habits' : 'chains';
    const tabNames = { chains: 'زنجیره‌ها', habits: 'عادت‌های تکی' };
    let lpTimer = null, lpFired = false;
    const fireDefault = (code) => { if (lpFired) return; lpFired = true; clearTimeout(lpTimer); if (defTab === code) { toast('«' + tabNames[code] + '» همین الان پیش‌فرض است.'); return; } S.settings.todayTab = code; commit(); toast('«' + tabNames[code] + '» پیش‌فرض شد.', { label: 'برگردان', fn: () => { S.settings.todayTab = defTab; commit(); } }); };
    let lpX = 0, lpY = 0;
    const lpStart = (code, x, y) => { clearTimeout(lpTimer); lpFired = false; lpX = x; lpY = y; lpTimer = setTimeout(() => fireDefault(code), 600); };
    const lpMove = (x, y) => { if (Math.abs(x - lpX) > 12 || Math.abs(y - lpY) > 12) clearTimeout(lpTimer); };
    const tabHold = (code) => ({
      ontouchstart: (e) => { const t = e.touches[0]; lpStart(code, t.clientX, t.clientY); },
      ontouchmove: (e) => { const t = e.touches[0]; lpMove(t.clientX, t.clientY); },
      ontouchend: () => clearTimeout(lpTimer),
      onmousedown: (e) => lpStart(code, e.clientX, e.clientY),
      onmouseup: () => clearTimeout(lpTimer), onmouseleave: () => clearTimeout(lpTimer),
      oncontextmenu: (e) => { e.preventDefault(); fireDefault(code); },
    });
    const dot = (code) => (defTab === code ? h('span', { class: 'tab-dot', 'aria-hidden': 'true', title: 'تب پیش‌فرض' }, ' •') : null);
    const doneCh = liveChains.filter((c) => C.chainProgress(S, date, c).complete).length;
    const tabBar = h('div', { class: 'row seg today-tabs', role: 'tablist' },
      h('button', { class: 'btn' + (ui.todayTab === 'chains' ? ' primary' : ''), type: 'button', role: 'tab', id: 'today-tab-chains', ...tabHold('chains'), 'aria-selected': ui.todayTab === 'chains' ? 'true' : 'false', onclick: () => { if (lpFired) { lpFired = false; return; } ui.todayTab = 'chains'; render(); } }, icon('chains', 18), ' زنجیره‌ها (' + fa(doneCh) + ' از ' + fa(liveChains.length) + ')', dot('chains')),
      h('button', { class: 'btn' + (ui.todayTab === 'habits' ? ' primary' : ''), type: 'button', role: 'tab', id: 'today-tab-habits', ...tabHold('habits'), 'aria-selected': ui.todayTab === 'habits' ? 'true' : 'false', onclick: () => { if (lpFired) { lpFired = false; return; } ui.todayTab = 'habits'; render(); } }, 'عادت‌های تکی (' + fa(prog.logged) + ' از ' + fa(prog.total) + ')', dot('habits')));
    root.append(tabBar);
    if (ui.todayTab === 'chains') {
      root.append(chainSortBar());
      const ord = C.sortedChains(S, null, liveChains);
      const pending = ord.filter((c) => !C.chainProgress(S, date, c).complete), finished = ord.filter((c) => C.chainProgress(S, date, c).complete);
      const nextId = pending.length && S.settings.chainSort === 'time' && pending[0].time ? pending[0].id : null;
      pending.concat(finished).forEach((c) => root.append(chainTodayCard(c, date, today, c.id === nextId)));
    } else orderedGoals().forEach((g) => root.append(habitLogCard(g, date, today)));
    return root;
  }

  /* ------------------------- زنجیره عادت (v1.5.0) ------------------------- */
  const STAGE_LABEL = { BUILDING: 'در حال عادت‌سازی', MAKING: 'در حال ملکه‌سازی', DONE: 'ملکه شده' };
  function stageLine(hb) {
    const st = hb.stage || (hb.malake ? 'MAKING' : 'BUILDING');
    return 'چله ' + fa(hb.cycleCount) + ' · ' + STAGE_LABEL[st] + (hb.stageCycles ? ' · ' + fa(hb.stageCycles) + ' چله در این مرحله' : '');
  }
  function stageSelect(id, value) {
    return h('select', { class: 'input', id: id }, C.STAGES.map((k) => h('option', { value: k, selected: value === k }, STAGE_LABEL[k])));
  }
  function stepText(t) { const hb = C.habitById(S, t.habitId); const n = hb ? hb.name : '؟'; const mc = t.microId && hb && hb.micros ? hb.micros.find((m) => m.id === t.microId) : null; const lb = mc ? mc.name + (mc.amount ? ' (' + mc.amount + ')' : '') : t.label; const base = lb ? lb + ' («' + n + '»)' : n; return t.amount && hb ? base + ' · ' + C.fmtNum(t.amount) + (hb.unit ? ' ' + hb.unit : '') : base; }
  function chainHabitSummary(ch, date) {
    const seen = {}; const out = [];
    ch.steps.forEach((t) => {
      if (seen[t.habitId]) return; seen[t.habitId] = true;
      const hb = C.habitById(S, t.habitId); const r = C.habitChainTotal(S, date, t.habitId);
      if (!hb || !r || !r.unit) return;
      out.push(h('div', { class: 'tiny chain-sum', 'data-sum': t.habitId }, hb.name + ': ' + C.fmtNum(r.total) + ' از ' + C.fmtNum(r.planned) + (hb.unit ? ' ' + hb.unit : '') + ' · ' + (r.status ? CFG.STATUS[r.status].label : 'هنوز به لقمه نرسیده')));
    });
    return out.length ? h('div', { class: 'stack', style: 'gap:2px' }, out) : null;
  }
  function chainSortBar() {
    const sel = h('select', { class: 'input', id: 'chain-sort', 'aria-label': 'ترتیب زنجیره‌ها' }, [['manual', 'ترتیب دستی'], ['time', 'بر اساس ساعت'], ['alpha', 'الفبا'], ['created', 'زمان ساخت']].map((o) => h('option', { value: o[0], selected: S.settings.chainSort === o[0] }, o[1])));
    sel.addEventListener('change', () => { S.settings.chainSort = sel.value; commit(); });
    return h('div', { class: 'row', style: 'gap:8px' }, h('span', { class: 'small muted' }, 'ترتیب:'), sel);
  }
  function chainTodayCard(ch, date, today, isNext) {
    const pr = C.chainProgress(S, date, ch);
    const card = h('section', { class: 'card chain-card', 'data-chain': ch.id, 'aria-label': 'زنجیره عادت ' + ch.name },
      h('div', { class: 'habit-head' }, h('h3', {}, icon('chains', 18), ' ' + ch.name + (ch.time ? ' · ' + fa(ch.time) : '')), isNext ? h('span', { class: 'chip chain-chip next-badge' }, 'بعدی') : null, h('span', { class: 'chip chain-chip tabular' }, fa(pr.done) + ' از ' + fa(pr.total))),
      h('ol', { class: 'cs-list' }, ch.steps.map((t) => h('li', { class: 'cs' + (C.stepDone(S, date, t.id) ? ' on' : '') }, (C.stepDone(S, date, t.id) ? '✓ ' : '○ ') + stepText(t)))),
      chainHabitSummary(ch, date));
    const snap = () => ({ logs: JSON.stringify(S.logs), done: JSON.stringify(S.chainDone), micro: JSON.stringify(S.microDone) });
    const restore = (sn) => safe(() => { S.logs = JSON.parse(sn.logs); S.chainDone = JSON.parse(sn.done); S.microDone = JSON.parse(sn.micro); commit(); });
    card.append(h('div', { class: 'row', style: 'flex-wrap:wrap' },
      pr.complete
        ? h('button', { class: 'btn', type: 'button', 'data-chain-reset': ch.id, onclick: safe(() => { const sn = snap(); C.resetChain(S, date, ch.id, today); commit(); toast('زنجیره برداشته شد', { label: 'برگردان', fn: restore(sn) }); }) }, 'برداشتن علامت')
        : h('button', { class: 'btn primary', type: 'button', 'data-chain-all': ch.id, onclick: safe(() => {
            const sn = snap(); C.completeChain(S, date, ch.id, today); buzz(14); commit();
            toast('زنجیره ' + ch.name + ' کامل شد', { label: 'برگردان', fn: restore(sn) });
          }) }, 'همه انجام شد'),
      h('button', { class: 'btn', type: 'button', 'data-chain-each': ch.id, onclick: () => openChainSheet(ch.id, date, today) }, 'ثبت تک‌تک')));
    if (!pr.complete && pr.done < pr.total) card.append(h('div', { class: 'tiny muted' }, 'اگر زنجیره ناقص ماند، عادت‌های آن را خودت جدا ثبت کن (کوچک، ویژه، اضطراری یا شکست).'));
    return card;
  }
  function openChainSheet(chainId, date, today) {
    const ch = C.chainById(S, chainId); if (!ch) return;
    const sel = {};
    openSheet('ثبت تک‌تک · ' + ch.name, (api) => {
      const box = h('div', { class: 'stack' });
      const draw = () => {
        const c = C.chainById(S, chainId);
        box.replaceChildren(h('p', { class: 'small muted' }, 'هر مرحله‌ای که انجام شد را بزن. عادت بدون واحد وقتی همه‌ی بخش‌هایش انجام شد، «لقمه کوچک» می‌گیرد. در عادت دارای واحد، مجموع عددهای انجام‌شده با لقمه‌ها سنجیده می‌شود. اگر به هیچ لقمه‌ای نرسید، چیزی ثبت نمی‌شود و خودت در کارت عادت وارد می‌کنی.'),
          ...c.steps.map((t) => {
            const hb = C.habitById(S, t.habitId); const on = C.stepDone(S, date, t.id);
            const lg = C.getLog(S, date, t.habitId);
            const setStep = (v) => safe(() => { C.setStepDone(S, date, t.id, v, today); commit(); draw(); });
            const manual = lg && !lg.viaChain;
            return h('div', { class: 'card chain-step' + (on ? ' on' : ''), 'data-step': t.id },
              h('b', {}, stepText(t)),
              h('div', { class: 'row', style: 'flex-wrap:wrap;gap:8px' },
                h('button', { class: 'btn sm' + (on ? ' primary' : ''), type: 'button', 'aria-pressed': on ? 'true' : 'false', 'data-step-done': t.id, onclick: setStep(!on) }, on ? '✓ انجام شد' : 'انجام شد')),
              manual ? h('span', { class: 'tiny muted' }, 'این عادت امروز دستی ثبت شده (' + CFG.STATUS[lg.status].label + ') و تغییر نمی‌کند.') : null);
          }),
          h('div', { class: 'actions' }, h('button', { class: 'btn', type: 'button', onclick: api.close }, 'بستن')));
      };
      draw();
      return box;
    });
  }
  function openChainNameSheet(chain) {
    openSheet(chain ? 'تغییر نام زنجیره' : 'زنجیره‌ی جدید', (api) => {
      const name = h('input', { class: 'input', id: 'chain-name', maxlength: '60', autocomplete: 'off', value: chain ? chain.name : '', placeholder: 'مثلاً زنجیره نماز صبح' });
      const tm = h('input', { class: 'input', id: 'chain-time', type: 'time', value: chain && chain.time ? chain.time : '' });
      const err = errBox();
      const save = h('button', { class: 'btn primary', type: 'button', id: 'chain-name-save', onclick: () => { try { if (chain) C.renameChain(S, chain.id, name.value, tm.value); else C.addChain(S, name.value, tm.value); commit(); api.close(); } catch (e) { showErr(err, e.message); } } }, 'ذخیره');
      return h('form', { class: 'stack', onsubmit: (e) => { e.preventDefault(); save.click(); } }, field('نام زنجیره', name), field('ساعت حدودی انجام (اختیاری)', tm, 'برای مرتب‌سازی بر اساس ساعت و نشان «بعدی».'), err, h('div', { class: 'actions' }, save, h('button', { class: 'btn', type: 'button', onclick: api.close }, 'انصراف')));
    });
  }
  function planText(r) {
    const u = r.unit ? ' ' + r.unit : '';
    const what = r.reach === 'SPECIAL' ? 'فقط «لقمه ویژه» ثبت می‌شود' : r.reach === 'EMERGENCY' ? 'فقط «لقمه اضطراری» ثبت می‌شود' : 'هیچ لقمه‌ای ثبت نمی‌شود و باید خودت وارد کنی';
    return 'جمع مرحله‌های «' + r.name + '» ' + fa(r.total) + u + ' است ولی لقمه کوچک ' + fa(r.small) + u + ' است؛ با انجام همه‌ی مرحله‌ها ' + what + '. (فقط هشدار است.)';
  }
  function openStepSheet(chain) {
    openSheet('افزودن مرحله به ' + chain.name, (api) => {
      const hs = S.habits.filter((x) => x.active && !x.negative);
      const sel = h('select', { class: 'input', id: 'step-habit' }, hs.map((x) => h('option', { value: x.id }, x.name)));
      const label = h('input', { class: 'input', id: 'step-label', maxlength: '60', autocomplete: 'off', placeholder: 'خالی = کل عادت' });
      const amt = h('input', { class: 'input', id: 'step-amount', inputmode: 'decimal', autocomplete: 'off', placeholder: 'فقط عدد' });
      const amtField = field('مقدار انجام‌شده در این مرحله', amt, 'فقط عدد؛ واحد خودش کنار عدد نشان داده می‌شود. مجموع عددهای انجام‌شده‌ی عادت در همه‌ی مرحله‌ها با لقمه‌ها سنجیده می‌شود.');
      const syncAmt = () => { const hb = C.habitById(S, sel.value); const hm = !!(hb && hb.micros && hb.micros.length); amtField.hidden = !(hb && hb.hasUnit) || hm; labelField.hidden = hm; microField.hidden = !hm; if (hm) microSel.replaceChildren(...hb.micros.map((m) => h('option', { value: m.id }, m.name + (m.amount ? ' · ' + m.amount : '')))); const lb = amtField.querySelector('label'); if (lb && hb && hb.unit) lb.textContent = 'مقدار انجام‌شده در این مرحله (' + hb.unit + ')'; };
      const planWarn = h('div', { class: 'notice warn small', id: 'step-warn', hidden: true });
      const syncWarn = () => {
        const hb = C.habitById(S, sel.value); const n = C.parseNum(amt.value);
        const r = hb && hb.hasUnit && n ? C.chainPlanReach(S, hb.id, n) : null;
        planWarn.hidden = !(r && r.short); if (r && r.short) planWarn.textContent = planText(r);
      };
      amt.addEventListener('input', syncWarn); sel.addEventListener('change', () => { syncAmt(); syncWarn(); });
      setTimeout(syncAmt, 0);
      const err = errBox();
      const microSel = h('select', { class: 'input', id: 'step-micro' });
      const microField = field('ریزلقمه', microSel, 'این عادت ریزلقمه دارد؛ هر ریزلقمه یک مرحله‌ی جدا در زنجیره است و تیکش با کارت عادت یکی است.'); microField.hidden = true;
      const labelField = field('عنوان بخش (اختیاری)', label, 'اگر فقط بخشی از عادت را در این زنجیره انجام می‌دهی، همان بخش را بنویس. برای کار چندبخشی، بهتر است در ویرایش عادت «ریزلقمه» تعریف کنی.');
      const save = h('button', { class: 'btn primary', type: 'button', id: 'step-save', onclick: () => { try { const sb = C.habitById(S, sel.value); C.addStep(S, chain.id, sel.value, label.value, amt.value, sb && sb.micros && sb.micros.length ? microSel.value : ''); commit(); api.close(); } catch (e) { showErr(err, e.message); } } }, 'افزودن به انتهای زنجیره');
      if (!hs.length) return h('div', { class: 'notice' }, 'عادت فعالِ غیرسلبی نداری.');
      return h('form', { class: 'stack', onsubmit: (e) => { e.preventDefault(); save.click(); } },
        field('عادت', sel),
        amtField, planWarn,
        labelField, microField,
        err, h('div', { class: 'actions' }, save, h('button', { class: 'btn', type: 'button', onclick: api.close }, 'انصراف')));
    });
  }
  function openChainDeleteSheet(ch) {
    openSheet('حذف زنجیره', (api) => h('div', { class: 'stack' },
      h('p', {}, 'زنجیره‌ی «' + ch.name + '» حذف می‌شود. ثبت‌های روزانه‌ی عادت‌ها پاک نمی‌شوند.'),
      h('div', { class: 'actions' },
        h('button', { class: 'btn danger solid', type: 'button', id: 'chain-del-ok', onclick: () => { C.deleteChain(S, ch.id); commit(); api.close(); toast('زنجیره حذف شد'); } }, 'تأیید حذف'),
        h('button', { class: 'btn', type: 'button', onclick: api.close }, 'لغو'))));
  }
  function screenChains() {
    const root = h('div', { class: 'stack' });
    root.append(h('div', { class: 'row' }, tabBtn('habits', 'بازگشت به عادت‌ها', 'ghost')));
    if (!C.chainsUnlocked(S)) return root; // قابلیت مخفی است؛ داده‌ی زنجیره‌ها نگه داشته می‌شود
    root.append(h('button', { class: 'btn primary block', type: 'button', id: 'new-chain', 'aria-label': 'زنجیره‌ی جدید', title: 'زنجیره‌ی جدید', onclick: () => openChainNameSheet(null) }, icon('plus', 24)));
    if (!S.chains.length) root.append(emptyState('هنوز زنجیره‌ای نداری', 'یک زنجیره بساز و عادت‌ها یا بخشی از عادت‌ها را به ترتیب به آن اضافه کن؛ مثلاً زنجیره خواب: مسواک، وضو، سلام و صدقه.', null));
    const weak = new Set(C.chainsWithoutMalake(S).map((c) => c.id));
    C.chainPlanGaps(S).forEach((r) => root.append(h('div', { class: 'notice warn small', 'data-plan-gap': r.habitId }, planText(r))));
    if (S.chains.length > 1) root.append(chainSortBar());
    const manual = (S.settings.chainSort || 'manual') === 'manual';
    C.sortedChains(S).forEach((ch) => {
      const ci = S.chains.indexOf(ch);
      const card = h('section', { class: 'card chain-card stack', 'data-chain': ch.id },
        h('div', { class: 'habit-head' }, h('h3', {}, icon('chains', 18), ' ' + ch.name + (ch.time ? ' · ' + fa(ch.time) : '')),
          h('div', { class: 'row', style: 'gap:4px' }, manual && S.chains.length > 1 ? h('button', { class: 'btn sm icon-btn', type: 'button', 'aria-label': 'بالا بردن زنجیره', disabled: ci === 0, 'data-chain-up': ch.id, onclick: () => { C.moveChain(S, ch.id, -1); commit(); } }, '▲') : null, manual && S.chains.length > 1 ? h('button', { class: 'btn sm icon-btn', type: 'button', 'aria-label': 'پایین بردن زنجیره', disabled: ci === S.chains.length - 1, 'data-chain-down': ch.id, onclick: () => { C.moveChain(S, ch.id, 1); commit(); } }, '▼') : null, ibtn('pencil', 'تغییر نام', { attrs: { 'data-chain-rename': ch.id } }, () => openChainNameSheet(ch)), ibtn('trash', 'حذف زنجیره', { attrs: { 'data-chain-del': ch.id } }, () => openChainDeleteSheet(ch)))),
        weak.has(ch.id) ? h('div', { class: 'notice warn small' }, 'توصیه: هر زنجیره دست‌کم یک عادت «ملکه سازی» به‌عنوان محور لازم دارد (می‌تواند عادتی باشد که مستقیم در برنامه نیست).') : null,
        ch.steps.length ? h('ol', { class: 'cs-list edit' }, ch.steps.map((t, i) => h('li', { class: 'cs', 'data-step': t.id },
          h('span', { class: 'grow' }, stepText(t) + (C.habitById(S, t.habitId) && C.habitById(S, t.habitId).malake ? ' · ملکه' : '')),
          h('button', { class: 'btn sm icon-btn', type: 'button', 'aria-label': 'بالا', disabled: i === 0, 'data-up': t.id, onclick: () => { C.moveStep(S, ch.id, t.id, -1); commit(); } }, '▲'),
          h('button', { class: 'btn sm icon-btn', type: 'button', 'aria-label': 'پایین', disabled: i === ch.steps.length - 1, 'data-down': t.id, onclick: () => { C.moveStep(S, ch.id, t.id, 1); commit(); } }, '▼'),
          h('button', { class: 'btn sm icon-btn', type: 'button', 'aria-label': 'حذف مرحله', 'data-rm': t.id, onclick: () => { C.removeStep(S, ch.id, t.id); commit(); } }, '✕')))) : h('p', { class: 'small muted' }, 'هنوز مرحله‌ای نیست.'),
        h('button', { class: 'btn', type: 'button', 'data-add-step': ch.id, onclick: () => openStepSheet(ch) }, '+ افزودن مرحله به انتها'));
      root.append(card);
    });
    root.append(h('div', { class: 'notice small' }, 'قواعد: هر مرحله «انجام شد / نشد» دارد. عادت بدون واحد وقتی همه‌ی بخش‌هایش در زنجیره‌ها تیک خورد «لقمه کوچک» می‌گیرد. در عادت دارای واحد برای هر مرحله فقط عدد انجام‌شده را می‌نویسی و مجموع انجام‌شده‌ها با لقمه‌ها سنجیده می‌شود. اگر به لقمه‌ای نرسید، چیزی ثبت نمی‌شود تا خودت وارد کنی. عادت‌های سلبی در زنجیره نمی‌آیند و جدا ثبت می‌شوند. وسط زنجیره فعالیت بیگانه نیاید؛ افزودن به انتها آزاد است.'));
    return root;
  }

  function microChecklist(hb, date, today) {
    const n = hb.micros.length, k = hb.micros.filter((m) => C.microIsDone(S, date, m.id)).length;
    const lg = C.getLog(S, date, hb.id); const manual = lg && !lg.viaChain;
    return h('div', { class: 'stack micro-box', 'data-micro-box': hb.id },
      h('div', { class: 'row', style: 'justify-content:space-between' }, h('b', { class: 'small' }, '🧩 ریزلقمه‌ها'), h('span', { class: 'chip tabular' }, fa(k) + ' از ' + fa(n))),
      ...hb.micros.map((m) => {
        const on = C.microIsDone(S, date, m.id);
        return h('button', { class: 'micro-item' + (on ? ' on' : ''), type: 'button', 'aria-pressed': on ? 'true' : 'false', 'data-micro': m.id, onclick: safe(() => {
          const sl = JSON.stringify(S.logs), sm = JSON.stringify(S.microDone);
          C.setMicroDone(S, date, m.id, !on, today); buzz(12); commit();
          toast(on ? 'تیک برداشته شد' : 'ریزلقمه انجام شد', { label: 'برگردان', fn: safe(() => { S.logs = JSON.parse(sl); S.microDone = JSON.parse(sm); commit(); }) });
        }) }, (on ? '✓ ' : '○ ') + m.name + (m.amount ? ' · ' + m.amount : ''));
      }),
      h('div', { class: 'tiny muted' }, manual ? 'این عادت دستی ثبت شده (' + CFG.STATUS[lg.status].label + ') و با تیک‌ها تغییر نمی‌کند.' : 'همه ← لقمه کوچک · حداقل نصف ← ویژه · کمتر از نصف ← اضطراری'));
  }
  function habitLogCard(goal, date, today) {
    const unit = unitOf(goal.habitId);
    const log = C.getLog(S, date, goal.habitId);
    const rec = C.inRecovery(S, goal.habitId, date);
    const grid = h('div', { class: 'st-grid' }, (rec ? CFG.RECOVERY_ORDER : CFG.STATUS_ORDER).filter((code) => !(code === 'EMERGENCY' && goal.noEmergency)).map((code) => {
      const st = CFG.STATUS[code];
      const on = !!log && log.status === code;
      const hbx = C.habitById(S, goal.habitId); const am = code === 'SMALL' && hbx && hbx.micros && hbx.micros.length ? 'همه ریزلقمه‌ها' : st.goalField ? amountText(goal, unit, st.goalField) : '';
      return h('button', {
        class: 'st st-' + code + (on ? ' on' : '') + (on && ui.pulse === goal.habitId + '|' + date + '|' + code ? ' pulse' : ''), type: 'button', 'aria-pressed': on ? 'true' : 'false',
        onclick: safe(() => {
          const prev = log ? JSON.parse(JSON.stringify(log)) : null;
          const prevMicros = JSON.parse(JSON.stringify(S.microDone));
          const habitMicros = hbx && Array.isArray(hbx.micros) ? hbx.micros : [];
          // انتخاب «لقمه کوچک» برای عادتِ ریزلقمه‌دار یعنی تکمیل همه‌ی ریزلقمه‌ها.
          // برداشتن همان تیک نیز ریزلقمه‌های تکمیل‌شده‌ی همان روز را برمی‌گرداند.
          if (code === 'SMALL' && habitMicros.length) {
            const ids = new Set(habitMicros.map((m) => m.id));
            S.microDone = S.microDone.filter((d) => !(d.date === date && ids.has(d.microId)));
            if (!on) habitMicros.forEach((m) => S.microDone.push({ date: date, microId: m.id }));
          }
          if (on) C.clearLog(S, date, goal.habitId);
          else C.setLog(S, { date: date, habitId: goal.habitId, status: code }, today);
          if (!on) { ui.pulse = goal.habitId + '|' + date + '|' + code; setTimeout(() => { ui.pulse = null; }, 900); buzz(code === 'FAILED' ? [18, 40, 18] : 14); }
          commit();
          const nl = C.getLog(S, date, goal.habitId);
          if (nl && C.needsReason(S, nl)) openReasonSheet(date, goal.habitId, goal.name);
          else toast(on ? 'ثبت برداشته شد' : CFG.STATUS[code].label + ' ثبت شد', { label: 'برگردان', fn: safe(() => {
            S.logs = S.logs.filter((x) => !(x.date === date && x.habitId === goal.habitId));
            if (prev) S.logs.push(prev);
            S.microDone = prevMicros;
            commit(); buzz(10);
          }) });
        }),
      },
        h('span', { class: 'em', 'aria-hidden': 'true' }, st.emoji),
        h('span', { class: 'tt' }, st.label),
        h('span', { class: 'am' }, rec ? (code === 'RECOVERED' ? 'از فردا دوباره ثبت عادی' : 'هنوز در بازیابی') : (am || (code === 'FAILED' ? 'امروز نشد' : ' '))));
    }));
    const card = h('section', { class: 'card habit-card', 'data-habit-card': goal.habitId, 'aria-label': goal.name },
      h('div', { class: 'habit-head' }, h('h3', {}, goal.name), levelChip(goal.level)),
      (() => { const cs = C.chainsUnlocked(S) ? S.chains.filter((c) => c.active && c.steps.some((t) => t.habitId === goal.habitId)) : []; return cs.length ? h('div', { class: 'tiny chain-tag' }, icon('chains', 14), ' ' + cs.map((c) => c.name).join('، ')) : null; })(),
      rec ? h('div', { class: 'notice' }, 'این عادت در فاز بازیابی است. تا «پایان بازیابی» را نزنی، فقط همین دو گزینه را داری.') : null,
      grid);
    { const hbm = C.habitById(S, goal.habitId); if (hbm && hbm.micros && hbm.micros.length && !rec) card.insertBefore(microChecklist(hbm, date, today), grid); }
    if (log && CFG.REASON_STATUSES.indexOf(log.status) >= 0 && !C.isPaperDate(S, date)) {
      card.append(h('button', {
        class: 'btn sm reason-btn' + (C.needsReason(S, log) ? ' warn' : ''), type: 'button', 'data-reason': log.reason ? '1' : '0',
        onclick: () => openReasonSheet(date, goal.habitId, goal.name),
      }, log.reason ? 'دلیل: ' + log.reason : '⚠ دلیل ثبت نشده'));
    }
    if (log) {
      card.append(h('textarea', {
        class: 'note', rows: '1', placeholder: 'یادداشت (اختیاری)', maxlength: '500', 'aria-label': 'یادداشت ' + goal.name, value: log.note || '',
        onchange: safe((e) => { C.setNote(S, date, goal.habitId, e.target.value); Store.save(S); toast('یادداشت ذخیره شد'); }),
      }));
    }
    return card;
  }

  function openReasonSheet(date, habitId, name) {
    const l = C.getLog(S, date, habitId);
    if (!l) return;
    const st = CFG.STATUS[l.status];
    openSheet('دلیل ' + st.label + ' · ' + name, (api) => {
      const msg = h('p', { class: 'small muted', 'aria-live': 'polite' }, 'یکی را انتخاب کن؛ اگر الان نمی‌خواهی، «بعداً» را بزن.');
      const pick = (reason, text) => safe(() => { C.setReason(S, date, habitId, reason, text); commit(); api.close(); toast('دلیل ثبت شد'); });
      const ta = h('textarea', { class: 'note', rows: '2', maxlength: '500', placeholder: 'توضیح کوتاه', 'aria-label': 'توضیح سایر', hidden: true });
      const saveOther = h('button', { class: 'btn primary', type: 'button', id: 'reason-other-save', hidden: true, onclick: safe(() => { C.setReason(S, date, habitId, CFG.OTHER_REASON, ta.value); commit(); api.close(); toast('دلیل ثبت شد'); }) }, 'ثبت');
      const cnt = {}; S.logs.forEach((x) => { if (x.reason) cnt[x.reason] = (cnt[x.reason] || 0) + 1; });
      const freq = S.settings.reasons.filter((r) => cnt[r] > 0).sort((p, q) => cnt[q] - cnt[p]).slice(0, 3);
      const ordered = freq.concat(S.settings.reasons.filter((r) => freq.indexOf(r) < 0));
      const chips = ordered.map((r) => h('button', { class: 'btn' + (l.reason === r ? ' primary' : '') + (freq.indexOf(r) >= 0 ? ' freq' : ''), type: 'button', 'data-reason-chip': r, onclick: pick(r) }, r));
      chips.push(h('button', { class: 'btn' + (l.reason === CFG.OTHER_REASON ? ' primary' : ''), type: 'button', id: 'reason-other', onclick: () => { ta.hidden = false; saveOther.hidden = false; ta.value = l.reason === CFG.OTHER_REASON ? (l.note || '') : ''; ta.focus(); } }, CFG.OTHER_REASON));
      return h('div', { class: 'stack' }, msg, h('div', { class: 'chips-pick' }, chips), ta, saveOther,
        h('div', { class: 'actions' }, h('button', { class: 'btn ghost', type: 'button', id: 'reason-later', onclick: safe(() => { C.setReason(S, date, habitId, ''); commit(); api.close(); }) }, 'بعداً')));
    });
  }
  function openReasonsEditSheet() {
    openSheet('فهرست دلیل‌ها', (api) => {
      const ta = h('textarea', { class: 'input', rows: '8', id: 'reasons-text', 'aria-label': 'دلیل‌ها، هر خط یکی', value: S.settings.reasons.join('\n') });
      return h('div', { class: 'stack' },
        h('p', { class: 'small muted' }, 'هر خط یک دلیل. «سایر» همیشه آخر فهرست هست و لازم نیست بنویسی. حداکثر ۱۲ دلیل.'), ta,
        h('div', { class: 'actions' },
          h('button', { class: 'btn', type: 'button', onclick: api.close }, 'انصراف'),
          h('button', { class: 'btn primary', type: 'button', id: 'reasons-save', onclick: safe(() => { C.setReasons(S, ta.value.split('\n')); commit(); api.close(); toast('فهرست ذخیره شد'); }) }, 'ذخیره')));
    });
  }

  function openDayPicker(cyc, last) {
    openSheet('انتخاب روز', (api) => {
      const list = h('div', { class: 'day-pick' });
      for (let d = last; d >= cyc.startDate; d = C.addDays(d, -1)) {
        const p = C.dayProgress(S, cyc, d);
        const day = d;
        list.append(h('button', {
          class: 'btn' + (d === ui.date ? ' cur' : ''), type: 'button',
          onclick: () => { ui.date = day; api.close(); render(); },
        }, h('span', {}, C.formatJalali(d, { weekday: true })), h('span', { class: 'chip' }, fa(p.logged) + '/' + fa(p.total))));
      }
      return list;
    });
  }

  /* ------------------------- Screen: داشبورد ---------------------- */
  /* ------------------------- تحلیل و کارنامه ---------------------- */
  const sc100 = (v) => (v === null || v === undefined ? '—' : fa(Math.round(v * 100)));
  const pct100 = (v) => (v === null || v === undefined ? '—' : fa(Math.round(v * 100)) + '٪');
  function pts(n) {
    const a = Math.abs(Math.round(n)).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    return '\u2066' + (n < 0 ? '\u2212' : (n > 0 ? '+' : '')) + fa(a).replace(/,/g, '٬') + '\u2069';
  }
  function ptsPlain(n) { return fa(Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',')).replace(/,/g, '٬'); }

  // کارنامه به‌صورت تصویر PNG (برای اشتراک‌گذاری)
  async function reportImage(cyc, today) {
    try {
      const sc = C.cycleScore(S, cyc, today); const ics = C.cycleStats(S, cyc, today);
      const W = 1080, pad = 56, rowsH = sc.rows.reduce((s, r) => s + 150 + r.parts.length * 46, 0);
      const H = 330 + rowsH + 90;
      const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
      const x = cv.getContext('2d'); x.direction = 'rtl'; x.textAlign = 'right';
      const F = (w, s) => w + ' ' + s + 'px Vazirmatn, Tahoma, "DejaVu Sans", sans-serif';
      x.fillStyle = '#F3F5FA'; x.fillRect(0, 0, W, H);
      x.fillStyle = '#0F2E6E'; x.fillRect(0, 0, W, 250);
      x.fillStyle = '#FFFFFF'; x.font = F('700', 54); x.fillText('کارنامه دوره ' + fa(cyc.number), W - pad, 100);
      x.font = F('400', 32); x.fillText(C.formatJalali(today), W - pad, 158);
      x.font = F('700', 64); canvasScore(x, earnedOfMax(sc.pct, ics, cyc) || { e: 0, max: 100, loss: 0 }, pad, 150, '#FFFFFF', '#FF9AA0');
      let y = 300;
      sc.rows.forEach((r) => {
        const h2 = 150 + r.parts.length * 46 - 20;
        x.fillStyle = '#FFFFFF'; x.beginPath(); x.roundRect ? x.roundRect(pad - 20, y - 40, W - 2 * pad + 40, h2, 24) : x.rect(pad - 20, y - 40, W - 2 * pad + 40, h2); x.fill();
        x.fillStyle = '#151A2D'; x.font = F('700', 40); x.fillText(r.name, W - pad, y + 10);
        canvasScore(x, earnedOfMax(r.pct, ics, cyc) || { e: 0, max: 100, loss: 0 }, pad, y + 10, '#0F2E6E', '#B3282B');
        x.fillStyle = '#DCE1EC'; x.fillRect(pad, y + 34, W - 2 * pad, 16);
        x.fillStyle = '#2DB36E'; const bw = (W - 2 * pad) * (r.pct || 0); x.fillRect(W - pad - bw, y + 34, bw, 16);
        let yy = y + 100; x.font = F('400', 28);
        r.parts.forEach((p) => { x.fillStyle = p.lost > 0 ? '#AE282B' : '#566078'; x.fillText((p.lost > 0 ? '▾ ' : '✓ ') + p.label, W - pad, yy); x.textAlign = 'left'; x.fillText(fmtN(p.earned) + ' از ' + fa(p.max), pad, yy); x.textAlign = 'right'; yy += 46; });
        y += 150 + r.parts.length * 46;
      });
      x.fillStyle = '#566078'; x.font = F('400', 26); x.direction = 'ltr'; x.textAlign = 'center'; x.fillText('loqme v' + CFG.APP_VERSION, W / 2, H - 36);
      const blob = await new Promise((res) => cv.toBlob(res, 'image/png'));
      const name = fileName('report-cycle-' + cyc.number, 'png');
      try {
        const f = new File([blob], name, { type: 'image/png' });
        if (navigator.canShare && navigator.canShare({ files: [f] })) { await navigator.share({ files: [f], title: 'کارنامه' }); return; }
      } catch (e) { if (e && e.name === 'AbortError') return; }
      let dl = null; try { dl = window.claude && window.claude.use ? await window.claude.use('downloads') : null; } catch (e) { dl = null; }
      if (dl) { try { await dl.save({ filename: name, data: blob }); toast('تصویر ذخیره شد'); return; } catch (e) { if (e && e.code === 'declined') return; } }
      const url = cv.toDataURL('image/png');
      openSheet('تصویر کارنامه', () => h('div', { class: 'stack' }, h('p', { class: 'small muted' }, 'انگشتت را روی تصویر نگه دار و «ذخیره‌ی تصویر» را بزن.'), h('img', { src: url, alt: 'کارنامه', style: 'width:100%;border-radius:12px', id: 'report-img' })));
    } catch (e) { toast('ساخت تصویر ممکن نشد؛ دوباره امتحان کن یا گزارش را به‌صورت متن کپی کن.'); }
  }
  function reportBody(cyc, today) {
    const sc = C.cycleScore(S, cyc, today);
    const active = cyc.status === 'ACTIVE';
    const rcs = C.cycleStats(S, cyc, today);
    const out = [];
    out.push(h('div', { class: 'card stack', style: 'gap:8px' },
      h('div', { class: 'big-line' }, h('h2', {}, 'کارنامه دوره ' + fa(cyc.number)), h('span', { class: 'pct tabular' }, scoreEl(earnedOfMax(sc.pct, rcs, cyc)))),
      h('div', { class: 'small muted' }, (active ? 'تا امروز · ' : '') + 'میانگین امتیاز عادت‌ها؛ هر عادت از ۱۰۰ و بر پایه‌ی سطح خودش'),
      h('div', { class: 'meter', role: 'img', 'aria-label': 'امتیاز ' + sc100(sc.pct) + ' از ۱۰۰' }, h('i', { class: 'fill', style: 'width:' + Math.round((sc.pct || 0) * 100) + '%' })),
      sc.sameDayRate === null ? null : h('details', { class: 'small', id: 'sameday-rate' }, h('summary', {}, 'انضباط ثبت'), h('div', { class: 'muted', style: 'margin-top:6px' }, 'نرخ ثبت هم‌روز: ', h('b', { class: 'tabular' }, pct100(sc.sameDayRate)), ' (' + fa(sc.onTimeLive) + ' از ' + fa(sc.loggedLive) + ' ثبت)')),
      h('div', { class: 'row' }, h('button', { class: 'btn sm', type: 'button', id: 'img-btn', onclick: () => reportImage(cyc, today) }, icon('image', 18), 'تصویر کارنامه'), h('button', { class: 'btn sm', type: 'button', id: 'csv-btn', onclick: exportCSV }, 'خروجی CSV همه ثبت‌ها'))));
    const ins = C.analysisInsights(S, cyc, today);
    if (ins.length) out.push(h('section', { class: 'card stack', id: 'insights' }, h('h2', {}, 'نکته‌های خودکار'), ins.map((t) => h('p', { class: 'small' }, '• ' + t))));
    if (!sc.rows.length) out.push(h('div', { class: 'notice' }, 'عادت فعالی در این دوره نیست.'));
    sc.rows.forEach((r) => {
      out.push(h('section', { class: 'card stat-card', 'aria-label': r.name },
        h('div', { class: 'big-line' },
          h('div', { class: 'row' }, h('h3', {}, r.name), levelChip(r.level)),
          h('span', { class: 'pct tabular' }, scoreEl(earnedOfMax(r.pct, rcs, cyc)))),
        h('div', { class: 'meter', role: 'img', 'aria-label': 'امتیاز ' + r.name + ' ' + sc100(r.pct) }, h('i', { class: 'fill', style: 'width:' + Math.round((r.pct || 0) * 100) + '%' })),
        r.parts.map((p) => h('div', { class: 'row small', style: 'justify-content:space-between' }, h('span', { class: p.lost > 0 ? '' : 'muted' }, (p.lost > 0 ? '▾ ' : '✓ ') + p.label), h('b', { class: 'tabular' }, fmtN(p.earned) + ' از ' + fa(p.max)))),
        r.analysisExempt ? h('div', { class: 'tiny muted' }, 'تحلیل ۱۰ روزه برای این دوره حساب نمی‌شود (دوره پیش از این ویژگی).') : null,
        r.days.some((d) => d.paper) ? h('div', { class: 'tiny muted' }, fa(r.days.filter((d) => d.paper).length) + ' روز از سوابق کاغذی است و در ثبت منظم حساب نمی‌شود.') : null));
    });
    return out;
  }

  function openReportSheet(cycleId) {
    const cyc = S.cycles.find((c) => c.id === cycleId);
    if (!cyc) return;
    openSheet('کارنامه دوره ' + fa(cyc.number), (api) => h('div', { class: 'stack' }, reportBody(cyc, C.todayISO()),
      h('div', { class: 'actions' }, h('button', { class: 'btn', type: 'button', onclick: api.close }, 'بستن'))));
  }

  function barChart(items, label, noWeak) {
    const valid = items.filter((x) => x.pct !== null);
    const weak = valid.length >= 2 ? valid.reduce((a, b) => (b.pct < a.pct ? b : a)) : null;
    const best = valid.length >= 2 ? valid.reduce((a, b) => (b.pct > a.pct ? b : a)) : null;
    const showWeak = !noWeak && weak && best && best.pct - weak.pct >= 0.1;
    const chart = h('div', { class: 'chart', role: 'img', 'aria-label': label + ': ' + items.map((x) => x.label + ' ' + pct100(x.pct)).join('، ') },
      items.map((x) => h('div', { class: 'col' + (showWeak && x === weak ? ' weak' : '') },
        h('span', { class: 'v tabular' }, pct100(x.pct)),
        h('div', { class: 'barwrap' }, h('div', { class: 'bar', style: 'height:' + (x.pct === null ? 0 : Math.max(3, Math.round(x.pct * 100))) + '%' })),
        h('span', { class: 'l' }, x.label),
        x.sub ? h('span', { class: 'tiny muted' }, x.sub) : null)));
    return { chart: chart, weak: showWeak ? weak : null };
  }

  // ===================== تحلیل ۱۰ روزه =====================
  const BLOCK_NAMES = ['اول', 'دوم', 'سوم', 'چهارم', 'پنجم', 'ششم', 'هفتم', 'هشتم', 'نهم', 'دهم'];
  const blockName = (n) => 'تحلیل ۱۰ روزه ' + (BLOCK_NAMES[n - 1] || fa(n));
  function analysisSeconds() { return typeof window.__loqmeAnalysisSeconds === 'number' ? window.__loqmeAnalysisSeconds : CFG.ANALYSIS_SECONDS; }
  // ۱۵ ثانیه پایه + ۱۵ ثانیه برای هر هشدار فعال (ویژه/اضطراری زودهنگام، ویژه/اضطراری بیش از حد)
  function analysisSecondsFor(flags) {
    if (typeof window.__loqmeAnalysisSeconds === 'number') return window.__loqmeAnalysisSeconds;
    const n = flags ? Object.keys(flags).filter((k) => flags[k]).length : 0;
    return CFG.ANALYSIS_SECONDS + n * CFG.ANALYSIS_EXTRA_SECONDS;
  }
  let sheetCleanup = null;
  // پیشنهاد بر پایه‌ی دلیل‌های پرتکرار و هشدارها
  const ADVICE = [
    ['وقت', 'لقمه کوچک را کوتاه‌تر کن یا زمان ثابتی در روز (مثلاً قبل از خواب) برایش کنار بگذار.'],
    ['خستگی', 'عادت را به ساعتی ببر که انرژی بیشتری داری و لقمه اضطراری را سبک و آماده نگه دار.'],
    ['حوصل', 'شروع را به دو دقیقه برسان و لقمه ویژه را جذاب‌تر یا ساده‌تر کن.'],
    ['فراموش', 'عادت را کنار یک کار ثابت روزانه بگذار و یک یادآور برایش بساز.'],
    ['مسافرت', 'برای روزهای مسافرت یا مهمانی از قبل یک لقمه اضطراری خیلی سبک تعیین کن.'],
    ['بیمار', 'در روزهای بیماری به لقمه اضطراری قناعت کن و فشار نیاور.'],
    ['ناگهان', 'یک جای ثابت در برنامه‌ات برای عادت رزرو کن و لقمه اضطراری را همیشه آماده داشته باش.'],
  ];
  function advice(cur) {
    const tips = [];
    const all = [].concat(cur.reasons.FAILED, cur.reasons.SPECIAL, cur.reasons.EMERGENCY).reduce((m, r) => { m[r.reason] = (m[r.reason] || 0) + r.count; return m; }, {});
    const top = Object.keys(all).sort((x, y) => all[y] - all[x])[0];
    if (top) { const hit = ADVICE.find((t) => top.indexOf(t[0]) >= 0); tips.push(hit ? 'دلیل پرتکرار «' + top + '» است: ' + hit[1] : 'دلیل پرتکرار «' + top + '» است؛ برای آن یک لقمه ساده‌تر یا زمان بهتری پیدا کن.'); }
    if (cur.flags.excessSpecial) tips.push('لقمه ویژه از ۷ بار بیشتر شده؛ شاید لقمه کوچک برایت سنگین است و باید سبک‌ترش کنی.');
    if (cur.flags.excessEmergency) tips.push('لقمه اضطراری بیش از یک بار آمده؛ بررسی کن چه چیزی روزهای سخت را می‌سازد.');
    if (cur.counts.FAILED) tips.push('بعد از هر شکست، فردا همان ساعت دوباره شروع کن و لقمه اضطراری را تمرین کن.');
    if (!tips.length) tips.push('تا اینجا عالی پیش رفته‌ای؛ همین ریتم را نگه دار.');
    return h('div', { class: 'notice', id: 'ten-advice' }, h('b', {}, 'پیشنهاد'), tips.map((t) => h('p', { class: 'small' }, '• ' + t)));
  }
  function openTenSheet(cyc, blockNo, habitId, today) {
    const a = C.tenDayAnalysis(S, cyc, habitId, blockNo, today);
    if (!a) return;
    const earnable = cyc.status === 'ACTIVE' && cyc.analysisExempt !== true && !a.exempt && a.available && !a.done;
    openSheet(blockName(blockNo) + ' · ' + a.name, (api) => {
      const secs = analysisSecondsFor(a.current.flags); const nFlags = Object.keys(a.current.flags).filter((k) => a.current.flags[k]).length;
      const timer = h('div', { class: 'notice', id: 'ten-timer', role: 'timer', 'aria-live': 'off' });
      const bar = h('div', { class: 'meter' }, h('i', { class: 'fill', style: 'width:0%' }));
      let left = secs, iv = null, finished = false;
      const paint = () => {
        timer.firstChild && timer.replaceChildren();
        timer.append(h('b', {}, 'شمارش معکوس: ' + fa(left) + ' ثانیه'), h('div', { class: 'tiny muted' }, 'تا پایان شمارش همین‌جا بمان؛ اگر خارج شوی، دوباره از اول شروع می‌شود.'));
        if (nFlags) timer.append(h('div', { class: 'tiny muted', id: 'ten-extra' }, fa(CFG.ANALYSIS_SECONDS) + ' ثانیه پایه + ' + fa(nFlags * CFG.ANALYSIS_EXTRA_SECONDS) + ' ثانیه برای ' + fa(nFlags) + ' هشدار'));
        bar.firstChild.style.width = (((secs - left) / secs) * 100) + '%';
      };
      const stop = () => { if (iv) { clearInterval(iv); iv = null; } };
      const run = () => {
        stop(); left = secs; paint();
        iv = setInterval(() => {
          left -= 1;
          if (left <= 0) {
            stop(); finished = true;
            try { C.setAnalysisDone(S, cyc.id, blockNo, habitId, C.todayISO()); commit(); } catch (e) { timer.textContent = e.message; return; }
            timer.replaceChildren(h('b', {}, '✓ امتیاز این تحلیل ثبت شد.'));
            timer.id = 'ten-timer'; timer.classList.add('ok'); bar.firstChild.style.width = '100%';
            toast('امتیاز تحلیل ثبت شد');
          } else paint();
        }, 1000);
      };
      const onVis = () => { if (finished || !earnable) return; if (document.hidden) { stop(); left = secs; timer.replaceChildren(h('b', {}, 'از صفحه خارج شدی؛ با برگشتن، شمارش از اول شروع می‌شود.')); } else run(); };
      if (earnable) { document.addEventListener('visibilitychange', onVis); run(); }
      sheetCleanup = () => { stop(); document.removeEventListener('visibilitychange', onVis); };
      const cnt = (o, k) => (o ? fmtN(o[k]) : '—');
      const cur = a.current, pv = a.previous ? a.previous.data : null, av = a.average;
      const rowsC = [['🟢 لقمه کوچک', 'SMALL'], ['🟡 لقمه ویژه', 'SPECIAL'], ['🟠 لقمه اضطراری', 'EMERGENCY'], ['🔴 شکست', 'FAILED']];
      const yn = (v) => (v === null || v === undefined ? '—' : v ? 'بله' : 'خیر');
      const flagRows = [['لقمه ویژه زودهنگام', 'earlySpecial'], ['لقمه اضطراری زودهنگام', 'earlyEmergency'], ['لقمه ویژه بیش از حد', 'excessSpecial'], ['لقمه اضطراری بیش از حد', 'excessEmergency']];
      const reasonBlock = (st, title) => h('div', { class: 'stack', style: 'gap:4px' }, h('b', { class: 'small' }, title),
        cur.reasons[st].length ? cur.reasons[st].slice(0, 4).map((r) => h('div', { class: 'small row', style: 'justify-content:space-between' }, h('span', {}, r.reason), h('b', { class: 'tabular' }, fa(r.count) + ' بار'))) : h('div', { class: 'tiny muted' }, 'موردی نیست'));
      return h('div', { class: 'stack', id: 'ten-sheet' },
        h('p', { class: 'small muted' }, 'از روز ۱ تا روز ' + fa(a.day) + ' دوره ' + fa(cyc.number) + (a.scoreAtDay !== null ? ' · امتیاز تا آن روز: ' + sc100(a.scoreAtDay / 100) + ' از ۱۰۰' : '')),
        a.done ? h('div', { class: 'notice ok', id: 'ten-done' }, '✓ این تحلیل را انجام داده‌ای (' + C.formatJalali(a.done.date) + ').')
          : earnable ? h('div', { class: 'stack', style: 'gap:6px' }, timer, bar)
            : h('div', { class: 'notice' }, (cyc.analysisExempt === true || a.exempt) ? 'این تحلیل مربوط به پیش از افزوده‌شدن تحلیل‌هاست؛ امتیازی برایش حساب نمی‌شود.' : cyc.status !== 'ACTIVE' ? 'دوره تمام شده؛ فقط می‌توانی ببینی.' : 'هنوز به روز ' + fa(a.day) + ' نرسیده‌ای.'),
        h('div', { class: 'grid-wrap' }, h('table', { class: 'grid-table' },
          h('thead', {}, h('tr', {}, h('th', {}, 'تعداد'), h('th', {}, 'جاری'), h('th', {}, a.previous ? 'دوره ' + fa(a.previous.number) : 'قبلی'), h('th', {}, 'میانگین'))),
          h('tbody', {}, rowsC.map((r) => h('tr', {}, h('th', {}, r[0]), h('td', { class: 'tabular' }, cnt(cur.counts, r[1])), h('td', { class: 'tabular' }, pv ? cnt(pv.counts, r[1]) : '—'), h('td', { class: 'tabular' }, av ? fmtN(av[r[1]]) : '—')))))),
        h('div', { class: 'grid-wrap' }, h('table', { class: 'grid-table' },
          h('thead', {}, h('tr', {}, h('th', {}, 'هشدار'), h('th', {}, 'جاری'), h('th', {}, a.previous ? 'دوره ' + fa(a.previous.number) : 'قبلی'), h('th', {}, 'میانگین'))),
          h('tbody', {}, flagRows.map((r) => h('tr', {}, h('th', {}, r[0]), h('td', {}, yn(cur.flags[r[1]])), h('td', {}, pv ? yn(pv.flags[r[1]]) : '—'), h('td', { class: 'tabular' }, av ? yn(av.flagCounts[r[1]] * 2 >= av.count) : '—')))))),
        h('p', { class: 'tiny muted' }, '«زودهنگام» بر پایه‌ی ۱۰ روز اول است. «میانگین»: در تعداد لقمه‌ها، میانگین ' + (av ? fa(av.count) : '۰') + ' دوره‌ی قبلی تا همین روز؛ در هشدارها، «بله» یعنی آن هشدار در نیمی از دوره‌های قبلی یا بیشتر پیش آمده بود.'),
        reasonBlock('FAILED', 'دلیل‌های شکست'), reasonBlock('SPECIAL', 'دلیل‌های لقمه ویژه'), reasonBlock('EMERGENCY', 'دلیل‌های لقمه اضطراری'),
        cur.pending ? h('p', { class: 'tiny muted' }, fa(cur.pending) + ' ثبت هنوز دلیل ندارد.') : null,
        advice(cur),
        h('div', { class: 'actions' }, h('button', { class: 'btn', type: 'button', id: 'ten-close', onclick: api.close }, 'بستن')));
    });
  }
  function tenView(cyc, today) {
    const ov = C.analysisOverview(S, cyc, today);
    const exempt = cyc.analysisExempt === true;
    const out = [h('section', { class: 'card stack', id: 'ten-intro' }, h('h2', {}, 'تحلیل‌های ۱۰ روزه'),
      h('p', { class: 'small muted' }, 'بعد از هر ۱۰ روز از شروع دوره، تحلیل هر عادت (از روز اول تا همان روز) آماده می‌شود. برای گرفتن امتیاز، روی عادت بزن و ' + fa(analysisSeconds()) + ' ثانیه در صفحه‌ی تحلیل بمان (برای هر هشدار فعال، ' + fa(CFG.ANALYSIS_EXTRA_SECONDS) + ' ثانیه اضافه می‌شود)؛ اگر پیش از پایان خارج شوی، شمارش از نو شروع می‌شود.'),
      exempt ? h('p', { class: 'tiny muted' }, 'این دوره پیش از افزوده‌شدن تحلیل‌ها ساخته شده؛ امتیازی برایش حساب نمی‌شود ولی تحلیل‌ها را می‌توانی ببینی.') : null)];
    ov.forEach((b) => {
      out.push(h('section', { class: 'card stack', id: 'ten-block-' + b.block, 'data-ten': String(b.block) },
        h('div', { class: 'row', style: 'justify-content:space-between' }, h('h3', {}, blockName(b.block)), h('span', { class: 'chip' }, 'تا روز ' + fa(b.day) + (b.exempt && !exempt ? ' · بدون امتیاز' : ''))),
        b.available ? b.habits.map((x) => h('div', { class: 'row', style: 'justify-content:space-between' },
          h('span', {}, (x.done ? '✓ ' : '○ ') + x.name),
          h('button', { class: 'btn sm' + (x.done || exempt || b.exempt || cyc.status !== 'ACTIVE' ? '' : ' primary'), type: 'button', 'data-ten-open': b.block + ':' + x.habitId, onclick: () => openTenSheet(cyc, b.block, x.habitId, today) }, x.done ? 'مرور' : (cyc.status === 'ACTIVE' && !exempt && !b.exempt ? 'تحلیل' : 'مشاهده'))))
          : h('p', { class: 'small muted' }, 'تحلیل روز ' + fa(b.openDay) + ' دوره باز می‌شود.')));
    });
    return out;
  }

  // ===================== تحلیل (v3): خلاصه، مقایسه، منحنی سه‌خطی =====================
  function svgEl(tag, attrs, kids) {
    const e = document.createElementNS('http://www.w3.org/2000/svg', tag);
    Object.keys(attrs || {}).forEach((k) => e.setAttribute(k, attrs[k]));
    (kids || []).forEach((c) => e.appendChild(c));
    return e;
  }
  function helpTip(text) { return h('details', { class: 'help' }, h('summary', { 'aria-label': 'توضیح' }, '؟'), h('p', { class: 'tiny muted' }, text)); }
  function fold(sec, title) {
    const d = h('details', { class: 'card stack fold', id: sec.id });
    d.append(h('summary', {}, title));
    Array.from(sec.childNodes).filter((n) => n.tagName !== 'H2').forEach((n) => d.append(n));
    return d;
  }
  const fmtN = (x) => (x === null || x === undefined ? '—' : C.fmtNum(Math.round(x * 10) / 10));
  function deltaTag(a, b, lowerBetter, isPct) {
    if (a === null || a === undefined || b === null || b === undefined) return h('span', { class: 'delta flat' }, '—');
    const d = isPct ? Math.round((a - b) * 100) : Math.round((a - b) * 10) / 10;
    if (!d) return h('span', { class: 'delta flat' }, '＝');
    const good = lowerBetter ? d < 0 : d > 0;
    return h('span', { class: 'delta ' + (good ? 'good' : 'bad') }, (d > 0 ? '▲ ' : '▼ ') + fmtN(Math.abs(d)) + (isPct ? '٪' : ''));
  }
  function curveChart(set, hid) {
    const W = 340, H = 196, pl = 38, pr = 10, pt = 12, pb = 26, pw = W - pl - pr, ph = H - pt - pb;
    const L = Math.max(2, set.len);
    const all = [].concat(set.avg, set.current ? set.current.pts : [], set.previous ? set.previous.pts : []).filter((v) => v !== null && v !== undefined);
    const lo = all.length ? Math.max(0, Math.floor((Math.min.apply(null, all) - 0.05) * 10) / 10) : 0;
    const X = (i) => W - pr - (i / (L - 1)) * pw;
    const Y = (v) => pt + (1 - (v - lo) / Math.max(0.1, 1 - lo)) * ph;
    const path = (arr) => { let d = '', pen = false; arr.forEach((v, i) => { if (v === null || v === undefined) { pen = false; return; } d += (pen ? 'L' : 'M') + X(i).toFixed(1) + ' ' + Y(v).toFixed(1) + ' '; pen = true; }); return d; };
    const svg = svgEl('svg', { viewBox: '0 0 ' + W + ' ' + H, class: 'curve', role: 'img', 'aria-label': 'نمودار سه‌خطی امتیاز تجمعی: دوره جاری، دوره قبل، میانگین همه دوره‌ها' });
    [lo, (lo + 1) / 2, 1].forEach((v) => {
      svg.appendChild(svgEl('line', { x1: pl, x2: W - pr, y1: Y(v), y2: Y(v), class: 'grid' }));
      const t = svgEl('text', { x: pl - 5, y: Y(v) + 4, 'text-anchor': 'end', class: 'ax' }); t.textContent = fa(Math.round(v * 100)) + '٪'; svg.appendChild(t);
    });
    const ticks = [1, 10, 20, 30, 40].filter((d) => d <= L); if (ticks[ticks.length - 1] !== L && L - ticks[ticks.length - 1] >= 4) ticks.push(L);
    ticks.forEach((d) => { const t = svgEl('text', { x: X(d - 1), y: H - 7, 'text-anchor': 'middle', class: 'ax' }); t.textContent = fa(d); svg.appendChild(t); });
    svg.appendChild(svgEl('path', { d: path(set.avg), class: 'ln avg' }));
    if (set.previous) svg.appendChild(svgEl('path', { d: path(set.previous.pts), class: 'ln prev' }));
    if (set.current) svg.appendChild(svgEl('path', { d: path(set.current.pts), class: 'ln cur' }));
    const marker = svgEl('line', { x1: 0, x2: 0, y1: pt, y2: pt + ph, class: 'mk' }); svg.appendChild(marker);
    const dots = { cur: svgEl('circle', { r: 4, class: 'dot cur' }), prev: svgEl('circle', { r: 3.5, class: 'dot prev' }), avg: svgEl('circle', { r: 3.5, class: 'dot avg' }) };
    Object.keys(dots).forEach((k) => svg.appendChild(dots[k]));
    const read = h('div', { class: 'small', id: 'curve-read', 'aria-live': 'polite' });
    const val = (arr, day) => (arr && day - 1 < arr.length ? arr[day - 1] : null);
    const upd = (day) => {
      const i = day - 1;
      const c = set.current ? val(set.current.pts, day) : null, p = set.previous ? val(set.previous.pts, day) : null, a = val(set.avg, day);
      marker.setAttribute('x1', X(i)); marker.setAttribute('x2', X(i));
      [['cur', c], ['prev', p], ['avg', a]].forEach((x) => { const d = dots[x[0]]; if (x[1] === null || x[1] === undefined) d.setAttribute('visibility', 'hidden'); else { d.setAttribute('visibility', 'visible'); d.setAttribute('cx', X(i)); d.setAttribute('cy', Y(x[1])); } });
      read.replaceChildren(h('b', {}, 'تا روز ' + fa(day) + ':  '), 'جاری ' + (c === null ? '—' : pct100(c)) + ' · قبلی ' + (p === null ? '—' : pct100(p)) + ' · میانگین ' + (a === null ? '—' : pct100(a)));
    };
    const start = set.current ? Math.max(1, Math.min(L, set.current.n)) : 1;
    const slider = h('input', { type: 'range', id: 'curve-day', min: '1', max: String(L), value: String(start), 'aria-label': 'روز دوره', oninput: (e) => upd(Number(e.target.value)) });
    upd(start);
    const lg = (cls, txt) => h('span', { class: 'lg' }, (() => { const s = svgEl('svg', { viewBox: '0 0 28 8', width: '28', height: '8', 'aria-hidden': 'true' }); s.appendChild(svgEl('line', { x1: 1, x2: 27, y1: 4, y2: 4, class: 'ln ' + cls })); return s; })(), txt);
    return h('section', { class: 'card stack', id: 'curve-chart' },
      h('div', { class: 'row', style: 'justify-content:space-between' }, h('h2', {}, 'روند امتیاز'), helpTip('هر نقطه، امتیاز از روز اول تا همان روز است (امتیاز کسب‌شده ÷ امتیاز قابل‌کسب). محور افقی روز دوره است، پس سه خط را هم‌روز با هم مقایسه می‌کنی. نوار پایین را بکش تا یک روز را ببینی.')),
      h('div', { class: 'row legend', style: 'flex-wrap:wrap' }, lg('cur', 'دوره جاری'), set.previous ? lg('prev', 'دوره قبل (' + fa(set.previous.number) + ')') : null, lg('avg', 'میانگین همه دوره‌ها')),
      svg, slider, read,
      set.previous ? null : h('p', { class: 'tiny muted' }, 'هنوز دوره‌ی قبلی ندارم؛ بعد از پایان این دوره، خط دوم هم ظاهر می‌شود.'));
  }
  function anSummaryData(cyc, today, hid, set) {
    const cmp = C.compareAt(set);
    const ha = C.habitAnalysis(S, [cyc], today).filter((x) => !hid || x.habitId === hid);
    const W = CFG.WARN, SC = CFG.SCORE.WARN;
    const risks = [];
    C.cycleWarnings(S, cyc, today).filter((w) => w.level === 'red' && (!hid || w.habitId === hid)).forEach((w) => risks.push({ lvl: 'red', text: '«' + w.name + '»: ' + w.title + ' (' + fa(Math.abs(SC[w.kind] || 0)) + ' امتیاز جریمه)' }));
    ha.forEach((x) => {
      const sp = x.counts.SPECIAL, em = x.counts.EMERGENCY;
      if (sp === W.excessSpecial) risks.push({ lvl: 'yellow', text: '«' + x.name + '»: سقف لقمه ویژه (' + fa(W.excessSpecial) + ') پر شده؛ لقمه ویژه‌ی بعدی هشدار قرمز و ' + fa(Math.abs(SC.SPECIAL_EXCESS)) + ' امتیاز جریمه دارد.' });
      else if (sp === W.excessSpecial - 1) risks.push({ lvl: 'yellow', text: '«' + x.name + '»: فقط یک لقمه ویژه تا سقف مجاز مانده است.' });
      if (em === W.excessEmergency) risks.push({ lvl: 'yellow', text: '«' + x.name + '»: یک لقمه اضطراری مصرف شده؛ مورد بعدی هشدار قرمز و ' + fa(Math.abs(SC.EMERGENCY_EXCESS)) + ' امتیاز جریمه دارد.' });
      if (x.recoveryOngoing) risks.push({ lvl: 'yellow', text: '«' + x.name + '»: در فاز بازیابی است.' });
    });
    const wq = C.weekdayQuality(S, [cyc], hid, today).filter((o) => o.pct !== null && o.days >= 3);
    const worstDay = wq.length >= 2 ? wq.reduce((a, b) => (b.pct < a.pct ? b : a)) : null;
    const bestDay = wq.length >= 2 ? wq.reduce((a, b) => (b.pct > a.pct ? b : a)) : null;
    const weekday = worstDay && bestDay && bestDay.pct - worstDay.pct >= 0.1 ? { worst: worstDay, best: bestDay } : null;
    const valid = ha.filter((x) => x.pct !== null);
    return { cmp: cmp, ha: ha, risks: risks, weekday: weekday, best: valid.length >= 2 ? valid[0] : null, worst: valid.length >= 2 ? valid[valid.length - 1] : null, proj: C.projectEnd(set.current), reasons: C.reasonStats(S, [cyc]) };
  }
  // خلاصه‌ی پایان دوره (فقط برای دوره‌های تمام‌شده): نمره، مجموع لقمه‌ها و یک پیشنهاد ساده برای دوره‌ی بعد
  function endCard(cyc, d) {
    const lines = [];
    const c = d.cmp;
    if (c && c.current.pct !== null) {
      lines.push('امتیاز نهایی دوره: ' + pct100(c.current.pct) + '.');
      if (c.previous && c.previous.pct !== null) {
        const x = Math.round((c.current.pct - c.previous.pct) * 100);
        lines.push(x >= 2 ? 'نسبت به دوره‌ی قبل ' + fa(x) + '٪ بهتر شدی.' : x <= -2 ? 'نسبت به دوره‌ی قبل ' + fa(-x) + '٪ کمتر شد.' : 'تقریباً هم‌سطح دوره‌ی قبل بود.');
      }
    }
    const tot = { SMALL: 0, SPECIAL: 0, EMERGENCY: 0, FAILED: 0 };
    d.ha.forEach((x) => { tot.SMALL += x.counts.SMALL || 0; tot.SPECIAL += x.counts.SPECIAL || 0; tot.EMERGENCY += x.counts.EMERGENCY || 0; tot.FAILED += x.failures || 0; });
    lines.push('مجموع: ' + fa(tot.SMALL) + ' لقمه کوچک، ' + fa(tot.SPECIAL) + ' ویژه، ' + fa(tot.EMERGENCY) + ' اضطراری و ' + fa(tot.FAILED) + ' شکست.');
    // پیشنهاد برای دوره‌ی بعد (فقط یک جمله؛ چیزی خودکار عوض نمی‌شود)
    const W = CFG.WARN;
    const failed = d.ha.filter((x) => x.failures > 0)[0];
    const heavy = d.ha.filter((x) => x.counts.SPECIAL > W.excessSpecial || x.counts.EMERGENCY > W.excessEmergency)[0];
    let tip;
    if (failed) tip = 'برای «' + failed.name + '» که شکست داشت، در دوره‌ی بعد لقمه‌ی کوچکش را سبک‌تر کن یا روی ساعت ثابتی برایش بگذار.';
    else if (heavy) tip = 'لقمه ویژه یا اضطراری «' + heavy.name + '» زیاد مصرف شد؛ لقمه‌ی کوچکش را کمی سبک‌تر کن تا کمتر به آن‌ها نیاز پیدا کنی.';
    else if (d.weekday) tip = 'روز «' + d.weekday.worst.label + '» ضعیف‌ترین روزت بود؛ برایش برنامه‌ی ساده‌تر یا یادآور بگذار.';
    else if (d.worst && d.worst.pct < 0.8) tip = 'عادت «' + d.worst.name + '» ضعیف‌ترین بود؛ در دوره‌ی بعد روی همین یکی تمرکز کن.';
    else tip = 'دوره‌ی خوبی بود. اگر بدون شکست و بدون مصرف بیش‌ازحد گذشت، می‌توانی لقمه‌ی یکی از عادت‌ها را کمی بزرگ‌تر کنی.';
    return h('section', { class: 'card stack', id: 'end-summary' },
      h('h2', {}, 'خلاصه‌ی پایان دوره ' + fa(cyc.number)),
      h('ul', { class: 'slist' }, lines.map((t) => h('li', {}, t))),
      h('div', { class: 'notice' }, h('b', {}, 'پیشنهاد برای دوره‌ی بعد: '), tip));
  }
  function smartCard(cyc, d, hid) {
    const lines = [];
    const c = d.cmp;
    if (c && c.current.pct !== null) {
      lines.push('امتیاز تا روز ' + fa(c.day) + ': ' + pct100(c.current.pct) + '.');
      if (c.previous && c.previous.pct !== null) {
        const x = Math.round((c.current.pct - c.previous.pct) * 100);
        lines.push(x >= 2 ? 'نسبت به همین روز دوره‌ی قبل ' + fa(x) + '٪ جلوتری. 👏' : x <= -2 ? 'نسبت به همین روز دوره‌ی قبل ' + fa(-x) + '٪ عقب‌تری؛ هنوز می‌شود جبران کرد.' : 'تقریباً هم‌سطح همین روز دوره‌ی قبل هستی.');
      } else lines.push('این اولین دوره‌ی توست؛ از دوره‌ی بعد، مقایسه با دوره‌ی قبل فعال می‌شود.');
    }
    if (!hid && d.best && d.worst && d.best.pct - d.worst.pct >= 0.03) lines.push('قوی‌ترین عادتت «' + d.best.name + '» (' + pct100(d.best.pct) + ') و ضعیف‌ترینت «' + d.worst.name + '» (' + pct100(d.worst.pct) + ') است.');
    if (d.weekday) lines.push('کم‌کیفیت‌ترین روز هفته‌ات «' + d.weekday.worst.label + '» (' + pct100(d.weekday.worst.pct) + ') و بهترینش «' + d.weekday.best.label + '» است.');
    const topReason = d.reasons.list[0];
    if (topReason && d.reasons.total >= 3) lines.push('پرتکرارترین دلیل لقمه‌ی ویژه، اضطراری یا شکست: «' + topReason.reason + '» (' + fa(topReason.count) + ' بار).');
    const tip = d.risks[0] ? d.risks[0].text : d.proj ? 'با روند ۷ روز اخیر، پایان دوره حدود ' + pct100(d.proj.final) + ' می‌شود (پیش‌بینی ساده).' : 'خطر مشخصی دیده نمی‌شود؛ همین‌طور ادامه بده.';
    return h('section', { class: 'card stack', id: 'smart-summary' },
      h('h2', {}, 'خلاصه‌ی هوشمند دوره ' + fa(cyc.number)),
      lines.length ? h('ul', { class: 'slist' }, lines.map((t) => h('li', {}, t))) : h('p', { class: 'small muted' }, 'هنوز داده‌ی کافی برای خلاصه نیست؛ چند روز که ثبت کنی اینجا پر می‌شود.'),
      h('div', { class: 'notice' }, h('b', {}, 'نکته‌ی امروز: '), tip));
  }
  function cmpCard(cyc, d, set, hid) {
    const c = d.cmp;
    const habits = cyc.goals.map((g) => ({ id: g.habitId, name: g.name }));
    const modes = [['prev', 'در برابر دوره‌ی قبل'], ['all', 'همه‌ی دوره‌ها']];
    if (!modes.some((m) => m[0] === ui.anCmp)) ui.anCmp = 'prev';
    const bar = h('div', { class: 'row seg', role: 'tablist', id: 'cmp-bar', style: 'flex-wrap:wrap' }, modes.map((m) => h('button', { class: 'btn sm' + (ui.anCmp === m[0] ? ' primary' : ''), type: 'button', role: 'tab', 'aria-selected': ui.anCmp === m[0] ? 'true' : 'false', 'data-cmp': m[0], onclick: () => { ui.anCmp = m[0]; render(); } }, m[1])));
    const sel = h('select', { class: 'input', id: 'an-habit', onchange: (e) => { ui.anHabit = e.target.value; render(); } },
      [h('option', { value: 'all', selected: !hid }, 'همه عادت‌ها')].concat(habits.map((x) => h('option', { value: x.id, selected: hid === x.id }, x.name))));
    const out = [h('div', { class: 'row', style: 'justify-content:space-between' }, h('h2', {}, 'مقایسه'), helpTip('مقایسه‌ی «هم‌روز»: وقتی دوره نصفه است، دوره‌ی جاری با همان روزِ دوره‌ی قبل سنجیده می‌شود، نه با کل آن. فلش سبز یعنی بهتر شده، قرمز یعنی بدتر.')), bar, field('عادت', sel)];
    if (!c) { out.push(h('p', { class: 'small muted' }, 'هنوز داده‌ای برای مقایسه نیست.')); return h('section', { class: 'card stack', id: 'cmp-metrics' }, out); }
    const rows = [['امتیاز', 'pct', false], ['لقمه ویژه', 'special', true], ['لقمه اضطراری', 'emergency', true], ['شکست', 'failed', true]];
    const cell = (o, k) => (o ? (k === 'pct' ? pct100(o[k]) : fmtN(o[k])) : '—');
    const head = (cols) => h('thead', {}, h('tr', {}, h('th', {}, 'تا روز ' + fa(c.day)), cols.map((x) => h('th', {}, x))));
    let table = null;
    if (ui.anCmp === 'prev') {
      if (!c.previous) out.push(h('p', { class: 'small muted' }, hid ? 'این عادت در دوره‌ی قبل نبوده یا دوره‌ی قبلی وجود ندارد.' : 'دوره‌ی قبلی وجود ندارد.'));
      else table = h('table', { class: 'grid-table' }, head(['جاری', 'قبلی', 'تغییر']), h('tbody', {}, rows.map((r) => h('tr', {}, h('th', {}, r[0]), h('td', { class: 'tabular' }, cell(c.current, r[1])), h('td', { class: 'tabular' }, cell(c.previous, r[1])), h('td', {}, deltaTag(c.current[r[1]], c.previous[r[1]], r[2], r[1] === 'pct'))))));
      if (c.previous && c.previousFull && c.previous.pct !== c.previousFull.pct) out.push(h('p', { class: 'tiny muted' }, 'ستون «قبلی» = دوره ' + fa(set.previous.number) + ' تا همین روز. کل آن دوره: ' + pct100(c.previousFull.pct) + ' با ' + fa(c.previousFull.special) + ' ویژه، ' + fa(c.previousFull.emergency) + ' اضطراری و ' + fa(c.previousFull.failed) + ' شکست.'));
    } else {
      if (!c.avg) out.push(h('p', { class: 'small muted' }, 'هنوز دوره‌ی تمام‌شده‌ای برای میانگین نیست.'));
      else {
        out.push(h('p', { class: 'tiny muted' }, 'ستون «میانگین» = میانگین ' + fa(c.avg.count) + ' دوره‌ی تمام‌شده تا همین روز.'));
        table = h('table', { class: 'grid-table' }, head(['جاری', 'میانگین', 'تغییر']), h('tbody', {}, rows.map((r) => h('tr', {}, h('th', {}, r[0]), h('td', { class: 'tabular' }, cell(c.current, r[1])), h('td', { class: 'tabular' }, cell(c.avg, r[1])), h('td', {}, deltaTag(c.current[r[1]], c.avg[r[1]], r[2], r[1] === 'pct'))))));
        out.push(h('p', { class: 'small' }, 'بهترین دوره: ', h('b', {}, c.best ? 'دوره ' + fa(c.best.number) + ' (' + pct100(c.best.pct) + ')' : '—'), ' · ضعیف‌ترین: ', h('b', {}, c.worst ? 'دوره ' + fa(c.worst.number) + ' (' + pct100(c.worst.pct) + ')' : '—')));
      }
    }
    if (table) out.splice(3, 0, h('div', { class: 'grid-wrap' }, table));
    return h('section', { class: 'card stack', id: 'cmp-metrics' }, out);
  }
  function strengthCard(d, hid) {
    const ha = d.ha.filter((x) => x.pct !== null);
    if (hid || ha.length < 2) return null;
    const why = (x, strong) => strong ? 'بلندترین رشته ' + fa(x.longestStreak) + ' روز' : x.failures ? fa(x.failures) + ' شکست' : (x.counts.SPECIAL + x.counts.EMERGENCY) ? fa(x.counts.SPECIAL) + ' ویژه و ' + fa(x.counts.EMERGENCY) + ' اضطراری' : 'امتیاز کم‌تر از بقیه';
    const k = Math.min(3, Math.floor(ha.length / 2));
    const row = (x, strong) => h('div', { class: 'row small', style: 'justify-content:space-between' }, h('span', {}, (strong ? '💪 ' : '🔧 ') + x.name + ' · ' + why(x, strong)), h('b', { class: 'tabular' }, pct100(x.pct)));
    return h('section', { class: 'card stack', id: 'strength-card' }, h('h2', {}, 'قوت و ضعف عادت‌ها'),
      h('div', { class: 'stack', style: 'gap:4px' }, ha.slice(0, k).map((x) => row(x, true))),
      h('div', { class: 'stack', style: 'gap:4px' }, ha.slice(-k).reverse().map((x) => row(x, false))));
  }
  function riskCard(d) {
    return h('section', { class: 'card stack', id: 'risk-card' }, h('h2', {}, 'عادت‌های در معرض خطر'),
      d.risks.length ? d.risks.map((r) => h('div', { class: 'alert-row ' + r.lvl }, h('span', { class: 'small' }, '⚠ ' + r.text))) : h('p', { class: 'small muted' }, 'فعلاً هیچ عادتی نزدیک هشدار قرمز یا شکست نیست.'),
      d.proj ? h('p', { class: 'small' }, 'پیش‌بینی ساده‌ی پایان دوره: ', h('b', {}, pct100(d.proj.final)), ' · با میانگین ۷ روز اخیر (' + pct100(d.proj.recent) + ').') : null);
  }
  function recordsCard(today) {
    const all = S.cycles.filter((c) => c.status !== 'CANCELED');
    const ha = C.habitAnalysis(S, all, today);
    const streak = ha.reduce((a, x) => (!a || x.longestStreak > a.longestStreak ? x : a), null);
    const list = C.cycleComparison(S, today).filter((x) => x.pct !== null);
    const bestC = list.length ? list.reduce((a, b) => (b.pct > a.pct ? b : a)) : null;
    const wq = C.weekdayQuality(S, all, null, today).filter((o) => o.pct !== null && o.days >= 3);
    const bestD = wq.length ? wq.reduce((a, b) => (b.pct > a.pct ? b : a)) : null;
    const items = [];
    if (streak && streak.longestStreak >= 3) items.push('🏆 بلندترین رشته: ' + fa(streak.longestStreak) + ' روز پیاپی در «' + streak.name + '»');
    if (bestC) items.push('🥇 بهترین دوره: دوره ' + fa(bestC.number) + ' با ' + pct100(bestC.pct));
    if (bestD) items.push('📅 بهترین روز هفته: ' + bestD.label + ' (' + pct100(bestD.pct) + ')');
    if (!items.length) return null;
    return h('section', { class: 'card stack', id: 'records-card' }, h('h2', {}, 'رکوردها'), items.map((t) => h('div', { class: 'small' }, t)));
  }
  function reportText(cyc, d, today) {
    const L = ['گزارش لقمه · دوره ' + fa(cyc.number) + ' (' + C.formatJalali(today) + ')'];
    if (d.cmp && d.cmp.current.pct !== null) {
      L.push('امتیاز تا روز ' + fa(d.cmp.day) + ': ' + pct100(d.cmp.current.pct));
      if (d.cmp.previous && d.cmp.previous.pct !== null) { const x = Math.round((d.cmp.current.pct - d.cmp.previous.pct) * 100); L.push('نسبت به همین روز دوره‌ی قبل: ' + (x > 0 ? '+' : x < 0 ? '−' : '') + fa(Math.abs(x)) + '٪'); }
    }
    d.ha.forEach((x) => L.push('• ' + x.name + ': ' + pct100(x.pct) + ' (شکست ' + fa(x.failures) + ')'));
    d.risks.slice(0, 3).forEach((r) => L.push('⚠ ' + r.text));
    return L.join('\n');
  }
  // PDF کارنامه: صفحه‌ی چاپ را باز می‌کند؛ در پنجره‌ی چاپ گوشی «ذخیره به‌صورت PDF» را بزن
  function printReport(cyc, today) {
    const old = document.getElementById('print-root'); if (old) old.remove();
    const root = h('div', { id: 'print-root' }, h('h1', {}, 'کارنامه‌ی لقمه · دوره ' + fa(cyc.number)), h('p', {}, C.formatJalali(today, { weekday: true })));
    reportBody(cyc, today).forEach((el) => root.append(el));
    document.body.append(root);
    const clean = () => { root.remove(); window.removeEventListener('afterprint', clean); };
    window.addEventListener('afterprint', clean);
    toast('در پنجره‌ی چاپ، «ذخیره به‌صورت PDF» را انتخاب کن');
    setTimeout(() => { try { window.print(); } catch (e) { clean(); toast('چاپ در این مرورگر ممکن نیست؛ از «کپی گزارش دوره» استفاده کن.'); } }, 400);
  }
  function copyReport(text) {
    const ta = h('textarea', { style: 'position:fixed;opacity:0;top:0' }); ta.value = text; document.body.append(ta);
    const ok = syncCopy(ta); ta.remove();
    if (ok) toast('گزارش کپی شد'); else openSheet('متن گزارش', () => h('div', { class: 'stack' }, h('textarea', { class: 'input mono', readOnly: true, value: text })));
  }
  // پرامپت تحلیل + داده‌ی عادت‌ها، دوره‌ها و ثبت‌ها، آماده‌ی یک کپی
  function aiText(cyc, today) {
    const data = { settings: S.settings, habits: S.habits, cycles: S.cycles, logs: S.logs, chains: S.chains, chainDone: S.chainDone, microDone: S.microDone };
    const json = JSON.stringify({ app: 'loqme', exportedAt: new Date().toISOString(), data: data });
    return ANALYSIS_PROMPT + '\n\n---\n\n## داده‌ی کاربر\nامروز (وقت تهران): ' + today + '. دوره‌ی تازه‌تمام‌شده: شماره‌ی ' + cyc.number + '؛ تحلیل را روی همه‌ی دوره‌ها انجام بده ولی روی همین دوره تمرکز ویژه داشته باش.\n\n```json\n' + json + '\n```\n';
  }
  const AI_SHORT_PROMPT = [
    'تو تحلیلگر داده و مربی عادت‌سازی هستی. کاربر فارسی‌زبان است و در برنامه‌ی «لقمه|loqme» عادت‌هایش را در دوره‌های ۴۰روزه (چله) پیگیری می‌کند. داده‌ی فشرده‌ی او را پایین می‌بینی. تحلیلی دقیق، صادق و عملی بنویس.',
    '',
    'قواعد: فقط از داده استفاده کن و حدس را «حدس» بنام. حجم نمونه‌ی کم را قید کن (بازه‌ی اطمینان یا «قطعی نیست»). تاریخ‌ها را شمسی با ارقام فارسی بنویس و هفته را از شنبه بشمار. نام‌های «لقمه کوچک/ویژه/اضطراری» را عوض نکن. اگر ابزار اجرای کد داری، عددها را با کد حساب کن.',
    '',
    'راهنمای داده:',
    '- «روزها»: یک حرف برای هر روز دوره از روز اول: S لقمه کوچک، P ویژه، E اضطراری، F شکست، B در حال بازیابی، R پایان بازیابی، «-» ثبت‌نشده. حرف بزرگ = ثبت هم‌روز (تا ۳ بامداد روز بعد)، حرف کوچک = ثبت دیرهنگام.',
    '- «امتیاز رسمی» هر عادت از ۱۰۰ است و خود برنامه حساب کرده. بندهایش: عدم شکست، عدم ویژه بیش‌ازحد (بیش از ۷ بار)، عدم اضطراری بیش‌ازحد (بیش از ۱ بار)، تحلیل ۱۰ روزه، ثبت منظم هم‌روز، و برای سطح تازه‌کار تعیین لقمه‌ها و ثبت روزانه. «از دست رفته‌ها» نشان می‌دهد هر بند چند امتیاز کم کرده است.',
    '- «زنجیره»: گروهی ترتیب‌دار از عادت‌ها یا بخشی از عادت‌ها (مثلاً صبح یا خواب). «ثبت‌شده با زنجیره» یعنی برنامه همان روز را از روی انجام مرحله‌ها ثبت کرده (عادت بدون واحد: همه‌ی بخش‌ها = لقمه کوچک؛ عادت دارای واحد: مجموع عددهای مرحله‌ها با لقمه‌ها سنجیده می‌شود). برای هر زنجیره درصد روزهای کامل و حلقه‌ی ضعیف آمده؛ زنجیره‌ای که کامل نشود فقط شکست عادت‌ها را تعیین نمی‌کند و امتیاز رسمی را عوض نمی‌کند.',
    '- «ریزلقمه»: هر عادت می‌تواند چند ریزلقمه داشته باشد. وضعیت روز از روی تعداد ریزلقمه‌های تیک‌خورده ثبت می‌شود: همه = لقمه کوچک، حداقل نصف = ویژه، کمتر از نصف ولی دست‌کم یکی = اضطراری. «تعداد انجام‌شده در هر روز» یک رقم برای هر روز دوره است.',
    '- «کاغذی تا روز k»: روزهای ۱ تا k از دفتر کاغذی منتقل شده‌اند و ثبت هم‌روز ندارند.',
    '- هشدار زودهنگام (بیش از ۳ ویژه یا ۱ اضطراری در ۱۰ روز اول) فقط اطلاع‌رسانی است و امتیاز کم نمی‌کند.',
    '',
    'کار تو:',
    '۱) خلاصه‌ی ۵ خطی. ۲) امتیاز هر دوره و عادت و روند آن‌ها. ۳) بزرگ‌ترین منابع امتیاز از دست رفته و قابل‌پیشگیری بودنشان. ۴) الگوها: روز هفته، روز چله، ثلث‌های دوره، رشته‌ها، اتفاق بعد از لقمه ویژه یا اضطراری، علائم پیش از شکست، ارتباط بین عادت‌ها. ۵) دلیل‌ها و یک اقدام برای هر دلیل. ۶) نقاط قوت و ضعف با عدد. ۷) پیش‌بینی ساده‌ی دوره‌ی فعال (اگر هست). ۸) ۵ تا ۷ پیشنهاد کوچک و قابل‌آزمون و ۲ یا ۳ هدف برای دوره‌ی بعد. در پایان بپرس کدام بخش را عمیق‌تر بررسی کنم.',
  ].join('\n');
  function aiShortText(today) {
    const L = [AI_SHORT_PROMPT, '', '---', 'داده‌ی کاربر (امروز: ' + today + ')'];
    S.cycles.filter((c) => c.status !== 'CANCELED').sort((a, b) => (a.startDate < b.startDate ? -1 : 1)).forEach((c) => {
      const end = C.effectiveEnd ? C.effectiveEnd(c) : C.plannedEnd(c);
      const paperK = c.paper ? Math.min(C.plannedLength(c), C.diffDays(c.paper.until, c.startDate) + 1) : 0;
      L.push('', 'دوره ' + c.number + ' | شروع ' + c.startDate + ' | ' + c.baseDays + ' روز پایه + ' + c.extensionDays + ' تمدید | وضعیت: ' + CFG.CYCLE_STATUS[c.status] + (c.status !== 'ACTIVE' ? ' (پایان ' + end + ')' : '') + (paperK ? ' | کاغذی تا روز ' + paperK : ''));
      const sc = C.cycleScore(S, c, today);
      if (sc && sc.pct !== null && sc.pct !== undefined) L.push('میانگین امتیاز دوره: ' + Math.round(sc.pct * 100) + ' از ۱۰۰');
      c.goals.forEach((g) => {
        const hb = C.habitById(S, g.habitId); const u = hb && hb.hasUnit !== false && hb.unit ? ' ' + hb.unit : '';
        const hs = C.habitScore(S, c, g, today);
        const last = c.status === 'ACTIVE' && today < end ? today : end;
        let days = ''; let reasons = [];
        const day0 = c.startDate;
        for (let d = day0, i = 1; d <= last; d = C.addDays(d, 1), i += 1) {
          const lg = S.logs.find((l) => l.date === d && l.habitId === g.habitId);
          if (!lg) { days += '-'; continue; }
          const ch = { SMALL: 'S', SPECIAL: 'P', EMERGENCY: 'E', FAILED: 'F', RECOVERING: 'B', RECOVERED: 'R' }[lg.status] || '?';
          days += C.logOnTime(lg) || (c.paper && d <= c.paper.until) ? ch : ch.toLowerCase();
          if (lg.reason) reasons.push(i + ':' + ({ SPECIAL: 'P', EMERGENCY: 'E', FAILED: 'F' }[lg.status] || '') + ' ' + lg.reason + (lg.reason === CFG.OTHER_REASON && lg.note ? '(' + lg.note.replace(/\s+/g, ' ').slice(0, 60) + ')' : ''));
        }
        const lost = hs.parts.filter((x) => x.lost > 0.05).map((x) => x.label + ' ' + (Math.round(x.lost * 10) / 10)).join('، ');
        const done = Object.keys(c.analyses || {}).filter((k) => c.analyses[k] && c.analyses[k][g.habitId]).join(',');
        L.push('- ' + g.name + ' | سطح ' + CFG.LEVEL[g.level === 'SEMI' ? 'SEMI' : 'BEGINNER'] + ' | کوچک: ' + (g.small || '؟') + u + ' | ویژه: ' + (g.special || '؟') + u + ' | اضطراری: ' + (g.noEmergency ? 'ندارد' : (g.emergency || '؟') + u) +
          ' | امتیاز رسمی: ' + (hs.score === null ? '—' : Math.round(hs.score * 10) / 10) + (lost ? ' | از دست رفته‌ها: ' + lost : '') + ' | تحلیل‌های انجام‌شده: ' + (done || 'هیچ'));
        L.push('  روزها: ' + days);
        if (hb && hb.micros && hb.micros.length) { let tk = ''; for (let d = c.startDate; d <= last; d = C.addDays(d, 1)) tk += hb.micros.filter((m) => C.microIsDone(S, d, m.id)).length; L.push('  ریزلقمه‌ها (' + hb.micros.map((m) => m.name).join('، ') + ') — تعداد انجام‌شده در هر روز: ' + tk); }
        if (reasons.length) L.push('  دلیل‌ها (روز:وضعیت دلیل): ' + reasons.join('؛ '));
        const nVia = S.logs.filter((l) => l.habitId === g.habitId && l.viaChain && l.date >= c.startDate && l.date <= last).length;
        if (nVia) L.push('  ثبت‌شده با زنجیره: ' + nVia + ' روز');
      });
      const cst = C.chainStats(S, c, today);
      cst.forEach((x) => L.push('- زنجیره «' + x.chain.name + '»' + (x.chain.time ? ' | ساعت حدودی ' + x.chain.time : '') + ' | مرحله‌ها: ' + x.steps.map((s) => (s.step.label || (C.habitById(S, s.step.habitId) || {}).name || '؟') + (s.step.amount ? ' (' + s.step.amount + ')' : '')).join(' ← ') + ' | ' + x.complete + ' روز کامل از ' + x.days + ' (' + Math.round(x.rate * 100) + '٪)' + (x.weakest ? ' | حلقه‌ی ضعیف: ' + (x.weakest.step.label || (C.habitById(S, x.weakest.step.habitId) || {}).name) + ' ' + x.weakest.done + '/' + x.days : '')));
    });
    return L.join('\n') + '\n';
  }
  function copyAI(text, okMsg) {
    const ta = h('textarea', { style: 'position:fixed;opacity:0;top:0' }); ta.value = text; document.body.append(ta);
    const ok = syncCopy(ta); ta.remove();
    if (ok) toast(okMsg); else openSheet('پرامپت و داده', () => h('div', { class: 'stack' }, h('p', { class: 'small muted' }, 'کپی خودکار ممکن نشد؛ متن را انتخاب و کپی کن.'), h('textarea', { class: 'input mono', id: 'ai-text', readOnly: true, value: text })));
  }
  function aiCard(cyc, today) {
    return h('section', { class: 'card stack', id: 'ai-card' },
      h('h2', {}, 'تحلیل با هوش مصنوعی'),
      h('p', { class: 'small muted' }, 'با یک کلیک، پرامپت تحلیل و داده‌ی همه‌ی عادت‌ها و دوره‌هایت کپی می‌شود تا در یک گفت‌وگوی تازه با هر هوش مصنوعیِ دلخواه بچسبانی. نسخه‌ی کوتاه فشرده است و در برنامه‌هایی که ورودی محدود دارند هم جا می‌شود. چیزی از برنامه خارج نمی‌شود، مگر خودت بچسبانی.'),
      h('button', { class: 'btn primary', type: 'button', id: 'ai-copy', onclick: () => copyAI(aiShortText(today), 'نسخه‌ی کوتاه کپی شد') }, icon('share', 20), 'کپی نسخه‌ی کوتاه (پیشنهادی)'),
      h('span', { class: 'tiny muted', id: 'ai-size' }, 'حدود ' + fa(aiShortText(today).length) + ' نویسه'),
      h('button', { class: 'btn', type: 'button', id: 'ai-copy-full', onclick: () => copyAI(aiText(cyc, today), 'نسخه‌ی کامل کپی شد') }, 'کپی نسخه‌ی کامل (طولانی؛ فقط برای مدل‌های با ورودی بزرگ)'));
  }
  function anSummary(cyc, today) {
    const habits = cyc.goals.map((g) => g.habitId);
    if (ui.anHabit !== 'all' && habits.indexOf(ui.anHabit) < 0) ui.anHabit = 'all';
    const hid = ui.anHabit === 'all' ? null : ui.anHabit;
    const set = C.curveSet(S, cyc, hid, today);
    const d = anSummaryData(cyc, today, hid, set);
    const out = [cyc.status !== 'ACTIVE' ? endCard(cyc, d) : null, smartCard(cyc, d, hid), cmpCard(cyc, d, set, hid), curveChart(set, hid), riskCard(d), strengthCard(d, hid), recordsCard(today)];
    const rb = reportBody(cyc, today);
    const kar = h('details', { class: 'card stack fold', id: 'report-fold' }, h('summary', {}, 'کارنامه‌ی امتیاز (جزئیات)'));
    rb.forEach((el) => kar.append(el));
    out.push(kar);
    out.push(h('button', { class: 'btn', type: 'button', id: 'copy-report', onclick: () => copyReport(reportText(cyc, d, today)) }, 'کپی گزارش دوره'));
    out.push(h('button', { class: 'btn', type: 'button', id: 'pdf-report', onclick: () => printReport(cyc, today) }, 'ذخیره‌ی کارنامه به‌صورت PDF'));
    if (cyc.status !== 'ACTIVE') out.push(aiCard(cyc, today));
    return out.filter(Boolean);
  }

  function screenAnalysis(today) {
    const root = h('div', { class: 'stack' });
    root.append(h('a', { class: 'btn sm ghost', href: '#dashboard', id: 'an-back' }, '→ بازگشت به آمار'));
    if (!S.cycles.length) {
      root.append(emptyState('هنوز دوره‌ای ثبت نشده', 'بعد از شروع اولین دوره، تحلیل و کارنامه اینجا نشان داده می‌شود.', S.habits.length ? tabBtn('cycles', 'شروع دوره') : tabBtn('habits', 'افزودن عادت')));
      return root;
    }
    const sorted = S.cycles.slice().sort((x, y) => y.number - x.number);
    const cyc = S.cycles.find((c) => c.id === ui.dashCycle) || C.activeCycle(S) || sorted[0];
    if (sorted.length > 1) {
      root.append(h('div', { class: 'field' },
        h('label', { for: 'an-cycle' }, 'دوره'),
        h('select', { class: 'input', id: 'an-cycle', onchange: (e) => { ui.dashCycle = e.target.value; render(); } },
          sorted.map((c) => h('option', { value: c.id, selected: c.id === cyc.id }, 'دوره ' + fa(c.number) + ' · ' + CFG.CYCLE_STATUS[c.status])))));
    }
    const AN_TABS = [['overview', 'نمای کلی'], ['habits', 'عادت‌ها'], ['patterns', 'الگوها'], ['records', 'سوابق']];
    const OLD_AN = { report: 'overview', ten: 'records', warnings: 'records' };
    if (OLD_AN[ui.anTab]) ui.anTab = OLD_AN[ui.anTab];
    if (!AN_TABS.some((t) => t[0] === ui.anTab)) ui.anTab = 'overview';
    root.append(h('div', { class: 'row seg', role: 'tablist' }, AN_TABS.map((t) =>
      h('button', { class: 'btn sm' + (ui.anTab === t[0] ? ' primary' : ''), type: 'button', role: 'tab', 'aria-selected': ui.anTab === t[0] ? 'true' : 'false', 'data-antab': t[0], onclick: () => { ui.anTab = t[0]; render(); } }, t[1]))));
    const nCycLogs = S.logs.filter((l) => l.date >= cyc.startDate && l.date <= today && cyc.goals.some((g) => g.habitId === l.habitId)).length;
    if (nCycLogs < 3) { root.append(emptyState('هنوز داده‌ی کافی نیست', 'بعد از ثبت چند روز، نمودارها و تحلیل این دوره اینجا پر می‌شود.', tabBtn('today', 'رفتن به امروز'))); return root; }
    if (ui.anTab === 'overview') { anSummary(cyc, today).forEach((el) => root.append(el)); return root; }
    if (ui.anTab === 'records') {
      root.append(warningsCard(cyc, today)); anWarns(today).forEach((el) => root.append(el));
      tenView(cyc, today).forEach((el) => root.append(el));
      return root;
    }
    if (ui.anTab === 'habits') { anHabits(cyc, today).forEach((el) => root.append(el)); const cs = chainStatsCard(cyc, today); if (cs) root.append(cs); return root; }
    // الگوها: نمودار امتیاز روزانه، سپس فیلتر و الگوهای هفتگی
    anCompare(today, cyc).forEach((el) => root.append(el));

    // فیلترها
    const habits = cyc.goals.map((g) => ({ id: g.habitId, name: g.name }));
    if (ui.anHabit !== 'all' && !habits.some((x) => x.id === ui.anHabit)) ui.anHabit = 'all';
    const hid = ui.anHabit === 'all' ? null : ui.anHabit;
    const cycles = ui.anScope === 'all' ? S.cycles.filter((c) => c.status !== 'CANCELED') : [cyc];
    root.append(h('section', { class: 'card stack an-sticky', id: 'an-filter' },
      h('h2', {}, 'روند و الگو'),
      h('div', { class: 'grid2' },
        field('عادت', h('select', { class: 'input', id: 'an-habit', onchange: (e) => { ui.anHabit = e.target.value; render(); } },
          [h('option', { value: 'all', selected: ui.anHabit === 'all' }, 'همه عادت‌ها')].concat(habits.map((x) => h('option', { value: x.id, selected: ui.anHabit === x.id }, x.name))))),
        field('بازه', h('select', { class: 'input', id: 'an-scope', onchange: (e) => { ui.anScope = e.target.value; render(); } },
          [h('option', { value: 'cycle', selected: ui.anScope === 'cycle' }, 'همین دوره'), h('option', { value: 'all', selected: ui.anScope === 'all' }, 'همه دوره‌ها')])))));

    // کیفیت به‌ازای روز هفته
    const wq = C.weekdayQuality(S, cycles, hid, today);
    const bc = barChart(wq.map((o) => ({ label: o.label, pct: o.pct, days: o.days, sub: o.days ? fa(o.days) + ' روز' : '' })), 'کیفیت هر روز هفته');
    root.append(h('section', { class: 'card stack', id: 'weekday-chart' },
      h('h2', {}, 'کیفیت به‌ازای روز هفته'),
      h('p', { class: 'small muted' }, 'امتیاز گرفته‌شده ÷ سقف امتیاز، برای هر روز هفته. هر چه ستون بلندتر، آن روز بهتر بوده.'),
      bc.chart,
      bc.weak ? h('div', { class: 'alert-row yellow' }, h('b', {}, 'ضعیف‌ترین روز: ' + bc.weak.label), h('span', { class: 'small' }, 'کیفیت ' + pct100(bc.weak.pct) + ' در ' + fa(bc.weak.days) + ' روز. اگر بازه را «همه دوره‌ها» بگذاری، الگو قابل‌اعتمادتر است.'))
        : h('p', { class: 'small muted' }, 'تفاوت روشنی بین روزهای هفته دیده نمی‌شود، یا داده کافی نیست.')));

    // ثلث‌های دوره
    const ph = C.phaseQuality(S, cyc, hid, today);
    const bp = barChart(ph.map((x) => ({ label: x.label, pct: x.pct })), 'ثلث‌های دوره', true);
    root.append(h('section', { class: 'card stack', id: 'phase-chart' }, h('h2', {}, 'ثلث اول، میانی و پایانی'), h('p', { class: 'small muted' }, 'اگر ثلث میانی پایین‌تر از اول است، وسط دوره خسته می‌شوی.'), bp.chart));
    // روند هفتگی
    const wk = C.weeklyTrend(S, cyc, hid, today);
    const bw = barChart(wk.map((w) => ({ label: 'هفته ' + fa(w.week), pct: w.pct })), 'روند هفتگی', true);
    root.append(h('section', { class: 'card stack', id: 'trend-chart' },
      h('h2', {}, 'روند هفتگی دوره ' + fa(cyc.number)),
      h('p', { class: 'small muted' }, 'درصد امتیاز هر هفته از شروع دوره؛ برای دیدن بهتر یا بدتر شدن.'),
      wk.length ? bw.chart : h('p', { class: 'small muted' }, 'هنوز داده‌ای نیست.')));
    const rsn = C.reasonStats(S, cycles);
    root.append(h('section', { class: 'card stack', id: 'reason-stats' }, h('h2', {}, 'دلیل‌ها'),
      rsn.list.length ? h('p', { class: 'small muted' }, 'چرا لقمه ویژه، اضطراری یا شکست داشتی؟ (' + fa(rsn.total) + ' مورد' + (rsn.pending ? '، ' + fa(rsn.pending) + ' بدون دلیل' : '') + ')') : h('p', { class: 'small muted' }, 'هنوز دلیلی ثبت نشده.'),
      rsn.list.map((o) => h('div', { class: 'stack', style: 'gap:2px' },
        h('div', { class: 'row small', style: 'justify-content:space-between' }, h('b', {}, o.reason), h('span', { class: 'tabular' }, fa(o.count) + ' · ' + pct100(rsn.total ? o.count / rsn.total : null))),
        h('div', { class: 'meter' }, h('i', { class: 'fill', style: 'width:' + Math.round((rsn.total ? o.count / rsn.total : 0) * 100) + '%' })),
        h('div', { class: 'tiny muted' }, '🟡 ' + fa(o.SPECIAL) + '  🟠 ' + fa(o.EMERGENCY) + '  🔴 ' + fa(o.FAILED))))));
    return root;
  }

  // نمودار خطی عمومی: نقطه‌های بدون داده (y=null) خالی می‌مانند و به صفر تبدیل نمی‌شوند
  function lineChart(o) {
    const W = 340, H = 200, pl = 34, pr = 12, pt = 14, pb = 28, pw = W - pl - pr, ph = H - pt - pb;
    const pts = o.points, n = pts.length;
    const vals = pts.map((p) => p.y).filter((v) => v !== null && v !== undefined);
    let lo = o.lo !== undefined ? o.lo : (vals.length ? Math.min(0, Math.min.apply(null, vals)) : 0);
    let hi = o.hi !== undefined ? o.hi : (vals.length ? Math.max.apply(null, vals) : 1);
    if (hi - lo < 1) hi = lo + 1;
    const X = (i) => W - pr - (n <= 1 ? pw / 2 : (i / (n - 1)) * pw);
    const Y = (v) => pt + (1 - (v - lo) / (hi - lo)) * ph;
    const svg = svgEl('svg', { viewBox: '0 0 ' + W + ' ' + H, class: 'curve lchart', role: 'img', 'aria-label': o.aria, style: 'touch-action:pan-y' });
    [lo, (lo + hi) / 2, hi].forEach((v) => {
      svg.appendChild(svgEl('line', { x1: pl, x2: W - pr, y1: Y(v), y2: Y(v), class: 'grid' }));
      const t = svgEl('text', { x: pl - 5, y: Y(v) + 4, 'text-anchor': 'end', class: 'ax' }); t.textContent = fa(Math.round(v)); svg.appendChild(t);
    });
    const step = Math.max(1, Math.ceil(n / 8));
    pts.forEach((p, i) => { if (i % step === 0 || i === n - 1) { const t = svgEl('text', { x: X(i), y: H - 8, 'text-anchor': 'middle', class: 'ax' }); t.textContent = fa(p.x); svg.appendChild(t); } });
    let d = '', pen = false;
    pts.forEach((p, i) => { if (p.y === null || p.y === undefined) { pen = false; return; } d += (pen ? 'L' : 'M') + X(i).toFixed(1) + ' ' + Y(p.y).toFixed(1) + ' '; pen = true; });
    svg.appendChild(svgEl('path', { d: d, class: 'ln cur' }));
    const dotR = n > 45 ? 2 : 3.2;
    pts.forEach((p, i) => { if (p.y !== null && p.y !== undefined) svg.appendChild(svgEl('circle', { cx: X(i), cy: Y(p.y), r: dotR, class: 'dot cur', 'data-i': String(i) })); });
    const mk = svgEl('line', { x1: 0, x2: 0, y1: pt, y2: pt + ph, class: 'mk', visibility: 'hidden' }); svg.appendChild(mk);
    const hl = svgEl('circle', { r: 5.5, class: 'dot cur hl', visibility: 'hidden' }); svg.appendChild(hl);
    const read = h('div', { class: 'small lread', 'aria-live': 'polite' }, o.hint || 'برای دیدن عدد، روی نمودار بزن.');
    const show = (i) => {
      const p = pts[i]; if (!p) return;
      mk.setAttribute('x1', X(i)); mk.setAttribute('x2', X(i)); mk.setAttribute('visibility', 'visible');
      if (p.y === null || p.y === undefined) hl.setAttribute('visibility', 'hidden'); else { hl.setAttribute('cx', X(i)); hl.setAttribute('cy', Y(p.y)); hl.setAttribute('visibility', 'visible'); }
      read.replaceChildren(h('b', {}, p.label + ':  '), p.y === null || p.y === undefined ? 'بدون داده' : o.fmt(p.y));
    };
    const pick = (e) => {
      if (!n) return;
      const r = svg.getBoundingClientRect(); if (!r.width) return;
      const vx = (e.clientX - r.left) / r.width * W;
      let best = 0, bd = 1e9; pts.forEach((p, i) => { const dd = Math.abs(X(i) - vx); if (dd < bd) { bd = dd; best = i; } });
      show(best);
    };
    svg.addEventListener('pointerdown', pick); svg.addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse' || e.buttons) pick(e); });
    svg.addEventListener('click', pick);
    return { svg: svg, read: read, show: show };
  }
  // روند امتیاز روزانه‌ی عادت‌ها در دوره‌ی جاری: امتیاز کسب‌شده‌ی هر روز (از ثبت‌های واقعی)
  function dailyScoreCard(cyc, today) {
    const sc = C.cycleScore(S, cyc, today);
    const habits = sc.rows.map((r) => ({ id: r.habitId, name: r.name }));
    if (!habits.some((x) => x.id === ui.anDailyHabit) && ui.anDailyHabit !== 'all') ui.anDailyHabit = 'all';
    const hid = ui.anDailyHabit;
    const sel = h('div', { class: 'field' }, h('label', { for: 'daily-habit' }, 'عادت'),
      h('select', { class: 'input', id: 'daily-habit', onchange: (e) => { ui.anDailyHabit = e.target.value; render(); } },
        [h('option', { value: 'all', selected: hid === 'all' }, 'همه عادت‌ها')].concat(habits.map((x) => h('option', { value: x.id, selected: hid === x.id }, x.name)))));
    const rows = sc.rows.filter((r) => hid === 'all' || r.habitId === hid);
    const nDays = rows.reduce((a, r) => Math.max(a, r.days.length), 0);
    const points = [];
    for (let i = 0; i < nDays; i++) {
      const ds = rows.filter((r) => i < r.days.length).map((r) => r.days[i]);
      points.push({ x: i + 1, y: ds.length ? ds.reduce((a, d) => a + d.earned, 0) : null, label: 'روز ' + fa(i + 1) + (ds[0] ? ' · ' + C.formatJalali(ds[0].date) : '') });
    }
    const title = 'روند امتیاز روزانه' + (hid === 'all' ? ' · همه عادت‌ها' : ' · ' + (habits.find((x) => x.id === hid) || {}).name);
    const kids = [h('h2', {}, 'روند امتیاز روزانه'), sel, h('p', { class: 'small muted' }, 'امتیازی که هر روزِ دوره‌ی ' + fa(cyc.number) + ' از ثبت‌هایت گرفته‌ای. «همه عادت‌ها» جمع امتیاز روزانه‌ی عادت‌هاست.')];
    if (!points.length) kids.push(h('p', { class: 'small muted' }, 'هنوز داده‌ای نیست.'));
    else {
      const ch = lineChart({ points: points, aria: title, fmt: (v) => fa(Math.round(v * 10) / 10) + ' امتیاز' });
      kids.push(h('div', { class: 'tiny muted' }, title), ch.svg, ch.read);
    }
    return h('section', { class: 'card stack', id: 'daily-chart' }, kids);
  }
  function anCompare(today, cyc) {
    const list = C.cycleComparison(S, today);
    const out = [];
    // امتیاز یک عادت در همه‌ی دوره‌ها: دوره‌ی بدون داده خالی می‌ماند، نه صفر
    const names = []; list.forEach((x) => x.habits.forEach((hb) => { if (!names.some((n) => n.id === hb.habitId)) names.push({ id: hb.habitId, name: hb.name }); }));
    const kids = [h('h2', {}, 'روند امتیاز دوره‌ها')];
    if (!list.length || !names.length) { kids.push(h('p', { class: 'small muted' }, 'داده‌ای نیست.')); }
    else {
      if (ui.anCycleHabit !== 'all' && !names.some((x) => x.id === ui.anCycleHabit)) ui.anCycleHabit = 'all';
      const hid = ui.anCycleHabit;
      const hn = hid === 'all' ? 'همه عادت‌ها' : names.find((x) => x.id === hid).name;
      kids.push(h('div', { class: 'field' }, h('label', { for: 'cycle-habit' }, 'عادت'),
        h('select', { class: 'input', id: 'cycle-habit', onchange: (e) => { ui.anCycleHabit = e.target.value; render(); } }, [h('option', { value: 'all', selected: hid === 'all' }, 'همه عادت‌ها')].concat(names.map((x) => h('option', { value: x.id, selected: hid === x.id }, x.name))))));
      if (ui.anRange !== 'recent' && ui.anRange !== 'year' && ui.anRange !== 'all') ui.anRange = 'recent';
      const rng = ui.anRange;
      kids.push(h('div', { class: 'field' }, h('label', { for: 'cycle-range' }, 'بازه'),
        h('select', { class: 'input', id: 'cycle-range', onchange: (e) => { ui.anRange = e.target.value; render(); } },
          [['recent', '۱۰ دوره‌ی اخیر'], ['year', 'میانگین هر سال'], ['all', 'همه دوره‌ها']].map((o) => h('option', { value: o[0], selected: rng === o[0] }, o[1])))));
      const valOf = (x) => { if (hid === 'all') return x.pct; const f = x.habits.find((q) => q.habitId === hid); return f ? f.pct : null; };
      const scaled = (v) => (v !== null && v !== undefined ? v * 100 : null);
      let points;
      if (rng === 'year') {
        const by = new Map();
        list.forEach((x) => {
          const cc = S.cycles.find((q) => q.id === x.id); if (!cc) return;
          const jy = C.toJalali(cc.startDate).jy; const v = valOf(x);
          if (!by.has(jy)) by.set(jy, []);
          if (v !== null && v !== undefined) by.get(jy).push(v);
        });
        points = Array.from(by.keys()).sort((a, b) => a - b).map((jy) => { const a = by.get(jy); return { x: jy, y: a.length ? scaled(a.reduce((t, v) => t + v, 0) / a.length) : null, label: 'سال ' + fa(jy) }; });
      } else {
        points = (rng === 'recent' ? list.slice(-10) : list).map((x) => ({ x: x.number, y: scaled(valOf(x)), label: 'دوره ' + fa(x.number) }));
      }
      const title = hid === 'all' ? 'امتیاز دوره‌ها · همه عادت‌ها' : 'امتیاز «' + hn + '» در دوره‌ها';
      const ch = lineChart({ points: points, lo: 0, hi: 100, aria: title, fmt: (v) => fa(Math.round(v)) + ' از ۱۰۰' });
      kids.push(h('p', { class: 'small muted' }, (rng === 'year' ? 'میانگین امتیاز دوره‌های هر سال (محور افقی: سال شمسی).' : 'امتیاز هر دوره (محور افقی: شماره‌ی دوره). دوره‌ای که داده یا آن عادت را نداشته، خالی می‌ماند.')), h('div', { class: 'tiny muted', id: 'cycle-chart-title' }, title), ch.svg, ch.read);
    }
    out.push(h('section', { class: 'card stack', id: 'compare-chart' }, kids));
    return out;
  }
  function chainStatsCard(cyc, today) {
    if (!C.chainsUnlocked(S)) return null;
    const st = C.chainStats(S, cyc, today);
    if (!st.length) return null;
    const rows = st.map((x) => {
      const hb = (t) => { const b = C.habitById(S, t.habitId); return b ? b.name : '؟'; };
      return h('div', { class: 'card stack', 'data-chain-stat': x.chain.id, style: 'gap:6px' },
        h('b', {}, icon('chains', 18), ' ' + x.chain.name + (x.chain.time ? ' · ' + fa(x.chain.time) : '')),
        h('div', { class: 'row', style: 'gap:10px' }, h('div', { class: 'meter', style: 'flex:1', role: 'progressbar', 'aria-valuemin': '0', 'aria-valuemax': '100', 'aria-valuenow': String(Math.round(x.rate * 100)), 'aria-label': 'درصد روزهای کامل' }, h('i', { class: 'fill', style: 'width:' + Math.round(x.rate * 100) + '%' })), h('b', { class: 'small tabular' }, fa(Math.round(x.rate * 100)) + '٪')),
        h('div', { class: 'small muted' }, fa(x.complete) + ' روز کامل از ' + fa(x.days) + ' روز'),
        x.weakest ? h('div', { class: 'small' }, 'حلقه‌ی ضعیف: ' + (x.weakest.step.label || hb(x.weakest.step)) + ' (' + fa(x.weakest.done) + ' از ' + fa(x.days) + ' روز)') : null);
    });
    return h('section', { class: 'card stack', id: 'chain-stats' }, h('h2', {}, 'زنجیره‌ها'), h('p', { class: 'small muted' }, 'درصد روزهایی که همه‌ی مرحله‌های زنجیره انجام شد؛ از روز ساخت زنجیره حساب می‌شود.'), ...rows);
  }
  function anHabits(cyc, today) {
    const cycles = ui.anScope === 'all' ? S.cycles.filter((c) => c.status !== 'CANCELED') : [cyc];
    const list = C.habitAnalysis(S, cycles, today);
    const out = [h('section', { class: 'card stack' }, h('h2', {}, 'عادت‌ها'),
      field('بازه', h('select', { class: 'input', id: 'an-scope', onchange: (e) => { ui.anScope = e.target.value; render(); } },
        [h('option', { value: 'cycle', selected: ui.anScope === 'cycle' }, 'همین دوره'), h('option', { value: 'all', selected: ui.anScope === 'all' }, 'همه دوره‌ها')])),
      h('p', { class: 'small muted' }, 'رشته = روزهای پیاپی با لقمه کوچک، ویژه یا اضطراری.'))];
    const cl = ui.anScope === 'all' ? [] : C.cycleComparison(S, today);
    const prevC = cl.filter((q) => q.number < cyc.number).pop() || null;
    list.forEach((x, i) => {
      const c = x.counts;
      const pf = prevC ? prevC.habits.find((q) => q.habitId === x.habitId) : null;
      out.push(h('section', { class: 'card stat-card habit-an' },
        h('div', { class: 'big-line' }, h('h3', {}, fa(i + 1) + '. ' + x.name), h('span', { class: 'pct tabular' }, pct100(x.pct))),
        pf && pf.pct !== null && x.pct !== null ? h('div', { class: 'small' }, 'نسبت به کل دوره‌ی قبل: ', deltaTag(x.pct, pf.pct, false, true)) : null,
        h('div', { class: 'small' }, '🟢 ' + fa(c.SMALL) + '  🟡 ' + fa(c.SPECIAL) + '  🟠 ' + fa(c.EMERGENCY) + '  🔴 ' + fa(c.FAILED) + (c.RECOVERING + c.RECOVERED ? '  🔵 ' + fa(c.RECOVERING + c.RECOVERED) : '')),
        h('div', { class: 'small' }, 'بلندترین رشته: ', h('b', {}, fa(x.longestStreak) + ' روز'), ' · رشته فعلی: ', h('b', {}, fa(x.currentStreak) + ' روز')),
        h('div', { class: 'small muted' }, 'شکست: ' + fa(x.failures) + (x.daysSinceFail !== null ? ' · ' + fa(x.daysSinceFail) + ' روز از آخرین شکست' : '') +
          (x.recoveryPhases ? ' · میانگین فاز بازیابی: ' + fa(Math.round(x.avgRecovery * 10) / 10) + ' روز (' + fa(x.recoveryPhases) + ' بار)' : '') + (x.recoveryOngoing ? ' · یک فاز بازیابی در جریان است' : ''))));
    });
    return out;
  }
  function anWarns(today) {
    const wh = C.warningsHistory(S, today);
    const out = [h('section', { class: 'card stack', id: 'warn-history' }, h('h2', {}, 'تاریخچه هشدارها'))];
    wh.cycles.forEach((c) => out[0].append(h('div', { class: 'stack', style: 'gap:6px' }, h('b', {}, 'دوره ' + fa(c.number)),
      c.items.length ? c.items.map((w) => warnRow({ level: w.level }, '⚠ ' + w.title + ' · ' + w.name, h('span', { class: 'small muted' }, w.level === 'red' ? 'بخشی از امتیاز از دست رفت' : 'فقط هشدار'))) : h('p', { class: 'small muted' }, 'بدون هشدار'))));
    out.push(h('section', { class: 'card stack', id: 'warn-habits' }, h('h2', {}, 'عادت‌هایی که بیشتر هشدار می‌گیرند'),
      wh.byHabit.length ? wh.byHabit.map((o) => h('div', { class: 'row small', style: 'justify-content:space-between' }, h('span', {}, o.name + ' (' + fa(o.red) + ' قرمز + ' + fa(o.yellow) + ' زرد)'), h('b', { class: 'tabular' }, fa(o.red + o.yellow) + ' هشدار'))) : h('p', { class: 'small muted' }, 'هنوز هشداری ثبت نشده.')));
    return out;
  }

  // نشانک ⓘ کنار هشدار؛ با لمس یا کلیک توضیح کوتاه باز و بسته می‌شود
  function warnInfo(level) {
    const early = level === 'yellow';
    const txt = early ? 'لقمه‌های ویژه و اضطراری زودهنگام' : 'لقمه‌های ویژه و اضطراری بیش از حد';
    const tip = h('p', { class: 'winfo-tip', hidden: true, role: 'note' }, txt);
    const b = h('button', { class: 'winfo', type: 'button', 'aria-label': 'توضیح هشدار', 'aria-expanded': 'false', 'data-winfo': level, onclick: (e) => { e.preventDefault(); e.stopPropagation(); tip.hidden = !tip.hidden; b.setAttribute('aria-expanded', tip.hidden ? 'false' : 'true'); } }, 'ⓘ');
    return { b: b, tip: tip };
  }
  function warnRow(w, titleText, sub) {
    const wi = warnInfo(w.level);
    return h('div', { class: 'alert-row ' + w.level, role: w.level === 'red' ? 'alert' : null },
      h('div', { class: 'row', style: 'justify-content:space-between;align-items:flex-start;gap:8px;flex-wrap:nowrap' }, h('b', { style: 'min-width:0;overflow-wrap:anywhere' }, titleText), wi.b),
      sub, wi.tip);
  }
  // هشدارها: زرد = زودهنگام، قرمز = بیش از حد. رنگ همراه عنوان و نشان ⚠ است.
  function warningsCard(cyc, today) {
    const ws = C.cycleWarnings(S, cyc, today);
    const W = CFG.WARN;
    if (!ws.length) return h('section', { class: 'card stack', id: 'warnings' }, h('h2', {}, 'هشدارها'), h('p', { class: 'small muted' }, 'هشداری نیست.'));
    const note = (w) => {
      const n = fa(w.count);
      if (w.kind === 'SPECIAL_EARLY') return n + ' لقمه ویژه در ' + fa(W.earlyDays) + ' روز اول (بیش از ' + fa(W.earlySpecial) + ')';
      if (w.kind === 'EMERGENCY_EARLY') return n + ' لقمه اضطراری در ' + fa(W.earlyDays) + ' روز اول';
      if (w.kind === 'SPECIAL_EXCESS') return n + ' لقمه ویژه در این دوره (بیش از ' + fa(W.excessSpecial) + ')';
      return n + ' لقمه اضطراری در این دوره (بیش از ' + fa(W.excessEmergency) + ')';
    };
    return h('section', { class: 'card stack', id: 'warnings' },
      h('h2', {}, 'هشدارها'),
      ws.map((w) => warnRow(w, '⚠ ' + w.title + ' · ' + w.name, h('span', { class: 'small' }, note(w)))));
  }

  function analysisTask(cyc, today) {
    if (!cyc || cyc.status !== 'ACTIVE' || cyc.analysisExempt === true) return null;
    const pend = C.pendingAnalyses(S, cyc, today);
    if (!pend.length) return null;
    return { id: 'analysis', short: pend.length > 1 ? fa(pend.length) + ' تحلیل' : 'تحلیل ۱۰ روزه', tone: '', btn: 'رفتن به تحلیل',
      text: (pend.length > 1 ? 'چند تحلیل ۱۰ روزه آماده است' : blockName(pend[0].block) + ' آماده است') + '؛ برای هر عادت حداقل ' + fa(analysisSeconds()) + ' ثانیه شمارش دارد (با هر هشدار ' + fa(CFG.ANALYSIS_EXTRA_SECONDS) + ' ثانیه بیشتر) و امتیاز دارد.',
      go: () => { ui.tab = 'analysis'; ui.anTab = 'records'; ui.dashCycle = cyc.id; render(); } };
  }
  // یک کارت جمع‌وجور برای همه‌ی کارهای باز؛ با لمس باز و بسته می‌شود
  /* یادآوری ارزیابی هدف‌ها: ۵ روز آخر هر ماه و ماه‌های گذشته‌ی همین سه‌ماهه؛ داده‌ی هدف‌ها فقط خوانده می‌شود */
  function goalsTask(today) {
    const g = goalsGet(); if (!g || !Array.isArray(g.per) || !Array.isArray(g.items)) return null;
    const calc = g.calc || {}; let cur = 0, old = 0;
    g.items.forEach((it) => {
      const p = it && g.per[it.col]; if (!p || it.col > 2 || (calc[it.id] && calc[it.id].r)) return;
      if (today > p[1]) old++; else if (today >= p[0] && today >= C.addDays(p[1], -4)) cur++;
    });
    if (!cur && !old) return null;
    const text = [cur ? 'ارزیابی هدف‌های این ماه مانده است.' : '', old ? fa(old) + ' هدف از ماه‌های قبل هنوز ارزیابی نشده.' : ''].filter(Boolean).join(' ');
    return { id: 'goals', short: 'ارزیابی هدف‌ها', text: text, btn: 'رفتن به ارزیابی', tone: '', go: () => { givePass(); location.href = 'goals.html#calc'; } };
  }
  function tasksCard(tasks) {
    if (!tasks.length) return null;
    const open = !!ui.tasksOpen;
    const head = h('button', { class: 'tasks-head', type: 'button', id: 'tasks-toggle', 'aria-expanded': open ? 'true' : 'false', 'aria-controls': 'tasks-list', onclick: () => { ui.tasksOpen = !ui.tasksOpen; render(); } },
      h('span', { class: 'tasks-count tabular' }, fa(tasks.length)),
      h('span', { class: 'tasks-title' }, h('b', {}, 'کارهای باز'), h('span', { class: 'tiny muted' }, tasks.map((t) => t.short).join(' · '))),
      icon(open ? 'chevD' : 'chevL', 20));
    const list = h('div', { class: 'stack tasks-list', id: 'tasks-list', hidden: !open },
      tasks.map((t) => h('div', { class: 'task-row' + (t.tone ? ' ' + t.tone : ''), 'data-task': t.id },
        h('p', { class: 'small' }, t.text),
        h('div', { class: 'row' },
          h('button', { class: 'btn sm primary', type: 'button', 'data-task-go': t.id, onclick: t.go }, t.btn),
          t.btn2 ? h('button', { class: 'btn sm', type: 'button', 'data-task-go2': t.id, onclick: t.go2 }, t.btn2) : null))));
    return h('section', { class: 'card tasks-card', id: 'open-tasks' }, head, list);
  }
  // «امتیاز گرفته‌شده تا امروز از بیشترین ممکن»: مثلاً روز ۲۰ از ۴۰ با ۱۰ امتیاز از دست‌رفته ← ۴۰٪ از ۹۰٪
  function earnedOfMax(ceil, st, cyc) {
    if (ceil === null || ceil === undefined) return null;
    const c = Math.round(ceil * 100), loss = 100 - c;
    if (!cyc || cyc.status !== 'ACTIVE' || !st.total || st.elapsed >= st.total) return { e: c, max: 100, loss: loss, text: fa(c) + ' از ۱۰۰', done: true };
    const prog = Math.max(0, Math.min(1, st.elapsed / st.total)) * 100;
    const e = Math.max(0, Math.min(c, Math.round(prog - loss)));
    const succ = prog > 0 ? Math.max(0, Math.min(100, Math.round((e / prog) * 100))) : null;
    return { e: e, max: c, loss: loss, text: fa(e) + ' از ' + fa(c), succ: succ, done: false };
  }
  // «۴۰ از ۹۰ (-۱۰)»: عدد از دست‌رفته قرمز و با علامت منفی سمت چپ عدد
  function scoreEl(em) {
    if (!em || em.dash) return '—';
    return h('span', { class: 'sc' }, fa(em.e) + ' از ' + fa(em.max), em.loss > 0 ? [' (', h('span', { class: 'neg' }, '-' + fa(em.loss)), ')'] : null);
  }
  // نوشتن امتیاز روی بوم تصویر؛ عدد از دست‌رفته قرمز، سمت چپِ متن اصلی
  function canvasScore(x, em, px, py, color, lossColor) {
    const main = fa(em.e) + ' از ' + fa(em.max); let off = 0;
    x.textAlign = 'left';
    if (em.loss > 0) { const loss = '(-' + fa(em.loss) + ')'; const sd = x.direction; x.direction = 'ltr'; x.fillStyle = lossColor; x.fillText(loss, px, py); off = x.measureText(loss).width + 16; x.direction = sd; }
    x.fillStyle = color; x.fillText(main, px + off, py); x.textAlign = 'right';
  }
  function screenDashboard(today) {
    const root = h('div', { class: 'stack' });
    if (!S.cycles.length) {
      root.append(emptyState('هنوز دوره‌ای ثبت نشده', 'بعد از شروع اولین دوره، آمار هر عادت اینجا نشان داده می‌شود.', S.habits.length ? tabBtn('cycles', 'شروع دوره') : tabBtn('habits', 'افزودن عادت')));
      return root;
    }
    const sorted = S.cycles.slice().sort((a, b) => b.number - a.number);
    const cyc = S.cycles.find((c) => c.id === ui.dashCycle) || C.activeCycle(S) || sorted[0];
    if (sorted.length > 1) {
      root.append(h('div', { class: 'field' },
        h('label', { for: 'dash-cycle' }, 'دوره'),
        h('select', { class: 'input', id: 'dash-cycle', onchange: (e) => { ui.dashCycle = e.target.value; render(); } },
          sorted.map((c) => h('option', { value: c.id, selected: c.id === cyc.id }, 'دوره ' + fa(c.number) + ' · ' + CFG.CYCLE_STATUS[c.status])))));
    }
    const tD = analysisTask(cyc, today);
    const tcD = tD ? tasksCard([tD]) : null;
    if (tcD) root.append(tcD);
    root.append(h('a', { class: 'btn block', href: '#analysis', id: 'go-analysis' }, icon('analysis'), ' تحلیل و کارنامه'));
    const st = C.cycleStats(S, cyc, today);
    const dashPct = C.cycleScore(S, cyc, today).pct;
    const avgEm = earnedOfMax(dashPct, st, cyc) || { dash: true, text: '—', done: true };
    root.append(h('section', { class: 'card stack', style: 'gap:12px' },
      h('div', { class: 'row', style: 'justify-content:space-between' },
        h('h2', {}, 'دوره ' + fa(cyc.number)), h('span', { class: 'badge ' + cyc.status }, CFG.CYCLE_STATUS[cyc.status])),
      h('div', { class: 'big-line' },
        h('b', { class: 'tabular' }, 'روز ' + fa(st.elapsed) + ' از ' + fa(st.total)),
        cyc.status === 'ACTIVE' ? h('span', { class: 'small muted' }, fa(st.remaining) + ' روز مانده') : null),
      h('div', { class: 'row small muted', style: 'justify-content:space-between' },
        h('span', {}, 'از ' + C.formatJalali(st.start)), h('span', {}, 'تا ' + C.formatJalali(st.end))),
      st.total ? h('div', { class: 'meter', id: 'cycle-progress', role: 'img', 'aria-label': 'پیشرفت دوره: روز ' + fa(st.elapsed) + ' از ' + fa(st.total) }, h('i', { class: 'fill', style: 'width:' + Math.round(Math.max(0, Math.min(1, st.elapsed / st.total)) * 100) + '%' })) : null,
      dashPct === null ? null : h('div', { class: 'stack', style: 'gap:6px', id: 'avg-points' },
        h('div', { class: 'big-line' }, h('span', { class: 'small muted' }, 'امتیاز دوره'), h('b', { class: 'tabular' }, scoreEl(avgEm))),
        avgEm.done ? null : h('div', { class: 'row small muted', style: 'justify-content:space-between', id: 'avg-success' }, h('span', {}, 'موفقیت تا امروز'), h('b', { class: 'tabular' }, avgEm.succ === null ? '—' : fa(avgEm.succ) + '٪')),
        null)));
    root.append(warningsCard(cyc, today));
    if (!st.rows.length) root.append(h('div', { class: 'notice' }, 'عادت فعالی در این دوره نیست.'));
    const dsc = C.cycleScore(S, cyc, today);
    st.rows.forEach((r) => root.append(statCard(r, st, dsc.rows.find((x) => x.habitId === r.habitId), cyc, today)));
    return root;
  }

  function statCard(r, st, sr, cyc, today) {
    const sp = sr ? sr.pct : null;
    const em = earnedOfMax(sp, st, cyc);
    const segs = CFG.STATUS_ORDER.concat(CFG.RECOVERY_ORDER).map((code) => r.counts[code] ? h('i', { class: 's-' + code, style: 'width:' + (st.total ? (r.counts[code] / st.total) * 100 : 0) + '%' }) : null);
    const label = r.name + ': ' + CFG.STATUS_ORDER.concat(CFG.RECOVERY_ORDER).map((c) => CFG.STATUS[c].label + ' ' + fa(r.counts[c])).join('، ');
    return h('section', { class: 'card stat-card', 'aria-label': r.name },
      h('div', { class: 'big-line' },
        h('div', { class: 'row' }, h('h3', {}, r.name), levelChip(r.level)),
        h('span', { class: 'pct tabular' }, scoreEl(em))),
      em && !em.done ? h('div', { class: 'row small muted', style: 'justify-content:space-between' }, h('span', {}, 'موفقیت تا امروز'), h('b', { class: 'tabular' }, em.succ === null ? '—' : fa(em.succ) + '٪')) : null,
      S.settings.mapStyle === 'bar' || !cyc ? h('div', { class: 'meter', role: 'img', 'aria-label': label }, segs) : cycleGrid(cyc, sr, today),
      h('div', { class: 'counts tabular' },
        CFG.STATUS_ORDER.map((code) => h('span', {}, h('span', { 'aria-hidden': 'true' }, CFG.STATUS[code].emoji), CFG.STATUS[code].short + ' ' + fa(r.counts[code]))),
        r.counts.RECOVERING + r.counts.RECOVERED ? h('span', {}, h('span', { 'aria-hidden': 'true' }, '🔵'), 'بازیابی ' + fa(r.counts.RECOVERING + r.counts.RECOVERED)) : null,
        h('span', { class: 'muted' }, 'ثبت‌نشده ' + fa(r.unlogged))));
  }

  /* ------------------------- Screen: عادت‌ها ---------------------- */
  function screenHabits() {
    const root = h('div', { class: 'stack' });
    root.append(h('button', { class: 'btn primary block', type: 'button', 'aria-label': 'عادت جدید', title: 'عادت جدید', id: 'new-habit', onclick: () => openHabitSheet(null) }, icon('plus', 24)));
    if (C.chainsUnlocked(S)) root.append(h('a', { class: 'btn block chain-link', href: '#chains', id: 'open-chains' }, icon('chains', 20), ' زنجیره‌های عادت' + (S.chains.length ? ' (' + fa(S.chains.length) + ')' : '')));
    root.append(h('a', { class: 'btn block', href: 'goals.html', id: 'open-goals', style: 'text-align:center;text-decoration:none', onclick: givePass }, 'هدف‌نویسی'));
    const actives = S.habits.filter((x) => x.active);
    const inactives = S.habits.filter((x) => !x.active);
    if (!S.habits.length) {
      root.append(emptyState('هنوز عادتی نداری', 'برای هر عادت سه لقمه تعریف می‌شود: کوچک (کار هر روز)، ویژه (نسخه‌ی ساده‌تر) و اضطراری.', null));
      return root;
    }
    const cyc = C.activeCycle(S);
    actives.forEach((hb) => root.append(habitListCard(hb, cyc)));
    if (inactives.length) {
      root.append(h('button', { class: 'btn ghost block', type: 'button', 'aria-expanded': ui.showInactive ? 'true' : 'false', onclick: () => { ui.showInactive = !ui.showInactive; render(); } },
        (ui.showInactive ? 'پنهان کردن' : 'نمایش') + ' عادت‌های غیرفعال (' + fa(inactives.length) + ')'));
      if (ui.showInactive) inactives.forEach((hb) => root.append(habitListCard(hb, cyc)));
    }
    return root;
  }
  function habitListCard(hb, cyc) {
    const lvl = C.habitLevel(S, hb);
    return h('section', { class: 'list-btn', 'data-habit': hb.id },
      h('div', { class: 'row', style: 'justify-content:space-between; width:100%' },
        h('div', { class: 'row' }, h('h3', {}, hb.name), hb.hasUnit !== false && hb.unit ? h('span', { class: 'chip' }, hb.unit) : null, hb.active ? null : h('span', { class: 'badge CANCELED' }, 'غیرفعال')),
        levelChip(lvl)),
      goalChips(hb, hb.unit),
      null,
      h('span', { class: 'tiny muted stage-line', 'data-stage': hb.stage }, stageLine(hb) + (hb.deactivatedAt ? ' · غیرفعال از ' + C.formatJalali(hb.deactivatedAt) : '')),
      h('div', { class: 'row', style: 'flex-wrap:wrap' },
        ibtn('pencil', 'ویرایش عادت', { attrs: { 'data-h-edit': hb.id } }, () => openHabitSheet(hb)),
        ibtn(hb.active ? 'pause' : 'play', hb.active ? 'غیرفعال‌سازی عادت' : 'فعال‌سازی دوباره', { attrs: { 'data-h-toggle': hb.id } }, () => { if (hb.active) openDeactivateHabitSheet(hb); else { C.setHabitActive(S, hb.id, true, C.todayISO()); commit(); toast('عادت فعال شد'); } }),
        ibtn('trash', 'حذف عادت', { cls: 'danger', attrs: { 'data-h-del': hb.id } }, () => openDeleteHabitSheet(hb))));
  }
  function openDeactivateHabitSheet(hb) {
    openSheet('غیرفعال‌سازی عادت', (api) => h('div', { class: 'stack', id: 'deact-confirm' },
      h('div', { class: 'notice warn' }, '«' + hb.name + '» از ثبت روزانه کنار می‌رود ولی ثبت‌های قبلی‌اش می‌مانند. هر وقت خواستی دوباره فعالش کن.'),
      h('div', { class: 'actions' },
        h('button', { class: 'btn danger solid', type: 'button', id: 'deact-ok', onclick: safe(() => { C.setHabitActive(S, hb.id, false, C.todayISO()); commit(); api.close(); toast('عادت غیرفعال شد'); }) }, 'تأیید غیرفعال‌سازی'),
        h('button', { class: 'btn', type: 'button', id: 'deact-cancel', onclick: api.close }, 'لغو'))));
  }
  function openDeleteHabitSheet(hb) {
    openSheet('حذف عادت', (api) => {
      const n = S.logs.filter((l) => l.habitId === hb.id).length;
      return h('div', { class: 'stack', id: 'del-confirm' },
        h('div', { class: 'notice err' }, '«' + hb.name + '» و ' + fa(n) + ' ثبت آن برای همیشه حذف می‌شود. اگر فقط نمی‌خواهی نمایش داده شود، «غیرفعال‌سازی عادت» را بزن. قبل از حذف یک نسخه‌ی خودکار ساخته می‌شود.'),
        h('div', { class: 'actions' },
          h('button', { class: 'btn danger solid', type: 'button', id: 'del-confirm-ok', onclick: safe(() => { AB.take('before-delete'); C.deleteHabit(S, hb.id); commit(); api.close(); toast('عادت حذف شد'); }) }, 'تأیید حذف'),
          h('button', { class: 'btn', type: 'button', id: 'del-cancel', onclick: api.close }, 'لغو')));
    });
  }

  function openHabitSheet(habit) {
    const today = C.todayISO();
    const cyc = C.activeCycle(S);
    const inCycle = !!(habit && cyc && cyc.goals.some((g) => g.habitId === habit.id));
    openSheet(habit ? 'ویرایش عادت' : 'عادت جدید', (api) => {
      const startUnit = habit ? habit.hasUnit !== false : true;
      const hasUnit = h('input', { type: 'checkbox', id: 'hf-hasunit', checked: startUnit });
      const name = h('input', { class: 'input', id: 'hf-name', value: habit ? habit.name : '', maxlength: '60', autocomplete: 'off', placeholder: 'مثلاً مطالعه' });
      const unit = h('input', { class: 'input', id: 'hf-unit', value: habit ? habit.unit : '', maxlength: '20', autocomplete: 'off', placeholder: 'صفحه، دقیقه، لیوان…' });
      const unitField = field('واحد', unit);
      const small = amountInput('hf-small', habit ? habit.small : null, startUnit);
      const special = amountInput('hf-special', habit ? habit.special : null, startUnit);
      const emerg = amountInput('hf-emerg', habit ? habit.emergency : null, startUnit);
      const noEm = h('input', { type: 'checkbox', id: 'hf-noem', checked: !!(habit && habit.noEmergency) });
      const emField = field('لقمه اضطراری', emerg);
      const smallField = field('لقمه کوچک', small);
      const syncEm = () => { emField.hidden = noEm.checked; };
      noEm.addEventListener('change', syncEm); syncEm();
      const hint = h('span', { class: 'tiny muted' });
      const amtBox = h('div', { class: startUnit ? 'grid3' : 'stack', id: 'amt-box', style: 'gap:8px' }, smallField, field('لقمه ویژه', special), emField);
      const sync = () => {
        const u = hasUnit.checked;
        amtBox.className = u ? 'grid3' : 'stack';
        unitField.hidden = !u;
        [small, special, emerg].forEach((i) => {
          i.setAttribute('inputmode', u ? 'decimal' : 'text');
          if (u) i.removeAttribute('maxlength'); else i.setAttribute('maxlength', '300');
        });
        setTimeout(() => [small, special, emerg].forEach(growBox), 0);
        hint.textContent = u ? 'فقط عدد وارد کن؛ واحد کنار عدد نشان داده می‌شود.' : 'هر متنی تا ۳۰۰ نویسه می‌توانی بنویسی؛ مثلاً «سلام و صدقه صبحگاهی، دعای عهد بعد از نماز صبح».';
      };
      hasUnit.addEventListener('change', sync); sync();
      const cc = h('input', { class: 'input', id: 'hf-cc', inputmode: 'numeric', autocomplete: 'off', value: fa(habit ? habit.cycleCount : (cyc ? 1 : 0)) });
      const stage = stageSelect('hf-stage', habit ? habit.stage : 'BUILDING');
      const ccField = field('شماره چله عادت', cc, 'عادت الان در چندمین چله خودش است؛ از ۱ شروع می‌شود و بعد از هر دوره بالا می‌رود (با شکست تازه‌کار به ۱ برمی‌گردد). از چله ' + fa(S.settings.semiFromCycle) + ' یا با وضعیت ملکه‌سازی/ملکه شده، سطح عادت «کاربلد» است.');
      const negative = h('input', { type: 'checkbox', id: 'hf-negative', checked: !!(habit && habit.negative) });
      const apply = inCycle ? h('input', { type: 'checkbox', id: 'hf-apply', checked: true }) : null;
      const ms = (habit && habit.micros ? habit.micros : []).map((m) => ({ id: m.id, name: m.name, amount: m.amount || '' }));
      const mBox = h('div', { class: 'stack', id: 'micro-box', style: 'gap:6px' });
      const drawM = () => { smallField.hidden = ms.length > 0; mBox.replaceChildren(...ms.map((m, i) => h('div', { class: 'row', 'data-micro-row': String(i), style: 'flex-wrap:nowrap;gap:6px' },
        h('input', { class: 'input', style: 'flex:0 0 34%;min-width:0', maxlength: '60', placeholder: 'نام (قابل‌ویرایش)', 'aria-label': 'نام ریزلقمه ' + fa(i + 1), value: m.name, oninput: (e) => { m.name = e.target.value; } }),
        h('input', { class: 'input grow', maxlength: '30', placeholder: 'کیفیت یا مقدار', 'aria-label': 'مقدار ریزلقمه ' + fa(i + 1), value: m.amount, oninput: (e) => { m.amount = e.target.value; } }),
        h('button', { class: 'btn icon-btn sm', type: 'button', 'aria-label': 'حذف ریزلقمه', onclick: () => { ms.splice(i, 1); drawM(); } }, icon('close', 18))))); };
      drawM();
      const microSection = h('div', { class: 'stack', id: 'micro-section', style: 'gap:6px' }, h('span', { class: 'lbl small muted' }, 'ریزلقمه‌ها (اختیاری)'),
        h('p', { class: 'tiny muted' }, 'ریزلقمه‌ها جایگزین لقمه کوچک‌اند؛ با افزودن آن‌ها دیگر لازم نیست لقمه کوچک بنویسی. نام‌ها خودکار «ریزلقمه ۱، ۲، …» است و قابل‌ویرایش؛ فقط کیفیت یا مقدار را بنویس. همه انجام شد ← لقمه کوچک؛ حداقل نصف ← ویژه؛ کمتر از نصف ولی دست‌کم یکی ← اضطراری. مقدار هر ریزلقمه فقط برای نمایش است.'),
        mBox, h('button', { class: 'btn sm', type: 'button', id: 'micro-add', onclick: () => { if (ms.length >= 12) { toast('حداکثر ۱۲ ریزلقمه'); return; } let k = 1; while (ms.some((x) => x.name === 'ریزلقمه ' + fa(k))) k += 1; ms.push({ id: '', name: 'ریزلقمه ' + fa(k), amount: '' }); drawM(); } }, '+ ریزلقمه'));
      const err = errBox();
      const save = h('button', {
        class: 'btn primary', type: 'button',
        onclick: () => {
          try {
            const data = { name: name.value, hasUnit: hasUnit.checked, unit: unit.value, small: small.value, special: special.value, emergency: emerg.value, noEmergency: noEm.checked, cycleCount: cc.value, stage: stage.value, negative: negative.checked, micros: ms.map((m) => ({ id: m.id, name: m.name, amount: m.amount })) };
            let reg = 0;
            if (habit) C.updateHabit(S, habit.id, data, apply ? apply.checked : false);
            else reg = registerHabitInTable(C.addHabit(S, data, today));
            commit(); api.close(); toast(reg ? 'ذخیره شد و در جدول الف هم ثبت شد' : 'ذخیره شد');
          } catch (e) { showErr(err, e.message); }
        },
      }, 'ذخیره');
      return h('form', { class: 'stack', onsubmit: (e) => { e.preventDefault(); save.click(); } },
        habit ? null : h('button', { class: 'btn', type: 'button', id: 'lib-open', onclick: () => { api.close(); openLibrarySheet(); } }, 'انتخاب از جدول الف و کتابخانه'),
        field('نام عادت', name),
        h('label', { class: 'check', for: 'hf-hasunit' }, hasUnit, 'نوع عادت با واحد مشخص'),
        unitField,
        h('div', { class: 'stack', style: 'gap:6px' },
          h('span', { class: 'lbl small muted' }, 'مقدار هر لقمه (اختیاری)'),
          amtBox,
          h('label', { class: 'check', for: 'hf-noem' }, noEm, 'بدون لقمه اضطراری'),
          hint),
        microSection, field('وضعیت عادت', stage),
        ccField,
        h('label', { class: 'check', for: 'hf-negative' }, negative, 'عادت سلبی (ترک؛ در زنجیره نمی‌آید)'),
        apply ? h('label', { class: 'check', for: 'hf-apply' }, apply, 'اعمال تغییر مقدارها روی دوره فعال') : null,
        err,
        h('div', { class: 'actions' }, save, h('button', { class: 'btn', type: 'button', onclick: api.close }, 'انصراف')));
    });
  }

  /* ------------------------- Screen: دوره‌ها ---------------------- */
  function screenCycles(today) {
    const root = h('div', { class: 'stack' });
    const cyc = C.activeCycle(S);
    if (!S.settings.migrationDone) {
      root.append(h('section', { class: 'card stack', id: 'migrate-card' },
        h('h2', {}, 'انتقال از دفتر کاغذی'),
        h('p', { class: 'small muted' }, 'اگر چند دوره را روی کاغذ ثبت کرده‌ای، می‌توانی همه را اینجا وارد کنی تا تحلیل‌هایت کامل شود.'),
        h('button', { class: 'btn primary', type: 'button', id: 'migrate-open', onclick: () => openMigrationSheet() }, 'شروع انتقال')));
    }
    if (cyc) {
      const planned = C.plannedLength(cyc);
      root.append(h('section', { class: 'card stack', style: 'gap:10px', id: 'active-cycle-card' },
        h('div', { class: 'row', style: 'justify-content:space-between; flex-wrap:wrap; gap:6px' },
          h('div', { class: 'row', style: 'gap:8px' }, h('h2', {}, 'دوره ' + fa(cyc.number)), h('span', { class: 'badge ACTIVE' }, 'فعال')),
          h('div', { class: 'row', style: 'gap:4px' },
            ibtn('extend', 'تمدید', { cls: 'primary' }, () => openExtendSheet()),
            ibtn('pencil', 'ویرایش', {}, () => openEditCycleSheet(cyc)),
            cyc.paper ? ibtn('grid', 'ویرایش جدولی', {}, () => openGridSheet(cyc.id)) : null,
            ibtn('flag', 'پایان دوره', {}, () => openCloseSheet('DONE')),
            ibtn('trash', 'حذف دوره', { cls: 'danger', attrs: { id: 'del-active-cycle' } }, () => openDeleteCycleSheet(cyc)))),
        h('div', { class: 'small' }, 'از ' + C.formatJalali(cyc.startDate, { weekday: true }) + ' تا ' + C.formatJalali(C.plannedEnd(cyc), { weekday: true })),
        h('div', { class: 'small muted' }, fa(cyc.baseDays) + ' روز پایه' + (cyc.extensionDays ? ' + ' + fa(cyc.extensionDays) + ' روز تمدید = ' + fa(planned) + ' روز' : '')),
        h('div', { class: 'tiny muted' }, 'اهداف دوره (لقمه کوچک)'),
        h('div', { id: 'active-goals' }, compactGoals(cyc.goals))));
    } else {
      root.append(h('button', { class: 'btn primary block', type: 'button', onclick: () => openStartCycleSheet() }, icon('plus', 20), 'شروع دوره جدید'));
    }
    const past = S.cycles.filter((c) => c.status !== 'ACTIVE').sort((a, b) => b.number - a.number);
    if (past.length) {
      root.append(h('div', { class: 'section-title' }, 'تاریخچه دوره‌ها'));
      past.forEach((c) => root.append(historyCard(c, today)));
    } else if (!cyc) {
      root.append(emptyState('هنوز دوره‌ای نداری', 'هر دوره پایه ۴۰ روز است و می‌توانی تمدیدش کنی.', null));
    }
    return root;
  }
  function openReopenSheet(c) {
    openSheet('از سر گیری دوره', (api) => {
      const over = C.todayISO() > C.plannedEnd(c);
      return h('div', { class: 'stack' },
        h('p', {}, 'دوره ' + fa(c.number) + ' دوباره «فعال» می‌شود و ثبت روزانه‌اش ادامه پیدا می‌کند. ثبت‌های قبلی می‌مانند.'),
        over ? h('div', { class: 'notice warn' }, 'پایان برنامه‌ریزی‌شده‌ی این دوره گذشته است. اگر خواستی ادامه بدهی، بعد از از سر گیری آن را «تمدید» کن.') : null,
        h('div', { class: 'actions' },
          h('button', { class: 'btn primary', type: 'button', id: 'reopen-ok', onclick: safe(() => { C.reopenCycle(S, c.id); ui.date = null; ui.dashCycle = null; commit(); api.close(); toast('دوره از سر گرفته شد'); }) }, 'از سر گیری'),
          h('button', { class: 'btn', type: 'button', onclick: api.close }, 'انصراف')));
    });
  }
  function choiceSummary(c) {
    const ch = c.choices || [];
    const changed = ch.filter((x) => x.choice !== 'STABLE');
    if (!ch.length) return null;
    const txt = (x) => {
      const u = x.unit ? ' ' + x.unit : '';
      const amt = x.smallFrom !== null && x.smallTo !== null && String(x.smallFrom) !== String(x.smallTo) ? ' (' + x.smallFrom + ' ← ' + x.smallTo + u + ')' : '';
      const base = { UP: 'افزایش لقمه کوچک', DOWN: 'کاهش لقمه کوچک', ENTER: 'ورود به ملکه‌سازی', MADE: 'ملکه شده' }[x.choice] || '';
      return x.name + ': ' + base + amt + (x.stageFrom !== x.stageTo ? ' · ' + STAGE_LABEL[x.stageTo] : '');
    };
    return h('div', { class: 'stack choice-summary', style: 'gap:2px', 'data-choices': c.id },
      h('div', { class: 'tiny muted' }, 'وضعیت عادت‌ها در شروع این دوره'),
      ...changed.map((x) => h('div', { class: 'small' }, txt(x))),
      ch.length - changed.length ? h('div', { class: 'tiny muted' }, 'بقیه (' + fa(ch.length - changed.length) + ' عادت): تثبیت لقمه') : null);
  }
  function historyCard(c, today) {
    const st = C.cycleStats(S, c, today);
    const open = ui.openCycle === c.id;
    const card = h('section', { class: 'card stack', style: 'gap:10px' },
      h('button', {
        class: 'btn ghost block', type: 'button', style: 'justify-content:space-between; min-height:auto; padding:0; border:0', 'aria-expanded': open ? 'true' : 'false',
        onclick: () => { ui.openCycle = open ? null : c.id; render(); },
      },
        h('span', { class: 'row' }, h('b', {}, 'دوره ' + fa(c.number)), h('span', { class: 'badge ' + c.status }, CFG.CYCLE_STATUS[c.status])),
        h('span', { class: 'small muted tabular' }, scoreEl(earnedOfMax(C.cycleScore(S, c, today).pct, st, c)))),
      h('div', { class: 'small muted' }, C.formatJalali(st.start) + ' تا ' + C.formatJalali(st.end) + ' · ' + fa(st.total) + ' روز'),
      compactGoals(c.goals),
      choiceSummary(c),
      h('div', { class: 'row' }, h('button', { class: 'btn sm', type: 'button', onclick: () => openEditCycleSheet(c) }, 'ویرایش دوره'),
        c.paper ? h('button', { class: 'btn sm', type: 'button', onclick: () => openGridSheet(c.id) }, 'ویرایش جدولی') : null,
        (C.reopenableCycle(S) && C.reopenableCycle(S).id === c.id) ? ibtn('play', 'از سر گیری دوره', { cls: 'primary', attrs: { 'data-reopen': c.id } }, () => openReopenSheet(c)) : null,
        ibtn('trash', 'حذف دوره', { cls: 'danger', attrs: { 'data-del-cycle': c.id } }, () => openDeleteCycleSheet(c))));
    if (open) { const hsc = C.cycleScore(S, c, today); st.rows.forEach((r) => card.append(statCard(r, st, hsc.rows.find((x) => x.habitId === r.habitId), c, today))); }
    return card;
  }

  /* --- Jalali date picker (no range limit) + goals editor --- */
  function jalaliPicker(idBase, iso) {
    const j = C.toJalali(iso);
    let curDay = j.jd;
    const listeners = [];
    const year = h('input', { class: 'input', id: idBase + '-y', inputmode: 'numeric', autocomplete: 'off', value: fa(j.jy) });
    const month = h('select', { class: 'input', id: idBase + '-m' }, C.JALALI_MONTHS.map((n, i) => h('option', { value: String(i + 1), selected: i + 1 === j.jm }, n)));
    const day = h('select', { class: 'input', id: idBase + '-d' });
    const preview = h('p', { class: 'small muted', 'aria-live': 'polite' });
    function yearOk() { const y = C.parseNum(year.value); return y !== null && Number.isInteger(y) && y >= 1300 && y <= 1700 ? y : null; }
    function refresh() {
      const y = yearOk(), m = Number(month.value);
      const len = y !== null ? C.jalaliMonthLength(y, m) : 31;
      if (curDay > len) curDay = len;
      day.replaceChildren.apply(day, Array.from({ length: len }, (_, i) => h('option', { value: String(i + 1), selected: i + 1 === curDay }, fa(i + 1))));
      preview.textContent = y !== null ? C.formatJalali(C.fromJalali(y, m, curDay), { weekday: true }) + ' · میلادی \u2066' + C.fromJalali(y, m, curDay) + '\u2069' : 'سال را بین ۱۳۰۰ تا ۱۷۰۰ وارد کن.';
      listeners.forEach((fn) => fn());
    }
    year.addEventListener('input', refresh);
    month.addEventListener('change', refresh);
    day.addEventListener('change', () => { curDay = Number(day.value); refresh(); });
    refresh();
    return {
      el: h('div', { class: 'stack', style: 'gap:8px' }, h('div', { class: 'grid3' }, field('روز', day), field('ماه', month), field('سال', year)), preview),
      get() {
        const y = yearOk();
        if (y === null) throw new Error('سال را بین ۱۳۰۰ تا ۱۷۰۰ وارد کن.');
        return C.fromJalali(y, Number(month.value), curDay);
      },
      onChange(fn) { listeners.push(fn); },
    };
  }
  function goalsEditor(items) {
    const rows = items.map((it) => {
      const hu = it.hasUnit !== false;
      const touched = { v: false };
      return {
        it: it, hu: hu, touched: touched, tag: goalTag(),
        s: amountInput('ge-s-' + it.id.slice(0, 8), it.small, hu), p: amountInput('ge-p-' + it.id.slice(0, 8), it.special, hu), e: it.noEmergency ? null : amountInput('ge-e-' + it.id.slice(0, 8), it.emergency, hu),
      };
    });
    return {
      applyGoals(keep) {
        rows.forEach((r) => {
          const g = keep[r.it.id]; if (!r.bound) { r.bound = true; r.s.addEventListener('input', () => { r.touched.v = true; }); }
          if (r.touched.v) return;
          r.s.value = amountValue(g && g.hm === 'up' && g.amt ? g.amt : r.it.small); setTimeout(() => growBox(r.s), 0);
          showTag(r.tag, g ? (g.hm === 'up' ? 'افزایش لقمه کوچک به ' + g.amt : 'بدون تغییر لقمه کوچک') : '');
        });
      },
      el: h('div', {}, rows.map((r) => h('div', { class: 'goal-row' },
        h('div', { class: 'row', style: 'justify-content:space-between' }, h('h3', {}, r.it.name), r.hu && r.it.unit ? h('span', { class: 'chip' }, r.it.unit) : null), r.tag,
        h('div', { class: 'grid3' }, field('لقمه کوچک', r.s), field('لقمه ویژه', r.p), r.e ? field('لقمه اضطراری', r.e) : null)))),
      values() { return rows.map((r) => ({ habitId: r.it.id, small: r.s.value, special: r.p.value, emergency: r.e ? r.e.value : undefined })); },
    };
  }

  /* هدف‌های ماهی که تاریخ شروع دوره در آن است */
  function goalPlan(iso) {
    const g = goalsGet(); const plan = { keep: {}, fresh: [] };
    if (!g || !Array.isArray(g.per)) return plan;
    const i = g.per.findIndex((p) => p && iso >= p[0] && iso <= p[1]); if (i < 0) return plan;
    const list = ((i < 3 ? g.items : g.next) || []).filter((x) => x && x.k === 'habit' && x.col === i % 3);
    const have = S.habits.map((x) => x.name.trim().toLowerCase());
    list.forEach((x) => {
      const id = x.src && x.src.id;
      if ((x.hm === 'up' || x.hm === 'same') && id) { if (!plan.keep[id] || x.hm === 'up') plan.keep[id] = { hm: x.hm, amt: String(x.amt || '').trim() }; }
      else if (x.hm === 'new') { const n = String(x.n || '').trim(); if (n && have.indexOf(n.toLowerCase()) < 0 && !plan.fresh.some((y) => y.n === n)) plan.fresh.push({ n: n, det: String(x.det || '') }); }
    });
    return plan;
  }
  const goalTag = () => h('div', { class: 'tiny goal-from', hidden: true });
  function showTag(el, text) { el.hidden = !text; el.textContent = text ? 'از هدف‌نویسی: ' + text : ''; }
  // عادت‌های تازه‌ی هدف‌نویسی؛ فقط با زدن «شروع دوره» ساخته می‌شوند
  function freshHabitsBox() {
    let rows = [], key = null;
    const el = h('div', { class: 'stack', id: 'sc-fresh' });
    return {
      el: el,
      set(list) {
        const k = JSON.stringify(list); if (k === key) return; key = k;
        rows = list.map((x, i) => {
          const r = { x: x, on: h('input', { type: 'checkbox', id: 'sc-new-' + i }), unit: h('input', { class: 'input', id: 'sc-new-u-' + i, maxlength: '20' }), s: h('input', { class: 'input', id: 'sc-new-s-' + i, maxlength: '300', value: x.det }), p: h('input', { class: 'input', id: 'sc-new-p-' + i, maxlength: '300' }), e: h('input', { class: 'input', id: 'sc-new-e-' + i, maxlength: '300' }) };
          const body = h('div', { class: 'stack', hidden: true }, field('واحد (اگر عددی است)', r.unit), field('لقمه کوچک', r.s), field('لقمه ویژه', r.p), field('لقمه اضطراری', r.e));
          r.on.addEventListener('change', () => { body.hidden = !r.on.checked; });
          r.el = h('div', { class: 'goal-row' }, h('label', { class: 'row', style: 'gap:8px;align-items:center' }, r.on, h('b', {}, x.n)), h('div', { class: 'tiny muted' }, 'از هدف‌نویسی: عادت جدید'), body);
          return r;
        });
        el.replaceChildren(...(rows.length ? [h('div', { class: 'lbl small muted' }, 'عادت‌های تازه از هدف‌نویسی (تیک بزن تا اضافه شوند)'), ...rows.map((r) => r.el)] : []));
      },
      picked() {
        return rows.filter((r) => r.on.checked).map((r) => { const u = r.unit.value.trim(); return { name: r.x.n, hasUnit: !!u, unit: u, small: r.s.value, special: r.p.value, emergency: r.e.value }; });
      },
    };
  }
  const CHOICE_LABEL = { STABLE: 'تثبیت لقمه', UP: 'افزایش لقمه کوچک', DOWN: 'کاهش لقمه کوچک', ENTER: 'ورود به ملکه‌سازی', MADE: 'ملکه شده' };
  // هر عادت: وضعیت فعلی، انتخاب، و (فقط برای افزایش/کاهش) مقدارهای تازه
  function startChoicesEditor(habits) {
    const rows = habits.map((hb) => {
      const hu = hb.hasUnit !== false; const id8 = hb.id.slice(0, 8);
      const opts = C.startOptions(S, hb);
      const order = ['STABLE', 'UP', 'DOWN', 'ENTER', 'MADE'].filter((k) => opts[k]);
      const sel = h('select', { class: 'input', id: 'sc-ch-' + id8, 'data-choice': hb.id }, order.map((k) => {
        const o = opts[k];
        const lbl = CHOICE_LABEL[k] + (k === 'UP' && hb.stage !== 'BUILDING' ? ' (برمی‌گردد به عادت‌سازی)' : '') + (o.ok ? '' : ' — بسته: ' + o.reason);
        return h('option', { value: k, disabled: !o.ok }, lbl);
      }));
      const s = amountInput('sc-s-' + id8, hb.small, hu), p = amountInput('sc-p-' + id8, hb.special, hu), e = hb.noEmergency ? null : amountInput('sc-e-' + id8, hb.emergency, hu);
      const hasM = !!(hb.micros && hb.micros.length);
      const ms = (hb.micros || []).map((m) => ({ id: m.id, name: m.name, amount: m.amount || '' }));
      const mBox = h('div', { class: 'stack', style: 'gap:6px' });
      const drawM = () => { mBox.replaceChildren(...ms.map((m, i) => h('div', { class: 'row', 'data-micro-row': String(i), style: 'flex-wrap:nowrap;gap:6px' },
        h('input', { class: 'input', style: 'flex:0 0 34%;min-width:0', maxlength: '60', 'aria-label': 'نام ریزلقمه ' + fa(i + 1), value: m.name, oninput: (ev) => { m.name = ev.target.value; } }),
        h('input', { class: 'input grow', maxlength: '30', placeholder: 'کیفیت یا مقدار', 'aria-label': 'مقدار ریزلقمه ' + fa(i + 1), value: m.amount, oninput: (ev) => { m.amount = ev.target.value; } }),
        h('button', { class: 'btn icon-btn sm', type: 'button', 'aria-label': 'حذف ریزلقمه', onclick: () => { ms.splice(i, 1); drawM(); } }, icon('close', 18))))); };
      if (hasM) drawM();
      const mSec = hasM ? h('div', { class: 'stack', style: 'gap:6px' }, h('span', { class: 'lbl small muted' }, 'ریزلقمه‌ها در دوره‌ی جدید'),
        h('p', { class: 'tiny muted' }, 'فقط برای دوره‌ی جدید عوض می‌شود؛ دوره‌های قبل و تیک‌های قبلی ریزلقمه‌ها همان‌طور می‌مانند.'),
        mBox, h('button', { class: 'btn sm', type: 'button', onclick: () => { if (ms.length >= 12) { toast('حداکثر ۱۲ ریزلقمه'); return; } let k = 1; while (ms.some((x) => x.name === 'ریزلقمه ' + fa(k))) k += 1; ms.push({ id: '', name: 'ریزلقمه ' + fa(k), amount: '' }); drawM(); } }, '+ ریزلقمه')) : null;
      const amounts = h('div', { class: hasM ? 'stack' : 'grid3', hidden: true }, hasM ? mSec : field('لقمه کوچک', s), field('لقمه ویژه', p), e ? field('لقمه اضطراری', e) : null);
      const note = h('div', { class: 'tiny muted' });
      const blocked = C.blockReasons(S, hb.id);
      const sync = () => { const k = sel.value; amounts.hidden = !(k === 'UP' || k === 'DOWN'); note.textContent = blocked.length ? 'افزایش و ورود به وضعیت بعدی بسته است: ' + blocked.join('، ') + '.' : ''; };
      const tag = goalTag(); const touched = { v: false };
      sel.addEventListener('change', () => { touched.v = true; sync(); });
      s.addEventListener('input', () => { touched.v = true; });
      sync();
      const apply = (g) => {
        if (touched.v) return;
        sel.value = 'STABLE'; s.value = amountValue(hb.small); let text = '';
        if (g && g.hm === 'same') text = 'بدون تغییر لقمه کوچک';
        else if (g && g.hm === 'up') {
          const n = C.parseNum(g.amt); const lower = hu && !hasM && typeof hb.small === 'number' && !(n !== null && n > hb.small);
          if (!opts.UP || !opts.UP.ok) text = 'افزایش لقمه کوچک؛ فعلاً بسته است، «تثبیت» انتخاب شد.';
          else if (!hasM && (!g.amt || lower)) text = 'افزایش لقمه کوچک؛ مقدار هدف از لقمه‌ی فعلی بیشتر نیست، «تثبیت» انتخاب شد.';
          else { sel.value = 'UP'; if (!hasM) s.value = g.amt; text = 'افزایش لقمه کوچک' + (hasM ? '؛ ریزلقمه‌ها را تغییر بده.' : ' به ' + g.amt); }
        }
        showTag(tag, text); sync(); setTimeout(() => growBox(s), 0);
      };
      return { apply: apply, hb: hb, sel: sel, s: s, p: p, e: e, ms: hasM ? ms : null, el: h('div', { class: 'goal-row', 'data-start-row': hb.id }, h('div', { class: 'row', style: 'justify-content:space-between' }, h('h3', {}, hb.name), levelChip(C.habitLevel(S, hb))), h('div', { class: 'tiny muted' }, stageLine(hb)), tag, field('برای این دوره', sel), amounts, note) };
    });
    return {
      el: h('div', {}, rows.map((r) => r.el)),
      applyGoals(keep) { rows.forEach((r) => r.apply(keep[r.hb.id])); },
      values() {
        const choices = {}; const goals = [];
        rows.forEach((r) => { choices[r.hb.id] = r.sel.value; if (r.sel.value === 'UP' || r.sel.value === 'DOWN') goals.push(r.ms ? { habitId: r.hb.id, micros: r.ms.map((m) => ({ id: m.id, name: m.name, amount: m.amount })), special: r.p.value, emergency: r.e ? r.e.value : undefined } : { habitId: r.hb.id, small: r.s.value, special: r.p.value, emergency: r.e ? r.e.value : undefined }); });
        return { choices: choices, goals: goals };
      },
    };
  }

  function openStartCycleSheet() {
    const today = C.todayISO();
    const free = C.firstFreeDate(S);
    if (!C.activeHabits(S).length && !goalPlan(free && free > today ? free : today).fresh.length) { toast('ابتدا یک عادت فعال اضافه کن.'); goTab('habits'); return; }
    openSheet('شروع دوره جدید', (api) => {
      const num = h('input', { class: 'input', id: 'sc-num', inputmode: 'numeric', value: fa(C.nextCycleNumber(S)) });
      const days = h('input', { class: 'input', id: 'sc-days', inputmode: 'numeric', value: fa(S.settings.baseDays) });
      const picker = jalaliPicker('sc-start', free && free > today ? free : today);
      const hasPrev = !!C.previousCycle(S);
      const goals = hasPrev ? startChoicesEditor(C.activeHabits(S)) : goalsEditor(C.activeHabits(S).map((hb) => ({ id: hb.id, name: hb.name, hasUnit: hb.hasUnit !== false, unit: hb.unit, small: hb.small, special: hb.special, emergency: hb.emergency, noEmergency: hb.noEmergency === true })));
      const err = errBox();
      const fresh = freshHabitsBox();
      const applyPlan = () => { let d; try { d = picker.get(); } catch (e) { return; } const p = goalPlan(d); goals.applyGoals(p.keep); fresh.set(p.fresh); };
      picker.onChange(applyPlan); applyPlan();
      const go = h('button', {
        class: 'btn primary', type: 'button',
        onclick: () => {
          try {
            const vals = goals.values();
            // عادت‌های تازه روی یک رونوشت ساخته می‌شوند تا اگر شروع دوره خطا داد چیزی نیمه‌کاره نماند
            const add = fresh.picked();
            const target = add.length ? C.normalizeState(JSON.parse(JSON.stringify(S))) : S;
            add.forEach((x) => C.addHabit(target, x, C.todayISO()));
            C.startCycle(target, hasPrev ? { startDate: picker.get(), baseDays: days.value, number: num.value, choices: vals.choices, goals: vals.goals } : { startDate: picker.get(), baseDays: days.value, number: num.value, goals: vals });
            S = target; ui.date = null; ui.dashCycle = null;
            commit(); api.close(); goTab('today'); toast('دوره شروع شد');
          } catch (e) { showErr(err, e.message); }
        },
      }, 'شروع دوره');
      return h('div', { class: 'stack' },
        h('div', { class: 'grid2' }, field('شماره دوره', num), field('روزهای پایه', days)),
        h('div', { class: 'lbl small muted' }, 'تاریخ شروع (هر تاریخی)'),
        picker.el,
        h('div', { class: 'section-title' }, hasPrev ? 'وضعیت هر عادت در این دوره' : 'اهداف دوره (مقدار لقمه‌ها)'),
        fresh.el, goals.el, err,
        h('div', { class: 'actions' }, go, h('button', { class: 'btn', type: 'button', onclick: api.close }, 'انصراف')));
    });
  }

  function openEditCycleSheet(cyc) {
    openSheet('ویرایش دوره ' + fa(cyc.number), (api) => {
      const num = h('input', { class: 'input', id: 'ec-num', inputmode: 'numeric', value: fa(cyc.number) });
      const base = h('input', { class: 'input', id: 'ec-base', inputmode: 'numeric', value: fa(cyc.baseDays) });
      const ext = h('input', { class: 'input', id: 'ec-ext', inputmode: 'numeric', value: fa(cyc.extensionDays) });
      const picker = jalaliPicker('ec-start', cyc.startDate);
      const goals = goalsEditor(cyc.goals.map((g) => ({ id: g.habitId, name: g.name, hasUnit: g.hasUnit !== false, unit: unitOf(g.habitId), small: g.small, special: g.special, emergency: g.emergency, noEmergency: g.noEmergency === true })));
      const info = h('p', { class: 'small muted', 'aria-live': 'polite' });
      const warn = h('div', { class: 'notice warn', hidden: true });
      const err = errBox();
      const check = () => {
        warn.hidden = true; info.textContent = '';
        let iso;
        try { iso = picker.get(); } catch (e) { return; }
        const b = C.parseNum(base.value), x = C.parseNum(ext.value);
        if (b !== null && x !== null && Number.isInteger(b) && Number.isInteger(x) && b >= 1 && x >= 0) {
          info.textContent = 'طول دوره: ' + fa(b + x) + ' روز · پایان: ' + C.formatJalali(C.addDays(iso, b + x - 1), { weekday: true });
        }
        const n = C.orphanedLogCount(S, cyc.id, { startDate: iso, baseDays: base.value, extensionDays: ext.value });
        if (n > 0) { warn.textContent = fa(n) + ' ثبت با این تغییر از بازه دوره بیرون می‌افتد و در آمار حساب نمی‌شود.'; warn.hidden = false; }
      };
      [base, ext].forEach((i) => i.addEventListener('input', check));
      picker.onChange(check); check();
      const save = h('button', {
        class: 'btn primary', type: 'button',
        onclick: () => {
          try {
            C.updateCycle(S, cyc.id, { number: num.value, startDate: picker.get(), baseDays: base.value, extensionDays: ext.value, goals: goals.values() });
            ui.date = null; commit(); api.close(); toast('دوره ذخیره شد');
          } catch (e) { showErr(err, e.message); }
        },
      }, 'ذخیره');
      const delNote = h('div', { class: 'notice err' });
      const confirmView = h('div', { class: 'stack', id: 'del-confirm', hidden: true });
      const delBtn = h('button', {
        class: 'btn danger', type: 'button', id: 'del-cycle',
        onclick: () => {
          const n = C.cycleLogsToDelete(S, cyc).length;
          delNote.textContent = 'دوره ' + fa(cyc.number) + ' و ' + fa(n) + ' ثبت داخل آن برای همیشه حذف می‌شود. شماره چله عادت‌ها تغییر نمی‌کند؛ اگر لازم بود از صفحه عادت‌ها اصلاحش کن. قبل از حذف یک نسخه پشتیبان خودکار گرفته می‌شود.';
          form.hidden = true; confirmView.hidden = false;
        },
      }, 'حذف دوره');
      confirmView.append(delNote, h('div', { class: 'actions' },
        h('button', {
          class: 'btn danger solid', type: 'button', id: 'del-confirm-ok',
          onclick: safe(() => {
            AB.take('before-delete');
            C.deleteCycle(S, cyc.id);
            ui.date = null; ui.dashCycle = null; ui.openCycle = null;
            commit(); api.close(); toast('دوره حذف شد');
          }),
        }, 'تأیید حذف'),
        h('button', { class: 'btn', type: 'button', id: 'del-cancel', onclick: () => { confirmView.hidden = true; form.hidden = false; } }, 'لغو')));
      const form = h('div', { class: 'stack' },
        field('شماره دوره', num),
        h('div', { class: 'grid2' }, field('روزهای پایه', base), field('روزهای تمدید', ext)),
        h('div', { class: 'lbl small muted' }, 'تاریخ شروع'),
        picker.el, info, warn,
        h('div', { class: 'section-title' }, 'اهداف دوره (مقدار لقمه‌ها)'),
        goals.el, err,
        h('div', { class: 'actions' }, save, h('button', { class: 'btn', type: 'button', onclick: api.close }, 'انصراف'), delBtn));
      return h('div', { class: 'stack' }, form, confirmView);
    });
  }

  function openDeleteCycleSheet(c) {
    openSheet('حذف دوره', (api) => {
      const n = C.cycleLogsToDelete(S, c).length;
      return h('div', { class: 'stack', id: 'del-confirm' },
        h('div', { class: 'notice err' }, 'دوره ' + fa(c.number) + ' و ' + fa(n) + ' ثبت داخل آن برای همیشه حذف می‌شود. شماره چله عادت‌ها تغییر نمی‌کند. قبل از حذف یک نسخه‌ی خودکار ساخته می‌شود.'),
        h('div', { class: 'actions' },
          h('button', { class: 'btn danger solid', type: 'button', id: 'del-confirm-ok', onclick: safe(() => {
            AB.take('before-delete'); C.deleteCycle(S, c.id);
            ui.date = null; ui.dashCycle = null; ui.openCycle = null;
            commit(); api.close(); toast('دوره حذف شد');
          }) }, 'تأیید حذف'),
          h('button', { class: 'btn', type: 'button', id: 'del-cancel', onclick: api.close }, 'لغو')));
    });
  }

  // ===================== کتابخانه‌ی عادت‌ها (ثابت) و جدول الف (قابل‌ویرایش) =====================
  const noEmItem = (it) => (it.t ? it.t[2] === null : it.n[2] === null);
  function libLine(it) {
    if (it.t) return it.t;
    return it.n.map((v) => (v === null ? '' : C.fmtNum(v) + ' ' + it.u));
  }
  function emptyTable() { return LIBRARY.map((c) => ({ id: c.id, title: c.title, items: [] })); }
  // افزودن موردها به جدول الف؛ موردهای هم‌نام نادیده گرفته می‌شوند. entries: [{catId, catTitle, it}]
  function tableAdd(entries) {
    const next = JSON.parse(JSON.stringify(lib()));
    const names = new Set(); next.forEach((c) => c.items.forEach((x) => names.add(x.name.toLowerCase())));
    let added = 0;
    entries.forEach((e) => {
      if (names.has(e.it.name.toLowerCase())) return;
      let cat = next.find((c) => c.id === e.catId) || next.find((c) => c.title === e.catTitle);
      if (!cat) { cat = { id: e.catId, title: e.catTitle, items: [] }; next.push(cat); }
      cat.items.push(JSON.parse(JSON.stringify(e.it))); names.add(e.it.name.toLowerCase()); added += 1;
    });
    if (added) libSave(next);
    return added;
  }
  // عادتی که با فرم دستی ساخته شد، در سربرگ «سایر» جدول الف هم ثبت می‌شود
  function registerHabitInTable(hb) {
    try {
      const noEm = hb.noEmergency === true || hb.emergency === null;
      const it = hb.hasUnit ? { name: hb.name, u: hb.unit, n: [hb.small, hb.special, noEm ? null : hb.emergency] } : { name: hb.name, t: [String(hb.small), String(hb.special), noEm ? null : String(hb.emergency)] };
      return tableAdd([{ catId: 'other', catTitle: 'سایر', it: it }]);
    } catch (e) { return 0; }
  }
  // برگه‌ی انتخاب چندتایی. o: {title, sources, hint, confirm, taken(src, it), takenLabel, onConfirm(entries, api)}
  function openPickSheet(o) {
    const SRC = { table: { label: 'جدول الف', get: () => lib() }, library: { label: 'کتابخانه عادت‌ها', get: () => LIBRARY } };
    const picked = new Map();
    let src = o.sources.length === 1 ? o.sources[0] : null; // با چند منبع، اول هیچ‌کدام باز نیست
    const tabs = {}; let q = '';
    openSheet(o.title, (api) => {
      const search = h('input', { class: 'input', type: 'search', id: 'lib-search', placeholder: 'جست‌وجوی نام', 'aria-label': 'جست‌وجوی نام', oninput: (e) => { q = e.target.value.trim().toLowerCase(); refresh(); } });
      const srcBar = o.sources.length > 1 ? h('div', { class: 'row seg', id: 'lib-src', role: 'tablist' }) : null;
      const bar = h('div', { class: 'row seg', role: 'tablist', id: 'lib-tabs', style: 'flex-wrap:wrap' });
      const body = h('div', { class: 'stack', id: 'lib-body' });
      const addBtn = h('button', { class: 'btn primary', type: 'button', id: 'lib-add', disabled: true, onclick: safe(() => { o.onConfirm(Array.from(picked.values()), api); }) }, o.confirm);
      const sync = () => { addBtn.disabled = picked.size === 0; addBtn.textContent = picked.size ? o.confirm + ' (' + fa(picked.size) + ')' : o.confirm; };
      const refresh = () => {
        const data = src ? SRC[src].get() : [];
        if (srcBar) srcBar.replaceChildren(...o.sources.map((k) => h('button', { class: 'btn sm' + (src === k ? ' primary' : ''), type: 'button', role: 'tab', 'aria-selected': src === k ? 'true' : 'false', 'data-libsrc': k, onclick: () => { src = src === k ? null : k; refresh(); } }, SRC[k].label)));
        if (!src) { bar.replaceChildren(); body.replaceChildren(h('p', { class: 'small muted', id: 'lib-pick-hint' }, 'یکی از دو گزینه‌ی بالا را بزن تا زیربخش‌هایش باز شود.')); return; }
        if (!tabs[src] || !data.some((c) => c.id === tabs[src])) tabs[src] = (data.find((c) => c.items.length) || data[0] || { id: '' }).id;
        search.hidden = !src;
        bar.hidden = !!q;
        bar.replaceChildren(...data.map((cat) => h('button', { class: 'btn sm' + (tabs[src] === cat.id ? ' primary' : ''), type: 'button', role: 'tab', 'aria-selected': tabs[src] === cat.id ? 'true' : 'false', 'data-libtab': cat.id, onclick: () => { tabs[src] = cat.id; refresh(); } }, cat.title)));
        const cat = data.find((c) => c.id === tabs[src]) || { id: '', title: '', items: [] };
        const rows = q ? data.reduce((acc, c) => acc.concat(c.items.map((it, i) => ({ it: it, i: i, cat: c })).filter((x) => x.it.name.toLowerCase().indexOf(q) >= 0)), []) : cat.items.map((it, i) => ({ it: it, i: i, cat: cat }));
        if (q && !rows.length) { body.replaceChildren(h('p', { class: 'small muted', id: 'lib-empty' }, 'موردی با این نام پیدا نشد.')); return; }
        if (!rows.length) { body.replaceChildren(h('p', { class: 'small muted', id: 'lib-empty' }, src === 'table' ? 'این سربرگ جدول الف خالی است. از «کتابخانه عادت‌ها» انتخاب کن یا در تنظیمات جدول الف را پر کن.' : 'موردی نیست.')); return; }
        body.replaceChildren(...rows.map((rw) => {
          const it = rw.it; const cat = rw.cat; const i = rw.i;
          const dis = o.taken(src, it); const key = src + '|' + it.name; const id = 'lib-' + src + '-' + cat.id + '-' + i;
          const cb = h('input', { type: 'checkbox', id: id, checked: picked.has(key) || dis, disabled: dis, 'data-lib-item': it.name, onchange: (e) => { if (e.target.checked) picked.set(key, { src: src, it: it, catId: cat.id, catTitle: cat.title }); else picked.delete(key); sync(); } });
          const ls = libLine(it);
          return h('label', { class: 'card lib-item' + (dis ? ' dis' : ''), for: id },
            h('div', { class: 'row' }, cb, h('b', {}, it.name), dis ? h('span', { class: 'chip' }, o.takenLabel) : null),
            h('div', { class: 'tiny muted' }, '🟢 ' + ls[0]), h('div', { class: 'tiny muted' }, '🟡 ' + ls[1]),
            noEmItem(it) ? h('div', { class: 'tiny muted' }, 'بدون لقمه اضطراری') : h('div', { class: 'tiny muted' }, '🟠 ' + ls[2]));
        }));
      };
      refresh(); sync();
      return h('div', { class: 'stack' }, h('p', { class: 'small muted' }, o.hint), srcBar, search, bar, body,
        h('div', { class: 'actions' }, addBtn, h('button', { class: 'btn', type: 'button', onclick: api.close }, 'انصراف')));
    });
  }
  // ساخت عادت از جدول الف یا کتابخانه‌ی عادت‌ها (انتخاب از کتابخانه، آن مورد را در جدول الف هم ثبت می‌کند)
  function openLibrarySheet() {
    openPickSheet({
      title: 'انتخاب عادت', sources: ['table', 'library'], confirm: 'افزودن', takenLabel: 'از قبل هست',
      hint: 'چند عادت را می‌توانی با هم انتخاب کنی. موردی که از «کتابخانه عادت‌ها» برداری، در «جدول الف» هم ثبت می‌شود. شماره چله و سطح بعداً از «ویرایش عادت» قابل تنظیم است.',
      taken: (s, it) => S.habits.some((hb) => hb.name.toLowerCase() === it.name.toLowerCase()),
      onConfirm: (entries, api) => {
        const today = C.todayISO(); let ok = 0; const fails = []; const reg = [];
        entries.forEach((en) => {
          const it = en.it; const hasUnit = !!it.u; const noEm = noEmItem(it);
          try {
            C.addHabit(S, { name: it.name, hasUnit: hasUnit, unit: it.u || '', small: hasUnit ? it.n[0] : it.t[0], special: hasUnit ? it.n[1] : it.t[1], emergency: noEm ? '' : (hasUnit ? it.n[2] : it.t[2]), noEmergency: noEm }, today);
            ok += 1; if (en.src === 'library') reg.push(en);
          } catch (e) { fails.push(it.name + ': ' + e.message); }
        });
        if (reg.length) tableAdd(reg);
        commit(); api.close();
        toast(fa(ok) + ' عادت اضافه شد' + (fails.length ? ' (' + fa(fails.length) + ' ناموفق)' : ''));
      },
    });
  }
  // افزودن موردهای کتابخانه‌ی عادت‌ها به جدول الف (بدون ساخت عادت)
  function openLibToTableSheet() {
    openPickSheet({
      title: 'افزودن از کتابخانه عادت‌ها', sources: ['library'], confirm: 'افزودن به جدول الف', takenLabel: 'در جدول الف هست',
      hint: 'موردهایی که انتخاب کنی در جدول الف کپی می‌شوند و بعد می‌توانی ویرایششان کنی. کتابخانه عادت‌ها خودش تغییر نمی‌کند.',
      taken: (s, it) => lib().some((c) => c.items.some((x) => x.name.toLowerCase() === it.name.toLowerCase())),
      onConfirm: (entries, api) => { const n = tableAdd(entries); api.close(); toast(fa(n) + ' مورد به جدول الف افزوده شد'); openLibEditSheet(); },
    });
  }

  // ===================== ویرایش و پشتیبان جدول الف =====================
  const LIB_KEY = 'loqme:library';
  function libAmt(v, what) {
    const s = typeof v === 'string' ? v.trim() : '';
    if (!s) throw new Error('متن ' + what + ' خالی است.');
    if (s.length > 300) throw new Error('متن ' + what + ' بیشتر از ۳۰۰ نویسه است.');
    return s;
  }
  function libNorm(raw) {
    if (!Array.isArray(raw)) throw new Error('ساختار جدول الف نامعتبر است.');
    const ids = new Set(); const names = new Set();
    return raw.map((c, i) => {
      if (!c || typeof c.title !== 'string' || !c.title.trim()) throw new Error('عنوان سربرگ نامعتبر است.');
      let id = typeof c.id === 'string' && c.id ? c.id : 'c' + (i + 1);
      while (ids.has(id)) id += 'x';
      ids.add(id);
      const items = (Array.isArray(c.items) ? c.items : []).map((it) => {
        const name = it && typeof it.name === 'string' ? it.name.trim() : '';
        if (!name) throw new Error('نام یکی از موردها خالی است.');
        if (name.length > 60) throw new Error('نام «' + name.slice(0, 20) + '…» بیشتر از ۶۰ نویسه است.');
        if (names.has(name.toLowerCase())) throw new Error('نام تکراری در جدول الف: ' + name);
        names.add(name.toLowerCase());
        if (Array.isArray(it.t)) {
          if (it.t.length !== 3) throw new Error('هر مورد متنی باید سه لقمه داشته باشد.');
          const em = it.t[2] === null || it.t[2] === undefined || (typeof it.t[2] === 'string' && !it.t[2].trim()) ? null : libAmt(it.t[2], 'لقمه اضطراری');
          return { name: name, t: [libAmt(it.t[0], 'لقمه کوچک'), libAmt(it.t[1], 'لقمه ویژه'), em] };
        }
        const u = typeof it.u === 'string' ? it.u.trim() : '';
        if (!u || u.length > 20) throw new Error('واحد «' + name + '» نامعتبر است.');
        if (!Array.isArray(it.n) || it.n.length !== 3 || it.n.some((x, i) => !(i === 2 && x === null) && (typeof x !== 'number' || !Number.isFinite(x) || x <= 0))) throw new Error('مقدارهای عددی «' + name + '» باید عدد مثبت باشد (اضطراری می‌تواند خالی باشد).');
        return { name: name, u: u, n: it.n.slice() };
      });
      return { id: id, title: c.title.trim().slice(0, 30), items: items };
    });
  }
  const Lib = {
    get() { try { const r = JSON.parse(localStorage.getItem(LIB_KEY) || 'null'); return r ? libNorm(r) : null; } catch (e) { return null; } },
    set(v) { try { if (v) localStorage.setItem(LIB_KEY, JSON.stringify(v)); else localStorage.removeItem(LIB_KEY); } catch (e) { throw new Error('ذخیره جدول الف ممکن نشد.'); } },
  };
  let userLib = Lib.get();
  function lib() { return userLib || emptyTable(); }
  // متن پشتیبان اصلی: داده‌ها + جدول الف
  function appBackupText() { const o = JSON.parse(C.exportJSON(S)); if (userLib) o.library = userLib; const g = goalsGet(); if (g) o.goals = g; return JSON.stringify(o, null, 1); }
  function restoreLib(l) { if (!l) return; try { const n = libNorm(l); Lib.set(n); userLib = n; } catch (e) { /* ignore */ } }
  function libSave(v) { const n = libNorm(v); Lib.set(n); userLib = n; render(); return n; }
  function libCount(l) { return l.reduce((a, c) => a + c.items.length, 0); }
  function libMerge(base, inc) {
    const out = JSON.parse(JSON.stringify(base));
    inc.forEach((ic) => {
      let cat = out.find((c) => c.id === ic.id) || out.find((c) => c.title === ic.title);
      if (!cat) { cat = { id: ic.id, title: ic.title, items: [] }; out.push(cat); }
      ic.items.forEach((it) => {
        out.forEach((c) => { c.items = c.items.filter((x) => x.name.toLowerCase() !== it.name.toLowerCase()); });
        cat.items.push(JSON.parse(JSON.stringify(it)));
      });
    });
    return out;
  }
  // نام فایل خروجی: «loqme v1.0.0 - پشتیبان - 2026-12-08.json»
  function fileName(kind, ext) { return CFG.FILE_NAME + ' v' + CFG.APP_VERSION + ' - ' + kind + ' - ' + C.todayISO() + '.' + ext; }
  async function saveTextFile(name, text, mime, okMsg) {
    let dl = null;
    try { dl = window.claude && window.claude.use ? await window.claude.use('downloads') : null; } catch (e) { dl = null; }
    if (dl) {
      try { await dl.save({ filename: name, data: text }); toast(okMsg); return; } catch (e) { if (e && e.code === 'declined') return; }
    } else {
      try {
        const url = URL.createObjectURL(new Blob([text], { type: mime }));
        const a = h('a', { href: url, download: name });
        document.body.appendChild(a); a.click(); a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 4000);
        toast(okMsg); return;
      } catch (e) { /* fall through */ }
    }
    openSheet('متن پشتیبان جدول الف', () => h('div', { class: 'stack' }, h('p', { class: 'small muted' }, 'این متن را کپی کن و نگه دار.'), h('textarea', { class: 'input mono', readOnly: true, value: text })));
  }
  function exportLibrary() {
    const text = JSON.stringify({ app: 'loqme-library', version: 1, exportedAt: new Date().toISOString(), library: lib() }, null, 2);
    return saveTextFile(fileName('table-A', 'json'), text, 'application/json', 'پشتیبان جدول الف آماده شد');
  }
  function parseLibraryBackup(text) {
    let p; try { p = JSON.parse(text); } catch (e) { throw new Error('متن، JSON معتبر نیست.'); }
    if (!p || (p.app !== 'loqme-library' && p.app !== 'lugh' + 'meh-library')) throw new Error('این فایل، پشتیبان جدول الف لقمه نیست.');
    return libNorm(p.library);
  }
  function openLibImportSheet() {
    openSheet('بارگذاری جدول الف', (api) => {
      const ta = h('textarea', { class: 'input mono', id: 'lib-im-text', placeholder: 'متن پشتیبان جدول الف را بچسبان یا فایل را انتخاب کن', 'aria-label': 'متن پشتیبان جدول الف' });
      const file = h('input', { type: 'file', id: 'lib-im-file', accept: '.json,application/json,text/plain', class: 'input' });
      const err = errBox(); const box = h('div', { class: 'stack' });
      file.addEventListener('change', () => {
        const f = file.files && file.files[0]; if (!f) return;
        const r = new FileReader(); r.onload = () => { ta.value = String(r.result || ''); }; r.onerror = () => showErr(err, 'خواندن فایل ممکن نشد.'); r.readAsText(f);
      });
      const check = h('button', { class: 'btn primary', type: 'button', id: 'lib-im-check', onclick: () => {
        err.hidden = true; box.replaceChildren();
        try {
          const inc = parseLibraryBackup(ta.value);
          box.append(h('div', { class: 'notice warn' }, 'این پشتیبان ' + fa(inc.length) + ' سربرگ و ' + fa(libCount(inc)) + ' مورد دارد. «جایگزینی کامل» جدول الف‌ی فعلی را عوض می‌کند؛ «ادغام» موردهای هم‌نام را به‌روز می‌کند و بقیه را نگه می‌دارد.'),
            h('div', { class: 'actions' },
              h('button', { class: 'btn danger solid', type: 'button', id: 'lib-im-replace', onclick: safe(() => { libSave(inc); api.close(); render(); toast('جدول الف جایگزین شد'); }) }, 'جایگزینی کامل'),
              h('button', { class: 'btn primary', type: 'button', id: 'lib-im-merge', onclick: safe(() => { libSave(libMerge(lib(), inc)); api.close(); render(); toast('جدول الف به‌روز شد'); }) }, 'ادغام و به‌روزرسانی')));
        } catch (e) { showErr(err, e.message); }
      } }, 'بررسی پشتیبان');
      return h('div', { class: 'stack' }, field('فایل پشتیبان جدول الف', file), ta, err, check, box);
    });
  }
  function openLibEditSheet() {
    let draft = JSON.parse(JSON.stringify(lib()));
    let tab = draft[0] ? draft[0].id : null;
    let mode = { k: 'list' }; let armed = null;
    openSheet('ویرایش جدول الف', (api) => {
      const root = h('div', { class: 'stack', id: 'le-root' });
      const cur = () => draft.find((c) => c.id === tab) || null;
      const commitDraft = (next) => { draft = libSave(next); if (!cur()) tab = draft[0] ? draft[0].id : null; };
      const draw = () => { root.replaceChildren(mode.k === 'list' ? listView() : mode.k === 'item' ? itemView() : catView()); };
      const listView = () => {
        const cat = cur();
        const bar = h('div', { class: 'row seg', role: 'tablist', id: 'le-tabs', style: 'flex-wrap:wrap' }, draft.map((c) => h('button', { class: 'btn sm' + (tab === c.id ? ' primary' : ''), type: 'button', role: 'tab', 'aria-selected': tab === c.id ? 'true' : 'false', 'data-le-tab': c.id, onclick: () => { tab = c.id; armed = null; draw(); } }, c.title)));
        const ib = (ic, label, id, cls, fn) => h('button', { class: 'btn icon-btn sm' + (cls ? ' ' + cls : ''), type: 'button', id: id, 'aria-label': label, title: label, onclick: fn }, icon(ic, 20));
        const catBtns = h('div', { class: 'stack', id: 'le-cat-tools', style: 'gap:6px;flex:none' },
          ib('plus', 'سربرگ تازه', 'le-cat-add', '', () => { mode = { k: 'cat', isNew: true }; draw(); }),
          cat ? ib('pencil', 'تغییر نام سربرگ', 'le-cat-rename', '', () => { mode = { k: 'cat', isNew: false }; draw(); }) : null,
          cat ? ib('trash', armed === 'cat' ? 'تأیید حذف سربرگ و موردهایش' : 'حذف سربرگ', 'le-cat-del', armed === 'cat' ? 'danger solid' : '', safe(() => {
            if (armed !== 'cat') { armed = 'cat'; draw(); return; }
            armed = null; commitDraft(draft.filter((c) => c.id !== tab)); draw(); toast('سربرگ حذف شد');
          })) : null);
        const catRow = h('div', { class: 'row', style: 'align-items:flex-start;flex-wrap:nowrap;gap:8px', id: 'le-cat-row' }, h('div', { style: 'flex:1;min-width:0' }, bar), catBtns);
        const items = cat ? cat.items.map((it, i) => {
          const ls = libLine(it);
          return h('div', { class: 'card lib-item', 'data-le-item': it.name },
            h('b', {}, it.name), h('div', { class: 'tiny muted' }, '🟢 ' + ls[0]), h('div', { class: 'tiny muted' }, '🟡 ' + ls[1]),
            h('div', { class: 'tiny muted' }, noEmItem(it) ? 'بدون لقمه اضطراری' : '🟠 ' + ls[2]),
            h('div', { class: 'row' },
              h('button', { class: 'btn icon-btn sm', type: 'button', 'data-le-edit': String(i), 'aria-label': 'ویرایش ' + it.name, title: 'ویرایش', onclick: () => { mode = { k: 'item', idx: i }; armed = null; draw(); } }, icon('pencil', 20)),
              h('button', { class: 'btn icon-btn sm' + (armed === i ? ' danger solid' : ''), type: 'button', 'data-le-del': String(i), 'aria-label': (armed === i ? 'تأیید حذف ' : 'حذف ') + it.name, title: armed === i ? 'تأیید حذف' : 'حذف', onclick: safe(() => {
                if (armed !== i) { armed = i; draw(); return; }
                armed = null; const next = JSON.parse(JSON.stringify(draft)); next.find((c) => c.id === tab).items.splice(i, 1); commitDraft(next); draw(); toast('مورد حذف شد');
              }) }, icon('trash', 20)),
              armed === i ? h('span', { class: 'tiny', style: 'color:var(--s-failed)' }, 'برای حذف، دوباره سطل را بزن.') : null));
        }) : [];
        return h('div', { class: 'stack' },
          h('p', { class: 'small muted' }, 'تغییرها همان لحظه ذخیره می‌شوند. جدول الف فقط در همین دستگاه است و داخل پشتیبان اصلی نیست؛ برای نگه‌داری از «دریافت پشتیبان جدول الف» در تنظیمات استفاده کن.'),
          catRow,
          armed === 'cat' ? h('p', { class: 'tiny', id: 'le-cat-confirm', style: 'color:var(--s-failed)' }, 'برای حذف سربرگ و همه‌ی موردهایش، دوباره سطل را بزن.') : null,
          cat ? null : h('p', { class: 'small muted' }, 'هنوز سربرگی نیست. یک سربرگ تازه بساز.'),
          h('div', { class: 'stack' }, items),
          h('button', { class: 'btn', type: 'button', id: 'le-from-lib', onclick: () => { api.close(); openLibToTableSheet(); } }, 'افزودن از کتابخانه عادت‌ها'),
          cat ? h('button', { class: 'btn primary', type: 'button', id: 'le-add-item', onclick: () => { mode = { k: 'item', idx: null }; armed = null; draw(); } }, 'مورد تازه') : null,
          h('div', { class: 'actions' }, h('button', { class: 'btn', type: 'button', onclick: api.close }, 'بستن')));
      };
      const catView = () => {
        const cat = cur(); const isNew = mode.isNew;
        const title = h('input', { class: 'input', id: 'le-cat-title', maxlength: '30', value: isNew ? '' : (cat ? cat.title : '') });
        const err = errBox();
        return h('div', { class: 'stack' }, field(isNew ? 'عنوان سربرگ تازه' : 'عنوان سربرگ', title), err,
          h('div', { class: 'actions' },
            h('button', { class: 'btn primary', type: 'button', id: 'le-cat-save', onclick: () => {
              try {
                const next = JSON.parse(JSON.stringify(draft));
                if (isNew) { const id = 'c' + Date.now(); next.push({ id: id, title: title.value, items: [] }); commitDraft(next); tab = id; }
                else { next.find((c) => c.id === tab).title = title.value; commitDraft(next); }
                mode = { k: 'list' }; draw();
              } catch (e) { showErr(err, e.message); }
            } }, 'ذخیره'),
            h('button', { class: 'btn', type: 'button', onclick: () => { mode = { k: 'list' }; draw(); } }, 'انصراف')));
      };
      const itemView = () => {
        const cat = cur(); const it = mode.idx === null ? null : cat.items[mode.idx];
        let type = it && it.u ? 'n' : 't';
        const name = h('input', { class: 'input', id: 'le-name', maxlength: '60', value: it ? it.name : '' });
        const unit = h('input', { class: 'input', id: 'le-unit', maxlength: '20', placeholder: 'مثلاً دقیقه', value: it && it.u ? it.u : '' });
        const inputs = [0, 1, 2].map((i) => h('input', { class: 'input', id: 'le-a' + i, maxlength: '300', value: it ? (it.t ? (it.t[i] === null ? '' : it.t[i]) : (it.n[i] === null ? '' : C.fmtNum(it.n[i]))) : '' }));
        const unitField = field('واحد', unit);
        const typeBtns = [['t', 'متنی'], ['n', 'عددی']].map((x) => h('button', { class: 'btn sm', type: 'button', 'data-le-type': x[0], onclick: () => { if (type !== x[0]) { type = x[0]; inputs.forEach((e) => { e.value = ''; }); } sync(); } }, x[1]));
        const labels = [h('label', { for: 'le-a0' }), h('label', { for: 'le-a1' }), h('label', { for: 'le-a2' })];
        const sync = () => {
          typeBtns.forEach((b) => b.classList.toggle('primary', b.dataset.leType === type));
          unitField.hidden = type !== 'n';
          const names = ['لقمه کوچک', 'لقمه ویژه', 'لقمه اضطراری (خالی بگذار = بدون اضطراری)'];
          labels.forEach((l, i) => { l.textContent = names[i]; });
          inputs.forEach((e) => { e.inputMode = type === 'n' ? 'decimal' : 'text'; });
        };
        sync();
        const err = errBox();
        return h('div', { class: 'stack' }, field('نام عادت', name), h('div', { class: 'row seg' }, typeBtns), unitField,
          ...[0, 1, 2].map((i) => h('div', { class: 'field' }, labels[i], inputs[i])), err,
          h('div', { class: 'actions' },
            h('button', { class: 'btn primary', type: 'button', id: 'le-item-save', onclick: () => {
              try {
                const item = type === 't' ? { name: name.value, t: [inputs[0].value, inputs[1].value, inputs[2].value] } : { name: name.value, u: unit.value, n: inputs.map((e, i) => (i === 2 && !e.value.trim() ? null : C.parseNum(e.value))) };
                const next = JSON.parse(JSON.stringify(draft)); const nc = next.find((c) => c.id === tab);
                if (mode.idx === null) nc.items.push(item); else nc.items[mode.idx] = item;
                commitDraft(next); mode = { k: 'list' }; draw(); toast('ذخیره شد');
              } catch (e) { showErr(err, e.message); }
            } }, 'ذخیره'),
            h('button', { class: 'btn', type: 'button', onclick: () => { mode = { k: 'list' }; draw(); } }, 'انصراف')));
      };
      draw();
      return root;
    });
  }
  function libraryCard() {
    let armed = false;
    const resetBtn = h('button', { class: 'btn', type: 'button', id: 'lib-reset', onclick: safe(() => {
      if (!armed) { armed = true; resetBtn.textContent = 'تأیید خالی کردن'; resetBtn.classList.add('danger', 'solid'); return; }
      Lib.set(null); userLib = null; render(); toast('جدول الف خالی شد');
    }) }, 'خالی کردن جدول الف');
    return h('section', { class: 'card stack', id: 'lib-card' },
      h('h2', {}, 'جدول الف و دلیل‌ها'),
      cardHead('h3', 'جدول الف', 'عادت‌هایی که می‌خواهی خودت تغییر بدهی یا بسازی. «کتابخانه عادت‌ها» ثابت است و ویرایش نمی‌شود؛ می‌توانی از آن به جدول الف کپی کنی. جدول الف داخل پشتیبان اصلی برنامه هم ذخیره می‌شود.'),
      h('div', { class: 'small muted' }, fa(lib().length) + ' سربرگ · ' + fa(libCount(lib())) + ' مورد'),
      h('div', { class: 'row', style: 'flex-wrap:wrap' },
        h('button', { class: 'btn', type: 'button', id: 'lib-edit', onclick: openLibEditSheet }, 'ویرایش جدول الف'),
        libCount(lib()) ? resetBtn : null),
      h('div', { style: 'border-top:1px solid var(--line);padding-top:10px', class: 'stack' },
        cardHead('h3', 'دلیل‌ها', 'دلیل‌هایی که هنگام ثبت شکست، اضطراری یا ویژه انتخاب می‌کنی.'),
        h('div', { class: 'row' }, h('button', { class: 'btn', type: 'button', id: 'reasons-edit', onclick: openReasonsEditSheet }, 'ویرایش فهرست دلیل‌ها'))));
  }

  function openExtendSheet() {
    const cyc = C.activeCycle(S);
    if (!cyc) return;
    openSheet('تمدید دوره', (api) => {
      const input = h('input', { class: 'input', id: 'ex-days', inputmode: 'numeric', value: fa(5) });
      const preview = h('p', { class: 'small muted', 'aria-live': 'polite' });
      const err = errBox();
      const upd = () => {
        const n = C.parseNum(input.value);
        if (n === null || !Number.isInteger(n) || n < 1) { preview.textContent = ''; return; }
        const len = C.plannedLength(cyc) + n;
        preview.textContent = 'طول جدید: ' + fa(len) + ' روز، پایان در ' + C.formatJalali(C.addDays(cyc.startDate, len - 1), { weekday: true });
      };
      input.addEventListener('input', upd); upd();
      return h('div', { class: 'stack' },
        field('چند روز تمدید شود؟', input),
        h('div', { class: 'chips-pick' }, [1, 3, 5, 7, 10].map((n) => h('button', { class: 'btn sm', type: 'button', onclick: () => { input.value = fa(n); upd(); } }, fa(n)))),
        preview, err,
        h('div', { class: 'actions' },
          h('button', { class: 'btn primary', type: 'button', onclick: () => { try { C.extendCycle(S, input.value); commit(); api.close(); toast('دوره تمدید شد'); } catch (e) { showErr(err, e.message); } } }, 'تمدید'),
          h('button', { class: 'btn', type: 'button', onclick: api.close }, 'انصراف')));
    });
  }

  // پیام تبریک پایان دوره
  function openCelebrateSheet(cid) {
    const cyc = S.cycles.find((x) => x.id === cid); if (!cyc) return;
    const sc = C.cycleScore(S, cyc, C.todayISO());
    const clean = sc.rows.filter((r) => !r.days.some((d) => d.status === 'FAILED'));
    openSheet('تبریک! 🎉', (api) => h('div', { class: 'stack', id: 'celebrate' },
      h('div', { class: 'cele-score tabular' }, sc100(sc.pct), h('small', {}, ' از ۱۰۰')),
      h('p', {}, 'دوره ' + fa(cyc.number) + ' را تمام کردی. ' + (clean.length ? fa(clean.length) + ' عادت بدون هیچ شکستی از این دوره بیرون آمد' + (clean.length === sc.rows.length ? ' — یعنی همه‌ی عادت‌ها!' : '.') : 'هر چه بود، ادامه دادی و همین مهم است.')),
      clean.length ? h('div', { class: 'cgoals' }, clean.map((r) => h('span', { class: 'chip' }, '✓ ' + r.name))) : null,
      h('p', { class: 'small muted' }, 'چله‌ی بعدی را با همین قدرت شروع کن؛ از «دوره‌ها» دوره‌ی تازه بساز.'),
      h('div', { class: 'actions' },
        h('button', { class: 'btn primary', type: 'button', id: 'cele-report', onclick: () => { api.close(); openReportSheet(cid); } }, 'دیدن کارنامه'),
        h('button', { class: 'btn', type: 'button', onclick: api.close }, 'بستن'))));
  }
  function openCloseSheet(status) {
    const cyc = C.activeCycle(S);
    if (!cyc) return;
    const done = status === 'DONE';
    openSheet(done ? 'پایان دوره' : 'لغو دوره', (api) => h('div', { class: 'stack' },
      h('p', {}, done
        ? 'دوره ' + fa(cyc.number) + ' با وضعیت «تمام‌شده» بسته می‌شود. ثبت‌ها می‌مانند و در تاریخچه دیده می‌شوند.'
        : 'دوره ' + fa(cyc.number) + ' با وضعیت «لغوشده» بسته می‌شود. ثبت‌ها می‌مانند، ولی دوره کامل حساب نمی‌شود.'),
      h('div', { class: 'actions' },
        h('button', { class: 'btn primary' + (done ? '' : ' danger solid'), type: 'button', onclick: safe(() => { const cid = cyc.id; C.closeCycle(S, status, C.todayISO()); ui.date = null; commit(); api.close(); toast(done ? 'دوره تمام شد' : 'دوره لغو شد'); if (done) openCelebrateSheet(cid); }) }, done ? 'پایان دوره' : 'لغو دوره'),
        h('button', { class: 'btn', type: 'button', onclick: api.close }, 'انصراف'))));
  }

  /* ------------------------- Screen: تنظیمات ---------------------- */
  /* ------------------------- انتقال از دفتر کاغذی ---------------------- */
  const GRID_ORDER = ['SMALL', 'SPECIAL', 'EMERGENCY', 'FAILED', 'RECOVERING', 'RECOVERED', null];
  const shortDate = (iso) => { const j = C.toJalali(iso); return fa(j.jd) + ' ' + C.JALALI_MONTHS[j.jm - 1]; };

  function openMigrationSheet() {
    openSheet('انتقال از دفتر کاغذی', (api) => {
      const papers = S.cycles.filter((c) => c.paper).sort((a, b) => a.number - b.number);
      return h('div', { class: 'stack' },
        h('p', { class: 'small muted' }, 'دوره‌ها را به ترتیب زمان اضافه کن؛ از قدیمی‌ترین تا دوره‌ای که شامل امروز است. همه عادت‌های هر دوره در روزهای کاغذی «لقمه کوچک» ثبت می‌شوند و بعد با «ویرایش جدولی» روزهای دیگر را اصلاح می‌کنی. این روزها بدون شرط «ثبت هم‌روز» امتیاز می‌گیرند.'),
        h('div', { class: 'notice' }, 'قبل از اولین دوره، شماره چله هر عادت را در صفحه «عادت‌ها» درست کن؛ با هر دوره اضافه‌شده خودکار یکی بالا می‌رود. وقتی دوره‌ای را اضافه کنی که شامل امروز باشد، انتقال تمام می‌شود.'),
        papers.length ? h('div', {}, papers.map((c) => h('div', { class: 'goal-row' },
          h('div', { class: 'row', style: 'justify-content:space-between' }, h('b', {}, 'دوره ' + fa(c.number)), h('span', { class: 'badge ' + c.status }, CFG.CYCLE_STATUS[c.status])),
          h('div', { class: 'small muted' }, shortDate(c.startDate) + ' تا ' + shortDate(C.effectiveEnd(c)) + ' · ' + fa(c.goals.length) + ' عادت'),
          h('div', { class: 'row' }, h('button', { class: 'btn sm', type: 'button', onclick: () => openGridSheet(c.id, true) }, 'ویرایش جدولی')))))
          : h('p', { class: 'small muted' }, 'هنوز دوره کاغذی‌ای اضافه نشده.'),
        h('div', { class: 'actions' },
          h('button', { class: 'btn primary', type: 'button', id: 'migrate-add', onclick: () => openPaperCycleSheet() }, 'افزودن دوره کاغذی'),
          h('button', { class: 'btn', type: 'button', id: 'migrate-finish', onclick: () => { S.settings.migrationDone = true; commit(); api.close(); toast('انتقال تمام شد'); } }, 'پایان انتقال'),
          h('button', { class: 'btn', type: 'button', onclick: api.close }, 'بستن')));
    });
  }

  function openPaperCycleSheet() {
    const today = C.todayISO();
    const papers = S.cycles.filter((c) => c.paper && c.status !== 'CANCELED');
    const lastEnd = papers.reduce((m, c) => (C.effectiveEnd(c) > m ? C.effectiveEnd(c) : m), '');
    const startDefault = lastEnd ? C.addDays(lastEnd, 1) : C.addDays(today, -S.settings.baseDays);
    openSheet('افزودن دوره کاغذی', (api) => {
      const num = h('input', { class: 'input', id: 'pc-num', inputmode: 'numeric', value: fa(C.nextCycleNumber(S)) });
      const days = h('input', { class: 'input', id: 'pc-days', inputmode: 'numeric', value: fa(S.settings.baseDays) });
      const picker = jalaliPicker('pc-start', startDefault < today ? startDefault : C.addDays(today, -1));
      const info = h('div', { class: 'notice', id: 'pc-info' });
      const boxes = C.activeHabits(S).map((hb) => ({ hb: hb, cb: h('input', { type: 'checkbox', id: 'pc-h-' + hb.id.slice(0, 8), checked: true }) }));
      const err = errBox();
      const upd = () => {
        try {
          const start = picker.get(), n = C.parseNum(days.value);
          if (n === null || !Number.isInteger(n) || n < 1) { info.textContent = ''; return; }
          const end = C.addDays(start, n - 1);
          info.textContent = end >= today
            ? 'این دوره شامل امروز است: تا دیروز کاغذی می‌ماند، از امروز دوره فعال و عادی می‌شود، و انتقال تمام می‌شود.'
            : 'این یک دوره گذشته است (تا ' + shortDate(end) + ') و کامل و بسته ثبت می‌شود.';
        } catch (e) { info.textContent = ''; }
      };
      picker.onChange(upd); days.addEventListener('input', upd); upd();
      const save = h('button', {
        class: 'btn primary', type: 'button', id: 'pc-save',
        onclick: () => {
          try {
            C.addPaperCycle(S, { startDate: picker.get(), baseDays: days.value, number: num.value, habitIds: boxes.filter((x) => x.cb.checked).map((x) => x.hb.id) }, today);
            ui.date = null; ui.dashCycle = null;
            const done = S.settings.migrationDone;
            commit(); api.close();
            if (done) { toast('انتقال کامل شد'); goTab('today'); } else { toast('دوره اضافه شد'); openMigrationSheet(); }
          } catch (e) { showErr(err, e.message); }
        },
      }, 'افزودن دوره');
      return h('div', { class: 'stack' },
        h('div', { class: 'grid2' }, field('شماره دوره', num), field('روزهای دوره', days)),
        h('div', { class: 'lbl small muted' }, 'تاریخ شروع'),
        picker.el, info,
        h('div', { class: 'section-title' }, 'عادت‌های این دوره'),
        h('div', { class: 'stack', style: 'gap:6px' }, boxes.map((x) => h('label', { class: 'check', for: x.cb.id }, x.cb, x.hb.name))),
        err,
        h('div', { class: 'actions' }, save, h('button', { class: 'btn', type: 'button', onclick: () => { api.close(); openMigrationSheet(); } }, 'بازگشت')));
    });
  }

  // ویرایش جدولی: ردیف = روز، ستون = عادت؛ با لمس هر خانه وضعیتش عوض می‌شود
  function openGridSheet(cycleId, fromMigration) {
    const cyc = S.cycles.find((c) => c.id === cycleId);
    if (!cyc || !cyc.paper) return;
    const days = [];
    for (let d = cyc.startDate; d <= cyc.paper.until; d = C.addDays(d, 1)) days.push(d);
    openSheet('ویرایش جدولی · دوره ' + fa(cyc.number), (api) => {
      const label = (st) => (st ? CFG.STATUS[st].emoji : '·');
      const name = (st) => (st ? CFG.STATUS[st].label : 'بدون ثبت');
      const cells = [];
      const cellBtn = (date, g, idx) => {
        const cur = () => { const l = C.getLog(S, date, g.habitId); return l ? l.status : null; };
        const b = h('button', { class: 'cell', type: 'button', 'data-day': String(idx + 1), 'data-habit': g.habitId.slice(0, 8) });
        const paint = () => { const st = cur(); b.textContent = label(st); b.setAttribute('aria-label', 'روز ' + fa(idx + 1) + '، ' + g.name + '، ' + name(st)); b.className = 'cell' + (st ? ' s-' + st : ''); };
        b.addEventListener('click', safe(() => {
          const at = GRID_ORDER.indexOf(cur());
          C.setPaperStatus(S, cyc.id, date, g.habitId, GRID_ORDER[(at + 1) % GRID_ORDER.length]);
          Store.save(S); paint(); cells.forEach((f) => f()); 
        }));
        paint(); cells.push(paint);
        return h('td', {}, b);
      };
      const table = h('table', { class: 'grid-table' },
        h('thead', {}, h('tr', {}, h('th', { scope: 'col' }, 'روز'), cyc.goals.map((g) => h('th', { scope: 'col' }, g.name)))),
        h('tbody', {}, days.map((d, i) => h('tr', {}, h('th', { scope: 'row' }, shortDate(d) + ' (' + fa(i + 1) + ')'), cyc.goals.map((g) => cellBtn(d, g, i))))));
      // ابزار بازه
      const sel = h('select', { class: 'input', id: 'rg-habit' }, [h('option', { value: 'all' }, 'همه عادت‌ها')].concat(cyc.goals.map((g) => h('option', { value: g.habitId }, g.name))));
      const from = h('input', { class: 'input', id: 'rg-from', inputmode: 'numeric', value: fa(1) });
      const to = h('input', { class: 'input', id: 'rg-to', inputmode: 'numeric', value: fa(days.length) });
      const st = h('select', { class: 'input', id: 'rg-status' }, GRID_ORDER.map((x) => h('option', { value: x === null ? '' : x }, name(x))));
      const missing = S.habits.filter((x) => !cyc.goals.some((g) => g.habitId === x.id));
      const addSel = h('select', { class: 'input', id: 'ah-habit' }, missing.map((x) => h('option', { value: x.id }, x.name)));
      const addErr = errBox();
      const addBox = missing.length ? h('div', { class: 'card stack', style: 'gap:8px' }, h('b', {}, 'افزودن عادتِ فراموش‌شده به این دوره'),
        h('p', { class: 'small muted' }, 'همه روزهای این دوره برای آن عادت «لقمه کوچک» ثبت می‌شود (بعد با جدول اصلاح کن) و شماره چله‌اش یکی بالا می‌رود.'),
        field('عادت', addSel), addErr,
        h('button', { class: 'btn', type: 'button', id: 'ah-add', onclick: () => {
          try { C.addHabitToPaperCycle(S, cyc.id, addSel.value); commit(); api.close(); toast('عادت به دوره اضافه شد'); openGridSheet(cyc.id, fromMigration); } catch (e) { showErr(addErr, e.message); }
        } }, 'افزودن به دوره')) : null;
      const err = errBox();
      const apply = h('button', { class: 'btn', type: 'button', id: 'rg-apply', onclick: () => {
        try {
          const f = C.parseNum(from.value), t = C.parseNum(to.value);
          if (f === null || t === null || !Number.isInteger(f) || !Number.isInteger(t) || f < 1 || t > days.length || f > t) throw new Error('بازه روز باید بین ۱ و ' + fa(days.length) + ' باشد.');
          const hs = sel.value === 'all' ? cyc.goals.map((g) => g.habitId) : [sel.value];
          for (let i = f - 1; i < t; i += 1) hs.forEach((hid) => C.setPaperStatus(S, cyc.id, days[i], hid, st.value === '' ? null : st.value));
          Store.save(S); cells.forEach((fn) => fn()); err.hidden = true; toast('اعمال شد');
        } catch (e) { showErr(err, e.message); }
      } }, 'اعمال روی بازه');
      return h('div', { class: 'stack' },
        h('p', { class: 'small muted' }, 'هر لمس وضعیت را عوض می‌کند: ' + GRID_ORDER.map((x) => label(x) + ' ' + name(x)).join(' ← ') + '.'),
        h('div', { class: 'grid-wrap' }, table),
        h('div', { class: 'card stack', style: 'gap:8px' }, h('b', {}, 'تنظیم یک‌جای بازه'),
          h('div', { class: 'grid3' }, field('از روز', from), field('تا روز', to), field('عادت', sel)),
          field('وضعیت', st), err, apply),
        addBox,
        h('div', { class: 'actions' }, h('button', { class: 'btn primary', type: 'button', id: 'grid-done', onclick: () => { api.close(); if (fromMigration) openMigrationSheet(); } }, 'تمام')));
    });
  }

  // توضیح هر مورد پشت دکمه‌ی «ⓘ» کنار آن
  function infoBtn(label, onclick) {
    return h('button', { class: 'info-btn', type: 'button', 'aria-label': 'توضیح ' + label, 'aria-expanded': 'false', onclick: onclick }, 'ⓘ');
  }
  function infoField(label, input, hint) {
    const p = h('span', { class: 'tiny muted info-text', hidden: true }, hint);
    const b = infoBtn(label, () => { p.hidden = !p.hidden; b.setAttribute('aria-expanded', p.hidden ? 'false' : 'true'); });
    return h('div', { class: 'field' }, h('div', { class: 'row', style: 'justify-content:space-between;flex-wrap:nowrap' }, h('label', { for: input.id }, label), b), input, p);
  }
  // چند فیلد کنار هم با یک جای مشترک برای توضیح
  function infoGrid(items) {
    const note = h('p', { class: 'tiny muted info-text', hidden: true }); let open = -1; const bs = [];
    const cells = items.map((it, i) => {
      const b = infoBtn(it[0], () => {
        if (open === i) { open = -1; note.hidden = true; } else { open = i; note.textContent = it[2]; note.hidden = false; }
        bs.forEach((x, j) => x.setAttribute('aria-expanded', open === j ? 'true' : 'false'));
      });
      bs.push(b);
      return fitLabel(h('div', { class: 'field' }, h('div', { class: 'row', style: 'justify-content:space-between;flex-wrap:nowrap' }, h('label', { for: it[1].id }, it[0]), b), it[1]));
    });
    return h('div', { class: 'stack', style: 'gap:6px' }, h('div', { class: 'grid2' }, cells), note);
  }
  function cardHead(tag, title, text) {
    const p = h('p', { class: 'tiny muted info-text', hidden: true }, text);
    const b = infoBtn(title, () => { p.hidden = !p.hidden; b.setAttribute('aria-expanded', p.hidden ? 'false' : 'true'); });
    return h('div', { class: 'stack', style: 'gap:4px' }, h('div', { class: 'row', style: 'justify-content:space-between;flex-wrap:nowrap' }, h(tag, {}, title), b), p);
  }
  function screenPrefs() {
    const root = h('div', { class: 'stack' });
    const base = h('input', { class: 'input', id: 'pf-base', inputmode: 'numeric', value: fa(S.settings.baseDays) });
    const pro = h('input', { class: 'input', id: 'pf-pro', inputmode: 'numeric', value: fa(S.settings.semiFromCycle) });
    const proCount = h('input', { class: 'input', id: 'pf-procount', inputmode: 'numeric', value: fa(S.settings.proHabitCount) });
    const err = errBox();
    const sections = { general: [], look: [], lock: [], data: [], support: [], about: [] };
    sections.general.push(h('section', { class: 'card stack' },
      h('h2', {}, 'دوره‌ها'),
      infoGrid([
        ['روزهای پایه دوره', base, 'برای دوره‌های بعدی.'],
        ['شماره دوره سطح کاربلد', pro, 'شماره دوره‌ای که توش روند عادت‌سازی رو یاد گرفتید.']]),
      infoField('تعداد عادت لازم برای سطح حرفه‌ای', proCount, 'وقتی تعداد عادت‌هایتان به این تعداد وارد شده برسد، سطح حرفه‌ای نرم‌افزار برای شما باز می‌شود.'),
      h('div', { class: 'notice' }, C.proUnlocked(S)
        ? 'سطح حرفه‌ای باز شده است. با باز شدن آن، «زنجیره عادت» در بخش عادت‌ها فعال می‌شود.'
        : fa(C.activeHabits(S).length) + ' از ' + fa(S.settings.proHabitCount) + ' عادت فعال برای باز شدن سطح حرفه‌ای. قابلیت‌های حالت حرفه‌ای بعداً اضافه می‌شود.'),
      C.proUnlocked(S) ? h('div', { class: 'stack', style: 'gap:6px', id: 'chains-switch' },
        h('p', { class: 'small muted' }, S.settings.chainsOff
          ? 'زنجیره عادت‌ها غیرفعال است. زنجیره‌های ساخته‌شده نگه داشته می‌شوند؛ با فعال‌کردن دوباره برمی‌گردند.'
          : 'می‌توانی زنجیره عادت‌ها را غیرفعال کنی: بخش آن پنهان می‌شود و زنجیره‌های ساخته‌شده نگه داشته می‌شوند، ولی در هشدارها نمی‌آیند.'),
        h('button', { class: 'btn', type: 'button', id: 'chains-toggle', onclick: () => { S.settings.chainsOff = !S.settings.chainsOff; commit(); toast(S.settings.chainsOff ? 'زنجیره عادت‌ها غیرفعال شد.' : 'زنجیره عادت‌ها فعال شد.'); } }, S.settings.chainsOff ? 'فعال‌سازی زنجیره عادت‌ها' : 'غیرفعال‌سازی زنجیره عادت‌ها')) : null,
      err,
      h('button', {
        class: 'btn primary', type: 'button',
        onclick: () => {
          try {
            const b = C.parseNum(base.value), p = C.parseNum(pro.value), pc = C.parseNum(proCount.value);
            if (b === null || !Number.isInteger(b) || b < 1 || b > 365) throw new Error('روزهای پایه باید بین ۱ تا ۳۶۵ باشد.');
            if (p === null || !Number.isInteger(p) || p < 1 || p > 500) throw new Error('شماره دوره کاربلد باید عدد صحیح باشد.');
            if (pc === null || !Number.isInteger(pc) || pc < 1 || pc > 500) throw new Error('تعداد عادت لازم برای سطح حرفه‌ای باید عدد صحیح باشد.');
            S.settings.baseDays = b; S.settings.semiFromCycle = p; S.settings.proHabitCount = pc; commit(); toast('تنظیمات ذخیره شد');
          } catch (e) { showErr(err, e.message); }
        },
      }, 'ذخیره تنظیمات')));
    const last = S.meta.lastBackupAt ? C.formatJalali(C.todayISO(new Date(S.meta.lastBackupAt)), { weekday: true }) : 'هرگز';
    sections.data.push(h('section', { class: 'card stack' },
      h('h2', {}, 'داده‌ها و پشتیبان'),
      h('p', { class: 'small muted' }, 'داده‌ها فقط روی همین گوشی و در همین مرورگر ذخیره می‌شوند. با پاک شدن اطلاعات مرورگر از بین می‌روند، پس هر چند وقت یک بار پشتیبان بگیر.'),
      h('div', { class: 'small' }, 'آخرین پشتیبان: ', h('b', {}, last)),
      h('div', { class: 'small muted' }, fa(S.habits.length) + ' عادت · ' + fa(S.cycles.length) + ' دوره · ' + fa(S.logs.length) + ' ثبت'),
      h('div', { class: 'small', id: 'persist-line' }, 'ذخیره‌ی پایدار: ', h('b', {}, PERSIST.state === 'yes' ? 'فعال' : PERSIST.state === 'no' ? 'فعال نیست' : PERSIST.state === 'unsupported' ? 'پشتیبانی نمی‌شود' : 'در حال بررسی'),
        PERSIST.state === 'no' ? h('span', { class: 'muted' }, ' — مرورگر ممکن است هنگام کمبود فضا داده‌ها را پاک کند؛ پشتیبان فایل بگیر یا برنامه را نصب کن.') : null),
      h('div', { class: 'field' }, h('label', { for: 'backup-every' }, 'یادآور پشتیبان'),
        h('select', { class: 'input', id: 'backup-every', onchange: (e) => { S.settings.backupEvery = Number(e.target.value); commit(); toast('ذخیره شد'); } },
          [[0, 'فقط هر ۶۰ روز'], [1, 'هر روز'], [3, 'هر ۳ روز'], [7, 'هر ۷ روز'], [14, 'هر ۱۴ روز'], [30, 'هر ۳۰ روز']].map((o) => h('option', { value: String(o[0]), selected: S.settings.backupEvery === o[0] }, o[1])))),
      folderBox(),
      h('button', { class: 'btn primary', type: 'button', id: 'share-backup', onclick: openBackupSheet }, icon('share', 20), 'پشتیبان‌گیری'),
      h('button', { class: 'btn', type: 'button', onclick: openImportSheet }, 'بازیابی از پشتیبان'),
      h('button', { class: 'btn danger', type: 'button', onclick: openResetSheet }, 'حذف همه داده‌ها')));
    sections.general.push(libraryCard());
    if (S.settings.migrationDone) {
      sections.general.push(h('section', { class: 'card stack', id: 'migration-card' },
        cardHead('h2', 'انتقال از دفتر کاغذی', 'انتقال تمام شده و دکمه‌اش از صفحه دوره‌ها پنهان است. اگر دوره کاغذی دیگری مانده، دوباره بازش کن.'),
        h('button', { class: 'btn', type: 'button', id: 'migrate-reopen', onclick: () => { S.settings.migrationDone = false; commit(); toast('حالت انتقال باز شد'); } }, 'باز کردن دوباره حالت انتقال')));
    }
    sections.look.push(lookCard());
    sections.data.push(savedBackupsCard());
    sections.lock.push(lockCard());
    sections.support.push(supportCard());
    sections.about.push(aboutCard());
    const PT = [['general', 'عادت‌سازی'], ['look', 'ظاهر'], ['lock', 'امنیت'], ['data', 'داده‌ها'], ['support', 'پشتیبانی'], ['about', 'درباره‌ی ما']];
    const PD = { look: ['palette', 'تم رنگی و اندازه‌ی متن'], general: ['sliders', 'دوره، سطح‌ها، دلیل‌ها و جدول الف'], lock: ['lock', 'قفل برنامه با پین یا رمز'], data: ['data', 'پشتیبان، بازیابی و خروجی ثبت‌ها'], support: ['chat', 'ارتباط با پشتیبانی'], about: ['info', 'درباره‌ی برنامه و راهنمای شروع'] };
    if (ui.prefTab && !sections[ui.prefTab]) ui.prefTab = null;
    const wrap = h('div', { class: 'stack' });
    if (!ui.prefTab) {
      wrap.append(h('div', { class: 'card pref-list', id: 'pref-tabs', role: 'list' }, PT.map((t) =>
        h('button', { class: 'pref-row', type: 'button', role: 'listitem', 'data-preftab': t[0], onclick: () => { ui.prefTab = t[0]; window.scrollTo(0, 0); render(); } },
          h('span', { class: 'pref-ic', 'aria-hidden': 'true' }, icon(PD[t[0]][0], 22)),
          h('span', { class: 'pref-tx' }, h('b', {}, t[1]), h('span', { class: 'tiny muted' }, PD[t[0]][1])),
          icon('chevL', 20)))));
      wrap.append(verFoot());
      return wrap;
    }
    const cur = PT.find((t) => t[0] === ui.prefTab);
    wrap.append(h('div', { class: 'row', style: 'justify-content:space-between' },
      h('h2', { id: 'pref-title' }, cur[1]),
      h('button', { class: 'btn sm', type: 'button', id: 'pref-back', onclick: () => { ui.prefTab = null; window.scrollTo(0, 0); render(); } }, 'بازگشت به تنظیمات')));
    sections[ui.prefTab].forEach((el) => wrap.append(el));
    wrap.append(verFoot());
    return wrap;
  }

  function verFoot() { return h('p', { class: 'tiny muted', id: 'app-version-foot', style: 'text-align:center;margin:12px 0 4px' }, CFG.APP_NAME + (typeof LOQME_BETA !== 'undefined' && LOQME_BETA ? ' (بتا)' : '') + ' · نسخه‌ی فعلی: \u2066' + CFG.APP_VERSION + '\u2069'); }

  // ===================== قفل برنامه =====================
  const LOCK_KEY = 'loqme:lock';
  const lockStore = {
    read() { try { return JSON.parse(localStorage.getItem(LOCK_KEY) || 'null'); } catch (e) { return null; } },
    write(v) { try { if (v) localStorage.setItem(LOCK_KEY, JSON.stringify(v)); else localStorage.removeItem(LOCK_KEY); } catch (e) { /* ignore */ } },
  };
  let lockCfg = lockStore.read();
  const hasCrypto = !!(window.crypto && window.crypto.subtle);
  const lk = { entered: '', fails: 0, until: 0, hiddenAt: 0 };
  const toB64 = (buf) => { const a = new Uint8Array(buf); let t = ''; for (let i = 0; i < a.length; i += 1) t += String.fromCharCode(a[i]); return btoa(t); };
  const fromB64 = (t) => { const x = atob(t); const a = new Uint8Array(x.length); for (let i = 0; i < x.length; i += 1) a[i] = x.charCodeAt(i); return a; };
  async function lockHash(secret, salt) {
    const k = await crypto.subtle.importKey('raw', new TextEncoder().encode(secret), 'PBKDF2', false, ['deriveBits']);
    return toB64(await crypto.subtle.deriveBits({ name: 'PBKDF2', salt: salt, iterations: 150000, hash: 'SHA-256' }, k, 256));
  }
  const sameStr = (a, b) => { if (a.length !== b.length) return false; let r = 0; for (let i = 0; i < a.length; i += 1) r |= a.charCodeAt(i) ^ b.charCodeAt(i); return r === 0; };
  // ورود با اثر انگشت یا چهره (WebAuthn)؛ پین یا رمز همیشه راه جایگزین است
  let bioOk = false;
  (async () => {
    try { bioOk = !!(window.PublicKeyCredential && await PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable()); } catch (e) { bioOk = false; }
    if (!bioOk) return;
    const ov = document.getElementById('lock-ov');
    if (ov && !ov.hidden && lockCfg && lockCfg.bio && !document.getElementById('ov-bio') && document.getElementById('ov-forgot')) document.getElementById('ov-forgot').before(bioButton());
    softRefreshPrefs();
  })();
  const bioRandom = (n) => crypto.getRandomValues(new Uint8Array(n));
  // پنجره‌ی اثر انگشت ممکن است برنامه را لحظه‌ای «پنهان» کند؛ در این فاصله دوباره قفل نشود
  async function bioPrompt(fn) {
    lk.busy = true;
    try { return await fn(); } finally { setTimeout(() => { lk.busy = false; lk.hiddenAt = 0; }, 600); }
  }
  async function bioUnlock() {
    try {
      const c = await bioPrompt(() => navigator.credentials.get({ publicKey: { challenge: bioRandom(32), userVerification: 'required', timeout: 60000,
        allowCredentials: [{ type: 'public-key', id: fromB64(lockCfg.bio), transports: ['internal'] }] } }));
      // بیت «کاربر تأیید شد» در پاسخ دستگاه
      if (c && (new Uint8Array(c.response.authenticatorData)[32] & 4)) { lockHide(); return; }
      lockMsg('تأیید نشد؛ پین یا رمز را وارد کن');
    } catch (e) { lockMsg('اثر انگشت انجام نشد؛ دوباره بزن یا پین/رمز را وارد کن'); }
  }
  function bioButton() { return h('button', { class: 'btn primary', type: 'button', id: 'ov-bio', onclick: bioUnlock }, 'ورود با اثر انگشت یا چهره'); }
  function openBioSetup() {
    openSheet('ورود با اثر انگشت', (api) => {
      const a = h('input', { class: 'input', id: 'lk-bio', type: 'password', maxlength: '8', inputmode: lockCfg.mode === 'pin' ? 'numeric' : 'text', autocomplete: 'current-password' });
      const err = errBox();
      return h('div', { class: 'stack' },
        h('p', { class: 'small muted' }, 'برنامه از قفل خود گوشی استفاده می‌کند و اثر انگشتت را نمی‌بیند. هر کسی که اثر انگشت یا رمز این گوشی را داشته باشد می‌تواند وارد برنامه شود.'),
        field(lockCfg.mode === 'pin' ? 'پین فعلی' : 'رمز فعلی', a), err,
        h('div', { class: 'actions' }, h('button', { class: 'btn', type: 'button', onclick: api.close }, 'انصراف'),
          h('button', { class: 'btn primary', type: 'button', id: 'lk-bio-ok', onclick: async () => {
            let ok = false; try { ok = await lockCheck(a.value); } catch (e) { ok = false; }
            if (!ok) { showErr(err, 'پین یا رمز درست نیست.'); return; }
            try {
              const c = await bioPrompt(() => navigator.credentials.create({ publicKey: { challenge: bioRandom(32), rp: { name: 'loqme' },
                user: { id: bioRandom(16), name: 'loqme', displayName: CFG.APP_NAME },
                pubKeyCredParams: [{ type: 'public-key', alg: -7 }, { type: 'public-key', alg: -257 }],
                authenticatorSelection: { authenticatorAttachment: 'platform', userVerification: 'required', residentKey: 'discouraged' }, timeout: 60000 } }));
              lockCfg.bio = toB64(c.rawId); lockStore.write(lockCfg); api.close(); render(); toast('ورود با اثر انگشت فعال شد');
            } catch (e) { showErr(err, 'فعال نشد. قفل صفحه‌ی گوشی باید روشن باشد؛ دوباره امتحان کن.'); }
          } }, 'ادامه')));
    });
  }
  async function lockCheck(secret) { return sameStr(await lockHash(secret, fromB64(lockCfg.salt)), lockCfg.hash); }
  function lockValid(mode, v) { return mode === 'pin' ? /^[0-9]{4,8}$/.test(v) : (v.length >= 4 && v.length <= 8); }
  const LOCK_MODE = { pin: 'پین (فقط عدد)', password: 'رمز (حرف، عدد، نماد)' };

  function lockOverlay() {
    let ov = document.getElementById('lock-ov');
    if (!ov) { ov = h('div', { id: 'lock-ov', class: 'lock-ov', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'ورود به برنامه' }); document.body.appendChild(ov); }
    return ov;
  }
  function lockDots(len) {
    const box = document.getElementById('ov-dots'); if (!box) return;
    box.replaceChildren(...Array.from({ length: Math.max(4, lk.entered.length, 0) }, (_, i) => h('span', { class: 'dot' + (i < lk.entered.length ? ' on' : '') })));
  }
  function lockMsg(t) { const m = document.getElementById('ov-msg'); if (m) m.textContent = t; }
  function lockShow() {
    if (!(lockCfg && lockCfg.hash)) return;
    lk.entered = ''; closeSheet();
    const ov = lockOverlay(); ov.hidden = false; document.body.classList.add('sheet-open');
    const kids = [h('h2', {}, CFG.APP_NAME), h('p', { class: 'small muted', id: 'ov-msg', 'aria-live': 'polite' }, lockCfg.mode === 'pin' ? 'پین را وارد کن' : 'رمز را وارد کن')];
    if (lockCfg.mode === 'pin') {
      kids.push(h('div', { class: 'dots', id: 'ov-dots', 'aria-hidden': 'true' }));
      kids.push(h('div', { class: 'pad', id: 'ov-pad' }, ['1', '2', '3', '4', '5', '6', '7', '8', '9', '', '0', '⌫'].map((k) => k === '' ? h('span') :
        h('button', { type: 'button', 'aria-label': k === '⌫' ? 'پاک کردن' : fa(k), onclick: () => {
          if (k === '⌫') lk.entered = lk.entered.slice(0, -1); else if (lk.entered.length < 8) lk.entered += k;
          lockDots(); if (lk.entered.length === lockCfg.len) lockTry();
        } }, k === '⌫' ? '⌫' : fa(k)))));
    } else {
      kids.push(h('input', { class: 'input', id: 'ov-pass', type: 'password', maxlength: '8', autocomplete: 'current-password', 'aria-label': 'رمز', onkeydown: (e) => { if (e.key === 'Enter') { lk.entered = e.target.value; lockTry(); } } }));
      kids.push(h('button', { class: 'btn primary', type: 'button', id: 'ov-go', onclick: () => { lk.entered = document.getElementById('ov-pass').value; lockTry(); } }, 'ورود'));
    }
    if (bioOk && lockCfg.bio) kids.push(bioButton());
    kids.push(h('button', { class: 'btn ghost sm', type: 'button', id: 'ov-forgot', onclick: lockForgot }, 'رمز را فراموش کردم'));
    ov.replaceChildren(...kids); lockDots();
    const pw = document.getElementById('ov-pass'); if (pw) pw.focus();
  }
  function lockHide() { const ov = document.getElementById('lock-ov'); if (ov) ov.hidden = true; if (!ui.sheet) document.body.classList.remove('sheet-open'); lk.fails = 0; lk.entered = ''; setTimeout(maybeWhatsNew, 0); }
  async function lockTry() {
    if (Date.now() < lk.until) { lockMsg('کمی صبر کن و دوباره امتحان کن'); lk.entered = ''; lockDots(); return; }
    let ok = false; try { ok = await lockCheck(lk.entered); } catch (e) { ok = false; }
    if (ok) { lockHide(); return; }
    lk.fails += 1; lk.entered = ''; lockDots();
    const pw = document.getElementById('ov-pass'); if (pw) pw.value = '';
    if (lk.fails >= 5) { lk.until = Date.now() + 30000; lk.fails = 0; lockMsg('۵ بار اشتباه؛ ۳۰ ثانیه صبر کن'); } else lockMsg('اشتباه است');
  }
  // همه‌ی داده‌ها: localStorage و پایگاه‌های IndexedDB؛ قفل فقط بعد از پاک شدن داده‌ها برداشته می‌شود
  async function wipeDevice() {
    wiping = true; // ذخیره‌ی هنگام خروج دوباره داده ننویسد
    try { await Store.writeQueue; } catch (e) { /* ignore */ }
    while (DAILY.busy) await new Promise((r) => setTimeout(r, 50));
    try { if (Store.db) Store.db.close(); Store.db = null; } catch (e) { /* ignore */ }
    const drop = (name) => new Promise((res) => {
      try { const q = indexedDB.deleteDatabase(name); q.onsuccess = () => res(true); q.onerror = () => res(false); q.onblocked = () => lockMsg('پنجره‌های دیگر برنامه را ببند'); }
      catch (e) { res(!window.indexedDB); }
    });
    let ok = true;
    for (const n of [Store.DB, DAILY.DB, OLD + '-daily']) ok = (await drop(n)) && ok;
    if (!ok) { wiping = false; lockShow(); lockMsg('پاک کردن کامل نشد؛ دوباره امتحان کن'); return; }
    try { Object.keys(localStorage).filter((k) => k.indexOf('loqme:') === 0 || k.indexOf(OLD + ':') === 0).forEach((k) => localStorage.removeItem(k)); } catch (e) { /* ignore */ }
    location.reload();
  }
  function lockForgot() {
    const ov = lockOverlay(); let armed = false;
    ov.replaceChildren(h('h2', {}, 'فراموشی رمز'),
      h('p', { class: 'small muted', style: 'text-align:center;max-width:320px' }, 'رمز بازیابی ندارد. تنها راه این است که همه‌ی داده‌های روی این گوشی، از جمله اهداف سه‌ماهه، پاک شود و بعد از فایل پشتیبانی که قبلاً گرفته‌ای بازیابی کنی. نسخه‌های خودکار هم پاک می‌شوند. پشتیبان‌هایی که پیش از نسخه‌ی ۳٫۱۰٫۰ گرفته شده‌اند اهداف را ندارند.'),
      h('button', { class: 'btn danger', type: 'button', id: 'ov-wipe', onclick: (e) => {
        if (!armed) { armed = true; e.currentTarget.textContent = 'مطمئنم، همه چیز پاک شود'; return; }
        e.currentTarget.disabled = true; wipeDevice();
      } }, 'پاک کردن همه‌ی داده‌ها و قفل'),
      h('button', { class: 'btn', type: 'button', onclick: lockShow }, 'بازگشت'));
  }
  // گذر یک‌بارمصرف بین لقمه و اهداف: فقط همان زبانه، چند ثانیه، و با اولین بازشدن مصرف می‌شود
  const PASS_KEY = 'loqme:pass';
  function givePass() {
    const ov = document.getElementById('lock-ov');
    if (!(lockCfg && lockCfg.hash) || (ov && !ov.hidden)) return;
    try { sessionStorage.setItem(PASS_KEY, JSON.stringify({ t: Date.now(), salt: lockCfg.salt })); } catch (e) { /* ignore */ }
  }
  function takePass() {
    try {
      const p = JSON.parse(sessionStorage.getItem(PASS_KEY) || 'null'); sessionStorage.removeItem(PASS_KEY);
      const nav = performance.getEntriesByType('navigation')[0];
      return !!p && !!lockCfg && p.salt === lockCfg.salt && Date.now() - p.t < 10000 && !(nav && nav.type !== 'navigate');
    } catch (e) { return false; }
  }
  function lockInit() {
    const passed = takePass();
    if (lockCfg && lockCfg.hash && !passed) lockShow();
    document.addEventListener('visibilitychange', () => {
      if (!(lockCfg && lockCfg.hash) || lk.busy) return;
      if (document.hidden) lk.hiddenAt = Date.now();
      else if (lk.hiddenAt && (Date.now() - lk.hiddenAt) >= (lockCfg.auto || 0) * 60000) lockShow();
    });
  }
  function openLockSetup() {
    openSheet(lockCfg ? 'ویرایش پین یا رمز ورود' : 'تعیین پین یا رمز', (api) => {
      let mode = lockCfg && lockCfg.mode ? lockCfg.mode : 'pin';
      const a = h('input', { class: 'input', id: 'lk-1', type: 'password', autocomplete: 'new-password', maxlength: '8' });
      const b2 = h('input', { class: 'input', id: 'lk-2', type: 'password', autocomplete: 'new-password', maxlength: '8' });
      const cur = lockCfg ? h('input', { class: 'input', id: 'lk-cur', type: 'password', maxlength: '8', autocomplete: 'current-password', inputmode: lockCfg.mode === 'pin' ? 'numeric' : 'text' }) : null;
      const err = errBox(); const hint = h('p', { class: 'small muted' });
      const modeBtns = Object.keys(LOCK_MODE).map((m) => h('button', { class: 'btn sm', type: 'button', 'data-lockmode': m, onclick: () => { mode = m; sync(); } }, LOCK_MODE[m]));
      function sync() {
        modeBtns.forEach((bt) => bt.classList.toggle('primary', bt.dataset.lockmode === mode));
        a.inputMode = mode === 'pin' ? 'numeric' : 'text'; b2.inputMode = a.inputMode;
        a.value = ''; b2.value = '';
        hint.textContent = mode === 'pin' ? 'پین فقط شامل عدد است و طولش ۴ تا ۸ رقم باشد.' : 'رمز می‌تواند شامل حرف، عدد و نمادها باشد و طولش ۴ تا ۸ نویسه باشد.';
      }
      sync();
      return h('div', { class: 'stack' },
        h('div', { class: 'row seg' }, modeBtns), hint,
        cur ? field(lockCfg.mode === 'pin' ? 'پین فعلی' : 'رمز فعلی', cur) : null,
        field('مقدار جدید', a), field('تکرار مقدار جدید', b2), err,
        h('div', { class: 'notice' }, 'قفل بازیابی ندارد. قبل از فعال کردن، فایل پشتیبان بگیر.'),
        h('div', { class: 'actions' }, h('button', { class: 'btn', type: 'button', onclick: api.close }, 'انصراف'),
          h('button', { class: 'btn primary', type: 'button', id: 'lk-save', onclick: async () => {
            try {
              if (cur) { let good = false; try { good = await lockCheck(cur.value); } catch (x) { good = false; } if (!good) throw new Error('پین یا رمز فعلی درست نیست.'); }
              if (!lockValid(mode, a.value)) throw new Error(mode === 'pin' ? 'پین باید ۴ تا ۸ رقم عددی باشد.' : 'رمز باید ۴ تا ۸ نویسه باشد.');
              if (a.value !== b2.value) throw new Error('تکرار با مقدار اول یکی نیست.');
              const salt = crypto.getRandomValues(new Uint8Array(16));
              lockCfg = { mode: mode, hash: await lockHash(a.value, salt), salt: toB64(salt), len: a.value.length, auto: lockCfg ? lockCfg.auto || 0 : 0, bio: lockCfg ? lockCfg.bio : undefined };
              lockStore.write(lockCfg); api.close(); render(); toast('قفل فعال شد');
            } catch (e) { showErr(err, e.message); }
          } }, 'ذخیره')));
    });
  }
  function openLockOff() {
    openSheet('غیرفعال کردن قفل', (api) => {
      const a = h('input', { class: 'input', id: 'lk-off', type: 'password', maxlength: '8', inputmode: lockCfg.mode === 'pin' ? 'numeric' : 'text', autocomplete: 'current-password' });
      const err = errBox();
      return h('div', { class: 'stack' }, field(lockCfg.mode === 'pin' ? 'پین فعلی' : 'رمز فعلی', a), err,
        h('div', { class: 'actions' }, h('button', { class: 'btn', type: 'button', onclick: api.close }, 'انصراف'),
          h('button', { class: 'btn danger', type: 'button', id: 'lk-off-ok', onclick: async () => {
            let ok = false; try { ok = await lockCheck(a.value); } catch (e) { ok = false; }
            if (!ok) { showErr(err, 'اشتباه است.'); return; }
            lockCfg = null; lockStore.write(null); api.close(); render(); toast('قفل غیرفعال شد');
          } }, 'غیرفعال کن')));
    });
  }
  function lockCard() {
    const on = !!(lockCfg && lockCfg.hash);
    const auto = h('select', { class: 'input', id: 'lock-auto', 'aria-label': 'قفل خودکار', onchange: (e) => { lockCfg.auto = +e.target.value; lockStore.write(lockCfg); toast('ذخیره شد'); } },
      [['0', 'بلافاصله'], ['1', 'بعد از ۱ دقیقه'], ['5', 'بعد از ۵ دقیقه']].map((o) => h('option', { value: o[0], selected: on && String(lockCfg.auto || 0) === o[0] }, o[1])));
    return h('section', { class: 'card stack', id: 'lock-card' },
      h('h2', {}, 'امنیت'),
      h('p', { class: 'small muted' }, on ? 'قفل فعال است: ' + LOCK_MODE[lockCfg.mode] + '.' : 'برای ورود به برنامه یکی از دو حالت را انتخاب کن: پین (فقط عدد، ۴ تا ۸ رقم) یا رمز (حرف، عدد و نمادها، ۴ تا ۸ نویسه).'),
      on ? field('قفل خودکار', auto, 'بعد از دور شدن از برنامه') : null,
      h('div', { class: 'row' },
        !hasCrypto ? h('p', { class: 'small muted' }, 'این مرورگر رمزنگاری لازم را ندارد.') : h('button', { class: 'btn primary', type: 'button', id: 'lock-set', onclick: openLockSetup }, on ? 'ویرایش پین یا رمز ورود' : 'فعال‌سازی قفل'),
        on ? h('button', { class: 'btn', type: 'button', id: 'lock-now', onclick: lockShow }, 'قفل کن') : null,
        on ? h('button', { class: 'btn danger', type: 'button', id: 'lock-off', onclick: openLockOff }, 'غیرفعال‌سازی') : null),
      on && bioOk ? h('button', { class: 'btn', type: 'button', id: 'lock-bio', onclick: () => {
        if (!lockCfg.bio) { openBioSetup(); return; }
        delete lockCfg.bio; lockStore.write(lockCfg); render(); toast('ورود با اثر انگشت خاموش شد');
      } }, lockCfg.bio ? 'خاموش کردن ورود با اثر انگشت' : 'فعال‌سازی ورود با اثر انگشت') : null,
      h('p', { class: 'tiny muted' }, 'این قفل جلوی دیدن معمولی دیگران را می‌گیرد. رمز فراموش‌شده بازیابی ندارد.'));
  }

  // ===================== پشتیبانی =====================
  const SUPPORT_MAIL = 'mohandez1412@gmail.com';
  async function deviceInfo() {
    const n = navigator; const l = ['مشخصات گوشی', 'برنامه: ' + CFG.APP_NAME + ' · نسخه ' + CFG.APP_VERSION];
    let model = '', pf = '';
    try { if (n.userAgentData) { pf = n.userAgentData.platform || ''; const hv = await n.userAgentData.getHighEntropyValues(['model', 'platformVersion']); model = hv.model || ''; if (hv.platformVersion) pf += ' ' + hv.platformVersion; } } catch (e) { /* ignore */ }
    if (model) l.push('مدل: ' + model);
    if (pf) l.push('سیستم‌عامل: ' + pf);
    l.push('مرورگر: ' + n.userAgent, 'صفحه: ' + screen.width + '×' + screen.height + ' (نسبت ' + (window.devicePixelRatio || 1) + ')', 'زبان: ' + (n.language || ''), 'وضعیت اینترنت: ' + (n.onLine ? 'متصل' : 'قطع'));
    return l.join('\n');
  }
  function syncCopy(ta) { ta.hidden = false; ta.focus(); ta.select(); ta.setSelectionRange(0, ta.value.length); let ok = false; try { ok = document.execCommand('copy'); } catch (e) { ok = false; } return ok; }
  function openSupportMail() {
    openSheet('ایمیل به پشتیبانی', () => {
      let dev = ''; deviceInfo().then((t) => { dev = t; });
      const sub = h('input', { class: 'input', id: 'sp-sub', value: 'پشتیبانی برنامه‌ی عادت‌سازی (نسخه ' + fa(CFG.APP_VERSION) + ')' });
      const body = h('textarea', { class: 'input', id: 'sp-body', rows: '6', placeholder: 'هر چه دوست داری بنویس: مشکل، انتقاد یا پیشنهاد' });
      const box = h('textarea', { class: 'input', id: 'sp-copybox', rows: '5', readOnly: true, hidden: true, 'aria-label': 'مشخصات گوشی' });
      const msg = h('p', { class: 'small muted', 'aria-live': 'polite' }, 'مشخصات گوشی را کپی کن و اگر لازم بود در متن ایمیل بچسبان.');
      return h('div', { class: 'stack' },
        field('موضوع', sub), field('انتقادات و پیشنهادات', body),
        h('button', { class: 'btn', type: 'button', id: 'sp-copy-dev', onclick: () => {
          box.value = dev || ('مشخصات گوشی\nبرنامه: ' + CFG.APP_NAME + ' · نسخه ' + CFG.APP_VERSION + '\nمرورگر: ' + navigator.userAgent);
          const ok = syncCopy(box);
          if (!ok && navigator.clipboard) navigator.clipboard.writeText(box.value).then(() => { msg.textContent = 'مشخصات گوشی کپی شد.'; }, () => { msg.textContent = 'کپی خودکار ممکن نشد. متن بالا را نگه دار، انتخاب و کپی کن.'; });
          else msg.textContent = ok ? 'مشخصات گوشی کپی شد.' : 'کپی خودکار ممکن نشد. متن بالا را نگه دار، انتخاب و کپی کن.';
        } }, 'کپی مشخصات گوشی'), box, msg,
        h('div', { class: 'row' },
          h('button', { class: 'btn', type: 'button', id: 'sp-copy-addr', onclick: () => { box.value = SUPPORT_MAIL; const ok = syncCopy(box); msg.textContent = ok ? 'آدرس کپی شد: ' + SUPPORT_MAIL : 'کپی خودکار ممکن نشد. آدرس: ' + SUPPORT_MAIL; } }, 'کپی آدرس ایمیل'),
          h('button', { class: 'btn primary', type: 'button', id: 'sp-send', onclick: () => {
            const url = 'mailto:' + SUPPORT_MAIL + '?subject=' + encodeURIComponent(sub.value) + '&body=' + encodeURIComponent(body.value);
            const a = h('a', { href: url, target: '_blank', rel: 'noopener' }); document.body.appendChild(a); a.click(); a.remove();
            msg.textContent = 'اگر برنامه‌ی ایمیل باز نشد، آدرس را کپی کن و دستی بفرست: ' + SUPPORT_MAIL;
          } }, 'ارسال')));
    });
  }
  // ===================== راهنمای شروع =====================
  const ONB_KEY = 'loqme:onboarded';
  // هر صفحه: [آیکون، عنوان، خط‌ها، فقط-با-زنجیره]
  const ONB_STEPS = [
    ['habits', 'لقمه چیست؟', ['هر عادت سه لقمه دارد که خودت تعیین می‌کنی:', '🟢 لقمه کوچک: کاری که هر روز قرار است انجام بدهی.', '🟡 لقمه ویژه: یک مرحله ساده‌تر از لقمه کوچک؛ وقتی نتوانستی لقمه کوچک را انجام بدهی، لقمه ویژه را انجام می‌دهی. حداکثر مجاز بدون کسر امتیاز: ۷ لقمه ویژه در هر دوره.', '🟠 لقمه اضطراری: کوچک‌ترین کار برای روزهای سخت تا زنجیره نشکند. حداکثر مجاز بدون کسر امتیاز: ۱ بار در هر دوره.', 'اگر هیچ‌کدام انجام نشد، آن روز «شکست» ثبت می‌شود.']],
    ['cycles', 'دوره و چله', ['هر دوره ۴۰ روز است و عادت‌ها در چله‌های ۴۰ روزه ساخته می‌شوند.', 'با هر چله‌ی موفق، عادت قوی‌تر می‌شود؛ شکست، عادت را به مرحله‌ی بازیابی می‌برد.', 'سطح عادت از «تازه‌کار» به «کاربلد» می‌رسد و ارزیابی‌اش سخت‌تر می‌شود.']],
    ['today', 'ثبت روزانه', ['هر شب در صفحه‌ی «امروز» برای هر عادت یکی از چهار حالت را بزن: لقمه کوچک، ویژه، اضطراری یا شکست.', 'ثبت همان روز امتیاز دارد. تا ساعت ۳ بامداد روز بعد هم «هم‌روز» حساب می‌شود.', 'اگر روزی ثبت نکردی، با دکمه‌های روز قبل و روز بعد می‌توانی بعداً پر کنی، ولی امتیاز ثبت هم‌روز را از دست می‌دهی.', 'برای لقمه ویژه، اضطراری و شکست، دلیل را انتخاب کن. با «بعداً» می‌توانی دلیل را عقب بیندازی و بعداً یادآوری می‌گیری.']],
    ['flag', 'امتیاز', ['امتیاز هر عادت در هر دوره از ۱۰۰ است.', 'ثبت همان روز امتیاز دارد؛ تا ساعت ۳ بامداد روز بعد هم «هم‌روز» حساب می‌شود.', 'بعد از هر ۱۰ روز، تحلیل ۱۰ روزه آماده می‌شود و انجامش امتیاز دارد.', 'هر کجا دلیل شکست یا اضطراری را ثبت کنی، تحلیل‌ها دقیق‌تر می‌شوند.']],
    ['play', 'شکست و بازیابی', ['شکست پایان راه نیست. فقط امتیاز «عدم شکست» همان دوره از دست می‌رود.', 'عادت‌های تازه‌کار بعد از شکست از چله‌ی ۱ دوباره شروع می‌کنند.', 'عادت‌های کاربلد وارد «بازیابی» می‌شوند: چند روز فقط «در حال بازیابی» ثبت می‌کنی (رنگ آبی) و بعد «پایان بازیابی».', 'هدف این است که زود برگردی، نه اینکه خودت را سرزنش کنی.']],
    ['dashboard', 'تحلیل ۱۰ روزه و آمار', ['بعد از هر ۱۰ روز از شروع دوره، تحلیل ۱۰ روزه آماده می‌شود. برای هر عادت چند لحظه مرور می‌کنی که ده روز گذشته چطور بوده.', 'در تب «آمار» خلاصه‌ی دوره و کارنامه را می‌بینی.', 'در «تحلیل» چهار بخش هست: نمای کلی، عادت‌ها، الگوها (مثل ضعیف‌ترین روز هفته) و سوابق (مقایسه‌ی دوره‌ها و هشدارها).']],
    ['lock', 'ایمنی داده', ['داده‌ها فقط روی همین گوشی ذخیره می‌شوند و جایی ارسال نمی‌شوند.', 'از تنظیمات، بخش «داده‌ها»، پشتیبان بگیر و فایلش را جای امنی (مثلاً پیام‌رسان یا حافظه‌ی دیگر) نگه دار.', 'از بخش «امنیت» می‌توانی برای برنامه پین یا رمز بگذاری.']],
    ['chains', 'زنجیره عادت', ['چند عادت را به ترتیب ثابت پشت‌سر هم بچین (مثلاً روتین صبح).', 'مرحله‌ها را که انجام دادی تیک بزن؛ برنامه خودش وضعیت عادت‌ها را ثبت می‌کند.', 'اگر زنجیره ناقص ماند، فقط همان عادت ثبت‌نشده می‌ماند و بقیه‌ی زنجیره ادامه دارد.'], true],
  ];
  function openOnboarding() {
    const steps = ONB_STEPS.filter((x) => !x[3] || C.chainsUnlocked(S));
    let i = 0;
    openSheet('راهنمای شروع', (api) => {
      const body = h('div', { class: 'stack', id: 'onb-body' });
      const bar = h('i', {});
      const prog = h('div', { class: 'onb-bar', 'aria-hidden': 'true' }, bar);
      const count = h('p', { class: 'tiny muted', style: 'text-align:center' });
      const nav = h('div', { class: 'actions' });
      const done = () => { try { localStorage.setItem(ONB_KEY, '1'); } catch (e) { /* ignore */ } api.close(); };
      const go = (k) => { if (k < 0 || k > steps.length - 1) return; i = k; paint(); };
      const paint = () => {
        const st = steps[i];
        body.replaceChildren(
          h('div', { class: 'onb-head' }, h('span', { class: 'onb-ic' }, icon(st[0], 26)), h('h3', {}, st[1])),
          ...st[2].map((t) => {
            const m = /^🟢/.test(t) ? ' k-small' : /^🟡/.test(t) ? ' special' : /^🟠/.test(t) ? ' emerg' : '';
            return h('p', { class: m ? 'onb-li' + m : 'small onb-p' }, t);
          }));
        bar.style.width = Math.round((i + 1) / steps.length * 100) + '%';
        count.textContent = fa(i + 1) + ' از ' + fa(steps.length);
        nav.replaceChildren(
          i < steps.length - 1 ? h('button', { class: 'btn primary', type: 'button', id: 'onb-next', onclick: () => go(i + 1) }, 'بعدی') : h('button', { class: 'btn primary', type: 'button', id: 'onb-done', onclick: done }, 'بریم'),
          i === 0 ? h('button', { class: 'btn', type: 'button', id: 'onb-skip', onclick: done }, 'رد کردن') : (i < steps.length - 1 ? h('button', { class: 'btn', type: 'button', id: 'onb-prev', onclick: () => go(i - 1) }, 'قبلی') : h('span', {})));
      };
      paint();
      const wrap = h('div', { class: 'stack' }, prog, count, body, nav);
      let x0 = null;
      wrap.addEventListener('touchstart', (e) => { x0 = e.touches[0].clientX; }, { passive: true });
      wrap.addEventListener('touchend', (e) => {
        if (x0 === null) return;
        const dx = e.changedTouches[0].clientX - x0; x0 = null;
        if (dx < -50) go(i + 1); else if (dx > 50) go(i - 1);
      }, { passive: true });
      return wrap;
    });
  }
  // تازه‌های نسخه: بعد از به‌روزرسانی فقط یک‌بار نشان داده می‌شود (آخرین نسخه‌ی دیده‌شده در localStorage، بیرون از داده‌ها).
  // chain:true = فقط وقتی قابلیت زنجیره باز است نمایش داده می‌شود.
  const SEEN_KEY = 'loqme:seenversion';
  // شماره‌ی قدیم نسخه‌هایی که بعداً به ۳ تغییر کردند
  const RENAMED = { '2.11.0': '3.0.0', '2.11.1': '3.0.1', '2.12.0': '3.1.0' };
  function verCmp(a, b) {
    const x = String(a).split('.').map(Number), y = String(b).split('.').map(Number);
    for (let i = 0; i < 3; i++) { const d = (x[i] || 0) - (y[i] || 0); if (d) return d < 0 ? -1 : 1; }
    return 0;
  }
  function maybeWhatsNew() {
    try {
      if (!(window.__loqmeWhatsNew === true || !navigator.webdriver)) return;
      if (ui.sheet) return;
      const ov = document.getElementById('lock-ov'); if (ov && !ov.hidden) return;
      let seen = localStorage.getItem(SEEN_KEY);
      const hasData = S.habits.length || S.cycles.length;
      if (!seen) {
        if (!hasData) { localStorage.setItem(SEEN_KEY, CFG.APP_VERSION); return; }
        seen = '2.5.1'; // نسخه‌های قبلی نسخه‌ی دیده‌شده را ذخیره نمی‌کردند
      }
      seen = RENAMED[seen] || seen;
      if (verCmp(seen, CFG.APP_VERSION) >= 0) { localStorage.setItem(SEEN_KEY, CFG.APP_VERSION); return; }
      const unlocked = C.chainsUnlocked(S);
      const blocks = CHANGELOG.filter((e) => verCmp(e.v, seen) > 0 && verCmp(e.v, CFG.APP_VERSION) <= 0)
        .map((e) => ({ v: e.v, items: e.items.filter((it) => typeof it === 'string' || !it.chain || unlocked).map((it) => (typeof it === 'string' ? it : it.t)) }))
        .filter((e) => e.items.length);
      localStorage.setItem(SEEN_KEY, CFG.APP_VERSION); // فقط یک‌بار
      if (!blocks.length) return;
      openSheet('تازه‌های نسخه ' + fa(CFG.APP_VERSION), (api) => h('div', { class: 'stack', id: 'whatsnew' },
        h('p', { class: 'small muted' }, 'برنامه به‌روز شد. از نسخه‌ی ' + fa(seen) + ' تا ' + fa(CFG.APP_VERSION) + ':'),
        blocks.map((e) => h('section', { class: 'stack', 'data-ver': e.v }, h('b', {}, 'نسخه ' + fa(e.v)), h('ul', { class: 'small' }, e.items.map((t) => h('li', {}, t))))),
        h('button', { class: 'btn primary', type: 'button', id: 'whatsnew-ok', onclick: api.close }, 'متوجه شدم')));
    } catch (e) { /* ignore */ }
  }
  function maybeOnboard() {
    try {
      if (localStorage.getItem(ONB_KEY)) return;
      const auto = window.__loqmeOnboard === true || !navigator.webdriver;
      if (auto && !S.habits.length && !S.cycles.length) openOnboarding();
    } catch (e) { /* ignore */ }
  }
  function aboutCard() {
    return h('section', { class: 'card stack', id: 'about-card' },
      h('h2', {}, 'درباره‌ی ما'),
      h('p', {}, CFG.APP_NAME + ' · نسخه ' + fa(CFG.APP_VERSION)),
      h('p', { class: 'small muted' }, 'لقمه برنامه‌ای برای ساختن عادت در دوره‌های ۴۰ روزه است. هر عادت سه لقمه دارد: کوچک (کار هر روز)، ویژه (نسخه‌ی ساده‌تر برای وقتی که نتوانی کوچک را انجام بدهی) و اضطراری. همه‌ی داده‌ها فقط روی همین دستگاه ذخیره می‌شود و جایی فرستاده نمی‌شود.'),
      h('p', { class: 'small muted' }, 'برای دسترسی سریع، از منوی مرورگر گزینه «افزودن به صفحه اصلی» را بزن.'),
      h('div', { class: 'notice', id: 'copyright' }, 'این برنامه توسط ', h('b', {}, 'مهندز'), ' طراحی شده است و هرگونه تغییر در برنامه بدون اجازه صاحب اثر، از نظر شرعی و قانونی مجاز نیست.'),
      h('button', { class: 'btn', type: 'button', id: 'show-onboard', onclick: openOnboarding }, 'راهنمای شروع'),
      h('p', { class: 'tiny muted' }, 'برای ارتباط با طراح، از بخش «پشتیبانی» در تنظیمات استفاده کن.'));
  }
  function supportCard() {
    const link = (id, href, img, name) => h('a', { class: 'btn', id: id, href: href, target: '_blank', rel: 'noopener' }, h('img', { class: 'logo', alt: '', src: img }), name);
    return h('section', { class: 'card stack', id: 'support-card' },
      h('h2', {}, 'پشتیبانی'),
      h('p', { class: 'small muted' }, 'سؤال، پیشنهاد یا مشکلی داری؟ از یکی از راه‌های زیر پیام بده.'),
      h('button', { class: 'btn primary', type: 'button', id: 'support-main', onclick: openSupportMail }, 'ارسال ایمیل به پشتیبانی'),
      h('div', { class: 'row' }, link('link-bale', 'https://ble.ir/mohandez1412', LOGOS.bale, 'بله'), link('link-eitaa', 'https://eitaa.com/mohandez1412', LOGOS.eitaa, 'ایتا')),
      h('p', { class: 'tiny muted' }, 'آی‌دی پیام‌رسان‌ها: mohandez1412'));
  }

  function savedBackupsCard() {
    const REASON = { exit: 'خروج از برنامه', 'before-delete': 'قبل از حذف', 'before-restore': 'قبل از بازیابی' };
    const items = [];
    DAILY.items.forEach((b) => items.push({ at: b.at, kind: 'daily', day: b.day, b, label: 'روزانه' }));
    AB.list().forEach((b) => items.push({ at: b.at, kind: 'auto', b, label: REASON[b.reason] || b.reason }));
    if (PRE.rec) items.push({ at: PRE.rec.at, kind: 'pre', b: PRE.rec, label: PRE.label() });
    items.sort((x, y) => String(y.at).localeCompare(String(x.at)));
    const SHOW = 5;
    const row = (it) => {
      const b = it.b; const d = new Date(it.at);
      const when = C.formatJalali(C.todayISO(d), { weekday: true }) + ' · ' + fa(pad2(d.getHours()) + ':' + pad2(d.getMinutes()));
      let armed = false;
      const attrs = { class: 'btn sm', type: 'button' };
      if (it.kind === 'daily') attrs['data-daily-restore'] = it.day;
      attrs.onclick = safe((e) => {
        if (!armed) { armed = true; e.currentTarget.textContent = 'مطمئنم، جایگزین شود'; e.currentTarget.classList.add('danger'); return; }
        const restored = C.normalizeState(JSON.parse(b.json));
        AB.take('before-restore');
        if (!goalsRestore(b.goals)) { toast('جا برای ذخیره‌ی اهداف نیست؛ چیزی بازیابی نشد'); return; }
        restoreLib(b.lib);
        S = restored; ui.date = null; ui.dashCycle = null; ui.openCycle = null;
        commit(); toast('بازیابی شد');
      });
      return h('div', Object.assign({ class: 'goal-row' }, it.kind === 'daily' ? { 'data-daily': it.day } : {}),
        h('div', { class: 'row', style: 'justify-content:space-between' }, h('b', {}, when), h('span', { class: 'chip' }, it.label)),
        h('div', { class: 'small muted' }, fa(b.summary.habits) + ' عادت · ' + fa(b.summary.cycles) + ' دوره · ' + fa(b.summary.logs) + ' ثبت'),
        it.kind === 'pre' ? h('div', { class: 'tiny muted' }, 'نسخه‌ی ایمنی پیش از تغییر برنامه؛ ' + (PRE.left() <= 0 ? 'به‌زودی' : 'تا ' + fa(PRE.left()) + ' روز دیگر') + ' پاک می‌شود.') : null,
        h('div', { class: 'row' }, h('button', attrs, 'بازیابی'), it.kind === 'pre' ? preButtons() : null));
    };
    const preButtons = () => {
      let armed = false;
      const keep = h('button', { class: 'btn sm', type: 'button', id: 'pre-keep', onclick: () => PRE.keep() }, 'نگه‌دار ' + fa(PRE.DAYS) + ' روز');
      const del = h('button', { class: 'btn sm', type: 'button', id: 'pre-delete', onclick: (e) => {
        if (!armed) { armed = true; e.currentTarget.textContent = 'مطمئنم، حذف شود'; e.currentTarget.classList.add('danger'); return; }
        PRE.remove();
      } }, 'حذف');
      return h('span', { class: 'row' }, keep, del);
    };
    const list = h('div', {}, items.slice(0, SHOW).map(row));
    const more = items.length > SHOW ? h('button', { class: 'btn sm', type: 'button', id: 'saved-more', onclick: (e) => { items.slice(SHOW).forEach((it) => list.append(row(it))); e.currentTarget.remove(); } }, 'نمایش بقیه (' + fa(items.length - SHOW) + ')') : null;
    return h('section', { class: 'card stack', id: 'daily-backups' },
      h('h2', {}, 'نسخه‌های ذخیره‌شده‌ی خودکار'),
      h('p', { class: 'small muted' }, 'برنامه خودش از داده‌ها نسخه نگه می‌دارد: روزی یک نسخه (آخرین ' + fa(DAILY.MAX) + ' روز) و هر بار که از برنامه خارج می‌شوی یا قبل از حذف و بازیابی (آخرین ' + fa(AB.MAX) + ' نسخه). هر کدام را می‌توانی برگردانی؛ پیش از جایگزینی، یک نسخه‌ی ایمنی هم گرفته می‌شود.'),
      h('div', { class: 'notice' }, 'این نسخه‌ها در حافظه‌ی همین مرورگر هستند و جای فایل پشتیبان را نمی‌گیرند؛ با پاک شدن اطلاعات مرورگر از بین می‌روند.'),
      DAILY.failed ? h('div', { class: 'notice warn' }, 'ذخیره‌ی نسخه‌ی روزانه در این مرورگر ممکن نشد.') : null,
      items.length ? list : h('p', { class: 'small muted' }, DAILY.ready ? 'هنوز نسخه‌ای گرفته نشده. بعد از اولین خروج از برنامه اینجا نمایش داده می‌شود.' : 'در حال بارگذاری…'),
      more);
  }

  // کپی قابل اعتماد: اول clipboard، بعد دستور قدیمی کپی روی کادر متن
  async function copyText(text, ta) {
    try { if (navigator.clipboard && navigator.clipboard.writeText) { await navigator.clipboard.writeText(text); return true; } } catch (e) { /* fall through */ }
    let tmp = null;
    try {
      const el = ta || (tmp = h('textarea', { style: 'position:fixed;top:0;left:0;opacity:0', readOnly: false, value: text }));
      if (tmp) document.body.appendChild(tmp);
      el.focus(); el.select(); el.setSelectionRange(0, el.value.length);
      const ok = document.execCommand('copy');
      if (tmp) tmp.remove();
      if (ok) return true;
    } catch (e) { if (tmp) tmp.remove(); }
    if (ta) { try { ta.focus(); ta.select(); } catch (e) { /* ignore */ } }
    return false;
  }
  function openBackupSheet() {
    openSheet('پشتیبان‌گیری', ({ close }) => {
      let text; try { text = makeBackup(); } catch (e) { return h('div', { class: 'notice err', role: 'alert' }, 'ساخت پشتیبان ناموفق بود؛ برنامه را ببند و دوباره باز کن و دوباره امتحان کن.'); }
      const name = fileName('backup', 'json');
      const msg = h('p', { class: 'small muted', 'aria-live': 'polite' }, 'یکی از راه‌ها را انتخاب کن. هر کدام موفق شود، «آخرین پشتیبان» ثبت می‌شود.');
      const ta = h('textarea', { class: 'input mono', readOnly: true, 'aria-label': 'متن پشتیبان', value: text });
      const det = h('details', {}, h('summary', {}, 'دیدن متن پشتیبان'), ta);
      const rows = h('div', { class: 'stack' });
      if (FOLDER.handle) {
        rows.append(h('button', { class: 'btn primary', type: 'button', id: 'backup-folder', onclick: async () => {
          const r = await FOLDER.save(true);
          if (r === 'ok') { markBackup(); toast('در پوشه ذخیره شد'); close(); }
          else msg.textContent = r === 'noperm' ? 'مرورگر اجازه‌ی نوشتن نداد؛ در تنظیمات، پوشه را دوباره انتخاب کن.' : 'ذخیره در پوشه ناموفق بود.';
        } }, 'ذخیره در پوشه‌ی ' + FOLDER.handle.name));
      }
      if (navigator.share) {
        rows.append(h('button', { class: 'btn' + (FOLDER.handle ? '' : ' primary'), type: 'button', id: 'backup-send', onclick: async () => {
          try {
            const f = new File([text], name, { type: 'application/json' });
            if (navigator.canShare && navigator.canShare({ files: [f] })) { await navigator.share({ files: [f], title: CFG.APP_NAME + ' - پشتیبان' }); markBackup(); toast('پشتیبان فرستاده شد'); close(); return; }
          } catch (e) { if (e && e.name === 'AbortError') return; }
          try { await navigator.share({ title: CFG.APP_NAME + ' - پشتیبان', text }); markBackup(); toast('پشتیبان فرستاده شد'); close(); }
          catch (e) { if (!(e && e.name === 'AbortError')) msg.textContent = 'مرورگر اجازه‌ی ارسال نداد؛ «کپی متن» یا «ذخیره‌ی فایل» را بزن.'; }
        } }, icon('share', 20), 'ارسال (بله، ایتا و…)'));
      }
      rows.append(h('button', { class: 'btn' + (navigator.share || FOLDER.handle ? '' : ' primary'), type: 'button', id: 'backup-file', onclick: () => { close(); exportFile(); } }, 'ذخیره‌ی فایل'));
      const copyBtn = h('button', { class: 'btn', type: 'button', id: 'backup-copy', onclick: async () => {
        det.open = true;
        const ok = await copyText(text, ta);
        if (ok) { markBackup(); msg.textContent = 'کپی شد؛ در جایی امن (مثلاً پیام‌های ذخیره‌شده) بچسبان.'; copyBtn.textContent = 'کپی شد ✓'; setTimeout(() => { copyBtn.textContent = 'کپی متن'; }, 2500); }
        else msg.textContent = 'کپی خودکار ممکن نشد؛ متن انتخاب شد. انگشت را روی آن نگه دار و «کپی» را بزن.';
      } }, 'کپی متن');
      rows.append(copyBtn);
      return h('div', { class: 'stack' }, msg, rows, det);
    });
  }
  // پشتیبان را می‌سازد و پیش از تحویل، دوباره می‌خواند تا سالم بودنش معلوم شود
  function makeBackup() {
    const text = appBackupText();
    const back = C.importJSON(text);
    const x = C.summarize(S), y = C.summarize(back);
    if (x.habits !== y.habits || x.cycles !== y.cycles || x.logs !== y.logs) throw new Error('بررسی پشتیبان ناموفق بود.');
    return text;
  }

  /* ---------- پوشه‌ی پشتیبان (فقط مرورگرهای پشتیبان‌کننده) ---------- */
  const FOLDER = {
    KEY: 'backup-dir', LAST: 'loqme:folder-last', KEEP: 5, handle: null,
    supported() { return typeof window.showDirectoryPicker === 'function'; },
    async load() { try { const v = await Store.get(this.KEY); this.handle = v && v.handle ? v.handle : null; } catch (e) { this.handle = null; } },
    async pick() {
      const hd = await window.showDirectoryPicker({ id: 'loqme-backup', mode: 'readwrite' });
      await Store.request('readwrite', (st) => { st.put({ key: this.KEY, value: { handle: hd, at: new Date().toISOString() } }); });
      this.handle = hd;
    },
    async clear() { this.handle = null; try { await Store.request('readwrite', (st) => { st.delete(this.KEY); }); } catch (e) { /* ignore */ } },
    async perm(ask) {
      if (!this.handle) return false;
      const o = { mode: 'readwrite' };
      try {
        if (this.handle.queryPermission && (await this.handle.queryPermission(o)) === 'granted') return true;
        if (ask && this.handle.requestPermission && (await this.handle.requestPermission(o)) === 'granted') return true;
      } catch (e) { /* ignore */ }
      return false;
    },
    // 'ok' | 'noperm' | 'fail'
    async save(ask) {
      if (!this.handle) return 'noperm';
      let text; try { text = makeBackup(); } catch (e) { return 'fail'; }
      if (!(await this.perm(ask))) return 'noperm';
      try {
        const fh = await this.handle.getFileHandle(fileName('backup', 'json'), { create: true });
        const w = await fh.createWritable(); await w.write(text); await w.close();
        try { localStorage.setItem(this.LAST, new Date().toISOString()); } catch (e) { /* ignore */ }
        await this.prune();
        return 'ok';
      } catch (e) { return 'fail'; }
    },
    async prune() {
      try {
        const files = [];
        for await (const [name, fh] of this.handle.entries()) {
          if (fh.kind === 'file' && name.indexOf(CFG.FILE_NAME + ' v') === 0 && name.indexOf(' - backup - ') > 0) files.push({ name: name, t: (await fh.getFile()).lastModified });
        }
        files.sort((a, b) => b.t - a.t);
        for (const f of files.slice(FOLDER.KEEP)) { try { await this.handle.removeEntry(f.name); } catch (e) { /* ignore */ } }
      } catch (e) { /* ignore */ }
    },
    lastSavedAgo() { try { const t = Date.parse(localStorage.getItem(this.LAST) || ''); return Number.isFinite(t) ? Date.now() - t : Infinity; } catch (e) { return Infinity; } },
  };
  // هر روز که برنامه باز می‌شود، اگر مرورگر اجازه بدهد بی‌صدا در پوشه ذخیره می‌کند
  async function autoFolderBackup() {
    if (!FOLDER.handle || (!S.logs.length && !goalsGet()) || FOLDER.lastSavedAgo() < 20 * 3600 * 1000) return;
    if (await FOLDER.save(false) === 'ok') { markBackup(); toast('پشتیبان در پوشه ذخیره شد'); }
  }
  function folderBox() {
    if (!FOLDER.supported()) return h('p', { class: 'tiny muted', id: 'folder-box' }, 'مرورگر شما انتخاب پوشه‌ی پشتیبان را پشتیبانی نمی‌کند؛ از دکمه‌ی «پشتیبان‌گیری» استفاده کن.');
    const msg = h('p', { class: 'tiny muted', 'aria-live': 'polite' }, FOLDER.handle
      ? 'هر روز که برنامه را باز کنی، اگر مرورگر اجازه بدهد، یک فایل پشتیبان در این پوشه ذخیره می‌شود (' + fa(FOLDER.KEEP) + ' فایل آخر نگه داشته می‌شود).'
      : 'یک پوشه (مثلاً روی کارت حافظه) انتخاب کن تا پشتیبان‌ها خودکار آنجا ذخیره شوند.');
    const pick = h('button', { class: 'btn sm', type: 'button', id: 'folder-pick', onclick: async () => {
      try { await FOLDER.pick(); toast('پوشه انتخاب شد'); render(); }
      catch (e) { if (!(e && e.name === 'AbortError')) msg.textContent = 'انتخاب پوشه ممکن نشد؛ پوشه‌ی دیگری را امتحان کن.'; }
    } }, FOLDER.handle ? 'تغییر پوشه' : 'انتخاب پوشه');
    const now = h('button', { class: 'btn sm', type: 'button', id: 'folder-now', onclick: async () => {
      const r = await FOLDER.save(true);
      if (r === 'ok') { markBackup(); toast('در پوشه ذخیره شد'); } else msg.textContent = r === 'noperm' ? 'مرورگر اجازه‌ی نوشتن نداد؛ پوشه را دوباره انتخاب کن.' : 'ذخیره در پوشه ناموفق بود.';
    } }, 'ذخیره‌ی الان');
    const del = h('button', { class: 'btn sm', type: 'button', id: 'folder-clear', onclick: async () => { await FOLDER.clear(); toast('پوشه حذف شد'); render(); } }, 'حذف پوشه');
    return h('div', { class: 'field', id: 'folder-box' },
      h('label', {}, 'پوشه‌ی پشتیبان خودکار' + (FOLDER.handle ? ': ' + FOLDER.handle.name : '')),
      msg, h('div', { class: 'row' }, pick, FOLDER.handle ? now : null, FOLDER.handle ? del : null));
  }

  /* ---------- نسخه‌ی ایمنی پیش از تغییرات بزرگ (۳۰ روز، با هشدار پیش از حذف) ---------- */
  const PRE = {
    KEY: 'pre-change', DAYS: 30, WARN: 7, rec: null, deletedNote: false,
    mm(v) { return String(v).split('.').slice(0, 2).join('.'); },
    label() { return 'قبل از نسخه‌ی ' + fa(this.mm(this.rec ? this.rec.to : CFG.APP_VERSION).replace('.', '٫')); },
    left() { return this.rec ? Math.ceil((Date.parse(this.rec.keepUntil) - Date.now()) / 86400000) : null; },
    async load() { try { this.rec = await Store.get(this.KEY); } catch (e) { this.rec = null; } },
    async persist() { try { await Store.request('readwrite', (st) => { if (this.rec) st.put({ key: this.KEY, value: this.rec }); else st.delete(this.KEY); }); return true; } catch (e) { return false; } },
    // اگر نسخه‌ی برنامه (رقم اول یا دوم) عوض شده و داده داریم، پیش از هر تغییر یک نسخه‌ی دست‌نخورده نگه می‌دارد
    async maybeTake(raw) {
      let prev = null; try { prev = localStorage.getItem('loqme:lastrun'); } catch (e) { /* ignore */ }
      const cur = CFG.APP_VERSION;
      const bigger = !prev || verCmp(this.mm(prev) + '.0', this.mm(cur) + '.0') < 0;
      const hasData = S.habits.length || S.cycles.length || goalsGet();
      if (bigger && hasData && raw && !Store.idbFailed) {
        this.rec = { at: new Date().toISOString(), from: prev || '', to: cur, summary: C.summarize(S), json: JSON.stringify(raw), lib: userLib || null, goals: goalsGet(), keepUntil: new Date(Date.now() + this.DAYS * 86400000).toISOString(), warnedAt: null };
        if (!(await this.persist())) this.rec = null;
      }
      try { localStorage.setItem('loqme:lastrun', cur); } catch (e) { /* ignore */ }
    },
    // هشدار ۷ روز مانده؛ حذف فقط بعد از دست‌کم یک روز نمایش هشدار
    async tick() {
      if (!this.rec) return;
      const l = this.left();
      if (l <= this.WARN && !this.rec.warnedAt) { this.rec.warnedAt = new Date().toISOString(); await this.persist(); }
      if (l <= 0 && this.rec.warnedAt && Date.now() - Date.parse(this.rec.warnedAt) >= 86400000) {
        this.rec = null; await this.persist(); this.deletedNote = true;
      }
    },
    async keep() { if (!this.rec) return; this.rec.keepUntil = new Date(Date.now() + this.DAYS * 86400000).toISOString(); this.rec.warnedAt = null; await this.persist(); toast('نسخه‌ی ایمنی ' + fa(this.DAYS) + ' روز دیگر نگه داشته می‌شود'); render(); },
    async remove() { this.rec = null; await this.persist(); toast('نسخه‌ی ایمنی حذف شد'); render(); },
  };

  // پیش از به‌روزرسانی برنامه، از کاربر می‌خواهد پشتیبان بگیرد
  async function quickBackup() {
    if (FOLDER.handle) { const r = await FOLDER.save(true); if (r === 'ok') { markBackup(); toast('در پوشه ذخیره شد'); return true; } }
    return await exportFile();
  }
  window.__loqmeUpdateGate = function (proceed) {
    const fresh = () => !!S.meta.lastBackupAt && Date.now() - Date.parse(S.meta.lastBackupAt) < 10 * 60 * 1000;
    const last = S.meta.lastBackupAt ? 'آخرین پشتیبان: ' + C.formatJalali(C.todayISO(new Date(S.meta.lastBackupAt)), { weekday: true }) + '.' : 'هنوز پشتیبان بیرونی نگرفته‌ای.';
    openSheet('قبل از به‌روزرسانی', ({ close }) => {
      const msg = h('p', { class: 'small', 'aria-live': 'polite' }, fresh() ? 'پشتیبان تازه داری؛ می‌توانی به‌روزرسانی کنی.' : 'پیشنهاد می‌کنیم قبل از به‌روزرسانی از داده‌های فعلی‌ات پشتیبان بگیری. اگر مشکلی پیش بیاید، با همین فایل داده‌ات برمی‌گردد.');
      const upd = h('button', { class: 'btn' + (fresh() ? ' primary' : ''), type: 'button', id: 'update-go', onclick: () => { close(); proceed(); } }, 'به‌روزرسانی');
      const bk = h('button', { class: 'btn' + (fresh() ? '' : ' primary'), type: 'button', id: 'update-backup', onclick: async () => {
        const ok = await quickBackup();
        if (ok && ui.sheet) { msg.textContent = 'پشتیبان گرفته شد؛ حالا می‌توانی به‌روزرسانی کنی.'; bk.classList.remove('primary'); upd.classList.add('primary'); }
        else if (!ok && ui.sheet) msg.textContent = 'پشتیبان گرفته نشد. دوباره امتحان کن یا بدون پشتیبان به‌روزرسانی کن.';
      } }, FOLDER.handle ? 'ذخیره‌ی پشتیبان در پوشه' : 'ذخیره‌ی فایل پشتیبان');
      return h('div', { class: 'stack' }, h('p', { class: 'small muted' }, last), msg, h('div', { class: 'row', id: 'update-btns', style: 'gap:8px;flex-wrap:nowrap' }, bk, upd));
    });
    const pb = document.getElementById('pwa-update'); if (pb) pb.style.display = 'none';
  };

  async function exportFile() {
    let text; try { text = makeBackup(); } catch (e) { toast('ساخت فایل پشتیبان ناموفق بود؛ دوباره امتحان کن'); return false; }
    const name = fileName('backup', 'json');
    let dl = null;
    try { dl = window.claude && window.claude.use ? await window.claude.use('downloads') : null; } catch (e) { dl = null; }
    if (dl) {
      try { await dl.save({ filename: name, data: text }); markBackup(); toast('پشتیبان ذخیره شد'); return true; } catch (e) {
        if (e && e.code === 'declined') return false;
      }
    } else {
      try {
        const url = URL.createObjectURL(new Blob([text], { type: 'application/json' }));
        const a = h('a', { href: url, download: name });
        document.body.appendChild(a); a.click(); a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 4000);
        markBackup(); toast('پشتیبان آماده شد'); return true;
      } catch (e) { /* fall through */ }
    }
    openTextSheet('متن پشتیبان');
    return false;
  }
  async function exportCSV() {
    const text = C.logsCSV(S); const name = fileName('logs', 'csv');
    let dl = null;
    try { dl = window.claude && window.claude.use ? await window.claude.use('downloads') : null; } catch (e) { dl = null; }
    if (dl) { try { await dl.save({ filename: name, data: text }); toast('فایل CSV ذخیره شد'); return; } catch (e) { if (e && e.code === 'declined') return; } }
    else { try { const url = URL.createObjectURL(new Blob([text], { type: 'text/csv;charset=utf-8' })); const a = h('a', { href: url, download: name }); document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 4000); toast('فایل CSV آماده شد'); return; } catch (e) { /* fall through */ } }
    openSheet('متن CSV', () => h('div', { class: 'stack' }, h('textarea', { class: 'input mono', readOnly: true, value: text })));
  }
  function markBackup() { S.meta.lastBackupAt = new Date().toISOString(); Store.save(S); render(); }
  const PALETTES = [
    ['blue', 'آبی', 'پیش‌فرض', ['#F3F5FA', '#0F2E6E', '#0E1120', '#8EA3FF']],
    ['green', 'لقمه', 'کرم و سبز', ['#FBF3E0', '#1F5A2E', '#0C1510', '#6FD08C']],
    ['amber', 'کهربایی', 'نارنجی گرم', ['#F6EFE6', '#B5541C', '#1C140D', '#F29A5E']],
    ['violet', 'یاسی', 'بنفش ملایم', ['#F4F0FA', '#6B3FB8', '#130E1F', '#B394E6']],
  ];
  const MODES = [['auto', 'خودکار (پیرو گوشی)'], ['light', 'روز'], ['dark', 'شب']];
  function applyTheme() {
    try {
      const r = document.documentElement, t = S.settings.theme || 'blue', m = S.settings.themeMode || 'auto';
      if (t === 'blue') r.removeAttribute('data-theme'); else r.setAttribute('data-theme', t);
      if (m === 'auto') r.removeAttribute('data-mode'); else r.setAttribute('data-mode', m);
      const meta = document.querySelector('meta[name="theme-color"]');
      if (meta) { const bg = getComputedStyle(r).getPropertyValue('--bg').trim(); if (bg) meta.setAttribute('content', bg); }
    } catch (e) { /* ignore */ }
  }
  // کارت «ظاهر»: همه‌ی گزینه‌ها فشرده در یک کارت؛ توضیح هر بخش پشت دکمه‌ی «ⓘ»
  function infoRow(title, text) {
    const p = h('p', { class: 'tiny muted info-text', hidden: true }, text);
    const b = h('button', { class: 'info-btn', type: 'button', 'aria-label': 'توضیح ' + title, 'aria-expanded': 'false', onclick: () => { p.hidden = !p.hidden; b.setAttribute('aria-expanded', p.hidden ? 'false' : 'true'); } }, 'ⓘ');
    return h('div', { class: 'stack', style: 'gap:4px' }, h('div', { class: 'row', style: 'justify-content:space-between' }, h('b', { class: 'small' }, title), b), p);
  }
  function segRow(cols, items, label) {
    return h('div', { class: 'seg-grid c' + cols, role: 'radiogroup', 'aria-label': label }, items);
  }
  function lookCard() {
    const cur = S.settings.theme || 'blue', mode = S.settings.themeMode || 'auto', fs = S.settings.fontScale, ms = S.settings.mapStyle === 'bar' ? 'bar' : 'grid';
    const opt = (on, attrs, label, fn) => h('button', Object.assign({ class: 'btn sm', type: 'button', role: 'radio', 'aria-checked': on ? 'true' : 'false', onclick: fn }, attrs), label);
    return h('section', { class: 'card stack', id: 'look-card', style: 'gap:14px' },
      h('div', { class: 'stack', id: 'theme-card', style: 'gap:6px' },
        infoRow('تم', 'هر تم یک حالت روز و یک حالت شب دارد. در هر دکمه، سمت چپ رنگ روز و سمت راست رنگ شب است.'),
        h('div', { class: 'theme-grid', role: 'radiogroup', 'aria-label': 'تم برنامه' }, PALETTES.map((t) =>
          h('button', { class: 'theme-opt', type: 'button', role: 'radio', 'aria-checked': cur === t[0] ? 'true' : 'false', 'data-theme-opt': t[0], onclick: () => { S.settings.theme = t[0]; commit(); } },
            h('span', { class: 'sw', style: 'direction:ltr' }, t[3].map((col) => h('i', { style: 'background:' + col }))),
            h('b', {}, t[1]))))),
      h('div', { class: 'stack', style: 'gap:6px' },
        infoRow('حالت', 'خودکار یعنی هماهنگ با روز یا شب بودن گوشی؛ با «روز» یا «شب» همیشه همان حالت می‌ماند.'),
        segRow(3, MODES.map((m) => opt(mode === m[0], { 'data-mode-opt': m[0] }, m[0] === 'auto' ? 'خودکار' : m[1], () => { S.settings.themeMode = m[0]; commit(); })), 'حالت روز یا شب')),
      h('div', { class: 'stack', id: 'font-card', style: 'gap:6px' },
        infoRow('اندازه‌ی متن', 'نوشته‌ها را در همه‌ی صفحه‌ها بزرگ‌تر می‌کند.'),
        segRow(3, [[1, 'عادی'], [1.15, 'بزرگ'], [1.3, 'بزرگ‌تر']].map((o) => opt(fs === o[0], { 'data-fs': String(o[0]) }, o[1], () => { S.settings.fontScale = o[0]; commit(); })), 'اندازه‌ی متن')),
      h('div', { class: 'stack', id: 'mapstyle-card', style: 'gap:6px' },
        infoRow('نمایش دوره در صفحه‌ی آمار', 'برای هر عادت یکی از این دو را ببین: نقشه‌ی خانه‌ای (ردیف‌های ۲۰تایی با شماره‌ی روز) یا نوار رنگی باریک.'),
        segRow(2, [['grid', 'دو ردیف با شماره'], ['bar', 'نوار رنگی']].map((m) => opt(ms === m[0], { 'data-mapstyle-opt': m[0] }, m[1], () => { S.settings.mapStyle = m[0]; commit(); })), 'سبک نمایش دوره')));
  }
  // نقشه‌ی دوره‌ی یک عادت: خانه‌ها در ردیف‌های ۲۰تایی با شماره‌ی روز؛ لمس هر خانه ← همان روز در «امروز»
  function cycleGrid(cyc, sr, today) {
    const byDate = {}; (sr ? sr.days : []).forEach((d) => { byDate[d.date] = d; });
    const planLen = Math.max(1, C.plannedLength(cyc));
    const rowsLen = Math.ceil(planLen / 20) * 20;
    const grid = h('div', { class: 'g20wrap', role: 'group', 'aria-label': 'نقشه‌ی دوره' });
    for (let i = 0; i < rowsLen; i += 20) {
      const row = h('div', { class: 'g20' });
      for (let k = i; k < Math.min(i + 20, rowsLen); k++) {
        const date = C.addDays(cyc.startDate, k), d = byDate[date], inPlan = k < planLen;
        const cls = !inPlan ? 'out' : date > today ? 'future' : date === today ? 'today' : d && d.status ? 's-' + d.status : 'none';
        const tapable = inPlan && date <= today;
        const cell = h(tapable ? 'button' : 'span', { class: 'g20c ' + cls + (date === today && d && d.status ? ' s-' + d.status : ''), 'data-date': date, title: C.formatJalali(date) }, h('b', {}, inPlan ? fa(k + 1) : ''));
        if (tapable) { cell.type = 'button'; cell.setAttribute('aria-label', 'روز ' + fa(k + 1) + (sr ? ' ' + sr.name : '')); cell.onclick = () => { ui.date = date; goTab('today'); }; }
        row.append(cell);
      }
      grid.append(row);
    }
    return grid;
  }
  function openTextSheet(title) {
    const text = appBackupText();
    openSheet(title, () => {
      const ta = h('textarea', { class: 'input mono', readOnly: true, 'aria-label': 'متن پشتیبان', value: text });
      const msg = h('p', { class: 'small muted', 'aria-live': 'polite' }, 'این متن را کپی کن و جایی امن (مثلاً پیام‌های ذخیره‌شده) نگه دار.');
      return h('div', { class: 'stack' }, ta, msg,
        h('button', {
          class: 'btn primary', type: 'button',
          onclick: async () => {
            if (await copyText(text, ta)) { markBackup(); msg.textContent = 'کپی شد.'; }
            else msg.textContent = 'متن انتخاب شد؛ با نگه داشتن انگشت روی آن، «کپی» را بزن.';
          },
        }, 'کپی متن'));
    });
  }
  function openImportSheet() {
    openSheet('بازیابی از پشتیبان', (api) => {
      const ta = h('textarea', { class: 'input mono', id: 'im-text', placeholder: 'متن پشتیبان را اینجا بچسبان یا فایل را انتخاب کن', 'aria-label': 'متن پشتیبان' });
      const file = h('input', { type: 'file', id: 'im-file', accept: '.json,application/json,text/plain', class: 'input' });
      const err = errBox();
      const box = h('div', { class: 'stack' });
      file.addEventListener('change', () => {
        const f = file.files && file.files[0];
        if (!f) return;
        const r = new FileReader();
        r.onload = () => { ta.value = String(r.result || ''); };
        r.onerror = () => showErr(err, 'خواندن فایل ممکن نشد.');
        r.readAsText(f);
      });
      const check = h('button', {
        class: 'btn primary', type: 'button',
        onclick: () => {
          err.hidden = true; box.replaceChildren();
          try {
            let libOnly = null, rawLib = null, rawGoals = null;
            try { const p0 = JSON.parse(ta.value); if (p0 && (p0.app === 'loqme-library' || p0.app === 'lugh' + 'meh-library')) libOnly = libNorm(p0.library); else if (p0) { rawLib = p0.library || null; rawGoals = isGoals(p0.goals) ? p0.goals : null; } } catch (e) { /* ignore */ }
            if (libOnly) {
              box.append(h('div', { class: 'notice warn' }, 'این فایل فقط جدول الف است (' + fa(libOnly.length) + ' سربرگ و ' + fa(libCount(libOnly)) + ' مورد). «جایگزینی کامل» جدول الف‌ی فعلی را عوض می‌کند؛ «ادغام» مورد‌های تازه را به آن اضافه می‌کند.'),
                h('div', { class: 'actions' },
                  h('button', { class: 'btn danger solid', type: 'button', id: 'lib-im-replace', onclick: safe(() => { libSave(libOnly); api.close(); toast('جدول الف جایگزین شد'); }) }, 'جایگزینی کامل'),
                  h('button', { class: 'btn primary', type: 'button', id: 'lib-im-merge', onclick: safe(() => { libSave(libMerge(lib(), libOnly)); api.close(); toast('جدول الف به‌روز شد'); }) }, 'ادغام')));
              return;
            }
            const parsed = C.importJSON(ta.value);
            const s = C.summarize(parsed);
            box.append(h('div', { class: 'notice warn' }, 'این پشتیبان ' + fa(s.habits) + ' عادت، ' + fa(s.cycles) + ' دوره و ' + fa(s.logs) + ' ثبت دارد. با بازیابی، همه داده‌های فعلی جایگزین می‌شوند.'),
              h('p', { class: 'small', id: 'im-goals' }, rawGoals ? 'اهداف سه‌ماهه هم در این پشتیبان هست و جایگزین اهداف فعلی می‌شود.' : 'این پشتیبان اهداف سه‌ماهه ندارد؛ اهداف فعلی دست‌نخورده می‌مانند.'),
              h('button', { class: 'btn danger solid', type: 'button', onclick: () => { AB.take('before-restore'); if (!goalsRestore(rawGoals)) { showErr(err, 'جا برای ذخیره‌ی اهداف نیست؛ چیزی بازیابی نشد.'); return; } restoreLib(rawLib); S = parsed; ui.date = null; ui.dashCycle = null; commit(); api.close(); toast('بازیابی شد'); } }, 'جایگزین کن'));
          } catch (e) { showErr(err, e.message); }
        },
      }, 'بررسی پشتیبان');
      const merge = h('button', {
        class: 'btn', type: 'button', id: 'im-merge-btn',
        onclick: () => {
          err.hidden = true; box.replaceChildren();
          try {
            const other = C.importForMerge(ta.value);
            const plan = C.mergePlan(S, other);
            const lines = [];
            if (plan.added) lines.push(fa(plan.added) + ' ثبت تازه اضافه می‌شود.');
            if (plan.replaced) lines.push(fa(plan.replaced) + ' ثبت با نسخه‌ی جدیدتر پشتیبان جایگزین می‌شود.');
            if (plan.microDone.length) lines.push(fa(plan.microDone.length) + ' تیک ریزلقمه اضافه می‌شود.');
            if (plan.chainDone.length) lines.push(fa(plan.chainDone.length) + ' تیک زنجیره اضافه می‌شود.');
            const rest = [];
            if (plan.same) rest.push(fa(plan.same) + ' ثبت در هر دو یکی است.');
            if (plan.keptCurrent) rest.push(fa(plan.keptCurrent) + ' ثبت در این گوشی جدیدتر یا هم‌زمان است و می‌ماند.');
            if (plan.skippedHabit) rest.push(fa(plan.skippedHabit) + ' ثبت مربوط به عادت‌هایی است که در این گوشی نیست و ادغام نمی‌شود.');
            box.append(h('div', { class: 'notice ' + (plan.empty ? 'ok' : 'warn'), id: 'merge-summary' },
              h('b', {}, plan.empty ? 'چیزی برای ادغام نیست.' : 'خلاصه‌ی تغییرات پیش از ادغام'),
              lines.concat(rest).map((t) => h('div', { class: 'small' }, t))));
            if (plan.items.length) {
              box.append(h('div', { class: 'stack small', id: 'merge-list', style: 'gap:2px' },
                plan.items.slice(0, 40).map((it) => h('div', {}, C.formatJalali(it.date) + ' · ' + it.name + ': ' + (it.from ? CFG.STATUS[it.from].label + ' ← ' : '') + CFG.STATUS[it.to].label)),
                plan.items.length > 40 ? h('div', { class: 'muted' }, 'و ' + fa(plan.items.length - 40) + ' مورد دیگر…') : null));
            }
            box.append(h('p', { class: 'tiny muted' }, 'عادت‌ها، دوره‌ها و تنظیمات ادغام نمی‌شوند؛ فقط ثبت‌های روزانه. قبل از ادغام، یک نسخه‌ی پشتیبان خودکار گرفته می‌شود.'));
            if (!plan.empty) box.append(h('button', { class: 'btn primary', type: 'button', id: 'merge-go', onclick: () => { AB.take('before-merge'); C.applyMerge(S, plan); commit(); api.close(); toast('ادغام شد'); } }, 'ادغام کن'));
          } catch (e) { showErr(err, e.message); }
        },
      }, 'ادغام با داده‌ی فعلی');
      return h('div', { class: 'stack' }, field('فایل پشتیبان', file), ta, err, h('div', { class: 'row' }, check, merge), box);
    });
  }
  function openResetSheet() {
    const box = goalsGet() ? h('input', { type: 'checkbox', id: 'reset-goals' }) : null;
    openSheet('حذف همه داده‌ها', (api) => h('div', { class: 'stack' },
      h('p', {}, 'همه عادت‌ها، دوره‌ها و ثبت‌ها پاک می‌شوند و قابل برگشت نیستند، مگر پشتیبان داشته باشی.'),
      box ? h('label', { class: 'row', style: 'gap:8px;align-items:center' }, box, h('span', {}, 'اهداف سه‌ماهه هم پاک شود')) : null,
      box ? h('p', { class: 'tiny muted' }, 'اگر تیک نزنی، اهداف سه‌ماهه می‌مانند.') : null,
      h('div', { class: 'actions' },
        h('button', { class: 'btn danger solid', type: 'button', onclick: () => { AB.take('before-delete'); if (box && box.checked) { try { localStorage.removeItem(GOALS_KEY); } catch (e) { /* ignore */ } } S = C.newState(); Store.wipe(); ui.date = null; ui.dashCycle = null; ui.openCycle = null; commit(); api.close(); goTab('today'); toast('همه داده‌ها حذف شد'); } }, 'حذف کن'),
        h('button', { class: 'btn', type: 'button', onclick: api.close }, 'انصراف'))));
  }

  /* ------------------------- Router + render ---------------------- */
  // نشان کوچک «آخرین پشتیبان» پایین صفحه‌ی امروز؛ بعد از ۳۰ روز (یا هیچ‌وقت) رنگ هشدار می‌گیرد
  function withBackupLine(root) {
    if (S.logs.length < 3) return root;
    const d = backupDays();
    const warn = d === null || d >= 30;
    const text = d === null ? 'هنوز پشتیبان بیرونی نگرفته‌ای' : d === 0 ? 'آخرین پشتیبان: امروز' : 'آخرین پشتیبان: ' + fa(d) + ' روز پیش';
    root.append(h('button', { class: 'btn sm ghost backup-line' + (warn ? ' warn' : ''), type: 'button', id: 'backup-line', onclick: openBackupSheet }, (warn ? '⚠ ' : '') + text));
    return root;
  }
  const SCREENS = { today: (t) => withBackupLine(screenToday(t)), dashboard: screenDashboard, habits: screenHabits, cycles: screenCycles, prefs: screenPrefs, analysis: screenAnalysis, chains: screenChains };
  function renderTabs() {
    const nav = $('#tabs .inner');
    if (!nav.children.length) {
      TABS.forEach((t) => nav.append(h('button', { class: 'tab', type: 'button', 'data-tab': t[0], onclick: () => goTab(t[0]) }, icon(t[0]), h('span', {}, t[1]))));
    }
    Array.prototype.forEach.call(nav.children, (b) => {
      if (b.getAttribute('data-tab') === (ui.tab === 'analysis' ? 'dashboard' : ui.tab === 'chains' ? 'habits' : ui.tab)) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current');
    });
  }
  function render() {
    const today = C.todayISO();
    if (today !== ui.today) { ui.today = today; ui.date = null; }
    applyTheme();
    try { document.documentElement.style.zoom = S.settings.fontScale === 1 ? '' : String(S.settings.fontScale); } catch (e) { /* ignore */ }
    const y = window.scrollY;
    $('#topbar h1').textContent = ui.tab === 'analysis' ? 'تحلیل' : ui.tab === 'chains' ? 'زنجیره‌های عادت' : (TABS.find((t) => t[0] === ui.tab) || TABS[0])[1];
    $('#topbar .sub').textContent = C.formatJalali(today, { weekday: true });
    $('#view').replaceChildren(SCREENS[ui.tab](today));
    renderTabs();
    window.scrollTo(0, y);
  }
  function route() {
    const name = (location.hash || '').replace('#', '');
    let next = SCREENS[name] ? name : 'today';
    if (next === 'chains' && !C.chainsUnlocked(S)) next = 'habits';
    if (next !== ui.tab) { ui.tab = next; closeSheet(); window.scrollTo(0, 0); }
    render();
  }

  document.documentElement.lang = 'fa';
  document.documentElement.dir = 'rtl';
  window.addEventListener('hashchange', route);
  document.addEventListener('visibilitychange', () => { if (document.hidden) { AB.take('exit'); DAILY.save(true); } else { render(); DAILY.save(false); if (PERSIST.state !== 'yes') PERSIST.check(true).then(softRefreshPrefs); } });
  window.addEventListener('pagehide', () => { AB.take('exit'); DAILY.save(true); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && ui.sheet) closeSheet(); });
  applyTheme();
  lockInit();
  route();
  await FOLDER.load();
  await PRE.load();
  await PRE.maybeTake(STARTUP_RAW);
  await PRE.tick();
  if (Store.needsSlim) AB.compact();
  if (Store.needsSlim || microFixed) { Store.save(S); Store.needsSlim = null; }
  Store.dropPre();
  softRefresh();
  if (PRE.deletedNote) toast('نسخه‌ی ایمنی قدیمی پاک شد');
  autoFolderBackup();
  document.addEventListener('visibilitychange', () => { if (!document.hidden) autoFolderBackup(); });
  DAILY.save(false);
  PERSIST.check(true).then(softRefreshPrefs);
  maybeOnboard();
  maybeWhatsNew();
  window.__loqme = { get state() { return S; }, Core: C }; // debug handle for tests
})();

