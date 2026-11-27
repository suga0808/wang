import { lessons } from "./sprint-data.js";

// Broad General American IPA. Words locate the target in context, not isolated phoneme audio.
export const soundGroups = [
  { id: "vowels", label: "单元音", sounds: [
    ["i", "see", "seat", "舌位高而靠前，嘴角略向两边。"],
    ["ɪ", "sit", "ship", "舌位比 /i/ 略低、略靠后；区别不只是长短。"],
    ["ɛ", "bed", "get", "舌前部抬起，开口比 /ɪ/ 大。"],
    ["æ", "cat", "bad", "舌位靠前，下巴比读 /ɛ/ 时放得更低。"],
    ["ɑ", "hot", "cot", "张口，舌位偏低，嘴唇不要刻意收圆。"],
    ["ɔ", "thought", "caught", "在区分它与 /ɑ/ 的美音中，舌位偏后、嘴唇略圆。"],
    ["ʊ", "book", "full", "嘴唇略圆，比 /u/ 放松，舌位也稍低。"],
    ["u", "food", "pool", "舌位较高，嘴唇收圆，不要把它读成 /ʊ/。"],
    ["ʌ", "cup", "luck", "舌头放在中间附近，让元音出现在重读音节。"],
    ["ə", "about", "support", "只练第一个音节：舌头放松，轻读，不抢重音。"],
  ] },
  { id: "diphthongs", label: "双元音", sounds: [
    ["eɪ", "day", "late", "从中前舌位滑向较高舌位，滑动保持在同一个音节。"],
    ["oʊ", "go", "home", "从后部元音滑向 /ʊ/ 附近，嘴唇逐渐收圆。"],
    ["aɪ", "time", "night", "从开口位置向较高的前舌位滑动。"],
    ["aʊ", "now", "out", "先张口，再滑向较高的后舌位并收圆嘴唇。"],
    ["ɔɪ", "boy", "choice", "从偏后、圆唇的位置滑向较高的前舌位。"],
  ] },
  { id: "rhotic", label: "带 r 的元音", sounds: [
    ["ɝ", "bird", "work", "重读。舌头聚拢或舌尖略向后，但不要碰上颚。"],
    ["ɚ", "teacher", "better", "练词尾的非重读音节：有美式 r 的音色，但短而轻。"],
  ] },
  { id: "consonants", label: "辅音", sounds: [
    ["p", "pen", "pack", "双唇先闭后开，词首重读时能感觉到一股气。"],
    ["b", "bed", "back", "双唇闭合再打开，和 /p/ 对比，气流通常较弱。"],
    ["t", "tea", "ten", "舌尖接触上齿龈再放开，先练词首的清楚发音。"],
    ["d", "day", "desk", "舌尖在上齿龈短暂停住，再放开。"],
    ["k", "key", "coat", "舌后部碰软腭后快速放开，词首可感到气流。"],
    ["ɡ", "go", "game", "舌后部碰软腭后放开，别在收尾时额外加元音。"],
    ["f", "fan", "fine", "上齿轻碰下唇，持续送气，不加声带振动。"],
    ["v", "van", "vine", "上齿轻碰下唇并让声带振动，不要读成 /w/。"],
    ["θ", "thin", "think", "舌尖轻触上齿或放在两齿之间，送气，不出声。"],
    ["ð", "this", "then", "舌尖位置和 /θ/ 相近，但声带振动。"],
    ["s", "see", "sip", "舌尖靠近上齿龈留一条缝，气流像嘶声。"],
    ["z", "zoo", "zip", "舌位和 /s/ 相近，加入声带振动。"],
    ["ʃ", "she", "ship", "舌头比 /s/ 略靠后，嘴唇可以略圆。"],
    ["ʒ", "vision", "measure", "听词中间，像带声带振动的 /ʃ/。"],
    ["h", "hat", "home", "让气息从声门流出，嘴巴提前摆成后面元音的位置。"],
    ["tʃ", "chip", "chair", "先短暂阻住气流，再像 /ʃ/ 那样摩擦放开。"],
    ["dʒ", "job", "jam", "位置与 /tʃ/ 相近，练带声的放开过程。"],
    ["m", "man", "some", "双唇闭合，气流从鼻腔出来。"],
    ["n", "no", "sin", "舌尖贴上齿龈，气流从鼻腔出来。"],
    ["ŋ", "sing", "long", "练词尾：舌后部抬起作鼻音，不要额外加 /ɡ/。"],
    ["l", "light", "lake", "练词首：舌尖碰上齿龈，空气从舌头两侧通过。"],
    ["ɹ", "right", "rain", "舌头聚拢或舌尖略向后，不触上颚、不弹舌。字典常记作 /r/。"],
    ["j", "yes", "yellow", "舌前部靠近硬腭，迅速滑向下一个元音。不是字母 J 的读音。"],
    ["w", "we", "west", "先收圆嘴唇，再打开滑向后面的元音；上下唇不必接触牙齿。"],
  ] },
];

export const soundPairs = [
  ["i", "ɪ", "sheep", "ship"], ["ɛ", "æ", "pen", "pan"], ["u", "ʊ", "pool", "pull"],
  ["ɑ", "ʌ", "cot", "cut"], ["θ", "s", "thin", "sin"], ["ð", "d", "then", "den"],
  ["w", "v", "west", "vest"], ["ɹ", "l", "right", "light"], ["n", "ŋ", "sin", "sing"],
  ["ʃ", "tʃ", "ship", "chip"],
];

const shortSentences = [
  [["Four checks failed this morning.", "今天早上有四项检查失败了。"], ["The test account had expired.", "测试账号已经过期了。"]],
  [["It only fails in CI.", "它只在 CI 环境下失败。"], ["Can you reproduce it locally?", "你能在本地复现吗？"]],
  [["We're on track to finish today.", "按目前进度，我们今天能完成。"], ["I'll share an update after lunch.", "午饭后我会同步进展。"]],
  [["The payment went through.", "付款成功了。"], ["The order still shows as pending.", "订单仍显示为待处理。"]],
  [["Can we move it to Saturday?", "我们能改到周六吗？"], ["I'll give you a quick call.", "我会给你打个电话。"]],
  [["Let's compare the two runs.", "我们对比一下这两次运行。"], ["The score went up, but we need more evidence.", "分数提高了，但我们还需要更多证据。"]],
  [["What did the logs show?", "日志显示了什么？"], ["I'll verify it before we release.", "发布前我会验证一下。"]],
];

export const dailySets = lessons.map((lesson, day) => ({
  title: lesson.title,
  cards: [
    ...shortSentences[day].map(([en, zh]) => ({ kind: "短句", en, zh })),
    ...lesson.chunks.map(([en, zh]) => ({ kind: "短语", en, zh })),
  ],
}));
