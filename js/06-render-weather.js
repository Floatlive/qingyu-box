/* ==========================================================
   06-render-weather.js
   渲染：页面通用工具、ui 状态、天气页
   ========================================================== */
/* ============================================================
   十一、图标：天气手绘 SVG + 导航线条 SVG
   ============================================================ */
function weatherGlyph(id, cls) {
  return lifeIcon(id, cls || "glyph");
}

// 导航其余图标（线条风）
function navIcon(name, cls) {
  return lifeIcon(name, cls || "glyph");
}
/* ============================================================
   十二、界面本地状态（对应各组件 useState）
   ============================================================ */
const now0 = new Date();
const ui = {
  aiConfig: readAiConfig(),
  weather: {
    text: "", tag: null, editDate: todayKey(now0), localDay: todayKey(now0),
    calY: now0.getFullYear(), calM: now0.getMonth(), selected: todayKey(now0),
    confirmId: null, removed: null, discardConfirm: false, hydrated: false,
    cause: "", intensity: null, picture: null, detailsOpen: false,
    writingCue:null, letterOpen:false, letterMode:"listen", letterBusy:false, letter:null, letterNotice:"",
    trendDate: null, promptIndex: 0, query: "", filter: "", causeFilter: "", favoritesOnly: false, limit: 21, range: null, period: "last7", moreTags: false,
    aiBusy: false, aiMsg: null, aiOpen: false },
  quest: { maxMinutes: 0, limit: 10, openForm: false, text: "", difficulty: "easy", minutes: "15", error: null, confirmId: null },
  cooler: { text: "", edit: "", result: null, logId: null, saveFailed: false, until: null, copied: false, confirmId: null },
  alarm: {
    newTime: "22:00",
    newLabel: "",
    newWeekdays: [0, 1, 2, 3, 4, 5, 6],
    deleteReminderId: null,
    perm: typeof Notification !== "undefined" ? Notification.permission : "unknown",
    notice: null,
    newBedTask: "",
    hopeInput: state.bedHope.text || "",
    breathing: false,
    breathIn: true,
    breathRound: 1,
    breathText: "",
    goodNightIdx: 0,
    bedConfirm: null,
    forecastOpen: false,
    settingsOpen: false,
    remindersOpen: false,
  },
};

function esc(s) {
  return String(s == null ? "" : s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

/* ============================================================
   十三、渲染总控
   ============================================================ */
let activeTab = "weather";

function openShelf(target) {
  if (activeTab !== "weather") switchTab("weather");
  if (target === "calendar") return jumpToJournal("calendar");
  const u = ui.weather;
  u.range = null;
  u.favoritesOnly = target === "favorites";
  for (const id of ["history-query", "history-filter", "cause-filter"]) {
    document.getElementById(id).value = "";
  }
  filterHistory();
  jumpToJournal("history");
}

function refreshShelf() {
  document.getElementById("shelf-total").textContent = state.moods.length;
  document.getElementById("shelf-favorites").textContent = state.moods.filter(m=>m.favorite).length;
}

function renderAll() {
  const render = { weather: renderWeather, quest: renderQuest, cooler: renderCooler, alarm: renderAlarm };
  if (!Object.hasOwn(render, activeTab)) activeTab = "weather";
  document.querySelectorAll(".tab").forEach((btn) => {
    btn.setAttribute("aria-current", btn.dataset.tab === activeTab ? "page" : "false");
    btn.classList.toggle("on", btn.dataset.tab === activeTab);
  });
  document.querySelectorAll(".view").forEach((v) => {
    v.classList.toggle("active", v.dataset.view === activeTab);
  });
  if (activeTab !== "weather") refreshShelf();
  render[activeTab]();
}

/* ============================================================
   十四、情绪天气渲染
   ============================================================ */
function journalSky() {
  return MOOD_TAGS.find(tag => tag.id === ui.weather.tag)?.w || "clear";
}
function journalIntro() {
  const { editDate } = ui.weather;
  const today = todayKey();
  const now = editDate === today;
  const recent = Array.from({ length: 7 }, (_, i) => addDays(today, i - 6));
  const byDate = new Map(state.moods.map(m => [m.date, m]));
  const sky = journalSky();
  return `<header class="page-intro journal-intro">
    ${coastline(sky)}
    <div class="lake-actions" role="group" aria-label="选择日记风景">
      ${["sunset","rain","stars"].map(key => `<button type="button" data-lake="${key}" aria-pressed="${key === journalScene(sky)}">${lakeScenes[key].title}</button>`).join("")}
    </div>
    <div class="intro-copy">
      <p class="intro-label">${lifeIcon("calendar")}${editDate.slice(0, 4)}年${formatCnDate(editDate)}</p>
      <h1 tabindex="-1">${now ? "今天心情怎么样？" : "那天过得怎么样？"}</h1>
    </div>
  </header>
    <div class="recent-days" role="group" aria-label="选择最近七天的日记">
      ${recent.map(key => {
        const day = parseKey(key);
        const entry = byDate.get(key);
        const weather = entry?.weather;
        return `<button type="button" data-day="${key}" data-weather="${weather || ""}"
          aria-pressed="${key === editDate}" onclick="editJournalDay('${key}', false)"
          aria-label="${formatCnDate(key)}，${weather ? weatherLabel(weather) : "未记录"}">
          <span>${key === today ? "今天" : WEEK[day.getDay()]}</span>
          <strong>${day.getDate()}</strong>
          ${entry ? weatherGlyph(weather, "life-icon") : '<i aria-hidden="true"></i>'}
        </button>`;
      }).join("")}
    </div>`;
}

function updateDraftControls() {
  const u = ui.weather;
  const date = u.editDate;
  const hasDraft = drafts.has(date);
  const followup = document.getElementById("journal-next");
  if (followup) followup.hidden = hasDraft || !u.text.trim() && !u.tag;
  const action = document.getElementById("edit-selected");
  if (action && date === u.selected) action.textContent = calendarEditLabel(date);
  const hint = document.getElementById("journal-prompt");
  if (hint) hint.hidden = !!u.text || !!u.writingCue;
  if (DEMO) document.getElementById("weather-ai").hidden = !u.text.trim();
  // Typing updates the editor in place. Never offer an example over a draft.
  const example = DEMO && document.getElementById("demo-first-letter");
  if (example) {
    const showExample = date === todayKey() && !u.text && !u.tag && !u.picture && !u.letterOpen && !u.writingCue;
    example.hidden = !showExample;
    document.getElementById("demo-quest").hidden = !showExample;
    document.getElementById("letter-open").hidden = showExample;
    document.getElementById("mood-submit").hidden = showExample;
  }

  const pending = pendingDrafts.has(date);
  const status = document.getElementById("draft-status");
  const canRecord = !!(u.text.trim() || u.tag);
  const recorded = state.moods.some(m => m.date === date);
  const saved = recorded && !hasDraft && canRecord;
  // 不把配图草稿当成日记，也不把暂存在当前页的文字说成已落盘。
  const message = pending ? (hasDraft ? "仅暂存在此页面，关闭前请另存" : "本机草稿清理失败")
    : hasDraft && !canRecord ? "选心情或写一句再保存"
    : hasDraft ? (DEMO ? "草稿 · 刷新后清除" : "草稿已存本机")
    : saved ? (DEMO ? "已记录 · 刷新后清除" : "日记已保存")
    : recorded ? "原记录保留中"
    : DEMO ? "体验版 · 刷新后重置" : "选心情或写一句";
  if (status.textContent !== message) status.textContent = message;
  status.setAttribute?.("data-state", pending ? "error" : saved ? "saved" : hasDraft ? "draft" : "empty");
  status.classList?.toggle?.("warning", pending);
  document.getElementById("mood-submit").disabled = !canRecord || saved;
  const discard = document.getElementById("discard-draft");
  discard.hidden = !hasDraft;
  discard.textContent = u.discardConfirm ? "确认放弃" : "放弃草稿";
  document.getElementById("cancel-discard").hidden = !u.discardConfirm;
  const list = document.getElementById("other-drafts");
  const dates = [...drafts.keys()].filter(key => key !== date && key <= todayKey()).sort().reverse();
  list.hidden = dates.length === 0;
  if (dates.length && list.childElementCount !== dates.length + 1) {
    list.innerHTML = `<option value="">其他草稿 (${dates.length})</option>` +
      dates.map(key => `<option value="${key}">${key}</option>`).join("");
  }
}

function openActivity(tab) {
  switchTab(tab);
  if (tab === "alarm") {
    const section = document.getElementById("breathing");
    section.scrollIntoView({ block: "center" });
    section.querySelector("button").focus({ preventScroll: true });
  }
}

function nextActivity(weather) {
  let tab = "quest", label = "看看今天的小冒险";
  if (weather === "storm") {
    tab = "cooler";
    label = "想好再说，去冷静改写";
  } else if (weather === "muggy" || weather === "fog") {
    tab = "alarm";
    label = "去入睡页做一轮呼吸练习";
  }
  return `<button type="button" id="journal-next" onclick="openActivity('${tab}')">
    ${lifeIcon(tab)}<span>${label}</span>
  </button>`;
}

function causeOptions(selected) {
  return MOOD_CAUSES.map(name => `<option ${name === selected ? "selected" : ""}>${name}</option>`).join("");
}

function describeDetails(entry) {
  const { cause, intensity } = moodDetails(entry);
  return (cause ? " · " + cause : "") + (intensity ? " · 强度 " + intensity + "/10" : "");
}

function detailsLabel() {
  const u = ui.weather;
  if (u.detailsOpen) return "收起细节 −";
  return describeDetails(u).slice(3) || "原因与强度 ＋";
}

function toggleMoodDetails() {
  const u = ui.weather;
  u.detailsOpen = !u.detailsOpen;
  const button = document.getElementById("details-toggle");
  button.setAttribute("aria-expanded", String(u.detailsOpen));
  button.textContent = detailsLabel();
  document.getElementById("mood-details").hidden = !u.detailsOpen;
}

function updateMoodDetails() {
  Object.assign(ui.weather, moodDetails({
    picture: ui.weather.picture,
    cause: document.getElementById("mood-cause").value,
    intensity: Number(document.getElementById("mood-intensity").value),
  }));
  captureDraft();
  updateDraftControls();
}

function pictureHtml(id) {
  const key = journalPicture(id);
  if (!key) return "";
  const credit = key === "helix" ? " · Courtesy NASA/JPL-Caltech" : "";
  return `<span class="journal-picture" data-picture="${key}" role="img" aria-label="${JOURNAL_PICTURES[key]}${credit}"></span>`;
}

function picturePreview() {
  const id = ui.weather.picture;
  if (!id) return "";
  return `<div class="picture-preview">
    <button type="button" aria-label="更换配图，当前为${JOURNAL_PICTURES[id]}" onclick="togglePictures()">
      ${pictureHtml(id)}
    </button>
    <button type="button" id="remove-picture" aria-label="移除配图" onclick="choosePicture(null)">×</button>
  </div>`;
}

function pictureOptions(offset) {
  const u = ui.weather;
  const scene = featuredScene(u.editDate, offset);
  const label = offset ? "湖畔风景" : u.editDate === todayKey() ? "今日精选" : "当日精选";
  const option = (id, title) => `<button type="button" data-choice="${id}" aria-pressed="${u.picture === id}"
      onclick="choosePicture('${id}')">${pictureHtml(id)}<span>${title}</span></button>`;
  return `<div class="picture-options">
    ${option(scene, label)}
    ${option("helix", JOURNAL_PICTURES.helix)}
  </div>
  <div class="picture-footer">
    <button type="button" id="next-picture" class="text-action" onclick="showPictures(${(offset + 1) % JOURNAL_SCENES.length})">换一幅风景</button>
    <small>Courtesy NASA/JPL-Caltech</small>
  </div>`;
}

// 只更新选图区域，让正文、光标、已经打开的回信和输入法状态保持原样。
function showPictures(offset = 0) {
  const box = document.getElementById("picture-options");
  const browsing = !box.hidden;
  box.innerHTML = pictureOptions(offset);
  box.hidden = false;
  document.getElementById("picture-preview").hidden = true;
  document.getElementById("picture-toggle").setAttribute("aria-expanded", "true");
  const focus = browsing ? "#next-picture" : '[aria-pressed="true"]';
  (box.querySelector(focus) || box.querySelector("button")).focus({preventScroll:true});
  box.scrollIntoView({block:"nearest"});
}

function togglePictures() {
  const box = document.getElementById("picture-options");
  if (box.hidden) return showPictures();
  box.hidden = true;
  box.innerHTML = "";
  document.getElementById("picture-preview").hidden = false;
  const button = document.getElementById("picture-toggle");
  button.setAttribute("aria-expanded", "false");
  button.focus({preventScroll:true});
}

function choosePicture(id) {
  if (id !== null && !journalPicture(id)) return;
  ui.weather.picture = id;
  captureDraft();
  updateDraftControls();
  const preview = document.getElementById("picture-preview");
  preview.innerHTML = picturePreview();
  const trigger = document.getElementById("picture-toggle");
  trigger.querySelector("span").textContent = id ? "换图" : "配图";
  if (id) togglePictures();
  else trigger.focus({preventScroll:true});
}

function renderWeather() {
  const el = document.getElementById("view-weather");
  const u = ui.weather;
  reconcileJournalDay();
  const t = u.editDate;
  const isToday = t === todayKey();
  const existing = state.moods.find((m) => m.date === t);
  if (!u.hydrated) {
    const entry = drafts.get(t) || existing;
    u.text = entry?.text || "";
    u.tag = entry?.tag || null;
    Object.assign(u, moodDetails(entry));
    u.hydrated = true;
  }
  const commonTags = MOOD_TAGS.slice(0, 6);
  const selectedExtra = MOOD_TAGS.find((item) => item.id === u.tag && !commonTags.includes(item));
  const tagButton = (item) => `<button type="button" data-mood="${item.id}" class="chip ${u.tag === item.id ? "on" : ""}" aria-pressed="${u.tag === item.id}" onclick="toggleMoodTag('${item.id}')">${commonTags.includes(item) ? moodIcon(item.w) : ""}<span>${item.label}</span></button>`;
  const tagGroups = [
    { label: "轻松 · 有劲", weather: "sunny" },
    { label: "平淡 · 想歇歇", weather: "cloudy" },
    { label: "低落 · 没力气", weather: "overcast" },
    { label: "委屈 · 想被关心", weather: "rain" },
    { label: "生气 · 有点烦", weather: "storm" },
    { label: "焦虑 · 有压力", weather: "muggy" },
    { label: "迷茫 · 理不清", weather: "fog" },
  ];
  syncSceneTone();
  let html = journalIntro();

  if (isToday && hasRainStreak(state.moods)) {
    html += `<p class="card dashed small" style="padding:12px 14px;">连续三天是雨或雷。不必急着变晴，可以只做一件很小的事，比如出门走十分钟。</p>`;
  }

  // 记录卡片
  html += `<div class="journal-layout">
    <div class="journal-main">
    <section class="card mood-compose" id="journal-editor">
    <div class="section-heading">
      <h2 class="compose-label">${lifeIcon("heart")}${isToday ? "此刻的心情" : "那天的心情"}</h2>
      <div class="jump-links">
        <button type="button" onclick="jumpToJournal('calendar')">日历</button>
        <button type="button" onclick="jumpToJournal('journal-report')">回顾</button>
        <button type="button" onclick="jumpToJournal('history')">记录</button>
      </div>
    </div>
    ${isToday ? "" : `<div class="editing-date section-heading">
      <span>正在${existing ? "编辑" : "补记"} ${t.slice(0,4)}年${formatCnDate(t)}</span>
      <button id="return-today" class="text-action" onclick="editJournalDay(todayKey(), false)">回今天</button>
    </div>`}
    <div id="mood-tags" role="group" aria-label="情绪状态">
      <div class="mood-common">${commonTags.map(tagButton).join("")}</div>
      ${!u.moreTags && selectedExtra ? `<div class="mood-selected"><span class="tiny muted">已选</span>${tagButton(selectedExtra)}</div>` : ""}
      <div id="mood-more" ${u.moreTags ? "" : "hidden"}>
        ${u.moreTags ? tagGroups.map((group) => `<div class="mood-group" role="group" aria-label="${group.label}">
          <p class="tiny muted">${group.label}</p>
          <div class="wrap">${MOOD_TAGS.filter((item) => item.w === group.weather && !commonTags.includes(item)).map(tagButton).join("")}</div>
        </div>`).join("") : ""}
      </div>
    </div>
    <div class="mood-extras">
      <button class="text-action mood-more-toggle" aria-expanded="${u.moreTags}" aria-controls="mood-more" onclick="toggleMoodTags()">${u.moreTags ? "收起心情 −" : "更多心情 ＋"}</button>
      <button type="button" id="picture-toggle" class="text-action" aria-expanded="false" aria-controls="picture-options" onclick="togglePictures()">${lifeIcon("picture")}<span>${u.picture ? "换图" : "配图"}</span></button>
      <button id="details-toggle" class="text-action" aria-expanded="${u.detailsOpen}" aria-controls="mood-details" onclick="toggleMoodDetails()">${detailsLabel()}</button>
    </div>
    <div id="picture-options" role="group" aria-label="选择日记配图" hidden onkeydown="if(event.key==='Escape')togglePictures()"></div>
    <div id="picture-preview">${picturePreview()}</div>
    <div class="detail-fields" id="mood-details" ${u.detailsOpen ? "" : "hidden"}>
      <label>心情原因<select class="txt" id="mood-cause" onchange="updateMoodDetails()">
        <option value="">不填写</option>${causeOptions(u.cause)}
      </select></label>
      <label>强度（1 弱 10 强）<select class="txt" id="mood-intensity" onchange="updateMoodDetails()">
        <option value="">不填写</option>
        ${Array.from({ length: 10 }, (_, i) => `<option value="${i + 1}" ${i + 1 === u.intensity ? "selected" : ""}>${i + 1} / 10</option>`).join("")}
      </select></label>
    </div>
    <div class="writing-area">
      ${writingCueHtml()}
      <textarea id="mood-text" aria-label="写日记" ${u.writingCue ? 'aria-describedby="cue-question"' : ""} maxlength="200" placeholder="${isToday ? "写下今天值得记住的一刻…" : "还记得那天发生了什么吗？"}" oninput="weatherTyping(this.value)"></textarea>
      <div id="journal-prompt" ${u.text || u.writingCue ? "hidden" : ""}>${promptHtml()}</div>
      <div class="writing-footer">
        <span id="draft-status" class="tiny muted" role="status" aria-atomic="true"></span>
        <button id="discard-draft" class="text-action" hidden onclick="discardDraft()"></button>
        <button id="cancel-discard" class="text-action" hidden onclick="ui.weather.discardConfirm=false;updateDraftControls()">取消</button>
        <span id="mood-length" class="tiny muted">${u.text.length} / 200</span>
      </div>
    </div>
    <div class="compose-actions">
      <button id="letter-open" class="btn" type="button" aria-expanded="${u.letterOpen}" onclick="showLetter()">${lifeIcon("envelope")}心情回信</button>
      <button id="mood-submit" class="btn primary block" disabled onclick="submitMood()" aria-describedby="draft-status">
      ${lifeIcon("bookmark")}${existing ? "更新记录" : isToday ? "记下今天" : "保存补记"}
      </button>
      ${DEMO && isToday ? `
        <button id="demo-quest" class="btn" type="button" onclick="tryDemoQuest()">${lifeIcon("quest")}${state.questLogs.some(q=>q.date===t) ? "查看冒险" : "抽个冒险"}</button>
        <button id="demo-first-letter" class="btn primary" type="button" onclick="tryDemoLetter()">${lifeIcon("envelope")}体验示例回信</button>` : ""}
    </div>
    ${u.letterOpen ? letterPanel() : ""}
    <div class="mood-tools">
      <select id="other-drafts" hidden aria-label="打开其他日期的草稿" onchange="if(this.value)editJournalDay(this.value)"></select>
      <button id="weather-ai" class="btn ghost" ${u.letterBusy?"disabled":""} onclick="ui.weather.aiBusy ? cancelAi('weather', true) : runWeatherAi()">
        ${u.aiBusy && !u.letterBusy ? "取消识别" : moodSuggestionLabel()}
      </button>
      <button class="btn ghost personal-only" aria-expanded="${u.aiOpen}" onclick="toggleWeatherAiPanel()">AI 设置</button>
    </div>
    <div id="weather-live" aria-live="polite">${weatherLiveHtml()}</div>
    ${isToday && existing ? nextActivity(existing.weather) : ""}
    ${u.aiMsg ? `<p id="weather-message" role="status" class="small" style="margin-top:10px;color:var(--ink-soft);">${esc(u.aiMsg)}</p>` : ""}
    ${u.aiOpen ? aiSettingsPanel("weather") : ""}
  </section>`;

  html += `<section class="card history-card" id="history" tabindex="-1">
    <div class="section-heading"><h2>${lifeIcon("note")}心情记录</h2>
      <button type="button" id="reset-history" class="text-action" onclick="resetHistory()">清除筛选</button>
    </div>
    ${u.removed ? `<div class="undo-delete" role="status"><span>已删除 ${formatCnDate(u.removed.date)} 的记录</span>
      <button class="text-action" id="undo-delete" onclick="undoMoodDelete()">撤销</button></div>` : ""}
    <div class="history-tools">
      <input id="history-query" type="search" class="txt" aria-label="搜索正文、日期、心情标签或原因" placeholder="搜索心情记录" value="${esc(u.query)}" oninput="filterHistory()">
      <select id="history-filter" class="txt" aria-label="按天气筛选" onchange="filterHistory()">
        <option value="">全部天气</option>
        ${WEATHERS.map(w => `<option value="${w.id}" ${w.id === u.filter ? "selected" : ""}>${w.label}</option>`).join("")}
      </select>
      <div class="history-filters">
        <select id="cause-filter" class="txt" aria-label="按心情原因筛选" onchange="filterHistory()">
          <option value="">全部原因</option>${causeOptions(u.causeFilter)}
        </select>
        <button id="favorites-only" class="btn" aria-pressed="${u.favoritesOnly}" onclick="ui.weather.favoritesOnly=!ui.weather.favoritesOnly;filterHistory()">${lifeIcon("heart")}只看收藏</button>
      </div>
    </div>
    <button type="button" id="history-range" class="text-action" hidden onclick="clearHistoryRange()"></button>
    <p class="small muted history-count" role="status" id="history-count"></p>
    <div id="history-results"></div>
    <button id="history-more" class="btn ghost block" onclick="ui.weather.limit += 21; renderHistory()">查看更多</button>
  </section>
  </div>
  <div class="journal-review" id="review">${reviewHtml()}</div>
  </div>`;
  el.innerHTML = html;
  // HTML 解析会忽略 textarea 起始标签后的第一个换行，直接回填才能保留原稿。
  document.getElementById("mood-text").value = u.text;
  updateDraftControls();
  renderHistory();
}

function jumpToJournal(id) {
  const target = document.getElementById(id);
  target.focus({ preventScroll: true });
  target.scrollIntoView({ block: "start" });
}

function resetHistory() {
  const input = document.getElementById("history-query");
  input.value = "";
  document.getElementById("history-filter").value = "";
  document.getElementById("cause-filter").value = "";
  ui.weather.favoritesOnly = false;
  ui.weather.range = null;
  filterHistory();
  input.focus();
}

function filterHistory() {
  const u = ui.weather;
  u.query = document.getElementById("history-query").value;
  u.filter = document.getElementById("history-filter").value;
  u.causeFilter = document.getElementById("cause-filter").value;
  document.getElementById("favorites-only").setAttribute?.("aria-pressed", String(u.favoritesOnly));
  u.limit = 21;
  u.confirmId = null;
  renderHistory();
}

function renderHistory() {
  const u = ui.weather;
  refreshShelf();
  const query = u.query.trim().toLowerCase();
  const labels = new Map(MOOD_TAGS.map(tag => [tag.id, tag.label]));
  const range = document.getElementById("history-range");
  range.hidden = !u.range;
  if (u.range) {
    range.textContent = rangeLabel(u.range.first, u.range.last) + "  ×";
    range.setAttribute?.("aria-label", `移除日期筛选，从 ${u.range.first} 到 ${u.range.last}`);
  }
  document.getElementById("reset-history").hidden = !u.range && !u.query && !u.filter && !u.causeFilter && !u.favoritesOnly;
  const matches = state.moods.filter(m =>
    (!u.range || (m.date >= u.range.first && m.date <= u.range.last)) &&
    (!u.filter || m.weather === u.filter) &&
    (!u.causeFilter || m.cause === u.causeFilter) && (!u.favoritesOnly || m.favorite) &&
    (!query || [m.text, m.date, m.cause, formatCnDate(m.date), labels.get(m.tag), weatherLabel(m.weather)].join(" ").toLowerCase().includes(query))
  );
  document.getElementById("history-count").textContent = !state.moods.length
    ? "写下第一篇日记后，就能在这里回看。"
    : matches.length ? (matches.length > u.limit ? `显示 ${u.limit} / ${matches.length} 条` : `共 ${matches.length} 条`)
      : u.favoritesOnly && !state.moods.some(m=>m.favorite) ? "还没有收藏。点「清除筛选」，就可以从全部记录里收藏日记。" : "没有符合条件的记录，试试清除筛选。";
  document.getElementById("history-more").hidden = matches.length <= u.limit;
  document.getElementById("history-results").innerHTML = matches.slice(0, u.limit).map(m => `
      <article class="entry" data-weather="${m.weather}">
        ${weatherGlyph(m.weather, "glyph md")}
        <div class="body">
          <p class="meta">${parseKey(m.date).getFullYear()}年${formatCnDate(m.date)} · ${weatherLabel(m.weather)}${labels.has(m.tag) ? " · " + labels.get(m.tag) : ""}${describeDetails(m)}</p>
          <p class="txt-line">${m.text ? esc(m.text) : "只选了标签"}</p>
          ${pictureHtml(m.picture)}
          <p class="small muted" style="margin-top:2px;">${esc(m.comment)}</p>
          <button id="fav-${m.id}" class="text-action favorite" aria-pressed="${m.favorite === true}" onclick="toggleFavorite('${m.id}')">${m.favorite ? "已收藏" : "收藏"}</button>
          ${isJournalDate(m.date) && m.date <= todayKey() ? `<button class="text-action edit-entry" onclick="editJournalDay('${m.date}')">编辑</button>` : ""}
          <button id="delete-${m.id}" class="text-action delete-entry" onclick="moodDelete('${m.id}')">
            ${u.confirmId === m.id ? "再点一次删除" : "删除这条"}
          </button>
          ${u.confirmId === m.id ? `<button class="text-action" onclick="cancelMoodDelete('${m.id}')">取消</button>` : ""}
        </div>
      </article>`).join("");
}

function weatherLiveHtml() {
  const u = ui.weather;
  const trimmed = u.text.trim();
  if (!trimmed && !u.tag) return "";
  const weather = mapMood(trimmed, u.tag);
  const comment = pickComment(weather, `${u.editDate}|${trimmed}|${u.tag || ""}`);
  return `<div class="preview-box" data-weather="${weather}">
    ${weatherGlyph(weather, "glyph")}
    <div style="min-width:0;">
      <p class="wlabel">${weatherLabel(weather)}</p>
      <p class="wcomment">${esc(comment)}</p>
    </div>
  </div>`;
}

function reviewHtml() {
  return state.moods.length ? reportHtml() + calendarHtml() : calendarHtml() + reportHtml();
}

function refreshReview(focusId) {
  document.getElementById("review").innerHTML = reviewHtml();
  document.getElementById(focusId)?.focus?.({ preventScroll: true });
}

function setPeriod(period) {
  ui.weather.period = period;
  document.getElementById("journal-report").outerHTML = reportHtml();
  document.getElementById("stat-" + period)?.focus?.({ preventScroll: true });
}

function calendarEditLabel(date) {
  if (drafts.has(date)) return "继续草稿";
  if (state.moods.some(entry => entry.date === date)) return "编辑这天";
  return date === todayKey() ? "写下今天" : "补记这天";
}

function calendarHtml() {
  const u = ui.weather;
  const y = u.calY;
  const m = u.calM;
  const firstDow = (new Date(y, m, 1).getDay() + 6) % 7;
  const days = new Date(y, m + 1, 0).getDate();
  const byDate = new Map(state.moods.map((x) => [x.date, x]));
  const selectedEntry = byDate.get(u.selected);

  const today = todayKey();
  let h = `<section class="card calendar-card" id="calendar" tabindex="-1">
    <div class="cal-head">
      <h2 aria-live="polite">${y}年${m + 1}月</h2>
      <div class="cal-nav">
        <button id="cal-today" class="text-action" onclick="calToday()">今天</button>
        <button id="cal-prev" onclick="calMove(-1)" aria-label="上个月">‹</button>
        <button id="cal-next" onclick="calMove(1)" aria-label="下个月">›</button>
      </div>
    </div>
    <div class="cal-grid">
      ${["一", "二", "三", "四", "五", "六", "日"].map((d) => `<div class="cal-dow">${d}</div>`).join("")}`;
  for (let i = 0; i < firstDow; i++) h += `<div class="cal-cell pad"></div>`;
  for (let day = 1; day <= days; day++) {
    const key = todayKey(new Date(y, m, day));
    const entry = byDate.get(key);
    h += `<button type="button" id="day-${key}" ${key > today ? "data-future" : ""} class="cal-cell ${u.selected === key ? "sel" : ""}" data-weather="${entry ? entry.weather : ""}"
      aria-label="${formatCnDate(key)}，${entry ? weatherLabel(entry.weather) : "无记录"}" aria-pressed="${u.selected === key}" ${key === today ? 'aria-current="date"' : ""}
      tabindex="${u.selected === key ? 0 : -1}" onkeydown="calKey(event)" onclick="calSelect('${key}')">
      <span>${day}</span>
      ${entry ? weatherGlyph(entry.weather, "glyph sm") : `<span class="glyph sm"></span>`}
    </button>`;
  }
  h += `</div><div class="selected-day" role="status">`;
  if (selectedEntry) {
    h += `<div class="entry" data-weather="${selectedEntry.weather}">
      ${weatherGlyph(selectedEntry.weather, "glyph md")}
      <div class="body">
        <p class="meta">${formatCnDate(selectedEntry.date)} · ${weatherLabel(selectedEntry.weather)}${describeDetails(selectedEntry)}</p>
        <p class="txt-line">${selectedEntry.text ? esc(selectedEntry.text) : "只选了标签"}</p>
        ${pictureHtml(selectedEntry.picture)}
        <p class="small muted" style="margin-top:2px;">${esc(selectedEntry.comment)}</p>
      </div>
    </div>`;
  } else {
    h += `<p class="small muted">${formatCnDate(u.selected)}${u.selected > today ? " 还没到这一天。" : " 暂无记录。"}</p>`;
  }
  if (u.selected <= today) {
    const action = calendarEditLabel(u.selected);
    h += `<button class="btn block calendar-edit" id="edit-selected" onclick="editJournalDay('${u.selected}')">${action}</button>`;
  }
  return h + `</div></section>`;
}


// 灵感只改变问题。只有体验页允许填入例句，并且仅在空白时使用。
const WRITING_PROMPTS = [
  ["今天因为什么笑了？", "路口的狗狗认出了我，隔着半条街就开始摇尾巴。", "sunny", "生活", 8],
  ["哪件事还挂在心上？", "明早要第一次独立开会，我有点担心会忘词。", "muggy", "工作", 6],
  ["今天有没有一句话，没来得及说？", "说好一起吃饭，却又临时取消了。等了那么久，我真的很生气。", "storm", "人际", 7],
  ["什么时候觉得最自在？", "关了手机，坐在阳台听雨，什么也不用赶。", "cloudy", "生活", 4],
  ["今天哪一刻想把时间按停？", "树影落在车窗上，一排排往后跑。我差点忘了看手机。", "cloudy", "生活", 4],
  ["最近有什么事，你终于说了算？", "今晚推掉了不想去的聚会，给自己留了一个晚上。", "sunny", "人际", 6],
  ["今天做了哪件没人看到的小事？", "出门前把楼道里的纸箱挪到一旁，门终于能开到底了。", "cloudy", "生活", 3],
  ["今天最想听见谁的声音？", "路过旧书店，突然很想再听听以前同桌的笑声。", "rain", "人际", 5],
  ["哪件事没有想象中难？", "第一次自己换灯泡，拧好开灯，房间一下就亮了。", "sunny", "生活", 7],
  ["今天哪句话让你松了口气？", "同事说开会可以带提纲，我终于不用背稿子了。", "sunny", "工作", 6],
  ["你想把什么留到明天？", "还有两页资料没读完，眼睛已经睁不开了，明早再看。", "overcast", "学习", 5],
  ["今天有哪件事你想重来一次？", "讨论时急着表达，没听完朋友的最后一句。", "muggy", "人际", 4],
  ["哪种味道勾起了回忆？", "邻居在煮玉米，一瞬间想起小时候外婆家的厨房。", "cloudy", "家庭", 5],
  ["今天和昨天有什么小小的不同？", "往常会坐电梯，今天走了楼梯，发现二楼还有扇圆窗。", "sunny", "生活", 4],
];

function promptQuestion() {
  const { editDate } = ui.weather;
  const [question] = currentWritingPrompt();
  return editDate === todayKey() ? question : question.replace("今天", "那天");
}
function promptHtml() {
  return `<span aria-live="polite">${lifeIcon("note")}${esc(promptQuestion())}</span>
    <button type="button" class="text-action" id="pin-prompt" onclick="pinPrompt()">围绕它写</button>
    <button type="button" class="text-action" id="next-prompt" onclick="nextPrompt()">换一句</button>
    ${DEMO ? '<button type="button" class="text-action" onclick="tryExample()" id="try-example">填入示例</button>' : ""}`;
}
function pinPrompt() {
  const u = ui.weather;
  if (u.text || u.writingCue) return;
  u.writingCue = { mode:"prompt", source:"写作灵感", question:promptQuestion() };
  if (u.letterOpen) showLetter();
  else renderWeather();
  focusWritingArea();
}
function nextPrompt() {
  ui.weather.promptIndex++;
  document.getElementById("journal-prompt").innerHTML = promptHtml();
  if (ui.weather.writingCue?.mode === "prompt") {
    ui.weather.writingCue.question = promptQuestion();
  } else {
    document.getElementById("next-prompt").focus({preventScroll:true});
  }
}
function tryExample() {
  const u = ui.weather;
  if (!DEMO || u.text || u.writingCue) return;
  const [, text, tag, cause, intensity] = currentWritingPrompt();
  u.tag = u.tag || tag;
  u.cause = u.cause || cause;
  u.intensity = u.intensity || intensity;
  weatherTyping(text);
  renderWeather();
  document.getElementById("mood-submit")?.focus?.({preventScroll:true});
}


/* One-click entry point for the isolated, offline demo only. */
function tryDemoLetter() {
  const u = ui.weather;
  if (!DEMO || u.text || u.tag || u.picture || u.writingCue || u.editDate !== todayKey()) return;
  tryExample();
  u.letterOpen = true;
  u.letterMode = "listen";
  runLetter(false);
  const panel = document.getElementById("letter-panel");
  if (panel) {
    panel.tabIndex = -1;
    panel.focus?.({preventScroll:true});
    panel.scrollIntoView?.({block:"nearest"});
  }
}
