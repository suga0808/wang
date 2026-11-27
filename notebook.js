import { notebookDays, NOTEBOOK_KEY, parseNotebookPreferences, savedNotebookDays } from "./notebook-data.js";
import { importSections } from "./practice-import-data.js";
import { escapeText, getPracticeRecords, removePracticeRecord } from "./practice-import.js";

const archivedItems = (records) => new Map(records.flatMap((record) => importSections(record).flatMap(({ items }) => items.map((item) => [item.id, item]))));

let preferences;
try { preferences = parseNotebookPreferences(localStorage.getItem(NOTEBOOK_KEY), new Set(archivedItems(getPracticeRecords()).keys())); }
catch { preferences = parseNotebookPreferences(); }

let day = 0;
let savedOnly = false;
let revealed = new Set();
let archiveMode = false;
let activeRecord = "";
const lookup = new Map(notebookDays.flatMap(({ sections }) => sections.flatMap(({ items }) => items.map((item) => [item.id, item]))));

export function openNotebook(index) {
  day = Number.isInteger(index) && notebookDays[index] ? index : 0;
  archiveMode = false;
  savedOnly = false;
  revealed = new Set();
}

export function openPracticeArchive(id = "") {
  archiveMode = true;
  activeRecord = id;
  savedOnly = false;
  revealed = new Set();
}

export function notebookEntry(index) {
  return `<article class="speech-entry notebook-entry"><div><p class="eyebrow">NOTEBOOK · EN / 中文</p><h2>复习笔记</h2>
    <p>按天查重点语句和词汇。可隐藏中文，收藏不会说的表达。</p></div>
    <div class="sprint-actions"><button class="secondary-button" data-route="notebook" data-recall-day="${index}">打开复习笔记 →</button>
    <button class="secondary-button" data-route="practice-import">导入 GPT 练习</button></div></article>`;
}

function renderItem(item, saved) {
  const known = saved.has(item.id);
  const showChinese = !preferences.hideChinese || revealed.has(item.id);
  const en = escapeText(item.en);
  return `<article class="panel speech-card notebook-card">
    ${item.kind ? `<p class="eyebrow">${item.kind}</p>` : ""}
    <h4 lang="en-US">${en}</h4>
    ${item.original ? `<p class="notebook-definition">原句：<span lang="en-US">${escapeText(item.original)}</span></p>` : ""}
    ${item.ipa || item.pos ? `<p class="notebook-ipa">${item.ipa ? `<span>美式 IPA</span> <b>${escapeText(item.ipa)}</b>` : ""} <span lang="en">${escapeText(item.pos || "")}</span>${showChinese && item.posZh ? ` · ${escapeText(item.posZh)}` : ""}</p>` : ""}
    ${item.definition ? `<p class="notebook-definition" lang="en-US">${escapeText(item.definition)}</p>` : ""}
    ${showChinese ? `<p class="notebook-translation" lang="zh-CN">${escapeText(item.zh)}</p>` : ""}
    <div class="sprint-actions notebook-actions">
      <button class="secondary-button" data-note-play="${item.id}" aria-label="播放 ${en} 的美式发音">▶ 美音</button>
      <button class="secondary-button" data-note-save="${item.id}" aria-pressed="${known}" aria-label="${known ? "取消收藏" : "收藏"}：${en}">${known ? "★ 已收藏" : "☆ 收藏"}</button>
      ${preferences.hideChinese ? `<button class="secondary-button" data-note-reveal="${item.id}" aria-expanded="${revealed.has(item.id)}">${revealed.has(item.id) ? "收起中文" : "查看中文"}</button>` : ""}
    </div>
  </article>`;
}

function renderSections(sections, saved, prefix) {
  return sections.map(({ id, label, items }) => `<section class="notebook-section" aria-labelledby="note-heading-${prefix}-${id}">
    <h3 id="note-heading-${prefix}-${id}">${label} <small>${items.length} 条</small></h3><div class="speech-cards">${items.map((entry) => renderItem(entry, saved)).join("")}</div></section>`).join("");
}

function renderArchive(records, saved) {
  if (!records.length) return '<p class="panel notebook-empty">还没有导入记录。点「导入 GPT 练习」，粘贴内容或选择文件。</p>';
  const record = records.find(({ id }) => id === activeRecord) || records[0];
  return `<label class="practice-select">按日期查看记录 <select data-note-record>${records.map(({ id, date, title }) => `<option value="${id}" ${id === record.id ? "selected" : ""}>${date} · ${escapeText(title)}</option>`).join("")}</select></label>
    <section class="notebook-day"><h2>${record.date} · ${escapeText(record.title)}</h2>
      ${record.summary ? `<details class="panel practice-template"><summary>${record.format === "text" ? "查看原文" : "查看练习小结"}${preferences.hideChinese ? "（含中文，手动展开）" : ""}</summary><p class="practice-raw">${escapeText(record.summary)}</p></details>` : ""}
      ${renderSections(importSections(record), saved, record.id)}
      ${record.format === "text" ? '<p class="sprint-footnote">这条是原文记录。使用 Flowen JSON 可将语句、词汇和纠错拆为复习卡。</p>' : ""}
      <button class="secondary-button" data-note-delete="${record.id}">删除这条记录</button>
    </section>`;
}

export function notebookPage() {
  const saved = new Set(preferences.saved);
  const records = getPracticeRecords();
  const selected = savedOnly ? savedNotebookDays(saved) : [{ day, ...notebookDays[day] }];
  const savedImports = savedOnly ? records.flatMap((record) => {
    const sections = importSections(record).map((section) => ({ ...section, items: section.items.filter(({ id }) => saved.has(id)) })).filter(({ items }) => items.length);
    return sections.length ? [{ ...record, sections }] : [];
  }) : [];
  return `<section class="page speech-page notebook-page">
    <div class="speech-heading"><p class="eyebrow">FLOWEN · REVIEW NOTEBOOK</p><h1>复习笔记</h1>
      <p class="subtitle">每天的重点语句、短语和词汇已按训练日整理，随时可以回看。</p></div>
    <div class="sprint-actions notebook-toolbar" role="group" aria-label="笔记显示设置">
      <button class="secondary-button" data-note-language aria-pressed="${preferences.hideChinese}">隐藏中文</button>
      <button class="secondary-button" data-note-filter aria-pressed="${savedOnly}">只看收藏 · ${saved.size}</button>
      <span class="notebook-mode" role="status">${preferences.hideChinese ? "中文已隐藏，可逐条揭晓" : "正在显示中英文"}</span>
    </div>
    <div class="sprint-actions notebook-toolbar" role="group" aria-label="笔记来源">
      ${savedOnly ? "" : `<button class="secondary-button" data-note-source="lessons" aria-pressed="${!archiveMode}">7 天笔记</button><button class="secondary-button" data-note-source="archive" aria-pressed="${archiveMode}">导入记录 · ${records.length}</button>`}
      <button class="primary-button" data-route="practice-import">导入 GPT 练习 →</button>
    </div>
    ${!savedOnly && !archiveMode ? `<nav class="sprint-days" aria-label="选择笔记日期">${notebookDays.map((item, i) => `<button type="button" data-note-day="${i}" aria-label="第 ${i + 1} 天：${item.title}" ${i === day ? 'aria-current="step"' : ""}><small>DAY</small><b>${i + 1}</b></button>`).join("")}</nav>` : ""}
    ${!savedOnly && archiveMode ? renderArchive(records, saved) : selected.map((item) => `<section class="notebook-day"><h2>第 ${item.day + 1} 天 · ${item.title}</h2>${renderSections(item.sections, saved, item.day)}</section>`).join("")}
    ${savedImports.map((record) => `<section class="notebook-day"><h2>${record.date} · ${escapeText(record.title)}</h2>${renderSections(record.sections, saved, record.id)}</section>`).join("")}
    ${savedOnly && !selected.length && !savedImports.length ? '<p class="panel notebook-empty">还没有收藏。关闭「只看收藏」，在任意语句或单词上点「☆ 收藏」。</p>' : ""}
    <p class="sprint-footnote">导入记录、收藏和中文显示设置保存在本机，不与云端同步。</p>
  </section>`;
}

export function bindNotebook(render, play, notify) {
  function persist() {
    try { localStorage.setItem(NOTEBOOK_KEY, JSON.stringify(preferences)); }
    catch { notify("未能写入本机存储，刷新后设置或收藏可能丢失。"); }
  }
  function refresh(selector, fallback) {
    render();
    (document.querySelector(selector) || (fallback && document.querySelector(fallback)))?.focus({ preventScroll: true });
  }
  function bind(selector, handle) {
    document.querySelectorAll(selector).forEach((element) => element.addEventListener("click", () => handle(element.dataset)));
  }
  bind("[data-note-day]", ({ noteDay }) => { openNotebook(Number(noteDay)); refresh(`[data-note-day="${day}"]`); });
  bind("[data-note-source]", ({ noteSource }) => {
    if (noteSource === "archive") openPracticeArchive(activeRecord); else openNotebook(day);
    refresh(`[data-note-source="${noteSource}"]`);
  });
  document.querySelector("[data-note-record]")?.addEventListener("change", ({ target }) => { activeRecord = target.value; revealed.clear(); refresh("[data-note-record]"); });
  bind("[data-note-delete]", ({ noteDelete }) => {
    if (!window.confirm("删除这条导入记录及其收藏？其他练习不受影响。")) return;
    try { removePracticeRecord(noteDelete); }
    catch { notify("删除失败，请稍后重试。"); return; }
    preferences.saved = preferences.saved.filter((id) => !id.startsWith(`${noteDelete}-`));
    persist();
    openPracticeArchive();
    refresh('[data-note-source="archive"]');
  });
  bind("[data-note-language]", () => {
    preferences.hideChinese = !preferences.hideChinese;
    revealed.clear();
    persist();
    refresh("[data-note-language]");
  });
  bind("[data-note-filter]", () => { savedOnly = !savedOnly; revealed.clear(); refresh("[data-note-filter]"); });
  bind("[data-note-play]", ({ notePlay }) => { const item = lookup.get(notePlay) || archivedItems(getPracticeRecords()).get(notePlay); if (item) play(item.en); });
  bind("[data-note-save]", ({ noteSave }) => {
    preferences.saved = preferences.saved.includes(noteSave) ? preferences.saved.filter((id) => id !== noteSave) : [...preferences.saved, noteSave];
    persist();
    refresh(`[data-note-save="${noteSave}"]`, "[data-note-filter]");
  });
  bind("[data-note-reveal]", ({ noteReveal }) => {
    if (revealed.has(noteReveal)) revealed.delete(noteReveal);
    else revealed.add(noteReveal);
    refresh(`[data-note-reveal="${noteReveal}"]`);
  });
}
