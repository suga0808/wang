import { test } from "node:test";
import assert from "node:assert/strict";
import { notebookDays, parseNotebookPreferences, savedNotebookDays } from "../notebook-data.js";
import { lessons } from "../sprint-data.js";

test("the seven-day notebook automatically archives bilingual sentences, phrases and words", () => {
  assert.equal(notebookDays.length, 7);
  const ids = [];
  notebookDays.forEach(({ sections }, day) => {
    assert.deepEqual(sections.map(({ items }) => items.length), [3, 2, 3]);
    assert.ok(sections[0].items.some(({ en, zh }) => en === lessons[day].drill && zh === lessons[day].translation));
    for (const item of sections.flatMap(({ items }) => items)) {
      ids.push(item.id);
      assert.match(item.en, /[A-Za-z]/);
      assert.match(item.zh, /\p{Script=Han}/u);
    }
    for (const { ipa, pos, posZh, definition } of sections[2].items) {
      assert.match(ipa, /^\/.+\/$/);
      assert.match(pos, /^(noun|verb|adjective|adverb)$/);
      assert.match(posZh, /\p{Script=Han}/u);
      assert.match(definition, /[A-Za-z]/);
    }
  });
  assert.equal(new Set(ids).size, 56);
});

test("preferences default to bilingual and ignore invalid or duplicated bookmarks", () => {
  for (const raw of [undefined, "null", "broken", '"text"']) {
    assert.deepEqual(parseNotebookPreferences(raw), { hideChinese: false, saved: [] });
  }
  assert.deepEqual(parseNotebookPreferences('{"hideChinese":true,"saved":["day-7-words-1","unknown","day-7-words-1"]}'), {
    hideChinese: true, saved: ["day-7-words-1"],
  });
});

test("favorites include only selected cards, ordered by training day", () => {
  const saved = savedNotebookDays(["day-7-words-2", "day-1-sentences-2", "day-1-phrases-1"]);
  assert.deepEqual(saved.map(({ day }) => day), [0, 6]);
  assert.deepEqual(saved.map(({ sections }) => sections.flatMap(({ items }) => items.map(({ id }) => id))), [
    ["day-1-sentences-2", "day-1-phrases-1"], ["day-7-words-2"],
  ]);
  assert.deepEqual(savedNotebookDays([]), []);
});
