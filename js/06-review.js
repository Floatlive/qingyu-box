/* 以本地自然日划分范围。空白日期与未填写强度的记录分别呈现。 */
function reviewDates(period, year, month, now = new Date()) {
  if (period === "month") return datesInMonth(year, month);
  if (period === "week") return datesInWeek(now);
  const count = period === "last30" ? 30 : 7;
  const today = todayKey(now);
  return new Set(Array.from({ length: count }, (_, i) => addDays(today, i - count + 1)));
}

function summarizeJournal(moods, dates) {
  const byDate = new Map();
  for (const entry of moods) {
    if (dates.has(entry.date) && !byDate.has(entry.date)) byDate.set(entry.date, entry);
  }
  const entries = [...byDate.values()];
  const rows = countWeathers(entries, dates).filter(r => r.count).sort((a,b) => b.count - a.count);
  const counts = new Map();
  let sum = 0, measured = 0;
  for (const entry of entries) {
    const { cause, intensity } = moodDetails(entry);
    if (cause) counts.set(cause, (counts.get(cause) || 0) + 1);
    if (intensity !== null) { measured++; sum += intensity; }
  }
  const causes = [...counts].sort((a, b) => b[1] - a[1]);
  return { byDate, rows, total: entries.length, measured, causes,
    average: measured ? (sum / measured).toFixed(1) : null };
}

function rangeLabel(first, last) {
  const short = key => key.slice(5).replace("-", "/");
  return first.slice(0, 4) === last.slice(0, 4) && first.slice(0, 4) === todayKey().slice(0, 4)
    ? `${short(first)} – ${short(last)}` : `${first} – ${last}`;
}

function intensityChart(days, stats, selected) {
  if (!stats.measured) return '<p class="small muted">这段时间没有填写心情强度。</p>';
  if (days.length === 7) {
    return `<div class="trend-label"><span>平均强度 <strong>${stats.average}</strong> / 10</span>
      <span class="muted">点选日期查看原文</span></div>${weeklyTrend(days, stats, selected)}`;
  }
  const bars = days.map(day => {
    const entry = stats.byDate.get(day);
    const { intensity: value } = moodDetails(entry);
    return `<span data-trend-date="${day}" class="${day === selected ? "current" : ""}" data-weather="${entry?.weather || ""}">
      ${value ? `<i style="height:${value * 10}%"></i>` : entry ? "<b></b>" : ""}
    </span>`;
  }).join("");
  return `<div class="trend-label">
      <span>平均强度 <strong>${stats.average}</strong> / 10</span>
      <span class="muted">已填 ${stats.measured} 天</span>
    </div>
    <div class="trend-plot" aria-hidden="true">
      <div class="trend-axis"><span>10</span><span>5</span><span>0</span></div>
      <div class="trend-bars">${bars}</div>
    </div>
    <div class="trend-dates muted" aria-hidden="true"><span>${days[0].slice(5).replace("-", "/")}</span>
      <span>${days[days.length-1].slice(5).replace("-", "/")}</span></div>
    <p class="trend-key muted">柱高表示心情强度，颜色对应天气。${stats.total > stats.measured ? "圆点表示未填强度。" : ""}</p>
  `;
}

function reviewChart(days, stats) {
  const records = days.filter(day => stats.byDate.has(day));
  const selected = stats.byDate.has(ui.weather.trendDate) ? ui.weather.trendDate : records[records.length - 1];
  const pos = records.indexOf(selected);
  return `<div class="trend">
    ${intensityChart(days, stats, selected)}
    ${records.length > 1 ? `<div class="trend-pager" role="group" aria-label="翻阅这段时间的日记">
      <button type="button" id="trend-prev" aria-disabled="${pos === 0}" onclick="stepTrend(-1)">‹ 上一篇</button>
      <span id="trend-position">${pos + 1} / ${records.length}</span>
      <button type="button" id="trend-next" aria-disabled="${pos === records.length - 1}" onclick="stepTrend(1)">下一篇 ›</button>
    </div>` : ""}
    <div id="trend-note" aria-live="polite" aria-atomic="true">${trendNote(stats.byDate.get(selected))}</div>
    <details class="trend-table">
      <summary>逐日查看</summary>
      ${records.slice().reverse().map(day => {
        const m = stats.byDate.get(day);
        const { intensity } = moodDetails(m);
        return `<button type="button" data-weather="${m.weather}" onclick="editJournalDay('${day}')" ${day > todayKey() ? "disabled" : ""}>
          <span>${formatCnDate(day)}</span>
          <span>${weatherGlyph(m.weather, "life-icon")}${weatherLabel(m.weather)}</span>
          <span>${intensity ? intensity + "/10" : "未填"} ›</span>
        </button>`;
      }).join("")}
    </details>
  </div>`;
}

function reportHtml() {
  const { calY, calM, period } = ui.weather;
  const dates = reviewDates(period, calY, calM);
  const days = [...dates];
  const first = days[0], last = days[days.length - 1];
  const stats = summarizeJournal(state.moods, dates);
  const { rows, total, causes } = stats;
  const completed = new Set(state.questLogs.filter(q => q.status === "done" && dates.has(q.date)).map(q => q.date));
  const shared = [...completed].filter(day => stats.byDate.has(day)).length;
  const periods = { last7: "近 7 天", last30: "近 30 天", week: "本周", month: (calM + 1) + "月" };
  return `<section class="card stat-card" id="journal-report" tabindex="-1">
    <div class="section-heading"><h2>${lifeIcon("chart")}心情回顾</h2>
      <span class="small muted">${total} 天有记录</span>
    </div>
    <div class="period" role="group" aria-label="统计范围">
      ${Object.entries(periods).map(([key, label]) =>
        `<button type="button" id="stat-${key}" aria-pressed="${key === period}" onclick="setPeriod('${key}')"
          ${key === "month" ? `aria-label="${calY}年${calM + 1}月"` : ""}>${label}</button>`
      ).join("")}
    </div>
    <p class="range-caption muted" role="status">${rangeLabel(first,last)} · 共 ${days.length} 天</p>
    ${total ? reviewChart(days, stats) : `<p class="small muted report-empty">${first > todayKey() ? "这段时间还没到。" : "这段时间还没有记录。选一个心情保存，就能在这里回顾。"}</p>`}
    ${total ? '<h3 class="report-subtitle">心情分布</h3>' : ""}
    ${rows.map(r => {
      const pct = Math.round(r.count * 100 / total);
      return `<div class="mood-bar" data-weather="${r.id}">
        <span>${r.label}</span><div class="bar"><i style="width:${pct}%"></i></div>
        <span>${r.count} 天 · ${pct}%</span></div>`;
    }).join("")}
    ${causes.length ? `<h3 class="report-subtitle">常见原因</h3>
      <div class="cause-links">${causes.slice(0, 3).map(([cause,count]) =>
        `<button type="button" onclick="openReviewHistory('${first}','${last}','${cause}')">${cause} · ${count} 天</button>`
      ).join("")}</div>` : ""}
    ${completed.size ? `<p class="small activity-review">有 ${completed.size} 天完成了小冒险，其中 ${shared} 天也记了心情。</p>` : ""}
    ${total ? `<button class="btn block review-link" onclick="openReviewHistory('${first}','${last}')">查看这段时间的记录</button>` : ""}
  </section>`;
}

function openReviewHistory(first, last, cause = "") {
  const u = ui.weather;
  u.range = { first, last };
  u.favoritesOnly = false;
  document.getElementById("history-query").value = "";
  document.getElementById("history-filter").value = "";
  document.getElementById("cause-filter").value = cause;
  filterHistory();
  jumpToJournal("history");
}

function clearHistoryRange() {
  ui.weather.range = null;
  filterHistory();
  document.getElementById("history-query").focus();
}

function trendNote(entry) {
  const { intensity, cause } = moodDetails(entry);
  const label = MOOD_TAGS.find(t => t.id === entry.tag)?.label || weatherLabel(entry.weather);
  return `<div class="note-head" data-weather="${entry.weather}">
    <strong>${weatherGlyph(entry.weather, "life-icon")}${formatCnDate(entry.date)} · ${label}</strong>
    <span>${cause}${intensity ? "  " + intensity + "/10" : ""}</span></div>
    <p>${esc(entry.text) || "这一天只选了心情。"}</p>
    ${pictureHtml(entry.picture)}
    <button type="button" class="text-action" onclick="editJournalDay('${entry.date}')">${calendarEditLabel(entry.date)}</button>`;
}

// Only the preview changes. Keep the editor date and draft untouched.
function inspectTrend(button) {
  stepTrend(0, button.dataset.date);
}

function stepTrend(delta, from = ui.weather.trendDate, focusColumn = false) {
  const { period, calY, calM } = ui.weather;
  const range = reviewDates(period, calY, calM);
  const entries = summarizeJournal(state.moods, range).byDate;
  const days = [...range].filter(day => entries.has(day));
  if (!delta && !entries.has(from)) return;
  const index = (entries.has(from) ? days.indexOf(from) : days.length - 1) + delta;
  const date = days[index];
  if (!date) return;
  ui.weather.trendDate = date;
  document.querySelectorAll(".trend-day").forEach(b => {
    const selected = b.dataset.date === date;
    b.setAttribute("aria-pressed", String(selected));
    if (selected && focusColumn) b.focus({ preventScroll: true });
  });
  document.querySelectorAll("[data-trend-date]").forEach(bar =>
    bar.classList.toggle("current", bar.dataset.trendDate === date));
  document.getElementById("trend-prev")?.setAttribute?.("aria-disabled", String(index === 0));
  document.getElementById("trend-next")?.setAttribute?.("aria-disabled", String(index === days.length - 1));
  const position = document.getElementById("trend-position");
  if (position) position.textContent = `${index + 1} / ${days.length}`;
  document.getElementById("trend-note").innerHTML = trendNote(entries.get(date));
}

function trendKey(event) {
  if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
  if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
  event.preventDefault();
  stepTrend(event.key === "ArrowLeft" ? -1 : 1, event.currentTarget.dataset.date, true);
}

// 曲线仅连接相邻且已填写强度的两天，不把空白日画成零分。
function weeklyCurve(days, stats) {
  let path = "", previous = null;
  days.forEach((day, index) => {
    const { intensity } = moodDetails(stats.byDate.get(day));
    if (intensity === null) { previous = null; return; }
    const x = 50 + index * 100, y = 100 - intensity * 10;
    path += previous === null ? `M${x} ${y}` : `C${x-52} ${previous} ${x-48} ${y} ${x} ${y}`;
    previous = y;
  });
  return `<svg class="trend-curve" viewBox="0 0 700 100" preserveAspectRatio="none" aria-hidden="true">
    <path d="${path}" fill="none" stroke="currentColor" stroke-width="2" vector-effect="non-scaling-stroke"/>
  </svg>`;
}

function weeklyTrend(days, stats, selected) {
  return `<div class="week-trend" role="group" aria-label="按日期查看心情强度">
    ${weeklyCurve(days, stats)}
    ${days.map(day => {
      const m = stats.byDate.get(day);
      const { intensity } = moodDetails(m);
      const label = formatCnDate(day) + (m ? "，" + weatherLabel(m.weather) + (intensity ? "，强度 " + intensity : "，未填强度") : "，无记录");
      return `<button class="trend-day" type="button" data-date="${day}" aria-label="${label}"
        aria-pressed="${day === selected}" data-weather="${m?.weather || ""}"
        ${m ? 'onclick="inspectTrend(this)" onkeydown="trendKey(event)"' : "disabled"}>
        <span class="bar-slot">${intensity ? `<i style="height:${intensity * 10}%"><b>${intensity}</b></i>` : m ? '<i class="unmeasured"></i>' : ''}</span>
        <span>${day === todayKey() ? "今天" : parseKey(day).getDate() + "日"}</span>
      </button>`;
    }).join("")}
  </div>`;
}
