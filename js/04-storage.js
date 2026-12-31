/* ==========================================================
   04-storage.js
   存储层：本地记录、旧版数据清理、AI 配置
   ========================================================== */
/* ============================================================
   九、本地存储：localStorage
   ============================================================ */
const STORAGE_KEY = "qingyu-v1";
const DB_NAME = "qingyu";
const DB_STORE = "images";

/* AI 配置（仅存本机浏览器，单独的 key） */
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

function replaceRecords(data) {
  if (loadedRecords === undefined) throw { code: "unreadable" };
  if ((journalStorage().getItem(STORAGE_KEY) ?? null) !== loadedRecords) throw { code: "changed" };
  const raw = JSON.stringify(data);
  journalStorage().setItem(STORAGE_KEY, raw);
  loadedRecords = raw;
}

// 旧版资料只存在原浏览器，既不进入运行状态，也不随新版备份导出。
// 用户暂缓清理或图库暂时不可用时，普通保存仍须保留原字段，避免配图失去关联。
function legacyRecords() {
  if (DEMO || !loadedRecords) return {};
  const raw = JSON.parse(loadedRecords);
  if (raw.version > 1) return {};
  const legacy = {};
  for (const field of ["trivia", "customTrivia", "pendingTriviaImages"]) {
    if (Array.isArray(raw[field]) && raw[field].length) legacy[field] = raw[field];
  }
  return legacy;
}

function writeStorage(data) {
  replaceRecords({ ...data, ...legacyRecords() });
}

// 只删除旧收藏引用的图片，保留同库其他键。事务失败时下次启动重试。
async function eraseLegacyImages(ids) {
  const db = await new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, 1);
    request.onerror = () => reject(request.error);
    request.onblocked = () => reject(new Error("图库被占用"));
    request.onsuccess = () => resolve(request.result);
  });
  try {
    if (!db.objectStoreNames.contains(DB_STORE)) return;
    await new Promise((resolve, reject) => {
      const tx = db.transaction(DB_STORE, "readwrite");
      tx.oncomplete = () => resolve();
      tx.onabort = () => reject(tx.error);
      for (const id of ids) tx.objectStore(DB_STORE).delete(id);
    });
  } finally { db.close(); }
}

async function cleanLegacyRecords(approve) {
  const { trivia = [], customTrivia = [], pendingTriviaImages = [] } = legacyRecords();
  const count = trivia.length + customTrivia.length;
  if (!count && !pendingTriviaImages.length) return;
  if (count && !approve("新版已移除每日新知。永久删除当前浏览器中的 " + count +
      " 条旧冷知识收藏、自选条目及专属配图？日记、冒险、冷静和睡前记录不受影响。取消可暂时保留。")) return;
  const ids = [...new Set([...pendingTriviaImages, ...trivia.map(t => t?.imageId),
    ...customTrivia.map(t => t?.imageId)].filter(isSafeId))];
  const raw = JSON.parse(loadedRecords);
  delete raw.trivia;
  delete raw.customTrivia;
  delete raw.pendingTriviaImages;
  if (ids.length) raw.pendingTriviaImages = ids;
  // 先保存待清理的键。写入失败或另一页有更新时，绝不先删图。
  replaceRecords(raw);
  if (ids.length) {
    await eraseLegacyImages(ids);
    const latest = JSON.parse(loadedRecords);
    delete latest.pendingTriviaImages;
    replaceRecords(latest);
  }
  return true;
}
