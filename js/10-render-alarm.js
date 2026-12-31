/* ==========================================================
   10-render-alarm.js
   渲染：入睡页
   ========================================================== */
/* ============================================================
   十八、反向闹钟渲染
   ============================================================ */
const DAYS = [
  { v: 1, l: "一" }, { v: 2, l: "二" }, { v: 3, l: "三" }, { v: 4, l: "四" },
  { v: 5, l: "五" }, { v: 6, l: "六" }, { v: 0, l: "日" },
];

const REMINDER_PATTERNS = {
  daily: { label: "每天", days: [0, 1, 2, 3, 4, 5, 6] },
  weekdays: { label: "周一至五", days: [1, 2, 3, 4, 5] },
  weekend: { label: "周末", days: [0, 6] },
};

function weekdayControls(weekdays, id = null) {
  const target = id === null ? "null" : `'${id}'`;
  const prefix = id === null ? "draft" : "saved-" + id;
  return `<div class="weekday-presets" role="group" aria-label="快捷选择星期">
    ${Object.entries(REMINDER_PATTERNS).map(([key, option]) => {
      const on = option.days.length === weekdays.length && option.days.every(day => weekdays.includes(day));
      return `<button type="button" id="pattern-${prefix}-${key}" aria-pressed="${on}"
        onclick="applyReminderPattern(${target},'${key}')">${option.label}</button>`;
    }).join("")}
  </div>
  <div class="week-row" role="group" aria-label="每周重复">
    ${DAYS.map(d => `<button type="button" id="weekday-${prefix}-${d.v}" class="week-btn ${weekdays.includes(d.v) ? "on" : ""}"
      aria-label="周${d.l}" aria-pressed="${weekdays.includes(d.v)}" onclick="toggleWeekday(${target},${d.v})">${d.l}</button>`).join("")}
  </div>`;
}

function nextReminderText(now) {
  const next = nextReminder(state.alarm, state.fired, now);
  if (!next) return "暂无生效的提醒";
  const when = next.offset === 0 ? "今天" : next.offset === 1 ? "明天" : formatCnDate(todayKey(next.at));
  return `下一条 · ${when} ${next.reminder.time}　${next.reminder.label || "提醒"}`;
}

function updateNextReminder(now = new Date()) {
  const element = document.getElementById("next-reminder");
  if (element) element.textContent = nextReminderText(now);
}

function sleepClockHtml(now) {
  const alarm = state.alarm;
  if (alarm.bedTime === alarm.wakeTime) {
    return `<h2 class="card-title">请调整作息时间</h2><p class="small muted">入睡和起床时间相同。请在下方选择两个不同的时间。</p>`;
  }
  const phase = clockPhase(alarm.bedTime, alarm.wakeTime, now);
  const wakeNext = nextOccurrence(alarm.wakeTime, now);
  const planned = plannedSleepHours(alarm.bedTime, alarm.wakeTime);
  const remainToWake = (wakeNext.getTime() - now.getTime()) / 3600000;
  const later = Math.max(0, remainToWake - 0.5);

  return `
    <p class="small muted">${phase === "late" ? "已过目标入睡" : "距离目标入睡"}</p>
    <p class="big-num" id="alarm-big" style="margin-top:8px;"></p>
    <p class="sleep-title">${sleepTitle(phase, phase === "late" ? remainToWake : planned)}</p>
    <div class="divider" style="margin:12px 0;"></div>
    <div class="small">
      ${phase === "late"
        ? `<p>如果现在还不睡，到 ${alarm.wakeTime} 大约只剩 ${formatHours(remainToWake)}。</p>
           <p class="muted" style="margin-top:8px;">再拖 30 分钟，就大约只剩 ${formatHours(later)}。</p>
           <p style="margin-top:10px;">${nightLine(remainToWake)}</p>`
        : `<p>如果准时在 ${alarm.bedTime} 睡到 ${alarm.wakeTime}，大约能睡 ${planned === null ? "—" : formatHours(planned)}。</p>
           <p style="margin-top:10px;">${dayLine()}</p>`}
    </div>`;
}

function scheduleTimeEvents() {
  return `onkeydown="timeFieldKey(this,event)" onchange="saveTimeField(this)" onblur="saveTimeField(this,true)"`;
}

function renderAlarm() {
  const el = document.getElementById("view-alarm");
  const u = ui.alarm;
  const alarm = state.alarm;
  const now = new Date();
  let h = pageIntro("alarm");
  h += `<p class="card small" id="alarm-notice" role="status" ${u.notice ? "" : "hidden"}>${esc(u.notice)}</p>`;
  h += `<div class="tool-layout sleep-layout"><div class="tool-column">
    <section class="card sleep-clock" id="sleep-clock">${sleepClockHtml(now)}</section>`;

  h += `<details class="card sleep-details" id="sleep-settings" ${u.settingsOpen ? "open" : ""} ontoggle="if(this.isConnected)ui.alarm.settingsOpen=this.open">
    <summary><span><strong>作息时间</strong><span id="schedule-times" class="small muted">${alarm.bedTime} 睡觉 · ${alarm.wakeTime} 起床</span></span><span class="detail-indicator" aria-hidden="true"></span></summary>
    <div class="row detail-content" style="flex:none;">
    <div style="flex:1;">
      <label class="lbl" for="bed">目标睡觉</label>
      <input class="txt" id="bed" type="time" value="${alarm.bedTime}" data-clock="bedTime" ${scheduleTimeEvents()}/>
    </div>
    <div style="flex:1;">
      <label class="lbl" for="wake">起床</label>
      <input class="txt" id="wake" type="time" value="${alarm.wakeTime}" data-clock="wakeTime" ${scheduleTimeEvents()}/>
    </div>
    </div>
  </details>

  <details class="card sleep-details" id="sleep-reminders" ${u.remindersOpen ? "open" : ""} ontoggle="if(this.isConnected)ui.alarm.remindersOpen=this.open">
    <summary><span><strong>到点提醒</strong><span class="small muted">${alarm.reminders.length ? `${alarm.reminders.filter((reminder) => reminder.enabled && reminder.weekdays.length).length} 条生效 · 共 ${alarm.reminders.length} 条` : "还没有提醒，点此添加"}</span>
      <span class="small" id="next-reminder">${esc(nextReminderText(now))}</span></span><span class="detail-indicator" aria-hidden="true"></span></summary>
    <div class="detail-content">
    <p class="small muted">${DEMO ? "体验版只在页面内提醒，请保持页面打开。" : "请保持页面打开。关闭页面后提醒会停止，后台运行时可能延迟。"}</p>
    <button class="btn block personal-only" style="margin-top:10px;" onclick="requestNotify()">
      ${u.perm === "granted" ? "通知已允许" : u.perm === "denied" ? "通知被拒绝" : "允许通知"}
    </button>
    ${!DEMO && u.perm === "denied" ? `<p class="tiny muted" style="margin-top:8px;">可以在浏览器设置里重新允许。页面里的提醒仍然会显示。</p>` : ""}

    <ul style="list-style:none;margin:14px 0 0;padding:0;">
      ${alarm.reminders.map((r) => `
        <li class="rem-item">
          <div class="row" style="flex:none;">
            <input class="txt" aria-label="提醒名称" maxlength="20" value="${esc(r.label)}" style="flex:1;" onchange="editReminder('${r.id}','label',this.value)"/>
            <input class="txt" aria-label="提醒时间" type="time" value="${r.time}" data-reminder="${r.id}" ${scheduleTimeEvents()}/>
          </div>
          ${weekdayControls(r.weekdays, r.id)}
          ${r.enabled && !r.weekdays.length ? '<p role="status" class="small muted field">选好星期后，这条提醒才会生效。</p>' : ""}
          <div class="switch-line">
            <button id="reminder-${r.id}" aria-pressed="${r.enabled}" class="btn ${r.enabled ? "" : "ghost"}" onclick="toggleReminder('${r.id}')">${r.enabled ? "已开启" : "已关闭"}</button>
            <button class="btn ghost" id="remove-reminder-${r.id}" onclick="requestReminderDelete('${r.id}')">${u.deleteReminderId === r.id ? "确认删除" : "删除"}</button>
          </div>
          ${u.deleteReminderId === r.id ? `<button class="btn ghost block" onclick="cancelReminderDelete('${r.id}')">取消删除</button>` : ""}
        </li>`).join("")}
    </ul>

    ${alarm.reminders.length < 8 ? `
      <form onsubmit="event.preventDefault();submitNewReminder();">
        <label class="lbl" for="new-reminder" style="margin-top:6px;">添加提醒</label>
        <div class="row" style="flex:none;">
          <input class="txt" maxlength="20" id="new-reminder" aria-label="新提醒名称" value="${esc(u.newLabel)}" placeholder="比如 刷牙" style="flex:1;" oninput="ui.alarm.newLabel=this.value"/>
          <input class="txt" type="time" aria-label="新提醒时间" value="${u.newTime}" onchange="ui.alarm.newTime=this.value.slice(0,5)"/>
        </div>
        ${weekdayControls(u.newWeekdays)}
        ${u.newWeekdays.length ? "" : '<p role="status" class="small muted">请至少选择一天。</p>'}
        <button class="btn primary block" type="submit" style="margin-top:10px;" ${u.newWeekdays.length ? "" : "disabled"}>添加提醒</button>
      </form>` : ""}
    </div>
  </details>`;

  /* 呼吸放松 */
  h += `<section id="breathing" class="card" style="text-align:center;">${breathingHtml()}</section>`;

  h += `</div><div class="tool-column">`;
  /* 睡前待办 */
  h += `<section class="card">
    <h2 class="card-title">${lifeIcon("note")}睡前待办</h2>
    <p class="small muted">记下明天要做的事，今晚就不用惦记了。</p>
    <div class="row" style="margin-top:12px;flex:none;">
      <input class="txt" maxlength="80" aria-label="睡前待办" value="${esc(u.newBedTask)}" placeholder="明天要做的一件小事" style="flex:1;"
        oninput="ui.alarm.newBedTask=this.value" onkeydown="if(!event.isComposing && event.key==='Enter'){event.preventDefault();addBedTask();}"/>
      <button class="btn primary" style="flex:0 0 auto;" onclick="addBedTask()">添加</button>
    </div>`;
  if (state.bedTasks.length > 0) {
    h += `<div style="margin-top:12px;display:flex;flex-direction:column;gap:8px;">`;
    h += state.bedTasks.map((t) => `
      <div class="row" style="flex:none;align-items:center;background:var(--card-2);border:1px solid var(--line-soft);border-radius:12px;padding:8px 10px;">
        <button class="btn ghost" style="min-height:38px;flex:0 0 auto;padding:0 12px;" onclick="toggleBedTask('${t.id}')">${t.done ? "已完成" : "待办"}</button>
        <p class="small" style="flex:1;min-width:0;margin:0;${t.done ? "text-decoration:line-through;color:var(--faint);" : ""}">${esc(t.text)}</p>
        <button class="btn ghost" style="min-height:38px;flex:0 0 auto;padding:0 12px;" onclick="bedTaskDelete('${t.id}')">${u.bedConfirm === t.id ? "确认" : "删除"}</button>
      </div>`).join("");
    h += `</div>`;
  }
  h += `</section>`;

  /* 明天的盼头 */
  h += `<section class="card">
    <h2 class="card-title">${lifeIcon("sunny")}明天的盼头</h2>
    <p class="small muted">给自己留一个起床的理由，哪怕只是一顿好吃的。</p>
    <input class="txt" maxlength="120" aria-label="明天的盼头" value="${esc(u.hopeInput)}" placeholder="比如 明天中午去吃那家面" style="margin-top:12px;" oninput="ui.alarm.hopeInput=this.value"/>
    <button class="btn primary block" style="margin-top:10px;" onclick="saveBedHope()">记下这个盼头</button>
  </section>`;

  /* 晚安陪伴语 */
  h += `<section class="card" style="text-align:center;">
    <p class="small" style="line-height:1.8;font-size:15px;">${esc(GOOD_NIGHT[u.goodNightIdx])}</p>
    <button class="btn ghost block" style="margin-top:12px;" onclick="nextGoodNight()">换一句</button>
  </section>`;

  /* 明日状态预测：趣味演示 */
  const fc = sleepForecast();
  const bar = (label, val, warn) => `
    <div style="margin-bottom:8px;">
      <div class="row" style="flex:none;justify-content:space-between;font-size:13px;color:var(--ink-soft);">
        <span>${label}</span><span>${val}</span>
      </div>
      <div style="height:8px;background:var(--line-soft);border-radius:99px;overflow:hidden;margin-top:4px;">
        <div style="height:100%;width:${val}%;background:${warn ? "var(--ochre)" : "var(--grad)"};border-radius:99px;"></div>
      </div>
    </div>`;
  h += `<section class="card">
    <h2 class="card-title">熬夜小剧场</h2>
    ${ui.alarm.forecastOpen ? `
      <p class="small muted">假如今晚熬了通宵……以下数值仅供娱乐。</p>
      <p class="small" style="margin-top:8px;font-size:16px;"><span style="color:var(--stamp);font-weight:700;">${fc.level}</span></p>
      <div style="margin-top:12px;">
        ${bar("耐心", fc.patience)}
        ${bar("专注力", fc.focus)}
        ${bar("精力", fc.energy)}
        ${bar("嘴馋程度", fc.snack, true)}
        ${bar("黑眼圈程度", fc.eye, true)}
      </div>
      <p class="small" style="margin-top:12px;line-height:1.7;color:var(--ink-soft);">${esc(NO_SLEEP_LINES[ui.alarm.nosleepIdx || 0])}</p>
      <p class="small muted" style="margin-top:10px;">反过来，现在去睡还能救回约 <b id="forecast-hours">${fc.sleepHours.toFixed(1)}</b> 小时。</p>
      <button class="btn ghost block" style="margin-top:12px;" onclick="toggleForecast()">收起</button>
    ` : `
      <p class="small muted">看看熬一整夜的趣味模拟，数值仅供娱乐。</p>
      <button class="btn block" style="margin-top:12px;" onclick="toggleForecast()">查看模拟</button>
    `}
  </section>`;

  h += `</div></div>`;
  el.innerHTML = h;
  u.clockMinute = Math.floor(now.getTime() / 60000);
  updateAlarmBig(now);
}

function breathingHtml() {
  const u = ui.alarm;
  return `<h2 class="card-title" style="text-align:left;">${lifeIcon("quest")}呼吸放松</h2>
    ${u.breathing ? "" : lakePostcard("alarm")}
    <p class="small muted" style="text-align:left;">吸气 4 秒，呼气 4 秒。跟着自己的节奏，随时可以停下。</p>
    ${u.breathing ? `<div id="breath-orb" class="${u.breathIn ? "inhale" : ""}" aria-hidden="true"></div>
      <p id="breath-phase" role="status">${u.breathText}</p>
      <p class="tiny muted" id="breath-round">第 ${u.breathRound} / 8 轮</p>
      <button class="btn ghost block" style="margin-top:12px;" onclick="stopBreathing(false)">提前结束</button>`
      : '<button class="btn primary block" style="margin-top:14px;" onclick="startBreathing()">开始呼吸放松（约 1 分钟）</button>'}`;
}
