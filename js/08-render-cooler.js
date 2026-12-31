/* ==========================================================
   08-render-cooler.js
   渲染：冷静页
   ========================================================== */
/* ============================================================
   十六、吵架冷静器渲染
   ============================================================ */
function renderCooler() {
  const el = document.getElementById("view-cooler");
  const u = ui.cooler;
  let h = pageIntro("cooler") + `<div class="tool-layout">
    <div class="tool-column">
    <section class="card cooler-compose">
    <div class="section-heading"><h2>${lifeIcon("note")}想说的话</h2><span class="small muted" id="cooler-count">${u.text.length} / 1000</span></div>
    <textarea id="cooler-text" aria-label="要改写的原文" class="txt" maxlength="1000" placeholder="此刻想发出去的原文" oninput="coolerTyping(this.value)">${esc(u.text)}</textarea>
    <p class="small muted">${DEMO ? "试试改写这句示例，也可以换成自己的话。" : "本机改写，原文和结果会保存在此浏览器。复制前可以再编辑。"}</p>
    <button id="cooler-submit" class="btn primary block" ${!u.text.trim() ? "disabled" : ""} onclick="runCooler()">${lifeIcon("cooler")}生成冷静版</button></section>`;

  if (u.result) {
    const r = u.result;
    h += `<section id="cooler-result" class="card">
      <div class="row" style="align-items:center;justify-content:space-between;flex:none;">
        <h2 class="card-title" style="border:none;margin:0;padding:0;">对照</h2>
        <span class="level-badge lv-${r.level}">${levelLabel(r.level)}</span>
      </div>
      <p class="tiny muted" style="margin-top:10px;">原文</p>
      <p class="small" style="white-space:pre-wrap;">${esc(u.text.trim())}</p>
      <label class="lbl" style="margin-top:12px" for="cooler-edit">${r.rewritten === u.text.trim() ? "保留原句 · 可以直接修改" : "冷静版 · 可以直接修改"}</label>
      <textarea class="txt" id="cooler-edit" oninput="editRewrite(this.value)">${esc(u.edit)}</textarea>
      <p class="small" style="margin-top:12px;">${esc(r.advice)}</p>`;

    if (r.waitMin > 0) {
      h += `<div class="countdown">
        <p class="tiny muted">冷静倒计时</p>
        <p class="cd-num" id="cd-num">--:--</p>
        <p class="tiny muted" id="cd-hint"></p>
        <button class="btn block" id="cd-again" style="display:none;margin-top:8px;" onclick="resetCoolerWait()">再等 ${r.waitMin} 分钟</button>
      </div>`;
    }

    h += `<button id="cooler-copy" ${u.edit.trim() ? "" : "disabled"} class="btn ${coolerWaiting() ? "ghost" : ""} block" style="margin-top:10px;" onclick="copyCooler()">
      ${copyLabel()}
    </button></section>`;
  }

  h += `</div><div class="tool-column">
    <section class="card pause-card">
      <h2 class="card-title">${lifeIcon("quest")}先停一分钟</h2>
      ${lakePostcard("cooler")}
      <p class="small">想清楚最希望对方知道的一件事，再决定怎么说。离开这里做呼吸练习，回来还能接着写。</p>
      <button class="btn block" id="pause-link" onclick="openActivity('alarm')">去做呼吸练习</button>
    </section>
    <section class="card log-list"><h2 class="card-title">${lifeIcon("note")}最近改写</h2>`;
  if (state.coolerLogs.length > 0) {
    h += state.coolerLogs.slice(0, 5).map((log) => `
      <article style="margin-bottom:10px;">
        <p class="tiny lv-${log.level}">${levelLabel(log.level)}</p>
        <p class="small muted" style="display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;">${esc(log.original)}</p>
        <p class="small" style="display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden;">${esc(log.rewritten)}</p>
        <button class="btn ghost" style="min-height:38px;margin-top:6px;" onclick="coolerLogDelete('${log.id}')">
          ${ui.cooler.confirmId === log.id ? "再点一次确认删除" : "删除"}
        </button>
      </article>`).join("");
  } else {
    h += `<p class="small muted">这里会显示最近 5 次改写，方便回看和删除。</p>`;
  }
  el.innerHTML = h + `</section></div></div>`;
  if (u.until) coolerTick();
}

function coolerWaiting() {
  const u = ui.cooler;
  if (!u.until) return false;
  return u.until - Date.now() > 0;
}

