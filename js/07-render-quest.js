/* ==========================================================
   07-render-quest.js
   渲染：冒险页
   ========================================================== */
/* ============================================================
   十五、随机小冒险渲染
   ============================================================ */
function renderQuest() {
  const el = document.getElementById("view-quest");
  const u = ui.quest;
  const t = todayKey();
  const streak = questStreak(state.questLogs);
  const todays = state.questLogs.filter((q) => q.date === t && q.status === "pending");

  const hasToday = state.questLogs.some(q => q.date === t);
  let h = pageIntro("quest") + `<div class="tool-layout">
    <div class="tool-column">
    <section class="card quest-today">
      <h2 class="card-title">今日冒险</h2>
      ${lakePostcard("quest")}`;
  if (!hasToday) {
    h += `<p class="prompt">今天有多少空闲时间？</p>
      <div class="wrap quest-time" role="group" aria-label="按预计时长抽取">
        ${[0, 5, 15].map(n => `<button class="chip ${n === u.maxMinutes ? "on" : ""}"
          aria-pressed="${n === u.maxMinutes}" onclick="setQuestTime(${n})">${n ? n + " 分钟内" : "不限时长"}</button>`).join("")}
      </div>
      <p class="small muted">每天能抽一次，优先避开近七天完成过的任务。</p>
      <button class="btn primary block" id="draw-quest" onclick="doDraw()">${lifeIcon("quest")}抽今日盲盒</button>`;
  } else if (!todays.length) {
    h += `<p class="prompt">今天的冒险已结束</p>
      <p class="small muted">明天可以再抽一次。想重新挑战，可在冒险记录里改回待完成。</p>`;
  }
  h += todays.map(q => {
    const rarity = rarityOf(q.questId);
    return `<article class="live-quest">
      <p class="small muted">${difficultyLabel(q.difficulty)} · 约 ${q.minutes} 分钟${q.repeated ? " · 本周重复" : ""} <span class="rarity-tag ${rarity.cls}">${rarity.label}</span></p>
      <h3 class="prompt">${esc(q.text)}</h3>
      <div class="row">${questActions(q)}</div>
    </article>`;
  }).join("");
  if (questNote) h += `<p class="small muted" role="status">${esc(questNote)}</p>`;
  h += `</section>`;

  // 自定义任务
  h += `<section class="card">
    <h2 class="card-title">${lifeIcon("note")}我的任务池</h2>
    <p class="small muted field">把想做的小事放进盲盒，下次就有机会抽到。</p>
    <button class="btn block" aria-expanded="${u.openForm}" onclick="toggleQuestForm()">${u.openForm ? "收起表单" : "添加自己的任务"}</button>`;
  if (u.openForm) {
    h += `<div style="margin-top:14px;">
      <div class="field">
        <label class="lbl" for="quest-text">任务</label>
        <input class="txt" id="quest-text" maxlength="80" value="${esc(u.text)}" placeholder="一件很小、今天能做完的事" oninput="ui.quest.text=this.value"/>
      </div>
      <label class="lbl">难度</label>
      <div class="wrap" style="margin-bottom:12px;">
        ${["easy", "mid", "hard"].map((d) =>
          `<button type="button" class="chip ${u.difficulty === d ? "on" : ""}" onclick="setDifficulty('${d}')">${difficultyLabel(d)}</button>`
        ).join("")}
      </div>
      <div class="field">
        <label class="lbl" for="quest-min">预计分钟</label>
        <input class="txt" id="quest-min" inputmode="numeric" value="${esc(u.minutes)}" oninput="ui.quest.minutes=this.value.replace(/[^0-9]/g,'').slice(0,3)"/>
      </div>
      ${u.error ? `<p class="small" style="color:var(--stamp);margin-bottom:10px;">${esc(u.error)}</p>` : ""}
      <button class="btn primary block" onclick="submitCustomQuest()">放进任务池</button>
    </div>`;
  }
  if (state.customQuests.length > 0) {
    h += `<div style="margin-top:14px;display:flex;flex-direction:column;gap:8px;">
      ${state.customQuests.map((q) => `
        <div id="pool-${esc(q.id)}" tabindex="-1" class="row pool-item" style="align-items:center;flex:none;background:var(--paper);border:1.5px solid var(--line-soft);border-radius:12px;padding:8px 10px;">
          <div style="flex:1;min-width:0;">
            <p class="small">${esc(q.text)}</p>
            <p class="tiny muted mono">${difficultyLabel(q.difficulty)} · ${q.minutes} 分钟</p>
          </div>
          <button class="btn ghost" style="min-height:40px;flex:0 0 auto;padding:0 12px;" onclick="customQuestDelete('${q.id}')">
            ${u.confirmId === q.id ? "确认" : "删除"}
          </button>
        </div>`).join("")}
    </div>`;
  }
  h += `</section>`;

  // 今日待办只放在主卡。往日待办（包括撤回的记录）仍可在原日期处理。
  const past = state.questLogs.filter(q => q.date !== t || q.status !== "pending")
    .sort((a, b) => b.date.localeCompare(a.date));
  h += `</div><div class="tool-column">
    <section class="card progress-card">
      <div class="section-heading"><h2>${lifeIcon("quest")}冒险足迹</h2><span class="rank">${questRank(streak.total)}</span></div>
      <div class="quest-numbers">
        <p>连续完成 <strong>${streak.days}</strong> 天</p>
        <p>累计完成 <strong>${streak.total}</strong> 次</p>
      </div>
      ${questWeek(state.questLogs, t)}
    </section>
    <section class="card log-list"><h2 class="card-title">${lifeIcon("note")}冒险记录</h2>
      ${past.length ? "" : '<p class="small muted">完成、跳过和以前没做完的冒险都会留在这里。</p>'}
      ${past.slice(0, u.limit).map(q => `
        <article>
          <p class="small muted">${q.date.slice(0,4)}年${formatCnDate(q.date)} · ${statusLabel(q.status)}</p>
          <p>${esc(q.text)}</p>
          <div class="log-actions">${questActions(q)}</div>
        </article>`).join("")}
      ${past.length > u.limit ? `<button class="btn block" onclick="ui.quest.limit+=10;renderQuest()">查看更多（剩余 ${past.length - u.limit} 条）</button>` : ""}
    </section>
  </div></div>`;
  el.innerHTML = h;
}

function questActions(q) {
  return q.status === "pending"
    ? `<button class="btn primary" onclick="questStatus('${q.id}','done')">完成</button>
       <button class="btn" onclick="questStatus('${q.id}','skipped')">跳过</button>`
    : `<button class="text-action" onclick="questStatus('${q.id}','pending')">改回待完成</button>`;
}

function setQuestTime(minutes) {
  ui.quest.maxMinutes = minutes;
  renderQuest();
  document.querySelector?.('.quest-time [aria-pressed="true"]')?.focus({ preventScroll: true });
}

// 按有完成记录的日期统计，同一天完成多件也只计一天。
function questWeek(logs, today) {
  const dates = Array.from({ length: 7 }, (_, i) => addDays(today, i - 6));
  const done = new Set(logs.filter(log => log.status === "done").map(log => log.date));
  const count = dates.filter(date => done.has(date)).length;
  return `<section class="quest-week">
    <div class="section-heading"><strong>近七天</strong><span class="small muted">有 ${count} 天完成了冒险</span></div>
    <ol>${dates.map(date => `<li class="${done.has(date) ? "done" : ""}" aria-label="${formatCnDate(date)}，${done.has(date) ? "已完成" : "无完成记录"}">
      <span>${date === today ? "今天" : WEEK[parseKey(date).getDay()]}</span>
      <strong>${done.has(date) ? "✓" : parseKey(date).getDate()}</strong>
    </li>`).join("")}</ol>
  </section>`;
}
