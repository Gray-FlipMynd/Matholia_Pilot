/**
 * 100 % offline German text-to-speech helper for math word problems using built-in
 * browser / iOS Safari / Android WebView speechSynthesis.
 */

let currentUtterance: SpeechSynthesisUtterance | null = null;
let cachedGermanVoice: SpeechSynthesisVoice | null = null;

export function isSpeechSupported(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window && typeof SpeechSynthesisUtterance !== 'undefined';
}

export function isSpeaking(): boolean {
  if (!isSpeechSupported()) return false;
  try {
    return window.speechSynthesis.speaking || window.speechSynthesis.pending;
  } catch {
    return false;
  }
}

export function stopSpeaking(): void {
  if (!isSpeechSupported()) return;
  try {
    currentUtterance = null;
    window.speechSynthesis.cancel();
  } catch {
    // Ignore synth errors on restricted devices
  }
}

function pickGermanVoice(): SpeechSynthesisVoice | null {
  if (!isSpeechSupported()) return null;
  if (cachedGermanVoice) return cachedGermanVoice;
  try {
    const voices = window.speechSynthesis.getVoices();
    if (!voices || !voices.length) return null;
    cachedGermanVoice =
      voices.find(v => v.lang.toLowerCase() === 'de-de' && v.localService) ||
      voices.find(v => v.lang.toLowerCase() === 'de-de') ||
      voices.find(v => v.lang.toLowerCase().startsWith('de')) ||
      null;
    return cachedGermanVoice;
  } catch {
    return null;
  }
}

/** Converts HTML task markup and common math symbols into natural spoken German. */
export function formatMathForSpeech(htmlOrText: string): string {
  const tmp = document.createElement('div');
  tmp.innerHTML = String(htmlOrText || '');
  let txt = (tmp.textContent || tmp.innerText || '').trim();

  // Fractions like 3/4 -> "3 Viertel" or "3 durch 4"
  txt = txt
    .replace(/\b1\/2\b/g, 'ein Halb')
    .replace(/\b1\/4\b/g, 'ein Viertel')
    .replace(/\b3\/4\b/g, 'drei Viertel')
    .replace(/\b1\/3\b/g, 'ein Drittel')
    .replace(/\b2\/3\b/g, 'zwei Drittel')
    .replace(/(\d+)\s*\/\s*(\d+)/g, '$1 durch $2');

  // Units & exponents
  txt = txt
    .replace(/cm²/g, ' Quadratzentimeter')
    .replace(/m²/g, ' Quadratmeter')
    .replace(/dm²/g, ' Quadratdezimeter')
    .replace(/mm²/g, ' Quadratmillimeter')
    .replace(/km²/g, ' Quadratkilometer')
    .replace(/cm³/g, ' Kubikzentimeter')
    .replace(/m³/g, ' Kubikmeter')
    .replace(/dm³/g, ' Kubikdezimeter')
    .replace(/²/g, ' hoch zwei')
    .replace(/³/g, ' hoch drei')
    .replace(/€/g, ' Euro')
    .replace(/%/g, ' Prozent')
    .replace(/°C/g, ' Grad Celsius')
    .replace(/°/g, ' Grad')
    .replace(/√/g, ' Wurzel aus ')
    .replace(/π/g, ' Pi ')
    .replace(/≈/g, ' ungefähr ')
    .replace(/≤/g, ' kleiner gleich ')
    .replace(/≥/g, ' größer gleich ')
    .replace(/≠/g, ' ungleich ')
    .replace(/·|×|\*/g, ' mal ')
    .replace(/÷/g, ' geteilt durch ')
    .replace(/(\d)\s*:\s*(\d)/g, '$1 geteilt durch $2')
    .replace(/[−–]/g, ' minus ')
    .replace(/(\s|^)-(\d)/g, '$1minus $2')
    .replace(/\+/g, ' plus ')
    .replace(/=/g, ' gleich ')
    .replace(/\s+/g, ' ')
    .trim();

  return txt;
}

export function speakGermanTask(htmlOrText: string, onEnd?: () => void): boolean {
  if (!isSpeechSupported()) return false;
  const clean = formatMathForSpeech(htmlOrText);
  if (!clean) return false;

  try {
    window.speechSynthesis.cancel();
    const utt = new SpeechSynthesisUtterance(clean);
    utt.lang = 'de-DE';
    utt.rate = 0.96; // Slightly calm, clear pace for reading math problems aloud
    utt.pitch = 1.0;
    const voice = pickGermanVoice();
    if (voice) utt.voice = voice;
    utt.onend = () => {
      if (currentUtterance === utt) currentUtterance = null;
      onEnd?.();
    };
    utt.onerror = () => {
      if (currentUtterance === utt) currentUtterance = null;
      onEnd?.();
    };
    currentUtterance = utt;
    window.speechSynthesis.speak(utt);
    return true;
  } catch {
    onEnd?.();
    return false;
  }
}

/** Wires a standard `🔊 Vorlesen` / `⏹️ Stopp` toggle button inside a task container. */
export function bindSpeakButton(btn: HTMLButtonElement | null | undefined, textToRead: string): void {
  if (!btn) return;
  if (!isSpeechSupported()) {
    btn.style.display = 'none';
    return;
  }
  const resetLabel = () => {
    btn.textContent = '🔊 Vorlesen';
    btn.classList.remove('speaking-on');
  };
  btn.addEventListener('click', () => {
    if (btn.classList.contains('speaking-on') && isSpeaking()) {
      stopSpeaking();
      resetLabel();
      return;
    }
    btn.textContent = '⏹️ Stopp';
    btn.classList.add('speaking-on');
    const ok = speakGermanTask(textToRead, resetLabel);
    if (!ok) resetLabel();
  });
}
