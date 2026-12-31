/* ==========================================================
   09-render-trivia.js
   渲染：冷知识页
   ========================================================== */
/* ============================================================
   十七、识图冷知识渲染
   ============================================================ */
function renderTrivia() {
  const el = document.getElementById("view-trivia");
  const u = ui.trivia;
  const isCustom = u.category === "自选";
  const isAuto = u.category === "自动";
  const options = isCustom
    ? state.customTrivia
    : isAuto
      ? TRIVIA
      : TRIVIA.filter((item) => item.category === u.category);

  const daily = pick(TRIVIA, todayKey());
  const savedDaily = state.trivia.some(t => t.name === daily.name && t.fact === daily.fact);
  let h = pageIntro("trivia") + `<div class="tool-layout">
    <div class="tool-column">
    <section class="card trivia-search">
    <div class="section-heading">
      <h2>${lifeIcon("trivia")}查冷知识</h2>
      <div class="jump-links"><button onclick="jumpToPhoto()">${DEMO ? "添加配图" : "照片与识图"}</button></div>
    </div>
  <div>
    <p class="small muted" style="margin-top:12px">选择类别</p>
    <div class="wrap trivia-categories">
      ${TRIVIA_CATEGORIES.map((c) =>
        `<button type="button" class="chip ${u.category === c ? "on" : ""}" aria-pressed="${u.category === c}" onclick="setTriviaCategory('${c}')">${c}</button>`
      ).join("")}
    </div>
  </div>`;

  if (isCustom) {
    h += `<section class="card">
      <h2 class="card-title">添加我的冷知识</h2>
      <div class="field">
        <label class="lbl" for="custom-name">名称</label>
        <input id="custom-name" class="txt" maxlength="40" value="${esc(u.customName)}" placeholder="比如 我的钥匙、工位的多肉" oninput="ui.trivia.customName=this.value"/>
      </div>
      <div class="field">
        <label class="lbl" for="custom-fact">内容</label>
        <textarea id="custom-fact" class="txt" maxlength="300" placeholder="写一条你知道、想记住的小知识" oninput="ui.trivia.customFact=this.value">${esc(u.customFact)}</textarea>
      </div>
      ${u.customError ? `<p class="small" style="color:var(--stamp);margin-bottom:10px;">${esc(u.customError)}</p>` : ""}
      <button class="btn primary block" onclick="addCustomTrivia()">保存这条</button>
    </section>`;
  }

  h += `<div class="trivia-fields"><div>
    <label class="lbl" for="trivia-options">${isCustom ? "我添加的" : "从库里选"}</label>
    <select id="trivia-options" class="txt" onchange="changeTriviaName(this.value); renderTrivia()">
      <option value="">${isCustom ? "选择一条" : "选择主体"}</option>
      ${options.map((item) =>
        `<option value="${esc(item.name)}" ${u.name === item.name ? "selected" : ""}>${esc(item.name)}</option>`
      ).join("")}
    </select>
  </div>

  <div>
    <label class="lbl" for="trivia-name">或自己输入</label>
    <input id="trivia-name" class="txt" maxlength="40" value="${esc(u.name)}" placeholder="比如 猫、砖墙、蜂蜜" oninput="changeTriviaName(this.value)" onkeydown="if(!event.isComposing && event.key==='Enter')searchTrivia()"/>
  </div></div>

  <div class="row">
    <button class="btn primary" style="flex:1;" onclick="searchTrivia()">查一条</button>
    <button class="btn" style="flex:1;" onclick="randomTrivia()">随机来一条</button>
  </div></section>`;

  if (u.miss) h += `<p class="card small" style="padding:12px 14px;">${esc(u.miss)}</p>`;

  if (!u.hit && !u.miss && !isCustom) {
    h += `<article class="card daily-fact">
      <div class="section-heading"><h2>每日一条</h2><span class="small muted">${esc(daily.category)}</span></div>
      ${lakePostcard("trivia")}
      <h3 class="prompt">${esc(daily.name)}</h3>
      <p>${esc(daily.fact)}</p>
      <button id="save-daily" class="text-action" onclick="saveDailyTrivia()" ${savedDaily ? "disabled" : ""}>${savedDaily ? "已收藏" : "收藏这条知识"}</button>
    </article>`;
  }
  if (u.hit) {
    h += `<article class="card" id="trivia-hit" tabindex="-1">
      <p class="tiny mono muted">${esc(u.hit.category)}</p>
      <h2 class="fact-name">${esc(u.hit.name)}<span class="cold-tag">冷度 ${coldLevel(u.hit.name)}%</span></h2>
      ${u.hit.ai ? `<p class="tiny muted">这条由 AI 识图生成，内容请自己再核对一下。</p>` : ""}
      ${u.hit.cross ? `<p class="tiny muted">这个条目在别的类别里，已经找过来了。</p>` : ""}
      <p class="small" style="line-height:1.7;margin-top:8px;">${esc(u.hit.fact)}</p>
      <button class="btn primary block" ${u.loading ? "disabled" : ""} style="margin-top:12px;" onclick="saveTrivia()">${u.preview ? "连同配图保存到收藏" : "保存到收藏"}</button>
    </article>`;
  }

  if (isCustom && state.customTrivia.length > 0) {
    h += `<section class="card"><h2 class="card-title">我的自选库</h2>`;
    h += state.customTrivia.map((item) => `
      <article style="margin-bottom:12px;">
        <h3 style="font-size:17px;">${esc(item.name)}</h3>
        <p class="small muted" style="margin-top:4px;">${esc(item.fact)}</p>
        <div class="row" style="margin-top:8px;flex:none;">
          <button class="btn" style="min-height:40px;" onclick="viewCustomTrivia('${item.id}')">查看</button>
          <button class="btn ghost" style="min-height:40px;" onclick="customTriviaDelete('${item.id}')">
            ${u.customConfirm === item.id ? "确认删除" : "删除"}
          </button>
        </div>
      </article>`).join("");
    h += `</section>`;
  }

  h += `</div><div class="tool-column">
  <section class="card trivia-photo" id="trivia-photo">
    <h2 class="card-title">${lifeIcon("photo")}${DEMO ? "添加配图" : "照片与识图"}</h2>
    <p class="small muted">${DEMO ? "可以给查询结果配图，刷新后清除。" : "可以给查询结果配图。只有主动使用 AI 识图时，照片才会发往配置的服务。"}</p>
  <label class="dropzone" id="trivia-drop"
    ondragover="event.preventDefault();dragZone(1)" ondragleave="dragZone(0)" ondrop="dropImage(event)">
    ${u.preview
      ? `<img src="${esc(u.preview)}" alt="已选择的配图"/>`
      : `${lifeIcon("photo", "photo-icon")}<span class="small muted">点这里从相册选择，或把图片拖进来</span>`}
    <input type="file" aria-label="选择配图" accept="image/jpeg,image/png,image/webp,image/gif" class="photo-input" onchange="pickImage(this)"/>
  </label>
  ${u.preview ? `<button type="button" class="text-action" id="clear-photo" onclick="clearTriviaPhoto()">移除配图</button>` : ""}
  ${u.error ? `<p class="small" style="color:var(--stamp);">${esc(u.error)}</p>` : ""}

    <div class="row personal-only" style="flex:none;align-items:center;">
      <button id="trivia-ai" ${u.loading ? "disabled" : ""} class="btn" style="flex:1;" onclick="ui.trivia.aiBusy ? cancelAi('trivia', true) : runAiRecognize()">
        ${u.loading ? "处理图片中…" : u.aiBusy ? "取消识别" : "AI 自动识图"}
      </button>
      <button class="btn ghost" style="flex:0 0 auto;" aria-expanded="${u.aiOpen}" onclick="toggleAiPanel()">AI 设置</button>
    </div>
    ${u.aiMsg ? `<p id="trivia-message" role="status" class="small" style="margin-top:10px;color:var(--ink-soft);">${esc(u.aiMsg)}</p>` : ""}
    ${u.aiOpen ? aiSettingsPanel("trivia") : ""}
  </section>

  <section class="card"><h2 class="card-title">${lifeIcon("heart")}冷知识收藏</h2>`;
  if (state.trivia.length === 0) {
    h += `<p class="small muted">${DEMO ? "收藏的冷知识和配图会显示在这里。" : "保存之后，配图和句子会留在这台设备上。"}</p>`;
  } else {
    h += state.trivia.map((item) => `
      <article class="entry">
        ${item.imageId ? `<span class="thumb" data-thumb="${esc(item.imageId)}"></span>` : lifeIcon("trivia", "glyph md")}
        <div class="body">
          <p class="meta">${typeof item.date === "string" && item.date ? formatCnDate(item.date) : "日期未知"} · ${esc(item.category)}</p>
          <h3 style="font-size:18px;">${esc(item.name)}</h3>
          <p class="small muted">${esc(item.fact)}</p>
          <button class="btn ghost" style="min-height:38px;margin-top:6px;" onclick="triviaDelete('${item.id}')">
            ${u.confirmId === item.id ? "再点一次删除" : "删除"}
          </button>
        </div>
      </article>`).join("");
  }
  h += `</section>`;

  el.innerHTML = h + `</div></div>`;
  loadThumbs();
}

// 每日内容独立收藏，不带走正在为查询结果挑选的照片。
function saveDailyTrivia() {
  const { name, category, fact } = pick(TRIVIA, todayKey());
  if (state.trivia.some(t => t.name === name && t.fact === fact)) return;
  if (saveTriviaFav({ name, category, fact, imageId: null })) toast("已放进收藏");
}

function loadThumbs() {
  document.querySelectorAll("[data-thumb]").forEach((node) => {
    const id = node.getAttribute("data-thumb");
    if (!id) return;
    getImage(id).then((src) => {
      if (src) {
        node.outerHTML = `<img class="thumb" src="${esc(src)}" alt="配图"/>`;
      }
    }).catch(() => {});
  });
}

