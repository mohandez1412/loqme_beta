/**
 * ------------------------------------------------------------
 * Loqme (Habit Tracker) - core.js
 * Version: 0.1.0
 * Created: 2026-11-27
 * ------------------------------------------------------------
 * مسئولیت:
 * منطق کسب‌وکار بدون وابستگی به DOM یا مرورگر. این فایل بعداً
 * مستقیم به Dart (Flutter) منتقل می‌شود.
 * بخش‌ها: Config, Dates, Jalali, Schema, Habits, Cycles, Logs,
 *         Stats, Backup
 * ------------------------------------------------------------
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.Core = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  /* ========================= Config ========================= */
  const CONFIG = {
    APP_VERSION: (typeof LOQME_VERSION === 'string' ? LOQME_VERSION : '0.0.0'),
    APP_NAME: 'لقمه | loqme',
    FILE_NAME: 'loqme',
    STORAGE_KEY: 'loqme:v1',
    SCHEMA_VERSION: 2,
    DEFAULTS: { baseDays: 40, semiFromCycle: 5, proHabitCount: 6 },
    SAME_DAY_GRACE_HOURS: 3,
    ANALYSIS_EVERY: 10, ANALYSIS_SECONDS: 15, ANALYSIS_EXTRA_SECONDS: 15,
    // امتیاز ۱۰۰تایی هر عادت در هر دوره (مجموع هر سطح ۱۰۰)
    SCORE3: {
      BEGINNER: { defined: { small: 20, special: 5, emergency: 10 }, noFail: 20, noExcessSpecial: 5, noExcessEmergency: 10, analysis: 5, logging: 5, regular: 20 },
      SEMI: { noFail: 40, noExcessSpecial: 5, noExcessEmergency: 10, analysis: 20, regular: 25 },
    },
    REASON_STATUSES: ['SPECIAL', 'EMERGENCY', 'FAILED'],
    DEFAULT_REASONS: ['خستگی', 'بی‌حوصلگی', 'کمبود وقت', 'مسافرت یا مهمانی', 'بیماری', 'فراموشی', 'برنامه ناگهانی'],
    OTHER_REASON: 'سایر',
    STATUS_ORDER: ['SMALL', 'SPECIAL', 'EMERGENCY', 'FAILED'],
    DONE_STATUSES: ['SMALL', 'SPECIAL', 'EMERGENCY'],
    STATUS: {
      SMALL: { emoji: '🟢', label: 'لقمه کوچک', short: 'کوچک', goalField: 'small' },
      SPECIAL: { emoji: '🟡', label: 'لقمه ویژه', short: 'ویژه', goalField: 'special' },
      EMERGENCY: { emoji: '🟠', label: 'اضطراری', short: 'اضطراری', goalField: 'emergency' },
      FAILED: { emoji: '🔴', label: 'شکست', short: 'شکست', goalField: null },
      RECOVERING: { emoji: '🔵', label: 'در حال بازیابی', short: 'در حال بازیابی', goalField: null },
      RECOVERED: { emoji: '🔵', label: 'پایان بازیابی', short: 'پایان بازیابی', goalField: null },
    },
    RECOVERY_ORDER: ['RECOVERING', 'RECOVERED'],
    GOAL_LABELS: { small: 'لقمه کوچک', special: 'لقمه ویژه', emergency: 'لقمه اضطراری' },
    LEVEL: { BEGINNER: 'تازه‌کار', SEMI: 'کاربلد' },
    // آستانه‌های هشدار (به‌ازای هر عادت در هر دوره)
    WARN: { earlyDays: 10, earlySpecial: 3, earlyEmergency: 1, excessSpecial: 7, excessEmergency: 1 },
    WARN_TITLE: {
      SPECIAL_EARLY: 'لقمه ویژه زودهنگام', EMERGENCY_EARLY: 'لقمه اضطراری زودهنگام',
      SPECIAL_EXCESS: 'لقمه ویژه‌ی بیش از حد', EMERGENCY_EXCESS: 'لقمه اضطراری بیش از حد',
    },
    // امتیازدهی: فقط ثبتِ هم‌روز (روزی که ثبت شده همان روزِ خودش است) امتیاز مثبت و پاداش ثبت می‌گیرد
    SCORE: {
      STATUS: { SMALL: 100, SPECIAL: 80, EMERGENCY: 60 },
      FAIL: { BEGINNER: -1000, SEMI: -2000 },
      REG_BONUS: 25,
      WARN: { SPECIAL_EARLY: 0, EMERGENCY_EARLY: 0, SPECIAL_EXCESS: 0, EMERGENCY_EXCESS: 0 },
    },
    CYCLE_STATUS: { ACTIVE: 'فعال', DONE: 'تمام‌شده', CANCELED: 'لغوشده' },
  };

  /* ========================= Dates ========================== */
  const MS_DAY = 86400000;
  const pad = (n) => (n < 10 ? '0' + n : '' + n);

  function isISO(s) {
    if (typeof s !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(s)) return false;
    const d = new Date(s + 'T00:00:00Z');
    return !isNaN(d.getTime()) && d.toISOString().slice(0, 10) === s;
  }
  function toDayNum(iso) {
    const p = iso.split('-').map(Number);
    return Math.round(Date.UTC(p[0], p[1] - 1, p[2]) / MS_DAY);
  }
  function fromDayNum(n) { return new Date(n * MS_DAY).toISOString().slice(0, 10); }
  function addDays(iso, n) { return fromDayNum(toDayNum(iso) + n); }
  function diffDays(a, b) { return toDayNum(a) - toDayNum(b); }
  function todayISO(d) {
    d = d || new Date();
    return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  }
  function weekdayIndex(iso) { return (new Date(toDayNum(iso) * MS_DAY).getUTCDay() + 1) % 7; } // 0 = شنبه

  /* ========================= Jalali ========================= */
  const JALALI_MONTHS = ['فروردین', 'اردیبهشت', 'خرداد', 'تیر', 'مرداد', 'شهریور', 'مهر', 'آبان', 'آذر', 'دی', 'بهمن', 'اسفند'];
  const WEEKDAYS = ['شنبه', 'یکشنبه', 'دوشنبه', 'سه‌شنبه', 'چهارشنبه', 'پنجشنبه', 'جمعه'];
  const FA_DIGITS = '۰۱۲۳۴۵۶۷۸۹';
  const BREAKS = [-61, 9, 38, 199, 426, 686, 756, 818, 1111, 1181, 1210, 1635, 2060, 2097, 2192, 2262, 2324, 2394, 2456, 3178];
  const div = (a, b) => ~~(a / b);
  const mod = (a, b) => a - ~~(a / b) * b;

  function jalCal(jy, withoutLeap) {
    const bl = BREAKS.length;
    const gy = jy + 621;
    let leapJ = -14, jp = BREAKS[0], jm, jump = 0, leap, n, i;
    if (jy < jp || jy >= BREAKS[bl - 1]) throw new Error('سال شمسی نامعتبر');
    for (i = 1; i < bl; i += 1) {
      jm = BREAKS[i];
      jump = jm - jp;
      if (jy < jm) break;
      leapJ = leapJ + div(jump, 33) * 8 + div(mod(jump, 33), 4);
      jp = jm;
    }
    n = jy - jp;
    leapJ = leapJ + div(n, 33) * 8 + div(mod(n, 33) + 3, 4);
    if (mod(jump, 33) === 4 && jump - n === 4) leapJ += 1;
    const leapG = div(gy, 4) - div((div(gy, 100) + 1) * 3, 4) - 150;
    const march = 20 + leapJ - leapG;
    if (withoutLeap) return { gy: gy, march: march };
    if (jump - n < 6) n = n - jump + div(jump + 4, 33) * 33;
    leap = mod(mod(n + 1, 33) - 1, 4);
    if (leap === -1) leap = 4;
    return { leap: leap, gy: gy, march: march };
  }
  function g2d(gy, gm, gd) {
    let d = div((gy + div(gm - 8, 6) + 100100) * 1461, 4) + div(153 * mod(gm + 9, 12) + 2, 5) + gd - 34840408;
    d = d - div(div(gy + 100100 + div(gm - 8, 6), 100) * 3, 4) + 752;
    return d;
  }
  function d2g(jdn) {
    let j = 4 * jdn + 139361631;
    j = j + div(div(4 * jdn + 183187720, 146097) * 3, 4) * 4 - 3908;
    const i = div(mod(j, 1461), 4) * 5 + 308;
    const gd = div(mod(i, 153), 5) + 1;
    const gm = mod(div(i, 153), 12) + 1;
    const gy = div(j, 1461) - 100100 + div(8 - gm, 6);
    return { gy: gy, gm: gm, gd: gd };
  }
  function j2d(jy, jm, jd) {
    const r = jalCal(jy, true);
    return g2d(r.gy, 3, r.march) + (jm - 1) * 31 - div(jm, 7) * (jm - 7) + jd - 1;
  }
  function d2j(jdn) {
    let gy = d2g(jdn).gy, jy = gy - 621;
    const r = jalCal(jy, false);
    const jdn1f = g2d(gy, 3, r.march);
    let k = jdn - jdn1f, jm, jd;
    if (k >= 0) {
      if (k <= 185) {
        jm = 1 + div(k, 31); jd = mod(k, 31) + 1;
        return { jy: jy, jm: jm, jd: jd };
      }
      k -= 186;
    } else {
      jy -= 1; k += 179;
      if (r.leap === 1) k += 1;
    }
    jm = 7 + div(k, 30); jd = mod(k, 30) + 1;
    return { jy: jy, jm: jm, jd: jd };
  }
  function toJalali(iso) {
    const p = iso.split('-').map(Number);
    return d2j(g2d(p[0], p[1], p[2]));
  }
  function fromJalali(jy, jm, jd) {
    const g = d2g(j2d(jy, jm, jd));
    return g.gy + '-' + pad(g.gm) + '-' + pad(g.gd);
  }
  function isJalaliLeap(jy) { return jalCal(jy, false).leap === 0; }
  function jalaliMonthLength(jy, jm) {
    if (jm <= 6) return 31;
    if (jm <= 11) return 30;
    return isJalaliLeap(jy) ? 30 : 29;
  }
  function fa(x) { return String(x).replace(/\d/g, (d) => FA_DIGITS[d]); }
  function formatJalali(iso, opts) {
    opts = opts || {};
    const j = toJalali(iso);
    let s = fa(j.jd) + ' ' + JALALI_MONTHS[j.jm - 1];
    if (opts.year !== false) s += ' ' + fa(j.jy);
    if (opts.weekday) s = WEEKDAYS[weekdayIndex(iso)] + ' ' + s;
    return s;
  }

  /* ========================= Schema ========================= */
  function uuid() {
    if (typeof crypto !== 'undefined' && crypto.randomUUID) return crypto.randomUUID();
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
      const r = (Math.random() * 16) | 0;
      return (c === 'x' ? r : (r & 3) | 8).toString(16);
    });
  }
  function nowISO() { return new Date().toISOString(); }
  function newState() {
    return {
      version: CONFIG.SCHEMA_VERSION,
      settings: { baseDays: CONFIG.DEFAULTS.baseDays, semiFromCycle: CONFIG.DEFAULTS.semiFromCycle, proHabitCount: CONFIG.DEFAULTS.proHabitCount, chainSort: 'manual', migrationDone: false, scoreV3: true, reasons: CONFIG.DEFAULT_REASONS.slice() },
      habits: [], cycles: [], logs: [], chains: [], chainDone: [], microDone: [],
      meta: { createdAt: nowISO(), lastBackupAt: null, sync: { deviceId: uuid(), changeSeq: 0, changes: [], tombstones: [], lastSyncAt: null } },
    };
  }
  function normDigits(s) {
    return String(s)
      .replace(/[۰-۹]/g, (d) => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d))
      .replace(/[٠-٩]/g, (d) => '٠١٢٣٤٥٦٧٨٩'.indexOf(d))
      .replace(/٬/g, '')
      .replace(/[٫,،]/g, '.');
  }
  function parseNum(v) {
    if (v === null || v === undefined) return null;
    const s = normDigits(v).trim();
    if (s === '') return null;
    const n = Number(s);
    return Number.isFinite(n) ? n : null;
  }
  function needInt(v, min, max, msg) {
    const n = parseNum(v);
    if (n === null || !Number.isInteger(n) || n < min || n > max) throw new Error(msg);
    return n;
  }
  function amount(v, label) {
    if (v === null || v === undefined || String(v).trim() === '') return null;
    const n = parseNum(v);
    if (n === null || n < 0 || n > 1000000) throw new Error(label + ' باید عدد معتبر باشد.');
    return n;
  }
  function fmtNum(n) { return fa(Math.round(n * 100) / 100); }
  function textAmount(v, label) {
    if (v === null || v === undefined) return null;
    const t = String(v).trim();
    if (t === '') return null;
    if (t.length > 300) throw new Error(label + ' حداکثر ۳۰۰ نویسه می‌تواند باشد.');
    return t;
  }
  function goalAmount(hasUnit, v, label) { return hasUnit ? amount(v, label) : textAmount(v, label); }
  function looseAmount(v) {
    if (typeof v === 'number' && Number.isFinite(v)) return v;
    if (typeof v === 'string' && v.trim() !== '') return v.trim().slice(0, 300);
    return null;
  }

  function cleanAnalyses(a) {
    const out = {};
    if (!a || typeof a !== 'object') return out;
    Object.keys(a).forEach((b) => {
      if (!/^\d+$/.test(b) || !a[b] || typeof a[b] !== 'object') return;
      Object.keys(a[b]).forEach((hid) => { const r = a[b][hid]; if (r && isISO(r.date)) { out[b] = out[b] || {}; out[b][hid] = { date: r.date, at: typeof r.at === 'string' ? r.at : null }; } });
    });
    return out;
  }
  function cleanSyncStamp(v) {
    if (!v || typeof v !== 'object') return undefined; // رکوردِ بدون برچسب، برچسب خالی نمی‌گیرد
    return {
      createdAt: typeof v.createdAt === 'string' ? v.createdAt : null,
      updatedAt: typeof v.updatedAt === 'string' ? v.updatedAt : null,
      revision: Number.isInteger(v.revision) && v.revision > 0 ? v.revision : 1,
      deviceId: typeof v.deviceId === 'string' ? v.deviceId : null,
      deletedAt: typeof v.deletedAt === 'string' ? v.deletedAt : null,
    };
  }
  function normalizeState(raw) {
    if (!raw || typeof raw !== 'object') throw new Error('داده نامعتبر است.');
    if (Number.isInteger(raw.version) && raw.version > CONFIG.SCHEMA_VERSION) throw new Error('این پشتیبان با نسخه‌ی جدیدتری از برنامه ساخته شده؛ برنامه را به‌روز کن و دوباره امتحان کن.');
    if (!Number.isInteger(raw.version) || raw.version < 1) throw new Error('نسخه این پشتیبان پشتیبانی نمی‌شود.');
    ['habits', 'cycles', 'logs'].forEach((k) => {
      if (!Array.isArray(raw[k])) throw new Error('ساختار پشتیبان نامعتبر است.');
    });
    const st = raw.settings || {};
    const s = newState();
    s.settings.baseDays = Number.isInteger(st.baseDays) && st.baseDays > 0 ? st.baseDays : CONFIG.DEFAULTS.baseDays;
    const semi = st.semiFromCycle !== undefined ? st.semiFromCycle : st.proFromCycle; // proFromCycle: نام قدیمی
    s.settings.semiFromCycle = Number.isInteger(semi) && semi > 0 ? semi : CONFIG.DEFAULTS.semiFromCycle;
    if (st.scoreV3 !== true && s.settings.semiFromCycle === 6) s.settings.semiFromCycle = CONFIG.DEFAULTS.semiFromCycle; // مهاجرت به امتیازدهی ۱۰۰تایی
    s.settings.proHabitCount = Number.isInteger(st.proHabitCount) && st.proHabitCount > 0 ? st.proHabitCount : CONFIG.DEFAULTS.proHabitCount;
    s.settings.backupEvery = [0, 1, 3, 7, 14, 30].indexOf(st.backupEvery) >= 0 ? st.backupEvery : 7; // یادآور پشتیبان (روز؛ ۰ = خاموش)
    s.settings.chainSort = ['manual', 'time', 'alpha', 'created'].indexOf(st.chainSort) >= 0 ? st.chainSort : 'manual';
    s.settings.fontScale = [1, 1.15, 1.3].indexOf(st.fontScale) >= 0 ? st.fontScale : 1;
    // تم = پالت رنگی (blue/green/amber/violet)، حالت = روز/شب/خودکار؛ مقدارهای قدیمی نسخه‌ی ۲٫۱۰ به این دو تبدیل می‌شوند
    const legacyTheme = { auto: ['blue', 'auto'], light: ['blue', 'light'], dark: ['blue', 'dark'], nightgreen: ['green', 'dark'] };
    const palettes = ['blue', 'green', 'amber', 'violet'], modes = ['auto', 'light', 'dark'];
    if (legacyTheme[st.theme]) { s.settings.theme = legacyTheme[st.theme][0]; s.settings.themeMode = legacyTheme[st.theme][1]; }
    else { s.settings.theme = palettes.indexOf(st.theme) >= 0 ? st.theme : 'blue'; s.settings.themeMode = modes.indexOf(st.themeMode) >= 0 ? st.themeMode : (st.theme && st.theme !== 'blue' && legacyTheme[st.theme] === undefined && palettes.indexOf(st.theme) >= 0 && !st.themeMode ? 'light' : 'auto'); }
    s.settings.mapStyle = st.mapStyle === 'bar' ? 'bar' : 'grid';
    s.settings.todayTab = st.todayTab === 'habits' ? 'habits' : 'chains'; // تب پیش‌فرض صفحه‌ی امروز
    s.settings.chainsOff = st.chainsOff === true; // غیرفعال‌سازی دستی زنجیره عادت‌ها (داده‌ی زنجیره‌ها نگه داشته می‌شود)
    const rs = Array.isArray(st.reasons) ? st.reasons.map((x) => String(x || '').trim().slice(0, 30)).filter((x, i, a) => x && a.indexOf(x) === i && x !== CONFIG.OTHER_REASON).slice(0, 12) : [];
    s.settings.reasons = rs.length ? rs : CONFIG.DEFAULT_REASONS.slice();
    // حالت انتقال از دفتر کاغذی: برای داده‌های قدیمی که دوره دارند، پایان‌یافته فرض می‌شود
    s.settings.migrationDone = st.migrationDone === true || (st.migrationDone === undefined && raw.cycles.length > 0);
    s.meta.createdAt = (raw.meta && raw.meta.createdAt) || s.meta.createdAt;
    s.meta.lastBackupAt = (raw.meta && raw.meta.lastBackupAt) || null;
    s.meta.rev = raw.meta && Number.isInteger(raw.meta.rev) && raw.meta.rev > 0 ? raw.meta.rev : 0;
    // Sync-ready metadata: local-only for now; no account, network call, or server dependency.
    const oldSync = raw.meta && raw.meta.sync && typeof raw.meta.sync === 'object' ? raw.meta.sync : {};
    s.meta.sync = {
      deviceId: typeof oldSync.deviceId === 'string' && oldSync.deviceId ? oldSync.deviceId : uuid(),
      changeSeq: Number.isInteger(oldSync.changeSeq) && oldSync.changeSeq >= 0 ? oldSync.changeSeq : 0,
      changes: [], // صف تغییرات دیگر انباشته نمی‌شود (هنوز همگام‌سازی‌ای نیست)
      tombstones: Array.isArray(oldSync.tombstones) ? oldSync.tombstones.filter((x) => x && typeof x.id === 'string' && typeof x.entity === 'string').slice(-500) : [],
      lastSyncAt: typeof oldSync.lastSyncAt === 'string' ? oldSync.lastSyncAt : null,
      bootstrapDone: oldSync.bootstrapDone === true,
      stamps: {},
      ackSeq: Number.isInteger(oldSync.ackSeq) && oldSync.ackSeq >= 0 ? oldSync.ackSeq : 0,
    };
    const ids = new Set();
    raw.habits.forEach((h) => {
      if (!h || typeof h.id !== 'string' || typeof h.name !== 'string' || !h.name.trim()) throw new Error('یکی از عادت‌ها نامعتبر است.');
      if (ids.has(h.id)) throw new Error('شناسه عادت تکراری است.');
      ids.add(h.id);
      s.habits.push({
        id: h.id, _sync: cleanSyncStamp(h._sync), name: h.name.trim(), unit: typeof h.unit === 'string' ? h.unit : '',
        malake: stageOfRaw(h) !== 'BUILDING', stage: stageOfRaw(h), stageCycles: Number.isInteger(h.stageCycles) && h.stageCycles >= 0 ? h.stageCycles : 0, stageFree: h.stageFree === true || (h.stage === undefined && h.malake === true),
        lastChoice: ['STABLE', 'UP', 'DOWN', 'ENTER', 'MADE'].indexOf(h.lastChoice) >= 0 ? h.lastChoice : null,
        negative: h.negative === true, hasUnit: h.hasUnit !== false, active: h.active !== false,
        createdAt: isISO(h.createdAt) ? h.createdAt : null,
        deactivatedAt: isISO(h.deactivatedAt) ? h.deactivatedAt : null,
        cycleCount: Number.isInteger(h.cycleCount) && h.cycleCount >= 0 ? h.cycleCount : 0, micros: cleanMicros(h.micros),
        small: looseAmount(h.small), special: looseAmount(h.special), emergency: h.noEmergency === true ? null : looseAmount(h.emergency), noEmergency: h.noEmergency === true,
      });
    });
    // زنجیره‌های عادت (v1.5.0)
    const chainIds = new Set(); const stepIds = new Set();
    (Array.isArray(raw.chains) ? raw.chains : []).forEach((c) => {
      if (!c || typeof c.id !== 'string' || chainIds.has(c.id) || typeof c.name !== 'string' || !c.name.trim()) return;
      chainIds.add(c.id);
      const steps = [];
      (Array.isArray(c.steps) ? c.steps : []).forEach((t) => {
        if (!t || typeof t.id !== 'string' || stepIds.has(t.id) || !ids.has(t.habitId) || (t.microId && !s.habits.find((x) => x.id === t.habitId).micros.some((m) => m.id === t.microId))) return;
        stepIds.add(t.id); steps.push({ id: t.id, habitId: t.habitId, microId: t.microId ? String(t.microId) : '', label: String(t.label || '').trim().slice(0, 120), amount: typeof t.amount === 'number' && Number.isFinite(t.amount) && t.amount > 0 ? t.amount : null });
      });
      s.chains.push({ id: c.id, _sync: cleanSyncStamp(c._sync), name: c.name.trim().slice(0, 60), active: c.active !== false, time: isTime(c.time) ? c.time : '', createdAt: typeof c.createdAt === 'string' ? c.createdAt : '', steps: steps });
    });
    (Array.isArray(raw.chainDone) ? raw.chainDone : []).forEach((d) => {
      if (d && isISO(d.date) && stepIds.has(d.stepId) && !s.chainDone.some((x) => x.date === d.date && x.stepId === d.stepId)) s.chainDone.push({ date: d.date, stepId: d.stepId });
    });
    const mset = new Set(); s.habits.forEach((x) => x.micros.forEach((m) => mset.add(m.id)));
    (Array.isArray(raw.cycles) ? raw.cycles : []).forEach((c) => (c && Array.isArray(c.goals) ? c.goals : []).forEach((g) => (g && Array.isArray(g.micros) ? g.micros : []).forEach((m) => { if (m && typeof m.id === 'string') mset.add(m.id); })));
    (Array.isArray(raw.microDone) ? raw.microDone : []).forEach((d) => { if (d && isISO(d.date) && mset.has(d.microId) && !s.microDone.some((x) => x.date === d.date && x.microId === d.microId)) s.microDone.push({ date: d.date, microId: d.microId }); });
    let actives = 0;
    raw.cycles.forEach((c) => {
      if (!c || typeof c.id !== 'string' || !isISO(c.startDate) || !Number.isInteger(c.number) || !Number.isInteger(c.baseDays) || c.baseDays < 1) throw new Error('یکی از دوره‌ها نامعتبر است.');
      if (!CONFIG.CYCLE_STATUS[c.status]) throw new Error('وضعیت یکی از دوره‌ها نامعتبر است.');
      if (c.status === 'ACTIVE') actives += 1;
      let exFlag = c.analysisExempt === undefined ? true : c.analysisExempt === true;
      let exUntil = Number.isInteger(c.analysisExemptUntil) && c.analysisExemptUntil >= 0 ? c.analysisExemptUntil : null;
      if (exFlag && exUntil === null && c.status === 'ACTIVE' && isISO(c.startDate)) { exUntil = Math.max(0, diffDays(todayISO(), c.startDate)); exFlag = false; }
      if (exUntil === null) exUntil = 0;
      s.cycles.push({
        id: c.id, _sync: cleanSyncStamp(c._sync), number: c.number, startDate: c.startDate, baseDays: c.baseDays,
        extensionDays: Number.isInteger(c.extensionDays) && c.extensionDays >= 0 ? c.extensionDays : 0,
        status: c.status, closedAt: isISO(c.closedAt) ? c.closedAt : null,
        paper: c.paper && isISO(c.paper.until) ? { until: c.paper.until } : null,
        analysisExempt: exFlag, analysisExemptUntil: exUntil,
        choices: (Array.isArray(c.choices) ? c.choices : []).filter((x) => x && typeof x.habitId === 'string' && ['STABLE', 'UP', 'DOWN', 'ENTER', 'MADE'].indexOf(x.choice) >= 0).map((x) => ({ habitId: x.habitId, name: String(x.name || '').slice(0, 80), choice: x.choice, stageFrom: STAGES.indexOf(x.stageFrom) >= 0 ? x.stageFrom : 'BUILDING', stageTo: STAGES.indexOf(x.stageTo) >= 0 ? x.stageTo : 'BUILDING', smallFrom: x.smallFrom === undefined ? null : x.smallFrom, smallTo: x.smallTo === undefined ? null : x.smallTo, unit: String(x.unit || '') })),
        analyses: cleanAnalyses(c.analyses),
        goals: (Array.isArray(c.goals) ? c.goals : []).filter((g) => g && typeof g.habitId === 'string').map((g) => ({
          habitId: g.habitId, name: String(g.name || ''),
          small: looseAmount(g.small), special: looseAmount(g.special), emergency: g.noEmergency === true ? null : looseAmount(g.emergency),
          hasUnit: g.hasUnit !== false, noEmergency: g.noEmergency === true, micros: cleanMicros(g.micros),
          level: g.level === 'PROFESSIONAL' || g.level === 'SEMI' ? 'SEMI' : 'BEGINNER',
        })),
      });
    });
    if (actives > 1) throw new Error('بیش از یک دوره فعال در پشتیبان هست.');
    raw.logs.forEach((l) => {
      if (!l || !isISO(l.date) || typeof l.habitId !== 'string' || !CONFIG.STATUS[l.status]) throw new Error('یکی از ثبت‌ها نامعتبر است.');
      s.logs.push({
        id: typeof l.id === 'string' ? l.id : uuid(), _sync: cleanSyncStamp(l._sync), date: l.date, habitId: l.habitId, status: l.status,
        note: typeof l.note === 'string' ? l.note : '', createdAt: l.createdAt || nowISO(), updatedAt: typeof l.updatedAt === 'string' ? l.updatedAt : '',
        recovery: l.recovery === true, reason: typeof l.reason === 'string' ? l.reason.slice(0, 40) : '', reasonPending: l.reasonPending === true, viaChain: l.viaChain === true,
        prevCycleCount: Number.isInteger(l.prevCycleCount) && l.prevCycleCount >= 0 ? l.prevCycleCount : null,
      });
    });
    return s;
  }

  /* ========================= Habits ========================= */
  function habitById(state, id) { return state.habits.find((h) => h.id === id) || null; }
  function activeHabits(state) { return state.habits.filter((h) => h.active); }
  /* ====================== وضعیت عادت (v2.4.0) ===================== */
  const STAGES = ['BUILDING', 'MAKING', 'DONE'];
  function stageOfRaw(h) { return STAGES.indexOf(h.stage) >= 0 ? h.stage : (h.malake === true ? 'MAKING' : 'BUILDING'); }
  function setStage(h, stage) {
    if (STAGES.indexOf(stage) < 0) throw new Error('وضعیت عادت نامعتبر است.');
    if (h.stage !== stage) { h.stage = stage; h.stageCycles = 0; h.stageFree = false; }
    h.malake = stage !== 'BUILDING';
  }
  function bumpHabitCycle(h) { h.cycleCount += 1; h.stageCycles = (h.stageCycles || 0) + 1; }
  function habitLevel(state, habit) {
    return habit.malake || habit.cycleCount >= state.settings.semiFromCycle ? 'SEMI' : 'BEGINNER';
  }
  // سطح «حرفه‌ای» برنامه: وقتی تعداد عادت‌های واردشده به حد تنظیم‌شده برسد باز می‌شود
  function proUnlocked(state) { return activeHabits(state).length >= state.settings.proHabitCount; }
  function makeGoal(state, h, over) {
    over = over || {};
    const pick = (k) => (over[k] !== undefined ? over[k] : h[k]);
    return { habitId: h.id, name: h.name, hasUnit: h.hasUnit !== false, small: pick('small'), special: pick('special'), emergency: h.noEmergency ? null : pick('emergency'), noEmergency: h.noEmergency === true, level: habitLevel(state, h), micros: (h.micros || []).map((m) => ({ id: m.id, name: m.name, amount: m.amount })) };
  }
  function habitFields(data) {
    const name = String(data.name || '').trim();
    if (!name) throw new Error('نام عادت را وارد کن.');
    if (name.length > 60) throw new Error('نام عادت خیلی بلند است.');
    const hasUnit = data.hasUnit !== false;
    const unit = hasUnit ? String(data.unit || '').trim().slice(0, 20) : '';
    if (hasUnit && !unit) throw new Error('واحد عادت را وارد کن. اگر واحد ندارد، تیک «نوع عادت با واحد مشخص» را بردار.');
    return {
      name: name, stage: STAGES.indexOf(data.stage) >= 0 ? data.stage : (data.malake === true ? 'MAKING' : 'BUILDING'), negative: data.negative === true, hasUnit: hasUnit, unit: unit,
      small: goalAmount(hasUnit, data.small, 'مقدار لقمه کوچک'),
      special: goalAmount(hasUnit, data.special, 'مقدار لقمه ویژه'),
      emergency: data.noEmergency === true ? null : goalAmount(hasUnit, data.emergency, 'مقدار لقمه اضطراری'),
      noEmergency: data.noEmergency === true,
    };
  }
  function addHabit(state, data, today) {
    const f = habitFields(data);
    if (state.habits.some((h) => h.name.toLowerCase() === f.name.toLowerCase())) throw new Error('عادتی با این نام وجود دارد.');
    const cyc = activeCycle(state);
    const cc = data.cycleCount === undefined || String(data.cycleCount).trim() === ''
      ? (cyc ? 1 : 0)
      : needInt(data.cycleCount, 0, 500, 'شماره دوره باید عدد صحیح باشد.');
    const h = Object.assign({ id: uuid(), active: true, createdAt: today, deactivatedAt: null, cycleCount: cc, stageCycles: cyc ? 1 : 0, stageFree: false, lastChoice: null, micros: [] }, f);
    h.malake = h.stage !== 'BUILDING';
    applyMicros(state, h, data.micros); if (h.micros.length) h.small = microSummary(h); state.habits.push(h);
    if (cyc) cyc.goals.push(makeGoal(state, h));
    return h;
  }
  function updateHabit(state, id, data, applyToActive) {
    const h = habitById(state, id);
    if (!h) throw new Error('عادت پیدا نشد.');
    const f = habitFields(data);
    if (state.habits.some((x) => x.id !== id && x.name.toLowerCase() === f.name.toLowerCase())) throw new Error('عادتی با این نام وجود دارد.');
    if (data.cycleCount !== undefined && String(data.cycleCount).trim() !== '') {
      h.cycleCount = needInt(data.cycleCount, 0, 500, 'شماره دوره باید عدد صحیح باشد.');
    }
    applyMicros(state, h, data.micros); const newStage = f.stage; delete f.stage;
    Object.assign(h, f); if (h.micros && h.micros.length) h.small = microSummary(h);
    if (h.stage === undefined) h.stage = stageOfRaw(h);
    if (h.stage !== newStage) { setStage(h, newStage); h.lastChoice = null; } else h.malake = h.stage !== 'BUILDING';
    const cyc = activeCycle(state);
    if (cyc) {
      const g = cyc.goals.find((x) => x.habitId === id);
      if (g) {
        g.level = habitLevel(state, h); g.micros = (h.micros || []).map((m) => ({ id: m.id, name: m.name, amount: m.amount })); if (h.micros && h.micros.length) g.small = h.small;
        g.noEmergency = h.noEmergency === true;
        if (h.noEmergency) g.emergency = null;
        if (applyToActive) { g.name = h.name; g.hasUnit = h.hasUnit; g.small = h.small; g.special = h.special; g.emergency = h.emergency; }
      }
    }
    return h;
  }
  function setHabitActive(state, id, active, today) {
    const h = habitById(state, id);
    if (!h) throw new Error('عادت پیدا نشد.');
    if (h.active === active) return h;
    h.active = active;
    h.deactivatedAt = active ? null : today;
    const cyc = activeCycle(state);
    if (active && cyc && !cyc.goals.some((g) => g.habitId === id)) {
      bumpHabitCycle(h);
      cyc.goals.push(makeGoal(state, h));
    }
    return h;
  }

  /* ========================= Cycles ========================== */
  function activeCycle(state) { return state.cycles.find((c) => c.status === 'ACTIVE') || null; }
  function latestCycle(state) {
    return state.cycles.slice().sort((a, b) => b.number - a.number)[0] || null;
  }
  function plannedLength(c) { return c.baseDays + c.extensionDays; }
  function plannedEnd(c) { return addDays(c.startDate, plannedLength(c) - 1); }
  function effectiveEnd(c) {
    const p = plannedEnd(c);
    if (c.closedAt && c.closedAt < p) return c.closedAt < c.startDate ? addDays(c.startDate, -1) : c.closedAt;
    return p;
  }
  function nextCycleNumber(state) { return state.cycles.reduce((m, c) => Math.max(m, c.number), 0) + 1; }
  function firstFreeDate(state) {
    let free = null;
    state.cycles.forEach((c) => {
      if (c.status === 'CANCELED') return;
      const e = addDays(effectiveEnd(c), 1);
      if (!free || e > free) free = e;
    });
    return free;
  }

  /* ================== سؤال شروع دوره: وضعیت هر عادت ================== */
  // دوره‌ی قبلی (آخرین دوره‌ی غیرلغوشده‌ی غیرفعال)
  function previousCycle(state) {
    return state.cycles.filter((c) => c.status !== 'CANCELED' && c.status !== 'ACTIVE').sort((a, b) => (a.startDate < b.startDate ? 1 : -1))[0] || null;
  }
  // دلیل‌هایی که افزایش لقمه و ورود به وضعیت بعدی را می‌بندند: شکست، ویژه/اضطراری بیش‌ازحد در دوره‌ی قبل
  function blockReasons(state, habitId) {
    const prev = previousCycle(state);
    if (!prev || !prev.goals.some((g) => g.habitId === habitId)) return [];
    const out = [];
    const end = effectiveEnd(prev);
    if (state.logs.some((l) => l.habitId === habitId && l.status === 'FAILED' && l.date >= prev.startDate && l.date <= end)) out.push('در دوره‌ی قبل شکست خورده');
    cycleWarnings(state, prev, null).forEach((w) => {
      if (w.habitId !== habitId) return;
      if (w.kind === 'SPECIAL_EXCESS') out.push('در دوره‌ی قبل لقمه‌ی ویژه‌ی بیش از حد داشته');
      if (w.kind === 'EMERGENCY_EXCESS') out.push('در دوره‌ی قبل لقمه‌ی اضطراری بیش از حد داشته');
    });
    return out;
  }
  // گزینه‌های ممکن برای یک عادت: { code: {ok, reason} }
  function startOptions(state, habit) {
    const blocked = blockReasons(state, habit.id);
    const why = blocked.length ? blocked.join('، ') : '';
    const opts = {};
    opts.STABLE = { ok: true };
    opts.DOWN = { ok: true };
    opts.UP = blocked.length ? { ok: false, reason: why } : { ok: true };
    if (habit.stage === 'BUILDING') {
      if (blocked.length) opts.ENTER = { ok: false, reason: why };
      else if (habit.lastChoice && habit.lastChoice !== 'STABLE') opts.ENTER = { ok: false, reason: 'دوره‌ی قبل «تثبیت» انتخاب نشده بود' };
      else opts.ENTER = { ok: true };
    }
    if (habit.stage === 'MAKING') {
      if (blocked.length) opts.MADE = { ok: false, reason: why };
      else if (!(habit.stageFree || habit.stageCycles >= 2)) opts.MADE = { ok: false, reason: 'دست‌کم دو دوره ملکه‌سازی لازم است (تا الان ' + fa(habit.stageCycles) + ' دوره)' };
      else opts.MADE = { ok: true };
    }
    return opts;
  }
  function sameAmount(a, b) { return (a === null || a === undefined ? '' : String(a)) === (b === null || b === undefined ? '' : String(b)); }
  // اعمال انتخاب‌ها (data.choices: {habitId: 'STABLE'|...}) و مقدارهای تازه‌ی لقمه (data.goals) پیش از شروع دوره
  function applyStartChoices(state, habits, data) {
    const choices = data.choices || {};
    const over = new Map((data.goals || []).map((g) => [g.habitId, g]));
    const plan = [];
    habits.forEach((h) => {
      const code = choices[h.id] || 'STABLE';
      if (['STABLE', 'UP', 'DOWN', 'ENTER', 'MADE'].indexOf(code) < 0) throw new Error('انتخاب نامعتبر برای «' + h.name + '».');
      const opts = startOptions(state, h);
      if (!opts[code]) throw new Error('این انتخاب برای «' + h.name + '» ممکن نیست.');
      if (!opts[code].ok) throw new Error('«' + h.name + '»: ' + opts[code].reason + '.');
      let amounts = null;
      let newMicros = null;
      if ((code === 'UP' || code === 'DOWN') && h.micros && h.micros.length) {
        const o = over.get(h.id) || {};
        if (!Array.isArray(o.micros)) throw new Error('برای «' + h.name + '» فهرست تازه‌ی ریزلقمه‌ها را وارد کن.');
        newMicros = cleanMicros(o.micros);
        if (!newMicros.length) throw new Error('برای «' + h.name + '» حداقل یک ریزلقمه لازم است.');
        const oldById = new Map(h.micros.map((m) => [m.id, m]));
        const keepIds = new Set(newMicros.map((m) => m.id));
        const added = newMicros.filter((m) => !oldById.has(m.id)).length;
        const removed = h.micros.filter((m) => !keepIds.has(m.id)).length;
        const changed = newMicros.filter((m) => oldById.has(m.id) && String(oldById.get(m.id).amount) !== String(m.amount)).length;
        if (!added && !removed && !changed) throw new Error('برای «' + h.name + '» حداقل یک ریزلقمه باید تغییر کند.');
        if (code === 'UP' && !added && !changed) throw new Error('برای افزایش، «' + h.name + '» باید ریزلقمه‌ی تازه یا مقدار بیشتری داشته باشد.');
        if (code === 'DOWN' && !removed && !changed) throw new Error('برای کاهش، «' + h.name + '» باید ریزلقمه‌ای کم شود یا مقدارش کمتر شود.');
        if (state.chains.some((c) => c.steps.some((t) => t.habitId === h.id && !t.microId))) throw new Error('این عادت در یک زنجیره مرحله‌ی «کل عادت» دارد؛ اول آن مرحله را از زنجیره بردار.');
        const hu0 = h.hasUnit !== false;
        amounts = {
          small: null,
          special: o.special !== undefined ? goalAmount(hu0, o.special, 'مقدار لقمه ویژه') : h.special,
          emergency: h.noEmergency ? null : (o.emergency !== undefined ? goalAmount(hu0, o.emergency, 'مقدار لقمه اضطراری') : h.emergency),
        };
      } else if (code === 'UP' || code === 'DOWN') {
        const o = over.get(h.id) || {};
        if (o.small === undefined) throw new Error('برای «' + h.name + '» مقدار تازه‌ی لقمه کوچک را وارد کن.');
        const hu = h.hasUnit !== false;
        const ns = goalAmount(hu, o.small, 'مقدار لقمه کوچک');
        if (sameAmount(ns, h.small)) throw new Error('برای «' + h.name + '» مقدار لقمه کوچک باید تغییر کند.');
        if (hu && typeof ns === 'number' && typeof h.small === 'number') {
          if (code === 'UP' && !(ns > h.small)) throw new Error('برای افزایش، مقدار «' + h.name + '» باید بیشتر از ' + h.small + ' باشد.');
          if (code === 'DOWN' && !(ns < h.small)) throw new Error('برای کاهش، مقدار «' + h.name + '» باید کمتر از ' + h.small + ' باشد.');
        }
        amounts = {
          small: ns,
          special: o.special !== undefined ? goalAmount(hu, o.special, 'مقدار لقمه ویژه') : h.special,
          emergency: h.noEmergency ? null : (o.emergency !== undefined ? goalAmount(hu, o.emergency, 'مقدار لقمه اضطراری') : h.emergency),
        };
      }
      plan.push({ h: h, code: code, amounts: amounts, micros: newMicros });
    });
    // همه معتبر بود؛ حالا اعمال می‌کنیم (هیچ نیمه‌کاره‌ای نمی‌ماند)
    const summary = plan.map((p) => ({ habitId: p.h.id, name: p.h.name, choice: p.code, stageFrom: p.h.stage, stageTo: p.h.stage, smallFrom: p.h.small === undefined ? null : p.h.small, smallTo: p.micros ? microSummary({ micros: p.micros }) : p.amounts ? p.amounts.small : (p.h.small === undefined ? null : p.h.small), unit: p.h.hasUnit !== false ? (p.h.unit || '') : '' }));
    plan.forEach((p, i) => {
      if (p.micros) { applyMicros(state, p.h, p.micros); p.h.small = microSummary(p.h); p.h.special = p.amounts.special; p.h.emergency = p.amounts.emergency; }
      else if (p.amounts) { p.h.small = p.amounts.small; p.h.special = p.amounts.special; p.h.emergency = p.amounts.emergency; }
      if (p.code === 'ENTER') setStage(p.h, 'MAKING');
      if (p.code === 'MADE') setStage(p.h, 'DONE');
      if (p.code === 'UP' && p.h.stage !== 'BUILDING') setStage(p.h, 'BUILDING');
      p.h.lastChoice = p.code;
      summary[i].stageTo = p.h.stage;
    });
    // مقدارهای دستی برای انتخاب‌هایی که اجازه‌ی تغییر لقمه ندارند نادیده گرفته می‌شود
    data.goals = (data.goals || []).filter((g) => { const p = plan.find((x) => x.h.id === g.habitId); return p && p.amounts; });
    return summary;
  }

  function startCycle(state, data) {
    if (activeCycle(state)) throw new Error('هم‌اکنون یک دوره فعال وجود دارد.');
    if (!isISO(data.startDate)) throw new Error('تاریخ شروع نامعتبر است.');
    const baseDays = needInt(data.baseDays, 1, 365, 'تعداد روزهای دوره باید بین ۱ تا ۳۶۵ باشد.');
    const number = needInt(data.number, 1, 9999, 'شماره دوره باید عدد صحیح باشد.');
    if (state.cycles.some((c) => c.number === number)) throw new Error('دوره‌ای با این شماره وجود دارد.');
    const habits = activeHabits(state);
    if (!habits.length) throw new Error('ابتدا حداقل یک عادت فعال اضافه کن.');
    const newEnd = addDays(data.startDate, baseDays - 1);
    for (const c of state.cycles) {
      if (c.status === 'CANCELED') continue;
      if (data.startDate <= effectiveEnd(c) && newEnd >= c.startDate) throw new Error('بازه این دوره با دوره ' + fa(c.number) + ' هم‌پوشانی دارد.');
    }
    const over = new Map((data.goals || []).map((g) => [g.habitId, g]));
    const choiceLog = data.choices ? applyStartChoices(state, habits, data) : (applyStartChoices(state, habits, data), []);
    habits.forEach((h) => { bumpHabitCycle(h); });
    const cyc = {
      id: uuid(), number: number, startDate: data.startDate, baseDays: baseDays, extensionDays: 0,
      status: 'ACTIVE', closedAt: null, analysisExempt: false, analysisExemptUntil: 0, analyses: {}, choices: choiceLog,
      goals: habits.map((h) => {
        const o = over.get(h.id) || {};
        return makeGoal(state, h, {
          small: o.small !== undefined ? goalAmount(h.hasUnit !== false, o.small, 'مقدار لقمه کوچک') : h.small,
          special: o.special !== undefined ? goalAmount(h.hasUnit !== false, o.special, 'مقدار لقمه ویژه') : h.special,
          emergency: o.emergency !== undefined && !h.noEmergency ? goalAmount(h.hasUnit !== false, o.emergency, 'مقدار لقمه اضطراری') : h.emergency,
        });
      }),
    };
    state.cycles.push(cyc);
    return cyc;
  }

  // روزهای «سوابق کاغذی»: از شروع دوره تا روز قبل از مهاجرت. خارج از امتیاز و هشدار.
  function isPaperDay(cycle, date) {
    return !!cycle.paper && date >= cycle.startDate && date <= cycle.paper.until;
  }
  function isPaperDate(state, date) { return state.cycles.some((c) => c.status !== 'CANCELED' && isPaperDay(c, date)); }
  // افزودن یک دوره از دفتر کاغذی. دوره‌ها به ترتیب زمان اضافه می‌شوند.
  // اگر پایان دوره قبل از امروز باشد: دوره کامل و بسته (DONE)؛ اگر شامل امروز باشد: دوره فعال که تا دیروز کاغذی است و انتقال تمام می‌شود.
  // همه عادت‌های انتخاب‌شده برای روزهای کاغذی «لقمه کوچک» ثبت می‌شوند (بعداً با ویرایش جدولی اصلاح می‌شود).
  function addPaperCycle(state, data, today) {
    if (!isISO(data.startDate)) throw new Error('تاریخ شروع نامعتبر است.');
    if (data.startDate >= today) throw new Error('تاریخ شروع دوره کاغذی باید قبل از امروز باشد.');
    const baseDays = needInt(data.baseDays, 1, 365, 'تعداد روزهای دوره باید بین ۱ تا ۳۶۵ باشد.');
    const number = needInt(data.number, 1, 9999, 'شماره دوره باید عدد صحیح باشد.');
    if (state.cycles.some((c) => c.number === number)) throw new Error('دوره‌ای با این شماره وجود دارد.');
    const habits = (Array.isArray(data.habitIds) ? data.habitIds : []).map((id) => habitById(state, id)).filter(Boolean);
    if (!habits.length) throw new Error('حداقل یک عادت برای این دوره انتخاب کن.');
    const end = addDays(data.startDate, baseDays - 1);
    for (const c of state.cycles) {
      if (c.status === 'CANCELED') continue;
      if (data.startDate <= effectiveEnd(c) && end >= c.startDate) throw new Error('بازه این دوره با دوره ' + fa(c.number) + ' هم‌پوشانی دارد.');
      if (c.paper && effectiveEnd(c) >= data.startDate) throw new Error('دوره‌های کاغذی را به ترتیب زمان اضافه کن.');
    }
    const containsToday = end >= today;
    if (containsToday && activeCycle(state)) throw new Error('هم‌اکنون یک دوره فعال وجود دارد.');
    habits.forEach((h) => { bumpHabitCycle(h); });
    const until = containsToday ? addDays(today, -1) : end;
    const cyc = {
      id: uuid(), number: number, startDate: data.startDate, baseDays: baseDays, extensionDays: 0,
      status: containsToday ? 'ACTIVE' : 'DONE', closedAt: containsToday ? null : end,
      paper: { until: until }, analysisExempt: !containsToday, analysisExemptUntil: containsToday ? Math.max(0, diffDays(today, data.startDate)) : 0, analyses: {},
      goals: habits.map((h) => makeGoal(state, h, {})),
    };
    state.cycles.push(cyc);
    const now = nowISO();
    cyc.goals.forEach((g) => {
      for (let d = cyc.startDate; d <= until; d = addDays(d, 1)) {
        state.logs.push({ id: uuid(), date: d, habitId: g.habitId, status: 'SMALL', note: '', createdAt: now, recovery: false, prevCycleCount: null }); dropLogIndex(state);
      }
    });
    if (containsToday) state.settings.migrationDone = true;
    return cyc;
  }
  // افزودن عادتِ فراموش‌شده به یک دوره کاغذی: همه روزهای کاغذیِ بدون ثبت «لقمه کوچک» می‌شوند و شماره چله عادت یکی بالا می‌رود
  function addHabitToPaperCycle(state, cycleId, habitId) {
    const c = state.cycles.find((x) => x.id === cycleId);
    if (!c || !c.paper) throw new Error('این دوره کاغذی نیست.');
    const h = habitById(state, habitId);
    if (!h) throw new Error('عادت پیدا نشد.');
    if (c.goals.some((g) => g.habitId === habitId)) throw new Error('این عادت از قبل در این دوره هست.');
    const goal = makeGoal(state, h, {});
    bumpHabitCycle(h);
    c.goals.push(goal);
    const now = nowISO();
    for (let d = c.startDate; d <= c.paper.until; d = addDays(d, 1)) {
      if (!getLog(state, d, habitId)) { state.logs.push({ id: uuid(), date: d, habitId: habitId, status: 'SMALL', note: '', createdAt: now, recovery: false, prevCycleCount: null }); dropLogIndex(state); }
    }
    refreshGoalLevel(state, h);
    return goal;
  }
  // ویرایش جدولی: وضعیت یک خانه (روز × عادت) از دوره کاغذی؛ status = null یعنی بدون ثبت
  function setPaperStatus(state, cycleId, date, habitId, status) {
    const c = state.cycles.find((x) => x.id === cycleId);
    if (!c || !c.paper) throw new Error('این دوره کاغذی نیست.');
    if (!isPaperDay(c, date)) throw new Error('این روز جزو سوابق کاغذی نیست.');
    if (!c.goals.some((g) => g.habitId === habitId)) throw new Error('این عادت در این دوره نیست.');
    const i = state.logs.findIndex((l) => l.date === date && l.habitId === habitId);
    if (status === null) { if (i >= 0) { state.logs.splice(i, 1); dropLogIndex(state); } return null; }
    if (!CONFIG.STATUS[status]) throw new Error('وضعیت نامعتبر است.');
    let l = i >= 0 ? state.logs[i] : null;
    if (!l) { l = { id: uuid(), date: date, habitId: habitId, status: status, note: '', createdAt: nowISO(), recovery: false, prevCycleCount: null }; state.logs.push(l); dropLogIndex(state); }
    l.status = status; l.prevCycleCount = null; l.updatedAt = nowISO();
    l.recovery = status === 'FAILED' && recoveryEligible(state, habitById(state, habitId));
    return l;
  }

  function extendCycle(state, days) {
    const c = activeCycle(state);
    if (!c) throw new Error('دوره فعالی وجود ندارد.');
    const n = needInt(days, 1, 365, 'تعداد روزهای تمدید باید بین ۱ تا ۳۶۵ باشد.');
    c.extensionDays += n;
    return c;
  }
  function closeCycle(state, status, today) {
    const c = activeCycle(state);
    if (!c) throw new Error('دوره فعالی وجود ندارد.');
    if (status !== 'DONE' && status !== 'CANCELED') throw new Error('وضعیت نامعتبر است.');
    c.status = status;
    c.closedAt = today;
    return c;
  }

  // از سرگیری آخرین دوره‌ی «تمام‌شده» (فقط اگر دوره‌ی فعالی نباشد و دوره‌ی کاغذیِ کامل نباشد)
  function reopenableCycle(state) {
    if (activeCycle(state)) return null;
    const list = state.cycles.filter((c) => c.status !== 'CANCELED').sort((a, b) => (a.startDate < b.startDate ? 1 : -1));
    const c = list[0];
    if (!c || c.status !== 'DONE') return null;
    if (c.paper && c.paper.until >= effectiveEnd(c)) return null;
    return c;
  }
  function reopenCycle(state, id) {
    const c = reopenableCycle(state);
    if (!c || c.id !== id) throw new Error('فقط آخرین دوره‌ی تمام‌شده را می‌توان از سر گرفت.');
    c.status = 'ACTIVE';
    c.closedAt = null;
    return c;
  }

  function updateCycle(state, id, data) {
    const c = state.cycles.find((x) => x.id === id);
    if (!c) throw new Error('دوره پیدا نشد.');
    if (!isISO(data.startDate)) throw new Error('تاریخ شروع نامعتبر است.');
    const baseDays = needInt(data.baseDays, 1, 365, 'تعداد روزهای دوره باید بین ۱ تا ۳۶۵ باشد.');
    const extensionDays = needInt(data.extensionDays, 0, 365, 'روزهای تمدید باید بین ۰ تا ۳۶۵ باشد.');
    const number = needInt(data.number, 1, 9999, 'شماره دوره باید عدد صحیح باشد.');
    if (state.cycles.some((x) => x.id !== id && x.number === number)) throw new Error('دوره‌ای با این شماره وجود دارد.');
    const cand = Object.assign({}, c, { startDate: data.startDate, baseDays: baseDays, extensionDays: extensionDays });
    if (c.status !== 'CANCELED') {
      const cs = cand.startDate, ce = effectiveEnd(cand);
      for (const o of state.cycles) {
        if (o.id === id || o.status === 'CANCELED') continue;
        if (cs <= effectiveEnd(o) && ce >= o.startDate) throw new Error('بازه این دوره با دوره ' + fa(o.number) + ' هم‌پوشانی دارد.');
      }
    }
    const over = new Map((data.goals || []).map((g) => [g.habitId, g]));
    const goals = c.goals.map((g) => {
      const o = over.get(g.habitId);
      if (!o) return g;
      return Object.assign({}, g, {
        small: o.small !== undefined ? goalAmount(g.hasUnit !== false, o.small, 'مقدار لقمه کوچک') : g.small,
        special: o.special !== undefined ? goalAmount(g.hasUnit !== false, o.special, 'مقدار لقمه ویژه') : g.special,
        emergency: o.emergency !== undefined && !g.noEmergency ? goalAmount(g.hasUnit !== false, o.emergency, 'مقدار لقمه اضطراری') : g.emergency,
      });
    });
    c.number = number; c.startDate = data.startDate; c.baseDays = baseDays; c.extensionDays = extensionDays; c.goals = goals;
    return c;
  }
  // ثبت‌هایی که الان داخل بازه دوره‌اند ولی با بازه جدید بیرون می‌افتند
  function orphanedLogCount(state, id, data) {
    const c = state.cycles.find((x) => x.id === id);
    if (!c || !isISO(data.startDate)) return 0;
    const b = parseNum(data.baseDays), e = parseNum(data.extensionDays);
    if (b === null || e === null || !Number.isInteger(b) || !Number.isInteger(e) || b < 1 || e < 0) return 0;
    const cand = Object.assign({}, c, { startDate: data.startDate, baseDays: b, extensionDays: e });
    const os = c.startDate, oe = effectiveEnd(c), ns = cand.startDate, ne = effectiveEnd(cand);
    const ids = new Set(c.goals.map((g) => g.habitId));
    return state.logs.filter((l) => ids.has(l.habitId) && l.date >= os && l.date <= oe && !(l.date >= ns && l.date <= ne)).length;
  }

  // ثبت‌هایی که با حذف این دوره از بین می‌روند (ثبت‌های متعلق به دوره دیگر حفظ می‌شوند)
  function cycleLogsToDelete(state, cycle) {
    const ids = new Set(cycle.goals.map((g) => g.habitId));
    const end = effectiveEnd(cycle);
    const others = state.cycles.filter((o) => o.id !== cycle.id && o.status !== 'CANCELED');
    return state.logs.filter((l) => {
      if (!ids.has(l.habitId) || l.date < cycle.startDate || l.date > end) return false;
      return !others.some((o) => l.date >= o.startDate && l.date <= effectiveEnd(o) && o.goals.some((g) => g.habitId === l.habitId));
    });
  }
  function deleteCycle(state, id) {
    const i = state.cycles.findIndex((c) => c.id === id);
    if (i < 0) throw new Error('دوره پیدا نشد.');
    const drop = new Set(cycleLogsToDelete(state, state.cycles[i]));
    state.logs = state.logs.filter((l) => !drop.has(l));
    state.cycles.splice(i, 1);
    return { logs: drop.size };
  }
  function deleteHabit(state, id) {
    const i = state.habits.findIndex((x) => x.id === id);
    if (i < 0) throw new Error('عادت پیدا نشد.');
    const before = state.logs.length;
    state.logs = state.logs.filter((l) => l.habitId !== id);
    state.cycles.forEach((c) => { c.goals = c.goals.filter((g) => g.habitId !== id); });
    state.habits.splice(i, 1);
    removeHabitSteps(state, id);
    state.microDone = state.microDone.filter((d) => state.habits.some((x) => x.micros && x.micros.some((m) => m.id === d.microId)));
    return { logs: before - state.logs.length };
  }

  /* ========================== Logs =========================== */
  // فهرست جست‌وجوی سریع ثبت‌ها (فقط در حافظه؛ در داده ذخیره نمی‌شود). با هر تغییر ثبت‌ها از نو ساخته می‌شود.
  const LOGIDX = new WeakMap();
  function dropLogIndex(state) { LOGIDX.delete(state); }
  function logIndex(state) {
    const arr = state.logs;
    let ix = LOGIDX.get(state);
    if (ix && ix.arr === arr && ix.len === arr.length) return ix;
    const byKey = new Map(), byHabit = new Map();
    arr.forEach((l) => {
      const k = l.date + '|' + l.habitId;
      if (!byKey.has(k)) byKey.set(k, l); // مثل find: اولی برنده است
      let a = byHabit.get(l.habitId); if (!a) { a = []; byHabit.set(l.habitId, a); }
      a.push(l);
    });
    byHabit.forEach((a) => a.sort((x, y) => (x.date < y.date ? -1 : x.date > y.date ? 1 : 0))); // مرتب‌سازی پایدار
    ix = { arr: arr, len: arr.length, byKey: byKey, byHabit: byHabit };
    LOGIDX.set(state, ix);
    return ix;
  }
  function getLog(state, date, habitId) {
    const l = logIndex(state).byKey.get(date + '|' + habitId);
    if (l && l.date === date && l.habitId === habitId) return l;
    if (l) return state.logs.find((x) => x.date === date && x.habitId === habitId) || null; // فهرست کهنه شده بود
    return null;
  }
  function checkLoggable(state, date, habitId, today) {
    if (!isISO(date)) throw new Error('تاریخ نامعتبر است.');
    const c = activeCycle(state);
    if (!c) throw new Error('دوره فعالی وجود ندارد.');
    if (date < c.startDate || date > plannedEnd(c)) throw new Error('این تاریخ خارج از دوره فعال است.');
    if (date > today) throw new Error('ثبت برای روزهای آینده ممکن نیست.');
    if (!c.goals.some((g) => g.habitId === habitId)) throw new Error('این عادت در دوره فعال نیست.');
    return c;
  }
  // آیا عادت در روز date در فاز بازیابی است؟ آخرین ثبت قبل از آن روز: «شکستِ بازیابی‌دار» یا «در حال بازیابی».
  // بازیابی برای عادت‌های سطح «کاربلد» (ملکه سازی یا شماره چله ≥ «شماره دوره سطح کاربلد» در تنظیمات)
  function recoveryEligible(state, h) { return !!h && habitLevel(state, h) === 'SEMI'; }
  function inRecovery(state, habitId, date) {
    // آخرین ثبت این عادت قبل از date (اگر چند ثبت هم‌تاریخ بود، اولی)
    const arr = logIndex(state).byHabit.get(habitId);
    let last = null;
    if (arr && arr.length) {
      const lower = (d) => { let lo = 0, hi = arr.length; while (lo < hi) { const m = (lo + hi) >> 1; if (arr[m].date < d) lo = m + 1; else hi = m; } return lo; };
      const i = lower(date) - 1;
      if (i >= 0) last = arr[lower(arr[i].date)];
    }
    if (!last) return false;
    if (last.status === 'RECOVERING') return true;
    if (last.status !== 'FAILED') return false;
    if (last.recovery === true) return true;
    // شکست‌های بدون علامت (قدیمی، یا ثبت‌شده وقتی شماره چله کم بوده): با وضعیت فعلی عادت سنجیده می‌شوند
    return recoveryEligible(state, habitById(state, habitId));
  }
  function refreshGoalLevel(state, habit) {
    const cyc = activeCycle(state);
    const g = cyc && cyc.goals.find((x) => x.habitId === habit.id);
    if (g) g.level = habitLevel(state, habit);
  }
  // برگرداندن اثر «شکست» (ریست چله یا علامت بازیابی) وقتی ثبت تغییر می‌کند یا پاک می‌شود
  function undoFailure(state, l) {
    const h = habitById(state, l.habitId);
    if (h && l.prevCycleCount !== null && l.prevCycleCount !== undefined) { h.cycleCount = l.prevCycleCount; refreshGoalLevel(state, h); }
    l.prevCycleCount = null; l.recovery = false;
  }
  function setLog(state, data, today) {
    checkLoggable(state, data.date, data.habitId, today);
    if (!CONFIG.STATUS[data.status]) throw new Error('وضعیت نامعتبر است.');
    const rec = inRecovery(state, data.habitId, data.date);
    const isRecStatus = CONFIG.RECOVERY_ORDER.indexOf(data.status) >= 0;
    if (isRecStatus && !rec) throw new Error('این عادت در فاز بازیابی نیست.');
    if (!isRecStatus && rec) throw new Error('این عادت در فاز بازیابی است. «در حال بازیابی» یا «پایان بازیابی» را انتخاب کن.');
    const habit = habitById(state, data.habitId);
    if (data.status === 'EMERGENCY' && habit && habit.noEmergency) throw new Error('این عادت لقمه اضطراری ندارد.');
    let l = getLog(state, data.date, data.habitId);
    const statusChanged = !l || l.status !== data.status;
    if (!l) {
      l = { id: uuid(), date: data.date, habitId: data.habitId, status: data.status, note: '', createdAt: nowISO(), recovery: false, prevCycleCount: null };
      state.logs.push(l); dropLogIndex(state);
    } else if (l.status === 'FAILED' && data.status !== 'FAILED') {
      undoFailure(state, l);
    }
    const wasFailed = l.status === 'FAILED' && (l.recovery || l.prevCycleCount !== null);
    l.status = data.status; l.viaChain = false; l.updatedAt = nowISO();
    if (data.status === 'FAILED' && !wasFailed && habit) {
      if (recoveryEligible(state, habit)) l.recovery = true;
      else if (!isPaperDate(state, data.date)) { l.prevCycleCount = habit.cycleCount; habit.cycleCount = 1; refreshGoalLevel(state, habit); }
    }
    if (data.note !== undefined) l.note = String(data.note).slice(0, 500);
    if (statusChanged) {
      l.reason = '';
      l.reasonPending = CONFIG.REASON_STATUSES.indexOf(data.status) >= 0 && !isPaperDate(state, data.date);
    }
    return l;
  }
  function needsReason(state, l) { return !!l && l.reasonPending === true && CONFIG.REASON_STATUSES.indexOf(l.status) >= 0 && !isPaperDate(state, l.date); }
  // ثبت دلیل: reason ('' یعنی بعداً)، توضیح سایر در note ذخیره می‌شود
  function setReason(state, date, habitId, reason, text) {
    const l = getLog(state, date, habitId);
    if (!l) throw new Error('ابتدا وضعیت را ثبت کن.');
    if (CONFIG.REASON_STATUSES.indexOf(l.status) < 0) throw new Error('برای این وضعیت دلیل لازم نیست.');
    const r = String(reason || '').trim().slice(0, 40);
    if (!r) { l.reason = ''; l.reasonPending = !isPaperDate(state, date); return l; }
    if (r === CONFIG.OTHER_REASON) {
      const t = String(text || '').trim();
      if (!t) throw new Error('برای «سایر» یک توضیح کوتاه بنویس.');
      l.note = t.slice(0, 500);
    }
    l.reason = r; l.reasonPending = false;
    return l;
  }
  function pendingReasons(state, cycle) {
    return state.logs.filter((l) => needsReason(state, l) && l.date >= cycle.startDate && l.date <= effectiveEnd(cycle) && cycle.goals.some((g) => g.habitId === l.habitId))
      .sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0));
  }
  function setReasons(state, list) {
    const rs = (list || []).map((x) => String(x || '').trim().slice(0, 30)).filter((x, i, a) => x && a.indexOf(x) === i && x !== CONFIG.OTHER_REASON).slice(0, 12);
    if (!rs.length) throw new Error('حداقل یک دلیل لازم است.');
    state.settings.reasons = rs;
    return rs;
  }
  // آمار دلیل‌ها روی دوره‌های داده‌شده: به تفکیک وضعیت و عادت
  function reasonStats(state, cycles) {
    const by = {}; const total = { count: 0, pending: 0 }; const habits = {};
    cycles.forEach((c) => state.logs.forEach((l) => {
      if (CONFIG.REASON_STATUSES.indexOf(l.status) < 0 || l.date < c.startDate || l.date > effectiveEnd(c) || !c.goals.some((g) => g.habitId === l.habitId) || isPaperDate(state, l.date)) return;
      if (!l.reason) { if (l.reasonPending) total.pending += 1; return; }
      total.count += 1;
      const o = by[l.reason] || (by[l.reason] = { reason: l.reason, count: 0, SPECIAL: 0, EMERGENCY: 0, FAILED: 0, weekdays: {} });
      o.count += 1; o[l.status] += 1; const w = weekdayIndex(l.date); o.weekdays[w] = (o.weekdays[w] || 0) + 1;
      const hb = habits[l.habitId] || (habits[l.habitId] = {}); hb[l.reason] = (hb[l.reason] || 0) + 1;
    }));
    const list = Object.keys(by).map((k) => by[k]).sort((a, b) => b.count - a.count);
    return { list: list, total: total.count, pending: total.pending, habits: habits };
  }
  function clearLog(state, date, habitId) {
    const i = state.logs.findIndex((l) => l.date === date && l.habitId === habitId);
    if (i < 0) return;
    if (state.logs[i].status === 'FAILED') undoFailure(state, state.logs[i]);
    state.logs.splice(i, 1); dropLogIndex(state);
  }
  function setNote(state, date, habitId, note) {
    const l = getLog(state, date, habitId);
    if (!l) throw new Error('ابتدا وضعیت را ثبت کن.');
    l.note = String(note || '').slice(0, 500); l.updatedAt = nowISO();
    return l;
  }
  function dayProgress(state, cycle, date) {
    const goals = cycle.goals.filter((g) => { const h = habitById(state, g.habitId); return h && h.active; });
    const logged = goals.filter((g) => getLog(state, date, g.habitId)).length;
    return { logged: logged, total: goals.length };
  }

  /* ========================== Stats ========================== */
  // هشدارهای یک دوره. زرد: زودهنگام (۱۰ روز اول)؛ قرمز: بیش از حد (کل دوره). قرمز جای زرد همان نوع را می‌گیرد.
  function cycleWarnings(state, cycle, today) {
    const W = CONFIG.WARN;
    const end = effectiveEnd(cycle);
    const earlyEnd = addDays(cycle.startDate, W.earlyDays - 1);
    const goals = cycle.status === 'ACTIVE'
      ? cycle.goals.filter((g) => { const h = habitById(state, g.habitId); return h && h.active; })
      : cycle.goals;
    const out = [];
    goals.forEach((g) => {
      const c = { sp: 0, em: 0, spEarly: 0, emEarly: 0 };
      state.logs.forEach((l) => {
        if (l.habitId !== g.habitId || l.date < cycle.startDate || l.date > end) return;
        if (today && l.date > today) return;
        const early = l.date <= earlyEnd;
        if (l.status === 'SPECIAL') { c.sp++; if (early) c.spEarly++; }
        if (l.status === 'EMERGENCY') { c.em++; if (early) c.emEarly++; }
      });
      const add = (kind, level, count) => out.push({ habitId: g.habitId, name: g.name, kind: kind, level: level, count: count, title: CONFIG.WARN_TITLE[kind] });
      if (c.sp > W.excessSpecial) add('SPECIAL_EXCESS', 'red', c.sp);
      else if (c.spEarly > W.earlySpecial) add('SPECIAL_EARLY', 'yellow', c.spEarly);
      if (c.em > W.excessEmergency) add('EMERGENCY_EXCESS', 'red', c.em);
      else if (c.emEarly >= W.earlyEmergency) add('EMERGENCY_EARLY', 'yellow', c.emEarly);
    });
    out.sort((a, b) => (a.level === b.level ? 0 : a.level === 'red' ? -1 : 1));
    return out;
  }

  /* ========================= Score ========================== */
  // ثبتِ هم‌روز: تاریخ ثبت (به وقت دستگاه) با تاریخ خودِ روز یکی باشد. تغییر بعدیِ وضعیت این را عوض نمی‌کند.
  function logOnTime(l) {
    const d = new Date(l.createdAt);
    if (isNaN(d.getTime())) return false;
    // ثبت تا ساعت ۳ بامداد روز بعد هم هم‌روز است (هدف: انجام عادت قبل از خواب)
    return todayISO(d) === l.date || todayISO(new Date(d.getTime() - CONFIG.SAME_DAY_GRACE_HOURS * 3600000)) === l.date;
  }
  function dayScore(state, habitId, level, date, log, paper) {
    const K = CONFIG.SCORE;
    const rec = inRecovery(state, habitId, date) || (!!log && (log.status === 'RECOVERING' || log.status === 'RECOVERED'));
    const r = { date: date, status: log ? log.status : null, onTime: false, max: rec ? K.REG_BONUS : K.REG_BONUS + K.STATUS.SMALL, statusPts: 0, bonus: 0, fail: 0, earned: 0 };
    if (log) {
      r.onTime = !!paper || logOnTime(log); // روز کاغذی: بدون شرط ثبت هم‌روز
      if (r.onTime) { r.bonus = paper ? 0 : K.REG_BONUS; if (K.STATUS[log.status]) r.statusPts = K.STATUS[log.status]; }
      if (log.status === 'FAILED') r.fail = K.FAIL[level] !== undefined ? K.FAIL[level] : K.FAIL.BEGINNER;
    }
    r.earned = r.statusPts + r.bonus + r.fail;
    r.paper = !!paper;
    return r;
  }
  function cycleScore(state, cycle, today) {
    const end = effectiveEnd(cycle);
    const last = cycle.status === 'ACTIVE' && today < end ? today : end;
    const goals = cycle.status === 'ACTIVE'
      ? cycle.goals.filter((g) => { const h = habitById(state, g.habitId); return h && h.active; })
      : cycle.goals;
    const warns = cycleWarnings(state, cycle, today);
    const rows = goals.map((g) => {
      const days = [];
      for (let d = cycle.startDate; d <= last; d = addDays(d, 1)) days.push(dayScore(state, g.habitId, g.level, d, getLog(state, d, g.habitId), isPaperDay(cycle, d)));
      const sum = (k) => days.reduce((a, x) => a + x[k], 0);
      const hw = warns.filter((w) => w.habitId === g.habitId);
      const warnPts = hw.reduce((a, w) => a + (CONFIG.SCORE.WARN[w.kind] || 0), 0);
      const earned = sum('earned') + warnPts, max = sum('max');
      // درصد موفقیت: امتیاز لقمه‌ها (با شکست و جریمه) ÷ امتیاز قابل کسب لقمه‌ها؛ پاداش ثبت روزانه نادیده گرفته می‌شود
      const earnedBase = earned - sum('bonus'), maxBase = max - days.length * CONFIG.SCORE.REG_BONUS;
      const v3 = habitScore(state, cycle, g, today);
      return {
        habitId: g.habitId, name: g.name, level: g.level, days: days,
        score: v3.score, parts: v3.parts, curve: v3.curve, dayLoss: v3.dayLoss, specials: v3.specials, emergencies: v3.emergencies, analysisExempt: v3.exempt,
        qualityPct: maxBase > 0 ? Math.max(0, Math.min(1, earnedBase / maxBase)) : null,
        statusPts: sum('statusPts'), bonus: sum('bonus'), failPts: sum('fail'), warnPts: warnPts, warnings: hw,
        failCount: days.filter((x) => x.status === 'FAILED').length,
        bonusDays: days.filter((x) => x.onTime && !x.paper).length,
        lateDays: days.filter((x) => x.status && !x.onTime && !x.paper).length,
        paperDays: days.filter((x) => x.paper).length,
        loggedLive: days.filter((x) => x.status && !x.paper).length,
        onTimeLive: days.filter((x) => x.status && !x.paper && x.onTime).length,
        earned: earned, max: max, earnedBase: earnedBase, maxBase: maxBase,
        pct: v3.score === null ? null : v3.score / 100,
      };
    });
    const earned = rows.reduce((a, r) => a + r.earned, 0), max = rows.reduce((a, r) => a + r.max, 0);
    const earnedBase = rows.reduce((a, r) => a + r.earnedBase, 0), maxBase = rows.reduce((a, r) => a + r.maxBase, 0);
    const loggedLive = rows.reduce((a, r) => a + r.loggedLive, 0), onTimeLive = rows.reduce((a, r) => a + r.onTimeLive, 0);
    return { rows: rows, loggedLive: loggedLive, onTimeLive: onTimeLive, sameDayRate: loggedLive > 0 ? onTimeLive / loggedLive : null, earned: earned, max: max, earnedBase: earnedBase, maxBase: maxBase, pct: rows.some((r) => r.score !== null) ? rows.filter((r) => r.score !== null).reduce((a, r) => a + r.score, 0) / rows.filter((r) => r.score !== null).length / 100 : null, qualityPct: maxBase > 0 ? Math.max(0, Math.min(1, earnedBase / maxBase)) : null, last: last };
  }
  /* ============ امتیازدهی نسخه ۳: امتیاز ۱۰۰تایی هر عادت در هر دوره ============ */
  // ساعت‌های تحلیل ۱۰ روزه: روز ۱۰، ۲۰، ۳۰، ۴۰ ... (روزهای تمدید، تحلیل تازه ندارند)
  // معافیت از امتیاز تحلیل: کل دوره (analysisExempt) یا بلوک‌هایی که روزشان تا analysisExemptUntil است
  function isBlockExempt(cycle, day) { return cycle.analysisExempt === true || day < (cycle.analysisExemptUntil || 0); }
  // تحلیل بلوک روز d از روز d+1 باز می‌شود (۱۰ روز کامل گذشته)؛ بلوک آخر حداکثر روز آخر دوره
  function blockOpenDay(cycle, day) { return Math.min(day + 1, plannedLength(cycle)); }
  function analysisBlocks(cycle) {
    const n = Math.max(1, Math.floor(cycle.baseDays / CONFIG.ANALYSIS_EVERY));
    const out = [];
    for (let k = 1; k <= n; k += 1) out.push(Math.min(k * CONFIG.ANALYSIS_EVERY, cycle.baseDays));
    return out;
  }
  function elapsedDays(cycle, today) {
    const total = plannedLength(cycle);
    if (cycle.status === 'ACTIVE') return Math.max(0, Math.min(total, diffDays(today, cycle.startDate) + 1));
    const closed = cycle.closedAt && cycle.closedAt < effectiveEnd(cycle) ? cycle.closedAt : effectiveEnd(cycle);
    return Math.max(0, Math.min(total, diffDays(closed, cycle.startDate) + 1));
  }
  function analysisRecord(cycle, block, habitId) {
    const a = cycle.analyses && cycle.analyses[block];
    return a && a[habitId] ? a[habitId] : null;
  }
  function isDefined(v) { return v !== null && v !== undefined && String(v).trim() !== ''; }
  const PART_LABEL = {
    defSmall: 'تعیین لقمه کوچک', defSpecial: 'تعیین لقمه ویژه', defEmergency: 'تعیین لقمه اضطراری',
    noFail: 'عدم شکست', noExcessSpecial: 'عدم لقمه ویژه بیش از حد', noExcessEmergency: 'عدم لقمه اضطراری بیش از حد',
    analysis: 'تحلیل ۱۰ روزه', logging: 'ثبت لقمه‌های روزانه', regular: 'ثبت منظم (هم‌روز)',
  };
  // امتیاز یک عادت در یک دوره = ۱۰۰ منهای امتیازهایی که از دست رفته. روز به روز بازپخش می‌شود تا منحنی بسازد.
  function habitScore(state, cycle, goal, today) {
    const W = CONFIG.SCORE3[goal.level === 'SEMI' ? 'SEMI' : 'BEGINNER'];
    const end = effectiveEnd(cycle);
    const last = cycle.status === 'ACTIVE' && today < end ? today : end;
    const total = plannedLength(cycle);
    const nPaper = cycle.paper ? Math.max(0, Math.min(total, diffDays(cycle.paper.until, cycle.startDate) + 1)) : 0;
    const nLive = Math.max(0, total - nPaper);
    const blocks = analysisBlocks(cycle);
    const exempt = cycle.analysisExempt === true;
    const lost = { defSmall: 0, defSpecial: 0, defEmergency: 0, noFail: 0, noExcessSpecial: 0, noExcessEmergency: 0, analysis: 0, logging: 0, regular: 0 };
    if (W.defined) {
      if (!isDefined(goal.small)) lost.defSmall = W.defined.small;
      if (!isDefined(goal.special)) lost.defSpecial = W.defined.special;
      if (goal.noEmergency || !isDefined(goal.emergency)) lost.defEmergency = W.defined.emergency;
    }
    const curve = [], dayLoss = [];
    let sp = 0, em = 0, fl = 0, missedReg = 0, missedLog = 0, idx = 0;
    const sumLost = () => Object.keys(lost).reduce((a, k) => a + lost[k], 0);
    for (let d = cycle.startDate; d <= last; d = addDays(d, 1), idx += 1) {
      const log = getLog(state, d, goal.habitId);
      const paper = isPaperDay(cycle, d);
      let dl = 0;
      if (log) { if (log.status === 'SPECIAL') sp += 1; else if (log.status === 'EMERGENCY') em += 1; else if (log.status === 'FAILED') fl += 1; }
      if (!paper && d < today && nLive > 0) {
        if (!(log && logOnTime(log))) { missedReg += 1; dl += W.regular / nLive; }
        if (W.logging && !log) { missedLog += 1; dl += W.logging / nLive; }
      }
      lost.regular = nLive > 0 ? (W.regular * missedReg) / nLive : 0;
      lost.logging = W.logging && nLive > 0 ? (W.logging * missedLog) / nLive : 0;
      if (fl > 0) lost.noFail = W.noFail;
      if (sp > CONFIG.WARN.excessSpecial) lost.noExcessSpecial = W.noExcessSpecial;
      if (em > CONFIG.WARN.excessEmergency) lost.noExcessEmergency = W.noExcessEmergency;
      if (!exempt) {
        const due = blocks.filter((b) => blockOpenDay(cycle, b) <= idx + 1);
        const undone = due.filter((b) => !isBlockExempt(cycle, b)).filter((b) => { const r = analysisRecord(cycle, b, goal.habitId); return !(r && r.date <= d); }).length;
        lost.analysis = (W.analysis * undone) / blocks.length;
      }
      curve.push(Math.max(0, 100 - sumLost())); dayLoss.push(dl);
    }
    const parts = Object.keys(lost).filter((k) => {
      if (!W.defined && (k === 'defSmall' || k === 'defSpecial' || k === 'defEmergency')) return false;
      if (!W.logging && k === 'logging') return false;
      return true;
    }).map((k) => {
      const max = k.indexOf('def') === 0 ? W.defined[k.slice(3).toLowerCase()] : W[k];
      const l = Math.min(max, lost[k]);
      return { key: k, label: PART_LABEL[k], max: max, lost: l, earned: max - l };
    });
    const score = curve.length ? curve[curve.length - 1] : null;
    return { score: score, parts: parts, curve: curve, dayLoss: dayLoss, specials: sp, emergencies: em, failed: fl, exempt: exempt };
  }

  // آمار و مقایسه‌ی تحلیل ۱۰ روزه‌ی یک عادت: از ابتدای دوره تا روز آن بلوک
  function tenDayAnalysis(state, cycle, habitId, blockNo, today) {
    const blocks = analysisBlocks(cycle);
    const day = blocks[blockNo - 1];
    if (!day) return null;
    const goal = cycle.goals.find((g) => g.habitId === habitId);
    if (!goal) return null;
    const W = CONFIG.WARN;
    const stat = (cyc) => {
      const from = cyc.startDate, to = addDays(cyc.startDate, day - 1), earlyTo = addDays(cyc.startDate, W.earlyDays - 1);
      const c = { SMALL: 0, SPECIAL: 0, EMERGENCY: 0, FAILED: 0 }; let spEarly = 0, emEarly = 0;
      const reasons = { SPECIAL: {}, EMERGENCY: {}, FAILED: {} }; let pending = 0;
      state.logs.forEach((l) => {
        if (l.habitId !== habitId || l.date < from || l.date > to || l.date > today) return;
        if (c[l.status] !== undefined) c[l.status] += 1;
        if (l.date <= earlyTo) { if (l.status === 'SPECIAL') spEarly += 1; if (l.status === 'EMERGENCY') emEarly += 1; }
        if (reasons[l.status]) { const r = l.reason || (l.reasonPending ? '' : 'بدون دلیل'); if (!l.reason && l.reasonPending) pending += 1; else reasons[l.status][r] = (reasons[l.status][r] || 0) + 1; }
      });
      const list = (o) => Object.keys(o).map((k) => ({ reason: k, count: o[k] })).sort((a, b) => b.count - a.count);
      return {
        counts: c, pending: pending,
        flags: { earlySpecial: spEarly > W.earlySpecial, earlyEmergency: emEarly >= W.earlyEmergency, excessSpecial: c.SPECIAL > W.excessSpecial, excessEmergency: c.EMERGENCY > W.excessEmergency },
        reasons: { SPECIAL: list(reasons.SPECIAL), EMERGENCY: list(reasons.EMERGENCY), FAILED: list(reasons.FAILED) },
      };
    };
    const cur = stat(cycle);
    const earlier = state.cycles.filter((c) => c.status !== 'CANCELED' && c.number < cycle.number && c.goals.some((g) => g.habitId === habitId) && plannedLength(c) >= day).sort((a, b) => a.number - b.number);
    const prev = earlier.length ? earlier[earlier.length - 1] : null;
    const avgOf = earlier.map(stat);
    const mean = (k) => (avgOf.length ? avgOf.reduce((a, x) => a + x.counts[k], 0) / avgOf.length : null);
    const el = elapsedDays(cycle, today);
    const rec = analysisRecord(cycle, day, habitId);
    const sc = habitScore(state, cycle, goal, today);
    return {
      block: blockNo, day: day, name: goal.name, available: el >= blockOpenDay(cycle, day), openDay: blockOpenDay(cycle, day), exempt: isBlockExempt(cycle, day), done: rec, level: goal.level,
      current: cur, previous: prev ? { number: prev.number, data: stat(prev) } : null,
      average: avgOf.length ? { count: avgOf.length, flagCounts: { earlySpecial: avgOf.filter((x) => x.flags.earlySpecial).length, earlyEmergency: avgOf.filter((x) => x.flags.earlyEmergency).length, excessSpecial: avgOf.filter((x) => x.flags.excessSpecial).length, excessEmergency: avgOf.filter((x) => x.flags.excessEmergency).length }, SMALL: mean('SMALL'), SPECIAL: mean('SPECIAL'), EMERGENCY: mean('EMERGENCY'), FAILED: mean('FAILED') } : null,
      scoreAtDay: el >= blockOpenDay(cycle, day) && sc.curve.length >= day ? sc.curve[day - 1] : null,
    };
  }
  function analysisOverview(state, cycle, today) {
    const blocks = analysisBlocks(cycle);
    const el = elapsedDays(cycle, today);
    const goals = cycle.status === 'ACTIVE' ? cycle.goals.filter((g) => { const h = habitById(state, g.habitId); return h && h.active; }) : cycle.goals;
    return blocks.map((day, i) => ({
      block: i + 1, day: day, available: el >= blockOpenDay(cycle, day), openDay: blockOpenDay(cycle, day), exempt: isBlockExempt(cycle, day),
      habits: goals.map((g) => ({ habitId: g.habitId, name: g.name, done: !!analysisRecord(cycle, day, g.habitId) })),
    }));
  }
  // ثبت انجام تحلیل (پس از تمام‌شدن شمارش معکوس در رابط)
  function setAnalysisDone(state, cycleId, block, habitId, today) {
    const cyc = state.cycles.find((c) => c.id === cycleId);
    if (!cyc || cyc.status !== 'ACTIVE') throw new Error('فقط تحلیل دوره‌ی فعال ثبت می‌شود.');
    const blocks = analysisBlocks(cyc);
    const day = blocks[block - 1];
    if (!day) throw new Error('این تحلیل وجود ندارد.');
    if (!cyc.goals.some((g) => g.habitId === habitId)) throw new Error('این عادت در دوره نیست.');
    if (isBlockExempt(cyc, day)) throw new Error('این تحلیل امتیاز ندارد.');
    if (elapsedDays(cyc, today) < blockOpenDay(cyc, day)) throw new Error('هنوز به روز ' + fa(blockOpenDay(cyc, day)) + ' دوره نرسیده‌ای.');
    cyc.analyses = cyc.analyses || {};
    cyc.analyses[day] = cyc.analyses[day] || {};
    if (!cyc.analyses[day][habitId]) cyc.analyses[day][habitId] = { date: today, at: nowISO() };
    return cyc.analyses[day][habitId];
  }
  function pendingAnalyses(state, cycle, today) {
    if (!cycle || cycle.status !== 'ACTIVE' || cycle.analysisExempt === true) return [];
    const out = [];
    analysisOverview(state, cycle, today).forEach((b) => { if (b.available && !b.exempt) { const left = b.habits.filter((h) => !h.done); if (left.length) out.push({ block: b.block, day: b.day, left: left.length, total: b.habits.length }); } });
    return out;
  }

  // کیفیت هر روز هفته (شنبه=۰): امتیاز روزانه ÷ سقف امتیاز آن روزها، روی دوره‌های داده‌شده
  function weekdayQuality(state, cycles, habitId, today) {
    const out = [];
    for (let i = 0; i < 7; i += 1) out.push({ idx: i, label: WEEKDAYS[i], earned: 0, max: 0, days: 0, dates: {}, failed: 0, emergency: 0, pct: null });
    cycles.forEach((c) => {
      cycleScore(state, c, today).rows.forEach((r) => {
        if (habitId && r.habitId !== habitId) return;
        r.days.forEach((d) => {
          const o = out[weekdayIndex(d.date)];
          o.earned += d.earned - d.bonus; o.max += d.max - CONFIG.SCORE.REG_BONUS; o.dates[d.date] = true;
          if (d.status === 'FAILED') o.failed += 1;
          if (d.status === 'EMERGENCY') o.emergency += 1;
        });
      });
    });
    out.forEach((o) => { o.days = Object.keys(o.dates).length; o.pct = o.max > 0 ? Math.max(0, Math.min(1, o.earned / o.max)) : null; });
    return out;
  }
  function weeklyTrend(state, cycle, habitId, today) {
    const sc = cycleScore(state, cycle, today);
    const weeks = [];
    sc.rows.forEach((r) => {
      if (habitId && r.habitId !== habitId) return;
      r.days.forEach((d, i) => {
        const w = Math.floor(i / 7);
        if (!weeks[w]) weeks[w] = { week: w + 1, from: d.date, to: d.date, earned: 0, max: 0, pct: null };
        weeks[w].to = d.date; weeks[w].earned += d.earned - d.bonus; weeks[w].max += d.max - CONFIG.SCORE.REG_BONUS;
      });
    });
    weeks.forEach((w) => { w.pct = w.max > 0 ? Math.max(0, Math.min(1, w.earned / w.max)) : null; });
    return weeks;
  }

  /* ====================== Analysis (v2) ====================== */
  const DONE_SET = { SMALL: true, SPECIAL: true, EMERGENCY: true };
  const clamp01 = (x) => Math.max(0, Math.min(1, x));
  const ratio = (e, m) => (m > 0 ? clamp01(e / m) : null);

  /* ===== منحنی روند و مقایسه (v3) ===== */
  // منحنی امتیاز (۰ تا ۱) تا هر روز دوره، برای یک عادت یا میانگین همه‌ی عادت‌ها
  function habitCurve(state, cycle, habitId, today) {
    const rows = cycleScore(state, cycle, today).rows.filter((r) => !habitId || r.habitId === habitId);
    if (!rows.length) return null;
    const n = rows.reduce((a, r) => Math.max(a, r.days.length), 0);
    const out = { number: cycle.number, id: cycle.id, status: cycle.status, len: Math.max(1, plannedLength(cycle)), n: n, pts: [], dayLoss: [], stats: [] };
    let sp = 0, em = 0, fl = 0;
    for (let i = 0; i < n; i++) {
      const vals = rows.filter((r) => i < r.curve.length).map((r) => r.curve[i]);
      out.pts.push(vals.length ? vals.reduce((a, b) => a + b, 0) / vals.length / 100 : null);
      const dl = rows.filter((r) => i < r.dayLoss.length).map((r) => r.dayLoss[i]);
      out.dayLoss.push(dl.length ? dl.reduce((a, b) => a + b, 0) / dl.length : 0);
      rows.forEach((r) => { const d = r.days[i]; if (!d) return; if (d.status === 'SPECIAL') sp += 1; else if (d.status === 'EMERGENCY') em += 1; else if (d.status === 'FAILED') fl += 1; });
      out.stats.push({ special: sp, emergency: em, failed: fl });
    }
    return out;
  }
  // سه منحنی: دوره‌ی جاری، دوره‌ی قبل، میانگین همه‌ی دوره‌ها
  function curveSet(state, cycle, habitId, today) {
    const all = state.cycles.filter((c) => c.status !== 'CANCELED').sort((a, b) => a.number - b.number);
    const cur = habitCurve(state, cycle, habitId, today);
    const prevCyc = all.filter((c) => c.number < cycle.number).pop() || null;
    const prev = prevCyc ? habitCurve(state, prevCyc, habitId, today) : null;
    const curves = all.map((c) => habitCurve(state, c, habitId, today)).filter(Boolean);
    const len = Math.max(cur ? cur.len : 1, prev ? prev.len : 1, curves.reduce((a, c) => Math.max(a, c.len), 1));
    const avg = [];
    for (let i = 0; i < len; i++) {
      const v = curves.filter((c) => i < c.n && c.pts[i] !== null).map((c) => c.pts[i]);
      avg.push(v.length ? v.reduce((a, b) => a + b, 0) / v.length : null);
    }
    return { len: len, current: cur, previous: prev, avg: avg, curves: curves };
  }
  // مقایسه‌ی هم‌روز: «همین روزِ دوره» در دوره‌ی جاری، قبلی و میانگین سایر دوره‌ها
  function compareAt(set) {
    const cur = set.current; if (!cur || !cur.n) return null;
    const day = cur.n;
    const at = (c, d) => { if (!c || !c.n) return null; const i = Math.min(d, c.n) - 1; return { pct: c.pts[i], special: c.stats[i].special, emergency: c.stats[i].emergency, failed: c.stats[i].failed }; };
    const others = set.curves.filter((c) => c.id !== cur.id && c.status !== 'ACTIVE');
    const ov = others.map((c) => at(c, day));
    const mean = (k) => (ov.length ? ov.reduce((a, o) => a + (o[k] || 0), 0) / ov.length : null);
    const pcts = ov.filter((o) => o.pct !== null).map((o) => o.pct);
    const full = others.map((c) => ({ number: c.number, pct: c.pts[c.n - 1] })).filter((x) => x.pct !== null);
    return {
      day: day,
      current: at(cur, day),
      previous: at(set.previous, day),
      previousFull: set.previous ? at(set.previous, set.previous.n) : null,
      avg: ov.length ? { pct: pcts.length ? pcts.reduce((a, b) => a + b, 0) / pcts.length : null, special: mean('special'), emergency: mean('emergency'), failed: mean('failed'), count: ov.length } : null,
      best: full.length ? full.reduce((a, b) => (b.pct > a.pct ? b : a)) : null,
      worst: full.length ? full.reduce((a, b) => (b.pct < a.pct ? b : a)) : null,
    };
  }
  // پیش‌بینی ساده‌ی پایان دوره: اگر ثبت منظم به همین روال ۷ روز اخیر ادامه یابد، چه امتیازی از دست می‌رود
  function projectEnd(cur) {
    if (!cur || cur.n < 7 || cur.n >= cur.len) return null;
    const last7 = cur.dayLoss.slice(-7);
    const per = last7.reduce((a, b) => a + b, 0) / last7.length;
    const R = cur.len - cur.n;
    const now = cur.pts[cur.n - 1];
    if (now === null || now === undefined) return null;
    return { final: Math.max(0, now - (per * R) / 100), recent: Math.max(0, 1 - (per * cur.len) / 100), remaining: R };
  }
  // کیفیت ثلث اول/میانی/پایانی دوره (بر پایه طول برنامه‌ریزی‌شده)
  function phaseQuality(state, cycle, habitId, today) {
    const L = Math.max(1, plannedLength(cycle));
    const parts = [{ label: 'ثلث اول', e: 0, m: 0 }, { label: 'ثلث میانی', e: 0, m: 0 }, { label: 'ثلث پایانی', e: 0, m: 0 }];
    cycleScore(state, cycle, today).rows.forEach((r) => {
      if (habitId && r.habitId !== habitId) return;
      r.days.forEach((d, i) => { const k = Math.min(2, Math.floor((i * 3) / L)); parts[k].e += d.earned - d.bonus; parts[k].m += d.max - CONFIG.SCORE.REG_BONUS; });
    });
    return parts.map((q) => ({ label: q.label, pct: ratio(q.e, q.m) }));
  }

  // مقایسه دوره‌ها (بدون دوره‌های لغوشده)، از قدیم به جدید
  function cycleComparison(state, today) {
    const list = state.cycles.filter((c) => c.status !== 'CANCELED').sort((a, b) => a.number - b.number).map((c) => {
      const sc = cycleScore(state, c, today);
      return {
        id: c.id, number: c.number, status: c.status, pct: sc.pct, earned: sc.earned, earnedBase: sc.earnedBase, maxBase: sc.maxBase,
        warnPts: sc.rows.reduce((a, r) => a + r.warnPts, 0), warnCount: sc.rows.reduce((a, r) => a + r.warnings.length, 0),
        days: sc.rows.length ? sc.rows[0].days.length : 0,
        habits: sc.rows.map((r) => ({ habitId: r.habitId, name: r.name, pct: r.pct })),
      };
    });
    list.forEach((x, i) => { x.delta = i > 0 && x.pct !== null && list[i - 1].pct !== null ? x.pct - list[i - 1].pct : null; });
    return list;
  }

  // تحلیل هر عادت روی دوره‌های داده‌شده: درصد، توزیع وضعیت‌ها، رشته‌ها، شکست‌ها و فازهای بازیابی
  function habitAnalysis(state, cycles, today) {
    const map = {};
    cycles.forEach((c) => cycleScore(state, c, today).rows.forEach((r) => {
      const o = map[r.habitId] || (map[r.habitId] = { habitId: r.habitId, name: r.name, earnedBase: 0, maxBase: 0, earned: 0, scoreSum: 0, scoreN: 0, cycles: 0, counts: { SMALL: 0, SPECIAL: 0, EMERGENCY: 0, FAILED: 0, RECOVERING: 0, RECOVERED: 0 }, days: [] });
      o.name = r.name; o.earnedBase += r.earnedBase; o.maxBase += r.maxBase; o.earned += r.earned; o.cycles += 1; if (r.score !== null) { o.scoreSum += r.score; o.scoreN += 1; }
      r.days.forEach((d) => { if (d.status) o.counts[d.status] += 1; o.days.push({ date: d.date, status: d.status }); });
    }));
    const out = Object.keys(map).map((k) => {
      const o = map[k];
      o.days.sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0));
      let run = 0, best = 0, prev = null;
      const runs = o.days.map((d) => {
        if (DONE_SET[d.status]) run = run > 0 && prev && diffDays(d.date, prev) === 1 ? run + 1 : 1; else run = 0;
        prev = d.date; if (run > best) best = run; return run;
      });
      let idx = o.days.length - 1;
      if (idx >= 0 && o.days[idx].date >= today && !o.days[idx].status) idx -= 1;
      const current = idx >= 0 && o.days[idx].date >= addDays(today, -1) ? runs[idx] : 0;
      let lastFail = null; const phases = []; let ongoing = false;
      o.days.forEach((d, i) => {
        if (d.status !== 'FAILED') return;
        lastFail = d.date;
        if (!inRecovery(state, o.habitId, addDays(d.date, 1))) return;
        let end = null;
        for (let j = i + 1; j < o.days.length; j += 1) { if (o.days[j].status === 'RECOVERED') { end = o.days[j].date; break; } if (o.days[j].status === 'FAILED') break; }
        if (end) phases.push(diffDays(end, d.date)); else ongoing = true;
      });
      return {
        habitId: o.habitId, name: o.name, cycles: o.cycles, pct: o.scoreN ? o.scoreSum / o.scoreN / 100 : null, qualityPct: ratio(o.earnedBase, o.maxBase), earned: o.earned, earnedBase: o.earnedBase, maxBase: o.maxBase,
        counts: o.counts, longestStreak: best, currentStreak: current, failures: o.counts.FAILED,
        daysSinceFail: lastFail ? Math.max(0, diffDays(today, lastFail)) : null,
        recoveryPhases: phases.length, avgRecovery: phases.length ? phases.reduce((a, b) => a + b, 0) / phases.length : null, recoveryOngoing: ongoing,
      };
    });
    out.sort((a, b) => (b.pct === null ? -1 : 0) - (a.pct === null ? -1 : 0) || (b.pct || 0) - (a.pct || 0));
    return out;
  }

  // تاریخچه هشدارها و جریمه‌ها
  function warningsHistory(state, today) {
    const cycles = []; const by = {};
    state.cycles.filter((c) => c.status !== 'CANCELED').sort((a, b) => a.number - b.number).forEach((c) => {
      const items = [];
      cycleScore(state, c, today).rows.forEach((r) => r.warnings.forEach((w) => {
        const pts = CONFIG.SCORE.WARN[w.kind] || 0;
        items.push({ habitId: w.habitId, name: w.name, title: w.title, level: w.level, count: w.count, pts: pts });
        const o = by[w.habitId] || (by[w.habitId] = { habitId: w.habitId, name: w.name, count: 0, red: 0, yellow: 0, pts: 0 });
        o.count += 1; o.pts += pts; if (w.level === 'red') o.red += 1; else o.yellow += 1;
      }));
      cycles.push({ id: c.id, number: c.number, items: items, total: items.reduce((a, x) => a + x.pts, 0) });
    });
    return { cycles: cycles, byHabit: Object.keys(by).map((k) => by[k]).sort((a, b) => a.pts - b.pts) };
  }

  // جمله‌های خودکار بر پایه قواعد ساده
  function analysisInsights(state, cycle, today) {
    const out = [];
    const rsn = reasonStats(state, [cycle]);
    if (rsn.total >= 3) out.push('شایع‌ترین دلیل در این دوره «' + rsn.list[0].reason + '» بود (' + fa(rsn.list[0].count) + ' از ' + fa(rsn.total) + ' مورد).');
    const sc = cycleScore(state, cycle, today);
    const wq = weekdayQuality(state, [cycle], null, today).filter((o) => o.pct !== null && o.days >= 2);
    if (wq.length >= 2) {
      const lo = wq.reduce((a, b) => (b.pct < a.pct ? b : a)), hi = wq.reduce((a, b) => (b.pct > a.pct ? b : a));
      if (hi.pct - lo.pct >= 0.15) out.push('ضعیف‌ترین روز هفته در این دوره «' + lo.label + '» بود (' + fa(Math.round(lo.pct * 100)) + '٪ در ' + fa(lo.days) + ' روز) و بهترین «' + hi.label + '» (' + fa(Math.round(hi.pct * 100)) + '٪).');
    }
    const ph = phaseQuality(state, cycle, null, today);
    if (ph[0].pct !== null) {
      const later = ph.slice(1).filter((x) => x.pct !== null);
      if (later.length) {
        const worst = later.reduce((a, b) => (b.pct < a.pct ? b : a)), best = later.reduce((a, b) => (b.pct > a.pct ? b : a));
        if (ph[0].pct - worst.pct >= 0.15) out.push('بعد از ' + ph[0].label + ' افت کرده‌ای: کیفیت از ' + fa(Math.round(ph[0].pct * 100)) + '٪ به ' + fa(Math.round(worst.pct * 100)) + '٪ در ' + worst.label + ' رسید.');
        else if (best.pct - ph[0].pct >= 0.15) out.push('در ادامه دوره بهتر شده‌ای: از ' + fa(Math.round(ph[0].pct * 100)) + '٪ در ' + ph[0].label + ' به ' + fa(Math.round(best.pct * 100)) + '٪ در ' + best.label + '.');
      }
    }
    const cmp = cycleComparison(state, today); const me = cmp.find((x) => x.id === cycle.id);
    if (me && me.delta !== null) {
      const d = Math.round(me.delta * 100);
      out.push(Math.abs(d) < 2 ? 'درصد این دوره تقریباً برابر دوره قبل است.' : 'نسبت به دوره قبل ' + fa(Math.abs(d)) + ' واحد درصد ' + (d > 0 ? 'بهتر' : 'بدتر') + ' شده‌ای.');
    }
    if (sc.sameDayRate !== null && sc.loggedLive >= 5 && sc.sameDayRate < 0.8) out.push('فقط ' + fa(Math.round(sc.sameDayRate * 100)) + '٪ ثبت‌ها همان روز انجام شده؛ ثبت دیرهنگام امتیاز نمی‌گیرد.');
    const ha = habitAnalysis(state, [cycle], today).filter((x) => x.longestStreak > 0).sort((a, b) => b.longestStreak - a.longestStreak);
    if (ha.length) out.push('بلندترین رشته انجام: «' + ha[0].name + '» با ' + fa(ha[0].longestStreak) + ' روز پیاپی.');
    const reds = sc.rows.filter((r) => r.warnings.some((w) => w.level === 'red'));
    if (reds.length) out.push('هشدار قرمز: ' + reds.map((r) => '«' + r.name + '»').join('، ') + '.');
    return out;
  }

  // خروجی CSV همه ثبت‌ها (با BOM برای باز شدن درست فارسی در اکسل)
  function logsCSV(state) {
    const q = (v) => '"' + String(v).replace(/"/g, '""') + '"';
    const rows = [['تاریخ شمسی', 'تاریخ میلادی', 'عادت', 'وضعیت', 'دوره', 'ثبت هم‌روز', 'دلیل', 'یادداشت']];
    state.logs.slice().sort((a, b) => (a.date === b.date ? (a.habitId < b.habitId ? -1 : 1) : a.date < b.date ? -1 : 1)).forEach((l) => {
      const h = habitById(state, l.habitId); const j = toJalali(l.date);
      const cyc = state.cycles.find((c) => c.status !== 'CANCELED' && l.date >= c.startDate && l.date <= effectiveEnd(c) && c.goals.some((g) => g.habitId === l.habitId));
      const same = cyc && isPaperDay(cyc, l.date) ? 'کاغذی' : (logOnTime(l) ? 'بله' : 'خیر');
      rows.push([j.jy + '/' + (j.jm < 10 ? '0' : '') + j.jm + '/' + (j.jd < 10 ? '0' : '') + j.jd, l.date, h ? h.name : '', CONFIG.STATUS[l.status] ? CONFIG.STATUS[l.status].label : l.status, cyc ? cyc.number : '', same, l.reason || '', l.note || '']);
    });
    return '\uFEFF' + rows.map((r) => r.map(q).join(',')).join('\r\n');
  }

  function cycleStats(state, cycle, today) {
    const end = effectiveEnd(cycle);
    const total = Math.max(0, diffDays(end, cycle.startDate) + 1);
    let elapsed = total;
    if (cycle.status === 'ACTIVE') elapsed = Math.min(Math.max(diffDays(today, cycle.startDate) + 1, 0), total);
    const goals = cycle.status === 'ACTIVE'
      ? cycle.goals.filter((g) => { const h = habitById(state, g.habitId); return h && h.active; })
      : cycle.goals;
    const rows = goals.map((g) => {
      const counts = { SMALL: 0, SPECIAL: 0, EMERGENCY: 0, FAILED: 0, RECOVERING: 0, RECOVERED: 0 };
      state.logs.forEach((l) => {
        if (l.habitId === g.habitId && l.date >= cycle.startDate && l.date <= end) counts[l.status] += 1;
      });
      const logged = counts.SMALL + counts.SPECIAL + counts.EMERGENCY + counts.FAILED + counts.RECOVERING + counts.RECOVERED;
      const done = counts.SMALL + counts.SPECIAL + counts.EMERGENCY;
      return {
        habitId: g.habitId, name: g.name, level: g.level, counts: counts, logged: logged, done: done,
        unlogged: Math.max(0, elapsed - logged), pct: elapsed > 0 ? done / elapsed : null,
      };
    });
    const sumDone = rows.reduce((a, r) => a + r.done, 0);
    return {
      total: total, elapsed: elapsed, remaining: cycle.status === 'ACTIVE' ? Math.max(0, total - elapsed) : 0,
      start: cycle.startDate, end: end, rows: rows,
      overall: rows.length && elapsed > 0 ? sumDone / (rows.length * elapsed) : null,
    };
  }

  /* ====================== زنجیره عادت (v1.5.0) ===================== */
  function isTime(v) { return typeof v === 'string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(v); }
  function chainById(state, id) { return (state.chains || []).find((c) => c.id === id) || null; }
  function chainsUnlocked(state) { return proUnlocked(state) && !state.settings.chainsOff; }
  function stepOwner(state, stepId) {
    for (let i = 0; i < state.chains.length; i++) { const t = state.chains[i].steps.find((x) => x.id === stepId); if (t) return { chain: state.chains[i], step: t }; }
    return null;
  }
  function removeHabitSteps(state, habitId) {
    const gone = new Set();
    state.chains.forEach((c) => { c.steps = c.steps.filter((t) => { if (t.habitId === habitId) { gone.add(t.id); return false; } return true; }); });
    state.chainDone = state.chainDone.filter((d) => !gone.has(d.stepId));
  }
  function addChain(state, name, time) {
    const n = String(name || '').trim();
    if (!n) throw new Error('نام زنجیره را وارد کن.');
    if (n.length > 60) throw new Error('نام زنجیره خیلی بلند است.');
    if (state.chains.some((c) => c.name.toLowerCase() === n.toLowerCase())) throw new Error('زنجیره‌ای با این نام وجود دارد.');
    if (time && !isTime(time)) throw new Error('ساعت را به شکل ۰۵:۳۰ وارد کن.');
    const c = { id: uuid(), name: n, active: true, time: time || '', createdAt: new Date().toISOString(), steps: [] };
    state.chains.push(c);
    return c;
  }
  function renameChain(state, id, name, time) {
    const c = chainById(state, id); if (!c) throw new Error('زنجیره پیدا نشد.');
    const n = String(name || '').trim();
    if (!n) throw new Error('نام زنجیره را وارد کن.');
    if (state.chains.some((x) => x.id !== id && x.name.toLowerCase() === n.toLowerCase())) throw new Error('زنجیره‌ای با این نام وجود دارد.');
    if (time !== undefined) { if (time && !isTime(time)) throw new Error('ساعت را به شکل ۰۵:۳۰ وارد کن.'); c.time = time || ''; }
    c.name = n.slice(0, 60); return c;
  }
  function deleteChain(state, id) {
    const i = state.chains.findIndex((c) => c.id === id); if (i < 0) throw new Error('زنجیره پیدا نشد.');
    const ids = new Set(state.chains[i].steps.map((t) => t.id));
    state.chains.splice(i, 1);
    state.chainDone = state.chainDone.filter((d) => !ids.has(d.stepId));
  }
  function addStep(state, chainId, habitId, label, amountIn, microId) {
    const c = chainById(state, chainId); if (!c) throw new Error('زنجیره پیدا نشد.');
    const hb = habitById(state, habitId); if (!hb) throw new Error('عادت پیدا نشد.');
    if (hb.negative) throw new Error('عادت‌های سلبی در زنجیره نمی‌آیند و جدا ثبت می‌شوند.');
    const hasM = !!(hb.micros && hb.micros.length);
    if (hasM && !microId) throw new Error('این عادت ریزلقمه دارد؛ یک ریزلقمه را برای مرحله انتخاب کن.');
    if (microId && !(hasM && hb.micros.some((m) => m.id === microId))) throw new Error('ریزلقمه پیدا نشد.');
    if (microId && c.steps.some((t) => t.microId === microId)) throw new Error('این ریزلقمه قبلاً در زنجیره هست.');
    const lab = microId ? '' : String(label || '').trim().slice(0, 120);
    if (!microId && c.steps.some((t) => t.habitId === habitId && !t.microId && t.label === lab)) throw new Error('این مرحله قبلاً در زنجیره هست.');
    let amt = null;
    if (hb.hasUnit && !microId) {
      amt = parseNum(amountIn);
      if (amt === null || !(amt > 0) || amt > 1000000) throw new Error('مقدار این مرحله را (فقط عدد) وارد کن.');
    }
    const t = { id: uuid(), habitId: habitId, microId: microId || '', label: lab, amount: amt };
    c.steps.push(t); return t;
  }
  function removeStep(state, chainId, stepId) {
    const c = chainById(state, chainId); if (!c) throw new Error('زنجیره پیدا نشد.');
    c.steps = c.steps.filter((t) => t.id !== stepId);
    state.chainDone = state.chainDone.filter((d) => d.stepId !== stepId);
  }
  function moveStep(state, chainId, stepId, dir) {
    const c = chainById(state, chainId); if (!c) throw new Error('زنجیره پیدا نشد.');
    const i = c.steps.findIndex((t) => t.id === stepId), j = i + dir;
    if (i < 0 || j < 0 || j >= c.steps.length) return;
    const t = c.steps[i]; c.steps[i] = c.steps[j]; c.steps[j] = t;
  }
  function stepDone(state, date, stepId) { const o = stepOwner(state, stepId); if (o && o.step.microId) return microIsDone(state, date, o.step.microId); return state.chainDone.some((d) => d.date === date && d.stepId === stepId); }
  /* ====================== ریزلقمه (v2.8.0) ===================== */
  function cleanMicros(a) {
    const out = [], seen = new Set(), names = new Set();
    (Array.isArray(a) ? a : []).forEach((m) => {
      if (!m || typeof m.name !== 'string') return;
      const name = m.name.trim().slice(0, 60) || ('ریزلقمه ' + fa(out.length + 1));
      if (!name || names.has(name.toLowerCase())) return;
      const id = typeof m.id === 'string' && m.id && !seen.has(m.id) ? m.id : uuid();
      seen.add(id); names.add(name.toLowerCase());
      out.push({ id: id, name: name, amount: typeof m.amount === 'string' ? m.amount.trim().slice(0, 30) : '' });
    });
    return out.slice(0, 12);
  }
  function microSummary(h) { return h.micros.map((m) => m.name + (m.amount ? ' (' + m.amount + ')' : '')).join('، ').slice(0, 300); }
  function applyMicros(state, h, list) {
    if (list === undefined) return;
    const next = cleanMicros(list);
    if (next.length && state.chains.some((c) => c.steps.some((t) => t.habitId === h.id && !t.microId))) throw new Error('این عادت در یک زنجیره مرحله‌ی «کل عادت» دارد؛ اول آن مرحله را از زنجیره بردار.');
    const keep = new Set(next.map((m) => m.id));
    const gone = (h.micros || []).filter((m) => !keep.has(m.id)).map((m) => m.id);
    if (gone.length) {
      state.chains.forEach((c) => { c.steps = c.steps.filter((t) => gone.indexOf(t.microId) < 0); });
    }
    h.micros = next;
  }
  function microIsDone(state, date, id) { return state.microDone.some((d) => d.date === date && d.microId === id); }
  function setMicroRaw(state, date, id, done) {
    const i = state.microDone.findIndex((d) => d.date === date && d.microId === id);
    if (done && i < 0) state.microDone.push({ date: date, microId: id });
    if (!done && i >= 0) state.microDone.splice(i, 1);
  }
  function setMicroDone(state, date, id, done, today) {
    const hb = state.habits.find((x) => x.micros && x.micros.some((m) => m.id === id));
    if (!hb) throw new Error('ریزلقمه پیدا نشد.');
    if (!isISO(date)) throw new Error('تاریخ نامعتبر است.');
    setMicroRaw(state, date, id, done);
    return syncChainHabit(state, date, hb.id, today);
  }
  // همه ← کوچک؛ حداقل نصف و کمتر از همه ← ویژه؛ کمتر از نصف ولی دست‌کم یکی ← اضطراری
  function microTotal(state, date, hb) {
    const n = hb.micros.length, k = hb.micros.filter((m) => microIsDone(state, date, m.id)).length;
    let status = k === n ? 'SMALL' : k * 2 >= n ? 'SPECIAL' : k >= 1 ? 'EMERGENCY' : null;
    if (status === 'EMERGENCY' && hb.noEmergency) status = null;
    return { unit: false, micro: true, total: k, planned: n, status: status };
  }
  function chainProgress(state, date, chain) {
    const done = chain.steps.filter((t) => stepDone(state, date, t.id)).length;
    return { done: done, total: chain.steps.length, complete: chain.steps.length > 0 && done === chain.steps.length };
  }
  // همه‌ی بخش‌های یک عادت در همه‌ی زنجیره‌های فعال
  function habitSteps(state, habitId) {
    const out = [];
    state.chains.forEach((c) => { if (c.active) c.steps.forEach((t) => { if (t.habitId === habitId) out.push(t); }); });
    return out;
  }
  function habitChainComplete(state, date, habitId) {
    const st = habitSteps(state, habitId);
    return st.length > 0 && st.every((t) => stepDone(state, date, t.id));
  }
  // هماهنگ‌کردن ثبت روزانه‌ی عادت با مرحله‌های زنجیره: وقتی همه‌ی بخش‌ها تیک خورد، مستقیم «لقمه کوچک» ثبت می‌شود (نه بر اساس مقدار انجام‌شده).
  // اگر کامل نشد، چیزی ثبت نمی‌شود تا کاربر خودش وارد کند.
  // ثبت‌های دستی کاربر هیچ‌وقت دست نمی‌خورند؛ فقط ثبت‌هایی که خودِ زنجیره ساخته (viaChain) پاک می‌شوند.
  // مجموع عددِ مرحله‌های انجام‌شده‌ی یک عادتِ دارای واحد و لقمه‌ای که با آن می‌خورد (کوچک، ویژه، اضطراری یا هیچ)
  function habitChainTotal(state, date, habitId) {
    const hb = habitById(state, habitId); if (!hb) return null; if (hb.micros && hb.micros.length) return microTotal(state, date, hb);
    const steps = habitSteps(state, habitId);
    if (!steps.length) return null;
    if (!hb.hasUnit) {
      const all = steps.every((t) => stepDone(state, date, t.id));
      return { unit: false, total: null, status: all ? 'SMALL' : null, planned: null };
    }
    const total = steps.reduce((a, t) => a + (stepDone(state, date, t.id) ? (t.amount || 0) : 0), 0);
    const planned = steps.reduce((a, t) => a + (t.amount || 0), 0);
    const cyc = activeCycle(state);
    const g = (cyc && cyc.goals.find((x) => x.habitId === habitId)) || hb;
    const num = (v) => (typeof v === 'number' && Number.isFinite(v) ? v : null);
    const s = num(g.small), p = num(g.special), e = g.noEmergency ? null : num(g.emergency);
    let status = null;
    if (s !== null && total >= s) status = 'SMALL';
    else if (p !== null && total >= p) status = 'SPECIAL';
    else if (e !== null && total >= e) status = 'EMERGENCY';
    return { unit: true, total: total, planned: planned, status: status };
  }
  // اگر همه‌ی مرحله‌های یک عادت دارای واحد در زنجیره‌ها انجام شود (به‌علاوه‌ی extra برای مرحله‌ای که هنوز افزوده نشده)،
  // مجموع عددها به کدام لقمه می‌رسد؟ short=true یعنی به لقمه‌ی کوچک نمی‌رسد (هشدار توصیه‌ای، نه مانع).
  function chainPlanReach(state, habitId, extra) {
    const hb = habitById(state, habitId);
    if (!hb || !hb.hasUnit || hb.negative || (hb.micros && hb.micros.length)) return null;
    const add = typeof extra === 'number' && Number.isFinite(extra) && extra > 0 ? extra : 0;
    const steps = habitSteps(state, habitId);
    if (!steps.length && !add) return null;
    const total = steps.reduce((a, t) => a + (t.amount || 0), 0) + add;
    const cyc = activeCycle(state);
    const g = (cyc && cyc.goals.find((x) => x.habitId === habitId)) || hb;
    const num = (v) => (typeof v === 'number' && Number.isFinite(v) ? v : null);
    const sm = num(g.small), sp = num(g.special), em = g.noEmergency ? null : num(g.emergency);
    let reach = null;
    if (sm !== null && total >= sm) reach = 'SMALL';
    else if (sp !== null && total >= sp) reach = 'SPECIAL';
    else if (em !== null && total >= em) reach = 'EMERGENCY';
    return { habitId: habitId, name: hb.name, unit: hb.unit || '', total: total, small: sm, special: sp, emergency: em, reach: reach, short: sm !== null && reach !== 'SMALL' };
  }
  function chainPlanGaps(state) {
    const ids = [];
    (state.chains || []).forEach((c) => c.steps.forEach((t) => { if (ids.indexOf(t.habitId) < 0) ids.push(t.habitId); }));
    return ids.map((id) => chainPlanReach(state, id, 0)).filter((r) => r && r.short);
  }
  // هماهنگ‌کردن ثبت روزانه‌ی عادت با مرحله‌های زنجیره.
  // بدون واحد: همه‌ی بخش‌ها تیک خورد → لقمه کوچک. دارای واحد: مجموع عددهای انجام‌شده با لقمه‌ها سنجیده می‌شود.
  // ثبت‌های دستی کاربر هیچ‌وقت دست نمی‌خورند؛ فقط ثبت‌هایی که خودِ زنجیره ساخته (viaChain) تغییر می‌کنند یا پاک می‌شوند.
  function syncChainHabit(state, date, habitId, today) {
    const l = getLog(state, date, habitId);
    const r = habitChainTotal(state, date, habitId);
    if (r && r.status) {
      if (l && !l.viaChain) return 'manual';
      try { const nl = setLog(state, { date: date, habitId: habitId, status: r.status }, today); nl.viaChain = true; return 'logged'; } catch (e) { return 'skipped'; }
    }
    if (l && l.viaChain) { clearLog(state, date, habitId); return 'cleared'; }
    return 'none';
  }
  // عادت‌هایی از زنجیره‌ها که در این روز انجام نشده‌اند (برای کارت هشدار)
  function chainGaps(state, date) {
    const out = [];
    state.chains.forEach((c) => {
      if (!c.active || !c.steps.length) return;
      const miss = c.steps.filter((t) => !stepDone(state, date, t.id));
      if (miss.length) out.push({ chain: c, steps: miss });
    });
    return out;
  }
  function setStepDone(state, date, stepId, done, today) {
    const o = stepOwner(state, stepId); if (!o) throw new Error('مرحله پیدا نشد.');
    if (o.step.microId) { setMicroRaw(state, date, o.step.microId, done); return syncChainHabit(state, date, o.step.habitId, today); }
    const i = state.chainDone.findIndex((d) => d.date === date && d.stepId === stepId);
    if (done && i < 0) state.chainDone.push({ date: date, stepId: stepId });
    if (!done && i >= 0) state.chainDone.splice(i, 1);
    return syncChainHabit(state, date, o.step.habitId, today);
  }
  // یک لمس: همه‌ی مرحله‌های زنجیره انجام شد (statusByHabit اختیاری)
  function completeChain(state, date, chainId, today) {
    const c = chainById(state, chainId); if (!c) throw new Error('زنجیره پیدا نشد.');
    c.steps.forEach((t) => { if (!stepDone(state, date, t.id)) { if (t.microId) setMicroRaw(state, date, t.microId, true); else state.chainDone.push({ date: date, stepId: t.id }); } });
    const res = {};
    c.steps.forEach((t) => { res[t.habitId] = syncChainHabit(state, date, t.habitId, today); });
    return res;
  }
  function resetChain(state, date, chainId, today) {
    const c = chainById(state, chainId); if (!c) throw new Error('زنجیره پیدا نشد.');
    const ids = new Set(c.steps.map((t) => t.id));
    state.chainDone = state.chainDone.filter((d) => !(d.date === date && ids.has(d.stepId)));
    c.steps.forEach((t) => { if (t.microId) setMicroRaw(state, date, t.microId, false); });
    c.steps.forEach((t) => syncChainHabit(state, date, t.habitId, today));
  }
  function moveChain(state, id, dir) {
    const i = state.chains.findIndex((c) => c.id === id), j = i + dir;
    if (i < 0 || j < 0 || j >= state.chains.length) return;
    const t = state.chains[i]; state.chains[i] = state.chains[j]; state.chains[j] = t;
  }
  // فهرست زنجیره‌ها به ترتیب انتخابی (دستی = ترتیب آرایه، ساعت، الفبا، زمان ساخت)
  function sortedChains(state, mode, list) {
    const base = (list || state.chains).map((c, i) => ({ c: c, i: i }));
    const m = mode || state.settings.chainSort || 'manual';
    const idx = (x) => state.chains.indexOf(x.c);
    if (m === 'time') base.sort((a, b) => ((a.c.time || '99:99') < (b.c.time || '99:99') ? -1 : (a.c.time || '99:99') > (b.c.time || '99:99') ? 1 : idx(a) - idx(b)));
    else if (m === 'alpha') base.sort((a, b) => a.c.name.localeCompare(b.c.name, 'fa') || idx(a) - idx(b));
    else if (m === 'created') base.sort((a, b) => ((a.c.createdAt || '') < (b.c.createdAt || '') ? -1 : (a.c.createdAt || '') > (b.c.createdAt || '') ? 1 : idx(a) - idx(b)));
    return base.map((x) => x.c);
  }
  // گروه ترتیب عادت در تب «عادت‌های تکی»: ۰ ثبت‌نشده، ۱ ویژه/اضطراری از زنجیره، ۲ ثبت دستی غیرکوچک، ۳ لقمه کوچک (دستی یا زنجیره)
  function todayGroup(state, date, habitId) {
    const l = getLog(state, date, habitId);
    if (!l) return 0;
    if (l.status === 'SMALL') return 3;
    if (l.viaChain) return 1;
    return 2;
  }

  // آمار زنجیره‌ها در یک دوره: از روزی که زنجیره ساخته شده (یا اولین تیک آن) تا امروز/پایان دوره
  function chainStats(state, cyc, today) {
    const end = effectiveEnd ? effectiveEnd(cyc) : plannedEnd(cyc);
    const last = cyc.status === 'ACTIVE' && today < end ? today : end;
    const out = [];
    state.chains.forEach((ch) => {
      if (!ch.steps.length) return;
      const ids = new Set(ch.steps.map((t) => t.id));
      const dones = state.chainDone.filter((d) => ids.has(d.stepId) && d.date >= cyc.startDate && d.date <= last);
      let from = ch.createdAt ? ch.createdAt.slice(0, 10) : '';
      const firstDone = dones.reduce((m, d) => (!m || d.date < m ? d.date : m), '');
      if (!from || (firstDone && firstDone < from)) from = firstDone || from;
      if (!from) return;
      if (from < cyc.startDate) from = cyc.startDate;
      if (from > last) return;
      const paperUntil = cyc.paper ? cyc.paper.until : null;
      let days = 0, complete = 0;
      const per = {}; ch.steps.forEach((t) => { per[t.id] = 0; });
      for (let d = from; d <= last; d = addDays(d, 1)) {
        if (paperUntil && d <= paperUntil) continue;
        days += 1;
        let all = true;
        ch.steps.forEach((t) => { if (stepDone(state, d, t.id)) per[t.id] += 1; else all = false; });
        if (all) complete += 1;
      }
      if (!days) return;
      const steps = ch.steps.map((t) => ({ step: t, done: per[t.id] }));
      const weakest = ch.steps.length > 1 && days >= 3 ? steps.slice().sort((a, b) => a.done - b.done)[0] : null;
      out.push({ chain: ch, days: days, complete: complete, rate: complete / days, steps: steps, weakest: weakest && weakest.done < days ? weakest : null });
    });
    return out;
  }

  function chainsWithoutMalake(state) {
    return state.chains.filter((c) => c.steps.length && !c.steps.some((t) => { const h = habitById(state, t.habitId); return h && h.malake; }));
  }

  /* ========================= Backup ========================== */
  // مجموع کنترلی ساده (cyrb53) برای تشخیص فایل آسیب‌دیده
  function checksum(str) {
    let h1 = 0xdeadbeef, h2 = 0x41c6ce57;
    for (let i = 0; i < str.length; i++) { const ch = str.charCodeAt(i); h1 = Math.imul(h1 ^ ch, 2654435761); h2 = Math.imul(h2 ^ ch, 1597334677); }
    h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
    h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
    return (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(16);
  }
  function exportJSON(state) {
    return JSON.stringify({ app: 'loqme', exportedAt: nowISO(), sum: checksum(JSON.stringify(state)), data: state }, null, 1);
  }
  // نام قدیمی فقط برای خواندن پشتیبان‌ها و داده‌ی نسخه‌های قبلی
  const OLD_APPS = ['loqme', 'lugh' + 'meh'];
  function importJSON(text) {
    let o;
    try { o = JSON.parse(text); } catch (e) { throw new Error('این متن یا فایل، پشتیبان معتبری نیست. فایل پشتیبانِ خودِ برنامه (با پسوند json) را انتخاب کن.'); }
    const data = o && OLD_APPS.indexOf(o.app) >= 0 ? o.data : o;
    if (o && OLD_APPS.indexOf(o.app) >= 0 && typeof o.sum === 'string' && o.sum !== checksum(JSON.stringify(data))) {
      throw new Error('این فایل پشتیبان آسیب دیده است (مجموع کنترلی نمی‌خواند). از پشتیبان دیگری استفاده کن. اگر فایل را دستی ویرایش کرده‌ای، خط «sum» را از آن پاک کن.');
    }
    try { return normalizeState(data); } catch (e) {
      throw new Error((e && e.message ? String(e.message).replace(/\.$/, '') : 'فایل خوانده نشد') + '. این فایل بازیابی نشد و داده‌ی فعلی‌ات دست‌نخورده ماند؛ فایل پشتیبان دیگری را امتحان کن.');
    }
  }

  /* ========================= ادغام پشتیبان (v2.9.0) ========================= */
  // زمان ثبت: آخرین تغییر (updatedAt) یا، اگر نبود، زمان ساخت (createdAt)؛ بدون هیچ‌کدام ← null
  function logStamp(l) {
    const t = Date.parse((l && (l.updatedAt || l.createdAt)) || '');
    return Number.isFinite(t) ? t : null;
  }
  // قانون: برای هر روز و عادت، ثبت جدیدتر می‌ماند. اگر فقط یکی زمان دارد همان برنده است (قطعاً جدیدتر)،
  // اگر هیچ‌کدام زمان ندارد ثبت همین گوشی می‌ماند.
  function mergePlan(state, other) {
    const items = []; let same = 0, keptCurrent = 0, skippedHabit = 0, replaced = 0, added = 0;
    const habitIds = new Set(state.habits.map((x) => x.id));
    other.logs.forEach((o) => {
      if (!habitIds.has(o.habitId)) { skippedHabit++; return; }
      const cur = getLog(state, o.date, o.habitId);
      const hb = habitById(state, o.habitId);
      if (!cur) { items.push({ kind: 'add', date: o.date, habitId: o.habitId, name: hb.name, to: o.status, incoming: o }); added++; return; }
      if (cur.status === o.status) { same++; return; }
      const a = logStamp(cur), b = logStamp(o);
      const takeIncoming = b !== null && (a === null || b > a);
      if (takeIncoming) { items.push({ kind: 'replace', date: o.date, habitId: o.habitId, name: hb.name, from: cur.status, to: o.status, incoming: o }); replaced++; }
      else keptCurrent++;
    });
    const stepIds = new Set(); state.chains.forEach((c) => c.steps.forEach((t) => stepIds.add(t.id)));
    const microIds = new Set(); state.habits.forEach((x) => (x.micros || []).forEach((m) => microIds.add(m.id)));
    const newMicro = other.microDone.filter((d) => microIds.has(d.microId) && !microIsDone(state, d.date, d.microId));
    const newChain = other.chainDone.filter((d) => stepIds.has(d.stepId) && !state.chainDone.some((x) => x.date === d.date && x.stepId === d.stepId));
    items.sort((x, y) => (x.date < y.date ? 1 : x.date > y.date ? -1 : 0));
    return { items: items, added: added, replaced: replaced, same: same, keptCurrent: keptCurrent, skippedHabit: skippedHabit, microDone: newMicro, chainDone: newChain,
      empty: !items.length && !newMicro.length && !newChain.length };
  }
  function applyMerge(state, plan) {
    plan.items.forEach((it) => {
      const o = it.incoming;
      let l = getLog(state, o.date, o.habitId);
      if (!l) { l = { id: uuid(), date: o.date, habitId: o.habitId }; state.logs.push(l); dropLogIndex(state); }
      l.status = o.status; l.note = o.note || ''; l.createdAt = o.createdAt || l.createdAt || nowISO(); l.updatedAt = o.updatedAt || '';
      l.recovery = o.recovery === true; l.reason = o.reason || ''; l.reasonPending = o.reasonPending === true; l.viaChain = o.viaChain === true;
      l.prevCycleCount = null; // شمارنده‌های عادت ادغام نمی‌شوند؛ بازگرداندن شکست نباید به آن‌ها دست بزند
    });
    plan.microDone.forEach((d) => { if (!microIsDone(state, d.date, d.microId)) state.microDone.push({ date: d.date, microId: d.microId }); });
    plan.chainDone.forEach((d) => { if (!state.chainDone.some((x) => x.date === d.date && x.stepId === d.stepId)) state.chainDone.push({ date: d.date, stepId: d.stepId }); });
    return state;
  }
  // پشتیبان برای ادغام: ثبت‌هایی که در فایل اصلاً زمان نداشته‌اند «بدون زمان» می‌مانند (نه «همین الان»)
  function importForMerge(text) {
    const st = importJSON(text);
    let o; try { o = JSON.parse(text); } catch (e) { o = {}; }
    const raw = o && OLD_APPS.indexOf(o.app) >= 0 ? o.data : o;
    const rl = raw && Array.isArray(raw.logs) ? raw.logs : [];
    st.logs.forEach((l, i) => { const r = rl[i]; if (r && !r.createdAt && !r.updatedAt) { l.createdAt = ''; l.updatedAt = ''; } });
    return st;
  }
  function summarize(state) {
    return { habits: state.habits.length, cycles: state.cycles.length, logs: state.logs.length };
  }

  return {
    CONFIG: CONFIG, MS_DAY: MS_DAY, habitCurve: habitCurve, curveSet: curveSet, compareAt: compareAt, projectEnd: projectEnd, habitScore: habitScore, analysisBlocks: analysisBlocks, isBlockExempt: isBlockExempt, blockOpenDay: blockOpenDay, elapsedDays: elapsedDays, tenDayAnalysis: tenDayAnalysis, analysisOverview: analysisOverview, setAnalysisDone: setAnalysisDone, pendingAnalyses: pendingAnalyses, PART_LABEL: PART_LABEL,
    isISO: isISO, addDays: addDays, diffDays: diffDays, todayISO: todayISO, weekdayIndex: weekdayIndex,
    toJalali: toJalali, fromJalali: fromJalali, jalaliMonthLength: jalaliMonthLength, isJalaliLeap: isJalaliLeap, formatJalali: formatJalali, fa: fa, fmtNum: fmtNum,
    JALALI_MONTHS: JALALI_MONTHS, WEEKDAYS: WEEKDAYS,
    uuid: uuid, newState: newState, normalizeState: normalizeState, parseNum: parseNum,
    habitById: habitById, activeHabits: activeHabits, habitLevel: habitLevel, proUnlocked: proUnlocked,
    addHabit: addHabit, updateHabit: updateHabit, setHabitActive: setHabitActive,
    activeCycle: activeCycle, latestCycle: latestCycle, plannedLength: plannedLength, plannedEnd: plannedEnd,
    effectiveEnd: effectiveEnd, nextCycleNumber: nextCycleNumber, firstFreeDate: firstFreeDate,
    startCycle: startCycle, addPaperCycle: addPaperCycle, addHabitToPaperCycle: addHabitToPaperCycle, setPaperStatus: setPaperStatus, isPaperDay: isPaperDay, isPaperDate: isPaperDate, extendCycle: extendCycle, closeCycle: closeCycle, reopenableCycle: reopenableCycle, reopenCycle: reopenCycle, updateCycle: updateCycle, orphanedLogCount: orphanedLogCount, deleteCycle: deleteCycle, deleteHabit: deleteHabit, cycleLogsToDelete: cycleLogsToDelete,
    STAGES: STAGES, setStage: setStage, previousCycle: previousCycle, blockReasons: blockReasons, startOptions: startOptions,
    chainStats: chainStats, moveChain: moveChain, sortedChains: sortedChains, todayGroup: todayGroup, isTime: isTime, habitChainTotal: habitChainTotal, chainGaps: chainGaps, chainPlanReach: chainPlanReach, chainPlanGaps: chainPlanGaps, chainById: chainById, chainsUnlocked: chainsUnlocked, addChain: addChain, renameChain: renameChain, deleteChain: deleteChain, addStep: addStep, removeStep: removeStep, moveStep: moveStep, stepDone: stepDone, chainProgress: chainProgress, habitSteps: habitSteps, habitChainComplete: habitChainComplete, setStepDone: setStepDone, completeChain: completeChain, resetChain: resetChain, chainsWithoutMalake: chainsWithoutMalake,
    getLog: getLog, setLog: setLog, microIsDone: microIsDone, setMicroDone: setMicroDone, inRecovery: inRecovery, clearLog: clearLog, setNote: setNote, dayProgress: dayProgress,
    cycleStats: cycleStats, logOnTime: logOnTime, cycleScore: cycleScore, needsReason: needsReason, setReason: setReason, pendingReasons: pendingReasons, setReasons: setReasons, reasonStats: reasonStats, phaseQuality: phaseQuality, cycleComparison: cycleComparison, habitAnalysis: habitAnalysis, warningsHistory: warningsHistory, analysisInsights: analysisInsights, logsCSV: logsCSV, weekdayQuality: weekdayQuality, weeklyTrend: weeklyTrend, cycleWarnings: cycleWarnings, exportJSON: exportJSON, importJSON: importJSON, summarize: summarize, importForMerge: importForMerge, mergePlan: mergePlan, applyMerge: applyMerge, logStamp: logStamp,
  };
});

