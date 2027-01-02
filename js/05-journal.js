/* 日记编辑日期与月历浏览日期独立。草稿只存在本机，按日期分开存放。 */
const DRAFT_PREFIX = "qingyu-draft-v1:";
const drafts = new Map();
const pendingDrafts = new Set();
const draftSources = new Map();

function readJournalDrafts() {
  try {
    for (let n = 0; n < journalStorage().length; n++) {
      const key = journalStorage().key(n);
      if (!key || !key.startsWith(DRAFT_PREFIX)) continue;
      const date = key.slice(DRAFT_PREFIX.length);
      if (!isJournalDate(date)) continue;
      try {
        const raw = journalStorage().getItem(key);
        draftSources.set(date, raw);
        const draft = JSON.parse(raw);
        if (typeof draft?.text !== "string" || draft.text.length > 200) continue;
        const tag = MOOD_TAGS.some(item => item.id === draft.tag) ? draft.tag : null;
        const details = moodDetails(draft);
        if (draft.text.trim() || tag || details.cause || details.intensity || details.picture) {
          drafts.set(date, { text: draft.text, tag, ...details });
        }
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
    if ((journalStorage().getItem(key) ?? null) !== (draftSources.get(date) ?? null)) {
      if (draft) pendingDrafts.add(date);
      else pendingDrafts.delete(date);
      return;
    }
    if (raw) journalStorage().setItem(key, raw);
    else journalStorage().removeItem(key);
    draftSources.set(date, raw);
    pendingDrafts.delete(date);
  } catch {
    pendingDrafts.add(date);
  }
}

function captureDraft() {
  const u = ui.weather;
  const saved = state.moods.find(m => m.date === u.editDate);
  const changed = u.text !== (saved?.text || "") || u.tag !== (saved?.tag || null)
    || u.cause !== (saved?.cause || "") || u.intensity !== (saved?.intensity || null)
    || u.picture !== (saved?.picture || null);
  if (changed && (u.text.trim() || u.tag || u.cause || u.intensity || u.picture)) {
    storeDraft(u.editDate, { text: u.text, tag: u.tag, ...moodDetails(u) });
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
  clearLetter();
  u.letterOpen = false;
  u.writingCue = null;
  u.promptIndex = 0;
  u.hydrated = false;
  u.moreTags = false;
  u.detailsOpen = false;
  u.aiMsg = null;
  cancelAi("weather");
  u.confirmId = null;
  u.discardConfirm = false;
}

function setReviewDate(key) {
  const date = parseKey(key);
  Object.assign(ui.weather, { selected: key, trendDate: key, calY: date.getFullYear(), calM: date.getMonth() });
}

function editJournalDay(key, focus = true) {
  if (!isJournalDate(key) || key > todayKey()) return false;
  const u = ui.weather;
  if (u.editDate !== key) {
    resetEditor();
    u.editDate = key;
  }
  setReviewDate(key);
  u.period = key === todayKey() ? "last7" : "month";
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
  questNote = "";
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
  } else if (activeTab === "quest") {
    renderQuest();
  }
  return true;
}
