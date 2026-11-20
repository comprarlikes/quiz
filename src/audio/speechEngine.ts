import { LANGUAGES, type LanguageCode } from '../i18n/translations';

const MALE_VOICE_HINTS = [
  // Spanish
  'jorge', 'pablo', 'alvaro', 'álvaro', 'diego', 'raul', 'raúl', 'enrique',
  'carlos', 'juan', 'alfonso', 'mateo', 'dario', 'darío', 'tomas', 'tomás',
  'alonso', 'gerardo', 'rodrigo', 'sergio', 'manuel',
  // English
  'daniel', 'arthur', 'george', 'ryan', 'guy', 'andrew', 'brian', 'matthew',
  'christopher', 'eric', 'roger', 'steffan', 'oliver', 'david', 'mark', 'james',
  'aaron', 'alex', 'fred', 'ralph',
  // French
  'henri', 'paul', 'thomas', 'jerome', 'jérôme', 'remi', 'rémi', 'nicolas',
  'alain', 'claude', 'antoine', 'mathieu', 'jacques',
  // German
  'conrad', 'florian', 'killian', 'stefan', 'markus', 'klaus', 'kaspar',
  'bernd', 'hans', 'yannick', 'martin',
  // Portuguese
  'duarte', 'antonio', 'antónio', 'fabio', 'fábio', 'francisco', 'humberto',
  'ricardo', 'felipe', 'nicolau', 'tiago', 'diogo',
  // Generic markers
  'male', 'hombre', 'homme', 'mann', 'homem', 'masculino', 'masculine',
];

const FEMALE_VOICE_HINTS = [
  'helena', 'laura', 'sabina', 'monica', 'mónica', 'paulina', 'dalia', 'elvira',
  'paloma', 'elena', 'ximena', 'salome', 'salomé', 'sofia', 'sofía', 'conchita',
  'lucia', 'lucía', 'carmen', 'zira', 'hazel', 'jenny', 'aria', 'samantha',
  'victoria', 'karen', 'serena', 'susan', 'linda', 'kate', 'allison', 'ava',
  'hortense', 'denise', 'julie', 'amelie', 'amélie', 'celine', 'céline', 'lea',
  'hedda', 'katja', 'anna', 'petra', 'marlene', 'vicki', 'amala', 'gisela',
  'francisca', 'raquel', 'ines', 'inês', 'joana', 'luciana', 'maria', 'fernanda',
  'camila', 'vitoria', 'vitória', 'female', 'woman', 'mujer', 'femme', 'frau',
  'mulher', 'feminino',
];

const NATURAL_QUALITY_HINTS = [
  'natural', 'neural', 'online', 'enhanced', 'premium', 'wavenet', 'studio', 'siri',
];

const ROBOTIC_HINTS = ['espeak', 'festival', 'mbrola'];

interface ScoredVoice {
  voice: SpeechSynthesisVoice;
  score: number;
  isLikelyMale: boolean;
  isNatural: boolean;
}

class SpeechEngine {
  private voiceEnabled = true;
  private initialized = false;
  private speakingChangeCb: ((speaking: boolean) => void) | null = null;
  private geminiTtsAvailable: boolean | null = null;
  private activeAudio: HTMLAudioElement | null = null;
  private activeAbort: AbortController | null = null;
  private speakSeq = 0;
  private audioUrlCache = new Map<string, string>();

  constructor() {
    if (typeof window !== 'undefined') {
      void this.probeServerTts();
    }
  }

  private async probeServerTts() {
    try {
      const res = await fetch('/api/health');
      if (res.ok) {
        const data = (await res.json()) as { ttsAvailable?: boolean };
        this.geminiTtsAvailable = Boolean(data.ttsAvailable);
      } else {
        this.geminiTtsAvailable = false;
      }
    } catch {
      this.geminiTtsAvailable = false;
    }
  }

  private ensureInit() {
    if (
      this.initialized ||
      typeof window === 'undefined' ||
      !('speechSynthesis' in window)
    ) {
      return;
    }
    this.initialized = true;
    window.speechSynthesis.getVoices();
    window.speechSynthesis.addEventListener('voiceschanged', () => {
      window.speechSynthesis.getVoices();
    });
  }

  private scoreMaleVoiceForLang(lang: LanguageCode): ScoredVoice | null {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      return null;
    }
    const voices = window.speechSynthesis.getVoices();
    if (!voices.length) return null;

    const langConfig = LANGUAGES.find((l) => l.code === lang) ?? LANGUAGES[0];
    const targetBcp = langConfig.bcp47.toLowerCase();

    const matching = voices.filter((v) => {
      const vl = v.lang.toLowerCase();
      return vl === lang || vl.startsWith(`${lang}-`) || vl.startsWith(`${lang}_`);
    });

    if (!matching.length) return null;

    let best: ScoredVoice | null = null;

    for (const voice of matching) {
      const nameLower = voice.name.toLowerCase();
      const langLower = voice.lang.toLowerCase();
      let score = 0;

      if (langLower === targetBcp) score += 20;
      else score += 10;

      const isMale = MALE_VOICE_HINTS.some((h) => nameLower.includes(h));
      const isFemale = FEMALE_VOICE_HINTS.some((h) => nameLower.includes(h));
      const isNatural = NATURAL_QUALITY_HINTS.some((h) => nameLower.includes(h));
      const isRobotic = ROBOTIC_HINTS.some((h) => nameLower.includes(h));

      if (isMale) score += 60;
      if (isFemale) score -= 120;
      if (isNatural) score += 35;
      if (nameLower.includes('microsoft') && !isFemale) score += 15;
      if (nameLower.includes('google') && !isFemale) score += 10;
      if (!voice.localService) score += 12;
      if (isRobotic) score -= 90;

      if (!best || score > best.score) {
        best = {
          voice,
          score,
          isLikelyMale: isMale && !isFemale,
          isNatural: isNatural && !isRobotic,
        };
      }
    }

    return best;
  }

  public onSpeakingChange(cb: ((speaking: boolean) => void) | null) {
    this.speakingChangeCb = cb;
  }

  public isSupported(): boolean {
    return (
      typeof window !== 'undefined' &&
      ('speechSynthesis' in window || this.geminiTtsAvailable === true)
    );
  }

  public setEnabled(enabled: boolean) {
    this.voiceEnabled = enabled;
    if (!enabled) {
      this.stop();
    }
  }

  public isEnabled(): boolean {
    return this.voiceEnabled;
  }

  public stop() {
    this.speakSeq += 1;

    if (this.activeAbort) {
      this.activeAbort.abort();
      this.activeAbort = null;
    }

    if (this.activeAudio) {
      try {
        this.activeAudio.pause();
        this.activeAudio.currentTime = 0;
      } catch {
        // Ignore audio cleanup issues
      }
      this.activeAudio = null;
    }

    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // Ignore browser cancel errors
      }
    }

    this.speakingChangeCb?.(false);
  }

  private formatHumanProsody(text: string): string {
    // Add gentle rhythmic pauses around colons and periods for natural human phrasing
    return text
      .replace(/:\s+/g, ': ... ')
      .replace(/·/g, ', ')
      .trim();
  }

  private playAudioUrl(url: string, seq: number, onDone?: () => void): Promise<boolean> {
    return new Promise((resolve) => {
      if (seq !== this.speakSeq || !this.voiceEnabled) {
        resolve(false);
        return;
      }

      const audio = new Audio(url);
      this.activeAudio = audio;

      audio.onplay = () => {
        if (seq === this.speakSeq) {
          this.speakingChangeCb?.(true);
        }
      };

      audio.onended = () => {
        if (this.activeAudio === audio) {
          this.activeAudio = null;
        }
        if (seq === this.speakSeq) {
          this.speakingChangeCb?.(false);
          onDone?.();
        }
        resolve(true);
      };

      audio.onerror = () => {
        if (this.activeAudio === audio) {
          this.activeAudio = null;
        }
        resolve(false);
      };

      audio.play().catch(() => {
        if (this.activeAudio === audio) {
          this.activeAudio = null;
        }
        resolve(false);
      });
    });
  }

  private async tryGeminiTts(
    text: string,
    lang: LanguageCode,
    seq: number,
    onDone?: () => void
  ): Promise<boolean> {
    if (this.geminiTtsAvailable === false) return false;

    const cacheKey = `${lang}:${text}`;
    const cachedUrl = this.audioUrlCache.get(cacheKey);
    if (cachedUrl) {
      return this.playAudioUrl(cachedUrl, seq, onDone);
    }

    const controller = new AbortController();
    this.activeAbort = controller;
    const timeoutId = window.setTimeout(() => controller.abort(), 3200);

    try {
      const res = await fetch('/api/tts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text, lang }),
        signal: controller.signal,
      });

      window.clearTimeout(timeoutId);

      if (seq !== this.speakSeq || !this.voiceEnabled) {
        return true; // Cancelled intentionally, do not trigger fallback
      }

      if (!res.ok) {
        if (res.status === 503) {
          this.geminiTtsAvailable = false;
        }
        return false;
      }

      this.geminiTtsAvailable = true;
      const payload = (await res.json()) as {
        audioBase64?: string;
        mimeType?: string;
      };

      if (!payload.audioBase64) return false;

      const binary = atob(payload.audioBase64);
      const bytes = new Uint8Array(binary.length);
      for (let i = 0; i < binary.length; i++) {
        bytes[i] = binary.charCodeAt(i);
      }
      const blob = new Blob([bytes], { type: payload.mimeType || 'audio/wav' });
      const blobUrl = URL.createObjectURL(blob);

      if (this.audioUrlCache.size >= 40) {
        const firstKey = this.audioUrlCache.keys().next().value;
        if (firstKey) {
          const oldUrl = this.audioUrlCache.get(firstKey);
          if (oldUrl) URL.revokeObjectURL(oldUrl);
          this.audioUrlCache.delete(firstKey);
        }
      }
      this.audioUrlCache.set(cacheKey, blobUrl);

      return await this.playAudioUrl(blobUrl, seq, onDone);
    } catch {
      window.clearTimeout(timeoutId);
      return false;
    } finally {
      if (this.activeAbort === controller) {
        this.activeAbort = null;
      }
    }
  }

  private speakWithBrowserMaleVoice(
    text: string,
    lang: LanguageCode,
    seq: number,
    onDone?: () => void
  ) {
    if (
      seq !== this.speakSeq ||
      !this.voiceEnabled ||
      typeof window === 'undefined' ||
      !('speechSynthesis' in window)
    ) {
      onDone?.();
      return;
    }

    this.ensureInit();
    const langMeta = LANGUAGES.find((l) => l.code === lang) ?? LANGUAGES[0];
    const scored = this.scoreMaleVoiceForLang(lang);
    const prosodicText = this.formatHumanProsody(text);

    try {
      const utterance = new SpeechSynthesisUtterance(prosodicText);
      utterance.lang = scored?.voice.lang || langMeta.bcp47;
      if (scored?.voice) {
        utterance.voice = scored.voice;
      }

      // Natural human cadence; subtly deepen pitch only if no explicit male voice exists
      utterance.rate = 0.96;
      utterance.pitch = scored?.isLikelyMale ? 0.98 : 0.86;
      utterance.volume = 1.0;

      utterance.onstart = () => {
        if (seq === this.speakSeq) {
          this.speakingChangeCb?.(true);
        }
      };
      utterance.onend = () => {
        if (seq === this.speakSeq) {
          this.speakingChangeCb?.(false);
          onDone?.();
        }
      };
      utterance.onerror = () => {
        if (seq === this.speakSeq) {
          this.speakingChangeCb?.(false);
          onDone?.();
        }
      };

      window.speechSynthesis.speak(utterance);
    } catch {
      this.speakingChangeCb?.(false);
      onDone?.();
    }
  }

  public async speakText(
    text: string,
    lang: LanguageCode = 'es',
    onDone?: () => void
  ) {
    if (!this.voiceEnabled) {
      onDone?.();
      return;
    }

    this.stop();
    const seq = this.speakSeq;
    this.ensureInit();

    // Check if the browser already has a verified natural male voice installed
    const bestBrowser = this.scoreMaleVoiceForLang(lang);
    const hasHighQualityBrowserMale = Boolean(
      bestBrowser && bestBrowser.isLikelyMale && bestBrowser.isNatural
    );

    // Use Gemini TTS HD male host voice when available (or whenever device lacks a natural male voice),
    // with seamless fallback to scored browser male speechSynthesis.
    if (this.geminiTtsAvailable !== false && !hasHighQualityBrowserMale) {
      const playedGemini = await this.tryGeminiTts(text, lang, seq, onDone);
      if (playedGemini || seq !== this.speakSeq) return;
    } else if (this.geminiTtsAvailable === true) {
      const playedGemini = await this.tryGeminiTts(text, lang, seq, onDone);
      if (playedGemini || seq !== this.speakSeq) return;
    }

    this.speakWithBrowserMaleVoice(text, lang, seq, onDone);
  }
}

export const speechEngine = new SpeechEngine();
