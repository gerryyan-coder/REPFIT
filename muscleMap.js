(function () {
  window.REPFIT = window.REPFIT || {};

  const MUSCLE_DATA = {
    chest: {
      id: 'chest',
      nameEn: 'Chest',
      nameId: 'Dada (Chest)',
      view: 'front',
      trainedRecently: true,
      lastTrainedEn: 'Today',
      lastTrainedId: 'Hari ini',
      weeklyVolume: '2,450 kg',
      frequency: '2x / wk',
      recoveryStatusEn: 'Recovering — 42h left',
      recoveryStatusId: 'Pemulihan — 42 jam lagi',
      recoveryPct: 30,
      exercises: ['Incline DB Press', 'Flat Machine Press', 'Cable Flyes']
    },
    front_delts: {
      id: 'front_delts',
      nameEn: 'Front Delts',
      nameId: 'Bahu Depan',
      view: 'front',
      trainedRecently: true,
      lastTrainedEn: 'Today',
      lastTrainedId: 'Hari ini',
      weeklyVolume: '1,380 kg',
      frequency: '2x / wk',
      recoveryStatusEn: 'Recovering — 38h left',
      recoveryStatusId: 'Pemulihan — 38 jam lagi',
      recoveryPct: 36,
      exercises: ['Incline DB Press', 'Seated DB Shoulder Press']
    },
    triceps: {
      id: 'triceps',
      nameEn: 'Triceps',
      nameId: 'Trisep',
      view: 'back',
      trainedRecently: true,
      lastTrainedEn: 'Today',
      lastTrainedId: 'Hari ini',
      weeklyVolume: '1,640 kg',
      frequency: '2x / wk',
      recoveryStatusEn: 'Recovering — 36h left',
      recoveryStatusId: 'Pemulihan — 36 jam lagi',
      recoveryPct: 40,
      exercises: ['Overhead Rope Extension', 'Triceps Pushdown']
    },
    biceps: {
      id: 'biceps',
      nameEn: 'Biceps',
      nameId: 'Bisep',
      view: 'front',
      trainedRecently: false,
      lastTrainedEn: '2 days ago',
      lastTrainedId: '2 hari lalu',
      weeklyVolume: '1,220 kg',
      frequency: '2x / wk',
      recoveryStatusEn: 'Ready — 100% recovered',
      recoveryStatusId: 'Siap — Pulih 100%',
      recoveryPct: 100,
      exercises: ['Incline DB Curl', 'EZ-Bar Preacher Curl']
    },
    core: {
      id: 'core',
      nameEn: 'Abs / Core',
      nameId: 'Perut / Core',
      view: 'front',
      trainedRecently: false,
      lastTrainedEn: '3 days ago',
      lastTrainedId: '3 hari lalu',
      weeklyVolume: '960 kg',
      frequency: '3x / wk',
      recoveryStatusEn: 'Ready — 100% recovered',
      recoveryStatusId: 'Siap — Pulih 100%',
      recoveryPct: 100,
      exercises: ['Hanging Leg Raises', 'Cable Crunch']
    },
    quads: {
      id: 'quads',
      nameEn: 'Quads',
      nameId: 'Paha Depan (Quads)',
      view: 'front',
      trainedRecently: false,
      lastTrainedEn: '4 days ago',
      lastTrainedId: '4 hari lalu',
      weeklyVolume: '4,820 kg',
      frequency: '2x / wk',
      recoveryStatusEn: 'Ready — 100% recovered',
      recoveryStatusId: 'Siap — Pulih 100%',
      recoveryPct: 100,
      exercises: ['Barbell Back Squat', 'Leg Press 45°']
    },
    lats: {
      id: 'lats',
      nameEn: 'Back / Lats',
      nameId: 'Punggung / Lats',
      view: 'back',
      trainedRecently: false,
      lastTrainedEn: '2 days ago',
      lastTrainedId: '2 hari lalu',
      weeklyVolume: '3,680 kg',
      frequency: '2x / wk',
      recoveryStatusEn: 'Ready — 96% recovered',
      recoveryStatusId: 'Siap — Pulih 96%',
      recoveryPct: 96,
      exercises: ['Weighted Pull-ups', 'Seated Cable Row']
    },
    rear_delts: {
      id: 'rear_delts',
      nameEn: 'Side & Rear Delts',
      nameId: 'Bahu Samping & Belakang',
      view: 'back',
      trainedRecently: false,
      lastTrainedEn: '2 days ago',
      lastTrainedId: '2 hari lalu',
      weeklyVolume: '1,140 kg',
      frequency: '2x / wk',
      recoveryStatusEn: 'Ready — 98% recovered',
      recoveryStatusId: 'Siap — Pulih 98%',
      recoveryPct: 98,
      exercises: ['Face Pulls', 'DB Lateral Raises']
    },
    hamstrings: {
      id: 'hamstrings',
      nameEn: 'Hamstrings',
      nameId: 'Hamstring',
      view: 'back',
      trainedRecently: false,
      lastTrainedEn: '4 days ago',
      lastTrainedId: '4 hari lalu',
      weeklyVolume: '2,940 kg',
      frequency: '2x / wk',
      recoveryStatusEn: 'Ready — 100% recovered',
      recoveryStatusId: 'Siap — Pulih 100%',
      recoveryPct: 100,
      exercises: ['Romanian Deadlift', 'Seated Leg Curl']
    },
    calves: {
      id: 'calves',
      nameEn: 'Calves',
      nameId: 'Betis',
      view: 'back',
      trainedRecently: false,
      lastTrainedEn: '4 days ago',
      lastTrainedId: '4 hari lalu',
      weeklyVolume: '1,820 kg',
      frequency: '2x / wk',
      recoveryStatusEn: 'Ready — 100% recovered',
      recoveryStatusId: 'Siap — Pulih 100%',
      recoveryPct: 100,
      exercises: ['Standing Calf Raise']
    }
  };

  function getLocalizedMuscle(id, lang) {
    const m = MUSCLE_DATA[id] || MUSCLE_DATA.chest;
    const isEn = lang === 'en';
    return {
      ...m,
      name: isEn ? m.nameEn : m.nameId,
      lastTrained: isEn ? m.lastTrainedEn : m.lastTrainedId,
      recoveryStatus: isEn ? m.recoveryStatusEn : m.recoveryStatusId
    };
  }

  function getFill(muscleId) {
    const m = MUSCLE_DATA[muscleId];
    if (!m) return 'var(--rf-muscle-ready)';
    return m.trainedRecently ? 'rgba(165, 214, 94, 0.36)' : 'var(--rf-muscle-ready)';
  }

  function getStroke(muscleId, selectedId) {
    if (muscleId === selectedId) return '#A5D65E';
    const m = MUSCLE_DATA[muscleId];
    return m && m.trainedRecently ? 'rgba(165, 214, 94, 0.78)' : 'var(--rf-muscle-stroke)';
  }

  function renderFrontSvg(selectedId) {
    return `
      <svg viewBox="0 0 210 340" class="w-full max-w-[165px] mx-auto select-none">
        <g fill="var(--rf-muscle-base)" stroke="var(--rf-muscle-stroke)" stroke-width="1">
          <circle cx="105" cy="28" r="16"/>
          <path d="M95 44 L115 44 L119 56 L91 56 Z"/>
          <path d="M62 62 Q105 50 148 62 L156 124 L138 164 L145 245 L139 318 L118 318 L112 204 L98 204 L92 318 L71 318 L65 245 L72 164 L54 124 Z"/>
        </g>
        <g class="muscle-region ${selectedId === 'front_delts' ? 'is-selected' : ''}" data-muscle="front_delts"
           fill="${getFill('front_delts')}" stroke="${getStroke('front_delts', selectedId)}" stroke-width="1.3">
          <path d="M52 66 Q66 56 76 66 L73 88 Q57 90 48 80 Z"/>
          <path d="M158 66 Q144 56 134 66 L137 88 Q153 90 162 80 Z"/>
        </g>
        <g class="muscle-region ${selectedId === 'chest' ? 'is-selected' : ''}" data-muscle="chest"
           fill="${getFill('chest')}" stroke="${getStroke('chest', selectedId)}" stroke-width="1.4">
          <path d="M76 66 Q90 62 103 70 L103 102 Q84 106 72 92 Z"/>
          <path d="M134 66 Q120 62 107 70 L107 102 Q126 106 138 92 Z"/>
        </g>
        <g class="muscle-region ${selectedId === 'biceps' ? 'is-selected' : ''}" data-muscle="biceps"
           fill="${getFill('biceps')}" stroke="${getStroke('biceps', selectedId)}" stroke-width="1.3">
          <path d="M47 84 L64 90 L61 128 L44 124 Z"/>
          <path d="M163 84 L146 90 L149 128 L166 124 Z"/>
        </g>
        <g class="muscle-region ${selectedId === 'core' ? 'is-selected' : ''}" data-muscle="core"
           fill="${getFill('core')}" stroke="${getStroke('core', selectedId)}" stroke-width="1.3">
          <rect x="88" y="106" width="15" height="14" rx="4"/>
          <rect x="107" y="106" width="15" height="14" rx="4"/>
          <rect x="89" y="123" width="14" height="14" rx="4"/>
          <rect x="107" y="123" width="14" height="14" rx="4"/>
          <rect x="90" y="140" width="13" height="16" rx="4"/>
          <rect x="107" y="140" width="13" height="16" rx="4"/>
        </g>
        <g class="muscle-region ${selectedId === 'quads' ? 'is-selected' : ''}" data-muscle="quads"
           fill="${getFill('quads')}" stroke="${getStroke('quads', selectedId)}" stroke-width="1.3">
          <path d="M72 174 Q88 172 101 186 L97 248 Q80 252 70 236 Z"/>
          <path d="M138 174 Q122 172 109 186 L113 248 Q130 252 140 236 Z"/>
        </g>
        <g class="muscle-region ${selectedId === 'calves' ? 'is-selected' : ''}" data-muscle="calves"
           fill="${getFill('calves')}" stroke="${getStroke('calves', selectedId)}" stroke-width="1.2">
          <path d="M72 258 Q85 256 93 266 L89 310 L74 310 Z"/>
          <path d="M138 258 Q125 256 117 266 L121 310 L136 310 Z"/>
        </g>
      </svg>
    `;
  }

  function renderBackSvg(selectedId) {
    return `
      <svg viewBox="0 0 210 340" class="w-full max-w-[165px] mx-auto select-none">
        <g fill="var(--rf-muscle-base)" stroke="var(--rf-muscle-stroke)" stroke-width="1">
          <circle cx="105" cy="28" r="16"/>
          <path d="M93 44 L117 44 L120 56 L90 56 Z"/>
          <path d="M60 62 Q105 50 150 62 L156 124 L138 164 L145 245 L139 318 L118 318 L112 204 L98 204 L92 318 L71 318 L65 245 L72 164 L54 124 Z"/>
        </g>
        <g class="muscle-region ${selectedId === 'rear_delts' ? 'is-selected' : ''}" data-muscle="rear_delts"
           fill="${getFill('rear_delts')}" stroke="${getStroke('rear_delts', selectedId)}" stroke-width="1.3">
          <path d="M88 54 L105 48 L122 54 L136 68 L105 84 L74 68 Z"/>
          <path d="M52 66 Q64 58 74 68 L70 86 Q56 88 48 78 Z"/>
          <path d="M158 66 Q146 58 136 68 L140 86 Q154 88 162 78 Z"/>
        </g>
        <g class="muscle-region ${selectedId === 'lats' ? 'is-selected' : ''}" data-muscle="lats"
           fill="${getFill('lats')}" stroke="${getStroke('lats', selectedId)}" stroke-width="1.3">
          <path d="M74 74 L102 88 L98 138 L74 124 Z"/>
          <path d="M136 74 L108 88 L112 138 L136 124 Z"/>
        </g>
        <g class="muscle-region ${selectedId === 'triceps' ? 'is-selected' : ''}" data-muscle="triceps"
           fill="${getFill('triceps')}" stroke="${getStroke('triceps', selectedId)}" stroke-width="1.3">
          <path d="M47 84 L64 90 L60 128 L43 124 Z"/>
          <path d="M163 84 L146 90 L150 128 L167 124 Z"/>
        </g>
        <g class="muscle-region ${selectedId === 'hamstrings' ? 'is-selected' : ''}" data-muscle="hamstrings"
           fill="${getFill('hamstrings')}" stroke="${getStroke('hamstrings', selectedId)}" stroke-width="1.3">
          <path d="M72 184 Q88 188 101 190 L96 248 Q80 250 70 238 Z"/>
          <path d="M138 184 Q122 188 109 190 L114 248 Q130 250 140 238 Z"/>
        </g>
        <g class="muscle-region ${selectedId === 'calves' ? 'is-selected' : ''}" data-muscle="calves"
           fill="${getFill('calves')}" stroke="${getStroke('calves', selectedId)}" stroke-width="1.3">
          <path d="M71 254 Q85 248 95 262 L89 310 L74 310 Z"/>
          <path d="M139 254 Q125 248 115 262 L121 310 L136 310 Z"/>
        </g>
      </svg>
    `;
  }

  window.REPFIT.MuscleMap = {
    MUSCLE_DATA,
    getLocalizedMuscle,
    renderFrontSvg,
    renderBackSvg
  };
})();
