# 晴雨匣 · Qingyu Box

**[下载 v2.11.0 离线试玩版](https://github.com/Floatlive/qingyu-box/raw/refs/heads/main/demo/QingyuBox-Demo.html?download=1)** · [试玩包 ZIP](https://github.com/Floatlive/qingyu-box/raw/refs/heads/main/demo/QingyuBox-Demo.zip) · [旧版在线演示 v2.10.2](https://qingyu-box-demo-26.clearcanopy128.chatgpt.site)

打开就能看到细雨落在湖面上。点横幅里的「日落」「细雨」「星夜」切换，右下角可暂停。

在空白日记下方点「体验示例回信」，选「给我一步」，再点「加入冒险任务池」。想直接试试任务，可以点首页的「抽个冒险」。也可以选个心情，写一句话，点「记下今天」查看七日变化。

在线和离线体验版均使用本地规则，不连接 AI 模型。刷新后恢复 13 条虚构日记，试写内容会清除。请勿在体验版中保存重要日记。

**[下载晴雨匣 v2.11.0 Windows 个人版](https://github.com/Floatlive/qingyu-box/raw/refs/heads/main/downloads/QingyuBox-v2.11.0-Windows.zip)**

完整解压至固定文件夹，双击「启动晴雨匣.cmd」。个人版可保存日记，接入模型需自行配置「AI 设置」。升级前先保存草稿，在旧版「备份」中导出 JSON。请保留原文件，确认新版能读到记录再整理。

**Current application version: v2.11.0**

A local-first AI journal for recording feelings, organizing everyday life, and
winding down before bed. It runs in desktop and mobile browsers, with a Simplified Chinese interface,
adjustable display settings and local storage for personal records.

## v2.11.0 · 心情日记

用 Edge 或 Chrome 打开试玩文件 `QingyuBox-Demo.html`。选个心情，写一句话，点「记下今天」。只选心情也可以保存。个人版在输入框下方区分草稿和已保存的日记，改动后可以直接更新当天的记录。

新图标把湖畔灯塔和翻开的日记画在一起。应用左上角与浏览器标签共用同一份 SVG，Windows 快捷方式图标包含从 16 到 256 像素的七档尺寸。

![晴雨匣桌面试玩版，湖畔灯塔下方是心情日记和近七天回顾](assets/screenshots/journal-desktop.png)

<p>
  <img src="assets/screenshots/journal-mobile.png" alt="手机上选了平淡心情，写下一句日记，草稿等待保存" width="31%">
  <img src="assets/screenshots/pictures.png" alt="在心情下方展开配图，选择今日精选或螺旋星云" width="31%">
  <img src="assets/screenshots/cooler-mobile.png" alt="在冷静版信纸上改写一句话，复制和保存分别操作" width="31%">
</p>

截图来自离线试玩版，使用虚构记录。桌面视口为 1440 × 940，手机视口为 390 × 844。还可查看[日落暖杏](assets/screenshots/journal-sunset.png)、[星夜蓝紫](assets/screenshots/journal-stars.png)和[夜间布局](assets/screenshots/journal-night.png)。

### 冷静一下

写下原话，点「生成冷静版」，可以直接在信纸上改。生成时会保留原话和初稿，只有点「保存修改」才会更新定稿。「复制文字」只复制当前输入框里的内容，「放弃修改」恢复到上次保存的版本。

「最近改写」先显示已保存的文字，展开可对照原话和初稿。个人版的 JSON 备份包含已保存的版本。未保存的修改不会随备份带走，刷新后也会丢失。试玩版刷新会重置全部示例。

### 日记配图

在心情图标下点「配图」，选当天的风景或螺旋星云。「换一幅风景」可浏览湖畔小鸟、湖边灯塔、山谷热气球、风中帆船和暮色木屋。选中后点图片可更换，右上角的 × 可移除。配图可以单独暂存为草稿，选一个心情或写下文字后即可保存日记。日历、回顾和心情记录都能看到原图。

精选按日记日期轮换。每条日记仅保存一个内置图片编号，随个人版 JSON 备份恢复，不使用旧版图库，也不把图片发送给 AI。试玩版刷新会重置。

螺旋星云采用 [PIA15817](https://www.jpl.nasa.gov/images/pia15817-the-helix-nebula-unraveling-at-the-seams/) 的 768 像素 JPEG，随应用离线提供。Courtesy NASA/JPL-Caltech. [JPL 图片使用说明](https://www.jpl.nasa.gov/jpl-image-use-policy/)

## v2.10.2 · 四个常用页面

- 修复冒险和冷静页面横幅显示 `undefined` 的问题。手机底栏和电脑侧栏保留心情日记、生活冒险、冷静一下、睡前时光。
- 移除每日新知、内置题库、识图和日记中的相关推荐。新版备份不含旧冷知识与配图，导入旧文件会跳过这些内容。
- 个人版在原浏览器、原文件位置检测到旧收藏或自选条目时，会提示清理。确认后只删除这些条目及关联的专属配图。取消后下次打开会再提示。试玩版不访问个人版存储。已导出的旧 JSON 文件保持原样。

- **随风景换色**　细雨是湖蓝，日落是暖杏，星夜是蓝紫。亮色模式下也能看星夜。想保持固定颜色，可以在显示设置里选松绿、湖蓝或鸢尾紫。个人版保留原有的固定配色选择。
- **随景写作**　在空白日记里点「日落」，再点「换一句」，会先轮换四个黄昏问题，再回到常规题库。细雨和星夜也各有四题。点「围绕它写」后，切景不会换掉已经固定的问题。共 26 个内置问题，体验版可填入例句并查看本地回信。
- **随景冒险**　从试玩首页点「抽个冒险」会优先抽中当前风景对应的任务。比如星夜可以给五个随手画的点连线、取个星座名。冒险页照常从整个任务池抽取。内置任务共 46 个，两个入口共用每日一次的机会。
- **页首湖景**　日记页可以原位切换三种风景。试玩版从细雨开始，个人版日间默认日落。未手选场景时，夜间可见星空，选择雨天或雷雨心情时会下雨。手选场景只在本次打开的页面生效，不修改心情或正文。
- **纸船与像素小景**　应用和浏览器标签采用纸船与落日图标。回信可以看见码头信箱和帆船，冒险是热气球山谷，冷静页有雨中睡莲，睡前有炊烟和萤火。右下角的暂停键控制页面风景。切到后台、遮住页面或滚出视口时停止绘制。系统开启减少动态效果后，风景保持静止。
- **七日曲线**　点曲线上的日期查看那天的原文，也可以聚焦后按左右方向键。只连接相邻且已填写强度的日期。按 Ctrl K 或 ⌘ K 可从任意工具页跳到日记搜索框。

- **围绕它写**　在空白日记下方选中问题，边看边写。点「换一句」会保留正文和选区。换心情、清空重写也能继续看题。点「收起」、打开心情回信、保存或切换编辑日期即可结束提示。问题不占用正文的 200 字额度，也不写入草稿、记录或备份。
- **试玩入口**　「抽个冒险」和冒险页共用当天的任务，抽过之后可从首页查看。选好心情或开始输入时，两个示例入口会让位给「心情回信」和保存按钮。
- **昼夜界面**　默认浅色，点月亮切换石墨色夜间模式。「显示设置」里可切换日间日记的手绘插画或像素湖景，也可将页面风景设为静止。所有插画和图标都能离线显示。
- **编辑修复**　切换心情时保留正文开头的空行。小屏幕上压缩横幅和间距，方便直接点到试玩按钮。

## v2.9.1 · 带着问题接着写

点「体验示例回信」再点「接着写日记」，问题会留在输入框上方。试着补一句，再点「换个角度」，刚才输入的内容和光标位置都会保留。个人版也可从「心情回信」进入。

- 离线提示可以在两个问题之间切换。个人版收到 AI 回信后，只显示这封信的追问，不会再次请求模型。
- 问题只在当前编辑页面临时显示，不计入 200 字，不会写入草稿、记录或备份。点「收起」即可移除，保存或切换日期也会清除。

## v2.9.0 · 湖边小憩

这个版本引入了在本地绘制的三种像素湖景。v2.10.0 已将它们移到日记页首，切换时可继续编辑。

## v2.8.1 · 心情回信

试写「闻到桂花香，忽然想起了以前的院子」，点「心情回信」和「给我一步」。在个人版中，先点「离线提示」即可试用本地规则。

- **换一步**　离线回信可在两条行动建议间切换，每条约 1 至 3 分钟。只在点「加入冒险任务池」时保存当前这条。切换建议不会移除之前保存的任务。
- **接着写日记**　在「听我说说」和「换个角度」里，点「接着写日记」会收起回信并把光标放回正文末尾。
- **回信来源**　信纸上标出日记日期和回信来源。离线规则根据有限的关键词与心情匹配 16 类情境，匹配不到时使用通用心情提示。切换离线建议不会发出模型请求。个人版的 AI 回信需要另行配置和手动发送。

## v2.8.0 · 湖边日记

- **心情日记**　点选天气表情，湖边的天色随之改变。冒险、冷静和入睡页分别用热气球、帆船和小屋标识。切换到夜间模式可见星空。
- **查看记录**　电脑侧栏可直接打开全部记录、收藏和日历。前两个入口会清除先前的搜索条件，保留正在写的草稿。手机保留底部导航，点「此刻的心情」右侧的「记录」查看往期日记。
- **心情回顾**　为不支持颜色混合的浏览器补上柱形图配色，避免有数据的日期显示为空白。

## v2.7.0 · 本地 AI 应用

Windows 用户用 `python tools/desktop.py` 在本地打包，解压 ZIP 后双击「启动晴雨匣.cmd」。启动器使用 Edge 或 Chrome 的独立应用窗口，无需托管。找不到这两个浏览器时，用系统默认浏览器打开本地文件。

- **心情回信**　在日记里写一句话，选「听我说说」「换个角度」或「给我一步」。只在点「发送给 AI」后发送当前正文、手选心情与回信要求。AI 返回的行动从内置清单中选择，点「加入冒险任务池」才会保存。回信仅供当次阅读。
- **模型接入**　支持提供 Chat Completions 的兼容服务，地址填至 `/v1`。也可填入本机 Ollama 地址和已安装的模型名。需自行运行模型或配置服务，并允许应用请求。没有模型时提供明确标注的离线写作提示。
- **内容更新**　v2.7.0 当时内置 14 个轮换写作问题、34 个冒险。「备份 → 选择内容包 → 确认添加内容」只接收小于等于 64 KB 的 JSON，不会覆盖个人日记。文件结构示例见 [首期内容包](tools/content-20261228.json)。新内容包需使用新日期编号，包含 1 至 30 个问题和 1 至 30 个冒险。问题最多 48 字，冒险最多 80 字，预计 1 至 15 分钟。

### 心情日记与回顾

首页按昼夜切换湖景。可以点天气图标选心情，或直接写一句话。手机上向下滚动查看回顾，电脑上日记和回顾并排显示。

回顾中的「上一篇」「下一篇」只翻阅所选时段内有记录的日期。七日图可点选日期，或使用左右方向键切换。没有填写强度的日记也可以翻阅，未保存的草稿会留在原来的日期。

旧版的 [Microsoft Fluent Emoji](https://github.com/microsoft/fluentui-emoji) 图标及[许可](assets/fluent/LICENSE.txt) 仍保留在仓库。v2.8.0 使用内联 SVG 图标和 CSS 风景，无需在线加载。

## v2.6.1 · 写日记与回顾

体验版打开后即可试写。写作提示放在输入框下方，输入后自动收起，清空后重新显示。加大了顶部工具和日记快捷按钮的点按区域，调整了手机布局、深色模式和大字显示。

在浏览器中打开 `index.html` 使用个人版。也可在地址末尾加上 `?demo=1` 进入体验版。

- **试写**　点「换一句」切换写作提示。体验版里点「填入示例」，可同时填入示例文字、心情、原因和强度。修改后点「记下今天」。
- **回顾**　选「近 7 天」或「本周」，点击有记录的日期即可查看对应原文，也可以接着编辑。在当前版本中，七日图的点越高表示感受越强烈。底部灰点表示没填强度，空白表示没有记录。
- **冷静**　输入关于迟到、久等或没收到回复的问句，可以试用本地规则改写。发送前请核对表达是否符合原意。

### 生成离线 Demo

```sh
python tools/demo.py
APP=demo/QingyuBox-Demo.html node --test tests/*.test.cjs
```

命令会同时生成 `demo/QingyuBox-Demo.html` 和只含该文件的 ZIP。体验版不读取个人日记、草稿、配图或 AI 设置。所有更改只在当前页面有效，刷新或点「重置示例」即恢复原样。备份、外部 AI 调用和系统通知仅供个人版使用。需要长期记录时，请使用个人版。

## v2.5.1 · 作息和提醒输入

- 用键盘更改睡觉、起床或已有提醒的时间时，按回车或离开输入框即可保存。清空时间后离开会恢复上一次保存的值。使用系统时间选择器时，选好时间即可生效。
- 在触屏上完成点击或使用键盘后，页面会尝试启用提示音。音频输出异常时，页面提示和已授权的通知仍可继续。提醒需要保持页面打开，后台运行可能延迟。

## v2.5.0 · 心情回顾与提醒

- 点心情页的「回顾」，可选近 7 天、近 30 天、本周或日历所在月份。强度按实际填写的天数计算。空白日期不计入，圆点表示当天有记录但没有填写强度。展开「逐日查看」可回到对应日记，点常见原因可筛出同一时间段内的相关记录。
- 在入睡页设置每天、周一至周五、周末或自选星期。收起设置后仍能看到下一条提醒。倒计时在目标时间前后自动切换，恢复页面时可提示过去 20 分钟内遗漏的提醒，包括前一天午夜前的提醒。页面关闭时无法发出提醒。
- 顶部划线眼睛按钮或 **Alt + Shift + H** 可临时遮住页面。遮挡期间新系统通知会省略提醒名称。任何人都能恢复显示，页面刷新也会解除遮挡。此功能不提供身份验证或文件加密。
- 备份导入默认保留本机作息。如备份含完整且不同的作息，预览会同时列出两边的时间和提醒数量。勾选替换并确认后，备份中的整套作息和提醒会覆盖本机设置，包含备份中提醒数量为零的情况。

## 界面与记录

四个页面在电脑上分栏呈现，手机上优先显示当前操作。顶部的显示设置支持松绿、湖蓝、鸢尾紫三种主题色，可调大正文字号或让明暗模式跟随系统。

- **心情**可选填原因和强度（1 至 10），也可以只写一句话或选一个标签。收藏后可按关键词、天气、原因和收藏状态组合筛选。
- **冒险**可以按 5 分钟内、15 分钟内或不限时长抽取。往日任务恢复为待完成后仍保留在原日期，可在冒险记录中继续处理，不占今天的抽取机会。
- **冷静**保留本机改写，并提供呼吸练习入口。**入睡**优先展示倒计时、作息和提醒。
- **备份**会显示部分记录数量和上次发起导出的时间。请检查下载是否完成，妥善保管 JSON 文件。

换版本前，先在旧版把要保留的草稿保存为正式记录，选择 **备份 → 导出 JSON**。在新版选择 **备份 → 导入 JSON**，核对预览后点 **确认合并**。同一天的心情以当前浏览器为准。如需恢复原有作息和提醒，在确认前勾选替换选项。草稿、显示偏好和 AI 配置只保留在本机。

## Using an existing journal

Before moving to another browser, device or HTML file, save unfinished drafts as entries
and choose **备份 → 导出 JSON** in the old copy. Open the new copy and choose
**备份 → 导入 JSON**. Check the preview before selecting **确认合并**.
Entries already on the device take precedence for the same date. Existing reminder
settings are retained unless you explicitly select the option to replace them with the complete schedule from the backup. Keep the original backup until you have checked the result.

## Current Features

Search all journal entries by text, date, tag or cause. Combine a review date range with weather, cause and favorite filters. Results load in batches of 21. Manual edits take precedence over pending AI suggestions.

| Page | Available features |
| --- | --- |
| Mood journal · 心情 | Write today’s entry or select an earlier date. Keep separate drafts by day, undo the latest deletion, choose from 21 mood tags, optionally add a cause and intensity (1–10), and review mood and adventure days together. Navigate the calendar with arrow keys. |
| Daily adventures · 冒险 | Choose a duration and draw a daily activity, complete or skip it, restore a past task to pending without losing access to it, track completion history, seven-day activity and streaks, and add custom tasks. |
| Cool-down space · 冷静 | Edit an offline rewrite and save the final wording alongside the original and the first draft. Copying takes the text currently in the editor. Review recent messages or open breathing practice. |
| Bedtime routines · 入睡 | Capture and complete bedtime tasks, save something to look forward to tomorrow, set sleep/wake times and weekday reminders, and follow a breathing exercise. |

- **Optional AI:** generate a journal reply or classify a written mood
  through a user-configured OpenAI-compatible service. Local loopback providers can run without a key. Remote providers require credentials. Cancel a request or wait up to 30 seconds.
  The local mood matcher and cool-down rewrites work offline.
- **Backups:** export and import JSON records without legacy trivia or images. Preview new entries and conflicts before merging. Import merges
  records into existing data and keeps current reminder settings by default.
- **Offline use:** core features work when opened directly from local files,
  without an account, installation, build step, or external CDN.
- **Responsive interface:** all four views use two columns on wide screens and one column below 860px. The display dialog includes a scene-linked palette, three fixed accent palettes, larger body text and a system color mode.
  The desktop package uses a local browser application window.

## Getting Started

Open `index.html` in a browser. Core features require no build step, package
installation, CDN, or network connection.

To build a self-contained HTML file with Node.js, run `node tools/bundle.cjs`.
The result is `output/qingyu.html`. You can also pass an output file path.

For a consistent browser origin and notification permissions, you can serve locally.

```sh
python -m http.server 8127 --bind 127.0.0.1
```

Open `http://127.0.0.1:8127/`.

Use the same hostname and port each time. Switching between `file://`,
`localhost`, `127.0.0.1`, or different ports can expose different stored data.
Export a backup before changing origins or devices. Direct-file storage
behavior can vary by browser.

## Privacy and Storage

| Storage | Contents |
| --- | --- |
| localStorage: `qingyu-v1` | Records, activities, bedtime notes, and reminders |
| localStorage: `qingyu-draft-v1:YYYY-MM-DD` | Unfinished journal entry for that date |
| localStorage: `qingyu-theme` | Day, night or system preference |
| localStorage: `qingyu-palette`, `qingyu-reading` | Accent palette and reading size |
| localStorage: `qingyu-export-time` | Last download request time, independent of whether the file was saved |
| localStorage: `qingyu-ai-config` | AI endpoint, model and optional remembered key |
| IndexedDB: `qingyu` / `images` | Only accessed for confirmed removal of legacy attachments |

Core records stay in the current browser. There is no account system,
automatic backup, or cross-device synchronization. Clearing browser data can
remove records. Export backups regularly. Use one editor at a time.
The app checks for changes by other tabs before writing, but two simultaneous
writes are not an atomic operation. On a conflict, copy unsaved inputs before reloading.
A draft that spans midnight stays on its original date.

Optional AI requests send the relevant input and authentication information
to the configured provider, which must allow browser cross-origin requests
and may charge for usage. Use HTTPS except for local loopback services.
Typing alone never starts an AI request. Cancellation cannot recall data already sent.
A new key lasts for the current page by default. Remembered keys, including those
saved by older versions, remain in plain text in localStorage until you use
**AI 设置 → 清除密钥** or save without remembering the key.
Never commit credentials or embed a shared provider key in a public deployment.
Exported backups exclude drafts, theme preferences and AI settings. The JSON is
unencrypted and may include personal journal entries and messages.

## Project Structure

```text
index.html                  Application shell
css/style.css               Responsive theme
css/landscape.css           Day and night scene, layout and mood controls
css/lakeside.css            Responsive lakeside journal and tool layouts
assets/qingyu.svg           Lighthouse and journal app icon and favicon
assets/qingyu.ico           Optional Windows shortcut icon
tools/icon.py               Rebuild the Windows icon from the app SVG
assets/lakeside*.jpg        Local illustrations for daytime views
assets/fluent/              Legacy weather and tool icons with license
js/01-core.js               Mood definitions and helpers
js/02-content.js            Built-in activities and cool-down rules
js/03-model.js              Data normalization and merging
js/04-demo.js               Isolated sample data and demo shortcuts
js/04-storage.js            Storage, legacy cleanup and AI configuration
js/05-state.js              State, backup preview and actions
js/05-journal.js            Per-day drafts and midnight handling
js/06-icons.js              Local SVG icons and page introductions
js/06-lake.js               Pixel artwork and moving water, rain, birds and stars
js/06-scenes.js             Inline landscapes, shared clock and motion preferences
js/06-inspiration.js        Scene prompts, sample entries and follow-up questions
js/06-postcards.js          Four animated pixel-art scenes for journal and tools
js/06-review.js             Date ranges, intensity trends and links to filtered entries
js/06-render-weather.js     Shared UI state and mood journal
js/07-render-quest.js        Daily adventures
js/08-render-cooler.js       Cool-down space
js/10-render-alarm.js        Bedtime routines
js/11-provider.js           Provider settings, timeout and cancellation
js/11-letter.js             Journal replies, offline prompts and action confirmation
js/11-content-packs.js      Daily prompt rotation and content-only imports
js/11-ai.js                 Interaction handlers and response validation
js/12-runtime.js            Navigation, timers, and notifications
```

Plain HTML, CSS, and JavaScript with classic scripts loaded in dependency
order. No framework or external runtime assets.

## Limitations

- Mood weather is a journal metaphor, not a real forecast.
- Rewrites and sleep predictions are informal tools, not professional advice.
- Reminders require the page to run and depend on browser permissions.
  They are not reliable system alarms when the page is closed or suspended.
- AI availability and quality depend on the configured provider.

## Design references

- [Daily You](https://github.com/Demizo/Daily_You) inspired date-based journal browsing.
- [Loop Habit Tracker](https://github.com/iSoron/uhabits) informed the daily activity view.
- [Primer](https://github.com/primer/design) informed dialog and keyboard focus behavior.
- [Unslop](https://github.com/heydamir/unslop) by Damir Sokolovsky (@heydamir, CC BY 4.0) informed the interface review, including Chinese typography and spacing.
- The daytime lakeside illustrations were generated for this project using OpenAI image generation.

## Validation

Run the automated checks with Node.js. These cover journal interactions,
calendar navigation, restored adventures, duration filters, optional mood details and favorites, storage conflicts, backup merges, timer
behavior and mocked provider responses.

```sh
node --test tests/*.test.cjs
```

The optional browser tests require Python, Playwright and Chromium. Set `CHROMIUM_PATH` to use an existing Chrome or Chromium executable.

```sh
python tests/journal.py
python tests/mobile.py
python tests/cooler.py
python tests/demo.py
```

The mobile tests exercise 320, 360 and 390 CSS pixels, draft recovery, save feedback, scrolling and reduced motion. The rewrite tests use isolated profiles and a mock clipboard, then download and restore an actual JSON backup. Run `python tools/icon.py` to rebuild the Windows icon after editing the SVG.

The v2.10.2 browser tests verify the titles and check for missing values. A temporary profile checks that cleanup preserves unrelated IndexedDB keys and object stores. The demo checks cover all four views and both home-screen shortcuts at
nine simulated widths from 320 to 1920 CSS pixels. The offline flow exercises
letters, tasks, writing, saving, in-place scene switching, reduced motion,
keyboard search, the privacy cover, rewrites, breathing,
larger text in night mode and resetting the examples. Tests use simulated
viewports and model responses. Physical devices and live AI services were
outside this run.

For v2.8.1, the regression suite checks all 14 built-in sample entries,
12 additional phrases and counterexamples, reversible offline actions,
and explicit consent for model requests. The 320 and 390 CSS pixel browser
checks covered day and night modes, task selection and continuing a draft.
Model calls in tests are simulated.

The v2.8.0 demo was exercised in Qt WebEngine at 320, 390, 768, 860 and
1280 CSS pixels, including the sample letter, task pool, save, reset on
reload and five views in night mode with large type. The sidebar checks
also covered the favorites filter and calendar focus. These were simulated
viewports. The Windows launcher and a live model were not exercised.

The v2.7.0 demo was checked in Chromium on desktop and in mobile and
tablet widths. Checks included the night-mode pause panel, large text,
sample entry submission, review paging, and draft preservation. Browser
frames do not verify native iOS behavior or screen reader support.

The v2.6.1 demo was checked in Chromium on desktop and in frames at
320, 390 and 768 CSS pixels. At 390 pixels, the sample entry was saved
and read back in the weekly chart with dark mode and larger text enabled.
These checks did not include a physical iPhone or VoiceOver.

The v2.6.0 demo was checked in Chromium on desktop and in narrow frames.
The checks covered writing and saving a sample entry, inspecting a day in
the weekly chart, a local message rewrite, drawing a short adventure, and
restoring the original examples on reload. No physical phone was used.

The v2.5.1 single-file build was exercised in Qt WebEngine at 320, 390,
768, 860 and 1280 pixels across all five views. Tests included segmented
keyboard edits, repeated import of a v2.5.0 export, opt-in schedule replacement,
and a saved photo exported and restored into a clean browser profile.
Real-time checks observed in-page alerts, the browser notification callback
with permission granted or denied, privacy cover behavior, and browser audio
activity. Physical devices, speaker output, OS notification delivery and live
AI providers were outside these checks.

The v2.5.0 offline build was smoke tested with Qt WebEngine at 320, 390,
768, 860 and 1280 pixels. The checks covered navigation, horizontal overflow,
keyboard focus, import preview and confirmation, calendar navigation, draft
recovery, journal editing, undo, theme persistence, adventure history, daily trivia, reminder controls, hiding and restoring the view, rolling reviews, schedule restoration and editing cool-down suggestions. Physical devices, real AI requests and OS notifications
were not tested.
