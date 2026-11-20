import type { DailyMission } from '../storage/dailyMissions';
import type { LifelineId } from '../storage/userStore';
import type { LanguageCode } from './translations';

export interface AppScreenStrings {
  auth: {
    subtitle: string;
    tabRegister: string;
    tabLogin: string;
    usernameLabel: string;
    usernamePlaceholder: string;
    emailLabel: string;
    emailPlaceholder: string;
    emailOrUserLabel: string;
    emailOrUserPlaceholder: string;
    passwordLabel: string;
    passwordPlaceholder: string;
    avatarLabel: string;
    createAccountCta: string;
    loginCta: string;
    orDivider: string;
    googleCta: string;
    googleModalTitle: string;
    googleModalHint: string;
    googleModePreviewBadge: string;
    googleModeFirebaseBadge: string;
    googlePresetSectionLabel: string;
    googleCustomSectionLabel: string;
    googleCustomNameLabel: string;
    googleCustomNamePlaceholder: string;
    googleCustomEmailLabel: string;
    googleCustomEmailPlaceholder: string;
    googleCustomSubmit: string;
    googleCustomErr: string;
    googleGenerateInstant: string;
    googleFirebaseLoading: string;
    googleFirebaseErr: string;
    cancel: string;
    errValidation: string;
    errExists: string;
    errCredentials: string;
  };
  onboarding: {
    badge: string;
    title: string;
    subtitle: string;
    displayNameLabel: string;
    displayNamePlaceholder: string;
    emailLabel: string;
    avatarSectionLabel: string;
    useGooglePhoto: string;
    choose3DAvatar: string;
    languageLabel: string;
    countryLabel: string;
    initialSummaryTitle: string;
    initialSummaryItems: string;
    saveAndEnterCta: string;
    errDisplayName: string;
  };
  home: {
    navProfile: string;
    navRanking: string;
    navStore: string;
    navStartQuiz: string;
    tabModes: string;
    tabMissions: string;
    missionsReadyNotice: (count: number) => string;
    levelLabel: (level: number) => string;
    streakShort: (streak: number) => string;
    addStoreAria: string;
    missionsBannerClosest: string;
    missionsBannerReady: string;
    missionsBannerAllDone: string;
    missionsBannerOpenCta: string;
    welcomePrefix: string;
    headline: string;
    subheadline: string;
    pointsLabel: string;
    modesSectionTitle: string;
    playModeCta: string;
    modes: {
      classic: { title: string; desc: string; meta: string; badge: string };
      blitz: { title: string; desc: string; meta: string; badge: string };
      showcase: { title: string; desc: string; meta: string; badge: string };
      mixed: { title: string; desc: string; meta: string; badge: string };
    };
  };
  bottomNav: {
    home: string;
    missions: string;
    store: string;
    ranking: string;
  };
  profile: {
    title: string;
    subtitle: string;
    backHome: string;
    signOut: string;
    editSectionTitle: string;
    displayNameLabel: string;
    avatarStyleLabel: string;
    useGooglePhotoLabel: string;
    choose3DAvatarLabel: string;
    preferredLangLabel: string;
    countryLabel: string;
    saveButton: string;
    savedConfirmation: string;
    statsSectionTitle: string;
    totalPoints: string;
    gamesPlayed: string;
    correctAnswers: string;
    accuracyRate: string;
    bestStreak: string;
    favoriteTopics: string;
    noTopicsYet: string;
    playsCount: (n: number) => string;
    dangerZoneTitle: string;
    dangerZoneDesc: string;
    deleteAccountCta: string;
    deleteModalTitle: string;
    deleteModalBody: string;
    deleteConfirmCta: string;
    deleteCancelCta: string;
  };
  ranking: {
    title: string;
    subtitle: string;
    backHome: string;
    launchQuiz: string;
    yourPosition: (rank: number, pts: number) => string;
    colRank: string;
    colPlayer: string;
    colGames: string;
    colCorrect: string;
    colPoints: string;
    youBadge: string;
  };
  store: {
    title: string;
    subtitle: string;
    backHome: string;
    launchQuiz: string;
    balanceLabel: string;
    totalOwnedLabel: string;
    ownedCount: (n: number) => string;
    costUnit: string;
    buyCta: string;
    notEnoughCta: string;
    missingPoints: (missing: number) => string;
    readyToBuy: string;
    boughtSuccess: (name: string) => string;
    insufficientTitle: string;
    insufficientBody: (missing: number, itemName: string) => string;
    tipBanner: string;
    items: Record<LifelineId, { name: string; shortLabel: string; description: string }>;
  };
  missions: {
    title: string;
    subtitle: string;
    resetHint: (dateKey: string) => string;
    completedSummary: (completed: number, total: number) => string;
    readyCountLabel: (ready: number) => string;
    rewardPrefix: string;
    progressLabel: string;
    claimCta: (reward: number) => string;
    claimedBadge: string;
    inProgressBadge: string;
    claimedToast: (reward: number) => string;
    playQuizCta: string;
    openStoreCta: string;
    describeMission: (mission: DailyMission, topicLabel: string) => {
      title: string;
      description: string;
    };
  };
}

export const APP_STRINGS: Record<LanguageCode, AppScreenStrings> = {
  es: {
    auth: {
      subtitle: 'Concurso interactivo en 3D con voz masculina y clasificación en vivo.',
      tabRegister: 'Crear cuenta',
      tabLogin: 'Iniciar sesión',
      usernameLabel: 'Nombre de usuario',
      usernamePlaceholder: 'Ej. CarlosV',
      emailLabel: 'Correo electrónico',
      emailPlaceholder: 'tu@correo.com',
      emailOrUserLabel: 'Usuario o correo',
      emailOrUserPlaceholder: 'CarlosV o tu@correo.com',
      passwordLabel: 'Contraseña',
      passwordPlaceholder: 'Mínimo 4 caracteres',
      avatarLabel: 'Elige tu avatar',
      createAccountCta: 'Crear cuenta y entrar',
      loginCta: 'Entrar a mi cuenta',
      orDivider: 'o continúa al instante',
      googleCta: 'Continuar con Google',
      googleModalTitle: 'Iniciar sesión con Google',
      googleModalHint: 'Elige una cuenta rápida o introduce tu nombre y correo de Google para continuar al instante.',
      googleModePreviewBadge: 'Selector rápido de Google',
      googleModeFirebaseBadge: 'Firebase Auth activo',
      googlePresetSectionLabel: 'Cuentas rápidas',
      googleCustomSectionLabel: 'O usa tu cuenta de Google',
      googleCustomNameLabel: 'Nombre completo',
      googleCustomNamePlaceholder: 'Ej. Laura Gómez',
      googleCustomEmailLabel: 'Correo de Google',
      googleCustomEmailPlaceholder: 'laura.gomez@gmail.com',
      googleCustomSubmit: 'Entrar con esta cuenta',
      googleCustomErr: 'Introduce un nombre (mín. 2 caracteres) y un correo electrónico válido.',
      googleGenerateInstant: 'Generar cuenta aleatoria al instante',
      googleFirebaseLoading: 'Conectando con Google...',
      googleFirebaseErr: 'No se pudo completar el acceso con Google. Inténtalo de nuevo.',
      cancel: 'Cancelar',
      errValidation: 'Revisa los campos: nombre (mín. 2), correo válido y contraseña (mín. 4).',
      errExists: 'Ya existe una cuenta registrada con ese usuario o correo.',
      errCredentials: 'Usuario o contraseña incorrectos.',
    },
    onboarding: {
      badge: 'Primer acceso · Tu ficha',
      title: 'Configura tu Perfil',
      subtitle: 'Personaliza tu nombre visible, tu avatar 3D, idioma y bandera antes de entrar al estudio.',
      displayNameLabel: 'Nombre / Nickname visible',
      displayNamePlaceholder: 'Ej. CarlosV',
      emailLabel: 'Correo vinculado',
      avatarSectionLabel: 'Foto o avatar estilizado 3D',
      useGooglePhoto: 'Usar foto de Google',
      choose3DAvatar: 'Elegir avatar 3D',
      languageLabel: 'Idioma preferido',
      countryLabel: 'País o bandera (para el Ranking)',
      initialSummaryTitle: 'Tu punto de partida',
      initialSummaryItems: '0 puntos · Nivel 1 · Mochila lista · 3 Misiones Diarias nuevas',
      saveAndEnterCta: 'Guardar y Entrar',
      errDisplayName: 'Escribe un nombre visible de al menos 2 caracteres.',
    },
    home: {
      navProfile: 'Perfil',
      navRanking: 'Ranking',
      navStore: 'Tienda',
      navStartQuiz: 'Iniciar Quiz',
      tabModes: 'Modos de juego',
      tabMissions: 'Misiones Diarias',
      missionsReadyNotice: (count) =>
        `${count} ${count === 1 ? 'recompensa lista' : 'recompensas listas'} para reclamar`,
      levelLabel: (level) => `Niv. ${level}`,
      streakShort: (streak) => `Racha ${streak}`,
      addStoreAria: 'Ir a la Tienda de Comodines',
      missionsBannerClosest: 'Más cercana',
      missionsBannerReady: '¡Lista para reclamar!',
      missionsBannerAllDone: '¡3/3 completadas por hoy!',
      missionsBannerOpenCta: 'Abrir Misiones',
      welcomePrefix: 'Hola,',
      headline: 'Elige tu modo de juego en el estudio 3D',
      subheadline: 'Cuatro experiencias interactivas con escenas tridimensionales en tiempo real, voz masculina y marcador global.',
      pointsLabel: 'pts',
      modesSectionTitle: 'Arena 3D · Modos de juego',
      playModeCta: 'JUGAR',
      modes: {
        classic: {
          title: 'Quiz Clásico 3D',
          desc: 'Elige idioma y tema libremente con temporizador estándar de 10 segundos y voz en directo.',
          meta: 'Idioma y tema · 10s',
          badge: 'POPULAR',
        },
        blitz: {
          title: 'Desafío Contrarreloj',
          desc: 'Ritmo acelerado de 5 segundos por pregunta para maximizar tu bonificación por velocidad.',
          meta: 'Alta tensión · 5s',
          badge: 'DESAFÍO 5S',
        },
        showcase: {
          title: 'Modo Demo Guiado',
          desc: 'Exhibición automática con locución completa y transiciones cinematográficas de cámara.',
          meta: 'Automático · Demostración',
          badge: 'DEMO AUTO',
        },
        mixed: {
          title: 'Maratón Aleatorio',
          desc: 'Mezcla dinámica con preguntas de los 9 temas del estudio para probar tu cultura global.',
          meta: '9 temas mezclados · 10s',
          badge: '15 PREGUNTAS',
        },
      },
    },
    bottomNav: {
      home: 'Inicio',
      missions: 'Misiones',
      store: 'Store',
      ranking: 'Ranking',
    },
    profile: {
      title: 'Tu Perfil de Jugador',
      subtitle: 'Personaliza tu identidad en el estudio y consulta tu historial acumulado.',
      backHome: 'Volver al Home',
      signOut: 'Cerrar sesión',
      editSectionTitle: 'Editar perfil',
      displayNameLabel: 'Nombre visible',
      avatarStyleLabel: 'Estilo de avatar 3D',
      useGooglePhotoLabel: 'Usar mi foto de Google',
      choose3DAvatarLabel: 'Usar avatar 3D',
      preferredLangLabel: 'Idioma preferido',
      countryLabel: 'País / Bandera',
      saveButton: 'Guardar cambios',
      savedConfirmation: 'Perfil guardado',
      statsSectionTitle: 'Estadísticas acumuladas',
      totalPoints: 'Puntos totales',
      gamesPlayed: 'Partidas jugadas',
      correctAnswers: 'Aciertos totales',
      accuracyRate: 'Precisión',
      bestStreak: 'Mejor racha',
      favoriteTopics: 'Temas favoritos',
      noTopicsYet: 'Completa tu primer quiz para descubrir tus temas favoritos.',
      playsCount: (n) => `${n} ${n === 1 ? 'partida' : 'partidas'}`,
      dangerZoneTitle: 'Gestión de cuenta',
      dangerZoneDesc: 'Puedes eliminar tu cuenta de forma permanente junto con tus estadísticas, comodines y misiones guardadas.',
      deleteAccountCta: 'Eliminar cuenta',
      deleteModalTitle: '¿Eliminar tu cuenta definitivamente?',
      deleteModalBody: 'Se borrarán tu perfil, puntos acumulados, inventario de comodines e historial de este dispositivo. Esta acción no se puede deshacer.',
      deleteConfirmCta: 'Sí, eliminar cuenta',
      deleteCancelCta: 'Cancelar',
    },
    ranking: {
      title: 'Clasificación Global',
      subtitle: 'Posición actualizada automáticamente tras cada partida completada.',
      backHome: 'Volver al Home',
      launchQuiz: 'Lanzar otro Quiz',
      yourPosition: (rank, pts) => `Tu posición actual: #${rank} · ${pts} pts`,
      colRank: '#',
      colPlayer: 'Jugador',
      colGames: 'Partidas',
      colCorrect: 'Aciertos',
      colPoints: 'Puntos',
      youBadge: 'Tú',
    },
    store: {
      title: 'Tienda de Comodines',
      subtitle: 'Canjea tus puntos acumulados por ayudas estratégicas para las rondas de 15 preguntas.',
      backHome: 'Volver al Home',
      launchQuiz: 'Jugar Quiz',
      balanceLabel: 'Tu saldo actual',
      totalOwnedLabel: 'Comodines en mochila',
      ownedCount: (n) => `En inventario: ${n}`,
      costUnit: 'pts',
      buyCta: 'Comprar',
      notEnoughCta: 'Saldo insuficiente',
      missingPoints: (missing) => `Te faltan ${missing.toLocaleString()} pts`,
      readyToBuy: 'Listo para comprar',
      boughtSuccess: (name) => `¡Comprado! +1 ${name} añadido a tu inventario.`,
      insufficientTitle: 'No tienes puntos suficientes',
      insufficientBody: (missing, itemName) =>
        `Te faltan ${missing.toLocaleString()} pts para comprar «${itemName}». Juega rondas y completa Misiones Diarias para reunir los puntos.`,
      tipBanner: 'Los comodines de alto valor requieren constancia: juega partidas y reclama Misiones Diarias para desbloquearlos.',
      items: {
        fifty_fifty: {
          name: '50 / 50',
          shortLabel: '50/50',
          description: 'Elimina y atenúa al instante 2 opciones incorrectas de la pregunta actual.',
        },
        extra_time: {
          name: '+15s / Congelar',
          shortLabel: '+15s',
          description: 'Añade 15 segundos extra al reloj y congela el temporizador durante 4 segundos.',
        },
        double_points: {
          name: 'Doble Puntos (x2)',
          shortLabel: 'x2 Pts',
          description: 'Duplica todos los puntos y bonificaciones que obtengas al acertar la pregunta.',
        },
        skip_question: {
          name: 'Cambiar Pregunta',
          shortLabel: 'Cambiar',
          description: 'Sustituye la pregunta actual por otra aleatoria válida del banco sin sumar fallo.',
        },
        smart_hint: {
          name: 'Pista Inteligente',
          shortLabel: 'Pista',
          description: 'Muestra una pista contextual útil sin revelar directamente la respuesta.',
        },
      },
    },
    missions: {
      title: 'Misiones Diarias',
      subtitle: 'Completa los 3 objetivos del día para sumar puntos extra y alcanzar los comodines de la Tienda.',
      resetHint: (dateKey) => `Rotación diaria · ${dateKey} · Se renueva automáticamente cada día`,
      completedSummary: (completed, total) => `${completed}/${total} completadas`,
      readyCountLabel: (ready) =>
        ready > 0
          ? `${ready} ${ready === 1 ? 'lista para reclamar' : 'listas para reclamar'}`
          : 'Progreso actualizado en tiempo real',
      rewardPrefix: 'Recompensa',
      progressLabel: 'Progreso',
      claimCta: (reward) => `Reclamar +${reward.toLocaleString()} pts`,
      claimedBadge: 'Reclamada',
      inProgressBadge: 'En progreso',
      claimedToast: (reward) => `¡Recompensa reclamada! +${reward.toLocaleString()} pts añadidos a tu marcador.`,
      playQuizCta: 'Jugar Quiz ahora',
      openStoreCta: 'Visitar Tienda',
      describeMission: (mission, topicLabel) => {
        if (mission.kind === 'topic_correct') {
          return {
            title: `Experto en ${topicLabel}`,
            description: `Responde correctamente ${mission.target} preguntas del tema ${topicLabel}.`,
          };
        }
        if (mission.kind === 'complete_games') {
          return {
            title: `Maratón del día`,
            description: `Completa ${mission.target} partidas de 15 preguntas.`,
          };
        }
        if (mission.kind === 'streak') {
          return {
            title: `Racha imparable`,
            description: `Consigue una racha de ${mission.target} aciertos seguidos sin fallar.`,
          };
        }
        if (mission.kind === 'fast_answer') {
          return {
            title: `Reflejos de concurso`,
            description: `Acierta ${mission.target} preguntas en menos de ${mission.maxSeconds ?? 5} segundos.`,
          };
        }
        return {
          title: `Victoria pura`,
          description: `Gana una partida de 15 preguntas (8+ aciertos) sin usar comodines.`,
        };
      },
    },
  },
  en: {
    auth: {
      subtitle: 'Interactive 3D quiz studio with natural male narration and live leaderboard.',
      tabRegister: 'Create account',
      tabLogin: 'Sign in',
      usernameLabel: 'Username',
      usernamePlaceholder: 'e.g. AlexR',
      emailLabel: 'Email address',
      emailPlaceholder: 'you@email.com',
      emailOrUserLabel: 'Username or email',
      emailOrUserPlaceholder: 'AlexR or you@email.com',
      passwordLabel: 'Password',
      passwordPlaceholder: 'At least 4 characters',
      avatarLabel: 'Choose your avatar',
      createAccountCta: 'Create account & enter',
      loginCta: 'Sign in',
      orDivider: 'or continue instantly',
      googleCta: 'Continue with Google',
      googleModalTitle: 'Sign in with Google',
      googleModalHint: 'Pick a quick Google profile or enter your Google name and email to jump right in.',
      googleModePreviewBadge: 'Quick Google Selector',
      googleModeFirebaseBadge: 'Firebase Auth active',
      googlePresetSectionLabel: 'Quick profiles',
      googleCustomSectionLabel: 'Or enter your Google details',
      googleCustomNameLabel: 'Full name',
      googleCustomNamePlaceholder: 'e.g. Jordan Taylor',
      googleCustomEmailLabel: 'Google email',
      googleCustomEmailPlaceholder: 'jordan.taylor@gmail.com',
      googleCustomSubmit: 'Continue with this account',
      googleCustomErr: 'Please enter a name (2+ chars) and a valid email address.',
      googleGenerateInstant: 'Generate instant random Google profile',
      googleFirebaseLoading: 'Connecting with Google...',
      googleFirebaseErr: 'Could not complete Google Sign-In. Please try again.',
      cancel: 'Cancel',
      errValidation: 'Check your details: username (2+ chars), valid email, and password (4+ chars).',
      errExists: 'An account with that username or email already exists.',
      errCredentials: 'Invalid username or password.',
    },
    onboarding: {
      badge: 'First sign-in · Player card',
      title: 'Set Up Your Profile',
      subtitle: 'Customize your display name, 3D avatar, language, and country flag before entering the studio.',
      displayNameLabel: 'Display name / Nickname',
      displayNamePlaceholder: 'e.g. AlexR',
      emailLabel: 'Linked email',
      avatarSectionLabel: 'Photo or stylized 3D avatar',
      useGooglePhoto: 'Use Google photo',
      choose3DAvatar: 'Pick 3D avatar',
      languageLabel: 'Preferred language',
      countryLabel: 'Country / Flag (shown in Ranking)',
      initialSummaryTitle: 'Starting profile',
      initialSummaryItems: '0 pts · Level 1 · Empty lifeline pack · 3 fresh Daily Missions',
      saveAndEnterCta: 'Save & Enter',
      errDisplayName: 'Enter a display name with at least 2 characters.',
    },
    home: {
      navProfile: 'Profile',
      navRanking: 'Ranking',
      navStore: 'Store',
      navStartQuiz: 'Start Quiz',
      tabModes: 'Game Modes',
      tabMissions: 'Daily Missions',
      missionsReadyNotice: (count) =>
        `${count} ${count === 1 ? 'reward ready' : 'rewards ready'} to claim`,
      levelLabel: (level) => `Lv. ${level}`,
      streakShort: (streak) => `Streak ${streak}`,
      addStoreAria: 'Open Power-Up Store',
      missionsBannerClosest: 'Closest goal',
      missionsBannerReady: 'Ready to claim!',
      missionsBannerAllDone: 'All 3 completed today!',
      missionsBannerOpenCta: 'Open Missions',
      welcomePrefix: 'Welcome,',
      headline: 'Choose your game mode in the 3D studio',
      subheadline: 'Four interactive experiences with live 3D models, male host narration, and global leaderboard.',
      pointsLabel: 'pts',
      modesSectionTitle: '3D Arena · Game Modes',
      playModeCta: 'PLAY',
      modes: {
        classic: {
          title: 'Classic 3D Quiz',
          desc: 'Pick your language and favorite topic with a balanced 10-second countdown and live host voice.',
          meta: 'Language & Topic · 10s',
          badge: 'POPULAR',
        },
        blitz: {
          title: 'Time Attack Blitz',
          desc: 'Fast-paced 5-second rounds designed to test reflexes and maximize speed bonuses.',
          meta: 'High tempo · 5s',
          badge: '5S CHALLENGE',
        },
        showcase: {
          title: 'Guided Demo Mode',
          desc: 'Automated broadcast showcase with full male voice narration and smooth camera sweeps.',
          meta: 'Automated · Showcase',
          badge: 'AUTO DEMO',
        },
        mixed: {
          title: 'Random Mix Marathon',
          desc: 'Dynamic shuffle across all 9 studio topics to challenge your overall knowledge.',
          meta: 'All 9 topics · 10s',
          badge: '15 QUESTIONS',
        },
      },
    },
    bottomNav: {
      home: 'Home',
      missions: 'Missions',
      store: 'Store',
      ranking: 'Ranking',
    },
    profile: {
      title: 'Player Profile',
      subtitle: 'Customize your studio identity and review your lifetime statistics.',
      backHome: 'Back to Home',
      signOut: 'Sign out',
      editSectionTitle: 'Edit profile',
      displayNameLabel: 'Display name',
      avatarStyleLabel: '3D avatar style',
      useGooglePhotoLabel: 'Use Google photo',
      choose3DAvatarLabel: 'Use 3D avatar',
      preferredLangLabel: 'Preferred language',
      countryLabel: 'Country / Flag',
      saveButton: 'Save changes',
      savedConfirmation: 'Profile saved',
      statsSectionTitle: 'Lifetime statistics',
      totalPoints: 'Total points',
      gamesPlayed: 'Games played',
      correctAnswers: 'Correct answers',
      accuracyRate: 'Accuracy',
      bestStreak: 'Best streak',
      favoriteTopics: 'Favorite topics',
      noTopicsYet: 'Finish your first quiz to see your most played topics.',
      playsCount: (n) => `${n} ${n === 1 ? 'game' : 'games'}`,
      dangerZoneTitle: 'Account management',
      dangerZoneDesc: 'Permanently delete your account along with all saved points, lifelines, and daily mission progress.',
      deleteAccountCta: 'Delete account',
      deleteModalTitle: 'Permanently delete your account?',
      deleteModalBody: 'Your profile, accumulated points, lifeline inventory, and match history on this device will be permanently erased.',
      deleteConfirmCta: 'Yes, delete account',
      deleteCancelCta: 'Cancel',
    },
    ranking: {
      title: 'Global Leaderboard',
      subtitle: 'Standings update automatically every time you complete a quiz.',
      backHome: 'Back to Home',
      launchQuiz: 'Launch another Quiz',
      yourPosition: (rank, pts) => `Your current rank: #${rank} · ${pts} pts`,
      colRank: '#',
      colPlayer: 'Player',
      colGames: 'Games',
      colCorrect: 'Correct',
      colPoints: 'Points',
      youBadge: 'You',
    },
    store: {
      title: 'Power-Up Store',
      subtitle: 'Spend your earned points on strategic lifelines for your 15-question rounds.',
      backHome: 'Back to Home',
      launchQuiz: 'Play Quiz',
      balanceLabel: 'Current balance',
      totalOwnedLabel: 'Total lifelines owned',
      ownedCount: (n) => `In inventory: ${n}`,
      costUnit: 'pts',
      buyCta: 'Buy',
      notEnoughCta: 'Not enough pts',
      missingPoints: (missing) => `${missing.toLocaleString()} pts needed`,
      readyToBuy: 'Ready to buy',
      boughtSuccess: (name) => `Purchased! +1 ${name} added to your inventory.`,
      insufficientTitle: 'Insufficient points',
      insufficientBody: (missing, itemName) =>
        `You need ${missing.toLocaleString()} more pts to buy "${itemName}". Play Quiz rounds and complete Daily Missions to earn points.`,
      tipBanner: 'High-value lifelines take strategy: play rounds and claim Daily Missions to unlock them.',
      items: {
        fifty_fifty: {
          name: '50 / 50',
          shortLabel: '50/50',
          description: 'Instantly eliminates and dims 2 wrong options from the current question.',
        },
        extra_time: {
          name: '+15s / Freeze Time',
          shortLabel: '+15s',
          description: 'Adds 15 extra seconds and freezes the countdown timer for 4 seconds.',
        },
        double_points: {
          name: 'Double Points (x2)',
          shortLabel: 'x2 Pts',
          description: 'Doubles all points and speed bonuses earned if you answer correctly.',
        },
        skip_question: {
          name: 'Swap Question',
          shortLabel: 'Swap',
          description: 'Replaces the current question with another valid one without penalty.',
        },
        smart_hint: {
          name: 'Smart Hint',
          shortLabel: 'Hint',
          description: 'Reveals a concise contextual clue without giving away the exact answer.',
        },
      },
    },
    missions: {
      title: 'Daily Missions',
      subtitle: 'Complete today’s 3 challenges for bonus points toward high-value Store lifelines.',
      resetHint: (dateKey) => `Daily rotation · ${dateKey} · Resets automatically each calendar day`,
      completedSummary: (completed, total) => `${completed}/${total} completed`,
      readyCountLabel: (ready) =>
        ready > 0
          ? `${ready} ${ready === 1 ? 'reward ready to claim' : 'rewards ready to claim'}`
          : 'Progress updates live',
      rewardPrefix: 'Reward',
      progressLabel: 'Progress',
      claimCta: (reward) => `Claim +${reward.toLocaleString()} pts`,
      claimedBadge: 'Claimed',
      inProgressBadge: 'In progress',
      claimedToast: (reward) => `Reward claimed! +${reward.toLocaleString()} pts added to your balance.`,
      playQuizCta: 'Play Quiz now',
      openStoreCta: 'Open Store',
      describeMission: (mission, topicLabel) => {
        if (mission.kind === 'topic_correct') {
          return {
            title: `${topicLabel} Specialist`,
            description: `Answer ${mission.target} ${topicLabel} questions correctly.`,
          };
        }
        if (mission.kind === 'complete_games') {
          return {
            title: `Daily Marathon`,
            description: `Complete ${mission.target} full 15-question rounds.`,
          };
        }
        if (mission.kind === 'streak') {
          return {
            title: `Unstoppable Streak`,
            description: `Reach a streak of ${mission.target} consecutive correct answers.`,
          };
        }
        if (mission.kind === 'fast_answer') {
          return {
            title: `Studio Reflexes`,
            description: `Answer ${mission.target} questions correctly in under ${mission.maxSeconds ?? 5} seconds.`,
          };
        }
        return {
          title: `Pure Mastery`,
          description: `Win a 15-question round (8+ correct) without using any lifelines.`,
        };
      },
    },
  },
  fr: {
    auth: {
      subtitle: 'Studio de quiz interactif en 3D avec voix masculine et classement en direct.',
      tabRegister: 'Créer un compte',
      tabLogin: 'Se connecter',
      usernameLabel: 'Nom d’utilisateur',
      usernamePlaceholder: 'Ex. ClaraM',
      emailLabel: 'Adresse e-mail',
      emailPlaceholder: 'vous@exemple.com',
      emailOrUserLabel: 'Utilisateur ou e-mail',
      emailOrUserPlaceholder: 'ClaraM ou vous@exemple.com',
      passwordLabel: 'Mot de passe',
      passwordPlaceholder: '4 caractères minimum',
      avatarLabel: 'Choisissez votre avatar',
      createAccountCta: 'Créer le compte et entrer',
      loginCta: 'Se connecter',
      orDivider: 'ou continuez instantanément',
      googleCta: 'Continuer avec Google',
      googleModalTitle: 'Connexion avec Google',
      googleModalHint: 'Choisissez un profil rapide ou saisissez votre nom et e-mail Google pour commencer.',
      googleModePreviewBadge: 'Sélecteur Google rapide',
      googleModeFirebaseBadge: 'Firebase Auth actif',
      googlePresetSectionLabel: 'Profils rapides',
      googleCustomSectionLabel: 'Ou utilisez votre compte Google',
      googleCustomNameLabel: 'Nom complet',
      googleCustomNamePlaceholder: 'Ex. Camille Moreau',
      googleCustomEmailLabel: 'Adresse Google',
      googleCustomEmailPlaceholder: 'camille.moreau@gmail.com',
      googleCustomSubmit: 'Continuer avec ce compte',
      googleCustomErr: 'Saisissez un nom (2+ caractères) et un e-mail valide.',
      googleGenerateInstant: 'Générer un profil Google instantané',
      googleFirebaseLoading: 'Connexion à Google...',
      googleFirebaseErr: 'Impossible de finaliser la connexion Google. Veuillez réessayer.',
      cancel: 'Annuler',
      errValidation: 'Vérifiez les champs : nom (2+ car.), e-mail valide et mot de passe (4+ car.).',
      errExists: 'Un compte existe déjà avec ce nom ou cet e-mail.',
      errCredentials: 'Identifiant ou mot de passe incorrect.',
    },
    onboarding: {
      badge: 'Premier accès · Fiche joueur',
      title: 'Configurez votre Profil',
      subtitle: 'Personnalisez votre pseudo, avatar 3D, langue et drapeau avant d’entrer dans le studio.',
      displayNameLabel: 'Pseudo / Nom affiché',
      displayNamePlaceholder: 'Ex. ClaraM',
      emailLabel: 'E-mail associé',
      avatarSectionLabel: 'Photo ou avatar 3D stylisé',
      useGooglePhoto: 'Utiliser la photo Google',
      choose3DAvatar: 'Choisir un avatar 3D',
      languageLabel: 'Langue préférée',
      countryLabel: 'Pays / Drapeau (affiché au Classement)',
      initialSummaryTitle: 'Votre point de départ',
      initialSummaryItems: '0 pts · Niveau 1 · Sac de jokers prêt · 3 Missions du Jour',
      saveAndEnterCta: 'Enregistrer et Entrer',
      errDisplayName: 'Saisissez un nom d’au moins 2 caractères.',
    },
    home: {
      navProfile: 'Profil',
      navRanking: 'Classement',
      navStore: 'Boutique',
      navStartQuiz: 'Lancer le Quiz',
      tabModes: 'Modes de jeu',
      tabMissions: 'Missions du Jour',
      missionsReadyNotice: (count) =>
        `${count} ${count === 1 ? 'récompense prête' : 'récompenses prêtes'} à réclamer`,
      levelLabel: (level) => `Niv. ${level}`,
      streakShort: (streak) => `Série ${streak}`,
      addStoreAria: 'Ouvrir la Boutique',
      missionsBannerClosest: 'Plus proche',
      missionsBannerReady: 'Prête à réclamer !',
      missionsBannerAllDone: '3/3 terminées aujourd’hui !',
      missionsBannerOpenCta: 'Voir Missions',
      welcomePrefix: 'Bonjour,',
      headline: 'Choisissez votre mode de jeu dans le studio 3D',
      subheadline: 'Quatre expériences interactives avec modèles 3D persistants, narration masculine et classement mondial.',
      pointsLabel: 'pts',
      modesSectionTitle: 'Arène 3D · Modes de jeu',
      playModeCta: 'JOUER',
      modes: {
        classic: {
          title: 'Quiz Classique 3D',
          desc: 'Choisissez langue et thème avec un chrono de 10 secondes et narration en direct.',
          meta: 'Langue & Thème · 10s',
          badge: 'POPULAIRE',
        },
        blitz: {
          title: 'Défi Contre-la-Montre',
          desc: 'Manches rapides de 5 secondes pour tester vos réflexes et maximiser les bonus.',
          meta: 'Rythme rapide · 5s',
          badge: 'DÉFI 5S',
        },
        showcase: {
          title: 'Mode Démo Guidé',
          desc: 'Présentation automatique avec voix masculine complète et mouvements de caméra fluides.',
          meta: 'Automatique · Démo',
          badge: 'DÉMO AUTO',
        },
        mixed: {
          title: 'Marathon Aléatoire',
          desc: 'Mélange dynamique des 9 thèmes du studio pour tester votre culture générale.',
          meta: '9 thèmes mêlés · 10s',
          badge: '15 QUESTIONS',
        },
      },
    },
    bottomNav: {
      home: 'Accueil',
      missions: 'Missions',
      store: 'Boutique',
      ranking: 'Classement',
    },
    profile: {
      title: 'Profil du Joueur',
      subtitle: 'Personnalisez votre profil et consultez vos statistiques cumulées.',
      backHome: 'Retour à l’accueil',
      signOut: 'Déconnexion',
      editSectionTitle: 'Modifier le profil',
      displayNameLabel: 'Nom affiché',
      avatarStyleLabel: 'Style d’avatar 3D',
      useGooglePhotoLabel: 'Utiliser ma photo Google',
      choose3DAvatarLabel: 'Utiliser un avatar 3D',
      preferredLangLabel: 'Langue préférée',
      countryLabel: 'Pays / Drapeau',
      saveButton: 'Enregistrer',
      savedConfirmation: 'Profil enregistré',
      statsSectionTitle: 'Statistiques cumulées',
      totalPoints: 'Points totaux',
      gamesPlayed: 'Parties jouées',
      correctAnswers: 'Bonnes réponses',
      accuracyRate: 'Précision',
      bestStreak: 'Meilleure série',
      favoriteTopics: 'Thèmes favoris',
      noTopicsYet: 'Terminez un premier quiz pour découvrir vos thèmes favoris.',
      playsCount: (n) => `${n} ${n === 1 ? 'partie' : 'parties'}`,
      dangerZoneTitle: 'Gestion du compte',
      dangerZoneDesc: 'Supprimez définitivement votre compte ainsi que vos points, jokers et missions sauvegardées.',
      deleteAccountCta: 'Supprimer le compte',
      deleteModalTitle: 'Supprimer définitivement votre compte ?',
      deleteModalBody: 'Votre profil, vos points, vos jokers et votre historique sur cet appareil seront effacés de manière irréversible.',
      deleteConfirmCta: 'Oui, supprimer',
      deleteCancelCta: 'Annuler',
    },
    ranking: {
      title: 'Classement Mondial',
      subtitle: 'Mise à jour automatique après chaque partie terminée.',
      backHome: 'Retour à l’accueil',
      launchQuiz: 'Lancer un autre Quiz',
      yourPosition: (rank, pts) => `Votre rang actuel : #${rank} · ${pts} pts`,
      colRank: '#',
      colPlayer: 'Joueur',
      colGames: 'Parties',
      colCorrect: 'Exactes',
      colPoints: 'Points',
      youBadge: 'Vous',
    },
    store: {
      title: 'Boutique de Jokers',
      subtitle: 'Échangez vos points cumulés contre des jokers stratégiques pour vos manches de 15 questions.',
      backHome: 'Retour à l’accueil',
      launchQuiz: 'Jouer au Quiz',
      balanceLabel: 'Solde actuel',
      totalOwnedLabel: 'Jokers en stock',
      ownedCount: (n) => `En inventaire : ${n}`,
      costUnit: 'pts',
      buyCta: 'Acheter',
      notEnoughCta: 'Points insuffisants',
      missingPoints: (missing) => `Il manque ${missing.toLocaleString()} pts`,
      readyToBuy: 'Prêt à acheter',
      boughtSuccess: (name) => `Acheté ! +1 ${name} ajouté à votre inventaire.`,
      insufficientTitle: 'Points insuffisants',
      insufficientBody: (missing, itemName) =>
        `Il vous manque ${missing.toLocaleString()} pts pour acheter « ${itemName} ». Jouez et complétez les Missions du Jour pour gagner des points.`,
      tipBanner: 'Les jokers premium demandent de la régularité : jouez et réclamez vos Missions du Jour pour les débloquer.',
      items: {
        fifty_fifty: {
          name: '50 / 50',
          shortLabel: '50/50',
          description: 'Élimine et grise immédiatement 2 mauvaises réponses sur la question en cours.',
        },
        extra_time: {
          name: '+15s / Geler le temps',
          shortLabel: '+15s',
          description: 'Ajoute 15 secondes supplémentaires et fige le chrono pendant 4 secondes.',
        },
        double_points: {
          name: 'Points Doublés (x2)',
          shortLabel: 'x2 Pts',
          description: 'Double tous les points et bonus gagnés si vous trouvez la bonne réponse.',
        },
        skip_question: {
          name: 'Changer de Question',
          shortLabel: 'Changer',
          description: 'Remplace la question actuelle par une autre question valide sans pénalité.',
        },
        smart_hint: {
          name: 'Indice Intelligent',
          shortLabel: 'Indice',
          description: 'Affiche un indice bref lié à la bonne réponse sans la dévoiler directement.',
        },
      },
    },
    missions: {
      title: 'Missions du Jour',
      subtitle: 'Relevez les 3 défis quotidiens pour gagner des points bonus et financer vos jokers.',
      resetHint: (dateKey) => `Rotation quotidienne · ${dateKey} · Renouvellement automatique chaque jour`,
      completedSummary: (completed, total) => `${completed}/${total} terminées`,
      readyCountLabel: (ready) =>
        ready > 0
          ? `${ready} ${ready === 1 ? 'récompense disponible' : 'récompenses disponibles'}`
          : 'Suivi en temps réel',
      rewardPrefix: 'Récompense',
      progressLabel: 'Progression',
      claimCta: (reward) => `Réclamer +${reward.toLocaleString()} pts`,
      claimedBadge: 'Réclamée',
      inProgressBadge: 'En cours',
      claimedToast: (reward) => `Récompense réclamée ! +${reward.toLocaleString()} pts ajoutés à votre solde.`,
      playQuizCta: 'Jouer au Quiz',
      openStoreCta: 'Voir la Boutique',
      describeMission: (mission, topicLabel) => {
        if (mission.kind === 'topic_correct') {
          return {
            title: `As de ${topicLabel}`,
            description: `Répondez correctement à ${mission.target} questions sur le thème ${topicLabel}.`,
          };
        }
        if (mission.kind === 'complete_games') {
          return {
            title: `Marathon du jour`,
            description: `Terminez ${mission.target} manches de 15 questions.`,
          };
        }
        if (mission.kind === 'streak') {
          return {
            title: `Série parfaite`,
            description: `Enchaînez ${mission.target} bonnes réponses d’affilée sans erreur.`,
          };
        }
        if (mission.kind === 'fast_answer') {
          return {
            title: `Réflexes éclair`,
            description: `Trouvez ${mission.target} bonnes réponses en moins de ${mission.maxSeconds ?? 5} secondes.`,
          };
        }
        return {
          title: `Victoire sans joker`,
          description: `Gagnez une manche de 15 questions (8+ exactes) sans utiliser de joker.`,
        };
      },
    },
  },
  de: {
    auth: {
      subtitle: 'Interaktives 3D-Quizstudio mit natürlicher Männerstimme und Live-Rangliste.',
      tabRegister: 'Konto erstellen',
      tabLogin: 'Anmelden',
      usernameLabel: 'Benutzername',
      usernamePlaceholder: 'z. B. LukasW',
      emailLabel: 'E-Mail-Adresse',
      emailPlaceholder: 'du@beispiel.de',
      emailOrUserLabel: 'Benutzername oder E-Mail',
      emailOrUserPlaceholder: 'LukasW oder du@beispiel.de',
      passwordLabel: 'Passwort',
      passwordPlaceholder: 'Mindestens 4 Zeichen',
      avatarLabel: 'Avatar wählen',
      createAccountCta: 'Konto erstellen & starten',
      loginCta: 'Anmelden',
      orDivider: 'oder direkt fortfahren',
      googleCta: 'Mit Google fortfahren',
      googleModalTitle: 'Mit Google anmelden',
      googleModalHint: 'Wähle ein Schnellprofil oder gib deinen Google-Namen und deine E-Mail ein.',
      googleModePreviewBadge: 'Schnelle Google-Auswahl',
      googleModeFirebaseBadge: 'Firebase Auth aktiv',
      googlePresetSectionLabel: 'Schnellprofile',
      googleCustomSectionLabel: 'Oder Google-Daten eingeben',
      googleCustomNameLabel: 'Vollständiger Name',
      googleCustomNamePlaceholder: 'z. B. Jonas Becker',
      googleCustomEmailLabel: 'Google-E-Mail',
      googleCustomEmailPlaceholder: 'jonas.becker@gmail.com',
      googleCustomSubmit: 'Mit diesem Konto fortfahren',
      googleCustomErr: 'Bitte Name (mind. 2 Zeichen) und gültige E-Mail eingeben.',
      googleGenerateInstant: 'Zufälliges Google-Profil generieren',
      googleFirebaseLoading: 'Verbindung zu Google...',
      googleFirebaseErr: 'Google-Anmeldung fehlgeschlagen. Bitte erneut versuchen.',
      cancel: 'Abbrechen',
      errValidation: 'Bitte prüfen: Name (min. 2), gültige E-Mail und Passwort (min. 4).',
      errExists: 'Ein Konto mit diesem Namen oder dieser E-Mail existiert bereits.',
      errCredentials: 'Benutzername oder Passwort ungültig.',
    },
    onboarding: {
      badge: 'Erster Start · Spielerkarte',
      title: 'Profil einrichten',
      subtitle: 'Passe Anzeigename, 3D-Avatar, Sprache und Länderflagge vor dem Start an.',
      displayNameLabel: 'Anzeigename / Nickname',
      displayNamePlaceholder: 'z. B. LukasW',
      emailLabel: 'Verknüpfte E-Mail',
      avatarSectionLabel: 'Foto oder stilisierter 3D-Avatar',
      useGooglePhoto: 'Google-Foto verwenden',
      choose3DAvatar: '3D-Avatar wählen',
      languageLabel: 'Bevorzugte Sprache',
      countryLabel: 'Land / Flagge (für Rangliste)',
      initialSummaryTitle: 'Dein Startpunkt',
      initialSummaryItems: '0 Punkte · Stufe 1 · Joker-Inventar · 3 neue Tagesmissionen',
      saveAndEnterCta: 'Speichern & Starten',
      errDisplayName: 'Gib einen Namen mit mindestens 2 Zeichen ein.',
    },
    home: {
      navProfile: 'Profil',
      navRanking: 'Rangliste',
      navStore: 'Shop',
      navStartQuiz: 'Quiz starten',
      tabModes: 'Spielmodi',
      tabMissions: 'Tagesmissionen',
      missionsReadyNotice: (count) =>
        `${count} ${count === 1 ? 'Belohnung bereit' : 'Belohnungen bereit'}`,
      levelLabel: (level) => `St. ${level}`,
      streakShort: (streak) => `Serie ${streak}`,
      addStoreAria: 'Joker-Shop öffnen',
      missionsBannerClosest: 'Nächstes Ziel',
      missionsBannerReady: 'Abholbereit!',
      missionsBannerAllDone: '3/3 heute geschafft!',
      missionsBannerOpenCta: 'Missionen öffnen',
      welcomePrefix: 'Hallo,',
      headline: 'Wähle deinen Spielmodus im 3D-Studio',
      subheadline: 'Vier interaktive Modi mit dauerhaften 3D-Modellen, männlicher Stimme und globaler Bestenliste.',
      pointsLabel: 'Pkt',
      modesSectionTitle: '3D-Arena · Spielmodi',
      playModeCta: 'SPIELEN',
      modes: {
        classic: {
          title: 'Klassisches 3D-Quiz',
          desc: 'Wähle Sprache und Thema frei mit 10 Sekunden Timer und Live-Moderation.',
          meta: 'Sprache & Thema · 10s',
          badge: 'BELIEBT',
        },
        blitz: {
          title: 'Zeitdruck-Challenge',
          desc: 'Schnelle 5-Sekunden-Runden für maximale Geschwindigkeitsboni.',
          meta: 'Hohes Tempo · 5s',
          badge: '5S-CHALLENGE',
        },
        showcase: {
          title: 'Geführter Demo-Modus',
          desc: 'Automatische Show-Vorführung mit kompletter Sprachausgabe und Kamerafahrten.',
          meta: 'Automatisch · Demo',
          badge: 'AUTO-DEMO',
        },
        mixed: {
          title: 'Zufalls-Marathon',
          desc: 'Dynamischer Mix aus allen 9 Studio-Themen für echtes Allround-Wissen.',
          meta: 'Alle 9 Themen · 10s',
          badge: '15 FRAGEN',
        },
      },
    },
    bottomNav: {
      home: 'Home',
      missions: 'Missionen',
      store: 'Shop',
      ranking: 'Rangliste',
    },
    profile: {
      title: 'Spielerprofil',
      subtitle: 'Passe dein Profil an und sieh dir deine bisherigen Statistiken an.',
      backHome: 'Zurück zum Home',
      signOut: 'Abmelden',
      editSectionTitle: 'Profil bearbeiten',
      displayNameLabel: 'Anzeigename',
      avatarStyleLabel: '3D-Avatar-Stil',
      useGooglePhotoLabel: 'Google-Foto nutzen',
      choose3DAvatarLabel: '3D-Avatar nutzen',
      preferredLangLabel: 'Bevorzugte Sprache',
      countryLabel: 'Land / Flagge',
      saveButton: 'Änderungen speichern',
      savedConfirmation: 'Profil gespeichert',
      statsSectionTitle: 'Gesamtstatistik',
      totalPoints: 'Gesamtpunkte',
      gamesPlayed: 'Gespielte Runden',
      correctAnswers: 'Richtige Antworten',
      accuracyRate: 'Trefferquote',
      bestStreak: 'Beste Serie',
      favoriteTopics: 'Lieblingsthemen',
      noTopicsYet: 'Beende dein erstes Quiz, um deine Lieblingsthemen zu sehen.',
      playsCount: (n) => `${n} ${n === 1 ? 'Runde' : 'Runden'}`,
      dangerZoneTitle: 'Kontoverwaltung',
      dangerZoneDesc: 'Lösche dein Konto dauerhaft mitsamt Punkten, Jokern und gespeicherten Tagesmissionen.',
      deleteAccountCta: 'Konto löschen',
      deleteModalTitle: 'Konto endgültig löschen?',
      deleteModalBody: 'Dein Profil, deine Punkte, dein Joker-Inventar und deine Spielhistorie werden unwiderruflich von diesem Gerät gelöscht.',
      deleteConfirmCta: 'Ja, Konto löschen',
      deleteCancelCta: 'Abbrechen',
    },
    ranking: {
      title: 'Globale Rangliste',
      subtitle: 'Wird nach jedem abgeschlossenen Quiz automatisch aktualisiert.',
      backHome: 'Zurück zum Home',
      launchQuiz: 'Neues Quiz starten',
      yourPosition: (rank, pts) => `Dein aktueller Rang: #${rank} · ${pts} Pkt`,
      colRank: '#',
      colPlayer: 'Spieler',
      colGames: 'Runden',
      colCorrect: 'Richtig',
      colPoints: 'Punkte',
      youBadge: 'Du',
    },
    store: {
      title: 'Joker-Shop',
      subtitle: 'Tausche gesammelte Punkte gegen strategische Joker für deine 15-Fragen-Runden ein.',
      backHome: 'Zurück zum Home',
      launchQuiz: 'Quiz spielen',
      balanceLabel: 'Aktuelles Guthaben',
      totalOwnedLabel: 'Joker im Inventar',
      ownedCount: (n) => `Im Inventar: ${n}`,
      costUnit: 'Pkt',
      buyCta: 'Kaufen',
      notEnoughCta: 'Zu wenig Punkte',
      missingPoints: (missing) => `Noch ${missing.toLocaleString()} Pkt nötig`,
      readyToBuy: 'Kaufbereit',
      boughtSuccess: (name) => `Gekauft! +1 ${name} zu deinem Inventar hinzugefügt.`,
      insufficientTitle: 'Nicht genügend Punkte',
      insufficientBody: (missing, itemName) =>
        `Dir fehlen ${missing.toLocaleString()} Pkt für „${itemName}“. Spiele Quizrunden und löse Tagesmissionen für mehr Punkte.`,
      tipBanner: 'Hochwertige Joker erfordern Einsatz: Spiele Runden und schließe Tagesmissionen ab.',
      items: {
        fifty_fifty: {
          name: '50 / 50',
          shortLabel: '50/50',
          description: 'Entfernt sofort 2 falsche Antwortmöglichkeiten der aktuellen Frage.',
        },
        extra_time: {
          name: '+15s / Zeit einfrieren',
          shortLabel: '+15s',
          description: 'Fügt 15 Extra-Sekunden hinzu und friert den Timer für 4 Sekunden ein.',
        },
        double_points: {
          name: 'Doppelte Punkte (x2)',
          shortLabel: 'x2 Pkt',
          description: 'Verdoppelt alle Punkte und Zeitboni bei richtiger Antwort.',
        },
        skip_question: {
          name: 'Frage tauschen',
          shortLabel: 'Tauschen',
          description: 'Ersetzt die aktuelle Frage durch eine andere gültige Frage ohne Abzug.',
        },
        smart_hint: {
          name: 'Schlauer Hinweis',
          shortLabel: 'Hinweis',
          description: 'Zeigt einen kurzen Kontext-Hinweis an, ohne die Lösung direkt zu verraten.',
        },
      },
    },
    missions: {
      title: 'Tagesmissionen',
      subtitle: 'Schließe die 3 heutigen Ziele ab, um Bonuspunkte für starke Shop-Joker zu sammeln.',
      resetHint: (dateKey) => `Tagesrotation · ${dateKey} · Automatischer Reset jeden Tag`,
      completedSummary: (completed, total) => `${completed}/${total} abgeschlossen`,
      readyCountLabel: (ready) =>
        ready > 0
          ? `${ready} ${ready === 1 ? 'Belohnung abholbereit' : 'Belohnungen abholbereit'}`
          : 'Live-Fortschritt aktiv',
      rewardPrefix: 'Belohnung',
      progressLabel: 'Fortschritt',
      claimCta: (reward) => `+${reward.toLocaleString()} Pkt einlösen`,
      claimedBadge: 'Eingelöst',
      inProgressBadge: 'Läuft',
      claimedToast: (reward) => `Belohnung erhalten! +${reward.toLocaleString()} Pkt gutgeschrieben.`,
      playQuizCta: 'Quiz spielen',
      openStoreCta: 'Zum Shop',
      describeMission: (mission, topicLabel) => {
        if (mission.kind === 'topic_correct') {
          return {
            title: `${topicLabel}-Profi`,
            description: `Beantworte ${mission.target} Fragen zum Thema ${topicLabel} richtig.`,
          };
        }
        if (mission.kind === 'complete_games') {
          return {
            title: `Tages-Marathon`,
            description: `Schließe ${mission.target} Runden mit je 15 Fragen ab.`,
          };
        }
        if (mission.kind === 'streak') {
          return {
            title: `Fehlerfreie Serie`,
            description: `Erreiche eine Serie von ${mission.target} richtigen Antworten in Folge.`,
          };
        }
        if (mission.kind === 'fast_answer') {
          return {
            title: `Blitzreaktion`,
            description: `Beantworte ${mission.target} Fragen in unter ${mission.maxSeconds ?? 5} Sekunden richtig.`,
          };
        }
        return {
          title: `Reiner Sieg`,
          description: `Gewinne eine 15-Fragen-Runde (8+ richtig) komplett ohne Joker.`,
        };
      },
    },
  },
  pt: {
    auth: {
      subtitle: 'Concurso interativo em 3D com voz masculina natural e classificação ao vivo.',
      tabRegister: 'Criar conta',
      tabLogin: 'Iniciar sessão',
      usernameLabel: 'Nome de utilizador',
      usernamePlaceholder: 'Ex. TiagoS',
      emailLabel: 'E-mail',
      emailPlaceholder: 'tu@exemplo.com',
      emailOrUserLabel: 'Utilizador ou e-mail',
      emailOrUserPlaceholder: 'TiagoS ou tu@exemplo.com',
      passwordLabel: 'Palavra-passe',
      passwordPlaceholder: 'Mínimo 4 caracteres',
      avatarLabel: 'Escolhe o teu avatar',
      createAccountCta: 'Criar conta e entrar',
      loginCta: 'Entrar',
      orDivider: 'ou continua num instante',
      googleCta: 'Continuar com o Google',
      googleModalTitle: 'Iniciar sessão com o Google',
      googleModalHint: 'Escolhe um perfil rápido ou introduz o teu nome e e-mail Google para entrar.',
      googleModePreviewBadge: 'Seletor rápido Google',
      googleModeFirebaseBadge: 'Firebase Auth ativo',
      googlePresetSectionLabel: 'Contas rápidas',
      googleCustomSectionLabel: 'Ou usa a tua conta Google',
      googleCustomNameLabel: 'Nome completo',
      googleCustomNamePlaceholder: 'Ex. Beatriz Costa',
      googleCustomEmailLabel: 'E-mail Google',
      googleCustomEmailPlaceholder: 'beatriz.costa@gmail.com',
      googleCustomSubmit: 'Entrar com esta conta',
      googleCustomErr: 'Introduz um nome (mín. 2 caracteres) e um e-mail válido.',
      googleGenerateInstant: 'Gerar perfil Google instantâneo',
      googleFirebaseLoading: 'A ligar ao Google...',
      googleFirebaseErr: 'Não foi possível iniciar sessão com o Google. Tenta novamente.',
      cancel: 'Cancelar',
      errValidation: 'Verifica os campos: nome (mín. 2), e-mail válido e palavra-passe (mín. 4).',
      errExists: 'Já existe uma conta registada com esse nome ou e-mail.',
      errCredentials: 'Utilizador ou palavra-passe incorretos.',
    },
    onboarding: {
      badge: 'Primeiro acesso · Ficha',
      title: 'Configura o teu Perfil',
      subtitle: 'Personaliza o nome visível, avatar 3D, idioma e bandeira antes de entrar no estúdio.',
      displayNameLabel: 'Nome visível / Nickname',
      displayNamePlaceholder: 'Ex. TiagoS',
      emailLabel: 'E-mail associado',
      avatarSectionLabel: 'Foto ou avatar estilizado 3D',
      useGooglePhoto: 'Usar foto do Google',
      choose3DAvatar: 'Escolher avatar 3D',
      languageLabel: 'Idioma preferido',
      countryLabel: 'País / Bandeira (no Ranking)',
      initialSummaryTitle: 'O teu ponto de partida',
      initialSummaryItems: '0 pontos · Nível 1 · Mochila pronta · 3 Missões Diárias novas',
      saveAndEnterCta: 'Guardar e Entrar',
      errDisplayName: 'Escreve um nome visível com pelo menos 2 caracteres.',
    },
    home: {
      navProfile: 'Perfil',
      navRanking: 'Ranking',
      navStore: 'Loja',
      navStartQuiz: 'Iniciar Quiz',
      tabModes: 'Modos de jogo',
      tabMissions: 'Missões Diárias',
      missionsReadyNotice: (count) =>
        `${count} ${count === 1 ? 'recompensa pronta' : 'recompensas prontas'} para reclamar`,
      levelLabel: (level) => `Nív. ${level}`,
      streakShort: (streak) => `Série ${streak}`,
      addStoreAria: 'Abrir Loja de Ajudas',
      missionsBannerClosest: 'Mais próxima',
      missionsBannerReady: 'Pronta a reclamar!',
      missionsBannerAllDone: '3/3 concluídas hoje!',
      missionsBannerOpenCta: 'Abrir Missões',
      welcomePrefix: 'Olá,',
      headline: 'Escolhe o teu modo de jogo no estúdio 3D',
      subheadline: 'Quatro experiências interativas com cenários 3D persistentes, voz masculina e classificação global.',
      pointsLabel: 'pts',
      modesSectionTitle: 'Arena 3D · Modos de jogo',
      playModeCta: 'JOGAR',
      modes: {
        classic: {
          title: 'Quiz Clássico 3D',
          desc: 'Escolhe idioma e tema livremente com temporizador de 10 segundos e voz ao vivo.',
          meta: 'Idioma e Tema · 10s',
          badge: 'POPULAR',
        },
        blitz: {
          title: 'Desafio Contrarrelógio',
          desc: 'Ritmo acelerado de 5 segundos por pergunta para maximizar o bónus de velocidade.',
          meta: 'Alta tensão · 5s',
          badge: 'DESAFIO 5S',
        },
        showcase: {
          title: 'Modo Demo Guiado',
          desc: 'Exibição automática com narração completa e transições cinematográficas de câmara.',
          meta: 'Automático · Demo',
          badge: 'DEMO AUTO',
        },
        mixed: {
          title: 'Maratona Aleatória',
          desc: 'Mistura dinâmica com perguntas dos 9 temas do estúdio para testar a tua cultura.',
          meta: '9 temas misturados · 10s',
          badge: '15 PERGUNTAS',
        },
      },
    },
    bottomNav: {
      home: 'Início',
      missions: 'Missões',
      store: 'Loja',
      ranking: 'Ranking',
    },
    profile: {
      title: 'Perfil do Jogador',
      subtitle: 'Personaliza a tua identidade no estúdio e consulta as tuas estatísticas.',
      backHome: 'Voltar ao Home',
      signOut: 'Terminar sessão',
      editSectionTitle: 'Editar perfil',
      displayNameLabel: 'Nome visível',
      avatarStyleLabel: 'Estilo de avatar 3D',
      useGooglePhotoLabel: 'Usar foto do Google',
      choose3DAvatarLabel: 'Usar avatar 3D',
      preferredLangLabel: 'Idioma preferido',
      countryLabel: 'País / Bandeira',
      saveButton: 'Guardar alterações',
      savedConfirmation: 'Perfil guardado',
      statsSectionTitle: 'Estatísticas acumuladas',
      totalPoints: 'Pontos totais',
      gamesPlayed: 'Partidas jogadas',
      correctAnswers: 'Acertos totais',
      accuracyRate: 'Precisão',
      bestStreak: 'Melhor série',
      favoriteTopics: 'Temas favoritos',
      noTopicsYet: 'Completa o teu primeiro quiz para veres os teus temas favoritos.',
      playsCount: (n) => `${n} ${n === 1 ? 'partida' : 'partidas'}`,
      dangerZoneTitle: 'Gestão de conta',
      dangerZoneDesc: 'Podes eliminar a tua conta permanentemente, incluindo pontos, ajudas e missões guardadas.',
      deleteAccountCta: 'Eliminar conta',
      deleteModalTitle: 'Eliminar a tua conta definitivamente?',
      deleteModalBody: 'O teu perfil, pontos acumulados, inventário de ajudas e histórico neste dispositivo serão apagados sem possibilidade de recuperação.',
      deleteConfirmCta: 'Sim, eliminar conta',
      deleteCancelCta: 'Cancelar',
    },
    ranking: {
      title: 'Classificação Global',
      subtitle: 'Atualizada automaticamente após cada quiz concluído.',
      backHome: 'Voltar ao Home',
      launchQuiz: 'Lançar outro Quiz',
      yourPosition: (rank, pts) => `A tua posição atual: #${rank} · ${pts} pts`,
      colRank: '#',
      colPlayer: 'Jogador',
      colGames: 'Partidas',
      colCorrect: 'Acertos',
      colPoints: 'Pontos',
      youBadge: 'Tu',
    },
    store: {
      title: 'Loja de Ajudas',
      subtitle: 'Troca os teus pontos acumulados por ajudas estratégicas para as rondas de 15 perguntas.',
      backHome: 'Voltar ao Home',
      launchQuiz: 'Jogar Quiz',
      balanceLabel: 'Saldo atual',
      totalOwnedLabel: 'Ajudas no inventário',
      ownedCount: (n) => `Em inventário: ${n}`,
      costUnit: 'pts',
      buyCta: 'Comprar',
      notEnoughCta: 'Pontos insuficientes',
      missingPoints: (missing) => `Faltam ${missing.toLocaleString()} pts`,
      readyToBuy: 'Pronto a comprar',
      boughtSuccess: (name) => `Comprado! +1 ${name} adicionado ao teu inventário.`,
      insufficientTitle: 'Pontos insuficientes',
      insufficientBody: (missing, itemName) =>
        `Faltam-te ${missing.toLocaleString()} pts para comprar «${itemName}». Joga rondas e conclui Missões Diárias para ganhar mais pontos.`,
      tipBanner: 'As ajudas de alto valor exigem dedicação: joga partidas e reclama Missões Diárias para as desbloquear.',
      items: {
        fifty_fifty: {
          name: '50 / 50',
          shortLabel: '50/50',
          description: 'Elimina e atenua de imediato 2 opções incorretas da pergunta atual.',
        },
        extra_time: {
          name: '+15s / Congelar Tempo',
          shortLabel: '+15s',
          description: 'Adiciona 15 segundos extra e congela o temporizador durante 4 segundos.',
        },
        double_points: {
          name: 'Pontos a Dobrar (x2)',
          shortLabel: 'x2 Pts',
          description: 'Duplica todos os pontos obtidos se acertares a pergunta em curso.',
        },
        skip_question: {
          name: 'Trocar Pergunta',
          shortLabel: 'Trocar',
          description: 'Substitui a pergunta atual por outra aleatória válida sem penalização.',
        },
        smart_hint: {
          name: 'Pista Inteligente',
          shortLabel: 'Pista',
          description: 'Mostra uma pista breve relacionada com a resposta sem revelar a solução.',
        },
      },
    },
    missions: {
      title: 'Missões Diárias',
      subtitle: 'Completa os 3 objetivos de hoje para ganhar pontos extra e desbloquear ajudas na Loja.',
      resetHint: (dateKey) => `Rotação diária · ${dateKey} · Reinicia automaticamente todos os dias`,
      completedSummary: (completed, total) => `${completed}/${total} concluídas`,
      readyCountLabel: (ready) =>
        ready > 0
          ? `${ready} ${ready === 1 ? 'pronta a reclamar' : 'prontas a reclamar'}`
          : 'Progresso atualizado em tempo real',
      rewardPrefix: 'Recompensa',
      progressLabel: 'Progresso',
      claimCta: (reward) => `Reclamar +${reward.toLocaleString()} pts`,
      claimedBadge: 'Reclamada',
      inProgressBadge: 'Em curso',
      claimedToast: (reward) => `Recompensa reclamada! +${reward.toLocaleString()} pts adicionados ao teu saldo.`,
      playQuizCta: 'Jogar Quiz agora',
      openStoreCta: 'Abrir Loja',
      describeMission: (mission, topicLabel) => {
        if (mission.kind === 'topic_correct') {
          return {
            title: `Mestre em ${topicLabel}`,
            description: `Responde corretamente a ${mission.target} perguntas do tema ${topicLabel}.`,
          };
        }
        if (mission.kind === 'complete_games') {
          return {
            title: `Maratona do dia`,
            description: `Completa ${mission.target} partidas de 15 perguntas.`,
          };
        }
        if (mission.kind === 'streak') {
          return {
            title: `Série imparável`,
            description: `Alcança uma série de ${mission.target} acertos seguidos sem falhar.`,
          };
        }
        if (mission.kind === 'fast_answer') {
          return {
            title: `Reflexos rápidos`,
            description: `Acerta ${mission.target} perguntas em menos de ${mission.maxSeconds ?? 5} segundos.`,
          };
        }
        return {
          title: `Vitória pura`,
          description: `Vence uma partida de 15 perguntas (8+ acertos) sem usar ajudas.`,
        };
      },
    },
  },
};
