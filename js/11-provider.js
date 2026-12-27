// Local model servers may run without authentication. Remote services require a key.
function providerReady(cfg) {
  if (!cfg.baseUrl || !cfg.model) return false;
  if (cfg.apiKey) return true;
  try {
    return ["localhost","127.0.0.1","[::1]"].includes(new URL(cfg.baseUrl).hostname);
  } catch { return false; }
}

function chooseLocalModel(view) {
  const endpoint = "http://127.0.0.1:11434/v1";
  changeEndpoint(endpoint,view+"-setting-key");
  ui.aiConfig.model = "";
  ui.aiConfig.remember = false;
  renderAiView(view);
  document.getElementById(view+"-setting-model")?.focus?.();
}
function aiSettingsPanel(view) {
  const cfg = ui.aiConfig;
  const id = view + "-setting";
  return `<div class="ai-settings">
    <button type="button" class="text-action" onclick="chooseLocalModel('${view}')">填入本机 Ollama 地址</button>
    <p class="tiny muted">请先启动模型服务，填写已安装的模型名。本机免鉴权服务可以留空密钥。</p>
    <label for="${id}-base">接口地址</label>
    <input id="${id}-base" class="txt" type="url" value="${esc(cfg.baseUrl)}" placeholder="https://api.openai.com/v1"
      oninput="changeEndpoint(this.value, '${id}-key')">
    <label for="${id}-key">API 密钥</label>
    <input id="${id}-key" class="txt" type="password" autocomplete="off" value="${esc(cfg.apiKey)}"
      placeholder="输入服务商提供的密钥" oninput="ui.aiConfig.apiKey=this.value">
    <label for="${id}-model">模型名${view === "trivia" ? "（需支持图片）" : ""}</label>
    <input id="${id}-model" class="txt" value="${esc(cfg.model)}" oninput="ui.aiConfig.model=this.value">
    <label class="keep-key"><input type="checkbox" ${cfg.remember ? "checked" : ""}
      onchange="ui.aiConfig.remember=this.checked"> 在这个浏览器中记住密钥</label>
    <p class="tiny muted">不勾选时，刷新或关闭页面后需重新输入。勾选后密钥以明文保存在本机。两页共用设置。</p>
    <p class="tiny muted">点击发送给 AI、用 AI 选心情或 AI 自动识图时，当前文字或所选照片会发送给设置的服务商，可能产生费用。</p>
    <button class="btn primary block" onclick="applyAiSettings('${view}')">保存设置</button>
    <button class="btn ghost block" onclick="applyAiSettings('${view}', true)">清除密钥</button>
  </div>`;
}

function changeEndpoint(value, inputId) {
  if (value.trim() !== (ui.aiConfig.baseUrl || "").trim()) {
    ui.aiConfig.apiKey = "";
    document.getElementById(inputId).value = "";
  }
  ui.aiConfig.baseUrl = value;
}

function allowedEndpoint(value) {
  try {
    const url = new URL(value.trim());
    const loopback = ["localhost", "127.0.0.1", "[::1]"].includes(url.hostname);
    return !url.username && !url.password && !url.search && !url.hash &&
      (url.protocol === "https:" || (loopback && url.protocol === "http:"));
  } catch { return false; }
}

const endpointHint = "请填写不带账号和查询参数的 HTTPS 地址。本机 localhost 或 127.0.0.1 也可以用 HTTP。";

function applyAiSettings(view, forget = false) {
  const u = ui[view];
  const next = { ...ui.aiConfig };
  if (forget) Object.assign(next, { ...readAiConfig(), apiKey: "", remember: false });
  if (!forget && next.baseUrl && !allowedEndpoint(next.baseUrl)) {
    u.aiMsg = endpointHint;
    renderAiView(view);
    return;
  }
  try {
    saveAiConfig(next);
    clearLetter();
    ui.aiConfig = readAiConfig();
    for (const name of ["weather", "trivia"]) {
      cancelAi(name);
      ui[name].aiOpen = false;
      ui[name].aiMsg = null;
      const oldKey = document.getElementById(name + "-setting-key");
      if (oldKey) oldKey.value = "";
    }
    u.aiMsg = forget ? "密钥已清除。" : next.remember && next.apiKey
      ? "设置已保存，密钥已记在本机。" : "设置已保存。密钥仅在当前页面有效。";
  } catch {
    u.aiMsg = "设置未能写入，请检查浏览器存储权限。";
  }
  renderAiView(view);
}

function renderAiView(view) {
  if (activeTab !== view) return;
  if (view === "weather") renderWeather();
  else renderTrivia();
}

// Only the request still attached to this editor may apply a result.
function cancelAi(view, announce = false) {
  const u = ui[view];
  if (!u.request) return;
  const task = u.request;
  u.request = null;
  u.aiBusy = false;
  if (view === "weather") u.letterBusy = false;
  clearTimeout(task.timer);
  task.controller.abort();
  if (announce) {
    u.aiMsg = "已停止等待结果。";
    renderAiView(view);
  } else {
    const btn = document.getElementById(view === "weather" ? "weather-ai" : "trivia-ai");
    if (btn) {
      btn.disabled = false;
      btn.textContent = view === "weather" ? moodSuggestionLabel() : "AI 自动识图";
    }
  }
}

async function requestSuggestion(view, cfg, messages, temperature, accept) {
  if (DEMO) return false;
  const u = ui[view];
  if (!allowedEndpoint(cfg.baseUrl)) {
    u.aiMsg = endpointHint;
    u.aiOpen = true;
    renderAiView(view);
    return;
  }
  const task = { controller: new AbortController() };
  u.request = task;
  u.aiBusy = true;
  u.aiMsg = null;
  renderAiView(view);
  task.timer = setTimeout(() => {
    if (u.request !== task) return;
    cancelAi(view);
    u.aiMsg = "等待超过 30 秒，已停止本次请求。可以稍后重试。";
    renderAiView(view);
  }, 30000);
  try {
    const response = await fetch(cfg.baseUrl + "/chat/completions", {
      method: "POST", redirect: "error", credentials: "omit", signal: task.controller.signal,
      headers: { "Content-Type": "application/json", ...(cfg.apiKey ? { Authorization: "Bearer " + cfg.apiKey } : {}) },
      body: JSON.stringify({ model: cfg.model, messages, temperature })
    });
    if (!response.ok) {
      const status = response.status;
      if (u.request !== task) return;
      u.aiMsg = status === 401 || status === 403
        ? "接口拒绝访问，请检查密钥和模型权限。"
        : status === 429 ? "请求已达服务商限制，请稍后再试。"
        : "服务商返回错误（" + status + "），请检查接口与模型。";
      return;
    }
    const data = await response.json();
    if (u.request !== task) return;
    const parsed = parseAiJson(data?.choices?.[0]?.message?.content);
    if (!parsed || !accept(parsed)) u.aiMsg = "返回格式不匹配，请重试或手动选择。";
  } catch {
    if (u.request === task) u.aiMsg = "未能获取结果，请检查网络、接口地址及跨域设置。";
  } finally {
    clearTimeout(task.timer);
    if (u.request === task) {
      u.request = null;
      u.aiBusy = false;
      if (view === "weather") u.letterBusy = false;
      renderAiView(view);
    }
  }
}
