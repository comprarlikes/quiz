export type LanguageCode = 'es' | 'en' | 'fr' | 'de' | 'pt';

export type CoreTopicId =
  | 'religion'
  | 'general'
  | 'sports'
  | 'cinema'
  | 'animals'
  | 'music'
  | 'history'
  | 'gaming'
  | 'food';

export type TopicSelection = CoreTopicId | 'random';

export interface LanguageOption {
  code: LanguageCode;
  flag: string;
  nativeName: string;
  bcp47: string;
  shortLabel: string;
}

export const LANGUAGES: LanguageOption[] = [
  { code: 'es', flag: '🇪🇸', nativeName: 'Español', bcp47: 'es-ES', shortLabel: 'ES' },
  { code: 'en', flag: '🇬🇧', nativeName: 'English', bcp47: 'en-US', shortLabel: 'EN' },
  { code: 'fr', flag: '🇫🇷', nativeName: 'Français', bcp47: 'fr-FR', shortLabel: 'FR' },
  { code: 'de', flag: '🇩🇪', nativeName: 'Deutsch', bcp47: 'de-DE', shortLabel: 'DE' },
  { code: 'pt', flag: '🇵🇹', nativeName: 'Português', bcp47: 'pt-PT', shortLabel: 'PT' },
];

export interface UIStrings {
  appName: string;
  stepLanguageTag: string;
  stepTopicTag: string;
  chooseLanguageTitle: string;
  chooseLanguageHint: string;
  chooseTopicTitle: string;
  chooseTopicHint: string;
  backToLanguage: string;
  selectTopicRequired: string;
  heroTitle: string;
  heroSubtitle: string;
  stage3dLabel: string;
  maleVoiceLabel: string;
  recordLabel: string;
  timePerQuestion: string;
  startButton: string;
  demoButton: string;
  questionProgress: (current: number, total: number) => string;
  pointsShort: string;
  streakLabel: (n: number) => string;
  repeatVoice: string;
  voiceLabel: string;
  sfxLabel: string;
  voiceOnAria: string;
  voiceOffAria: string;
  sfxOnAria: string;
  sfxOffAria: string;
  exitButton: string;
  demoTag: string;
  timeLeftUnit: string;
  timeUpLabel: string;
  answeredLabel: string;
  correctBadge: string;
  wrongBadge: string;
  correctFeedback: (pts: number) => string;
  timeoutFeedback: (answer: string) => string;
  wrongFeedback: (answer: string) => string;
  nextQuestion: string;
  seeResults: string;
  nextCountdown: (sec: number) => string;
  finalSummaryTitle: string;
  summarySubtitle: (topicName: string, correct: number, total: number, best: number) => string;
  scoreCardLabel: string;
  accuracyCardLabel: string;
  wrongCardLabel: string;
  bestStreakCardLabel: string;
  replaySameTopic: string;
  chooseAnotherTopic: string;
  changeLanguage: string;
  profileRankingUpdated: (rank: number, totalPts: number) => string;
  webglLostTitle: string;
  webglLostBody: string;
  questionValueLabel: string;
  accumulatedLabel: string;
  lifeline5050Label: string;
  openStoreQuick: string;
  lifelinesBarLabel: string;
  doublePointsActiveBadge: string;
  timeFrozenLabel: string;
  extraTimeAppliedNotice: string;
  hintBannerTitle: string;
  questionSwappedNotice: string;
  emptyLifelineNotice: string;
  discardedOptionLabel: string;
  suspenseLockedLabel: string;
  autoDiscardNotice: string;
  spokenQuestionPrefix: (num: number, topicName: string) => string;
  spokenRevealCorrect: (answer: string, explanation: string) => string;
  spokenRevealWrong: (answer: string, explanation: string) => string;
  spokenRevealTimeout: (answer: string, explanation: string) => string;
  spokenSummary: (score: number, correct: number, total: number) => string;
  topics: Record<TopicSelection, string>;
}

export const TRANSLATIONS: Record<LanguageCode, UIStrings> = {
  es: {
    appName: 'Prisma Quiz 3D',
    stepLanguageTag: 'Paso 1 de 2 · Idioma',
    stepTopicTag: 'Paso 2 de 2 · Tema',
    chooseLanguageTitle: 'Elige tu idioma para comenzar',
    chooseLanguageHint: 'Las preguntas, opciones, temas y la voz masculina del presentador se adaptarán al idioma elegido.',
    chooseTopicTitle: 'Elige un tema',
    chooseTopicHint: 'Selecciona una categoría o prueba el modo aleatorio antes de iniciar.',
    backToLanguage: 'Cambiar idioma',
    selectTopicRequired: 'Elige un tema para continuar',
    heroTitle: 'Pon a prueba tu ingenio en el escenario 3D',
    heroSubtitle: 'Cada tema cobra vida en 3D con temporizador sonoro y locución natural.',
    stage3dLabel: 'Escenario 3D',
    maleVoiceLabel: 'Voz masculina',
    recordLabel: 'Récord',
    timePerQuestion: 'Tiempo por pregunta',
    startButton: 'Comenzar Quiz',
    demoButton: 'Modo Demo',
    questionProgress: (c, t) => `Pregunta ${c} de ${t}`,
    pointsShort: 'pts',
    streakLabel: (n) => `Racha ${n}`,
    repeatVoice: 'Repetir',
    voiceLabel: 'Voz',
    sfxLabel: 'Sonidos',
    voiceOnAria: 'Silenciar voz del presentador',
    voiceOffAria: 'Activar voz del presentador',
    sfxOnAria: 'Silenciar efectos de sonido',
    sfxOffAria: 'Activar efectos de sonido',
    exitButton: 'Salir',
    demoTag: 'Demo',
    timeLeftUnit: 's',
    timeUpLabel: 'Tiempo agotado',
    answeredLabel: 'Respondida',
    correctBadge: 'Correcta',
    wrongBadge: 'Error',
    correctFeedback: (pts) => `¡Acierto! +${pts} pts`,
    timeoutFeedback: (ans) => `Tiempo agotado · Correcta: ${ans}`,
    wrongFeedback: (ans) => `Incorrecta · Correcta: ${ans}`,
    nextQuestion: 'Siguiente pregunta',
    seeResults: 'Ver resultados',
    nextCountdown: (s) => `Siguiente (${s}s)`,
    finalSummaryTitle: 'Partida completada',
    summarySubtitle: (topic, c, t, best) =>
      `${topic} · ${c} de ${t} aciertos · Récord: ${best} pts`,
    scoreCardLabel: 'Puntuación',
    accuracyCardLabel: 'Aciertos',
    wrongCardLabel: 'Fallos',
    bestStreakCardLabel: 'Mejor racha',
    replaySameTopic: 'Otra ronda (15)',
    chooseAnotherTopic: 'Otro tema',
    changeLanguage: 'Cambiar idioma',
    profileRankingUpdated: (rank, totalPts) =>
      `Perfil y ranking actualizados · Puesto #${rank} · ${totalPts} pts acumulados`,
    webglLostTitle: 'Escena 3D pausada',
    webglLostBody: 'El contexto gráfico WebGL se está recuperando. Puedes continuar respondiendo con normalidad.',
    questionValueLabel: 'Valor pregunta',
    accumulatedLabel: 'Tu marcador',
    lifeline5050Label: 'Comodín 50:50',
    openStoreQuick: 'Tienda de comodines',
    lifelinesBarLabel: 'Comodines',
    doublePointsActiveBadge: 'x2 Activo',
    timeFrozenLabel: 'Congelado',
    extraTimeAppliedNotice: '+15s · Reloj congelado',
    hintBannerTitle: 'Pista inteligente',
    questionSwappedNotice: 'Pregunta cambiada',
    emptyLifelineNotice: 'Agotado · Compra más en la Tienda',
    discardedOptionLabel: 'Descartada',
    suspenseLockedLabel: 'Respuesta fijada...',
    autoDiscardNotice: 'Tensión · 1 opción descartada',
    spokenQuestionPrefix: (num, topic) => `Pregunta ${num}, ${topic}.`,
    spokenRevealCorrect: (ans, exp) => `¡Correcto! La respuesta es ${ans}. ${exp}`,
    spokenRevealWrong: (ans, exp) => `Respuesta incorrecta. La opción correcta era ${ans}. ${exp}`,
    spokenRevealTimeout: (ans, exp) => `Se acabó el tiempo. La respuesta correcta es ${ans}. ${exp}`,
    spokenSummary: (score, correct, total) =>
      `¡Partida completada! Has conseguido ${score} puntos, con ${correct} aciertos de ${total} preguntas.`,
    topics: {
      religion: 'Religión',
      general: 'Cultura General',
      sports: 'Deportes',
      cinema: 'Cine',
      animals: 'Animales',
      music: 'Música',
      history: 'Historia',
      gaming: 'Gaming',
      food: 'Comida',
      random: 'Aleatorio / Mezcla',
    },
  },
  en: {
    appName: 'Prisma Quiz 3D',
    stepLanguageTag: 'Step 1 of 2 · Language',
    stepTopicTag: 'Step 2 of 2 · Topic',
    chooseLanguageTitle: 'Choose your language to begin',
    chooseLanguageHint: 'All questions, topics, controls, and the male host voice adapt to your chosen language.',
    chooseTopicTitle: 'Choose a topic',
    chooseTopicHint: 'Pick a category or try Random Mix before starting the game.',
    backToLanguage: 'Change language',
    selectTopicRequired: 'Select a topic to continue',
    heroTitle: 'Test your knowledge on the 3D stage',
    heroSubtitle: 'Every topic comes alive in 3D with a sound countdown and natural voice narration.',
    stage3dLabel: '3D Stage',
    maleVoiceLabel: 'Male host voice',
    recordLabel: 'Best',
    timePerQuestion: 'Time per question',
    startButton: 'Start Quiz',
    demoButton: 'Demo Mode',
    questionProgress: (c, t) => `Question ${c} of ${t}`,
    pointsShort: 'pts',
    streakLabel: (n) => `Streak ${n}`,
    repeatVoice: 'Repeat',
    voiceLabel: 'Voice',
    sfxLabel: 'SFX',
    voiceOnAria: 'Mute host voice',
    voiceOffAria: 'Unmute host voice',
    sfxOnAria: 'Mute sound effects',
    sfxOffAria: 'Unmute sound effects',
    exitButton: 'Exit',
    demoTag: 'Demo',
    timeLeftUnit: 's',
    timeUpLabel: "Time's up",
    answeredLabel: 'Answered',
    correctBadge: 'Correct',
    wrongBadge: 'Wrong',
    correctFeedback: (pts) => `Correct! +${pts} pts`,
    timeoutFeedback: (ans) => `Time's up · Correct: ${ans}`,
    wrongFeedback: (ans) => `Incorrect · Correct: ${ans}`,
    nextQuestion: 'Next question',
    seeResults: 'See results',
    nextCountdown: (s) => `Next (${s}s)`,
    finalSummaryTitle: 'Quiz completed',
    summarySubtitle: (topic, c, t, best) =>
      `${topic} · ${c} of ${t} correct · Best: ${best} pts`,
    scoreCardLabel: 'Score',
    accuracyCardLabel: 'Correct',
    wrongCardLabel: 'Wrong',
    bestStreakCardLabel: 'Best streak',
    replaySameTopic: 'Another round (15)',
    chooseAnotherTopic: 'Another topic',
    changeLanguage: 'Change language',
    profileRankingUpdated: (rank, totalPts) =>
      `Profile & ranking updated · Rank #${rank} · ${totalPts} total pts`,
    webglLostTitle: '3D stage paused',
    webglLostBody: 'The WebGL graphics context is recovering. You can continue playing normally.',
    questionValueLabel: 'Question value',
    accumulatedLabel: 'Your score',
    lifeline5050Label: '50:50 Lifeline',
    openStoreQuick: 'Power-Up Store',
    lifelinesBarLabel: 'Lifelines',
    doublePointsActiveBadge: '2x Active',
    timeFrozenLabel: 'Frozen',
    extraTimeAppliedNotice: '+15s · Clock frozen',
    hintBannerTitle: 'Smart hint',
    questionSwappedNotice: 'Question swapped',
    emptyLifelineNotice: 'Empty · Buy more in the Store',
    discardedOptionLabel: 'Eliminated',
    suspenseLockedLabel: 'Final answer locked...',
    autoDiscardNotice: 'Tension · 1 option eliminated',
    spokenQuestionPrefix: (num, topic) => `Question ${num}, ${topic}.`,
    spokenRevealCorrect: (ans, exp) => `Correct! The answer is ${ans}. ${exp}`,
    spokenRevealWrong: (ans, exp) => `Not quite. The correct answer was ${ans}. ${exp}`,
    spokenRevealTimeout: (ans, exp) => `Time is up. The correct answer is ${ans}. ${exp}`,
    spokenSummary: (score, correct, total) =>
      `Quiz complete! You scored ${score} points, with ${correct} out of ${total} correct answers.`,
    topics: {
      religion: 'Religion',
      general: 'General Knowledge',
      sports: 'Sports',
      cinema: 'Cinema',
      animals: 'Animals',
      music: 'Music',
      history: 'History',
      gaming: 'Gaming',
      food: 'Food',
      random: 'Random Mix',
    },
  },
  fr: {
    appName: 'Prisma Quiz 3D',
    stepLanguageTag: 'Étape 1 sur 2 · Langue',
    stepTopicTag: 'Étape 2 sur 2 · Thème',
    chooseLanguageTitle: 'Choisissez votre langue',
    chooseLanguageHint: 'Les questions, thèmes, boutons et la voix masculine s’adaptent à la langue choisie.',
    chooseTopicTitle: 'Choisissez un thème',
    chooseTopicHint: 'Sélectionnez une catégorie ou le mode Aléatoire avant de démarrer.',
    backToLanguage: 'Changer de langue',
    selectTopicRequired: 'Choisissez un thème pour continuer',
    heroTitle: 'Testez vos connaissances sur la scène 3D',
    heroSubtitle: 'Chaque thème s’anime en 3D avec chrono sonore et narration vocale naturelle.',
    stage3dLabel: 'Scène 3D',
    maleVoiceLabel: 'Voix masculine',
    recordLabel: 'Record',
    timePerQuestion: 'Temps par question',
    startButton: 'Commencer',
    demoButton: 'Mode Démo',
    questionProgress: (c, t) => `Question ${c} sur ${t}`,
    pointsShort: 'pts',
    streakLabel: (n) => `Série ${n}`,
    repeatVoice: 'Répéter',
    voiceLabel: 'Voix',
    sfxLabel: 'Effets',
    voiceOnAria: 'Couper la voix',
    voiceOffAria: 'Activer la voix',
    sfxOnAria: 'Couper les effets sonores',
    sfxOffAria: 'Activer les effets sonores',
    exitButton: 'Quitter',
    demoTag: 'Démo',
    timeLeftUnit: 's',
    timeUpLabel: 'Temps écoulé',
    answeredLabel: 'Répondu',
    correctBadge: 'Exact',
    wrongBadge: 'Erreur',
    correctFeedback: (pts) => `Bravo ! +${pts} pts`,
    timeoutFeedback: (ans) => `Temps écoulé · Bonne réponse : ${ans}`,
    wrongFeedback: (ans) => `Incorrect · Bonne réponse : ${ans}`,
    nextQuestion: 'Question suivante',
    seeResults: 'Voir les résultats',
    nextCountdown: (s) => `Suivante (${s}s)`,
    finalSummaryTitle: 'Partie terminée',
    summarySubtitle: (topic, c, t, best) =>
      `${topic} · ${c} sur ${t} exactes · Record : ${best} pts`,
    scoreCardLabel: 'Score',
    accuracyCardLabel: 'Bonnes',
    wrongCardLabel: 'Erreurs',
    bestStreakCardLabel: 'Meilleure série',
    replaySameTopic: 'Nouvelle manche (15)',
    chooseAnotherTopic: 'Autre thème',
    changeLanguage: 'Changer de langue',
    profileRankingUpdated: (rank, totalPts) =>
      `Profil et classement mis à jour · Rang #${rank} · ${totalPts} pts cumulés`,
    webglLostTitle: 'Scène 3D en pause',
    webglLostBody: 'Le contexte WebGL est en cours de récupération. Vous pouvez continuer à jouer.',
    questionValueLabel: 'Valeur question',
    accumulatedLabel: 'Votre score',
    lifeline5050Label: 'Joker 50:50',
    openStoreQuick: 'Boutique de jokers',
    lifelinesBarLabel: 'Jokers',
    doublePointsActiveBadge: 'x2 Actif',
    timeFrozenLabel: 'Figé',
    extraTimeAppliedNotice: '+15s · Chrono figé',
    hintBannerTitle: 'Indice intelligent',
    questionSwappedNotice: 'Question changée',
    emptyLifelineNotice: 'Épuisé · Voir la Boutique',
    discardedOptionLabel: 'Éliminée',
    suspenseLockedLabel: 'Réponse validée...',
    autoDiscardNotice: 'Tension · 1 option éliminée',
    spokenQuestionPrefix: (num, topic) => `Question ${num}, ${topic}.`,
    spokenRevealCorrect: (ans, exp) => `Exact ! La réponse est ${ans}. ${exp}`,
    spokenRevealWrong: (ans, exp) => `Mauvaise réponse. La bonne option était ${ans}. ${exp}`,
    spokenRevealTimeout: (ans, exp) => `Temps écoulé. La bonne réponse est ${ans}. ${exp}`,
    spokenSummary: (score, correct, total) =>
      `Quiz terminé ! Vous avez obtenu ${score} points, avec ${correct} bonnes réponses sur ${total}.`,
    topics: {
      religion: 'Religion',
      general: 'Culture Générale',
      sports: 'Sports',
      cinema: 'Cinéma',
      animals: 'Animaux',
      music: 'Musique',
      history: 'Histoire',
      gaming: 'Jeux Vidéo',
      food: 'Gastronomie',
      random: 'Aléatoire / Mix',
    },
  },
  de: {
    appName: 'Prisma Quiz 3D',
    stepLanguageTag: 'Schritt 1 von 2 · Sprache',
    stepTopicTag: 'Schritt 2 von 2 · Thema',
    chooseLanguageTitle: 'Wähle deine Sprache',
    chooseLanguageHint: 'Alle Fragen, Themen, Texte und die männliche Sprecherstimme passen sich deiner Wahl an.',
    chooseTopicTitle: 'Wähle ein Thema',
    chooseTopicHint: 'Entscheide dich für eine Kategorie oder den Zufallsmix vor dem Start.',
    backToLanguage: 'Sprache ändern',
    selectTopicRequired: 'Bitte wähle ein Thema aus',
    heroTitle: 'Teste dein Wissen auf der 3D-Bühne',
    heroSubtitle: 'Jedes Thema erwacht in 3D mit akustischem Countdown und natürlicher Sprachausgabe.',
    stage3dLabel: '3D-Bühne',
    maleVoiceLabel: 'Männliche Stimme',
    recordLabel: 'Rekord',
    timePerQuestion: 'Zeit pro Frage',
    startButton: 'Quiz starten',
    demoButton: 'Demo-Modus',
    questionProgress: (c, t) => `Frage ${c} von ${t}`,
    pointsShort: 'Pkt',
    streakLabel: (n) => `Serie ${n}`,
    repeatVoice: 'Wiederholen',
    voiceLabel: 'Stimme',
    sfxLabel: 'Ton',
    voiceOnAria: 'Stimme stummschalten',
    voiceOffAria: 'Stimme aktivieren',
    sfxOnAria: 'Soundeffekte stummschalten',
    sfxOffAria: 'Soundeffekte aktivieren',
    exitButton: 'Beenden',
    demoTag: 'Demo',
    timeLeftUnit: 's',
    timeUpLabel: 'Zeit abgelaufen',
    answeredLabel: 'Beantwortet',
    correctBadge: 'Richtig',
    wrongBadge: 'Falsch',
    correctFeedback: (pts) => `Richtig! +${pts} Pkt`,
    timeoutFeedback: (ans) => `Zeit abgelaufen · Richtig: ${ans}`,
    wrongFeedback: (ans) => `Leider falsch · Richtig: ${ans}`,
    nextQuestion: 'Nächste Frage',
    seeResults: 'Ergebnis ansehen',
    nextCountdown: (s) => `Weiter (${s}s)`,
    finalSummaryTitle: 'Runde beendet',
    summarySubtitle: (topic, c, t, best) =>
      `${topic} · ${c} von ${t} richtig · Rekord: ${best} Pkt`,
    scoreCardLabel: 'Punkte',
    accuracyCardLabel: 'Richtig',
    wrongCardLabel: 'Fehler',
    bestStreakCardLabel: 'Beste Serie',
    replaySameTopic: 'Neue 15er-Runde',
    chooseAnotherTopic: 'Anderes Thema',
    changeLanguage: 'Sprache ändern',
    profileRankingUpdated: (rank, totalPts) =>
      `Profil & Rangliste aktualisiert · Platz #${rank} · ${totalPts} Pkt gesamt`,
    webglLostTitle: '3D-Szene pausiert',
    webglLostBody: 'Der WebGL-Grafikkontext wird wiederhergestellt. Du kannst normal weiterspielen.',
    questionValueLabel: 'Fragewert',
    accumulatedLabel: 'Dein Punktestand',
    lifeline5050Label: '50:50 Joker',
    openStoreQuick: 'Joker-Shop',
    lifelinesBarLabel: 'Joker',
    doublePointsActiveBadge: 'x2 Aktiv',
    timeFrozenLabel: 'Eingefroren',
    extraTimeAppliedNotice: '+15s · Zeit gestoppt',
    hintBannerTitle: 'Schlauer Hinweis',
    questionSwappedNotice: 'Frage getauscht',
    emptyLifelineNotice: 'Leer · Im Shop nachkaufen',
    discardedOptionLabel: 'Entfernt',
    suspenseLockedLabel: 'Antwort eingeloggt...',
    autoDiscardNotice: 'Spannung · 1 Option entfernt',
    spokenQuestionPrefix: (num, topic) => `Frage ${num}, ${topic}.`,
    spokenRevealCorrect: (ans, exp) => `Richtig! Die Antwort lautet ${ans}. ${exp}`,
    spokenRevealWrong: (ans, exp) => `Leider falsch. Die richtige Antwort war ${ans}. ${exp}`,
    spokenRevealTimeout: (ans, exp) => `Die Zeit ist abgelaufen. Die richtige Antwort ist ${ans}. ${exp}`,
    spokenSummary: (score, correct, total) =>
      `Quiz beendet! Du hast ${score} Punkte erreicht, mit ${correct} von ${total} richtigen Antworten.`,
    topics: {
      religion: 'Religion',
      general: 'Allgemeinwissen',
      sports: 'Sport',
      cinema: 'Kino',
      animals: 'Tiere',
      music: 'Musik',
      history: 'Geschichte',
      gaming: 'Gaming',
      food: 'Essen',
      random: 'Zufall / Mix',
    },
  },
  pt: {
    appName: 'Prisma Quiz 3D',
    stepLanguageTag: 'Passo 1 de 2 · Idioma',
    stepTopicTag: 'Passo 2 de 2 · Tema',
    chooseLanguageTitle: 'Escolhe o teu idioma',
    chooseLanguageHint: 'As perguntas, temas, opções e a voz masculina do apresentador adaptam-se ao idioma escolhido.',
    chooseTopicTitle: 'Escolhe um tema',
    chooseTopicHint: 'Seleciona uma categoria ou o modo Aleatório antes de começar.',
    backToLanguage: 'Mudar idioma',
    selectTopicRequired: 'Escolhe um tema para continuar',
    heroTitle: 'Testa os teus conhecimentos no palco 3D',
    heroSubtitle: 'Cada tema ganha vida em 3D com temporizador sonoro e narração natural.',
    stage3dLabel: 'Palco 3D',
    maleVoiceLabel: 'Voz masculina',
    recordLabel: 'Recorde',
    timePerQuestion: 'Tempo por pergunta',
    startButton: 'Começar Quiz',
    demoButton: 'Modo Demo',
    questionProgress: (c, t) => `Pergunta ${c} de ${t}`,
    pointsShort: 'pts',
    streakLabel: (n) => `Série ${n}`,
    repeatVoice: 'Repetir',
    voiceLabel: 'Voz',
    sfxLabel: 'Sons',
    voiceOnAria: 'Silenciar voz',
    voiceOffAria: 'Ativar voz',
    sfxOnAria: 'Silenciar efeitos sonoros',
    sfxOffAria: 'Ativar efeitos sonoros',
    exitButton: 'Sair',
    demoTag: 'Demo',
    timeLeftUnit: 's',
    timeUpLabel: 'Tempo esgotado',
    answeredLabel: 'Respondida',
    correctBadge: 'Correta',
    wrongBadge: 'Erro',
    correctFeedback: (pts) => `Correto! +${pts} pts`,
    timeoutFeedback: (ans) => `Tempo esgotado · Correta: ${ans}`,
    wrongFeedback: (ans) => `Incorreta · Correta: ${ans}`,
    nextQuestion: 'Próxima pergunta',
    seeResults: 'Ver resultados',
    nextCountdown: (s) => `Seguinte (${s}s)`,
    finalSummaryTitle: 'Partida concluída',
    summarySubtitle: (topic, c, t, best) =>
      `${topic} · ${c} de ${t} acertos · Recorde: ${best} pts`,
    scoreCardLabel: 'Pontuação',
    accuracyCardLabel: 'Acertos',
    wrongCardLabel: 'Erros',
    bestStreakCardLabel: 'Melhor série',
    replaySameTopic: 'Outra ronda (15)',
    chooseAnotherTopic: 'Outro tema',
    changeLanguage: 'Mudar idioma',
    profileRankingUpdated: (rank, totalPts) =>
      `Perfil e ranking atualizados · Posição #${rank} · ${totalPts} pts acumulados`,
    webglLostTitle: 'Cena 3D em pausa',
    webglLostBody: 'O contexto gráfico WebGL está a recuperar. Podes continuar a responder normalmente.',
    questionValueLabel: 'Valor pergunta',
    accumulatedLabel: 'Teu marcador',
    lifeline5050Label: 'Ajuda 50:50',
    openStoreQuick: 'Loja de ajudas',
    lifelinesBarLabel: 'Ajudas',
    doublePointsActiveBadge: 'x2 Ativo',
    timeFrozenLabel: 'Congelado',
    extraTimeAppliedNotice: '+15s · Tempo congelado',
    hintBannerTitle: 'Pista inteligente',
    questionSwappedNotice: 'Pergunta trocada',
    emptyLifelineNotice: 'Esgotado · Compra na Loja',
    discardedOptionLabel: 'Eliminada',
    suspenseLockedLabel: 'Resposta fixada...',
    autoDiscardNotice: 'Tensão · 1 opção eliminada',
    spokenQuestionPrefix: (num, topic) => `Pergunta ${num}, ${topic}.`,
    spokenRevealCorrect: (ans, exp) => `Correto! A resposta é ${ans}. ${exp}`,
    spokenRevealWrong: (ans, exp) => `Resposta incorreta. A opção correta era ${ans}. ${exp}`,
    spokenRevealTimeout: (ans, exp) => `O tempo terminou. A resposta correta é ${ans}. ${exp}`,
    spokenSummary: (score, correct, total) =>
      `Concurso concluído! Alcançaste ${score} pontos, com ${correct} acertos em ${total} perguntas.`,
    topics: {
      religion: 'Religião',
      general: 'Cultura Geral',
      sports: 'Desporto',
      cinema: 'Cinema',
      animals: 'Animais',
      music: 'Música',
      history: 'História',
      gaming: 'Gaming',
      food: 'Comida',
      random: 'Aleatório / Mistura',
    },
  },
};
