/* ==========================================================
   12-runtime.js
   运行时：音频、提醒轮询、toast、切页与启动
   ========================================================== */
/* ============================================================
   二十、提示音与系统通知
   ============================================================ */
let audioCtx = null;
function unlockAudio() {
  const Ctx = window.AudioContext || window.webkitAudioContext;
  if (!Ctx) return;
  if (!audioCtx) audioCtx = new Ctx();
  if (audioCtx.state === "suspended") audioCtx.resume();
}
function beep() {
  if (!audioCtx) return;
  const ctx = audioCtx;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = "sine";
  osc.frequency.value = 494;
  gain.gain.setValueAtTime(0.0001, ctx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.05, ctx.currentTime + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.28);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start();
  osc.stop(ctx.currentTime + 0.3);
}
function sysNotify(title, body) {
  if (typeof Notification === "undefined" || Notification.permission !== "granted") return;
  try { new Notification(title, { body }); } catch (e) {}
}

/* ============================================================
   二十一、提醒调度（每 10 秒）
   ============================================================ */
const seenFired = new Set();
function reminderTick() {
  const now = new Date();
  const res = dueReminders(state.alarm, state.fired, now);
  const keys = [];
  const lines = [];
  const all = res.live.concat(res.missed);
  for (const r of all) {
    const key = fireKey(r, now);
    if (seenFired.has(key)) continue;
    seenFired.add(key);
    keys.push(key);
    const missedOne = res.missed.includes(r);
    lines.push(missedOne ? `可能错过了「${r.label}」` : `到点了：${r.label}`);
    if (!missedOne) {
      beep();
      sysNotify("晴雨匣", `${r.label} · ${r.time}`);
    }
  }
  if (keys.length === 0) return;
  markFired(keys);
  ui.alarm.notice = lines.join("。");
  if (activeTab === "alarm") renderAlarm();
}

/* ============================================================
   二十二、轻提示
   ============================================================ */
let toastTimer = null;
function toast(msg) {
  const t = document.getElementById("toast");
  t.textContent = msg;
  t.classList.add("show");
  if (toastTimer) clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove("show"), msg.length > 18 ? 4400 : 1800);
}

/* ============================================================
   二十三、初始化与事件绑定
   ============================================================ */
function switchTab(tab) {
  activeTab = tab;
  renderAll();
  window.scrollTo(0, 0);
  document.querySelector(".view.active h1")?.focus({ preventScroll: true });
}

function applyTheme(dark) {
  const button = document.getElementById("theme-btn");
  document.documentElement.classList.toggle("night", dark);
  document.querySelector('meta[name="theme-color"]').content = dark ? "#162628" : "#ffffff";
  button.setAttribute("aria-pressed", String(dark));
  button.title = dark ? "切换到日间模式" : "切换到夜间模式";
  button.innerHTML = lifeIcon(dark ? "sunny" : "alarm");
}

function init() {
  let dark = false;
  try { dark = localStorage.getItem("qingyu-theme") === "night"; } catch {}
  applyTheme(dark);
  document.getElementById("theme-btn").addEventListener("click", () => {
    dark = !dark;
    applyTheme(dark);
    try { localStorage.setItem("qingyu-theme", dark ? "night" : "day"); }
    catch { toast("当前主题只在本页生效"); }
  });
  document.getElementById("brand-icon").innerHTML = lifeIcon("cloudy");
  document.getElementById("data-icon").innerHTML = lifeIcon("archive");
  // 底部导航
  document.querySelectorAll(".tab").forEach((btn) => {
    btn.addEventListener("click", () => switchTab(btn.dataset.tab));
  });

  // 首次点击解锁音频
  window.addEventListener("pointerdown", unlockAudio, { once: true });

  // 数据弹窗
  const modal = document.getElementById("data-modal");
  const trigger = document.getElementById("data-btn");
  const status = document.getElementById("backup-status");
  trigger.addEventListener("click", () => {
    status.textContent = drafts.size ? `还有 ${drafts.size} 份草稿。如需备份，请先把它们保存为记录。` : "";
    modal.showModal();
  });
  const confirm = document.getElementById("import-confirm");
  const choose = document.getElementById("import-btn");
  const close = document.getElementById("modal-close");
  let candidate = null, busy = false, readId = 0;
  function clearPreview() {
    readId++;
    candidate = null;
    confirm.hidden = true;
  }
  modal.addEventListener("close", () => { clearPreview(); trigger.focus(); });
  modal.addEventListener("cancel", event => { if (busy) event.preventDefault(); });
  document.getElementById("modal-close").addEventListener("click", () => modal.close());
  modal.addEventListener("click", (event) => {
    if (busy || event.target !== modal) return;
    const r = modal.getBoundingClientRect();
    if (event.clientX < r.left || event.clientX > r.right ||
        event.clientY < r.top || event.clientY > r.bottom) modal.close();
  });

  // 导出
  document.getElementById("export-btn").addEventListener("click", () => {
    clearPreview();
    const id = readId;
    exportBundle().then((json) => {
      const blob = new Blob([json], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `qingyu-${todayKey()}.json`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      if (id === readId) status.textContent = "已开始下载备份。";
    }).catch(() => {
      if (id === readId) status.textContent = "备份导出失败，请检查本机图库是否可读取。";
    });
  });

  // 导入
  const fileInput = document.getElementById("import-file");
  choose.addEventListener("click", () => fileInput.click());
  fileInput.addEventListener("change", async () => {
    const file = fileInput.files?.[0];
    fileInput.value = "";
    if (!file || busy) return;
    clearPreview();
    const id = readId;
    status.textContent = "正在检查备份…";
    try {
      const text = await file.text();
      if (id !== readId || !modal.open) return;
      const preview = readBackup(text);
      status.textContent = preview.error || preview.summary;
      if (preview.error) return;
      candidate = text;
      confirm.hidden = false;
      confirm.focus();
    } catch {
      if (id === readId) status.textContent = "无法读取文件，请重新选择。";
    }
  });
  confirm.addEventListener("click", async () => {
    if (busy || !candidate) return;
    const controls = [choose, confirm, close, document.getElementById("export-btn")];
    busy = true;
    controls.forEach(button => button.disabled = true);
    status.textContent = "正在合并记录…";
    try {
      const error = await importBundle(candidate);
      if (error) { status.textContent = error; return; }
      modal.close();
      toast("备份已合并");
    } catch {
      status.textContent = "导入未完成，请检查文件和浏览器可用空间。";
    } finally {
      busy = false;
      controls.forEach(button => button.disabled = false);
    }
  });

  // 定时器
  setInterval(() => { checkJournalDay(); reminderTick(); }, 10000);
  window.addEventListener("pageshow", checkJournalDay);
  window.addEventListener("beforeunload", (event) => {
    if (pendingDrafts.size) {
      event.preventDefault();
      event.returnValue = "";
    }
  });
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible") { checkJournalDay(); reminderTick(); }
  });
  setInterval(coolerTick, 250);
  setInterval(updateAlarmBig, 1000);

  // 导航图标（直接用完整内联 SVG 替换占位 span）
  document.getElementById("nav-glyph-weather").outerHTML = weatherGlyph("cloudy", "glyph");
  document.getElementById("nav-glyph-quest").outerHTML = navIcon("quest", "glyph");
  document.getElementById("nav-glyph-cooler").outerHTML = navIcon("cooler", "glyph");
  document.getElementById("nav-glyph-trivia").outerHTML = navIcon("trivia", "glyph");
  document.getElementById("nav-glyph-alarm").outerHTML = navIcon("alarm", "glyph");

  renderAll();
}

init();
