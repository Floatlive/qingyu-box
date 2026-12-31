/* ==========================================================
   05-state.js
   全局状态：commit / saveMood 等业务动作
   ========================================================== */
/* ============================================================
   十、全局状态与操作（对应原 store）
   ============================================================ */
let state = readStorage();
let questNote = "";

// Actions replace state without mutating the previous snapshot.
let committed = state;
function commit(refresh = true) {
  let failure = null;
  try {
    writeStorage(state);
    committed = state;
  } catch (error) {
    state = committed;
    failure = storageMessage(error);
  }
  if (refresh) renderAll();
  if (failure) toast(failure);
  return !failure;
}

function saveMood(text, tag, date = ui.weather.editDate, details = ui.weather) {
  const trimmed = text.trim();
  if (!trimmed && !tag) return;
  if (!isJournalDate(date) || date > todayKey()) return false;
  const weather = mapMood(trimmed, tag);
  const comment = pickComment(weather, `${date}|${trimmed}|${tag || ""}`);
  const existing = state.moods.find((m) => m.date === date);
  const entry = {
    ...(existing || { id: uid(), date, createdAt: Date.now(), favorite: false }),
    text: trimmed, tag, weather, comment, ...moodDetails(details),
  };
  const moods = [entry]
    .concat(state.moods.filter((m) => m.date !== date))
    .sort((a, b) => b.date.localeCompare(a.date));
  return persistMoods(moods, true, date);
}

function toggleFavorite(id) {
  if (!state.moods.some(m => m.id === id)) return;
  state = { ...state, moods: state.moods.map(m => m.id === id ? { ...m, favorite: !m.favorite } : m) };
  if (!commit(false)) return;
  ui.weather.confirmId = null;
  renderHistory();
  const button = document.getElementById("fav-" + id) || document.getElementById("favorites-only");
  button?.focus?.({ preventScroll: true });
}

function removeMood(id) {
  const entry = state.moods.find(m => m.id === id);
  const u = ui.weather;
  const reset = entry && entry.date === u.editDate &&
    entry.text === u.text.trim() && (entry.tag || null) === (u.tag || null) && !drafts.has(entry.date);
  if (!entry) return false;
  return persistMoods(state.moods.filter(m => m.id !== id), reset, null, entry);
}

function undoMoodDelete() {
  const entry = ui.weather.removed;
  if (!entry || state.moods.some(m => m.id === entry.id || m.date === entry.date)) return;
  const moods = [entry, ...state.moods].sort((a, b) => b.date.localeCompare(a.date));
  if (persistMoods(moods, entry.date === ui.weather.editDate && !drafts.has(entry.date))) {
    toast("已恢复这条记录");
  }
}

function persistMoods(moods, reset, savedDate = null, removed = null) {
  const next = { ...state, moods };
  try {
    writeStorage(next);
  } catch (error) {
    renderHistory();
    toast(storageMessage(error));
    return false;
  }
  state = committed = next;
  ui.weather.removed = removed;
  if (savedDate) {
    if (drafts.has(savedDate) || pendingDrafts.has(savedDate)) storeDraft(savedDate, null);
    setReviewDate(savedDate);
  }
  if (reset) resetEditor();
  renderWeather();
  return true;
}

function doDraw(scene = null) {
  const result = drawQuest(state, new Date(), Math.random, ui.quest.maxMinutes, scene);
  state = result.data;
  questNote = result.note;
  if (!commit()) { questNote = ""; renderQuest(); }
}

function changeQuestStatus(id, status) {
  state = Object.assign({}, state, {
    questLogs: state.questLogs.map((q) => (q.id === id ? Object.assign({}, q, { status }) : q)),
  });
  return commit();
}

function addCustomQuest(text, difficulty, minutes) {
  const trimmed = text.trim();
  if (!trimmed) return "先写一句任务。";
  if (!Number.isFinite(minutes) || minutes < 1 || minutes > 180) return "耗时请填 1 到 180 分钟。";
  state = Object.assign({}, state, {
    customQuests: [
      { id: uid(), text: trimmed.slice(0, 80), difficulty, minutes: Math.round(minutes), custom: true },
    ].concat(state.customQuests),
  });
  return commit() ? null : "未能保存，输入已保留。";
}

function removeCustomQuest(id) {
  state = Object.assign({}, state, { customQuests: state.customQuests.filter((q) => q.id !== id) });
  return commit();
}

function recordCooler(original, result) {
  state = Object.assign({}, state, {
    coolerLogs: [
      {
        id: uid(),
        createdAt: Date.now(),
        original: original.slice(0, 1000),
        rewritten: result.rewritten,
        level: result.level,
        score: result.score,
        waitMin: result.waitMin,
      },
    ]
      .concat(state.coolerLogs)
      .slice(0, 30),
  });
  return commit();
}

function coolerLogDelete(id) {
  const u = ui.cooler;
  if (u.confirmId === id) {
    state = Object.assign({}, state, { coolerLogs: state.coolerLogs.filter((l) => l.id !== id) });
    u.confirmId = null;
    commit();
    renderCooler();
  } else {
    u.confirmId = id;
    renderCooler();
  }
}

function saveTriviaFav(input) {
  state = Object.assign({}, state, {
    trivia: [
      {
        id: uid(),
        name: input.name,
        category: input.category,
        fact: input.fact,
        date: todayKey(),
        imageId: input.imageId,
      },
    ].concat(state.trivia),
  });
  return commit();
}

function removeTrivia(id) {
  const item = state.trivia.find((t) => t.id === id);
  state = Object.assign({}, state, { trivia: state.trivia.filter((t) => t.id !== id) });
  if (!commit()) return;
  if (item && item.imageId && !state.trivia.some(t => t.imageId === item.imageId)) deleteImage(item.imageId).catch(() => {});
}

function setAlarmClock(patch) {
  state = Object.assign({}, state, {
    alarm: Object.assign({}, state.alarm, patch),
  });
  return commit(false);
}

function addReminder(time, label, weekdays = [0, 1, 2, 3, 4, 5, 6]) {
  if (state.alarm.reminders.length >= 8) return;
  state = Object.assign({}, state, {
    alarm: Object.assign({}, state.alarm, {
      reminders: state.alarm.reminders.concat([
        {
          id: uid(),
          time,
          label: label.trim() || "提醒",
          enabled: true,
          weekdays: [...weekdays],
        },
      ]),
    }),
  });
  return commit();
}

function patchReminder(id, patch, refresh = true) {
  state = Object.assign({}, state, {
    alarm: Object.assign({}, state.alarm, {
      reminders: state.alarm.reminders.map((r) => (r.id === id ? Object.assign({}, r, patch) : r)),
    }),
  });
  return commit(refresh);
}

function deleteReminder(id) {
  state = Object.assign({}, state, {
    alarm: Object.assign({}, state.alarm, {
      reminders: state.alarm.reminders.filter((r) => r.id !== id),
    }),
  });
  return commit();
}

function markFired(keys) {
  if (keys.length === 0) return;
  state = Object.assign({}, state, { fired: state.fired.concat(keys).slice(-200) });
  commit(false);
}

function exportBundle() {
  const snapshot = state;
  const ids = snapshot.trivia.map((t) => t.imageId).filter(Boolean);
  return getImages(ids).then((images) =>
    JSON.stringify(
      { app: "晴雨匣", version: 1, exportedAt: new Date().toISOString(), data: snapshot, images },
      null,
      2,
    ),
  );
}

const backupLists = ["moods", "customQuests", "questLogs", "coolerLogs", "trivia", "customTrivia", "bedTasks"];

// 只向用户提供完整、有效的作息设置。缺字段时不能将默认值当成备份内容。
function hasRestorableSchedule(alarm) {
  if (!alarm || !isHm(alarm.bedTime) || !isHm(alarm.wakeTime) || alarm.bedTime === alarm.wakeTime ||
      !Array.isArray(alarm.reminders) || alarm.reminders.length > 12) return false;
  const ids = new Set();
  for (const r of alarm.reminders) {
    if (!r || !isSafeId(r.id) || ids.has(r.id) || !isHm(r.time) ||
        typeof r.label !== "string" || r.label.length > 20 || typeof r.enabled !== "boolean" ||
        !Array.isArray(r.weekdays) || r.weekdays.some(n => !Number.isInteger(n) || n < 0 || n > 6) ||
        new Set(r.weekdays).size !== r.weekdays.length) return false;
    ids.add(r.id);
  }
  return true;
}

function readBackup(text) {
  let parsed;
  try {
    parsed = JSON.parse(text);
  } catch (e) {
    return { error: "这个文件不是有效的 JSON。" };
  }
  const bundle = parsed;
  const source = bundle && typeof bundle === "object" && "data" in bundle ? bundle.data : parsed;
  if (!source || (bundle.app && bundle.app !== "晴雨匣") ||
      !backupLists.some(key => Array.isArray(source[key]))) {
    return { error: "请选择晴雨匣导出的备份文件。" };
  }
  if (bundle.version > 1 || source.version > 1) return { error: "备份格式较新，请使用新版晴雨匣打开。" };
  const data = normalizeData(source);
  const images =
    bundle && typeof bundle === "object" && bundle.images && typeof bundle.images === "object"
      ? bundle.images
      : {};
  const count = obj => backupLists.reduce((n, k) => n + (Array.isArray(obj[k]) ? obj[k].length : 0), 0);
  if (count(source) && !count(data)) return { error: "未找到有效记录，原数据未变更。" };
  const next = mergeData(state, data);
  const days = next.moods.length - state.moods.length;
  const conflicts = data.moods.length - days;
  const other = count(next) - count(state) - days + Number(!state.bedHope.text && !!next.bedHope.text);
  const skipped = count(source) - count(data);
  const retained = count(data) - days - conflicts - (count(next) - count(state) - days);
  const summary = [`将新增 ${days} 天心情、${other} 条其他记录。`];
  if (conflicts) summary.push(`${conflicts} 条同日心情将跳过，已有记录优先。`);
  if (retained) summary.push(`${retained} 条其他记录重复或超出容量，将跳过。`);
  if (skipped) summary.push(`${skipped} 条无效或超出上限的记录将跳过。`);
  const missing = next.trivia.slice(state.trivia.length)
    .filter(t => t.imageId && !backupImage(images[t.imageId])).length;
  if (missing) summary.push(`${missing} 条收藏缺少可用图片，仅导入文字。`);
  const canRestore = hasRestorableSchedule(source.alarm);
  if (source.alarm && !canRestore) summary.push("备份中的作息或提醒不完整，保留本机设置。");
  return { data, images, canRestore, summary: summary.join("") };
}

function backupImage(url) {
  return typeof url === "string" && /^data:image\/(?:jpeg|png|webp|gif);base64,[a-z0-9+/]+={0,2}$/i.test(url);
}

function importBundle(text, restoreSchedule = false) {
  const { data, images, canRestore, error } = readBackup(text);
  if (error) return Promise.resolve(error);
  if (restoreSchedule && !canRestore) return Promise.resolve("无法恢复此备份的作息和提醒，未修改记录。");
  // Only restore images referenced by new favorites. Never overwrite local image keys.
  const existing = new Set(state.trivia.map(item => item.id));
  const restored = new Map();
  const tasks = [];
  for (const item of data.trivia) {
    if (existing.has(item.id)) continue;
    existing.add(item.id);
    const key = item.imageId;
    if (!key) continue;
    const url = images[key];
    if (!backupImage(url)) {
      item.imageId = null;
      continue;
    }
    if (!restored.has(key)) {
      const target = uid();
      restored.set(key, target);
      tasks.push(putImage(target, url));
    }
    item.imageId = restored.get(key);
  }
  return Promise.allSettled(tasks).then(async results => {
    const cleanup = () => Promise.allSettled([...restored.values()].map(id => deleteImage(id)));
    if (results.some(r => r.status === "rejected")) {
      await cleanup();
      return "图片导入失败，未合并记录。请检查可用空间。";
    }
    const next = mergeData(state, data);
    // 作息与记录一起提交。保留本机作息时，过去的备份不能抑制本机提醒。
    if (restoreSchedule) next.alarm = data.alarm;
    else next.fired = state.fired;
    try {
      writeStorage(next);
    } catch (error) {
      await cleanup();
      return storageMessage(error);
    }
    const date = ui.weather.editDate;
    ui.weather.removed = null;
    if (!state.moods.some(m => m.date === date) && next.moods.some(m => m.date === date)) resetEditor();
    if (ui.alarm.hopeInput === state.bedHope.text) ui.alarm.hopeInput = next.bedHope.text;
    if (restoreSchedule) {
      ui.alarm.deleteReminderId = null;
      ui.alarm.notice = null;
    }
    state = committed = next;
    questNote = "备份已合并进来，原有内容没有被清掉。";
    renderAll();
    return null;
  });
}
