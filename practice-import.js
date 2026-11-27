import { IMPORT_KEY, IMPORT_PROMPT, MAX_FILE_BYTES, MAX_IMPORT_LENGTH, localDate, validDate, parseImport, importSections, readImports, sameContent } from "./practice-import-data.js";

export const escapeText = (value) => String(value).replace(/[&<>"']/g, (char) => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
})[char]);

export function getPracticeRecords() {
  try { return readImports(localStorage.getItem(IMPORT_KEY)); }
  catch { return []; }
}

export function removePracticeRecord(id) {
  localStorage.setItem(IMPORT_KEY, JSON.stringify(getPracticeRecords().filter((entry) => entry.id !== id)));
}

let raw = "";
let preview = null;
let status = "";
let duplicateDate = "";
let fileRun = 0;

export function openPracticeImport() {
  raw = status = duplicateDate = "";
  preview = null;
  fileRun++;
}

export function practiceImportPage() {
  const prompt = IMPORT_PROMPT.replace('"2026-11-27"', `"${localDate()}"`);
  return `<section class="page speech-page practice-import">
    <div class="speech-heading"><p class="eyebrow">FLOWEN · IMPORT PRACTICE</p><h1>导入 GPT 练习</h1>
      <p class="subtitle">把手机上练过的内容按日期归档。可粘贴或选文件，确认后才保存。</p></div>
    ${preview ? `<form id="practice-save" class="panel practice-form">
      <h2 tabindex="-1" id="practice-heading">确认导入预览</h2>
      <label>练习日期 <input type="date" name="date" min="1900-01-01" max="9999-12-31" value="${preview.date}" required></label>
      <label>练习标题 <input name="title" maxlength="100" value="${escapeText(preview.title)}" placeholder="我的英语听说复盘"></label>
      <p>${preview.format === "text" ? "原文会完整归档；普通文字不会自动拆成双语卡片。" : `将生成 ${preview.sentences.length} 条语句、${preview.words.length} 个词汇和 ${preview.corrections.length} 条纠错。`}</p>
      ${preview.summary ? `<details class="sprint-details" open><summary>${preview.format === "text" ? "查看原文" : "查看练习小结"}</summary><p class="practice-raw">${escapeText(preview.summary)}</p></details>` : ""}
      ${importSections({ ...preview, id: "preview" }).map(({ label, items }) => `<details class="sprint-details"><summary>${label} · ${items.length} 条</summary><ol class="practice-preview-list">${items.map((item) => `<li>${item.original ? `原句：${escapeText(item.original)}<br>` : ""}<b lang="en-US">${escapeText(item.en)}</b> ${item.ipa ? escapeText(item.ipa) : ""}<br>${escapeText(item.zh)}</li>`).join("")}</ol></details>`).join("")}
      <div class="sprint-actions"><button type="submit" class="primary-button">${duplicateDate ? "确认另存一份" : "保存到复习笔记"}</button><button type="button" class="secondary-button" id="practice-back">返回编辑</button></div>
    </form>` : `<form id="practice-preview" class="panel practice-form">
      <h2>粘贴复盘或选择文件</h2>
      <label>练习内容 <textarea id="practice-raw" name="raw" rows="7" maxlength="${MAX_IMPORT_LENGTH}" placeholder="粘贴 ChatGPT 复盘、会话文字，或 Flowen 格式的 JSON…">${escapeText(raw)}</textarea></label>
      <label>从「文件」选择 <input type="file" id="practice-file" accept=".txt,.md,.json,text/plain,text/markdown,application/json"></label>
      <p class="sprint-footnote">支持 TXT、Markdown 和 Flowen JSON；不读取聊天链接、整个导出 ZIP 或录音。</p>
      <button type="submit" class="primary-button">预览导入 →</button>
    </form>
    <details class="panel practice-template"><summary>想自动生成复习卡？复制给 ChatGPT 的提示词</summary>
      <p>发到原来的英语聊天。改成实际练习日期，再复制 ChatGPT 输出的整段 JSON 回来。</p>
      <textarea id="practice-prompt" readonly rows="8" aria-label="Flowen 复盘提示词">${escapeText(prompt)}</textarea>
      <button type="button" class="secondary-button" id="practice-copy">复制提示词</button>
    </details>`}
    <p id="practice-status" class="practice-status" role="status">${escapeText(status)}</p>
    <p class="sprint-footnote">仅保存在当前设备，不上传。建议只导入与学习有关的内容。</p>
    <button class="secondary-button" data-route="practice-archive">查看已导入记录 →</button>
  </section>`;
}

export function bindPracticeImport(render, onSave) {
  function message(value) {
    status = value;
    const live = document.querySelector("#practice-status");
    if (live) live.textContent = value;
  }
  document.querySelector("#practice-raw")?.addEventListener("input", ({ target }) => { raw = target.value; fileRun++; });
  document.querySelector("#practice-file")?.addEventListener("change", async ({ target }) => {
    const file = target.files?.[0];
    if (!file) return;
    const run = ++fileRun;
    if (!/\.(txt|md|json)$/i.test(file.name) || file.size > MAX_FILE_BYTES) { message("请选择不超过 320 KB 的 TXT、Markdown 或 Flowen JSON 文件。"); return; }
    try {
      const text = await file.text();
      if (run !== fileRun || !target.isConnected) return;
      if (text.length > MAX_IMPORT_LENGTH) { message("文件内容太长，请按天拆分再选。"); return; }
      raw = text;
      document.querySelector("#practice-raw").value = raw;
      message(`已载入 ${file.name}，请点击预览。`);
    } catch { if (run === fileRun && target.isConnected) message("无法读取文件，请尝试复制文字。"); }
  });
  document.querySelector("#practice-copy")?.addEventListener("click", async () => {
    const input = document.querySelector("#practice-prompt");
    try { await navigator.clipboard.writeText(input.value); if (input.isConnected) message("已复制提示词，粘贴到原来的 ChatGPT 会话即可。"); }
    catch { if (input.isConnected) { input.focus(); input.select(); message("请使用系统复制菜单复制选中的提示词。"); } }
  });
  document.querySelector("#practice-preview")?.addEventListener("submit", (event) => {
    event.preventDefault();
    raw = new FormData(event.currentTarget).get("raw");
    try {
      const parsed = parseImport(raw);
      preview = { ...parsed, date: parsed.date || localDate() };
      status = "";
      render();
      document.querySelector("#practice-heading")?.focus();
    } catch (error) { message(error.message); }
  });
  document.querySelector("#practice-back")?.addEventListener("click", () => {
    preview = null;
    status = duplicateDate = "";
    render();
    document.querySelector("#practice-raw")?.focus();
  });
  document.querySelector("#practice-save")?.addEventListener("submit", (event) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const date = data.get("date");
    if (!validDate(date)) { message("请选择有效的练习日期。"); return; }
    preview = { ...preview, date, title: data.get("title").trim() };
    const current = getPracticeRecords();
    if (current.some((record) => sameContent(record, preview))) { message("当天已有相同内容，未重复保存。"); return; }
    if (current.some((record) => record.date === date) && duplicateDate !== date) {
      duplicateDate = date;
      status = "这一天已有练习。确认后将另存一份，不会覆盖原记录。";
      render();
      document.querySelector('#practice-save button[type="submit"]')?.focus();
      return;
    }
    try {
      const record = { ...preview, title: preview.title || "我的英语听说复盘", id: `gpt-${crypto.randomUUID()}`, savedAt: Date.now() };
      localStorage.setItem(IMPORT_KEY, JSON.stringify([record, ...current]));
      openPracticeImport();
      onSave(record.id);
    } catch { message("保存失败。请检查浏览器存储空间，原有记录没有被覆盖。"); }
  });
}
