import type { ModelType } from '../scene/proceduralModels';
import type { CoreTopicId, LanguageCode, TopicSelection } from '../i18n/translations';
import { QUESTION_BANK } from './questionBank';

export interface BankQuestion {
  id: string;
  topic?: CoreTopicId;
  question: string;
  options: [string, string, string, string];
  correctIndex: 0 | 1 | 2 | 3;
  explanation: string;
  modelType: ModelType;
}

export interface SessionQuestion extends BankQuestion {
  topicId: CoreTopicId;
}

export const QUESTIONS_PER_ROUND = 15;

export const CORE_TOPICS: CoreTopicId[] = [
  'general',
  'history',
  'sports',
  'cinema',
  'music',
  'animals',
  'food',
  'gaming',
  'religion',
];

export const ALL_TOPIC_CHOICES: TopicSelection[] = [...CORE_TOPICS, 'random'];

export function shuffleArray<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function sanitizeQuestion(
  raw: BankQuestion | undefined,
  topicId: CoreTopicId,
  fallbackIndex: number
): SessionQuestion | null {
  if (!raw || typeof raw.question !== 'string' || !raw.question.trim()) {
    return null;
  }
  if (!Array.isArray(raw.options) || raw.options.length < 2) {
    return null;
  }

  const cleanOptions = raw.options
    .slice(0, 4)
    .map((opt) => (typeof opt === 'string' && opt.trim() ? opt.trim() : '—'));

  while (cleanOptions.length < 4) {
    cleanOptions.push(`Op. ${cleanOptions.length + 1}`);
  }

  const safeCorrect =
    typeof raw.correctIndex === 'number' &&
    raw.correctIndex >= 0 &&
    raw.correctIndex < cleanOptions.length
      ? (raw.correctIndex as 0 | 1 | 2 | 3)
      : 0;

  const resolvedTopic = raw.topic ?? topicId;

  return {
    id: raw.id || `${resolvedTopic}-${fallbackIndex}`,
    topic: resolvedTopic,
    topicId: resolvedTopic,
    question: raw.question.trim(),
    options: cleanOptions as [string, string, string, string],
    correctIndex: safeCorrect,
    explanation:
      typeof raw.explanation === 'string' && raw.explanation.trim()
        ? raw.explanation.trim()
        : cleanOptions[safeCorrect],
    modelType: raw.modelType || 'skyscraper',
  };
}

function deduplicateById(questions: SessionQuestion[]): SessionQuestion[] {
  const seen = new Set<string>();
  const unique: SessionQuestion[] = [];
  for (const q of questions) {
    if (!seen.has(q.id)) {
      seen.add(q.id);
      unique.push(q);
    }
  }
  return unique;
}

function pickPrioritizingUnseen(
  pool: SessionQuestion[],
  count: number,
  recentIds: string[]
): SessionQuestion[] {
  const uniquePool = deduplicateById(pool);
  if (uniquePool.length === 0) return [];

  const recentOrder = new Map<string, number>();
  recentIds.forEach((id, idx) => {
    recentOrder.set(id, idx);
  });

  const unseen: SessionQuestion[] = [];
  const seen: SessionQuestion[] = [];

  for (const q of uniquePool) {
    if (recentOrder.has(q.id)) {
      seen.push(q);
    } else {
      unseen.push(q);
    }
  }

  const shuffledUnseen = shuffleArray(unseen);
  if (shuffledUnseen.length >= count) {
    return shuffleArray(shuffledUnseen.slice(0, count));
  }

  // When fewer than `count` unseen remain, recycle least-recently-seen questions first
  const seenSortedOldestFirst = shuffleArray(seen).sort(
    (a, b) => (recentOrder.get(a.id) ?? 0) - (recentOrder.get(b.id) ?? 0)
  );

  const selected = [
    ...shuffledUnseen,
    ...seenSortedOldestFirst.slice(0, Math.max(0, count - shuffledUnseen.length)),
  ];

  return shuffleArray(selected);
}

export interface SessionSelectionOptions {
  recentIds?: string[];
  count?: number;
}

/**
 * Defensive loader structured over QUESTION_BANK[lang][topic].
 * Selects 15 unique non-duplicated questions per round via Fisher-Yates shuffle,
 * prioritizing unseen questions from recent profile/session history before recycling.
 */
export function getQuestionsForSession(
  lang: LanguageCode,
  topic: TopicSelection,
  options: SessionSelectionOptions = {}
): SessionQuestion[] {
  const targetCount = options.count ?? QUESTIONS_PER_ROUND;
  const recentIds = options.recentIds ?? [];
  const langBank = QUESTION_BANK[lang] ?? QUESTION_BANK.es;
  const fallbackBank = QUESTION_BANK.es;

  const collectTopicPool = (coreTopic: CoreTopicId): SessionQuestion[] => {
    const primary = langBank?.[coreTopic];
    const source =
      Array.isArray(primary) && primary.length > 0
        ? primary
        : fallbackBank?.[coreTopic] ?? [];
    return deduplicateById(
      source
        .map((q, idx) => sanitizeQuestion(q, coreTopic, idx))
        .filter((q): q is SessionQuestion => q !== null)
    );
  };

  if (topic === 'random') {
    const allTopicsPool = deduplicateById(
      CORE_TOPICS.flatMap((coreTopic) => collectTopicPool(coreTopic))
    );
    return pickPrioritizingUnseen(allTopicsPool, targetCount, recentIds);
  }

  const primaryValid = collectTopicPool(topic);
  let picked = pickPrioritizingUnseen(primaryValid, targetCount, recentIds);

  // Defensive pad from other topics only if a topic pool ever had < targetCount entries
  if (picked.length < targetCount) {
    const alreadyPickedIds = new Set(picked.map((q) => q.id));
    const supplementalPool = deduplicateById(
      CORE_TOPICS.filter((t) => t !== topic).flatMap((coreTopic) => collectTopicPool(coreTopic))
    ).filter((q) => !alreadyPickedIds.has(q.id));

    const extra = pickPrioritizingUnseen(
      supplementalPool,
      targetCount - picked.length,
      recentIds
    );
    picked = shuffleArray([...picked, ...extra]);
  }

  return picked.slice(0, targetCount);
}

/**
 * Picks a valid unused replacement question for the "Cambiar Pregunta" lifeline,
 * preferring the active topic first and falling back to any other topic in the chosen language.
 */
export function getReplacementQuestion(
  lang: LanguageCode,
  topic: TopicSelection,
  excludeIds: string[],
  recentIds: string[] = []
): SessionQuestion | null {
  const excluded = new Set(excludeIds);
  const langBank = QUESTION_BANK[lang] ?? QUESTION_BANK.es;
  const fallbackBank = QUESTION_BANK.es;

  const collect = (coreTopic: CoreTopicId): SessionQuestion[] => {
    const primary = langBank?.[coreTopic];
    const source =
      Array.isArray(primary) && primary.length > 0
        ? primary
        : fallbackBank?.[coreTopic] ?? [];
    return deduplicateById(
      source
        .map((q, idx) => sanitizeQuestion(q, coreTopic, idx))
        .filter((q): q is SessionQuestion => q !== null && !excluded.has(q.id))
    );
  };

  if (topic !== 'random') {
    const sameTopicCandidates = collect(topic);
    if (sameTopicCandidates.length > 0) {
      return pickPrioritizingUnseen(sameTopicCandidates, 1, recentIds)[0] ?? null;
    }
  }

  const allCandidates = deduplicateById(
    CORE_TOPICS.flatMap((coreTopic) => collect(coreTopic))
  );
  if (allCandidates.length > 0) {
    return pickPrioritizingUnseen(allCandidates, 1, recentIds)[0] ?? null;
  }

  return null;
}

const HINT_FALLBACK_LABELS: Record<
  LanguageCode,
  { startsWith: (ch: string, words: number) => string; lengthHint: (chars: number) => string }
> = {
  es: {
    startsWith: (ch, words) =>
      `Empieza por «${ch}» · ${words} ${words === 1 ? 'palabra' : 'palabras'}.`,
    lengthHint: (chars) => `Tiene ${chars} caracteres en su forma principal.`,
  },
  en: {
    startsWith: (ch, words) =>
      `Starts with "${ch}" · ${words} ${words === 1 ? 'word' : 'words'}.`,
    lengthHint: (chars) => `Contains ${chars} characters in its main form.`,
  },
  fr: {
    startsWith: (ch, words) =>
      `Commence par « ${ch} » · ${words} ${words === 1 ? 'mot' : 'mots'}.`,
    lengthHint: (chars) => `Contient ${chars} caractères sous sa forme principale.`,
  },
  de: {
    startsWith: (ch, words) =>
      `Beginnt mit „${ch}“ · ${words} ${words === 1 ? 'Wort' : 'Wörter'}.`,
    lengthHint: (chars) => `Umfasst ${chars} Zeichen in der Hauptform.`,
  },
  pt: {
    startsWith: (ch, words) =>
      `Começa por «${ch}» · ${words} ${words === 1 ? 'palavra' : 'palavras'}.`,
    lengthHint: (chars) => `Tem ${chars} caracteres na forma principal.`,
  },
};

function normalizeForMatch(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
}

function escapeRegExp(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * Generates a concise clue from the question's explanation while strictly masking
 * the correct answer tokens so the direct solution is never revealed.
 */
export function buildSmartHint(
  question: SessionQuestion,
  lang: LanguageCode
): string {
  const answer = (question.options[question.correctIndex] ?? '').trim();
  const rawExplanation = (question.explanation ?? '').trim();
  const labels = HINT_FALLBACK_LABELS[lang] ?? HINT_FALLBACK_LABELS.es;

  const stopWords = new Set([
    'el', 'la', 'los', 'las', 'un', 'una', 'unos', 'unas', 'de', 'del', 'en', 'con', 'por',
    'the', 'and', 'for', 'of', 'in', 'on', 'to', 'an', 'a',
    'le', 'les', 'des', 'du', 'et', 'dans', 'l', 'd', 'au', 'aux',
    'der', 'die', 'das', 'ein', 'eine', 'und', 'mit', 'aus', 'im',
    'os', 'as', 'um', 'uma', 'em', 'para',
  ]);

  const answerWords = answer
    .split(/[\s,.;:()«»"„“”'’‘/+-]+/)
    .map((w) => w.trim())
    .filter((w) => w.length >= 2 && !stopWords.has(normalizeForMatch(w)));

  const fallbackMeta = () => {
    const cleanAlpha = answer.replace(/^[^\p{L}\p{N}]+/u, '');
    const firstChar = cleanAlpha.charAt(0).toUpperCase() || '?';
    const wordCount = Math.max(1, answer.split(/\s+/).filter(Boolean).length);
    return labels.startsWith(firstChar, wordCount);
  };

  if (!rawExplanation) {
    return fallbackMeta();
  }

  // Build accent-insensitive mask over matching multi-word phrases and inflected words
  let masked = rawExplanation;
  const normAnswer = normalizeForMatch(answer);

  // 1) Mask full multi-word answer phrase when present
  if (normAnswer.length >= 3 && answerWords.length > 1) {
    const normExp = normalizeForMatch(masked);
    if (normExp.length === masked.length) {
      const phraseRegex = new RegExp(
        `(?<![\\p{L}\\p{N}])${escapeRegExp(normAnswer)}[\\p{L}\\p{N}]*`,
        'gu'
      );
      let match: RegExpExecArray | null;
      const spans: [number, number][] = [];
      while ((match = phraseRegex.exec(normExp)) !== null) {
        spans.push([match.index, match.index + match[0].length]);
      }
      if (spans.length > 0) {
        let next = '';
        let cursor = 0;
        for (const [start, end] of spans) {
          next += masked.slice(cursor, start) + '•••';
          cursor = end;
        }
        next += masked.slice(cursor);
        masked = next;
      }
    }
  }

  // 2) Mask individual answer tokens, including plurals/inflections (<=3 chars) and compounds (>=4 chars)
  const normTokens = [...new Set([normAnswer, ...answerWords.map(normalizeForMatch)])]
    .filter((t) => t.length >= 2)
    .sort((a, b) => b.length - a.length);

  masked = masked.replace(/[\p{L}\p{N}]+/gu, (word) => {
    const normWord = normalizeForMatch(word);
    for (const token of normTokens) {
      if (token.length <= 3) {
        if (
          normWord === token ||
          normWord === `${token}s` ||
          normWord === `${token}es` ||
          normWord === `${token}e` ||
          normWord === `${token}en` ||
          normWord === `${token}er`
        ) {
          return '•••';
        }
      } else if (normWord.startsWith(token) || (token.length >= 5 && normWord.includes(token))) {
        return '•••';
      }
    }
    return word;
  });

  // Collapse repeated masks into a single clean placeholder
  masked = masked.replace(/(•••[\s,]*){2,}/g, '•••• ').replace(/\s+/g, ' ').trim();

  // If the clue only repeats numbers/very short text without context, append structural clue
  const strippedRemaining = masked.replace(/•••+/g, '').replace(/[^A-Za-zÀ-ÿ0-9]/g, '');
  if (strippedRemaining.length < 18) {
    return `${masked} (${labels.lengthHint(answer.length)})`;
  }

  return `${masked} (${fallbackMeta()})`;
}
