/* ==========================================================
   04-storage.js
   存储层：localStorage、IndexedDB、AI 配置
   ========================================================== */
/* ============================================================
   九、本地存储：localStorage + IndexedDB 图库
   ============================================================ */
const STORAGE_KEY = "qingyu-v1";
const DB_NAME = "qingyu";
const DB_STORE = "images";

/* AI 识图配置（仅存本机浏览器，单独的 key） */
const AI_CONFIG_KEY = "qingyu-ai-config";
let pageConfig = null;
function readAiConfig() {
  if (pageConfig) return { ...pageConfig };
  try {
    const saved = JSON.parse(journalStorage().getItem(AI_CONFIG_KEY)) || {};
    const field = key => typeof saved[key] === "string" ? saved[key] : "";
    return { baseUrl: field("baseUrl"), model: field("model"),
      apiKey: field("apiKey"), remember: !!field("apiKey") };
  } catch { return {}; }
}

function saveAiConfig(cfg) {
  const next = {
    baseUrl: (cfg.baseUrl || "").trim().replace(/\/+$/, ""),
    apiKey: (cfg.apiKey || "").trim(),
    model: (cfg.model || "").trim(),
    remember: !!cfg.remember
  };
  const persistent = { baseUrl: next.baseUrl, model: next.model };
  if (next.remember) persistent.apiKey = next.apiKey;
  journalStorage().setItem(AI_CONFIG_KEY, JSON.stringify(persistent));
  pageConfig = next;
}

function openDb() {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(DB_STORE)) db.createObjectStore(DB_STORE);
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error || new Error("无法打开本地图库"));
  });
}

function putImage(id, dataUrl) {
  if (DEMO) { trialImages.set(id, dataUrl); return Promise.resolve(); }
  return openDb().then(
    (db) =>
      new Promise((resolve, reject) => {
        const tx = db.transaction(DB_STORE, "readwrite");
        tx.objectStore(DB_STORE).put(dataUrl, id);
        tx.oncomplete = () => {
          db.close();
          resolve();
        };
        tx.onerror = () => reject(tx.error || new Error("保存图片失败"));
      }),
  );
}

function getImage(id) {
  if (DEMO) { return Promise.resolve(trialImages.get(id) || null); }
  return openDb().then(
    (db) =>
      new Promise((resolve, reject) => {
        const tx = db.transaction(DB_STORE, "readonly");
        const req = tx.objectStore(DB_STORE).get(id);
        req.onsuccess = () => {
          db.close();
          resolve(req.result || null);
        };
        req.onerror = () => reject(req.error || new Error("读取图片失败"));
      }),
  );
}

function deleteImage(id) {
  if (DEMO) { trialImages.delete(id); return Promise.resolve(); }
  return openDb().then(
    (db) =>
      new Promise((resolve, reject) => {
        const tx = db.transaction(DB_STORE, "readwrite");
        tx.objectStore(DB_STORE).delete(id);
        tx.oncomplete = () => {
          db.close();
          resolve();
        };
        tx.onerror = () => reject(tx.error || new Error("删除图片失败"));
      }),
  );
}

function getImages(ids) {
  const out = {};
  return ids.reduce(
    (chain, id) =>
      chain.then(() =>
        getImage(id).then((v) => {
          if (v) out[id] = v;
        }),
      ),
    Promise.resolve(),
  ).then(() => out);
}

function compressImage(file) {
  return new Promise((resolve, reject) => {
    if (!file.type.startsWith("image/")) {
      reject(new Error("请选择 jpg、png 或 webp 图片"));
      return;
    }
    if (file.size > 12 * 1024 * 1024) {
      reject(new Error("图片超过 12MB，请换一张小一些的"));
      return;
    }
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("读取图片失败"));
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const maxEdge = 640;
        const scale = Math.min(1, maxEdge / Math.max(img.width, img.height));
        const canvas = document.createElement("canvas");
        canvas.width = Math.max(1, Math.round(img.width * scale));
        canvas.height = Math.max(1, Math.round(img.height * scale));
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          reject(new Error("无法处理图片"));
          return;
        }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL("image/jpeg", 0.72));
      };
      img.onerror = () => reject(new Error("这张图片无法解析"));
      img.src = String(reader.result || "");
    };
    reader.readAsDataURL(file);
  });
}

// Keep the value we actually loaded. A stale tab must not replace newer records.
let loadedRecords;
function readStorage() {
  try {
    const raw = journalStorage().getItem(STORAGE_KEY) ?? null;
    const data = raw === null ? (DEMO ? exampleJournal() : emptyData()) : JSON.parse(raw);
    if (!data || !Array.isArray(data.moods)) throw Error("Invalid journal");
    const result = normalizeData(data);
    loadedRecords = raw;
    return result;
  } catch {
    loadedRecords = undefined;
    return emptyData();
  }
}

function storageMessage(error) {
  if (error?.code === "changed") return "其他页面已修改记录，请先复制未保存的内容，再刷新页面";
  if (error?.code === "unreadable") return "原记录无法读取，已停止写入以保护原数据";
  return "写入失败，请检查浏览器存储权限或可用空间";
}

function writeStorage(data) {
  if (loadedRecords === undefined) throw { code: "unreadable" };
  if ((journalStorage().getItem(STORAGE_KEY) ?? null) !== loadedRecords) throw { code: "changed" };
  const raw = JSON.stringify(data);
  journalStorage().setItem(STORAGE_KEY, raw);
  loadedRecords = raw;
}
