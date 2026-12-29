// audio-bank.js
const AudioBank = (() => {
  const BASE_PATH = "./audio";
  let currentAudio = null;
  let audioCtx = null;

  const CHAR_MAP = {
    "あ": "hira/a.mp3", "い": "hira/i.mp3", "う": "hira/u.mp3", "え": "hira/e.mp3", "お": "hira/o.mp3",
    "か": "hira/ka.mp3", "き": "hira/ki.mp3", "く": "hira/ku.mp3", "け": "hira/ke.mp3", "こ": "hira/ko.mp3",
    "さ": "hira/sa.mp3", "し": "hira/shi.mp3", "す": "hira/su.mp3", "せ": "hira/se.mp3", "そ": "hira/so.mp3",
    "た": "hira/ta.mp3", "ち": "hira/chi.mp3", "つ": "hira/tsu.mp3", "て": "hira/te.mp3", "と": "hira/to.mp3",
    "な": "hira/na.mp3", "に": "hira/ni.mp3", "ぬ": "hira/nu.mp3", "ね": "hira/ne.mp3", "の": "hira/no.mp3",
    "は": "hira/ha.mp3", "ひ": "hira/hi.mp3", "ふ": "hira/fu.mp3", "へ": "hira/he.mp3", "ほ": "hira/ho.mp3",
    "ま": "hira/ma.mp3", "み": "hira/mi.mp3", "む": "hira/mu.mp3", "め": "hira/me.mp3", "も": "hira/mo.mp3",
    "や": "hira/ya.mp3", "ゆ": "hira/yu.mp3", "よ": "hira/yo.mp3",
    "ら": "hira/ra.mp3", "り": "hira/ri.mp3", "る": "hira/ru.mp3", "れ": "hira/re.mp3", "ろ": "hira/ro.mp3",
    "わ": "hira/wa.mp3", "を": "hira/wo.mp3", "ん": "hira/n.mp3",

    "ア": "kata/a.mp3", "イ": "kata/i.mp3", "ウ": "kata/u.mp3", "エ": "kata/e.mp3", "オ": "kata/o.mp3",
    "カ": "kata/ka.mp3", "キ": "kata/ki.mp3", "ク": "kata/ku.mp3", "ケ": "kata/ke.mp3", "コ": "kata/ko.mp3",
    "サ": "kata/sa.mp3", "シ": "kata/shi.mp3", "ス": "kata/su.mp3", "セ": "kata/se.mp3", "ソ": "kata/so.mp3",
    "タ": "kata/ta.mp3", "チ": "kata/chi.mp3", "ツ": "kata/tsu.mp3", "テ": "kata/te.mp3", "ト": "kata/to.mp3",
    "ナ": "kata/na.mp3", "ニ": "kata/ni.mp3", "ヌ": "kata/nu.mp3", "ネ": "kata/ne.mp3", "ノ": "kata/no.mp3",
    "ハ": "kata/ha.mp3", "ヒ": "kata/hi.mp3", "フ": "kata/fu.mp3", "ヘ": "kata/he.mp3", "ホ": "kata/ho.mp3",
    "マ": "kata/ma.mp3", "ミ": "kata/mi.mp3", "ム": "kata/mu.mp3", "メ": "kata/me.mp3", "モ": "kata/mo.mp3",
    "ヤ": "kata/ya.mp3", "ユ": "kata/yu.mp3", "ヨ": "kata/yo.mp3",
    "ラ": "kata/ra.mp3", "リ": "kata/ri.mp3", "ル": "kata/ru.mp3", "レ": "kata/re.mp3", "ロ": "kata/ro.mp3",
    "ワ": "kata/wa.mp3", "ヲ": "kata/wo.mp3", "ン": "kata/n.mp3"
  };

  function hashText(str) {
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return "phrases/" + (h >>> 0).toString(16) + ".mp3";
  }

  function getPath(text, type = "phrase") {
    if (type === "char" && CHAR_MAP[text]) {
      return `${BASE_PATH}/${CHAR_MAP[text]}`;
    }
    return `${BASE_PATH}/${hashText(text)}`;
  }

  function playTone() {
    try {
      audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = "sine";
      osc.frequency.value = 540;
      gain.gain.value = 0.06;
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + 0.14);
    } catch (_) {}
  }

  function speakFallback(text, onStatus) {
    if ("speechSynthesis" in window) {
      try {
        window.speechSynthesis.cancel();
        const utter = new SpeechSynthesisUtterance(text);
        utter.lang = "ja-JP";
        utter.rate = 0.85;
        const jpVoice = window.speechSynthesis.getVoices().find(v => v.lang && v.lang.toLowerCase().startsWith("ja"));
        if (jpVoice) utter.voice = jpVoice;
        window.speechSynthesis.speak(utter);
        if (onStatus) onStatus("🔊 تشغيل عبر صوت المتصفح (بديل)");
        return;
      } catch (_) {}
    }
    playTone();
    if (onStatus) onStatus("⚠️ لم يُعثر على ملف MP3 — نغمة بديلة");
  }

  async function play(text, type = "phrase", onStatus = null) {
    if (currentAudio) {
      currentAudio.pause();
      currentAudio.currentTime = 0;
    }
    const src = getPath(text, type);
    const audio = new Audio(src);
    currentAudio = audio;
    try {
      await audio.play();
      if (onStatus) onStatus(`✅ ملف صوتي: ${src}`);
    } catch (_) {
      speakFallback(text, onStatus);
    }
  }

  return { play, getPath, CHAR_MAP, hashText };
})();
