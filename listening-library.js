import { selectAmericanVoice, usUtterance, US_VOICE_UNAVAILABLE, US_VOICE_ERROR } from "./us-voice.js";

export const listeningMaterials = [
  { title: "上线前的简短更新", duration: "约 10–15 秒", skill: "数字和时间", lines: [
    ["We ran six checkout tests this morning. Five passed, but one still fails on a slow connection. I'll rerun it after lunch and send an update before three.", "我们今天早上跑了六项结账测试。五项通过，但还有一项在慢网环境下失败。我午饭后会重跑，并在三点前同步进展。"],
  ], points: ["六项里有五项通过", "有一项在慢网下失败", "午饭后重跑，三点前同步"], transfer: "One payment test still fails on a phone. Give a short update with a next step and a time." },
  { title: "改一下取件时间", duration: "约 15–20 秒", skill: "听清条件和行动", lines: [
    ["Hi, your package is ready for pickup. Our front desk closes at four today, not six. If you can't make it, we'll hold it until noon tomorrow. Bring the code from your email when you come in.", "你好，你的包裹可以领取了。今天前台四点关门，不是六点。如果你赶不过来，我们会保留到明天中午。来时记得带上邮件里的取件码。"],
  ], points: ["今天四点而非六点关门", "可以保留到明天中午", "需要邮件里的取件码"], transfer: "Call back, explain you can't make it today, and confirm when you'll come." },
  { title: "为什么流水线失败", duration: "约 20–30 秒", skill: "听出原因而不是逐词翻译", lines: [
    ["The login tests passed on my laptop but failed in the pipeline. We thought the app was down, but the logs showed a different problem: the test account had expired.", "登录测试在我的电脑上通过了，但在流水线里失败。我们本以为应用挂了，可日志显示是另一个问题：测试账号过期了。"],
    ["I replaced the account and reran the checks. They all passed. Next time, I'll add a warning before an account expires, so the team isn't caught off guard.", "我换了账号并重跑检查，结果全部通过。下次我会在账号过期之前加一条预警，这样团队就不会措手不及。"],
  ], points: ["本地通过、流水线失败", "真实原因是账号过期", "换账号后全通过，下次加预警"], transfer: "A signup check fails only in CI. Explain the first thing you'd verify and why." },
  { title: "迟到的付款确认", duration: "约 30–40 秒", skill: "保留后半段信息", lines: [
    ["A customer told us that her order still said pending, even though the payment went through. We checked the payment record first. The bank had approved it, so we didn't ask her to pay again.", "一位客户告诉我们，虽然付款已经成功，订单仍显示待处理。我们先查了付款记录。银行已经批准了这笔付款，所以没有让她再次支付。"],
    ["Then we found that the confirmation reached our system after the order page had loaded. Refreshing the page showed the right status, but most customers wouldn't know to do that. The team will update the page automatically and test the fix on a slow connection tomorrow morning.", "后来我们发现，确认消息是在订单页加载完成后才到达系统的。刷新页面就能看到正确状态，不过多数顾客不会想到这么做。团队会让页面自动更新，并在明早用慢网验证修复。"],
  ], points: ["付款已通过，没让客户再付", "确认消息在页面加载后才到达", "将自动更新页面，明早用慢网验证"], transfer: "A refund shows as pending, but the payment provider says it went through. Explain what you'd do next." },
  { title: "为什么分数高了也不能直接下结论", duration: "约 40–55 秒", skill: "听出转折和最后的决定", lines: [
    ["At today's review, the team noticed that the new assistant scored higher than the old one. At first, that looked like good news. But the new test set had fewer questions that required comparing two documents, and those questions are usually harder.", "在今天的复盘会上，团队发现新助手的得分比旧版高。起初这看起来是好消息，但新测试集里需要对比两份文档的问题更少，而这类问题通常更难。"],
    ["We ran both versions on the same questions and got almost the same overall score. The new version answered simple questions faster, but it still missed important details on several difficult ones.", "我们用同一批问题测试了两个版本，总分几乎一样。新版回答简单问题更快，但在几道难题上仍漏掉了重要细节。"],
    ["So we decided to share the speed improvement separately. Before saying answer quality improved, we'll review the difficult cases with the product team and run one more comparison on a fresh test set.", "因此，我们决定把速度提升单独汇报。要说回答质量有改善，还得先和产品团队复查难题案例，再用一套没用过的测试集做一轮对比。"],
  ], points: ["首次分数受题目难度影响", "同一套题上总体分数接近，新版答简单问题更快", "速度单独汇报，质量需复查难题再用新题集比较"], transfer: "A new test report shows fewer failures. Explain what you'd verify before calling it an improvement." },
];

let selected = 0;
let english = false;
let chinese = false;
let playing = false;
let status = "";
let run = 0;
let timer;
let utterance;

export function stopListeningLibrary() {
  run++;
  clearTimeout(timer);
  if (playing) window.speechSynthesis?.cancel();
  playing = false;
  utterance = null;
}

export function listeningLibraryPage() {
  const item = listeningMaterials[selected];
  return `<section class="page speech-page">
    <div class="speech-heading"><p class="eyebrow">FLOWEN · LISTENING LIBRARY</p><h1>分级听力材料</h1><p class="subtitle">先听一遍、回想要点，再打开英文原文。中文释义默认收起。</p></div>
    <div class="listen-library-list" role="group" aria-label="选择听力材料">${listeningMaterials.map((entry, i) => `<button class="secondary-button" data-library-item="${i}" aria-pressed="${i === selected}"><b>${entry.title}</b><small>${entry.duration} · ${entry.skill}</small></button>`).join("")}</div>
    <article class="panel practice-form"><h2>${item.title}</h2>
      <p>${item.duration} · ${item.skill} · 美式英语合成朗读</p>
      <div class="sprint-actions">
        <button class="primary-button" data-library-play="1" ${playing ? "disabled" : ""}>${playing ? "正在播放…" : "▶ 正常语速"}</button>
        <button class="secondary-button" data-library-play="0.78" ${playing ? "disabled" : ""}>慢速精听</button>
        ${playing ? '<button class="secondary-button" data-library-stop>停止播放</button>' : ""}
      </div>
      <div class="sprint-actions">
        <button class="secondary-button" data-library-en aria-pressed="${english}">${english ? "隐藏英文原文" : "查看英文原文"}</button>
        <button class="secondary-button" data-library-zh aria-pressed="${chinese}">${chinese ? "隐藏中文释义" : "查看中文释义"}</button>
      </div>
      ${english || chinese ? `<div class="listen-library-transcript">${item.lines.map(([en, zh]) => `<div>${english ? `<p lang="en-US">${en}</p>` : ""}${chinese ? `<p class="notebook-translation" lang="zh-CN">${zh}</p>` : ""}</div>`).join("")}</div>` : ""}
      <details class="sprint-details"><summary>首听后核对 3 个要点</summary><ul>${item.points.map((point) => `<li>${point}</li>`).join("")}</ul></details>
      <details class="sprint-details"><summary>换个场景，开口回答</summary><p lang="en-US">${item.transfer}</p></details>
      <p class="practice-status" role="status">${status}</p>
    </article>
  </section>`;
}

export function bindListeningLibrary(render) {
  const bind = (selector, action) => document.querySelectorAll(selector).forEach((button) => button.addEventListener("click", () => action(button)));
  const refresh = (selector) => { render(); document.querySelector(selector)?.focus({ preventScroll: true }); };
  bind("[data-library-item]", ({ dataset }) => {
    stopListeningLibrary();
    selected = Number(dataset.libraryItem);
    english = chinese = false;
    status = "";
    refresh(`[data-library-item="${selected}"]`);
  });
  bind("[data-library-en]", () => { english = !english; refresh("[data-library-en]"); });
  bind("[data-library-zh]", () => { chinese = !chinese; refresh("[data-library-zh]"); });
  bind("[data-library-stop]", () => { stopListeningLibrary(); status = "已停止。"; refresh('[data-library-play="1"]'); });
  bind("[data-library-play]", ({ dataset }) => {
    const synth = window.speechSynthesis;
    const voice = synth && typeof SpeechSynthesisUtterance !== "undefined" && selectAmericanVoice(synth.getVoices());
    if (!voice) { status = US_VOICE_UNAVAILABLE; refresh('[data-library-play="1"]'); return; }
    synth.cancel();
    const current = ++run;
    const lines = listeningMaterials[selected].lines.flatMap(([text]) => text.match(/[^.?!]+[.?!]+|[^.?!]+$/g) || [text]);
    status = "";
    playing = true;
    const finish = (message) => {
      if (current !== run) return;
      stopListeningLibrary();
      status = message;
      render();
    };
    function next(i) {
      if (current !== run) return;
      if (i === lines.length) { finish("播放结束。先回想要点，再查看原文或中文。"); return; }
      utterance = usUtterance(lines[i].trim(), Number(dataset.libraryPlay), voice);
      utterance.onend = () => { if (current === run) { clearTimeout(timer); next(i + 1); } };
      utterance.onerror = () => finish(US_VOICE_ERROR);
      timer = setTimeout(() => finish(US_VOICE_ERROR), 30000);
      synth.speak(utterance);
    }
    next(0);
    refresh("[data-library-stop]");
  });
}
