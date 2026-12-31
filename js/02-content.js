/* ==========================================================
   02-content.js
   内容库：盲盒任务、冷静词库
   ========================================================== */
/* ============================================================
   四、随机小冒险
   ============================================================ */
const BUILTIN_QUESTS = [
  { id: "q1", text: "走一条没走过的路回家", difficulty: "easy", minutes: 20 },
  { id: "q2", text: "给很久没联系的朋友发一句话", difficulty: "easy", minutes: 5 },
  { id: "q3", text: "把手机放远，看十分钟窗外", difficulty: "easy", minutes: 10 },
  { id: "q4", text: "给今天遇到的一个人说谢谢", difficulty: "easy", minutes: 5 },
  { id: "q5", text: "把桌面清出一块空手的地方", difficulty: "easy", minutes: 15 },
  { id: "q6", text: "用非惯用手做一件小事，比如刷牙或开门", difficulty: "easy", minutes: 3 },
  { id: "q7", text: "到楼下走一圈，这趟不戴耳机", difficulty: "mid", minutes: 15 },
  { id: "q8", text: "写下一件今天其实还不错的小事", difficulty: "easy", minutes: 5 },
  { id: "q9", text: "给植物浇水，或者给自己倒一杯水", difficulty: "easy", minutes: 3 },
  { id: "q10", text: "把一首旧歌单曲听完，中途不切走", difficulty: "mid", minutes: 5 },
  { id: "q11", text: "整理相册里的十张照片，删掉重复的", difficulty: "mid", minutes: 15 },
  { id: "q12", text: "问家里人一个你从没问过的问题", difficulty: "mid", minutes: 10 },
  { id: "q13", text: "换一种早餐或饮品", difficulty: "mid", minutes: 15 },
  { id: "q14", text: "在纸上画今天的路线，不求好看", difficulty: "easy", minutes: 10 },
  { id: "q15", text: "今晚把目标睡觉时间提前十五分钟", difficulty: "hard", minutes: 15 },
  { id: "q16", text: "做完一件拖了很久的小事：回消息、扔垃圾或订个东西", difficulty: "mid", minutes: 20 },
  { id: "q17", text: "去一家没进过的小店，只看不买也行", difficulty: "mid", minutes: 25 },
  { id: "q18", text: "把肩膀转十圈，再伸一个懒腰", difficulty: "easy", minutes: 3 },
  { id: "q19", text: "给未来的自己留一张便条，藏到下周会打开的地方", difficulty: "mid", minutes: 10 },
  { id: "q20", text: "关灯后只数呼吸到三十", difficulty: "easy", minutes: 5 },
  { id: "q21", text: "学一个陌生词，明天用它造句", difficulty: "mid", minutes: 10 },
  { id: "q22", text: "向一个人问路，哪怕你认识路", difficulty: "hard", minutes: 10 },
  { id: "q23", text: "站着吃一样东西，不边走边看屏幕", difficulty: "easy", minutes: 10 },
  { id: "q24", text: "把口袋里的收据或过期票根清掉", difficulty: "easy", minutes: 5 },
  { id: "q25", text: "给窗外的三种声音各取一个名字", difficulty: "easy", minutes: 3 },
  { id: "q26", text: "从相册选一张普通的照片，给它写一句旁白", difficulty: "easy", minutes: 5 },
  { id: "q27", text: "用三行字写一份今天的天气预报，最后一行留给自己", difficulty: "easy", minutes: 5 },
  { id: "q28", text: "画一张从房间到门口的迷你寻宝图", difficulty: "easy", minutes: 8 },
  { id: "q29", text: "选一件常用的东西，想想第一次得到它的那一天", difficulty: "easy", minutes: 3 },
  { id: "q30", text: "找一件今天不用花钱就能享受的小事，去做十分钟", difficulty: "easy", minutes: 10 },
  { id: "q31", text: "给桌上最不起眼的物件想一句博物馆展签", difficulty: "easy", minutes: 4 },
  { id: "q32", text: "在纸上用五个圆圈画出五种不同的表情", difficulty: "easy", minutes: 5 },
  { id: "q33", text: "选一个熟悉的角落，换个高度看看它", difficulty: "easy", minutes: 2 },
  { id: "q34", text: "写下两件想尝试的小事，用抛硬币选出先做的那件", difficulty: "easy", minutes: 3 },
  { id: "q35", scene: "rain", text: "在手心画一条从家到湖边的路线，给中途的一站取个名字", difficulty: "easy", minutes: 1 },
  { id: "q36", scene: "rain", text: "挑一个窗外的声音，数数它在一分钟内出现了几次", difficulty: "easy", minutes: 1 },
  { id: "q37", scene: "rain", text: "把今天的一次等待写成两句话，一句写当时，一句写现在", difficulty: "easy", minutes: 2 },
  { id: "q38", scene: "rain", text: "给刚刚帮过你的人写一张十个字以内的感谢卡，可以不送出", difficulty: "easy", minutes: 3 },
  { id: "q39", scene: "sunset", text: "找出房间里最像落日的三种颜色，按深浅排好", difficulty: "easy", minutes: 2 },
  { id: "q40", scene: "sunset", text: "挑一张黄昏的照片，在纸上画出它的天际线", difficulty: "easy", minutes: 3 },
  { id: "q41", scene: "sunset", text: "给今天的自己写一句收工广播，念给自己听", difficulty: "easy", minutes: 1 },
  { id: "q42", scene: "sunset", text: "折一艘纸船，在船底写下今天想带走的一个瞬间", difficulty: "easy", minutes: 5 },
  { id: "q43", scene: "stars", text: "随手点下五个小点，连成一个新星座，给它取名", difficulty: "easy", minutes: 2 },
  { id: "q44", scene: "stars", text: "在明天第一件会用到的东西旁边留个小惊喜", difficulty: "easy", minutes: 2 },
  { id: "q45", scene: "stars", text: "给今天起一个电影名，写下一行片尾鸣谢", difficulty: "easy", minutes: 2 },
  { id: "q46", scene: "stars", text: "写下明天醒来再想的一件事，把写了字的那面朝下放好", difficulty: "easy", minutes: 1 },
];

function difficultyLabel(d) {
  if (d === "easy") return "轻松";
  if (d === "mid") return "适中";
  return "费点劲";
}

function statusLabel(s) {
  if (s === "done") return "已完成";
  if (s === "skipped") return "已跳过";
  return "待完成";
}

// 每天抽取一次。仅在所选时长内的任务都已完成过时允许重复。
function drawQuest(data, now, rand, maxMinutes = 0, scene = null) {
  now = now || new Date();
  rand = rand || Math.random;
  const t = todayKey(now);
  const active = data.questLogs.find((q) => q.date === t);
  if (active) {
    if (active.status === "done") return { data, note: "今天的任务已经完成，明天再来。" };
    if (active.status === "skipped") return { data, note: "今天已经抽过并跳过了，明天再来。" };
    return { data, note: "今天已经抽过了，一天只能抽一次。" };
  }
  const weekAgo = addDays(t, -6);
  const blocked = new Set(
    data.questLogs
      .filter((q) => q.status === "done" && q.date >= weekAgo && q.date <= t)
      .map((q) => q.questId),
  );
  for (const q of data.questLogs) {
    if (q.date === t) blocked.add(q.questId);
  }
  const all = BUILTIN_QUESTS.concat(extraQuests(),data.customQuests).filter(q => !maxMinutes || q.minutes <= maxMinutes);
  const pool = all.filter((q) => !blocked.has(q.id));
  // 试玩首页优先匹配当前风景，常规盲盒仍从整个任务池抽取。
  const matching = scene ? pool.filter(q => q.scene === scene) : [];
  const source = matching.length ? matching : pool.length ? pool : all;
  if (source.length === 0) return { data, note: "还没有任务。先添加一条自己的。" };
  const pick = source[Math.floor(rand() * source.length)];
  const log = {
    id: uid(),
    questId: pick.id,
    text: pick.text,
    difficulty: pick.difficulty,
    minutes: pick.minutes,
    date: t,
    status: "pending",
    repeated: pool.length === 0,
  };
  return {
    data: Object.assign({}, data, { questLogs: [log].concat(data.questLogs) }),
    note: log.repeated ? "这周能做的都做过一轮，这次允许重复。" : "新的一天，一件小事。",
  };
}

function questStreak(logs, now) {
  now = now || new Date();
  const done = logs.filter((l) => l.status === "done");
  const doneDates = new Set(done.map((l) => l.date));
  const total = done.length;
  const t = todayKey(now);
  let cursor = doneDates.has(t) ? t : addDays(t, -1);
  let days = 0;
  while (doneDates.has(cursor)) {
    days += 1;
    cursor = addDays(cursor, -1);
  }
  return { days, total };
}

// 盲盒稀有度：按任务 id 稳定分配，普通 70%、稀有 25%、传说 5%。
function rarityOf(seed) {
  let h = 0;
  for (let i = 0; i < seed.length; i++) h = (h * 31 + seed.charCodeAt(i)) >>> 0;
  const n = h % 100;
  if (n < 5) return { id: "sr", label: "传说", cls: "rarity-sr" };
  if (n < 30) return { id: "r", label: "稀有", cls: "rarity-r" };
  return { id: "n", label: "普通", cls: "rarity-n" };
}

// 累计完成数对应的冒险者称号。
function questRank(total) {
  if (total >= 50) return "任务粉碎机";
  if (total >= 20) return "自律老手";
  if (total >= 8) return "有点东西的冒险者";
  if (total >= 1) return "新晋冒险者";
  return "还没开张的路人";
}

const QUEST_DONE_TOAST = [
  "叮！经验值 +1",
  "今日份自律已到账",
  "又干掉一个，爽",
  "这波操作，稳",
  "任务拿下，漂亮",
];
/* ============================================================
   五、吵架冷静器
   ============================================================ */
const SWEARS = [
  "草泥马", "操你妈", "他妈的", "你妈的", "傻逼", "傻b", "傻B",
  "脑残", "智障", "废物", "去死", "妈的", "卧槽", "我操", "操你",
  "滚蛋", "滚开", "闭嘴", "白痴", "神经病",
].sort((a, b) => b.length - a.length);

const ATTACKS = [
  [/你总是/g, "有时候", 2],
  [/你从来不?/g, "我没怎么感受到", 2],
  [/你就是/g, "这件事让我觉得", 2],
  [/都是你的?错/g, "我想一起看看原因", 2],
  [/都是你/g, "这件事里我也很在意", 2],
  [/你凭什么/g, "我想知道原因", 2],
  [/你懂什么/g, "我们看到的可能不一样", 2],
  [/爱咋咋地?/g, "我还是希望能说清楚", 2],
  [/随便你/g, "我需要一个回应", 2],
  [/活该/g, "我很难接受这个结果", 2],
  [/烦死了?/g, "我现在很烦躁", 1],
  [/无语/g, "我有点说不上来", 1],
  [/离谱/g, "这和我预期差很多", 1],
  [/真行/g, "这让我很意外", 1],
];

// 只处理完整的日常问句。保留对方的等待时长，不改动引用或包含其他诉求的句子。
function softenQuestion(text) {
  const late = text.match(/^你(?:怎么|为什么)?(?:又|总是|老是)?(?:迟到|晚到)了?[？?!！。，,\s]*(?:我(?:在这里|在这|已经)?等(?:了|你了?)?([零一两二三四五六七八九十百半个\d]+(?:分钟|小时|分|天))[了!！。？?\s]*)?$/);
  if (late) {
    const wait = late[1] ? `我已经等了${late[1]}，` : "过了约好的时间，";
    return wait + "有点着急。你大概还要多久到？下次如果会晚到，能提前跟我说一声吗？";
  }
  if (/^你(?:怎么|为什么)(?:又|一直|还|总是)?不回(?:我|我的)?(?:消息|信息)[呢啊吗!！。？?\s]*$/.test(text))
    return "还没收到你的回复，我有点惦记。你方便的时候，能回我一句吗？";
  return null;
}

function coolDown(original) {
  const suggestion = softenQuestion(original.trim());
  if (suggestion) return {
    rewritten: suggestion, level: "hot", score: 2, waitMin: 10,
    advice: "先说发生了什么，再说希望对方怎么做。发出前可以把感受改成自己的话。"
  };
  let score = 0;
  let core = original;
  let changed = false;
  for (const w of SWEARS) {
    if (!w) continue;
    const hits = core.split(w).length - 1;
    if (hits > 0) {
      score += hits * 3;
      core = core.split(w).join("");
      changed = true;
    }
  }
  for (const atk of ATTACKS) {
    const re = atk[0];
    const rep = atk[1];
    const weight = atk[2];
    const global = new RegExp(re.source, re.flags);
    const hits = (core.match(global) || []).length;
    if (hits > 0) {
      score += hits * weight;
      core = core.replace(global, rep);
      changed = true;
    }
  }
  const bangs = (original.match(/[!！]/g) || []).length;
  score += Math.min(4, bangs);
  if ((original.match(/[?？]{2,}/g) || []).length > 0) score += 1;

  core = core.replace(/[!！]{2,}/g, "。").replace(/[?？]{3,}/g, "？");
  core = core.replace(/[~～]{2,}/g, "");
  core = core.replace(/\s+/g, " ").replace(/^[，,。.!！\s]+/, "").trim();
  if (!core) core = "我有些不舒服，想把这件事说清楚";
  if (!/[。！？!?]$/.test(core)) core += "。";

  // 用原文哈希从文案池里挑一条，避免每次都同一句话。
  let seed = 0;
  for (let i = 0; i < original.length; i++) seed = (seed * 31 + original.charCodeAt(i)) >>> 0;
  const pick = (arr) => arr[seed % arr.length];

  let level = "calm";
  let waitMin = 0;
  let rewritten;
  let advice;

  if (score >= 5) {
    level = "angry";
    waitMin = 25;
    const tail = pick([
      "我现在情绪有点上头，先缓一下，等会儿我们好好说。",
      "我先不带着火气回，等冷静点，我们再把事情捋清楚。",
      "这会儿我怕说重话，先停一下，晚点认真跟你聊。",
      "我先把到嘴边的狠话收回来，等气顺了，我们好好沟通。",
      "我现在脑子有点热，先不回，免得说出后悔的话。",
      "先让我冷静几分钟，我不想带着情绪跟你吵。",
    ]);
    rewritten = core + tail;
    advice = pick([
      "这时候发出去，明天大概率要道歉。先锁 25 分钟。",
      "怒气值拉满了。先别发，25 分钟后你会感谢现在的自己。",
      "先把手机放下，离对话框远一点，就 25 分钟。",
      "现在的你正在给自己挖坑，25 分钟后再决定要不要跳。",
      "这条发出去容易收不回来，先让它在草稿箱冷静 25 分钟。",
      "火气上头时做的决定，基本都在给未来的自己添堵。先等等。",
    ]);
  } else if (score >= 2) {
    level = "hot";
    waitMin = 10;
    const tail = pick([
      "我想先把事情说清楚，不是想争输赢。",
      "我在意的是这件事，不是针对你。",
      "我先把语气放下来，我们好好聊。",
      "我希望我们能把误会解开，而不是比谁声音大。",
      "我现在有点情绪，但还是想好好跟你讲。",
      "先不较劲了，我想听听你的想法，也说说我的。",
    ]);
    rewritten = changed ? core + tail : core;
    advice = pick([
      "先喝口水。10 分钟后再看，多半会庆幸没发原版。",
      "火还没灭，先让它在草稿箱冷静 10 分钟。",
      "这时候发容易把事情吵大，先晾 10 分钟。",
      "情绪正在线，先让它降降温，10 分钟后再读一遍。",
      "别急着按发送，给这件事 10 分钟，也给自己留点余地。",
      "现在的语气还带刺，10 分钟后你会想换个说法。",
    ]);
  } else {
    // 平静：不画蛇添足，直接用清理后的原文。
    rewritten = core;
    advice = pick([
      "没发现明显的激烈措辞。读一遍，看看有没有遗漏你真正想说的事。",
      "如果希望对方有所回应，可以补一句具体的请求。",
      "复制前再确认一下，改写有没有改变你的原意。",
    ]);
  }
  return { rewritten, level, score, waitMin, advice };
}

function levelLabel(level) {
  if (level === "angry") return "愤怒";
  if (level === "hot") return "激动";
  return "平静";
}
