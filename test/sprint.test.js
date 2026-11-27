import { test } from "node:test";
import assert from "node:assert/strict";
import { lessons, emptySession, nextLesson, dueReviews, nextReviewDate } from "../sprint-data.js";

test("all seven days have scorable listening, distinct oral prompts and bilingual drills", () => {
  assert.equal(lessons.length, 7);
  for (const lesson of lessons) {
    assert.equal(lesson.points.length, 4);
    assert.equal(new Set(lesson.points).size, 4);
    assert.notEqual(lesson.prompt, lesson.transfer);
    assert.match(lesson.translation, /\p{Script=Han}/u);
    assert.equal(lesson.chunks.length, 2);
    assert.ok(lesson.audio.split(/\s+/).length >= 60);
  }
  assert.notEqual(lessons[0].audio, lessons[6].audio);
  assert.ok(Math.abs(lessons[0].audio.split(/\s+/).length - lessons[6].audio.split(/\s+/).length) < 15);
});

test("start the first incomplete day, keeping partially completed sessions", () => {
  assert.equal(nextLesson({}), 0);
  assert.equal(nextLesson({ 0: { step: 4 }, 1: { step: 2 }, 2: { step: 4 } }), 1);
  assert.equal(nextLesson(Object.fromEntries(lessons.map((_, i) => [i, { step: 4 }]))), 6);
  assert.equal(emptySession().score, null);
});

test("a completed lesson enters the review list at local midnight and disappears after review", () => {
  const dueAt = nextReviewDate(new Date(2026, 10, 30, 22, 30));
  assert.equal(dueAt, new Date(2026, 11, 1, 0, 0).getTime());
  const sessions = { 0: { step: 4, dueAt }, 1: { step: 3, dueAt }, 2: { step: 4, dueAt, reviewedAt: dueAt } };
  assert.deepEqual(dueReviews(sessions, dueAt - 1), []);
  assert.deepEqual(dueReviews(sessions, dueAt), [0]);
});
