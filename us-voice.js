export const US_VOICE_UNAVAILABLE = "当前设备没有可用的美式英语语音（en-US）。请检查系统语音设置后重试；不会切换到其他口音。";
export const US_VOICE_ERROR = "美式语音没有播完。请检查音量或系统语音设置后重试。";

export function selectAmericanVoice(voices) {
  const variants = voices.filter(({ lang }) => /^en[-_]us$/i.test(lang));
  return variants.find(({ localService }) => localService) || variants[0] || null;
}

export function usUtterance(text, rate, voice) {
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = "en-US";
  utterance.voice = voice;
  utterance.rate = rate;
  return utterance;
}

export function playAmerican(text, rate = 1, notify = () => {}) {
  const synth = window.speechSynthesis;
  const voice = synth && typeof SpeechSynthesisUtterance !== "undefined" && selectAmericanVoice(synth.getVoices());
  if (!voice) { notify(US_VOICE_UNAVAILABLE); return false; }
  synth.cancel();
  const utterance = usUtterance(text, rate, voice);
  utterance.onerror = ({ error }) => {
    if (error !== "interrupted" && error !== "canceled") notify(US_VOICE_ERROR);
  };
  synth.speak(utterance);
  return true;
}
