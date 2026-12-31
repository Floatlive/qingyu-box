// 每种天气提供四组题目、示例和追问。示例可以在体验版填入，正文只由用户确认后保存。
// 各行依次为问题、例句、心情、原因、强度、倾听、换个角度、两个小行动。
const SCENE_PROMPTS = {
  rain: [
    ["今天谁为你多等了一会儿？","下雨了，卖早点的阿姨看我在翻伞，把快收起来的雨棚又撑开了。","cloudy","人际",4,
     "雨棚重新撑开的那一刻，你最先注意到了什么？","下次碰到有人手忙脚乱，你愿意为他多留哪一分钟？","remember","postcard"],
    ["安静下来后，最先听见什么？","雨珠顺着空调管往下掉，每隔三秒敲一下楼下的铁皮棚。","cloudy","生活",3,
     "那几秒的间隔里，还有什么声音？","如果这段雨声是一首曲子，你会给它起什么名字？","sound","caption"],
    ["哪一句“没事”，其实有下半句？","我说没事，自己回去就好。其实我也想有人来车站接我。","rain","人际",6,
     "要是有人来接，你希望出站时看见怎样的一幕？","把“没事”换成一个小请求，你会怎么说？","draft","boundary"],
    ["今天有什么是可以慢慢来的？","雨太大，我错过了公交。下一辆还有十分钟，刚好把热豆浆喝完。","cloudy","生活",4,
     "这十分钟里，你从什么时候开始不着急了？","如果没错过车，那杯热豆浆会是什么味道？","notice","freeTime"]
  ],
  sunset: [
    ["今天哪束光值得装进口袋？","夕阳把洗好的白床单照成了杏色。风一吹，整个阳台像在呼吸。","sunny","生活",6,
     "风停下来的时候，床单上的颜色有什么变化？","如果把阳台拍成一张明信片，你想寄给谁？","postcard","caption"],
    ["今天有什么值得提前收工？","把文档的最后一个句号打完，我合上电脑，第一次赶上河边的落日。","sunny","工作",7,
     "从打下句号到走到河边，哪一步最让你轻松？","下次想赶上落日，你会给自己留一个怎样的收工信号？","beforeAfter","tip"],
    ["今天哪一小段路走得很开心？","回家路上，两辆自行车的影子碰了碰，又分开了。我跟着骑了一小段。","sunny","生活",5,
     "两道影子碰到一起时，路面是什么颜色？","如果只留下这段路的三个镜头，你会选哪三个？","motion","landmark"],
    ["想把今晚的晚霞分给谁？","爸爸发来一张老家屋顶的晚霞。我拍了地铁口的天空回给他，颜色一模一样。","cloudy","家庭",5,
     "两张照片里，除了晚霞还有什么是你熟悉的？","如果给这两张照片配一句共同的标题，会是什么？","caption","postcard"]
  ],
  stars: [
    ["今夜想替明天的自己留什么？","给明早的自己剥了一个橘子，装进小盒子里。希望明天的第一口是甜的。","sunny","生活",4,
     "你想象中，明早打开盒子的自己是什么样子？","如果明天也给今晚回一张便条，上面会写什么？","postcard","remember"],
    ["谁的一句话像盏小夜灯？","临睡前收到朋友的消息，说那天我讲的冷笑话，他今天又笑了一次。","sunny","人际",6,
     "读到那条消息的时候，你还记得那个笑话的开头吗？","如果从朋友的角度讲那天的事，故事会从哪里开始？","caption","draft"],
    ["哪件事可以等天亮再想？","改了三遍开场白还是不满意。我把最后一版存好，决定明早再读。","muggy","工作",5,
     "那三版开头里，有没有一句是你还想保留的？","如果明早只允许改一个词，你会先看哪里？","rehearse","bookmark"],
    ["今夜你想为哪颗小星星命名？","对面楼最后一盏灯也关了，只有窗台上小夜灯的倒影还在，我叫它值班星。","cloudy","生活",3,
     "值班星今晚帮你守住了什么？","假如它明天休假，你愿意让谁来接班？","landmark","caption"]
  ]
};

function currentWritingPrompt() {
  const {editDate,promptIndex,lakeScene}=ui.weather;
  // 明确切景后先轮换该景的四题，再回到日期题库和个人内容包。
  const scene=lakeScene || (DEMO && editDate===todayKey() ? journalScene(journalSky()) : null);
  const group=SCENE_PROMPTS[scene];
  if(!group) return writingPrompt(editDate,promptIndex);
  const offset=promptIndex%(group.length + WRITING_PROMPTS.length + contentPacks.reduce((n,p)=>n+p.prompts.length,0));
  const day=Math.floor(Date.parse(editDate+"T00:00:00Z")/86400000);
  if(offset<group.length) return group[((day+offset)%group.length+group.length)%group.length];
  return writingPrompt(editDate,offset-group.length);
}
