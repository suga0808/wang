import { dailySets } from "./pronunciation-data.js";
import { lessons } from "./sprint-data.js";

// Meanings are specific to the lesson's context; IPA uses broad American notation.
const keyWords = [
  [
    ["checkout", "/ˈtʃɛkˌaʊt/", "noun", "名词", "结账；电商下单结账流程", "the process of paying for items in a store or online"],
    ["expire", "/ɪkˈspaɪr/", "verb", "动词", "过期；失效", "to stop being valid"],
    ["replace", "/rɪˈpleɪs/", "verb", "动词", "替换；用新的东西取代旧的", "to use something new in place of something else"],
  ], [
    ["pipeline", "/ˈpaɪpˌlaɪn/", "noun", "名词", "流水线；一连串自动执行的步骤", "a series of automated steps for building, testing, or releasing code"],
    ["reproduce", "/ˌriprəˈdus/", "verb", "动词", "复现（问题或错误）", "to make the same problem happen again"],
    ["locally", "/ˈloʊkəli/", "adverb", "副词", "在本地；在自己的电脑或环境中", "on your own device or in your own environment"],
  ], [
    ["regression", "/rɪˈɡrɛʃən/", "noun", "名词", "回归；在此指回归测试", "a return to an earlier state; in regression testing, checks for changes that broke existing behavior"],
    ["remaining", "/rɪˈmeɪnɪŋ/", "adjective", "形容词", "剩余的；尚未处理的", "still left after some work has been done"],
    ["wallet", "/ˈwɑlət/", "noun", "名词", "钱包；mobile wallet 指手机上的电子钱包", "something that holds money or payment details"],
  ], [
    ["pending", "/ˈpɛndɪŋ/", "adjective", "形容词", "待处理的；尚未确认的", "waiting to be completed or confirmed"],
    ["confirmation", "/ˌkɑnfərˈmeɪʃən/", "noun", "名词", "确认；确认消息", "a message or detail showing that something has happened"],
    ["delay", "/dɪˈleɪ/", "noun", "名词", "延迟；比预期晚发生的情况", "a wait that makes something happen later than expected"],
  ], [
    ["pickup", "/ˈpɪkˌʌp/", "noun", "名词", "领取；取货", "the act of collecting something from a place"],
    ["receipt", "/rɪˈsit/", "noun", "名词", "收据；付款凭证", "a document showing that you paid for something"],
    ["hold", "/hoʊld/", "verb", "动词", "保留；暂时替某人留着", "to keep something available for someone"],
  ], [
    ["evaluation", "/ɪˌvæljuˈeɪʃən/", "noun", "名词", "评估；评测", "a process for judging how well something works"],
    ["dataset", "/ˈdeɪtəˌsɛt/", "noun", "名词", "数据集；评测题目或样本集合", "a collection of data or examples used for a task"],
    ["evidence", "/ˈɛvədəns/", "noun", "名词", "证据；支持判断的信息", "information that helps show whether a claim is true"],
  ], [
    ["signup", "/ˈsaɪnˌʌp/", "noun", "名词", "注册；注册流程", "the process of registering for a service or account"],
    ["inbox", "/ˈɪnˌbɑks/", "noun", "名词", "收件箱", "the place where incoming emails are stored"],
    ["verify", "/ˈvɛrəˌfaɪ/", "verb", "动词", "核实；验证是否属实", "to check that something is true or correct"],
  ],
];

export const notebookDays = dailySets.map(({ title, cards }, day) => {
  const { drill: en, translation: zh } = lessons[day];
  const phrases = cards.filter(({ kind }) => kind === "短语");
  const sentences = [...cards.filter(({ kind }) => kind === "短句"), { kind: "跟读句", en, zh }];
  const words = keyWords[day].map(([en, ipa, pos, posZh, zh, definition]) => ({ en, ipa, pos, posZh, zh, definition }));
  return { title, sections: [
    { id: "sentences", label: "重点语句", items: sentences },
    { id: "phrases", label: "重点短语", items: phrases },
    { id: "words", label: "重点词汇", items: words },
  ].map(({ id, label, items }) => ({ id, label, items: items.map((item, i) => ({ ...item, id: `day-${day + 1}-${id}-${i + 1}` })) })) };
});

const ids = new Set(notebookDays.flatMap(({ sections }) => sections.flatMap(({ items }) => items.map(({ id }) => id))));
export const NOTEBOOK_KEY = "flowen-notebook-v1";

export function parseNotebookPreferences(raw, importedIds = new Set()) {
  try {
    const value = JSON.parse(raw || "{}");
    return {
      hideChinese: value?.hideChinese === true,
      saved: Array.isArray(value?.saved) ? [...new Set(value.saved.filter((id) => ids.has(id) || importedIds.has(id)))] : [],
    };
  } catch { return { hideChinese: false, saved: [] }; }
}

export function savedNotebookDays(saved) {
  const selected = new Set(saved);
  return notebookDays.flatMap(({ title, sections }, day) => {
    const matches = sections.map((section) => ({ ...section, items: section.items.filter(({ id }) => selected.has(id)) }))
      .filter(({ items }) => items.length);
    return matches.length ? [{ day, title, sections: matches }] : [];
  });
}
