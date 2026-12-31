/* ==========================================================
   12-runtime.js
   运行时：音频、提醒轮询、toast、切页与启动
   ========================================================== */
/* ============================================================
   二十、提示音与系统通知
   ============================================================ */
let audioCtx = null;
function unlockAudio() {
  if (audioCtx?.state === "running") return;
  const Ctx = window.AudioContext || window.webkitAudioContext;
  if (!Ctx) return;
  try {
    if (!audioCtx || audioCtx.state === "closed") audioCtx = new Ctx();
    if (audioCtx.state !== "running") audioCtx.resume().catch(() => {});
  } catch {
    // 音频不可用时，允许在下一次用户操作时重试。
    audioCtx = null;
  }
}
function beep() {
  if (!audioCtx) return;
  try {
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
  } catch {
    // 声音输出失败不能中断页面提示和系统通知。
    audioCtx = null;
  }
}
function sysNotify(title, body) {
  if (DEMO) return;
  if (typeof Notification === "undefined" || Notification.permission !== "granted") return;
  try { new Notification(title, { body }); } catch (e) {}
}

/* ============================================================
   二十一、提醒调度（每 10 秒）
   ============================================================ */
const seenFired = new Set();
function reminderTick(now = new Date()) {
  const res = dueReminders(state.alarm, state.fired, now);
  const keys = [];
  const lines = [];
  const all = res.live.concat(res.missed);
  for (const r of all) {
    const key = fireKey(r, previousOccurrence(r.time, now));
    if (seenFired.has(key)) continue;
    seenFired.add(key);
    keys.push(key);
    const missedOne = res.missed.includes(r);
    lines.push(missedOne ? `可能错过了 ${r.time} 的「${r.label}」` : `${r.time} · ${r.label}`);
    if (!missedOne) {
      beep();
      sysNotify("晴雨匣", document.getElementById("cover-modal")?.open ? "有一条到点提醒" : `${r.label} · ${r.time}`);
    }
  }
  if (keys.length === 0) return;
  markFired(keys);
  ui.alarm.notice = lines.join("。");
  if (activeTab === "alarm") {
    const notice = document.getElementById("alarm-notice");
    notice.textContent = ui.alarm.notice;
    notice.hidden = false;
    updateNextReminder(now);
  }
  toast(ui.alarm.notice);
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
  if (tab !== "alarm") ui.alarm.deleteReminderId = null;
  activeTab = tab;
  renderAll();
  window.scrollTo(0, 0);
  document.querySelector(".view.active h1")?.focus({ preventScroll: true });
}

function applyTheme(dark) {
  const button = document.getElementById("theme-btn");
  document.documentElement.classList.toggle("night", dark);
  button.setAttribute("aria-pressed", String(dark));
  button.title = dark ? "切换到日间模式" : "切换到夜间模式";
  button.innerHTML = lifeIcon(dark ? "sunny" : "alarm");
}

// 显示偏好独立于日记备份，沿用原有的日夜模式键。
function initDisplay() {
  const trigger = document.getElementById("display-btn");
  const modal = document.getElementById("display-modal");
  const form = document.getElementById("display-form");
  const fields = form.elements;
  const keys = { mode: "qingyu-theme", palette: "qingyu-palette", reading: "qingyu-reading",
    scenery: "qingyu-scenery", motion: "qingyu-motion" };
  const system = window.matchMedia("(prefers-color-scheme: dark)");
  trigger.innerHTML = lifeIcon("display");
  trigger.addEventListener("click", () => modal.showModal());
  modal.addEventListener("close", () => trigger.focus());
  for (const [name, key] of Object.entries(keys)) {
    fields[name][0].checked = true;
    try {
      const stored = journalStorage().getItem(key);
      if (stored) fields[name].value = stored;
    } catch {}
  }
  function update() {
    const mode = fields.mode.value;
    applyTheme(mode === "auto" ? system.matches : mode === "night");
    document.documentElement.dataset.palette = fields.palette.value;
    document.documentElement.dataset.reading = fields.reading.value;
    document.documentElement.dataset.scenery = fields.scenery.value;
    document.documentElement.dataset.motion = fields.motion.value;
    syncSceneTone();
    const prompts = document.getElementById("journal-prompt");
    if (prompts && DEMO && !ui.weather.lakeScene) prompts.innerHTML = promptHtml();
    for (const btn of document.querySelectorAll(".scene-toggle")) {
      btn.setAttribute("aria-pressed",String(fields.motion.value === "still"));
    }
  }
  function save(name) {
    update();
    try { journalStorage().setItem(keys[name], fields[name].value); }
    catch { toast("显示偏好仅在本页生效"); }
  }
  form.addEventListener("change", event => save(event.target.name));
  document.getElementById("main").addEventListener("click", event => {
    if (!event.target.closest(".scene-toggle")) return;
    fields.motion.value = fields.motion.value === "still" ? "auto" : "still";
    save("motion");
  });
  if (system.addEventListener) system.addEventListener("change", update);
  else system.addListener?.(update);
  document.getElementById("theme-btn").addEventListener("click", () => {
    fields.mode.value = document.documentElement.classList.contains("night") ? "day" : "night";
    save("mode");
  });
  update();
}

function showBackupInfo() {
  let last;
  try { last = Number(journalStorage().getItem("qingyu-export-time")); } catch {}
  const date = new Date(last);
  const time = last > 0 && Number.isFinite(date.getTime())
    ? "上次发起导出 " + date.toLocaleString("zh-CN", { hour12: false })
    : "本机暂无导出记录";
  document.getElementById("backup-info").textContent =
    `${state.moods.length} 天心情 · ${state.questLogs.length} 次冒险
${time}`;
}

// 临时遮挡只影响可见性，不改动日记、未提交的表单或后台计时器。
function initCover() {
  const cover = document.getElementById("cover-modal");
  const trigger = document.getElementById("cover-btn");
  trigger.innerHTML = lifeIcon("hidden");
  document.getElementById("cover-symbol").innerHTML = lifeIcon("cloudy");
  function show() {
    if (cover.open) return;
    cover.showModal();
    document.documentElement.classList.add("covered");
  }
  trigger.addEventListener("click", show);
  document.addEventListener("keydown", event => {
    if (event.isComposing || event.repeat || event.code !== "KeyH" || !event.altKey ||
        !event.shiftKey || event.ctrlKey || event.metaKey) return;
    event.preventDefault();
    show();
  });
  document.getElementById("cover-close").addEventListener("click", () => cover.close());
  cover.addEventListener("close", () => {
    if (!cover.open) document.documentElement.classList.remove("covered");
  });
}

function init() {
  initDemo();
  if (!DEMO) initContentPacks();
  initDisplay();
  initCover();
  initLakeStories();
  const search = document.getElementById("find-journal");
  if (/Mac|iPhone|iPad/.test(navigator.platform)) search.querySelector("kbd").textContent = "⌘ K";
  function findJournal() {
    openShelf("all");
    document.getElementById("history-query").focus({preventScroll:true});
  }
  search.addEventListener("click", findJournal);
  document.addEventListener("keydown", event => {
    if (event.isComposing || event.repeat || event.altKey || event.shiftKey ||
        !(event.ctrlKey || event.metaKey) || event.code !== "KeyK" || document.querySelector("dialog[open]")) return;
    event.preventDefault();
    findJournal();
  });
  document.getElementById("data-icon").innerHTML = lifeIcon("archive");
  for (const name of ["note","heart","calendar"]) {
    document.getElementById("shelf-"+name).innerHTML = lifeIcon(name);
  }
  // Main navigation
  document.querySelectorAll(".tab").forEach((btn) => {
    btn.addEventListener("click", () => switchTab(btn.dataset.tab));
  });

  // 触摸按下时浏览器可能尚未授予播放权限。点击完成或按键后再尝试。
  window.addEventListener("click", unlockAudio, true);
  window.addEventListener("keydown", unlockAudio, true);

  // 数据弹窗
  const modal = document.getElementById("data-modal");
  const trigger = document.getElementById("data-btn");
  const status = document.getElementById("backup-status");
  trigger.addEventListener("click", () => {
    showBackupInfo();
    status.textContent = drafts.size ? `还有 ${drafts.size} 份草稿。如需备份，请先把它们保存为记录。` : "";
    modal.showModal();
  });
  const confirm = document.getElementById("import-confirm");
  const choose = document.getElementById("import-btn");
  const close = document.getElementById("modal-close");
  const schedule = document.getElementById("schedule-preview");
  const restore = document.getElementById("restore-schedule");
  restore.addEventListener("change", () => {
    confirm.textContent = restore.checked ? "确认合并并替换作息和提醒" : "确认合并";
  });
  let candidate = null, busy = false, readId = 0;
  function clearPreview() {
    readId++;
    candidate = null;
    schedule.hidden = true;
    restore.checked = false;
    confirm.textContent = "确认合并";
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
      try { journalStorage().setItem("qingyu-export-time", String(Date.now())); } catch {}
      showBackupInfo();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      if (id === readId) status.textContent = "已开始下载备份。";
    }).catch(() => {
      if (id === readId) status.textContent = "备份导出失败，请检查浏览器下载权限。";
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
      const incoming = preview.data.alarm;
      if (preview.canRestore && JSON.stringify(incoming) !== JSON.stringify(state.alarm)) {
        const describe = a => `${a.bedTime} 睡 · ${a.wakeTime} 起 · ${a.reminders.length} 条提醒`;
        document.getElementById("schedule-summary").textContent =
          `本机　${describe(state.alarm)}\n备份　${describe(incoming)}`;
        schedule.hidden = false;
      }
      confirm.hidden = false;
      (schedule.hidden ? confirm : restore).focus();
    } catch {
      if (id === readId) status.textContent = "无法读取文件，请重新选择。";
    }
  });
  confirm.addEventListener("click", async () => {
    if (busy || !candidate) return;
    const controls = [choose, confirm, close, restore, document.getElementById("export-btn")];
    busy = true;
    controls.forEach(button => button.disabled = true);
    status.textContent = "正在合并记录…";
    try {
      const restoreSchedule = !schedule.hidden && restore.checked;
      const error = await importBundle(candidate, restoreSchedule);
      if (error) { status.textContent = error; return; }
      modal.close();
      toast(restoreSchedule ? "备份已合并，作息和提醒已恢复" : "备份已合并");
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
  setInterval(() => updateAlarmBig(), 1000);

  // 导航图标（直接用完整内联 SVG 替换占位 span）
  document.getElementById("nav-glyph-weather").outerHTML = weatherGlyph("cloudy", "glyph");
  document.getElementById("nav-glyph-quest").outerHTML = navIcon("quest", "glyph");
  document.getElementById("nav-glyph-cooler").outerHTML = navIcon("cooler", "glyph");
  document.getElementById("nav-glyph-alarm").outerHTML = navIcon("alarm", "glyph");

  renderAll();
  reminderTick();
  if (!DEMO) cleanLegacyRecords(message => window.confirm(message))
    .then(cleaned => { if (cleaned) toast("旧冷知识和专属配图已清除"); })
    .catch(error => toast(error.code === "changed" ? storageMessage(error) : "旧数据未清理完，请关闭其他晴雨匣页面后重新打开。"));
}

init();
