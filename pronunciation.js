import { dailySets, soundGroups, soundPairs } from "./pronunciation-data.js";

const REVIEW_KEY = "flowen-daily-recall-v1";
let dailyProgress;
try { dailyProgress = JSON.parse(localStorage.getItem(REVIEW_KEY) || "{}"); } catch { dailyProgress = {}; }
if (!dailyProgress || typeof dailyProgress !== "object" || Array.isArray(dailyProgress)) dailyProgress = {};

let day = 0;
let revealed = new Set();
let group = 0;
let sound = 0;
let pair = 0;
let sample = null;
let answer = null;
const complete = (set, card) => dailyProgress[set]?.[card] === "known";
const count = (set) => dailySets[set].cards.filter((_, card) => complete(set, card)).length;
const active = (selected) => `aria-pressed="${selected}"`;

export function openDailyReview(index) {
  day = Number.isInteger(index) && dailySets[index] ? index : 0;
  revealed = new Set();
}

export function pronunciationLinks(index, showSounds = true) {
  return `<div class="speech-entry-grid${showSounds ? "" : " single"}">
    <article class="speech-entry"><p class="eyebrow">DAILY RECALL · DAY ${index + 1}</p><h2>每日短句与短语</h2>
      <p>先看中文开口，再听美音核对。今日已会说 ${count(index)} / ${dailySets[index].cards.length} 张。</p>
      <button class="secondary-button" data-route="daily-recall" data-recall-day="${index}">开始复习 →</button></article>
    ${showSounds ? `<article class="speech-entry"><p class="eyebrow">AMERICAN ENGLISH · IPA</p><h2>美音发音训练</h2>
      <p>听例词、找口型，练元音、辅音和易混音。</p><button class="secondary-button" data-route="pronunciation">学习美式音标 →</button></article>` : ""}
  </div>`;
}

export function dailyReviewPage() {
  const set = dailySets[day];
  return `<section class="page speech-page"><div class="speech-heading"><p class="eyebrow">DAILY RECALL · EN-US</p><h1>每日短句与短语</h1>
    <p class="subtitle">每天约 5 分钟。看中文先说英文，再听正常和慢速美音核对。</p></div>
    <nav class="sprint-days" aria-label="选择复习日">${dailySets.map((item, i) => `<button type="button" data-recall-set="${i}" aria-label="第 ${i + 1} 天：${item.title}" ${i === day ? 'aria-current="step"' : ""}><small>DAY</small><b>${i + 1}</b></button>`).join("")}</nav>
    <div class="speech-section-head"><h2>第 ${day + 1} 天 · ${set.title}</h2><span class="stat-pill">会说 ${count(day)} / ${set.cards.length}</span></div>
    <p><button class="secondary-button" data-route="notebook" data-recall-day="${day}">查看本日重点语句和词汇 →</button></p>
    <div class="speech-cards">${set.cards.map((card, i) => {
      const known = complete(day, i);
      const retry = dailyProgress[day]?.[i] === "retry";
      return `<article class="panel speech-card"><p class="eyebrow">${card.kind}${known ? " · ✓ 已会说" : retry ? " · 待复习" : ""}</p><h3>${card.zh}</h3>
        ${revealed.has(i) ? `<p class="speech-english" lang="en-US">${card.en}</p><div class="sprint-actions">
          <button class="secondary-button" data-recall-audio="${i}">▶ 正常语速</button><button class="secondary-button" data-recall-audio="${i}" data-slow>慢速</button>
        </div><div class="sprint-actions"><button class="secondary-button" data-recall-mark="retry" data-card="${i}" ${active(retry)}>还要练</button>
          <button class="secondary-button" data-recall-mark="known" data-card="${i}" ${active(known)}>会说了</button></div>` :
        `<button class="secondary-button" data-recall-reveal="${i}">核对英文</button>`}</article>`;
    }).join("")}</div>
    <p class="sprint-footnote">掌握状态由你自评，保存在当前设备。重新进入时，英文会再次隐藏。</p>
    <button class="secondary-button" data-route="sprint">返回 7 天听说训练 →</button>
  </section>`;
}

export function pronunciationPage() {
  const list = soundGroups[group];
  const [ipa, first, second, tip] = list?.sounds[sound] || [];
  const [ipaA, ipaB, wordA, wordB] = soundPairs[pair];
  return `<section class="page speech-page"><div class="speech-heading"><p class="eyebrow">GENERAL AMERICAN · IPA</p><h1>美音发音训练</h1>
    <p class="subtitle">先看发音位置，再听例词，把同一个音放到另一个单词里练。</p></div>
    <div class="sprint-actions speech-tabs" role="group" aria-label="发音分类">
      ${soundGroups.map(({ label }, i) => `<button class="secondary-button" data-sound-group="${i}" ${active(group === i)}>${label}</button>`).join("")}
      <button class="secondary-button" data-sound-group="${soundGroups.length}" ${active(!list)}>易混音</button>
    </div>
    ${list ? `<div class="speech-sounds" role="group" aria-label="选择音标">${list.sounds.map(([symbol], i) => `<button class="secondary-button" data-sound="${i}" ${active(i === sound)} aria-label="音标 ${symbol}">/${symbol}/</button>`).join("")}</div>
    <article class="panel speech-card speech-sound-card"><p class="eyebrow">${list.label} · 发音提示</p><h2>/${ipa}/</h2><p>${tip}</p>
      <div class="sprint-actions">${[first, second].map((word) => `<button class="secondary-button" data-sound-word="${word}">▶ <span lang="en-US">${word}</span></button>`).join("")}
      <button class="secondary-button" data-sound-word="${first}" data-slow>慢速听 ${first}</button></div>
      <p class="sprint-footnote">播放的是例词，不是把音标符号当作文字朗读。</p>
    </article>` : `<article class="panel speech-card speech-sound-card"><p class="eyebrow">MINIMAL PAIRS · ${pair + 1} / ${soundPairs.length}</p><h2>/${ipaA}/ 和 /${ipaB}/</h2>
      <div class="sprint-actions"><button class="secondary-button" data-sound-word="${wordA}">▶ <span lang="en-US">${wordA}</span></button><button class="secondary-button" data-sound-word="${wordB}">▶ <span lang="en-US">${wordB}</span></button></div>
      <p>先听两个例词，再点「随机听一个」，选出听到的词。</p><div class="sprint-actions">
        <button class="primary-button" data-sound-quiz="play">随机听一个</button><button class="secondary-button" data-sound-quiz="next">下一组 →</button>
      </div>${sample !== null ? `<div class="sprint-actions"><button class="secondary-button" data-sound-answer="0" ${answer !== null ? "disabled" : ""}>${wordA}</button>
        <button class="secondary-button" data-sound-answer="1" ${answer !== null ? "disabled" : ""}>${wordB}</button></div>` : ""}
      <p role="status">${answer === null ? "" : answer === sample ? "✓ 听对了。" : `再对照听一次。刚才播放的是 ${sample === 0 ? wordA : wordB}。`}</p>
    </article>`}
    <p class="sprint-footnote">采用常见美式标音。部分美式口音不区分 cot 和 caught；设备音色可能相同。所有示范只播放 en-US 音色。</p>
  </section>`;
}

export function bindPronunciation(render, play, notify) {
  function bind(selector, handle) {
    document.querySelectorAll(selector).forEach((el) => el.addEventListener("click", () => handle(el)));
  }
  function refresh(selector) { render(); document.querySelector(selector)?.focus({ preventScroll: true }); }
  bind("[data-recall-set]", ({ dataset }) => { openDailyReview(Number(dataset.recallSet)); refresh(`[data-recall-set="${day}"]`); });
  bind("[data-recall-reveal]", ({ dataset }) => {
    revealed.add(Number(dataset.recallReveal));
    refresh(`[data-recall-audio="${dataset.recallReveal}"]`);
  });
  bind("[data-recall-mark]", ({ dataset }) => {
    dailyProgress[day] = { ...dailyProgress[day], [dataset.card]: dataset.recallMark };
    try { localStorage.setItem(REVIEW_KEY, JSON.stringify(dailyProgress)); }
    catch { notify("未能写入本机存储，关闭后复习记录可能丢失。"); }
    refresh(`[data-recall-mark="${dataset.recallMark}"][data-card="${dataset.card}"]`);
  });
  bind("[data-recall-audio]", ({ dataset }) => play(dailySets[day].cards[Number(dataset.recallAudio)].en, "slow" in dataset ? 0.76 : 1));
  bind("[data-sound-group]", ({ dataset }) => { group = Number(dataset.soundGroup); sound = 0; sample = answer = null; refresh(`[data-sound-group="${group}"]`); });
  bind("[data-sound]", ({ dataset }) => { sound = Number(dataset.sound); refresh(`[data-sound="${sound}"]`); });
  bind("[data-sound-word]", ({ dataset }) => play(dataset.soundWord, "slow" in dataset ? 0.76 : 1));
  bind('[data-sound-quiz="next"]', () => { pair = (pair + 1) % soundPairs.length; sample = answer = null; refresh('[data-sound-quiz="next"]'); });
  bind('[data-sound-quiz="play"]', () => {
    const chosen = Math.random() < 0.5 ? 0 : 1;
    if (play(soundPairs[pair][2 + chosen])) { sample = chosen; answer = null; refresh("[data-sound-answer]"); }
  });
  bind("[data-sound-answer]", ({ dataset }) => { answer = Number(dataset.soundAnswer); refresh('[data-sound-quiz="play"]'); });
}
