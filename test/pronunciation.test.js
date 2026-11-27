import { test } from "node:test";
import assert from "node:assert/strict";
import { dailySets, soundGroups, soundPairs } from "../pronunciation-data.js";
import { dailyRecallDay } from "../sprint-data.js";
import { selectAmericanVoice } from "../us-voice.js";

test("each training day has two translated short sentences and two translated phrases", () => {
  assert.equal(dailySets.length, 7);
  for (const { cards } of dailySets) {
    assert.deepEqual(cards.map(({ kind }) => kind), ["短句", "短句", "短语", "短语"]);
    for (const { en, zh } of cards) { assert.match(en, /[A-Za-z]/); assert.match(zh, /\p{Script=Han}/u); }
  }
});

test("daily sets follow the active lesson, then rotate by local date", () => {
  const start = new Date(2026, 11, 4, 0);
  const sessions = dailySets.map(() => ({ step: 4, dueAt: start.getTime() }));
  assert.equal(dailyRecallDay({ 0: { step: 4 }, 1: { step: 2 } }), 1);
  assert.equal(dailyRecallDay(sessions, new Date(start.getTime() - 1)), 6);
  assert.equal(dailyRecallDay(sessions, start), 0);
  assert.equal(dailyRecallDay(sessions, new Date(2026, 11, 5, 0)), 1);
  assert.equal(dailyRecallDay(sessions, new Date(2026, 11, 11, 12)), 0);
});

test("IPA categories have unique sounds, examples and hints, and cover every contrast", () => {
  const sounds = soundGroups.flatMap(({ sounds }) => sounds);
  assert.deepEqual(soundGroups.map(({ sounds }) => sounds.length), [10, 5, 2, 24]);
  const symbols = new Set(sounds.map(([ipa]) => ipa));
  assert.equal(symbols.size, sounds.length);
  for (const [a, b, first, second] of soundPairs) {
    assert.ok(symbols.has(a) && symbols.has(b));
    assert.notEqual(first, second);
  }
});

test("voice selection prefers local US voices and never falls back to other locales", () => {
  const british = { lang: "en-GB", localService: true };
  const remote = { lang: "en-US", localService: false };
  const local = { lang: "en_US", localService: true };
  assert.equal(selectAmericanVoice([british, remote, local]), local);
  assert.equal(selectAmericanVoice([british, remote]), remote);
  assert.equal(selectAmericanVoice([british, { lang: "en" }, { lang: "en-AU" }]), null);
});
