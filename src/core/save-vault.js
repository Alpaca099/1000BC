/* =========================================================================
   Resilient Local Save Vault (localStorage + IndexedDB + Compact Save Code)
   =========================================================================
   1. Mirrors every localStorage save asynchronously to IndexedDB ('latest'
      + 'prev' snapshot) so accidental cache clears or JSON corruption can
      auto-recover transparently on startup.
   2. Requests navigator.storage.persist() to reduce OS/browser eviction risk.
   3. Encodes/decodes compact mobile-friendly Save Codes (gzip + URL-safe
      Base64, with automatic uncompressed Base64 and raw JSON fallback).
   4. Tracks backup timestamps and detects fragile in-app WebViews (WeChat,
      Xiaohongshu, QQ, Douyin, Weibo) for tailored backup reminders.
   ========================================================================= */

const SaveVault = (() => {
  const DB_NAME = '1000bc-vault';
  const DB_STORE = 'saves';
  const BACKUP_META_KEY = 'archive-backup-meta';
  const RESTORED_FLAG = '1000bc-vault-restored';
  const CODE_GZIP_PREFIX = '1000BC1:';
  const CODE_RAW_PREFIX = '1000BC0:';

  const ua = navigator.userAgent || '';
  const isInAppWebView = /MicroMessenger|QQ\/|XiaoHongShu|xhs|Weibo|ByteLocale|aweme|BytedanceWebview|DingTalk|AlipayClient/i.test(ua);
  const isIOS = /iPhone|iPad|iPod/i.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);

  let dbPromise = null;
  let idbAvailable = typeof indexedDB !== 'undefined';
  let persistentGranted = null;
  let mirrorTimer = 0;
  let pendingJson = null;
  let lastMirroredJson = '';
  let justRecovered = false;

  try {
    if (sessionStorage.getItem(RESTORED_FLAG) === '1') {
      justRecovered = true;
      sessionStorage.removeItem(RESTORED_FLAG);
    }
  } catch {}

  function openDb() {
    if (!idbAvailable) return Promise.resolve(null);
    if (dbPromise) return dbPromise;
    dbPromise = new Promise(resolve => {
      try {
        const req = indexedDB.open(DB_NAME, 1);
        req.onupgradeneeded = () => {
          const db = req.result;
          if (!db.objectStoreNames.contains(DB_STORE)) db.createObjectStore(DB_STORE);
        };
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => { idbAvailable = false; resolve(null); };
      } catch {
        idbAvailable = false;
        resolve(null);
      }
    });
    return dbPromise;
  }

  function idbGet(key) {
    return openDb().then(db => {
      if (!db) return null;
      return new Promise(resolve => {
        try {
          const tx = db.transaction(DB_STORE, 'readonly');
          const req = tx.objectStore(DB_STORE).get(key);
          req.onsuccess = () => resolve(req.result ?? null);
          req.onerror = () => resolve(null);
        } catch { resolve(null); }
      });
    });
  }

  function idbPutSnapshot(json) {
    if (!json || json === lastMirroredJson) return Promise.resolve(false);
    return openDb().then(db => {
      if (!db) return false;
      return new Promise(resolve => {
        try {
          const tx = db.transaction(DB_STORE, 'readwrite');
          const store = tx.objectStore(DB_STORE);
          const prevReq = store.get('latest');
          prevReq.onsuccess = () => {
            if (typeof prevReq.result === 'string' && prevReq.result !== json) {
              store.put(prevReq.result, 'prev');
            }
            store.put(json, 'latest');
            store.put(Date.now(), 'updatedAt');
          };
          tx.oncomplete = () => { lastMirroredJson = json; resolve(true); };
          tx.onerror = () => resolve(false);
        } catch { resolve(false); }
      });
    });
  }

  function scheduleMirror(json) {
    if (!idbAvailable || !json) return;
    pendingJson = json;
    if (!mirrorTimer) {
      mirrorTimer = setTimeout(() => {
        mirrorTimer = 0;
        const payload = pendingJson;
        pendingJson = null;
        if (payload) idbPutSnapshot(payload);
      }, 1500);
    }
  }

  function flushMirror() {
    if (mirrorTimer) { clearTimeout(mirrorTimer); mirrorTimer = 0; }
    const payload = pendingJson;
    pendingJson = null;
    if (payload) return idbPutSnapshot(payload);
    return Promise.resolve(false);
  }

  function writeImmediate(parsed) {
    const json = JSON.stringify(parsed);
    try { localStorage.setItem(GAME_RULES.STORE_KEY, json); } catch {}
    pendingJson = null;
    return idbPutSnapshot(json);
  }

  function isValidSaveObject(obj) {
    return !!obj && typeof obj === 'object' && !Array.isArray(obj) && Array.isArray(obj.keys);
  }

  function hasMeaningfulProgress(obj) {
    return isValidSaveObject(obj) && ((Number(obj.draws) || 0) > 0 || obj.keys.length > 0);
  }

  function tryParse(raw) {
    if (typeof raw !== 'string' || !raw) return null;
    try {
      const obj = JSON.parse(raw);
      return isValidSaveObject(obj) ? obj : null;
    } catch { return null; }
  }

  function init(currentSave, { hadRaw = false, corrupted = false } = {}) {
    if (navigator.storage?.persist) {
      navigator.storage.persist().then(ok => { persistentGranted = !!ok; }).catch(() => {});
    }
    if (!idbAvailable) return;

    const currentHasProgress = hasMeaningfulProgress(currentSave);
    if (hadRaw && !corrupted && currentHasProgress) {
      // Primary localStorage is healthy: refresh IndexedDB mirror silently.
      scheduleMirror(JSON.stringify(currentSave));
      return;
    }

    // Primary localStorage is missing or corrupted: try silent auto-recovery from IndexedDB.
    Promise.all([idbGet('latest'), idbGet('prev')]).then(([latestRaw, prevRaw]) => {
      const candidate = tryParse(latestRaw) || tryParse(prevRaw);
      if (!candidate || !hasMeaningfulProgress(candidate)) return;
      try {
        if (sessionStorage.getItem('1000bc-vault-tried') === '1') return;
        sessionStorage.setItem('1000bc-vault-tried', '1');
        localStorage.setItem(GAME_RULES.STORE_KEY, JSON.stringify(candidate));
        sessionStorage.setItem(RESTORED_FLAG, '1');
        location.reload();
      } catch {}
    }).catch(() => {});
  }

  // ---- Compact Save Code (gzip + URL-safe Base64, with uncompressed & raw JSON fallback) ----
  function bytesToBase64Url(bytes) {
    let bin = '';
    const chunk = 0x8000;
    for (let i = 0; i < bytes.length; i += chunk) {
      bin += String.fromCharCode.apply(null, bytes.subarray(i, i + chunk));
    }
    return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }

  function base64UrlToBytes(str) {
    const pad = str.length % 4 ? '='.repeat(4 - (str.length % 4)) : '';
    const bin = atob(str.replace(/-/g, '+').replace(/_/g, '/') + pad);
    const out = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
    return out;
  }

  async function gzipBytes(bytes) {
    const cs = new CompressionStream('gzip');
    const writer = cs.writable.getWriter();
    writer.write(bytes);
    writer.close();
    const buf = await new Response(cs.readable).arrayBuffer();
    return new Uint8Array(buf);
  }

  async function gunzipBytes(bytes) {
    const ds = new DecompressionStream('gzip');
    const writer = ds.writable.getWriter();
    writer.write(bytes);
    writer.close();
    const buf = await new Response(ds.readable).arrayBuffer();
    return new Uint8Array(buf);
  }

  async function encodeSaveCode(saveObj) {
    const json = JSON.stringify(saveObj);
    const bytes = new TextEncoder().encode(json);
    if (typeof CompressionStream === 'function') {
      try {
        const gz = await gzipBytes(bytes);
        return CODE_GZIP_PREFIX + bytesToBase64Url(gz);
      } catch {}
    }
    return CODE_RAW_PREFIX + bytesToBase64Url(bytes);
  }

  async function decodeSaveCode(text) {
    const trimmed = String(text || '').trim();
    if (!trimmed) throw new Error('Empty save input');
    let json = '';
    if (trimmed.startsWith('{')) {
      json = trimmed;
    } else {
      const compact = trimmed.replace(/\s+/g, '');
      if (compact.startsWith(CODE_GZIP_PREFIX)) {
        if (typeof DecompressionStream !== 'function') throw new Error('Decompression unsupported');
        const gz = base64UrlToBytes(compact.slice(CODE_GZIP_PREFIX.length));
        json = new TextDecoder().decode(await gunzipBytes(gz));
      } else if (compact.startsWith(CODE_RAW_PREFIX)) {
        const raw = base64UrlToBytes(compact.slice(CODE_RAW_PREFIX.length));
        json = new TextDecoder().decode(raw);
      } else {
        throw new Error('Unrecognized save code prefix');
      }
    }
    const parsed = JSON.parse(json);
    if (!isValidSaveObject(parsed)) throw new Error('Invalid save format');
    return parsed;
  }

  // ---- Backup timestamp metadata ----
  function readBackupMeta() {
    try {
      const raw = JSON.parse(localStorage.getItem(BACKUP_META_KEY) || 'null');
      if (raw && Number.isFinite(raw.at)) return raw;
    } catch {}
    return null;
  }

  function markBackedUp(draws = 0) {
    const meta = { at: Date.now(), draws: Number(draws) || 0 };
    try { localStorage.setItem(BACKUP_META_KEY, JSON.stringify(meta)); } catch {}
    return meta;
  }

  return {
    get idbAvailable() { return idbAvailable; },
    get persistentGranted() { return persistentGranted; },
    get isInAppWebView() { return isInAppWebView; },
    get isIOS() { return isIOS; },
    get justRecovered() { return justRecovered; },
    init,
    scheduleMirror,
    flushMirror,
    writeImmediate,
    encodeSaveCode,
    decodeSaveCode,
    readBackupMeta,
    markBackedUp,
    isValidSaveObject,
  };
})();
