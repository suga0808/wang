import { lessons, SPRINT_KEY, emptySession, nextLesson, dailyRecallDay, dueReviews, nextReviewDate } from "./sprint-data.js";
import { selectAmericanVoice, usUtterance, US_VOICE_UNAVAILABLE, US_VOICE_ERROR } from "./us-voice.js";

const steps = [["盲听", 10], ["精听跟读", 10], ["无稿回答", 8], ["换题复测", 7]];
const ratings = ["还没说清", "说清了部分", "独立说清"];
const reviewPrompts = [
  "Describe how you'd investigate a failed login check.",
  "A checkout error only happens on a phone. Explain how you'd narrow it down.",
  "Give a quick status update when one critical check is still pending.",
  "A customer sees the wrong order status. What evidence would you collect?",
  "Leave a message to reschedule a service appointment.",
  "Explain to a colleague why two evaluation runs aren't directly comparable.",
  "Give a short update about a notification that was sent but never arrived.",
];

function load() {
  try {
    const saved = JSON.parse(localStorage.getItem(SPRINT_KEY) || "{}");
    return saved && typeof saved === "object" ? saved : {};
  } catch {
    return {};
  }
}

const sessions = load();
let day = nextLesson(sessions);
let mode = "lesson";
let reviewDay = null;
let notes = "";
let playing = false;
let playbackRun = 0;
let currentUtterance;
let speechWatch;
let recorder;
let stream;
let micRun = 0;
let micStatus = "idle";
let micTimeout;
let clip;
let status = "";
let repaint = () => {};
const session = () => sessions[day] || emptySession();
export const suggestedRecallDay = () => dailyRecallDay(sessions);

function update(patch) {
  sessions[day] = { ...session(), ...patch };
  persist();
}

function persist() {
  try {
    localStorage.setItem(SPRINT_KEY, JSON.stringify(sessions));
  } catch {
    status = "无法写入本机存储；关闭页面后进度可能丢失。";
  }
}

const esc = (value) => String(value).replace(/[&<>"']/g, (c) => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
})[c]);

function button(action, label, { primary = false, disabled = false } = {}) {
  return `<button type="button" class="${primary ? "primary-button" : "secondary-button"}" data-sprint="${action}" ${disabled ? "disabled" : ""}>${label}</button>`;
}

function recordBox() {
  const active = micStatus === "recording";
  const busy = micStatus === "requesting" || micStatus === "finishing";
  const label = active ? "结束录音" : busy ? "请稍候…" : clip ? "重新录音" : "开始录音";
  return `<div class="sprint-record">
    ${button("record", label, { disabled: busy || playing })}
    ${active ? '<span class="sprint-live" role="status">● 正在录音，最长 90 秒</span>' : ""}
    ${!active && !busy && clip ? `<audio controls preload="metadata" aria-label="回听我的录音" src="${clip}"></audio>` : ""}
    <small>录音可选，只用于当前步骤回听；不上传，也不生成发音分数。</small>
  </div>`;
}

function ratingGroup(prefix, legend, disabled = false) {
  return `<fieldset class="sprint-ratings" ${disabled ? "disabled" : ""}><legend>${legend}</legend><div class="sprint-actions">
    ${ratings.map((rating, i) => button(`${prefix}-${i}`, rating)).join("")}
  </div></fieldset>`;
}

function listenView(lesson, item) {
  return `<h2>先听一遍，不看字幕</h2>
    <p>正常速度听完，用中文记下主旨和细节。提交时对照 4 个信息点自评，不考英文拼写。</p>
    ${item.heard ? '<p class="sprint-highlight">✓ 首听结束。先回想你听到的内容，再看核对表。</p>' : `<div class="sprint-actions">
      ${button("blind", playing ? "正在播放…" : "播放首听 · 约半分钟", { primary: true, disabled: playing })}
      ${button(playing ? "stop" : "skip", playing ? "停止播放" : "跳过，不计分")}
    </div>`}
    ${item.heard ? `<label class="sprint-notes">首听笔记（可选，不保存）<textarea id="sprint-notes" placeholder="发生了什么？原因是什么？接下来怎么做？" rows="3">${esc(notes)}</textarea></label>
      ${button("check", "查看要点并自评", { primary: true })}` : ""}
    <small>训练音频使用设备的美式英语合成语音（en-US）。</small>`;
}

function checkView(lesson) {
  return `<h2>核对首听信息点</h2><p>只勾选你在首听后就能说出的内容，意思相同即可。</p>
    ${notes.trim() ? `<div class="sprint-highlight">你的首听笔记：<br>${esc(notes)}</div>` : ""}
    <form id="sprint-check-form" class="sprint-check">
      ${lesson.points.map((point) => `<label><input type="checkbox" name="point" /> <span>${point}</span></label>`).join("")}
      <button type="submit" class="primary-button">保存首听结果 →</button>
    </form>`;
}

function shadowView(lesson) {
  return `<h2>听清一句，再跟读</h2><p>先精听漏掉的地方，再模仿一句的停顿和重音。跟读之后可核对中文意思。</p>
    <div class="sprint-actions">
      ${button("full", "重听全文", { disabled: playing || micStatus !== "idle" })}
      ${button("sample", "播放跟读句 · 美音", { primary: true, disabled: playing || micStatus !== "idle" })}
      ${button("slow", "慢速", { disabled: playing || micStatus !== "idle" })}
      ${playing ? button("stop", "停止播放") : ""}
    </div>
    <p class="sprint-english" lang="en-US">${lesson.drill}</p><p>${lesson.cue}</p>
    <details class="sprint-details"><summary>看精听原文</summary><p lang="en-US">${lesson.audio}</p></details>
    ${recordBox()}
    <details class="sprint-details"><summary>跟读后查看中文释义</summary><p>${lesson.translation}</p></details>
    ${button("speak", "进入无稿回答 →", { primary: true, disabled: micStatus !== "idle" })}`;
}

function speakView(lesson, item) {
  const transfer = item.step === 3;
  const question = transfer ? lesson.transfer : lesson.prompt;
  return `<h2>${transfer ? "换个问题，再说一次" : "不看稿，回答陌生问题"}</h2>
    <p>${transfer ? "把刚才的表达用到新场景。先说，再给自己一个真实的评价。" : "用 30–60 秒说出你的想法。第一遍先讲完，不中途纠错。"}</p>
    <div class="sprint-actions">${button("question", "听英文提问", { disabled: playing || micStatus !== "idle" })}${playing ? button("stop", "停止播放") : ""}</div>
    <details class="sprint-details"><summary>需要时查看英文题目</summary><p class="sprint-english" lang="en-US">${question}</p></details>
    ${recordBox()}
    ${transfer ? `<details class="sprint-details"><summary>第一题回听检查点</summary><p>${lesson.target}</p></details>` : ""}
    ${ratingGroup(transfer ? "transfer" : "primary", transfer ? "换题后，说清楚了吗？" : "首答是否切题、有关键细节和下一步？", micStatus !== "idle")}`;
}

const score = (item) => Number.isInteger(item?.score) ? `${item.score} / 4` : "—";
const rating = (value) => ratings[value] || "—";

function resultView(lesson, item) {
  return `<h2>第 ${day + 1} 天完成</h2>
    <div class="sprint-metrics"><div><small>首听信息点</small><strong>${score(item)}</strong></div>
    <div><small>无稿首答 · 自评</small><strong>${rating(item.primary)}</strong></div>
    <div><small>换题回答 · 自评</small><strong>${rating(item.transfer)}</strong></div></div>
    <p class="sprint-highlight">${lesson.target}</p>
    <details class="sprint-details"><summary>回顾今日句块</summary>${lesson.chunks.map(([en, zh]) => `<p><b lang="en-US">${en}</b> · ${zh}</p>`).join("")}</details>
    <form id="sprint-reflection" class="sprint-check">
      <label class="sprint-reflection-label">5 分钟小结 · 留一个下次要纠正的点<textarea name="reflection" rows="2" maxlength="180" placeholder="例如：解释已发生的故障时，记得用过去时。">${esc(item.reflection || "")}</textarea></label>
      <button type="submit" class="secondary-button">保存小结</button>
    </form>
    <p>${item.reviewedAt ? `隔日复测已完成 · ${rating(item.reviewRating)}` : "这组句块会进入隔日复习。下次先答新题，再看原表达。"}</p>
    ${day === 6 && sessions[0]?.step === 4 ? `<div class="sprint-highlight"><b>第 1 天 → 第 7 天</b><br>首听：${score(sessions[0])} → ${score(item)}<br>无稿首答：${rating(sessions[0].primary)} → ${rating(item.primary)}<br><small>材料结构相近、内容不同；这只反映两次练习，不是英语等级测评。</small></div>` : ""}
    ${day < 6 ? button(`day-${day + 1}`, "查看下一天 →", { primary: true }) : ""}`;
}

function reviewView() {
  const due = dueReviews(sessions);
  const lesson = lessons[reviewDay];
  return `<h2>隔日复习 · 换题回忆</h2>
    ${lesson ? `<p>第 ${reviewDay + 1} 天 · ${lesson.title}。先独立回答，再看原句块。</p>
      <p class="sprint-english" lang="en-US">${reviewPrompts[reviewDay]}</p>
      ${recordBox()}${ratingGroup("review-score", "这次能否独立说清？", micStatus !== "idle")}` : `
      <p>${due.length ? `有 ${due.length} 组到期句块，选一组开始。` : "目前没有到期练习。完成当天训练后，句块将在本机次日进入复习。"}</p>
      ${due.length ? `<div class="sprint-actions">${due.map((i) => button(`review-${i}`, `第 ${i + 1} 天 · ${lessons[i].title}`)).join("")}</div>` : ""}`}`;
}

export function sprintEntry() {
  const count = lessons.filter((_, i) => sessions[i]?.step === 4).length;
  return `<article class="sprint-entry"><div><p class="eyebrow">LISTEN &amp; SPEAK · ${count} / 7 天</p><h2>7 天听说训练</h2><p>每天约 40 分钟 · 听懂、开口、换题再说</p></div>
    <button class="primary-button" data-route="sprint">${count === 7 ? "查看训练记录" : count || session().step ? "继续训练" : "开始训练"} <span aria-hidden="true">→</span></button></article>`;
}

export function sprintReviewEntry() {
  return `<article class="sprint-entry"><div><p class="eyebrow">LISTEN &amp; SPEAK</p><h2>听说计划复测</h2><p>${dueReviews(sessions).length} 组到期 · 先开口，再看句块</p></div>
    <button class="primary-button" data-route="sprint-review">查看隔日复习 →</button></article>`;
}

export function sprintPage() {
  const item = session();
  const lesson = lessons[day];
  const panel = mode === "review" ? reviewView() : item.step === 4 ? resultView(lesson, item) :
    item.step === 0 ? item.checking ? checkView(lesson) : listenView(lesson, item) :
    item.step === 1 ? shadowView(lesson) : speakView(lesson, item);
  return `<section class="page sprint-page">
    <div class="sprint-heading"><div><p class="eyebrow">FLOWEN · LISTEN &amp; SPEAK</p><h1>7 天听说训练</h1><p class="subtitle">每天约 40 分钟，听完能说，换题还能说。</p></div>
      ${button(mode === "lesson" ? "review" : "back", mode === "lesson" ? `隔日复习 · ${dueReviews(sessions).length}` : "返回训练")}</div>
    <nav class="sprint-days" aria-label="七天训练">${lessons.map(({ title }, i) => `<button type="button" data-sprint="day-${i}" aria-label="第 ${i + 1} 天：${title}${sessions[i]?.step === 4 ? "，已完成" : ""}" ${mode === "lesson" && i === day ? 'aria-current="step"' : ""}><small>DAY</small><b>${i + 1}</b>${sessions[i]?.step === 4 ? '<span aria-hidden="true">✓</span>' : ""}</button>`).join("")}</nav>
    ${mode === "lesson" ? `<div class="sprint-topic"><h2>${lesson.title}</h2><ol class="sprint-steps" aria-label="今日流程">${steps.map(([name, min], i) => `<li class="${i < item.step ? "done" : ""}" ${i === item.step ? 'aria-current="step"' : ""}>${i < item.step ? "✓ " : ""}${name}<small>${min} 分钟</small></li>`).join("")}</ol></div>` : ""}
    <article class="panel sprint-panel" tabindex="-1">${panel}<p class="sprint-status" role="status">${esc(status)}</p></article>
    ${mode === "lesson" ? `<p class="sprint-actions"><button class="secondary-button" data-route="daily-recall" data-recall-day="${day}">复习第 ${day + 1} 天短句和短语 →</button>
      <button class="secondary-button" data-route="notebook" data-recall-day="${day}">查看本日重点笔记 →</button></p>` : ""}
    <p class="sprint-footnote">练习结果只保存在这台设备，不与云端同步。</p>
  </section>`;
}

function paint(moveFocus = false) {
  repaint();
  if (moveFocus) document.querySelector(".sprint-panel")?.focus();
}

function stopPlayback() {
  playbackRun++;
  playing = false;
  clearTimeout(speechWatch);
  window.speechSynthesis?.cancel();
  currentUtterance = null;
}

function speak(text, rate, blind = false) {
  const synth = window.speechSynthesis;
  const voice = synth && typeof SpeechSynthesisUtterance !== "undefined" && selectAmericanVoice(synth.getVoices());
  if (!voice) {
    status = `${US_VOICE_UNAVAILABLE}${blind ? " 也可以跳过首听，继续练习。" : ""}`;
    paint();
    return;
  }
  stopPlayback();
  document.querySelector(".sprint-record audio")?.pause();
  const run = playbackRun;
  const parts = text.match(/[^.?!]+[.?!]+|[^.?!]+$/g) || [text];
  const fail = () => {
    if (run !== playbackRun) return;
    stopPlayback();
    status = US_VOICE_ERROR;
    paint();
  };
  status = "";
  playing = true;
  function playPart(index) {
    if (run !== playbackRun) return;
    if (index >= parts.length) {
      stopPlayback();
      if (blind) update({ heard: true });
      paint(blind);
      return;
    }
    currentUtterance = usUtterance(parts[index].trim(), rate, voice);
    currentUtterance.onend = () => {
      if (run !== playbackRun) return;
      clearTimeout(speechWatch);
      playPart(index + 1);
    };
    currentUtterance.onerror = fail;
    speechWatch = setTimeout(fail, 30000);
    synth.speak(currentUtterance);
  }
  playPart(0);
  paint();
}

function clearMic() {
  micRun++;
  clearTimeout(micTimeout);
  if (recorder?.state === "recording") recorder.stop();
  stream?.getTracks().forEach((track) => track.stop());
  stream = recorder = null;
  micStatus = "idle";
  if (clip) URL.revokeObjectURL(clip);
  clip = null;
}

async function toggleMic() {
  if (micStatus === "recording") {
    micStatus = "finishing";
    recorder.stop();
    paint();
    return;
  }
  if (micStatus !== "idle" || playing) return;
  if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === "undefined") {
    status = "录音不可用。可在 HTTPS 地址的 Safari 中尝试，也可以直接开口并自评。";
    paint();
    return;
  }
  clearMic();
  const run = micRun;
  micStatus = "requesting";
  status = "请允许麦克风访问。";
  paint();
  try {
    const input = await navigator.mediaDevices.getUserMedia({ audio: true });
    if (run !== micRun) {
      input.getTracks().forEach((track) => track.stop());
      return;
    }
    stream = input;
    const active = new MediaRecorder(input);
    const parts = [];
    recorder = active;
    active.ondataavailable = ({ data }) => { if (data.size) parts.push(data); };
    active.onstop = () => {
      input.getTracks().forEach((track) => track.stop());
      if (run !== micRun) return;
      clearTimeout(micTimeout);
      stream = recorder = null;
      micStatus = "idle";
      if (parts.length) clip = URL.createObjectURL(new Blob(parts, { type: active.mimeType || parts[0].type }));
      status = clip ? "录音已就绪，可以回听。" : "没有收到录音，可以重录或直接自评。";
      paint();
    };
    active.onerror = () => {
      if (run !== micRun) return;
      clearMic();
      status = "录音中断，可以重试或直接自评。";
      paint();
    };
    active.start();
    micStatus = "recording";
    status = "";
    micTimeout = setTimeout(() => { if (run === micRun && active.state === "recording") toggleMic(); }, 90000);
    paint();
  } catch {
    if (run !== micRun) return;
    clearMic();
    status = "麦克风不可用或未授权。你仍可直接开口并自评。";
    paint();
  }
}

export function leaveSprint() {
  stopPlayback();
  clearMic();
  status = notes = "";
  reviewDay = null;
}

export function openSprint(review = false) {
  leaveSprint();
  mode = review ? "review" : "lesson";
  day = nextLesson(sessions);
}

export function bindSprint(render) {
  repaint = render;
  document.querySelector("#sprint-notes")?.addEventListener("input", (e) => { notes = e.target.value; });
  document.querySelector("#sprint-check-form")?.addEventListener("submit", (e) => {
    e.preventDefault();
    const checked = new FormData(e.currentTarget).getAll("point").length;
    update({ score: checked, checking: false, step: 1 });
    notes = "";
    paint(true);
  });
  document.querySelector("#sprint-reflection")?.addEventListener("submit", (e) => {
    e.preventDefault();
    status = "";
    update({ reflection: String(new FormData(e.currentTarget).get("reflection") || "").trim().slice(0, 180) });
    status ||= "小结已保存在本机，隔日复测后再回看。";
    document.querySelector(".sprint-status").textContent = status;
  });
  document.querySelectorAll("[data-sprint]").forEach((el) => el.addEventListener("click", () => {
    const action = el.dataset.sprint;
    const lesson = lessons[day];
    const index = Number(action.split("-").at(-1));
    const item = session();
    if (action === "blind") return speak(lesson.audio, 0.97, true);
    if (action === "full") return speak(lesson.audio, 0.97);
    if (action === "sample" || action === "slow") return speak(lesson.drill, action === "slow" ? 0.77 : 0.97);
    if (action === "question") return speak(item.step === 2 ? lesson.prompt : lesson.transfer, 0.97);
    if (action === "record") return toggleMic();
    if (action === "stop") { stopPlayback(); return paint(); }
    const previousReview = reviewDay;
    if (action !== "check") leaveSprint();
    if (action === "review") mode = "review";
    else if (action === "back") mode = "lesson";
    else if (action.startsWith("day-")) { day = index; mode = "lesson"; }
    else if (action.startsWith("review-score-") && previousReview !== null) {
      sessions[previousReview] = { ...sessions[previousReview], reviewedAt: Date.now(), reviewRating: index };
      persist();
      const reflection = sessions[previousReview].reflection;
      status ||= `复测已保存 · ${lessons[previousReview].chunks.map(([en, zh]) => `${en}（${zh}）`).join("；")}${reflection ? `。上次的小结：${reflection}` : ""}`;
    } else if (action.startsWith("review-")) reviewDay = index;
    else if (action === "skip") update({ score: null, step: 1 });
    else if (action === "check") update({ checking: true });
    else if (action === "speak") update({ step: 2 });
    else if (action.startsWith("primary-")) update({ primary: index, step: 3 });
    else if (action.startsWith("transfer-")) update({ transfer: index, step: 4, dueAt: nextReviewDate() });
    paint(true);
  }));
}
