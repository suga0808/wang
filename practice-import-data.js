export const IMPORT_KEY = "flowen-practice-imports-v1";
export const MAX_IMPORT_LENGTH = 80000;
export const MAX_FILE_BYTES = MAX_IMPORT_LENGTH * 4;

export function localDate(now = new Date()) {
  return [now.getFullYear(), now.getMonth() + 1, now.getDate()].map((part, i) => String(part).padStart(i ? 2 : 4, "0")).join("-");
}

export function validDate(value) {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00Z`);
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value && value >= "1900-01-01";
}

function field(value, label, limit, required = false) {
  if (value == null && !required) return "";
  if (typeof value !== "string" || (required && !value.trim()) || value.length > limit) {
    throw new Error(`${label}须为${required ? "非空" : ""}文字，最多 ${limit} 字符。`);
  }
  return value.trim();
}

function cards(value, kind) {
  if (value == null) return [];
  if (!Array.isArray(value) || value.length > 60) throw new Error(`${kind}须为列表，每类最多 60 条。`);
  return value.map((item, index) => {
    const label = `${kind}第 ${index + 1} 条`;
    const base = { en: field(item?.en, `${label}英文`, 400, true), zh: field(item?.zh, `${label}中文`, 500, true) };
    if (!/[A-Za-z]/.test(base.en)) throw new Error(`${label}英文至少需要一个英文字母。`);
    if (kind === "语句") return base;
    if (kind === "纠错") return { ...base, original: field(item?.original, `${label}原句`, 400) };
    return { ...base, ipa: field(item?.ipa, `${label}音标`, 80), pos: field(item?.pos, `${label}词性`, 50), definition: field(item?.definition, `${label}英文释义`, 350) };
  });
}

export function parseImport(raw) {
  const text = typeof raw === "string" ? raw.trim() : "";
  if (!text) throw new Error("请粘贴练习复盘，或选择一个文件。");
  if (text.length > MAX_IMPORT_LENGTH) throw new Error("内容太长，请按天拆成较短的复盘再导入。");
  if (/^https?:\/\/\S+$/i.test(text)) throw new Error("不能导入聊天链接，请复制会话文字或 ChatGPT 生成的复盘。");
  const fenced = text.match(/^```(?:json)?[ \t]*\r?\n([\s\S]+)\r?\n```$/i);
  const candidate = fenced?.[1].trim() || text;
  if (!/^(?:\{|\[)/.test(candidate)) return { date: "", title: "", summary: text, corrections: [], sentences: [], words: [], format: "text" };

  let data;
  try { data = JSON.parse(candidate); } catch { throw new Error("JSON 格式无法读取。请重新复制 ChatGPT 的完整 JSON 复盘。"); }
  if (!data || data.schema !== "flowen-practice-v1") throw new Error("仅支持 Flowen 格式 JSON。整份 ChatGPT 导出包请先提取单条会话文字，或使用下方提示词生成复盘。");
  return normalizeRecord(data);
}

function normalizeRecord(data) {
  if (!validDate(data.date)) throw new Error("JSON 日期须为有效的 YYYY-MM-DD 格式。");
  const parsed = {
    date: data.date, title: field(data.title, "标题", 100), summary: field(data.summary, "练习小结", MAX_IMPORT_LENGTH),
    corrections: cards(data.corrections, "纠错"), sentences: cards(data.sentences, "语句"), words: cards(data.words, "词汇"), format: "structured",
  };
  if (!parsed.summary && !parsed.sentences.length && !parsed.words.length && !parsed.corrections.length) throw new Error("复盘没有内容可导入。");
  return parsed;
}

export function importSections(record) {
  const { id } = record;
  return [
    { id: "sentences", label: "重点语句", items: record.sentences },
    { id: "corrections", label: "口语纠错", items: record.corrections },
    { id: "words", label: "重点词汇", items: record.words },
  ].filter(({ items }) => items.length).map(({ id: type, label, items }) => ({
    id: type, label, items: items.map((item, index) => ({ ...item, id: `${id}-${type}-${index + 1}` })),
  }));
}

export function sameContent(a, b) {
  return a.date === b.date && ["summary", "sentences", "corrections", "words"].every((key) => JSON.stringify(a[key]) === JSON.stringify(b[key]));
}

export function readImports(raw) {
  try {
    const records = JSON.parse(raw || "[]");
    if (!Array.isArray(records)) return [];
    const unique = new Map();
    for (const item of records) {
      try {
        if (!/^gpt-[a-f0-9-]{36}$/.test(item?.id) || !Number.isFinite(item.savedAt)) continue;
        const normalized = normalizeRecord(item);
        unique.set(item.id, { ...normalized, format: item.format === "text" ? "text" : "structured", id: item.id, savedAt: item.savedAt });
      } catch { /* An invalid entry must not hide valid ones. */ }
    }
    return [...unique.values()].sort((a, b) => b.date.localeCompare(a.date) || b.savedAt - a.savedAt);
  } catch { return []; }
}

export const IMPORT_PROMPT = `请把本会话中指定日期实际练过的英语内容整理成用于 Flowen 的 JSON。只输出一个 JSON 对象，所有文本字段用字符串，不要附加说明；没有的列表用 []，没有的可选文本用空字符串。不要给没测试的项目打分，不确定的原句不要猜。附带的音标须为美式 IPA，不确定请留空。格式如下（示例值请替换成真实复盘）：
{
  "schema": "flowen-practice-v1",
  "date": "2026-11-27",
  "title": "我的英语听说复盘",
  "summary": "本次练习的内容、结果和下次练习建议",
  "corrections": [{"original": "我的原句", "en": "Corrected sentence.", "zh": "中文释义或纠错要点"}],
  "sentences": [{"en": "A key sentence.", "zh": "重点句中文"}],
  "words": [{"en": "verify", "zh": "核实，验证", "ipa": "/ˈvɛrəˌfaɪ/", "pos": "verb", "definition": "to check that something is true"}]
}`;
