// 演示页只在当前文档内保存改动，不访问个人记录、图库、密钥和显示偏好。
const DEMO = !!document.documentElement?.hasAttribute?.("data-demo") ||
  (typeof location !== "undefined" && new URLSearchParams(location.search).get("demo") === "1");

function exampleJournal(today = todayKey()) {
  const data = emptyData();
  const samples = [
    [1, "sunny", 8, "生活", "下班绕去河边，刚好赶上晚霞。坐了十分钟，心里亮堂多了。"],
    [2, "cloudy", 4, "人际", "和老朋友通了电话，两个人一边做饭一边聊。"],
    [3, "muggy", 7, "工作", "明天要做第一次分享，睡前又把开场白练了两遍。"],
    [4, "sunny", 6, "学习", "卡了好久的那道题，今天终于自己解出来了。"],
    [5, "rain", 5, "人际", "想说的话被打断了，下次想试试把它说完。"],
    [6, "cloudy", 3, "生活", "给窗台的薄荷换了水，发现又多了两片小叶子。"],
    [8, "overcast", 6, "睡眠", "昨天没睡好，下午开会时一直走神。"],
    [9, "sunny", 9, "家庭", "周末回家吃饭，爸妈特意留了我喜欢的那道菜。"],
    [11, "cloudy", 4, "工作", "清空了待办，早早收了电脑。"],
    [14, "muggy", 6, "学习", "有点担心进度。先把下一步写在便签上。"],
    [17, "sunny", 7, "生活", "在小巷里找到一家只卖面包的小店。"],
    [20, "cloudy", 5, "生活", "下雨了，窝在家里看了一下午书。"],
    [25, "sunny", 8, "人际", "临时约了一场球，打到天黑才回家。"]
  ];
  data.moods = samples.map(([n, weather, intensity, cause, text]) => ({
    id: "sample-" + n, date: addDays(today, -n), weather, tag: weather,
    intensity, cause, text, favorite: n === 1 || n === 9, comment: pickComment(weather, text)
  }));
  data.questLogs = [1, 2, 6].map((n, i) => {
    const q = BUILTIN_QUESTS[[0, 1, 8][i]];
    return { ...q, id: "example-task-" + n, questId: q.id, status: "done", date: addDays(today, -n) };
  });
  data.alarm.reminders.forEach(r => r.enabled = false);
  return data;
}

function memoryStore() {
  const items = new Map();
  return {
    get length() { return items.size; },
    key: i => [...items.keys()][i] ?? null,
    getItem: key => items.get(key) ?? null,
    setItem: (key, value) => items.set(key, String(value)),
    removeItem: key => items.delete(key)
  };
}
const trialStore = DEMO ? memoryStore() : null;
const trialImages = DEMO ? new Map() : null;
function journalStorage() {
  return trialStore || localStorage;
}

// 试玩快捷入口与冒险页共用每日任务，返回后不重复抽取。
function tryDemoQuest() {
  if (!DEMO) return;
  if (!state.questLogs.some(q => q.date === todayKey())) doDraw(journalScene(journalSky()));
  switchTab("quest");
}

function initDemo() {
  if (!DEMO) return;
  document.documentElement.setAttribute("data-demo", "");
  document.getElementById("display-save").textContent = "更改即时生效，刷新后恢复默认设置。";
  document.getElementById("data-btn").hidden = true;
  document.getElementById("demo-reset").hidden = false;
  document.getElementById("demo-reset").onclick = () => {
    if (confirm("恢复示例日记？这次体验中写下的内容将清除。")) location.reload();
  };
  ui.cooler.text = "你怎么又迟到了？我在这里等了半个小时！";
}
