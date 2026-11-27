import { bindSprint, leaveSprint, openSprint, sprintEntry, sprintPage, sprintReviewEntry, suggestedRecallDay } from "./sprint.js";
import { bindPronunciation, dailyReviewPage, openDailyReview, pronunciationLinks, pronunciationPage } from "./pronunciation.js";
import { playAmerican } from "./us-voice.js";
import { bindNotebook, notebookEntry, notebookPage, openNotebook, openPracticeArchive } from "./notebook.js";
import { bindPracticeImport, practiceImportPage, openPracticeImport, escapeText } from "./practice-import.js";
import { bindListeningLibrary, listeningLibraryPage, stopListeningLibrary } from "./listening-library.js";

const state = {
  route: "home",
  previousRoute: "home",
  dailyProgress: Number(localStorage.getItem("flowen-progress") || 36),
  completed: JSON.parse(localStorage.getItem("flowen-completed") || "[]"),
  listening: {
    plays: 0,
    speed: 1,
    transcript: false,
    translation: false,
    linking: false,
    result: null,
  },
  speaking: {
    recording: false,
    result: null,
    timer: null,
  },
  vocabIndex: Number(localStorage.getItem("flowen-vocab") || 0),
  vocabCategory: "全部",
  mastered: JSON.parse(localStorage.getItem("flowen-mastered") || "[]"),
  celebration: null,
  chat: [
    {
      type: "ai",
      text: "Morning! Let's practice a quick project update. What did your team finish yesterday?",
    },
  ],
  scenario: "项目进度",
};

const words = [
  {
    word: "appreciate",
    ipaUS: "/əˈpriːʃieɪt/",
    pos: "v.",
    posZh: "动词",
    category: "日常口语",
    level: "B1",
    meaningZh: "感激；欣赏；理解某件事的价值或重要性。",
    example: "I really appreciate your help.",
    exampleZh: "我真的很感谢你的帮助。",
    collocation: "appreciate your help",
  },
  {
    word: "definitely",
    ipaUS: "/ˈdefɪnətli/",
    pos: "adv.",
    posZh: "副词",
    category: "日常口语",
    level: "B1",
    meaningZh: "肯定地；当然；明确无疑地。",
    example: "I’ll definitely be there tonight.",
    exampleZh: "我今晚肯定会到。",
    collocation: "definitely worth it",
  },
  {
    word: "convenient",
    ipaUS: "/kənˈviːniənt/",
    pos: "adj.",
    posZh: "形容词",
    category: "日常口语",
    level: "B1",
    meaningZh: "方便的；便利的；适合某人时间安排的。",
    example: "Would Friday afternoon be convenient for you?",
    exampleZh: "周五下午你方便吗？",
    collocation: "at a convenient time",
  },
  {
    word: "appointment",
    ipaUS: "/əˈpɔɪntmənt/",
    pos: "n.",
    posZh: "名词",
    category: "生活",
    level: "B1",
    meaningZh: "预约；约会；约定好的会面时间。",
    example: "I have a dentist appointment at three.",
    exampleZh: "我三点预约了牙医。",
    collocation: "make an appointment",
  },
  {
    word: "available",
    ipaUS: "/əˈveɪləbəl/",
    pos: "adj.",
    posZh: "形容词",
    category: "生活",
    level: "B1",
    meaningZh: "可获得的；有空的；可以使用的。",
    example: "Are you available for dinner tomorrow?",
    exampleZh: "你明天有空一起吃晚饭吗？",
    collocation: "be available for",
  },
  {
    word: "neighborhood",
    ipaUS: "/ˈneɪbərhʊd/",
    pos: "n.",
    posZh: "名词",
    category: "生活",
    level: "B1",
    meaningZh: "街区；社区；附近地区。",
    example: "It’s a quiet neighborhood with plenty of cafés.",
    exampleZh: "这是一个安静的社区，有很多咖啡馆。",
    collocation: "a quiet neighborhood",
  },
  {
    word: "clarify",
    ipaUS: "/ˈklærəfaɪ/",
    pos: "v.",
    posZh: "动词",
    category: "沟通",
    level: "B2",
    meaningZh: "澄清；使某件事更容易理解。",
    example: "Could you clarify what you mean by “urgent”?",
    exampleZh: "你能说明一下你说的“紧急”具体是什么意思吗？",
    collocation: "clarify a point",
  },
  {
    word: "perspective",
    ipaUS: "/pərˈspektɪv/",
    pos: "n.",
    posZh: "名词",
    category: "沟通",
    level: "B2",
    meaningZh: "观点；视角；看待问题的方式。",
    example: "From my perspective, we need more time.",
    exampleZh: "从我的角度来看，我们需要更多时间。",
    collocation: "from my perspective",
  },
  {
    word: "awkward",
    ipaUS: "/ˈɔːkwərd/",
    pos: "adj.",
    posZh: "形容词",
    category: "沟通",
    level: "B2",
    meaningZh: "尴尬的；不自然的；难以处理的。",
    example: "There was an awkward silence after the question.",
    exampleZh: "问题提出后出现了一阵尴尬的沉默。",
    collocation: "an awkward silence",
  },
  {
    word: "align",
    ipaUS: "/əˈlaɪn/",
    pos: "v.",
    posZh: "动词",
    category: "工作",
    level: "B2",
    meaningZh: "使目标、意见或行动保持一致；对齐信息。",
    example: "Let’s align on the priorities before we move forward.",
    exampleZh: "继续推进之前，我们先统一一下优先事项。",
    collocation: "align on priorities",
  },
  {
    word: "blocker",
    ipaUS: "/ˈblɑːkər/",
    pos: "n.",
    posZh: "名词",
    category: "工作",
    level: "B2",
    meaningZh: "阻碍项目继续推进的问题；障碍因素。",
    example: "The API issue is our biggest blocker right now.",
    exampleZh: "API 问题是我们目前最大的阻碍。",
    collocation: "remove a blocker",
  },
  {
    word: "follow up",
    ipaUS: "/ˈfɑːloʊ ʌp/",
    pos: "phr. v.",
    posZh: "短语动词",
    category: "工作",
    level: "B2",
    meaningZh: "跟进某件事情；确认后续进展或采取进一步行动。",
    example: "I’ll follow up with the design team this afternoon.",
    exampleZh: "我今天下午会跟进设计团队。",
    collocation: "follow up with someone",
  },
  {
    word: "on track",
    ipaUS: "/ɑːn træk/",
    pos: "phrase",
    posZh: "固定短语",
    category: "工作",
    level: "B2",
    meaningZh: "按计划推进；进度正常。",
    example: "We’re on track to deliver the first version by Friday.",
    exampleZh: "我们有望按计划在周五前交付第一个版本。",
    collocation: "stay on track",
  },
  {
    word: "itinerary",
    ipaUS: "/aɪˈtɪnəreri/",
    pos: "n.",
    posZh: "名词",
    category: "旅游",
    level: "B2",
    meaningZh: "旅行计划；行程安排。",
    example: "I’ll send you the full itinerary tonight.",
    exampleZh: "我今晚会把完整行程发给你。",
    collocation: "a travel itinerary",
  },
  {
    word: "reservation",
    ipaUS: "/ˌrezərˈveɪʃən/",
    pos: "n.",
    posZh: "名词",
    category: "旅游",
    level: "B1",
    meaningZh: "预订；预约；保留意见。",
    example: "I’d like to confirm my hotel reservation.",
    exampleZh: "我想确认一下我的酒店预订。",
    collocation: "make a reservation",
  },
  {
    word: "layover",
    ipaUS: "/ˈleɪˌoʊvər/",
    pos: "n.",
    posZh: "名词",
    category: "旅游",
    level: "B2",
    meaningZh: "航班中途停留；转机等待时间。",
    example: "We have a two-hour layover in Singapore.",
    exampleZh: "我们在新加坡有两个小时的转机时间。",
    collocation: "a short layover",
  },
  {
    word: "significant",
    ipaUS: "/sɪɡˈnɪfɪkənt/",
    pos: "adj.",
    posZh: "形容词",
    category: "雅思",
    level: "B2",
    meaningZh: "重要的；显著的；有统计意义的。",
    example: "The policy led to a significant reduction in waste.",
    exampleZh: "该政策使废弃物显著减少。",
    collocation: "a significant increase",
  },
  {
    word: "demonstrate",
    ipaUS: "/ˈdemənstreɪt/",
    pos: "v.",
    posZh: "动词",
    category: "雅思",
    level: "B2",
    meaningZh: "证明；展示；清楚地说明。",
    example: "The chart demonstrates a steady rise in demand.",
    exampleZh: "图表显示需求在稳定增长。",
    collocation: "clearly demonstrate",
  },
  {
    word: "sustainable",
    ipaUS: "/səˈsteɪnəbəl/",
    pos: "adj.",
    posZh: "形容词",
    category: "雅思",
    level: "B2",
    meaningZh: "可持续的；能够长期维持的。",
    example: "Cities need more sustainable transport systems.",
    exampleZh: "城市需要更可持续的交通系统。",
    collocation: "sustainable development",
  },
  {
    word: "hypothesis",
    ipaUS: "/haɪˈpɑːθəsɪs/",
    pos: "n.",
    posZh: "名词",
    category: "托福",
    level: "C1",
    meaningZh: "假设；有待验证的理论或解释。",
    example: "The experiment supports the original hypothesis.",
    exampleZh: "这项实验支持最初的假设。",
    collocation: "test a hypothesis",
  },
  {
    word: "evidence",
    ipaUS: "/ˈevɪdəns/",
    pos: "n.",
    posZh: "名词",
    category: "托福",
    level: "B2",
    meaningZh: "证据；证明某个观点或结论的信息。",
    example: "There is strong evidence that the climate is changing.",
    exampleZh: "有充分证据表明气候正在变化。",
    collocation: "strong evidence",
  },
  {
    word: "infer",
    ipaUS: "/ɪnˈfɜːr/",
    pos: "v.",
    posZh: "动词",
    category: "托福",
    level: "C1",
    meaningZh: "推断；根据已有信息得出结论。",
    example: "We can infer the author’s attitude from the final paragraph.",
    exampleZh: "我们可以从最后一段推断作者的态度。",
    collocation: "infer from context",
  },
];

const vocabCategories = ["全部", "日常口语", "生活", "沟通", "工作", "旅游", "雅思", "托福"];

function filteredWords() {
  return state.vocabCategory === "全部" ? words : words.filter((word) => word.category === state.vocabCategory);
}

function currentWord() {
  const list = filteredWords();
  return list[state.vocabIndex % list.length];
}

const iconPaths = {
  home: '<path d="M3.5 11.2 12 4l8.5 7.2"/><path d="M5.5 10.5V20h13v-9.5M9.5 20v-6h5v6"/>',
  path: '<path d="M5 19c2.2-5.8 3.5-9 7-9 2.5 0 3.1 2 5.8 2H21"/><circle cx="5" cy="19" r="2"/><circle cx="12" cy="10" r="2"/><path d="m18 7 3-3 3 3" transform="translate(-3 0)"/>',
  chat: '<path d="M20 15a4 4 0 0 1-4 4H9l-5 3v-7a7 7 0 1 1 16 0Z"/><path d="M8 12h8M8 15h5"/>',
  review: '<path d="M20 7v5h-5"/><path d="M18.5 15A7 7 0 1 1 17 7l3 5"/>',
  progress: '<path d="M5 20V10M12 20V4M19 20v-7"/><path d="M3 20h18"/>',
  listening: '<path d="M5 13v-2a7 7 0 0 1 14 0v2"/><path d="M5 13H3v5h4v-5H5Zm14 0h2v5h-4v-5h2Z"/>',
  speaking: '<rect x="9" y="3" width="6" height="12" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3M9 21h6"/>',
  vocabulary: '<path d="M4 19 9 5l5 14M6 14h6"/><path d="M15 10h5M17.5 8v8M15 16h5"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  spark: '<path d="m12 2 1.5 5.2L19 9l-5.5 1.8L12 16l-1.5-5.2L5 9l5.5-1.8L12 2Z"/><path d="m19 15 .7 2.3L22 18l-2.3.7L19 21l-.7-2.3L16 18l2.3-.7L19 15Z"/>',
  check: '<path d="m5 12 4 4L19 6"/>',
  lock: '<rect x="5" y="10" width="14" height="11" rx="3"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>',
  arrow: '<path d="M5 12h14M14 7l5 5-5 5"/>',
};

function icon(name, className = "") {
  return `<svg class="icon ${className}" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">${iconPaths[name] || iconPaths.spark}</svg>`;
}

const routes = [
  { id: "home", label: "今天", icon: "home" },
  { id: "path", label: "学习", icon: "path" },
  { id: "chat", label: "AI 对话", icon: "chat" },
  { id: "review", label: "复习", icon: "review" },
  { id: "progress", label: "进步", icon: "progress" },
];

const taskData = [
  {
    id: "listening",
    title: "真实语速精听",
    meta: "项目进度 · B2",
    duration: "10 分钟",
    icon: "listening",
    progress: 40,
  },
  {
    id: "speaking",
    title: "跟读与语调",
    meta: "会议表达 · 5 句",
    duration: "8 分钟",
    icon: "speaking",
    progress: 20,
  },
  {
    id: "vocabulary",
    title: "主动词汇激活",
    meta: "职场沟通 · 8 词",
    duration: "8 分钟",
    icon: "vocabulary",
    progress: 62,
  },
];


function save() {
  localStorage.setItem("flowen-progress", String(state.dailyProgress));
  localStorage.setItem("flowen-completed", JSON.stringify(state.completed));
  localStorage.setItem("flowen-vocab", String(state.vocabIndex));
  localStorage.setItem("flowen-mastered", JSON.stringify(state.mastered));
}

function toast(message) {
  const el = document.querySelector("#toast");
  el.textContent = message;
  el.classList.add("show");
  clearTimeout(toast.timer);
  toast.timer = setTimeout(() => el.classList.remove("show"), 2400);
}

function navigate(route, recallDay) {
  if (state.route === "listening-library") stopListeningLibrary();
  if (route === "sprint" || route === "sprint-review") openSprint(route === "sprint-review");
  else if (["sprint", "sprint-review"].includes(state.route)) leaveSprint();
  else if (["pronunciation", "daily-recall", "notebook", "practice-archive"].includes(state.route)) window.speechSynthesis?.cancel();
  if (route === "daily-recall") openDailyReview(recallDay === undefined ? suggestedRecallDay() : Number(recallDay));
  if (route === "notebook") openNotebook(recallDay === undefined ? suggestedRecallDay() : Number(recallDay));
  if (route === "practice-archive") openPracticeArchive(recallDay);
  if (route === "practice-import") openPracticeImport();
  state.previousRoute = state.route;
  state.route = route;
  window.scrollTo({ top: 0, behavior: "smooth" });
  render();
}

function shell(content) {
  return `
    <div class="app-shell">
      <aside class="side-nav">
        <button class="brand" data-route="home" aria-label="返回首页">
          <span class="brand-mark">f</span><span>flowen</span>
        </button>
        <nav class="nav-list" aria-label="主导航">
          ${routes
            .map(
              (route) => `
                <button class="nav-item ${isRouteActive(route.id) ? "active" : ""}" data-route="${route.id}">
                  <span class="nav-icon">${icon(route.icon)}</span><span>${route.label}</span>
                </button>`,
            )
            .join("")}
        </nav>
        <div class="streak-card">
          <strong>🔥 连续 12 天</strong>
          <p>今天再学 18 分钟，保持你的开口节奏。</p>
        </div>
      </aside>
      <main class="main-area">
        <header class="topbar">
          <div class="network-state"><span class="network-dot"></span>学习记录保存在本机</div>
          <div class="top-stats">
            <span class="stat-pill">◆ 1,240 XP</span>
            <span class="stat-pill">🔥 12</span>
            <span class="avatar">Q</span>
          </div>
        </header>
        ${content}
      </main>
      <nav class="bottom-nav" aria-label="移动端主导航">
        ${routes
          .map(
            (route) => `
              <button class="bottom-nav-item ${isRouteActive(route.id) ? "active" : ""}" data-route="${route.id}">
                <span class="nav-icon">${icon(route.icon)}</span><span>${route.label}</span>
              </button>`,
          )
          .join("")}
      </nav>
      ${
        state.celebration
          ? `<div class="celebration-overlay">
              <div class="confetti c1"></div><div class="confetti c2"></div><div class="confetti c3"></div><div class="confetti c4"></div>
              <article class="celebration-card">
                <img src="./assets/flowen-coach.png" alt="" />
                <p class="eyebrow">LESSON COMPLETE</p>
                <h2>这一步，说得很漂亮！</h2>
                <p>你刚刚完成了「${state.celebration.title}」，今天的表达能力又向前了一点。</p>
                <div class="reward-row"><span>+${state.celebration.xp} XP</span><span>🔥 连续 12 天</span></div>
                <button class="primary-button" id="celebration-close">查看今日进度 ${icon("arrow")}</button>
              </article>
            </div>`
          : ""
      }
    </div>`;
}

function isRouteActive(route) {
  if (route === "path" && ["listening", "listening-library", "speaking", "vocabulary", "sprint", "pronunciation"].includes(state.route)) return true;
  if (route === "review" && ["sprint-review", "daily-recall", "notebook", "practice-import", "practice-archive"].includes(state.route)) return true;
  return state.route === route;
}

function homePage() {
  return `
    <section class="page">
      <div class="welcome-row">
        <div>
          <p class="eyebrow">YOUR DAILY PRACTICE</p>
          <h1>你好，青青。</h1>
          <p class="subtitle">把听懂的英语，变成你能自己说出口的话。</p>
        </div>
        <div class="goal-chip">${icon("spark")}<span><b>本周目标</b><small>4 / 5 天</small></span></div>
      </div>

      ${sprintEntry()}
      <article class="speech-entry notebook-entry"><div><p class="eyebrow">LISTENING LIBRARY · US</p><h2>分级听力材料</h2><p>从短句到多段听力。先盲听，再看原文、核对要点。</p></div>
        <button class="secondary-button" data-route="listening-library">开始精听 →</button></article>
      ${notebookEntry(suggestedRecallDay())}
      ${pronunciationLinks(suggestedRecallDay())}
      <article class="today-hero">
        <div class="today-copy">
          <div class="live-label"><span></span> 今日主题</div>
          <h2>Project update<br><em>项目进度沟通</em></h2>
          <p>听清真实对话，掌握 3 个高频表达，再和 AI 同事完成一次站会。</p>
          <div class="session-meta">
            <span>${icon("clock")} 还需 18 分钟</span>
            <span>${icon("spark")} 完成可得 80 XP</span>
          </div>
          <button class="primary-button hero-continue" data-route="listening">继续第 2 关 ${icon("arrow")}</button>
        </div>
        <div class="hero-visual">
          <div class="progress-orbit" style="--progress:${state.dailyProgress * 3.6}deg">
            <div><strong>${state.dailyProgress}%</strong><span>今日进度</span></div>
          </div>
          <img src="./assets/flowen-coach.png" alt="Flowen AI 口语教练" />
          <div class="coach-bubble">Nice work!<br><b>继续保持节奏</b></div>
        </div>
      </article>

      <div class="section-head">
        <div><p class="eyebrow">TODAY'S JOURNEY</p><h2>今日学习旅程</h2></div>
        <p>1 / 4 已完成</p>
      </div>
      <div class="journey-panel">
        ${taskData
          .map(
            (task, index) => `
            <button class="journey-step ${state.completed.includes(task.id) ? "completed" : index === 0 ? "active" : ""}" data-route="${task.id}">
              <span class="journey-number">${state.completed.includes(task.id) ? icon("check") : String(index + 1).padStart(2, "0")}</span>
              <span class="journey-icon ${task.id}">${icon(task.icon)}</span>
              <span class="journey-copy">
                <small>${task.duration} · ${task.meta.split(" · ")[0]}</small>
                <b>${task.title}</b>
                <span>${state.completed.includes(task.id) ? "已完成" : index === 0 ? "继续训练" : "等待开始"}</span>
              </span>
              <span class="journey-arrow">${icon("arrow")}</span>
            </button>`,
          )
          .join("")}
        <button class="journey-step ai-step" data-route="chat">
          <span class="journey-number">04</span>
          <span class="journey-icon speaking">${icon("chat")}</span>
          <span class="journey-copy">
            <small>8 分钟 · 情景实战</small>
            <b>AI 项目站会</b>
            <span>运用今天学到的表达</span>
          </span>
          <span class="journey-arrow">${icon("arrow")}</span>
        </button>
      </div>

      <div class="home-insights">
        <article class="review-banner">
          <div class="review-visual">
            <span>7</span>
            <div class="review-ring"></div>
          </div>
          <div>
            <p class="eyebrow">SMART REVIEW</p>
            <h3>趁还没忘，复习 7 个表达</h3>
            <p>预计 4 分钟 · 其中 3 个来自听力盲区</p>
          </div>
          <button class="secondary-button" data-route="review">开始复习 ${icon("arrow")}</button>
        </article>
        <article class="weekly-card">
          <div class="weekly-head">
            <div><p class="eyebrow">THIS WEEK</p><h3>你的开口节奏</h3></div>
            <strong>126<small>分钟</small></strong>
          </div>
          <div class="week-dots">
            ${[1, 1, 1, 1, 0, 0, 0].map((done, i) => `<div class="${done ? "done" : ""}"><span>${done ? icon("check") : ""}</span><small>${["一", "二", "三", "四", "五", "六", "日"][i]}</small></div>`).join("")}
          </div>
          <p>再完成 1 天，就达成本周目标。</p>
        </article>
      </div>
    </section>`;
}

function skillBar(label, value, color) {
  return `<div class="skill-bar"><span>${label}</span><div class="track"><div class="fill" style="width:${value}%;background:${color}"></div></div><span>${value}</span></div>`;
}

function pathPage() {
  const chapters = [
    ["01", "热身营", "听说诊断与词汇激活", "daily", "completed", "12 / 12"],
    ["02", "真实语速", "听清连读、弱读与吞音", "listening", "active", "7 / 12"],
    ["03", "自在开口", "减少停顿，建立表达肌肉", "speaking", "locked", "0 / 10"],
    ["04", "职场表达", "会议、汇报与需求确认", "vocabulary", "locked", "0 / 14"],
    ["05", "真实沟通", "完成一场 10 分钟长对话", "chat", "locked", "0 / 8"],
  ];
  return `
    <section class="page">
      ${sprintEntry()}
      ${pronunciationLinks(suggestedRecallDay())}
      <div class="module-header">
        <div><p class="eyebrow">12-WEEK JOURNEY</p><h1>从“认识”到“会用”</h1><p class="subtitle">一条会根据你的表现实时调整的英语输出路径。</p></div>
        <div class="path-level"><span>B2</span><div><b>当前等级</b><small>距离 B2+ 还差 340 XP</small></div></div>
      </div>
      <div class="path-layout">
        <aside class="path-summary">
          <div class="path-coach">
            <img src="./assets/flowen-coach.png" alt="" />
            <div><p class="eyebrow">CURRENT FOCUS</p><h3>第 3–4 周 · 听力突破</h3><p>这周重点攻克连读和真实语速，正确率达到 75% 后解锁下一章。</p></div>
          </div>
          <div class="path-stats">
            <div><strong>19</strong><span>已完成课程</span></div>
            <div><strong>58%</strong><span>本阶段进度</span></div>
            <div><strong>9</strong><span>获得徽章</span></div>
          </div>
          <div class="milestone">
            <span>${icon("spark")}</span>
            <div><b>下一个里程碑</b><p>再完成 3 节精听，解锁「真实语速挑战」。</p></div>
          </div>
        </aside>
        <div class="learning-map">
          <div class="map-title"><span>STAGE 02</span><h2>听力突破 · Real-world listening</h2></div>
          <div class="map-line"></div>
          ${chapters
            .map(
              ([num, label, title, skill, status, count], index) => `
              <article class="map-stop ${status} ${index % 2 ? "right" : "left"}">
                <button class="map-node" ${status === "locked" ? "disabled" : ""} data-route="${status === "active" ? "listening" : "path"}">
                  ${status === "completed" ? icon("check") : status === "locked" ? icon("lock") : icon(skill)}
                  ${status === "active" ? '<i></i>' : ""}
                </button>
                <div class="map-card">
                  <div class="map-card-top"><span>CHAPTER ${num} · ${label}</span><b>${count}</b></div>
                  <h3>${title}</h3>
                  <p>${status === "completed" ? "全部课程已完成，随时可以回顾。" : status === "active" ? "当前任务：真实语速精听 · B2" : "完成上一章节后自动解锁。"}</p>
                  ${status === "active" ? `<button class="primary-button" data-route="listening">继续学习 ${icon("arrow")}</button>` : ""}
                </div>
              </article>`,
            )
            .join("")}
          <div class="map-finish">${icon("spark")}<span>阶段测评</span></div>
        </div>
      </div>
    </section>`;
}

function listeningPage() {
  const l = state.listening;
  return `
    <section class="page">
      <button class="back-button" data-route="home">← 返回今日任务</button>
      <div class="module-header">
        <div><p class="eyebrow">LISTENING · B2</p><h1>真实语速精听</h1><p class="subtitle">先盲听，再逐步解锁提示。今天专练连读和弱读。</p></div>
        <button class="secondary-button" data-route="listening-library">更多分级材料 →</button>
      </div>
      <div class="lesson-layout">
        <article class="lesson-stage">
          <div class="stepper">${[1, 2, 3, 4, 5].map((i) => `<span class="step-dot ${i < 2 ? "done" : i === 2 ? "active" : ""}"></span>`).join("")}</div>
          <div class="lesson-context-bar">
            <span>${icon("listening")} 项目站会</span>
            <span>美式英语 · 系统音色</span>
            <span>真实语速 ${l.speed}x</span>
          </div>
          <p class="lesson-kicker">${l.transcript ? "逐句精听" : "盲听模式"}</p>
          <h2>${l.transcript ? "听到了哪些连读？" : "先别看文本，听出整句意思"}</h2>
          <div class="audio-zone">
            <div class="audio-wave ${l.playing ? "playing" : ""}">
              ${[22, 36, 52, 28, 45, 57, 34, 20, 48, 39, 55, 30, 44, 26, 51, 35, 21].map((h, i) => `<span style="--h:${h}px;--d:${i * 0.04}s"></span>`).join("")}
            </div>
            <button class="round-button" id="play-audio" aria-label="播放音频">${l.playing ? "Ⅱ" : "▶"}</button>
            <p class="audio-caption">${l.playing ? "正在播放…" : l.plays ? `已听 ${l.plays} 次 · 点击重播` : "点击播放 · 最多可听 5 次"}</p>
            <div class="speed-tabs">
              ${[0.75, 1, 1.1, 1.25].map((speed) => `<button class="speed-tab ${l.speed === speed ? "active" : ""}" data-speed="${speed}">${speed}x</button>`).join("")}
            </div>
          </div>
          <div class="hint-actions">
            <button class="ghost-button" data-hint="transcript">${l.transcript ? "隐藏文本" : "显示英文"}</button>
            <button class="ghost-button" data-hint="translation">${l.translation ? "隐藏翻译" : "查看翻译"}</button>
            <button class="ghost-button" data-hint="linking">${l.linking ? "隐藏连读" : "标注连读"}</button>
          </div>
          ${
            l.transcript || l.translation
              ? `<div class="transcript-box">
                  ${l.transcript ? `<div class="transcript">We need to <span class="${l.linking ? "linking" : ""}">follow up</span> with the client before Friday.</div>` : ""}
                  ${l.translation ? `<p class="translation">我们需要在周五之前跟进客户。</p>` : ""}
                </div>`
              : ""
          }
          <label for="dictation"><strong>写下你听到的句子</strong></label>
          <textarea id="dictation" class="dictation-input" placeholder="Type what you hear…"></textarea>
          ${
            l.result
              ? `<div class="result-card ${l.result.correct ? "" : "error"}">
                  <div class="feedback-title"><span>${l.result.correct ? icon("check") : "!"}</span><strong>${l.result.correct ? "完全正确，听得很稳！" : `正确率 ${l.result.score}% · 注意连读`}</strong><b>${l.result.correct ? "+18 XP" : ""}</b></div>
                  <p>${l.result.message}</p>
                  <div class="answer-words">
                    ${["We", "need", "to", "follow", "up", "with", "the", "client", "before", "Friday."].map((word, i) => `<span class="${i >= 3 && i <= 5 ? "focus" : ""}">${word}</span>`).join("")}
                  </div>
                </div>`
              : ""
          }
          <div class="action-row">
            <button class="secondary-button" data-hint="transcript">需要一点提示</button>
            <button class="primary-button" id="check-dictation">检查答案</button>
          </div>
        </article>
        <aside class="lesson-side">
          <div class="tip-card">
            <p class="eyebrow">LISTENING TIP</p>
            <h3>不要逐词翻译</h3>
            <p>先抓住 need、follow up、client 和 Friday，再拼出完整意思。</p>
            <div class="attempts">${[0, 1, 2, 3, 4].map((i) => `<span class="attempt-dot ${i < l.plays ? "used" : ""}"></span>`).join("")}</div>
          </div>
          <div class="panel">
            <h3>今日听力目标</h3>
            <div class="mastery-list">
              <div class="mastery-item done"><span class="check">✓</span>识别核心信息</div>
              <div class="mastery-item ${l.linking ? "done" : ""}"><span class="check">${l.linking ? "✓" : "2"}</span>发现连读位置</div>
              <div class="mastery-item ${l.result?.correct ? "done" : ""}"><span class="check">${l.result?.correct ? "✓" : "3"}</span>完整听写</div>
            </div>
          </div>
        </aside>
      </div>
    </section>`;
}

function speakingPage() {
  const s = state.speaking;
  return `
    <section class="page">
      <button class="back-button" data-route="home">← 返回今日任务</button>
      <div class="module-header">
        <div><p class="eyebrow">SHADOWING · B2</p><h1>跟读与语调</h1><p class="subtitle">模仿句子重音和节奏，不需要追求每个词都一样快。</p></div>
        <span class="stat-pill">第 3 / 5 句</span>
      </div>
      <div class="lesson-layout">
        <article class="lesson-stage">
          <div class="stepper">${[1, 2, 3, 4, 5].map((i) => `<span class="step-dot ${i < 3 ? "done" : i === 3 ? "active" : ""}"></span>`).join("")}</div>
          <div class="lesson-context-bar">
            <span>${icon("speaking")} 跟读模仿</span>
            <span>目标：自然重音</span>
            <span>B2 · 句子 3</span>
          </div>
          <p class="lesson-kicker">跟读模仿</p>
          <p class="sample-sentence">“We’re on track to deliver the first version by Friday.”</p>
          <div class="score-pills">
            <span class="score-pill">重音 <b>on track · first · Friday</b></span>
            <span class="score-pill">语调 <b>↘ 陈述降调</b></span>
          </div>
          <div class="record-zone">
            <button class="record-button ${s.recording ? "recording" : ""}" id="record-button">${s.recording ? "结束录音" : "按下开口"}</button>
            <p class="audio-caption">${s.recording ? "正在听你说…" : "先听范音，再录下你的版本"}</p>
          </div>
          ${
            s.result
              ? `<div class="result-card">
                <div class="feedback-title"><span>${icon("check")}</span><strong>综合得分 84 · 很自然！</strong><b>+18 XP</b></div>
                <p>重音位置准确。试着把 “to deliver” 连得更顺，并减少 first version 之间的停顿。</p>
                <div class="score-pills" style="justify-content:flex-start;margin-top:12px">
                  ${["发音 87", "重音 91", "语调 82", "流利度 78"].map((x) => `<span class="score-pill">${x}</span>`).join("")}
                </div>
                <div class="sentence-translation">
                  <span>中文释义</span>
                  <strong>我们有望按计划在周五前交付第一个版本。</strong>
                  <p><b>on track to do</b>：有望按计划完成某事</p>
                </div>
              </div>`
              : ""
          }
          <div class="action-row">
            <button class="secondary-button" id="sample-audio">▶ 播放范音</button>
            <button class="primary-button" id="finish-speaking" ${s.result ? "" : "disabled"}>完成本组训练</button>
          </div>
        </article>
        <aside class="lesson-side">
          <div class="tip-card">
            <p class="eyebrow">SPEAKING TIP</p>
            <h3>意群比单词更重要</h3>
            <p>把句子切成：We’re on track / to deliver the first version / by Friday.</p>
          </div>
          <div class="panel">
            <h3>开口辅助</h3>
            <p class="subtitle">卡住时从关键词开始，逐步减少提示依赖。</p>
            <button class="ghost-button" id="speaking-hint">给我关键词</button>
          </div>
        </aside>
      </div>
    </section>`;
}

function vocabularyPage() {
  const list = filteredWords();
  const word = currentWord();
  const mastered = state.mastered.includes(word.word);
  return `
    <section class="page">
      <button class="back-button" data-route="home">← 返回今日任务</button>
      <div class="module-header">
        <div><p class="eyebrow">ACTIVE VOCABULARY</p><h1>让词汇进入你的表达</h1><p class="subtitle">覆盖真实生活、工作沟通、旅行及雅思托福学术场景。</p></div>
        <span class="stat-pill">${(state.vocabIndex % list.length) + 1} / ${list.length}</span>
      </div>
      <div class="vocab-category-tabs" aria-label="词汇分类">
        ${vocabCategories.map((category) => `<button class="${state.vocabCategory === category ? "active" : ""}" data-vocab-category="${category}">${category}${category === "全部" ? ` · ${words.length}` : ""}</button>`).join("")}
      </div>
      <div class="vocab-layout">
        <article class="word-card">
          <div class="word-card-top">
            <span class="word-label">${word.category} · ${word.level}</span>
            <span class="source-count">已收录 ${words.filter((item) => item.category === word.category).length} 词</span>
          </div>
          <div class="word-heading">
            <div class="word">${word.word}</div>
            <span class="pos-badge"><b>${word.pos}</b>${word.posZh}</span>
          </div>
          <div class="phonetic-row">
            <span class="accent-label">US</span>
            <span class="phonetic">${word.ipaUS}</span>
            <button class="audio-word-button" id="word-audio" aria-label="播放 ${word.word} 的美式读音">${icon("listening")} 美式发音</button>
          </div>
          <div class="meaning-block">
            <span>中文释义</span>
            <p>${word.meaningZh}</p>
          </div>
          <div class="example">
            <strong>场景例句</strong>
            <p>${word.example}</p>
            <p class="example-zh">${word.exampleZh}</p>
            <small>常用搭配：${word.collocation}</small>
          </div>
          <div class="word-actions">
            <button class="secondary-button" id="skip-word">稍后复习</button>
            <button class="primary-button" id="master-word">${mastered ? "已掌握 ✓" : "我会用了"}</button>
          </div>
        </article>
        <aside class="lesson-side">
          <div class="panel">
            <p class="eyebrow">MASTERY LOOP</p>
            <h3>主动词汇进度</h3>
            <div class="mastery-list">
              ${["看懂词义", "在语速中听懂", "正确拼写", "自然跟读", "场景造句", "对话中使用"].map((label, i) => `<div class="mastery-item ${mastered || i < 3 ? "done" : ""}"><span class="check">${mastered || i < 3 ? "✓" : i + 1}</span>${label}</div>`).join("")}
            </div>
          </div>
          <div class="tip-card">
            <p class="eyebrow">QUICK CHALLENGE</p>
            <h3>现在说一句</h3>
            <p>用 “${word.word}” 说一个与「${word.category}」有关的句子。</p>
          </div>
        </aside>
      </div>
    </section>`;
}

function chatPage() {
  const scenarios = ["项目进度", "英文面试", "会议观点", "日常闲聊", "旅行沟通"];
  return `
    <section class="page">
      <div class="module-header">
        <div><p class="eyebrow">AI SPEAKING COACH</p><h1>把每次卡住，都变成表达素材</h1></div>
      </div>
      <div class="chat-shell">
        <aside class="scenario-panel">
          <div class="scenario-brand">
            <img src="./assets/flowen-coach.png" alt="" />
            <div><p class="eyebrow">ROLE PLAY</p><h2>选择场景</h2></div>
          </div>
          <p>AI 会根据你的水平控制语速，并在每轮对话后给出轻量反馈。</p>
          <div class="scenario-list">
            ${scenarios.map((s) => `<button class="scenario ${state.scenario === s ? "active" : ""}" data-scenario="${s}">${s}</button>`).join("")}
          </div>
          <div class="dialog-mission">
            <span>${icon("spark")}</span>
            <div><b>本轮任务</b><p>主动使用 on track、blocker 和 follow up。</p></div>
          </div>
        </aside>
        <div class="chat-panel">
          <div class="chat-head">
            <div class="chat-person"><span>A</span><div><strong>Alex · AI 同事</strong><p>${state.scenario} · 语速 1.0x · B2</p></div></div>
            <button class="ghost-button" id="end-chat">结束并生成报告</button>
          </div>
          <div class="chat-messages" id="chat-messages">
            ${state.chat.map((m) => `<div class="message ${m.type}">${escapeText(m.text)}</div>${m.feedback ? `<div class="feedback-message">${escapeText(m.feedback)}</div>` : ""}`).join("")}
          </div>
          <div class="chat-compose">
            <button class="round-button" id="mic-chat" style="width:45px;height:45px;font-size:13px;background:var(--coral)">●</button>
            <textarea id="chat-input" placeholder="用英文回复，或按麦克风开口…"></textarea>
            <button class="primary-button" id="send-chat">发送</button>
          </div>
        </div>
      </div>
    </section>`;
}

function reviewPage() {
  const mistakes = [
    ["听力盲区", "follow up", "连读时 /w/ 音很弱，容易只听到 follow。", "今天"],
    ["口语发音", "world / work", "注意 /ɜː/ 后的辅音收尾。", "今天"],
    ["自然表达", "I very like…", "用 I really like… 更自然。", "明天"],
    ["主动词汇", "align", "在项目同步场景中再主动使用 1 次。", "3 天后"],
  ];
  return `
    <section class="page">
      ${notebookEntry(suggestedRecallDay())}
      ${sprintReviewEntry()}
      ${pronunciationLinks(suggestedRecallDay(), false)}
      <div class="module-header">
        <div><p class="eyebrow">SPACED REVIEW</p><h1>复习得少一点，记得久一点</h1><p class="subtitle">系统会根据错误类型和遗忘曲线安排复习，不做无效刷题。</p></div>
        <button class="primary-button" id="review-all">开始今日 7 项</button>
      </div>
      <div class="panel">
        ${mistakes
          .map(
            ([type, title, desc, due], i) => `
            <div class="review-row" style="padding:${i ? "17px 0" : "2px 0 17px"};border-bottom:${i === mistakes.length - 1 ? 0 : "1px solid var(--line)"}">
              <div class="task-icon ${i % 2 ? "speaking" : "listening"}">${i + 1}</div>
              <div style="flex:1"><span class="word-label" style="margin-bottom:8px">${type}</span><h3>${title}</h3><p>${desc}</p></div>
              <span class="stat-pill">${due}</span>
            </div>`,
          )
          .join("")}
      </div>
    </section>`;
}

function progressPage() {
  const bars = [42, 58, 51, 72, 65, 83, 76];
  return `
    <section class="page">
      <div class="module-header">
        <div><p class="eyebrow">YOUR PROGRESS</p><h1>你正在把输入，变成输出</h1><p class="subtitle">过去 4 周，真实语速听力提升明显；接下来会增加即兴表达训练。</p></div>
        <button class="secondary-button" data-route="path">查看 12 周路径 ${icon("arrow")}</button>
      </div>
      <div class="dashboard-grid">
        ${[
          ["连续学习", "12 天", "本周 +5 天"],
          ["主动词汇", "186", "本周 +24"],
          ["听写正确率", "78%", "较上周 +9%"],
          ["口语流利度", "71", "较上周 +6"],
        ]
          .map(([label, value, trend]) => `<article class="metric-card"><span>${label}</span><strong>${value}</strong><small>↗ ${trend}</small></article>`)
          .join("")}
      </div>

      <div class="growth-grid">
        <article class="panel radar-panel">
          <div class="radar-copy">
            <p class="eyebrow">ABILITY MAP</p>
            <h2>能力正在变得更均衡</h2>
            <p>听力是你的优势项，口语流利度仍是本周最值得投入的方向。</p>
            <div class="level-progress">
              <div><b>B2</b><span>当前</span></div>
              <div class="level-line"><span style="width:68%"></span></div>
              <div><b>B2+</b><span>目标</span></div>
            </div>
          </div>
          <div class="radar-visual">
            <svg viewBox="0 0 220 220" aria-label="英语能力雷达图">
              <g class="radar-grid">
                <polygon points="110,15 192,62 192,157 110,205 28,157 28,62"/>
                <polygon points="110,45 166,77 166,142 110,175 54,142 54,77"/>
                <polygon points="110,75 140,92 140,127 110,145 80,127 80,92"/>
                <path d="M110 15v190M28 62l164 95M192 62 28 157"/>
              </g>
              <polygon class="radar-shape" points="110,38 174,73 157,137 110,164 66,135 52,76"/>
              <g class="radar-labels">
                <text x="110" y="10">听力 82</text><text x="200" y="61">口语 71</text><text x="198" y="170">词汇 76</text>
                <text x="110" y="219">写作 65</text><text x="2" y="170">阅读 78</text><text x="1" y="61">语法 74</text>
              </g>
            </svg>
          </div>
        </article>

        <article class="panel coaching-panel">
          <p class="eyebrow">AI COACH INSIGHT</p>
          <h2>这周，只专注一个突破</h2>
          <div class="coach-focus">
            <span>${icon("speaking")}</span>
            <div><b>把平均停顿从 2.4 秒降到 1.8 秒</b><p>连续 4 天完成 3 分钟即兴回答，预计可提升流利度 4–6 分。</p></div>
          </div>
          <div class="error-tags">
            <span>高频停顿：because 后</span><span>易混音：world / work</span><span>待激活词：align</span>
          </div>
          <button class="primary-button" data-route="speaking">开始针对性训练 ${icon("arrow")}</button>
        </article>
      </div>

      <article class="panel chart-panel">
        <div class="chart-title-row">
          <div><p class="eyebrow">WEEKLY PRACTICE</p><h2>本周学习节奏</h2></div>
          <div class="chart-legend"><span><i></i> 学习分钟</span><strong>共 126 分钟</strong></div>
        </div>
        <div class="chart">
          ${bars.map((h, i) => `<div class="bar-wrap"><b>${Math.round(h * 0.42)}</b><div class="bar" style="height:${h}%"></div><span>${["周一", "周二", "周三", "周四", "周五", "周六", "周日"][i]}</span></div>`).join("")}
        </div>
      </article>
    </section>`;
}

function render() {
  const pages = {
    home: homePage,
    sprint: sprintPage,
    "sprint-review": sprintPage,
    "daily-recall": dailyReviewPage,
    notebook: notebookPage,
    "practice-archive": notebookPage,
    "practice-import": practiceImportPage,
    pronunciation: pronunciationPage,
    path: pathPage,
    listening: listeningPage,
    "listening-library": listeningLibraryPage,
    speaking: speakingPage,
    vocabulary: vocabularyPage,
    chat: chatPage,
    review: reviewPage,
    progress: progressPage,
  };
  document.querySelector("#app").innerHTML = shell((pages[state.route] || homePage)());
  bindEvents();
  if (["sprint", "sprint-review"].includes(state.route)) bindSprint(render);
  if (["pronunciation", "daily-recall"].includes(state.route)) bindPronunciation(render, speak, toast);
  if (["notebook", "practice-archive"].includes(state.route)) bindNotebook(render, speak, toast);
  if (state.route === "practice-import") bindPracticeImport(render, (id) => { navigate("practice-archive", id); toast("已保存到复习笔记。"); });
  if (state.route === "listening-library") bindListeningLibrary(render);
}

function bindEvents() {
  document.querySelectorAll("[data-route]").forEach((el) => {
    el.addEventListener("click", () => navigate(el.dataset.route, el.dataset.recallDay));
  });

  document.querySelectorAll("[data-speed]").forEach((el) => {
    el.addEventListener("click", () => {
      state.listening.speed = Number(el.dataset.speed);
      render();
      toast(`播放速度已切换为 ${el.dataset.speed}x`);
    });
  });

  document.querySelectorAll("[data-hint]").forEach((el) => {
    el.addEventListener("click", () => {
      const hint = el.dataset.hint;
      state.listening[hint] = !state.listening[hint];
      if (hint === "linking") state.listening.transcript = true;
      render();
    });
  });

  document.querySelector("#play-audio")?.addEventListener("click", playListening);
  document.querySelector("#check-dictation")?.addEventListener("click", checkDictation);
  document.querySelector("#record-button")?.addEventListener("click", toggleRecording);
  document.querySelector("#sample-audio")?.addEventListener("click", () => speak("We’re on track to deliver the first version by Friday."));
  document.querySelector("#finish-speaking")?.addEventListener("click", () => finishTask("speaking", 18));
  document.querySelector("#speaking-hint")?.addEventListener("click", () => toast("关键词：on track · deliver · first version · Friday"));
  document.querySelector("#word-audio")?.addEventListener("click", () => speak(currentWord().word, 0.82));
  document.querySelector("#skip-word")?.addEventListener("click", nextWord);
  document.querySelector("#master-word")?.addEventListener("click", masterWord);
  document.querySelectorAll("[data-vocab-category]").forEach((el) => {
    el.addEventListener("click", () => {
      state.vocabCategory = el.dataset.vocabCategory;
      state.vocabIndex = 0;
      save();
      render();
    });
  });
  document.querySelector("#send-chat")?.addEventListener("click", sendChat);
  document.querySelector("#chat-input")?.addEventListener("keydown", (event) => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      sendChat();
    }
  });
  document.querySelector("#mic-chat")?.addEventListener("click", () => toast("语音输入已就绪；原型中可直接键入英文体验反馈。"));
  document.querySelector("#end-chat")?.addEventListener("click", () => toast("对话报告：表达清晰度 84 · 地道度 78 · 主动词汇 3 个"));
  document.querySelector("#review-all")?.addEventListener("click", () => navigate("listening"));
  document.querySelector("#celebration-close")?.addEventListener("click", () => {
    state.celebration = null;
    navigate("home");
  });
  document.querySelectorAll("[data-scenario]").forEach((el) => {
    el.addEventListener("click", () => {
      state.scenario = el.dataset.scenario;
      state.chat = [{ type: "ai", text: scenarioPrompt(state.scenario) }];
      render();
    });
  });
}

function playListening() {
  if (state.listening.playing) return;
  if (state.listening.plays >= 5) {
    toast("这句话已播放 5 次。试着先写下你听到的内容吧。");
    return;
  }
  if (!speak("We need to follow up with the client before Friday.", state.listening.speed)) return;
  state.listening.plays += 1;
  state.listening.playing = true;
  render();
  setTimeout(() => {
    state.listening.playing = false;
    if (state.route === "listening") render();
  }, 2400 / state.listening.speed);
}

function checkDictation() {
  const input = document.querySelector("#dictation")?.value.trim().toLowerCase().replace(/[.,!?]/g, "");
  if (!input) {
    toast("先写下你听到的内容，再检查答案。");
    return;
  }
  const answer = "we need to follow up with the client before friday";
  const inputWords = input.split(/\s+/);
  const answerWords = answer.split(" ");
  const matches = answerWords.filter((word, i) => inputWords[i] === word).length;
  const score = Math.round((matches / answerWords.length) * 100);
  const correct = input === answer;
  state.listening.result = {
    correct,
    score,
    message: correct
      ? "你准确识别了 follow up with 的连读。已加入今日学习记录。"
      : "参考答案：We need to follow up with the client before Friday. 特别留意 follow up with 的词间连接。",
  };
  state.listening.transcript = true;
  if (correct) finishTask("listening", 18, false);
  render();
}


function toggleRecording() {
  if (state.speaking.recording) {
    clearTimeout(state.speaking.timer);
    state.speaking.recording = false;
    state.speaking.result = true;
    render();
    toast("分析完成：你的句子重音很清晰。");
    return;
  }
  state.speaking.recording = true;
  render();
  state.speaking.timer = setTimeout(() => {
    state.speaking.recording = false;
    state.speaking.result = true;
    render();
  }, 3200);
}

function masterWord() {
  const word = currentWord().word;
  if (!state.mastered.includes(word)) state.mastered.push(word);
  state.dailyProgress = Math.min(100, state.dailyProgress + 4);
  save();
  toast(`“${word}” 已进入主动词汇训练队列`);
  setTimeout(nextWord, 450);
}

function nextWord() {
  const list = filteredWords();
  state.vocabIndex = (state.vocabIndex + 1) % list.length;
  if (state.vocabIndex === 0 && state.mastered.length >= 3) finishTask("vocabulary", 18, false);
  save();
  render();
}

function sendChat() {
  const input = document.querySelector("#chat-input");
  const text = input?.value.trim();
  if (!text) {
    toast("试着用一句英文汇报进度。");
    return;
  }
  state.chat.push({
    type: "user",
    text,
    feedback: /finish|finished|complete|completed|done/i.test(text)
      ? "表达很好。升级建议：用 “We wrapped up…” 会比 “We finished…” 更口语化。"
      : "意思清楚。可以加上时间信息，让项目进度更具体。",
  });
  state.chat.push({
    type: "ai",
    text: "That sounds good. Is there anything blocking the team from moving forward today?",
  });
  render();
  requestAnimationFrame(() => {
    const messages = document.querySelector("#chat-messages");
    if (messages) messages.scrollTop = messages.scrollHeight;
  });
}

function scenarioPrompt(scenario) {
  const prompts = {
    项目进度: "Morning! Let's practice a quick project update. What did your team finish yesterday?",
    英文面试: "Thanks for joining us today. Could you briefly introduce yourself and your current role?",
    会议观点: "We’re deciding whether to delay the launch. What’s your perspective on this?",
    日常闲聊: "Hey! How has your week been so far? Anything interesting happen?",
    旅行沟通: "Welcome! How can I help you with your trip today?",
  };
  return prompts[scenario];
}

function finishTask(id, increment = 18, shouldNavigate = true) {
  if (!state.completed.includes(id)) {
    state.completed.push(id);
    state.dailyProgress = Math.min(100, state.dailyProgress + increment);
    save();
  }
  const names = {
    listening: "真实语速精听",
    speaking: "跟读与语调",
    vocabulary: "主动词汇激活",
  };
  state.celebration = { title: names[id] || "今日训练", xp: increment };
  toast("完成一项训练，今日进度已更新！");
  if (shouldNavigate) render();
}

function speak(text, rate = 1) {
  return playAmerican(text, rate, toast);
}

if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
  navigator.serviceWorker.register("./sw.js").catch(() => {});
}

render();
