import { test } from "node:test";
import assert from "node:assert/strict";
import { parseImport, importSections, readImports, sameContent, validDate, MAX_IMPORT_LENGTH } from "../practice-import-data.js";
import { parseNotebookPreferences } from "../notebook-data.js";
import { listeningLibraryPage, listeningMaterials } from "../listening-library.js";

const payload = { schema: "flowen-practice-v1", date: "2026-11-27", title: "复盘", summary: "听力只记要点。", sentences: [{ en: "We found the cause.", zh: "我们找到了原因。" }], words: [{ en: "verify", zh: "验证", pos: "verb" }], corrections: [{ original: "It fail.", en: "It failed.", zh: "它失败了。" }] };
const id = "gpt-aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa";

test("structured imports accept ChatGPT code fences and create stable bilingual card IDs", () => {
  const parsed = parseImport(`\`\`\`json\n${JSON.stringify(payload)}\n\`\`\``);
  const sections = importSections({ ...parsed, id });
  assert.deepEqual(sections.map(({ id }) => id), ["sentences", "corrections", "words"]);
  assert.equal(sections[1].items[0].original, "It fail.");
  assert.equal(sections[2].items[0].id, `${id}-words-1`);
  assert.equal(sections[2].items[0].ipa, "");
  assert.deepEqual(parseNotebookPreferences(JSON.stringify({ saved: [`${id}-words-1`] }), new Set([`${id}-words-1`])).saved, [`${id}-words-1`]);
});

test("plain text is archived; links, invalid dates, huge text and account JSON are rejected", () => {
  assert.equal(parseImport("Today I practiced.\n今天练习了。").format, "text");
  assert.throws(() => parseImport("https://chatgpt.com/share/example"), /链接/);
  assert.throws(() => parseImport('[{"title":"Conversation"}]'), /仅支持/);
  assert.throws(() => parseImport('{"schema":'), /无法读取/);
  assert.throws(() => parseImport(JSON.stringify({ ...payload, date: "2026-02-30" })), /日期/);
  assert.throws(() => parseImport("a".repeat(MAX_IMPORT_LENGTH + 1)), /太长/);
  assert.equal(validDate("2028-02-29"), true);
});

test("archive preserves full plain text and independent same-day records", () => {
  const parsed = parseImport(JSON.stringify(payload));
  const record = { ...parsed, id, savedAt: 1 };
  const plain = { ...parseImport('"'.repeat(MAX_IMPORT_LENGTH)), date: "2026-11-27", id: id.replaceAll("a", "b"), savedAt: 2 };
  const records = readImports(JSON.stringify([record, { id: "bad" }, plain]));
  assert.equal(records.length, 2);
  assert.equal(records[0].format, "text");
  assert.equal(records[0].summary.length, MAX_IMPORT_LENGTH);
  assert.ok(sameContent(records[1], { ...parsed, title: "Changed title" }));
  assert.ok(!sameContent(records[1], { ...parsed, date: "2026-11-28" }));
});

test("listening library progresses in length and leaves both transcripts hidden initially", () => {
  assert.equal(listeningMaterials.length, 5);
  const lengths = listeningMaterials.map(({ lines, points, transfer }) => {
    assert.equal(points.length, 3);
    assert.match(transfer, /[a-z]/i);
    for (const [en, zh] of lines) { assert.match(en, /[a-z]/i); assert.match(zh, /\p{Script=Han}/u); }
    return lines.map(([en]) => en).join(" ").split(/\s+/).length;
  });
  assert.deepEqual([...lengths].sort((a, b) => a - b), lengths);
  assert.ok(!listeningLibraryPage().includes(listeningMaterials[0].lines[0][0]));
  assert.ok(!listeningLibraryPage().includes(listeningMaterials[0].lines[0][1]));
});
