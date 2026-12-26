/* 日记编辑日期与月历浏览日期独立。草稿只存在本机，按日期分开存放。 */
const DRAFT_PREFIX = "qingyu-draft-v1:";
const drafts = new Map();
const pendingDrafts = new Set();
const draftSources = new Map();

function readJournalDrafts() {
  try {
    for (let n = 0; n < localStorage.length; n++) {
      const key = localStorage.key(n);
      if (!key || !key.startsWith(DRAFT_PREFIX)) continue;
      const date = key.slice(DRAFT_PREFIX.length);
      if (!isJournalDate(date)) continue;
      try {
        const raw = localStorage.getItem(key);
        draftSources.set(date, raw);
        const draft = JSON.parse(raw);
        if (typeof draft?.text !== "string" || draft.text.length > 200) continue;
        const tag = MOOD_TAGS.some(item => item.id === draft.tag) ? draft.tag : null;
        if (draft.text.trim() || tag) drafts.set(date, { text: draft.text, tag });
      } catch { /* Ignore just this damaged draft. */ }
    }
  } catch { /* Storage may be disabled. Keep per-tab drafts available. */ }
}
readJournalDrafts();

function storeDraft(date, draft) {
  if (draft) drafts.set(date, draft);
  else drafts.delete(date);
  try {
    const key = DRAFT_PREFIX + date;
    const raw = draft ? JSON.stringify(draft) : null;
    if ((localStorage.getItem(key) ?? null) !== (draftSources.get(date) ?? null)) {
      if (draft) pendingDrafts.add(date);
      else pendingDrafts.delete(date);
      return;
    }
    if (raw) localStorage.setItem(key, raw);
    else localStorage.removeItem(key);
    draftSources.set(date, raw);
    pendingDrafts.delete(date);
  } catch {
    pendingDrafts.add(date);
  }
}

function captureDraft() {
  const u = ui.weather;
  const saved = state.moods.find(m => m.date === u.editDate);
  const changed = u.text !== (saved?.text || "") || u.tag !== (saved?.tag || null);
  if (changed && (u.text.trim() || u.tag)) {
    storeDraft(u.editDate, { text: u.text, tag: u.tag });
  } else if (drafts.has(u.editDate) || pendingDrafts.has(u.editDate)) {
    storeDraft(u.editDate, null);
  }
  u.discardConfirm = false;
}

function discardDraft() {
  const u = ui.weather;
  if (!u.discardConfirm) {
    u.discardConfirm = true;
    updateDraftControls();
    return;
  }
  storeDraft(u.editDate, null);
  resetEditor();
  renderWeather();
  document.getElementById("mood-text")?.focus?.({ preventScroll: true });
}

function resetEditor() {
  const u = ui.weather;
  u.hydrated = false;
  u.moreTags = false;
  u.aiMsg = null;
  cancelAi("weather");
  u.confirmId = null;
  u.discardConfirm = false;
}

function setReviewDate(key) {
  const date = parseKey(key);
  Object.assign(ui.weather, { selected: key, calY: date.getFullYear(), calM: date.getMonth() });
}

function editJournalDay(key, focus = true) {
  if (!isJournalDate(key) || key > todayKey()) return false;
  const u = ui.weather;
  if (u.editDate !== key) {
    resetEditor();
    u.editDate = key;
  }
  setReviewDate(key);
  u.period = key === todayKey() ? "week" : "month";
  renderWeather();
  if (focus) {
    document.getElementById("journal-editor")?.scrollIntoView?.({ block: "nearest" });
    document.getElementById("mood-text")?.focus?.({ preventScroll: true });
  }
  return true;
}

// A composition that crosses midnight stays attached to the date on which it started.
function reconcileJournalDay() {
  const u = ui.weather;
  const today = todayKey();
  if (u.localDay === today) return false;
  const oldDay = u.localDay;
  u.localDay = today;
  if (u.editDate === oldDay && !drafts.has(oldDay)) {
    resetEditor();
    u.editDate = today;
    if (u.selected === oldDay) setReviewDate(today);
  }
  return true;
}

function checkJournalDay() {
  if (!reconcileJournalDay()) return false;
  if (activeTab === "weather") {
    const input = document.getElementById("mood-text");
    const cursor = input && document.activeElement === input ? [input.selectionStart, input.selectionEnd] : null;
    renderWeather();
    if (cursor) {
      const field = document.getElementById("mood-text");
      field.focus({ preventScroll: true });
      field.setSelectionRange(...cursor);
    }
    toast(ui.weather.editDate === todayKey() ? "新的一天，已切换到今天" : "已跨天，仍在编辑 " + ui.weather.editDate);
  } else if (activeTab === "quest") renderQuest();
  return true;
}
