// Original, fictitious practice scenarios. The four checkpoints always score equally.
export const lessons = [
  {
    title: "自动化测试 · 建立基线",
    audio: "During our morning test run, four checkout tests failed after a new build went out. At first, we thought the checkout page was broken. I checked the logs and found that the test accounts had expired. The developers did not need to change the product code. We replaced the test accounts and ran the same checks again. Before the next release, we'll add a check that warns us when an account is about to expire.",
    points: ["4 条结账测试失败", "原因是测试账号过期", "团队替换账号后重新跑了相同检查", "下次发布前增加账号过期预警"],
    drill: "I checked the logs and found that the test accounts had expired.",
    translation: "我检查了日志，发现测试账号已经过期了。",
    cue: "听 checked the logs 和 found that 两个意群，别把每个虚词都读重。",
    prompt: "What do you usually check when a test fails unexpectedly?",
    transfer: "An SMS didn't arrive. What would you check first, and why?",
    target: "说清先查的证据、用它判断什么、以及下一步。",
    chunks: [["check the logs", "查看日志"], ["run the same checks again", "重新跑相同的检查"]],
  },
  {
    title: "持续集成 · 排查失败",
    audio: "The tests passed on my laptop but failed in the build pipeline. I compared the two environments and noticed that they used different versions of the same library. To verify the cause, I installed the older version locally. The same test failed right away. We pinned the version in both environments and ran the checks again. I also added the library version to the test report, so the next failure will be easier to investigate.",
    points: ["本地通过，但流水线失败", "两处使用的依赖库版本不同", "在本地装旧版本后复现失败", "固定两边版本，并在报告中记录版本"],
    drill: "To verify the cause, I installed the older version locally.",
    translation: "为了验证原因，我在本地安装了较旧的版本。",
    cue: "注意句首 to 的弱读，以及 cause 后面的意群停顿。",
    prompt: "How would you investigate a test that only fails in CI?",
    transfer: "A report looks different on two machines. How would you verify the cause?",
    target: "说清你会对比什么、如何验证猜测，以及如何防止再次发生。",
    chunks: [["verify the cause", "验证原因"], ["compare the two environments", "对比两个环境"]],
  },
  {
    title: "测试汇报 · 说明风险",
    audio: "We're on track to finish regression testing this afternoon. We've already checked the login and checkout flows, and both passed. The remaining risk is the refund flow. It works for card payments, but we still need to test refunds through a mobile wallet. I'll run those checks after lunch. If we find an issue, I'll share the steps to reproduce it before the release meeting, so the team can decide whether to wait.",
    points: ["计划下午完成回归测试", "登录和结账均通过", "移动钱包退款仍未验证", "若发现问题，会在发布会前分享复现步骤"],
    drill: "We still need to test refunds through a mobile wallet.",
    translation: "我们还需要测试通过移动钱包发起的退款。",
    cue: "听 need to 的轻重变化，把 refunds through a mobile wallet 作为一个意思来听。",
    prompt: "Give a short release update: what is done, what is still risky, and what will you do next?",
    transfer: "Your teammate asks whether they can ship today. Give them a clear answer with one condition.",
    target: "先给结论；再说已完成项、剩余风险和行动。",
    chunks: [["the remaining risk is", "剩余风险是"], ["share the steps to reproduce it", "分享复现步骤"]],
  },
  {
    title: "订单支付 · 迁移练习",
    audio: "Yesterday, a customer paid for an order, but the order page still showed that payment was pending. I checked the logs and found that the confirmation arrived after the page had loaded. The payment itself was successful. To verify the cause, we repeated the test with a slow network and saw the same delay. The team plans to refresh the order status automatically, so customers won't feel the need to pay again.",
    points: ["已付款的订单显示待支付", "页面加载后才收到确认", "慢网测试复现了延迟", "团队计划自动刷新订单状态"],
    drill: "The confirmation arrived after the page had loaded.",
    translation: "页面加载完成后，支付确认才到达。",
    cue: "把 after the page had loaded 听成一个时间信息，不必逐字翻译。",
    prompt: "How would you explain this payment issue to a teammate who doesn't know the details?",
    transfer: "A completed refund still appears as pending. How would you investigate it?",
    target: "用现象、证据、下一步三部分，把排查表达迁移到新问题。",
    chunks: [["check the logs", "查看日志"], ["verify the cause", "验证原因"]],
  },
  {
    title: "日常沟通 · 确认与改约",
    audio: "Hi, this is Alex from the bike shop. Your bike is ready, but we're closing an hour early today because of a staff meeting. If you'd like to pick it up today, please come before five. Otherwise, we can hold it for you until Saturday afternoon. One more thing: bring your receipt, or show us the confirmation email on your phone. Just give us a quick call if your plans change.",
    points: ["自行车已经修好或可以取了", "今天提前关店，需要五点前来", "也可以留到周六下午", "取车带收据或出示确认邮件"],
    drill: "If you'd like to pick it up today, please come before five.",
    translation: "如果你想今天来取，请在五点前到。",
    cue: "听 pick it up 的自然衔接，注意 before five 的时间限制。",
    prompt: "Call the shop back, explain that you can't come today, and confirm a new pickup time.",
    transfer: "You will be late for a meeting. Tell your teammate what happened and suggest a new time.",
    target: "简短说明原因、提出替代方案，并确认时间。",
    chunks: [["pick it up", "把它取走"], ["if your plans change", "如果你的计划有变"]],
  },
  {
    title: "AI 评测 · 解释判断",
    audio: "Our evaluation score went up this week, but we aren't ready to call it an improvement. The new dataset contains more simple questions than the old one. I ran both versions of the assistant on the same set of questions and found that the scores were nearly identical. The remaining risk is that we miss failures on harder questions. We'll review those examples before we share the results with the product team.",
    points: ["分数上升但不能确认效果改善", "新题集包含更多简单问题", "用同一题集比较后两版分数接近", "汇报前会复查较难的题目"],
    drill: "I ran both versions on the same set of questions.",
    translation: "我用同一组问题测试了两个版本。",
    cue: "注意 both versions 和 same set 的对比重音；set of 会接得很紧。",
    prompt: "An evaluation score has gone up. How would you check whether the model actually improved?",
    transfer: "A new test report shows fewer failures. What would you verify before sharing that result?",
    target: "先说明不能直接下结论，再讲公平对照和后续行动。",
    chunks: [["the remaining risk is", "剩余风险是"], ["run both versions on the same set", "用同一套样本测试两个版本"]],
  },
  {
    title: "陌生材料 · 听说复测",
    audio: "During our afternoon test run, three signup checks failed after a service update. At first, we thought the registration form was broken. I checked the logs and found that our test inbox was full. The service was actually sending the confirmation emails. We cleared the inbox and ran the same checks again. Before the next release, we'll add a check that warns us when the inbox is nearly full.",
    points: ["3 条注册检查失败", "原因是测试邮箱已满", "清理邮箱后重新跑了相同检查", "下次发布前增加邮箱容量预警"],
    drill: "The service was actually sending the confirmation emails.",
    translation: "服务其实一直在发送确认邮件。",
    cue: "听 actually 体现的转折，以及 confirmation emails 的内容重音。",
    prompt: "A signup test fails just before release. What evidence would you check, and how would you decide what to do next?",
    transfer: "A customer reports a missing confirmation email. Explain how you'd tell whether it's a product issue or a problem with the inbox.",
    target: "不用固定答案；说清证据、判断依据、下一步。",
    chunks: [["check the logs", "查看日志"], ["run the same checks again", "重新跑相同的检查"]],
  },
];

export const SPRINT_KEY = "flowen-sprint-v1";
export const emptySession = () => ({ step: 0, score: null, primary: null, transfer: null });

export function nextReviewDate(now = new Date()) {
  const next = new Date(now);
  next.setDate(next.getDate() + 1);
  next.setHours(0, 0, 0, 0);
  return next.getTime();
}

export function nextLesson(sessions) {
  const index = lessons.findIndex((_, i) => sessions[i]?.step !== 4);
  return index < 0 ? lessons.length - 1 : index;
}

export function dailyRecallDay(sessions, now = new Date()) {
  const completed = lessons.map((_, index) => sessions[index]);
  if (completed.some((session) => session?.step !== 4)) return nextLesson(sessions);
  const latest = Math.max(...completed.map((session) => session.dueAt || 0));
  if (!latest || now.getTime() < latest) return lessons.length - 1;
  const localDay = (date) => Date.UTC(date.getFullYear(), date.getMonth(), date.getDate());
  return Math.floor((localDay(now) - localDay(new Date(latest))) / 86400000) % lessons.length;
}

export function dueReviews(sessions, now = Date.now()) {
  return lessons.map((_, i) => i).filter((i) => sessions[i]?.step === 4 &&
    sessions[i].dueAt <= now && !sessions[i].reviewedAt);
}
