// Imported text is kept separate from journals and AI settings.
const PACK_KEY = "qingyu-content-v1";
function validatePack(raw) {
  const text = (v,max) => typeof v === "string" && v.trim().length>0 && v.length<=max && !/[<>\x00-\x1f]/.test(v);
  const list = items => Array.isArray(items) && items.length>0 && items.length<=30;
  if (raw?.format !== PACK_KEY || typeof raw.id !== "string" || !/^\d{8}$/.test(raw.id) ||
      !list(raw.prompts) || !list(raw.quests) ||
      !raw.prompts.every(t=>text(t,48)) ||
      !raw.quests.every(q=>text(q?.text,80) && Number.isInteger(q.minutes) && q.minutes>=1 && q.minutes<=15)) {
    throw Error("请选择晴雨匣内容包，日记备份请用上方的导入按钮。");
  }
  return {format:PACK_KEY,id:raw.id,prompts:raw.prompts.map(s=>s.trim()),
    quests:raw.quests.map(q=>({text:q.text.trim(),minutes:q.minutes}))};
}
function readPacks() {
  const packs = JSON.parse(journalStorage().getItem(PACK_KEY)||"[]");
  if (!Array.isArray(packs)) throw Error("无法读取内容包。");
  return packs.map(validatePack);
}
let contentPacks = [];
if (!DEMO) {
  try { contentPacks = readPacks(); } catch { /* The built-in catalog still works. */ }
}
function extraQuests() {
  return contentPacks.flatMap(pack=>pack.quests.map((q,i)=>({
    ...q,id:`pack-${pack.id}-${i}`,difficulty:"easy"
  })));
}
function writingPrompt(date, offset) {
  const extras = contentPacks.flatMap(pack=>pack.prompts.map(q=>[q]));
  const pool = extras.concat(WRITING_PROMPTS);
  const day = Date.parse(date+"T00:00:00Z")/86400000;
  return pool[((day+offset)%pool.length+pool.length)%pool.length];
}
function newContent(raw, packs) {
  const pack = validatePack(raw);
  if (packs.some(p=>p.id===pack.id)) throw Error("这个内容包已添加。");
  const prompts = new Set(WRITING_PROMPTS.concat(Object.values(SCENE_PROMPTS).flat()).map(p=>p[0]).concat(packs.flatMap(p=>p.prompts)));
  const quests = new Set(BUILTIN_QUESTS.map(q=>q.text).concat(packs.flatMap(p=>p.quests.map(q=>q.text))));
  pack.prompts = pack.prompts.filter(t=>!prompts.has(t) && prompts.add(t));
  pack.quests = pack.quests.filter(q=>!quests.has(q.text) && quests.add(q.text));
  if (!pack.prompts.length || !pack.quests.length) throw Error("内容重复，请选择含新问题和新冒险的内容包。");
  return pack;
}
function installContent(raw) {
  if (DEMO) return;
  const packs = readPacks();
  const pack = newContent(raw,packs);
  const next = [pack,...packs];
  journalStorage().setItem(PACK_KEY,JSON.stringify(next));
  contentPacks = next;
  ui.weather.promptIndex = 0;
  return pack;
}
function initContentPacks() {
  const input = document.getElementById("pack-file");
  const status = document.getElementById("pack-status");
  const confirm = document.getElementById("pack-install");
  const totals = () => document.getElementById("pack-count").textContent =
    `${WRITING_PROMPTS.length+Object.values(SCENE_PROMPTS).flat().length+contentPacks.reduce((n,p)=>n+p.prompts.length,0)} 个写作问题 · ${BUILTIN_QUESTS.length+extraQuests().length} 个冒险。内容包单独保存在本机，请保留原文件。`;
  let candidate = null, sequence = 0;
  function reset() { sequence++; candidate=null; confirm.hidden=true; status.textContent=""; }
  document.getElementById("data-modal").addEventListener("close", reset);
  totals();
  input.addEventListener("change",async()=>{
    reset();
    const file = input.files[0], ticket = sequence;
    input.value = "";
    if (!file) return;
    if (file.size>65536) {status.textContent="内容包不能超过 64 KB。";return;}
    try {
      const data = await file.text();
      if (ticket!==sequence) return;
      candidate = newContent(JSON.parse(data),readPacks());
      status.textContent = `${candidate.id} · 新增 ${candidate.prompts.length} 个问题和 ${candidate.quests.length} 个冒险。例：${candidate.prompts[0]} / ${candidate.quests[0].text}`;
      confirm.hidden=false;
    } catch(e) { status.textContent = e instanceof SyntaxError ? "文件格式错误。": e.message; }
  });
  confirm.addEventListener("click",()=>{
    if (!candidate) return;
    try {
      installContent(candidate);
      reset();totals();status.textContent="已添加，原日记和今天的盲盒保持不变。";
      const prompt=document.getElementById("journal-prompt");
      if (prompt) prompt.innerHTML=promptHtml();
    } catch {status.textContent="未能添加，请检查是否已导入或本机存储空间是否足够。";}
  });
}
