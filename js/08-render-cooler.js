/* ==========================================================
   08-render-cooler.js
   渲染：冷静页
   ========================================================== */
/* ============================================================
   十六、吵架冷静器渲染
   ============================================================ */
// 原话和改写共用同一位置，让手机上生成的文字和两个操作一起出现。
function renderCooler() {
  const u = ui.cooler;
  const el = document.getElementById("view-cooler");
  el.innerHTML = pageIntro("cooler") + `<div class="tool-layout">
    <div class="tool-column">
      ${u.result ? coolerEditor() : coolerCompose()}
    </div>
    <div class="tool-column">
      <section class="card pause-card">
        <div class="section-heading">
          <h2>先停一分钟</h2>
          <button class="text-action" id="pause-link" onclick="openActivity('alarm')">${lifeIcon("cooler")}呼吸练习</button>
        </div>
        <p class="small">想一想，最希望对方听懂哪一句？</p>
        ${lakePostcard("cooler")}
      </section>
      <section class="card log-list cooler-history" aria-labelledby="cooler-history-title">
        <h2 class="card-title" id="cooler-history-title">最近改写</h2>
        <div id="cooler-log-items">${coolerHistoryHtml()}</div>
      </section>
    </div>
  </div>`;
  // 使用 value 回填，切换页面后保留前导换行和未保存的修改。
  if (u.result) {
    document.getElementById("cooler-edit").value = u.edit;
    updateCoolerControls();
    if (u.until) coolerTick();
  } else {
    document.getElementById("cooler-text").value = u.text;
  }
}

// 信纸下沿的纸船只在保存成功时靠岸。静止时也能靠文字判断状态。
function coolerBoat() {
  return `<svg class="cooler-boat" viewBox="0 0 68 36" fill="none" aria-hidden="true" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round">
    <circle class="boat-sun" cx="46" cy="13" r="8" fill="#ffbc65" stroke="none"/>
    <g class="boat-ripple">
      <path d="M3 26h9m4 0h35m4 0h9M11 30h16m6 0h10m4 0h8" opacity=".55"/>
      <path d="M25 33h10m5 0h3M7 22h6m40 0h5" opacity=".32"/>
    </g>
    <g class="boat-hull">
      <path d="M22 18 32 5l8 13" fill="var(--card)"/>
      <path d="M32 5v15l8-2z" fill="currentColor" fill-opacity=".24"/>
      <path d="m14 14 17 6 18-7-9 12H24z" fill="var(--card)"/>
      <path d="m14 14 17 6-7 5zM31 20l18-7-9 12H24z" fill="currentColor" fill-opacity=".14"/>
    </g>
  </svg>`;
}

function coolerCompose() {
  const u = ui.cooler;
  return `<section class="card cooler-compose">
    <div class="section-heading">
      <h2><label for="cooler-text">想说的话</label></h2>
      <span class="small muted" id="cooler-count">${u.text.length} / 1000</span>
    </div>
    <div class="cooler-sheet">
      <textarea id="cooler-text" class="txt" maxlength="1000" aria-describedby="cooler-note" placeholder="写下你原本想发出去的话…" oninput="coolerTyping(this.value)"></textarea>
      <p id="cooler-note" class="cooler-feedback small">${coolerBoat()}${DEMO ? "可以改写示例，刷新后重置。" : "生成时在本机保存原话和初稿。"}</p>
    </div>
    <button id="cooler-submit" class="btn primary block" ${u.text.trim() ? "" : "disabled"} onclick="runCooler()">${lifeIcon("cooler")}生成冷静版</button>
  </section>`;
}

function coolerEditor() {
  const u = ui.cooler, r = u.result;
  const quote = `<p class="cooler-lines">${esc(u.text)}</p>`;
  const short = u.text.length <= 62 && !u.text.includes("\n");
  return `<section id="cooler-result" class="card" tabindex="-1" aria-labelledby="cooler-heading">
    <div class="section-heading">
      <h2 id="cooler-heading"><label for="cooler-edit">冷静版</label></h2>
      <button class="text-action" id="cooler-return" onclick="returnToOriginal()">${lifeIcon("note")}修改原话</button>
    </div>
    <div class="cooler-quote small">
      ${short ? `<span>原话 · ${levelLabel(r.level)}</span>${quote}`
        : `<details><summary>查看原话 · ${levelLabel(r.level)}</summary>${quote}</details>`}
    </div>
    <div class="cooler-sheet">
      <textarea class="txt" id="cooler-edit" aria-describedby="cooler-status" oninput="editRewrite(this.value)"></textarea>
      <div class="cooler-feedback">
        <span id="cooler-status" role="status" aria-atomic="true">
          ${coolerBoat()}
          <span id="cooler-status-text"></span>
        </span>
        <button class="text-action" id="cooler-discard" onclick="discardCoolerEdit()">放弃修改</button>
      </div>
    </div>
    <div class="cooler-actions">
      <button id="cooler-copy" class="btn" onclick="copyCooler()">
        <svg class="life-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" aria-hidden="true"><rect x="8" y="8" width="13" height="13" rx="3"/><path d="M5 16a3 3 0 0 1-2-3V6a3 3 0 0 1 3-3h7a3 3 0 0 1 3 2"/></svg>
        <span id="cooler-copy-label" aria-live="polite">${copyLabel()}</span>
      </button>
      <button id="cooler-save" class="btn primary" onclick="saveCoolerEdit()">保存修改</button>
    </div>
    <div class="cooler-advice small">
      ${r.waitMin > 0 ? `<div class="cooler-timer">
        <span>冷静倒计时</span><strong id="cd-num" role="timer">--:--</strong>
        <button class="text-action" id="cd-again" style="display:none" onclick="resetCoolerWait()">再等 ${r.waitMin} 分钟</button>
      </div>` : ""}
      <p>${esc(r.advice)}</p>
    </div>
  </section>`;
}

// 输入、复制和保存互不代替。编辑时只更新按钮和提示，不重建文本框。
function updateCoolerControls(justSaved = false) {
  const u = ui.cooler;
  const { log, dirty, canSave } = coolerChange();
  const status = document.getElementById("cooler-status");
  const label = document.getElementById("cooler-status-text");
  const empty = !u.edit.trim();
  const pending = dirty || !log;
  const message = empty ? "内容不能为空"
    : u.saveFailed ? "未保存，可重试"
    : dirty ? "修改未保存"
    : !log ? "初稿未保存"
    : (log.finalText ? "修改已保存" : "初稿已保存") + (DEMO ? " · 刷新后清除" : "");
  if (label.textContent !== message) label.textContent = message;
  status.setAttribute?.("data-saved", String(!pending));
  status.classList.remove("arrived");
  if (justSaved) showSaveMotion(status, "arrived");
  document.getElementById("cooler-discard").hidden = !dirty;
  const save = document.getElementById("cooler-save");
  save.disabled = !canSave;
  save.textContent = u.saveFailed ? "重试保存" : "保存修改";
  document.getElementById("cooler-copy").disabled = empty;
  const copy = document.getElementById("cooler-copy-label");
  if (copy.textContent !== copyLabel()) copy.textContent = copyLabel();
}

function coolerHistoryHtml() {
  const u = ui.cooler;
  if (!state.coolerLogs.length) return '<p class="small muted">改写后，可以在这里回看最近 5 条。</p>';
  return state.coolerLogs.slice(0, 5).map(log => {
    const saved = coolerSavedText(log);
    const hasFinal = typeof log.finalText === "string" && !!log.finalText.trim();
    const hasOriginal = typeof log.original === "string" && !!log.original.trim();
    const time = Number.isFinite(log.createdAt) ? new Date(log.createdAt) : null;
    const stamp = time && Number.isFinite(time.getTime()) ? time.toLocaleString("zh-CN", {
      month: "numeric", day: "numeric", hour: "2-digit", minute: "2-digit", hour12: false
    }) : "";
    const deleting = u.confirmId === log.id;
    const discard = deleting && u.logId === log.id && coolerChange().dirty;
    return `<article data-cooler-id="${log.id}">
      <div class="cooler-log-meta"><span>${hasFinal ? "定稿" : "初稿"}</span><span>${stamp}</span></div>
      <p class="cooler-lines cooler-log-text">${esc(saved)}</p>
      <div class="cooler-log-actions">
        ${hasOriginal || hasFinal ? `<details>
          <summary>查看${hasOriginal ? "原话" : ""}${hasOriginal && hasFinal ? "和" : ""}${hasFinal ? "初稿" : ""}</summary>
          ${hasOriginal ? `<span>原话</span><p class="cooler-lines cooler-log-original">${esc(log.original)}</p>` : ""}
          ${hasFinal ? `<span>初稿</span><p class="cooler-lines cooler-log-first">${esc(log.rewritten)}</p>` : ""}
        </details>` : ""}
        <button class="text-action" onclick="coolerLogDelete('${log.id}')">${deleting ? (discard ? "删除并放弃修改" : "确认删除") : "删除"}</button>
      </div>
    </article>`;
  }).join("");
}

function renderCoolerHistory() {
  document.getElementById("cooler-log-items").innerHTML = coolerHistoryHtml();
}
