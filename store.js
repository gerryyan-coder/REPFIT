(function () {
  window.REPFIT = window.REPFIT || {};

  const STORAGE_KEY = 'repfit_platform_v1';
  const SESSION_KEY = 'repfit_active_session_v1';
  const PREFS_KEY = 'repfit_prefs_v1';
  const LEGACY_STORAGE_KEY = 'reptrack_platform_v1';
  const LEGACY_SESSION_KEY = 'reptrack_active_session_v1';

  // Generate clean dark/neutral SVG illustrations for physique comparison & check-in sample photos
  function makePhysiqueSvg(weekLabel, shoulderScale, chestDepth, waistWidth, toneHex, badgeBg) {
    const svg = `
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 260 320">
        <defs>
          <linearGradient id="bgGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#1A1A1A"/>
            <stop offset="100%" stop-color="#101110"/>
          </linearGradient>
        </defs>
        <rect width="260" height="320" fill="url(#bgGrad)"/>
        <g opacity="0.12" stroke="#F5F5F5" stroke-width="0.6">
          <line x1="0" y1="80" x2="260" y2="80"/>
          <line x1="0" y1="160" x2="260" y2="160"/>
          <line x1="0" y1="240" x2="260" y2="240"/>
          <line x1="130" y1="0" x2="130" y2="320"/>
        </g>
        <circle cx="130" cy="54" r="20" fill="#252725" stroke="rgba(245,245,245,0.14)" stroke-width="1.2"/>
        <rect x="119" y="72" width="22" height="16" rx="6" fill="#252725"/>
        <path d="M ${130 - shoulderScale} 94 Q 130 82 ${130 + shoulderScale} 94 L ${130 + shoulderScale + 10} 152 Q ${130 + waistWidth + 8} 158 ${130 + waistWidth} 198 L ${130 + waistWidth + 6} 234 L ${130 - waistWidth - 6} 234 L ${130 - waistWidth} 198 Q ${130 - waistWidth - 8} 158 ${130 - shoulderScale - 10} 152 Z"
              fill="#272927" stroke="${toneHex}" stroke-opacity="0.55" stroke-width="1.5"/>
        <path d="M ${130 - shoulderScale} 96 Q ${130 - shoulderScale - 20} 134 ${130 - shoulderScale - 14} 196 L ${130 - shoulderScale - 2} 196 Q ${130 - shoulderScale + 2} 146 ${130 - shoulderScale + 6} 112 Z" fill="#222422"/>
        <path d="M ${130 + shoulderScale} 96 Q ${130 + shoulderScale + 20} 134 ${130 + shoulderScale + 14} 196 L ${130 + shoulderScale + 2} 196 Q ${130 + shoulderScale - 2} 146 ${130 + shoulderScale - 6} 112 Z" fill="#222422"/>
        <path d="M ${130 - chestDepth} 114 Q 130 124 ${130 + chestDepth} 114" fill="none" stroke="${toneHex}" stroke-opacity="0.6" stroke-width="1.8" stroke-linecap="round"/>
        <path d="M 116 144 Q 130 148 144 144 M 117 162 Q 130 166 143 162 M 119 180 Q 130 184 141 180" fill="none" stroke="${toneHex}" stroke-opacity="0.38" stroke-width="1.4" stroke-linecap="round"/>
        <path d="M ${130 - waistWidth - 6} 226 L ${130 + waistWidth + 6} 226 L ${130 + waistWidth + 10} 274 L 135 274 L 130 248 L 125 274 L ${130 - waistWidth - 10} 274 Z" fill="#161716"/>
        <rect x="14" y="14" width="116" height="24" rx="12" fill="${badgeBg}" stroke="${toneHex}" stroke-opacity="0.5"/>
        <text x="72" y="30" text-anchor="middle" fill="${toneHex}" font-family="Inter, sans-serif" font-size="10.5" font-weight="700">${weekLabel}</text>
      </svg>`;
    return 'data:image/svg+xml;utf8,' + encodeURIComponent(svg);
  }

  function makeSamplePosePhoto(poseLabel) {
    const svg = `
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 180 220">
        <rect width="180" height="220" fill="#1A1A1A"/>
        <circle cx="90" cy="48" r="16" fill="#262826" stroke="#A5D65E" stroke-opacity="0.45"/>
        <path d="M48 78 Q90 66 132 78 L124 148 L56 148 Z" fill="#262826" stroke="#A5D65E" stroke-opacity="0.5"/>
        <rect x="60" y="148" width="60" height="50" rx="8" fill="#1E201E"/>
        <rect x="14" y="14" width="78" height="22" rx="11" fill="#101110" stroke="#A5D65E" stroke-opacity="0.5"/>
        <text x="53" y="29" text-anchor="middle" fill="#A5D65E" font-family="Inter, sans-serif" font-size="10" font-weight="700">${poseLabel}</text>
        <text x="90" y="208" text-anchor="middle" fill="#8B8F94" font-family="Inter, sans-serif" font-size="9">Demo Sample</text>
      </svg>`;
    return 'data:image/svg+xml;utf8,' + encodeURIComponent(svg);
  }

  const SAMPLE_PHOTOS = {
    week1: makePhysiqueSvg('WEEK 1 • 72.8 KG', 46, 26, 36, '#8B8F94', '#1A1A1A'),
    week6: makePhysiqueSvg('WEEK 6 • 76.5 KG', 55, 34, 31, '#A5D65E', '#171E11'),
    frontSample: makeSamplePosePhoto('FRONT'),
    sideSample: makeSamplePosePhoto('SIDE'),
    backSample: makeSamplePosePhoto('BACK')
  };

  function getUpcomingDates(days = 5) {
    const list = [];
    const base = new Date();
    for (let i = 0; i < days; i++) {
      const d = new Date(base.getTime() + i * 86400000);
      list.push(d.toISOString().slice(0, 10));
    }
    return list;
  }

  function createDefaultPtConfig(isDemoBima) {
    const upcoming = getUpcomingDates(5);
    if (isDemoBima) {
      return {
        isSampleDemoConfig: true,
        services: ['1-on-1 Personal Training', 'Online Coaching', 'Fitness Consultation'],
        locations: ['coach_gym', 'client_home', 'client_gym', 'outdoor', 'online'],
        coachGymName: 'REPFIT Studio Senopati',
        coachGymAddress: 'Jl. Senopati No. 48, Jakarta Selatan',
        homeVisitCoverage: 'Jakarta Selatan & Jakarta Pusat',
        durations: [45, 60, 90],
        prices: {
          coach_gym: 200000,
          client_home: 300000,
          client_gym: 225000,
          outdoor: 200000,
          online: 100000
        },
        travelFeeHomeVisit: 50000,
        packages: [
          { location: 'coach_gym', sessions: 5, price: 900000 },
          { location: 'coach_gym', sessions: 10, price: 1700000 },
          { location: 'client_home', sessions: 5, price: 1400000 },
          { location: 'online', sessions: 5, price: 450000 }
        ],
        availableDates: upcoming,
        availableSlots: ['07:00', '09:00', '11:00', '15:00', '17:30', '19:00'],
        cancellationPolicy: 'Gratis reschedule atau batal hingga 12 jam sebelum sesi dimulai.'
      };
    }
    // Newly registered Coach has transparent unconfigured pricing until configured in Settings
    return {
      isSampleDemoConfig: false,
      services: ['1-on-1 Personal Training', 'Online Coaching'],
      locations: ['online'],
      coachGymName: '',
      coachGymAddress: '',
      homeVisitCoverage: '',
      durations: [60],
      prices: {},
      travelFeeHomeVisit: 0,
      packages: [],
      availableDates: upcoming,
      availableSlots: ['09:00', '11:00', '16:00', '18:00'],
      cancellationPolicy: ''
    };
  }

  function createDefaultPrograms() {
    return [
      {
        id: 'prog_hypertrophy_4d',
        coachId: 'u_bima',
        name: 'Lean Hypertrophy — 4-Day Upper/Lower',
        goal: 'Hypertrophy & Strength',
        durationWeeks: 8,
        status: 'Active',
        assignedClientIds: ['u_raka'],
        days: [
          {
            id: 'day_1',
            name: 'Day 1 — Chest & Triceps',
            focus: 'Upper Push Hypertrophy',
            estMinutes: 55,
            exercises: [
              {
                id: 'ex1',
                name: 'Incline DB Press',
                muscleGroup: 'Chest',
                equipment: 'Dumbbells & Incline Bench',
                sets: 4,
                reps: '8–10',
                targetWeight: 34,
                restSec: 90,
                tempo: '3-1-1-0',
                rpe: '8',
                instructions: 'Set bench to 30°. Keep scapulae retracted and lower dumbbells under 3-second control.'
              },
              {
                id: 'ex2',
                name: 'Flat Machine Chest Press',
                muscleGroup: 'Chest',
                equipment: 'Chest Press Machine',
                sets: 3,
                reps: '10–12',
                targetWeight: 70,
                restSec: 90,
                tempo: '2-0-1-0',
                rpe: '8',
                instructions: 'Drive smoothly through mid-chest without locking elbows aggressively at the top.'
              },
              {
                id: 'ex3',
                name: 'Cable Flyes (Mid-Chest)',
                muscleGroup: 'Chest',
                equipment: 'Dual Cable Pulley',
                sets: 3,
                reps: '12–15',
                targetWeight: 17.5,
                restSec: 60,
                tempo: '2-1-1-1',
                rpe: '9',
                instructions: 'Maintain soft elbow bend and squeeze hands together across sternum.'
              },
              {
                id: 'ex4',
                name: 'Overhead Rope Triceps Ext.',
                muscleGroup: 'Triceps',
                equipment: 'Cable Rope',
                sets: 3,
                reps: '12',
                targetWeight: 25,
                restSec: 60,
                tempo: '2-1-1-0',
                rpe: '8.5',
                instructions: 'Keep upper arms stationary beside ears to maximize long-head triceps stretch.'
              }
            ]
          },
          {
            id: 'day_2',
            name: 'Day 2 — Back & Biceps',
            focus: 'Upper Pull Hypertrophy',
            estMinutes: 55,
            exercises: [
              {
                id: 'ex_b1',
                name: 'Weighted Pull-ups',
                muscleGroup: 'Back / Lats',
                equipment: 'Pull-up Bar & Dip Belt',
                sets: 4,
                reps: '6–8',
                targetWeight: 20,
                restSec: 120,
                tempo: '2-1-1-0',
                rpe: '8.5',
                instructions: 'Pull chest toward bar while driving elbows down toward hips.'
              },
              {
                id: 'ex_b2',
                name: 'Seated Cable Row',
                muscleGroup: 'Back / Lats',
                equipment: 'Cable Row',
                sets: 4,
                reps: '10–12',
                targetWeight: 65,
                restSec: 90,
                tempo: '2-1-1-1',
                rpe: '8',
                instructions: 'Keep torso steady and pause 1 second at mid-rib contraction.'
              },
              {
                id: 'ex_b3',
                name: 'Incline DB Curl',
                muscleGroup: 'Biceps',
                equipment: 'Dumbbells',
                sets: 3,
                reps: '10–12',
                targetWeight: 16,
                restSec: 60,
                tempo: '3-0-1-0',
                rpe: '8.5',
                instructions: 'Keep elbows pinned behind torso to emphasize biceps stretch.'
              }
            ]
          },
          {
            id: 'day_3',
            name: 'Day 3 — Lower Body Strength',
            focus: 'Quads, Hamstrings & Calves',
            estMinutes: 60,
            exercises: [
              {
                id: 'ex_l1',
                name: 'Barbell Back Squat',
                muscleGroup: 'Quads',
                equipment: 'Barbell & Rack',
                sets: 4,
                reps: '5–6',
                targetWeight: 110,
                restSec: 150,
                tempo: '3-1-1-0',
                rpe: '8.5',
                instructions: 'Brace core 360°, break at hips and knees together to full parallel depth.'
              },
              {
                id: 'ex_l2',
                name: 'Romanian Deadlift',
                muscleGroup: 'Hamstrings',
                equipment: 'Barbell',
                sets: 4,
                reps: '8',
                targetWeight: 105,
                restSec: 120,
                tempo: '3-1-1-0',
                rpe: '8',
                instructions: 'Push hips back with neutral spine until hamstrings reach full tension.'
              },
              {
                id: 'ex_l3',
                name: 'Standing Calf Raise',
                muscleGroup: 'Calves',
                equipment: 'Calf Machine',
                sets: 3,
                reps: '15',
                targetWeight: 80,
                restSec: 60,
                tempo: '2-2-1-1',
                rpe: '9',
                instructions: 'Pause 2 seconds at the bottom stretch on every rep.'
              }
            ]
          }
        ]
      }
    ];
  }

  function buildWorkoutFromDay(day, adjustedByCoach = false, targetNote = '') {
    return {
      programDayId: day.id,
      title: day.name,
      focus: day.focus || 'Strength & Hypertrophy',
      estMinutes: day.estMinutes || 50,
      targetNote: targetNote || 'Progressive overload: track all working sets cleanly',
      adjustedByCoach: adjustedByCoach,
      exercises: (day.exercises || []).map((ex) => {
        const numSets = Number(ex.sets) || 3;
        const defaultReps = parseInt(String(ex.reps || '10').replace(/[^0-9]/g, ''), 10) || 10;
        const setsArr = [];
        for (let i = 0; i < numSets; i++) {
          setsArr.push({
            id: `${ex.id}_s${i + 1}`,
            weight: Number(ex.targetWeight) || 20,
            reps: defaultReps,
            done: false
          });
        }
        return {
          id: ex.id,
          name: ex.name,
          muscleGroup: ex.muscleGroup || 'General',
          equipment: ex.equipment || 'Standard',
          target: `${numSets} × ${ex.reps || 10} reps • ${ex.targetWeight || 0} kg`,
          restSec: Number(ex.restSec) || 90,
          instructions: ex.instructions || '',
          prevPerformance: `${ex.targetWeight || 0} kg × ${defaultReps} reps`,
          sets: setsArr
        };
      })
    };
  }

  function createDefaultClientProfile(id, name, email, isRaka, opts = {}) {
    const coachId = opts.coachId !== undefined ? opts.coachId : isRaka ? 'u_bima' : null;
    const coachName = opts.coachName || 'Coach Bima';
    const curW = isRaka ? 76.5 : Number(opts.currentWeight || 70.0);
    const startW = isRaka ? 72.0 : Number((curW - 2.0).toFixed(1));
    const targetW = isRaka ? 80.0 : Number(opts.targetWeight || 75.0);
    const progPct = isRaka
      ? 72
      : Math.min(95, Math.max(15, Math.round(((curW - startW) / Math.max(1, targetW - startW)) * 100)));

    const defaultDay = createDefaultPrograms()[0].days[0];
    const starterWorkout = buildWorkoutFromDay(defaultDay, isRaka, isRaka ? 'Progressive overload: +2 kg on Incline DB Press' : 'Week 1 baseline calibration');
    if (isRaka) {
      starterWorkout.exercises[0].sets[0].done = true;
      starterWorkout.exercises[0].sets[1].done = true;
      starterWorkout.exercises[1].sets[0].done = true;
    }

    return {
      userId: id,
      coachId: coachId,
      name: name,
      email: email,
      isDemoSample: isRaka,
      adherenceScore: isRaka ? 94 : 0,
      goal: {
        currentWeight: curW,
        startWeight: startW,
        targetWeight: targetW,
        progressPct: isRaka ? progPct : 0,
        label: 'Lean Hypertrophy',
        weeklyTargetSessions: 4
      },
      progressByTimeframe: isRaka
        ? {
            '1W': {
              weightSeries: [
                { label: 'Mon', value: 76.1 },
                { label: 'Tue', value: 76.2 },
                { label: 'Wed', value: 76.3 },
                { label: 'Thu', value: 76.2 },
                { label: 'Fri', value: 76.4 },
                { label: 'Sat', value: 76.5 },
                { label: 'Sun', value: 76.5 }
              ],
              strengthSeries: {
                labels: ['Mon', 'Wed', 'Fri', 'Sun'],
                inclineDb: [32, 32, 34, 34],
                squat1rm: [120, 122.5, 122.5, 125]
              },
              weeklyVolume: [
                { label: 'Mon', kg: 4850, sessions: 1 },
                { label: 'Tue', kg: 3920, sessions: 1 },
                { label: 'Thu', kg: 7400, sessions: 1 },
                { label: 'Sat', kg: 5120, sessions: 1 }
              ],
              frequencyAvg: '4 sessions / wk',
              totalTonnage: '21,290 kg'
            },
            '1M': {
              weightSeries: [
                { label: 'Wk 1', value: 75.2 },
                { label: 'Wk 2', value: 75.6 },
                { label: 'Wk 3', value: 76.0 },
                { label: 'Wk 4', value: 76.5 }
              ],
              strengthSeries: {
                labels: ['Wk 1', 'Wk 2', 'Wk 3', 'Wk 4'],
                inclineDb: [30, 32, 32, 34],
                squat1rm: [115, 117.5, 122.5, 125]
              },
              weeklyVolume: [
                { label: 'Wk 1', kg: 17800, sessions: 4 },
                { label: 'Wk 2', kg: 19150, sessions: 4 },
                { label: 'Wk 3', kg: 20400, sessions: 5 },
                { label: 'Wk 4', kg: 21290, sessions: 4 }
              ],
              frequencyAvg: '4.3 sessions / wk',
              totalTonnage: '78,640 kg'
            },
            '3M': {
              weightSeries: [
                { label: 'Sep', value: 73.1 },
                { label: 'Oct W1', value: 74.0 },
                { label: 'Oct W3', value: 74.8 },
                { label: 'Nov W1', value: 75.4 },
                { label: 'Nov W2', value: 75.9 },
                { label: 'Now', value: 76.5 }
              ],
              strengthSeries: {
                labels: ['Sep', 'Oct W1', 'Oct W3', 'Nov W1', 'Nov W2', 'Now'],
                inclineDb: [26, 28, 30, 32, 32, 34],
                squat1rm: [105, 110, 112.5, 117.5, 122.5, 125]
              },
              weeklyVolume: [
                { label: 'Sep', kg: 62000, sessions: 15 },
                { label: 'Oct', kg: 74500, sessions: 17 },
                { label: 'Nov', kg: 78640, sessions: 17 }
              ],
              frequencyAvg: '4.1 sessions / wk',
              totalTonnage: '215,140 kg'
            },
            '6M': {
              weightSeries: [
                { label: 'Jun', value: 71.4 },
                { label: 'Jul', value: 72.1 },
                { label: 'Aug', value: 72.9 },
                { label: 'Sep', value: 73.8 },
                { label: 'Oct', value: 75.0 },
                { label: 'Nov', value: 76.5 }
              ],
              strengthSeries: {
                labels: ['Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov'],
                inclineDb: [22, 24, 26, 28, 32, 34],
                squat1rm: [95, 100, 107.5, 112.5, 120, 125]
              },
              weeklyVolume: [
                { label: 'Jun', kg: 52000, sessions: 14 },
                { label: 'Jul', kg: 58400, sessions: 15 },
                { label: 'Aug', kg: 64200, sessions: 16 },
                { label: 'Sep', kg: 69100, sessions: 17 },
                { label: 'Oct', kg: 74500, sessions: 18 },
                { label: 'Nov', kg: 78640, sessions: 17 }
              ],
              frequencyAvg: '4.2 sessions / wk',
              totalTonnage: '396,840 kg'
            },
            ALL: {
              weightSeries: [
                { label: 'May', value: 70.8 },
                { label: 'Jul', value: 72.1 },
                { label: 'Sep', value: 73.8 },
                { label: 'Oct', value: 75.0 },
                { label: 'Nov', value: 76.5 }
              ],
              strengthSeries: {
                labels: ['May', 'Jul', 'Sep', 'Oct', 'Nov'],
                inclineDb: [20, 24, 28, 32, 34],
                squat1rm: [90, 100, 112.5, 120, 125]
              },
              weeklyVolume: [
                { label: 'Q2', kg: 112000, sessions: 30 },
                { label: 'Q3', kg: 191700, sessions: 48 },
                { label: 'Q4', kg: 153140, sessions: 35 }
              ],
              frequencyAvg: '4.1 sessions / wk',
              totalTonnage: '456,840 kg'
            }
          }
        : null,
      prs: isRaka
        ? [
            { exercise: 'Incline DB Press', record: '34 kg × 8 reps', date: '2026-11-27' },
            { exercise: 'Barbell Back Squat', record: '125 kg × 1 rep (1RM)', date: '2026-11-23' },
            { exercise: 'Weighted Pull-ups', record: '+20 kg × 6 reps', date: '2026-11-25' },
            { exercise: 'Romanian Deadlift', record: '115 kg × 8 reps', date: '2026-11-16' }
          ]
        : [],
      measurements: isRaka
        ? [
            { date: '2026-11-27', label: 'Week 6', weight: 76.5, bodyFat: 13.8, chest: 104, waist: 79, arms: 38.5, thighs: 59, shoulders: 121 },
            { date: '2026-11-20', label: 'Week 5', weight: 76.0, bodyFat: 14.0, chest: 103.5, waist: 79.5, arms: 38.2, thighs: 58.6, shoulders: 120.5 },
            { date: '2026-11-13', label: 'Week 4', weight: 75.5, bodyFat: 14.1, chest: 103.0, waist: 80.0, arms: 38.0, thighs: 58.2, shoulders: 120.0 },
            { date: '2026-11-06', label: 'Week 3', weight: 74.9, bodyFat: 14.3, chest: 102.2, waist: 80.5, arms: 37.7, thighs: 57.8, shoulders: 119.5 },
            { date: '2026-10-30', label: 'Week 2', weight: 74.2, bodyFat: 14.6, chest: 101.5, waist: 81.0, arms: 37.4, thighs: 57.4, shoulders: 119.0 },
            { date: '2026-10-23', label: 'Week 1', weight: 73.4, bodyFat: 14.9, chest: 100.8, waist: 81.8, arms: 37.0, thighs: 57.0, shoulders: 118.2 }
          ]
        : [{ date: new Date().toISOString().slice(0, 10), label: 'Baseline', weight: curW, bodyFat: null, chest: null, waist: null, arms: null, thighs: null, shoulders: null }],
      todayWorkout: starterWorkout,
      workoutHistory: isRaka
        ? [
            {
              id: 'wh1',
              date: '2026-11-27',
              dayNum: 27,
              source: 'program',
              environment: 'Gym',
              title: 'Day 1 — Chest & Triceps',
              durationMin: 54,
              totalSets: 19,
              volumeKg: 4850,
              prBadge: '1 PR',
              exercises: [
                { name: 'Incline DB Press', summary: '4 × 34 kg (10, 9, 8, 8)' },
                { name: 'Flat Machine Chest Press', summary: '4 × 70 kg (12, 11, 10, 10)' },
                { name: 'Cable Flyes', summary: '4 × 17.5 kg (14, 14, 13, 12)' },
                { name: 'Overhead Rope Triceps Ext.', summary: '4 × 25 kg (12, 12, 11, 10)' }
              ]
            },
            {
              id: 'wh2',
              date: '2026-11-25',
              dayNum: 25,
              source: 'program',
              environment: 'Gym',
              title: 'Day 2 — Back & Biceps',
              durationMin: 58,
              totalSets: 20,
              volumeKg: 5120,
              prBadge: null,
              exercises: [
                { name: 'Weighted Pull-ups', summary: '4 × +20 kg (6, 6, 5, 5)' },
                { name: 'Seated Cable Row', summary: '4 × 65 kg (10, 10, 9, 9)' },
                { name: 'Incline DB Curl', summary: '4 × 16 kg (10, 10, 9, 9)' }
              ]
            },
            {
              id: 'wh3',
              date: '2026-11-23',
              dayNum: 23,
              source: 'program',
              environment: 'Gym',
              title: 'Day 3 — Lower Body Strength',
              durationMin: 62,
              totalSets: 18,
              volumeKg: 7400,
              prBadge: '1 PR',
              exercises: [
                { name: 'Barbell Back Squat', summary: '4 × 110 kg (125 kg 1RM)' },
                { name: 'Romanian Deadlift', summary: '4 × 105 kg (8, 8, 8, 7)' },
                { name: 'Standing Calf Raise', summary: '3 × 80 kg (15, 15, 14)' }
              ]
            }
          ]
        : [],
      checkin: {
        weekLabel: isRaka ? 'Week 6 Check-in' : 'Week 1 Check-in',
        status: 'Ready to Submit',
        weight: curW,
        metrics: {
          workoutAdherence: isRaka ? 9 : 8,
          nutritionAdherence: isRaka ? 8 : 8,
          sleepQuality: isRaka ? 8 : 7,
          energyLevel: isRaka ? 9 : 8,
          stressLevel: isRaka ? 3 : 4
        },
        photos: isRaka
          ? { front: SAMPLE_PHOTOS.frontSample, side: SAMPLE_PHOTOS.sideSample, back: SAMPLE_PHOTOS.backSample }
          : { front: null, side: null, back: null },
        notes: isRaka
          ? 'Incline DB Press felt locked in today—hit 34 kg for 10 clean reps on set 1! Sleep averaged 7.5 hrs.'
          : '',
        submittedAt: isRaka ? 'Ready for Week 6 review' : 'Not submitted yet',
        coachFeedbackNote: isRaka
          ? 'Great execution on Day 1! Incline DB Press bumped to 34 kg cleanly. Keep protein consistent and add +2.5 kg on Squat next session.'
          : ''
      },
      programUpdate: {
        title: isRaka ? 'Day 1 weights adjusted' : 'Starter program ready',
        updatedAt: 'Today, 14:20',
        details: isRaka
          ? [
              'Incline DB Press: Target bumped from 32 kg → 34 kg (4 × 8–10)',
              'Flat Machine Chest Press: Added +10 reps total weekly volume target',
              'Overhead Rope Ext.: Controlled 2-sec eccentric emphasis'
            ]
          : ['Day 1 baseline calibration ready']
      },
      coachNotes: isRaka ? 'Responds well to 3-second eccentric tempo on incline pressing. Monitor left shoulder fatigue.' : '',
      notificationPrefs: {
        workoutReminders: true,
        bookingUpdates: true,
        coachMessages: true,
        checkinReminders: true
      },
      unreadByClient: 0,
      unreadByCoach: 0,
      messages: coachId
        ? [
            {
              id: 'm1',
              sender: 'coach',
              senderName: coachName,
              text: isRaka
                ? 'Solid Week 5 momentum, Raka! I bumped Day 1 Incline DB Press to 34 kg based on last week.'
                : `Welcome to REPFIT, ${name.split(' ')[0]}! Your starter program is ready whenever you want to begin.`,
              time: '09:15'
            },
            ...(isRaka
              ? [
                  {
                    id: 'm2',
                    sender: 'client',
                    senderName: name.split(' ')[0],
                    text: 'Thanks Coach! Hit 34 kg × 10 on my top set today. Felt strong and stable.',
                    time: '16:40'
                  }
                ]
              : [])
          ]
        : []
    };
  }

  function createInitialState() {
    const users = [
      {
        id: 'u_raka',
        name: 'Raka Pratama',
        email: 'raka@repfit.id',
        legacyEmails: ['raka@reptrack.id'],
        password: 'raka123',
        role: 'client',
        createdAt: '2026-10-20T08:00:00Z'
      },
      {
        id: 'u_bima',
        name: 'Coach Bima',
        email: 'bima@repfit.id',
        legacyEmails: ['bima@reptrack.id'],
        password: 'bima123',
        role: 'coach',
        specialty: 'Certified Strength & Hypertrophy Coach',
        ptConfig: createDefaultPtConfig(true),
        createdAt: '2026-10-01T08:00:00Z'
      }
    ];

    return {
      schemaVersion: 2,
      users: users,
      relationships: [
        {
          id: 'rel_raka_bima',
          clientId: 'u_raka',
          coachId: 'u_bima',
          status: 'Active',
          createdAt: '2026-10-20T08:00:00Z'
        }
      ],
      programs: createDefaultPrograms(),
      bookings: [
        {
          id: 'bk_demo_1',
          clientId: 'u_raka',
          coachId: 'u_bima',
          sessionType: '1-on-1 Personal Training',
          locationType: 'coach_gym',
          locationDetails: {
            gymName: 'REPFIT Studio Senopati',
            address: 'Jl. Senopati No. 48, Jakarta Selatan',
            notes: 'Form check & upper body progression'
          },
          durationMin: 60,
          date: '2026-11-28',
          time: '09:00',
          price: 200000,
          travelFee: 0,
          totalCost: 200000,
          cancellationPolicy: 'Gratis reschedule atau batal hingga 12 jam sebelum sesi dimulai.',
          status: 'Confirmed',
          rescheduleProposal: null,
          createdAt: '2026-11-26T10:00:00Z'
        }
      ],
      selectedCoachClientId: 'u_raka',
      clients: {
        u_raka: createDefaultClientProfile('u_raka', 'Raka Pratama', 'raka@repfit.id', true, { coachId: 'u_bima', coachName: 'Coach Bima' })
      }
    };
  }

  function migrateFromLegacyIfNeeded() {
    try {
      const legacyRaw = localStorage.getItem(LEGACY_STORAGE_KEY);
      if (!legacyRaw) return null;
      const legacy = JSON.parse(legacyRaw);
      if (!legacy || !legacy.users || !legacy.clients) return null;

      const fresh = createInitialState();
      const migratedUsers = legacy.users.map((u) => {
        if (u.role === 'coach') {
          return {
            ...u,
            ptConfig: u.ptConfig || createDefaultPtConfig(u.id === 'u_bima')
          };
        }
        return u;
      });

      const migratedClients = {};
      const migratedRels = [];
      Object.keys(legacy.clients).forEach((cid) => {
        const oldC = legacy.clients[cid];
        const base = createDefaultClientProfile(cid, oldC.name, oldC.email, cid === 'u_raka', {
          coachId: oldC.coachId || 'u_bima'
        });
        migratedClients[cid] = {
          ...base,
          ...oldC,
          coachId: oldC.coachId !== undefined ? oldC.coachId : 'u_bima',
          measurements: Array.isArray(oldC.measurements) && oldC.measurements.length ? oldC.measurements : base.measurements,
          workoutHistory: Array.isArray(oldC.workoutHistory) ? oldC.workoutHistory.map((w) => ({ source: 'program', environment: 'Gym', ...w })) : base.workoutHistory,
          messages: Array.isArray(oldC.messages) ? oldC.messages : base.messages,
          checkin: oldC.checkin || base.checkin,
          coachNotes: oldC.coachNotes || base.coachNotes,
          notificationPrefs: oldC.notificationPrefs || base.notificationPrefs
        };
        if (migratedClients[cid].coachId) {
          migratedRels.push({
            id: `rel_${cid}_${migratedClients[cid].coachId}`,
            clientId: cid,
            coachId: migratedClients[cid].coachId,
            status: 'Active',
            createdAt: new Date().toISOString()
          });
        }
      });

      fresh.users = migratedUsers;
      fresh.clients = migratedClients;
      fresh.relationships = migratedRels.length ? migratedRels : fresh.relationships;
      fresh.selectedCoachClientId = legacy.selectedCoachClientId || fresh.selectedCoachClientId;

      const legacySession = localStorage.getItem(LEGACY_SESSION_KEY);
      if (legacySession && !localStorage.getItem(SESSION_KEY)) {
        localStorage.setItem(SESSION_KEY, legacySession);
      }

      return fresh;
    } catch (err) {
      console.warn('Legacy migration skipped:', err);
      return null;
    }
  }

  let state = null;
  const listeners = new Set();

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && parsed.users && parsed.clients) {
          // Ensure schema defaults
          parsed.relationships = parsed.relationships || [];
          parsed.programs = parsed.programs || createDefaultPrograms();
          parsed.bookings = parsed.bookings || [];
          parsed.users = parsed.users.map((u) =>
            u.role === 'coach' ? { ...u, ptConfig: u.ptConfig || createDefaultPtConfig(u.id === 'u_bima') } : u
          );
          return parsed;
        }
      }
    } catch (err) {
      console.warn('Failed to parse REPFIT state:', err);
    }

    const migrated = migrateFromLegacyIfNeeded();
    const initial = migrated || createInitialState();
    saveState(initial, false);
    return initial;
  }

  function saveState(nextState, emit = true) {
    state = nextState;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (err) {
      console.warn('Failed to persist REPFIT state:', err);
    }
    if (emit) notify();
  }

  function notify() {
    listeners.forEach((fn) => {
      try {
        fn(state);
      } catch (e) {
        console.error(e);
      }
    });
  }

  function getState() {
    if (!state) state = loadState();
    return state;
  }

  function updateState(mutator) {
    const current = getState();
    const draft = JSON.parse(JSON.stringify(current));
    mutator(draft);
    saveState(draft, true);
    return draft;
  }

    // Koneksi database Program Pribadi
  async function getPersonalProgramConnection(userId) {
    // Akun demo tetap menggunakan penyimpanan lokal
    if (userId === 'u_raka' || userId === 'u_bima') {
      return null;
    }

    const client = window.supabaseClient;

    if (!client || !client.auth) {
      throw new Error('Koneksi Supabase belum tersedia.');
    }

    const { data, error } = await client.auth.getUser();

    if (error) throw error;

    if (!data.user || data.user.id !== userId) {
      throw new Error('Sesi pengguna tidak valid.');
    }

    return client;
  }

    // Membaca Program Pribadi dari Supabase
  async function loadPersonalPrograms(userId) {
    const client = await getPersonalProgramConnection(userId);

    // Akun demo tetap menggunakan data lokal
    if (!client) {
      return null;
    }

    const { data, error } = await client
      .from('workout_programs')
      .select('id, title, program_data, created_at')
      .eq('client_id', userId)
      .is('coach_id', null)
      .order('created_at', { ascending: true });

    if (error) throw error;

    return data || [];
  }

    // Menyimpan Program Pribadi ke Supabase
  async function savePersonalProgram(userId, program, isActive = false) {
    const client = await getPersonalProgramConnection(userId);

    if (!client) return null;

    const payload = {
      client_id: userId,
      coach_id: null,
      title: program.name,
      program_data: {
        ...program,
        isActive: isActive
      }
    };

    const { data, error } = await client
      .from('workout_programs')
      .insert(payload)
      .select('id, title, program_data, created_at')
      .single();

    if (error) throw error;

    return data;
  }

    // Mengedit Program Pribadi di Supabase
  async function updatePersonalProgram(userId, databaseId, program, isActive = false) {
    const client = await getPersonalProgramConnection(userId);

    if (!client) return null;

    const { data, error } = await client
      .from('workout_programs')
      .update({
        title: program.name,
        program_data: {
          ...program,
          isActive: isActive
        }
      })
      .eq('id', databaseId)
      .eq('client_id', userId)
      .is('coach_id', null)
      .select('id, title, program_data, created_at')
      .single();

    if (error) throw error;

    return data;
  }

    // Menghapus Program Pribadi dari Supabase
  async function deletePersonalProgram(userId, databaseId) {
    const client = await getPersonalProgramConnection(userId);

    if (!client) return null;

    const { data, error } = await client
      .from('workout_programs')
      .delete()
      .eq('id', databaseId)
      .eq('client_id', userId)
      .is('coach_id', null)
      .select('id')
      .single();

    if (error) throw error;

    return data;
  }

    // Mengubah data Supabase menjadi format Program Pribadi REPFIT
  function mapPersonalProgram(row) {
    return {
      ...row.program_data,
      id: row.program_data.id || row.id,
      name: row.title,
      databaseId: row.id,
      days: row.program_data.days || []
    };
  }

  // Sinkronisasi Program Pribadi dari Supabase
  async function syncWorkoutHistory(userId) {
    const client = await getPersonalProgramConnection(userId);
    if (!client) return;

    const rows = [];

    for (let offset = 0; ; offset += 500) {
      const { data, error } = await client
        .from('workout_logs')
        .select('*')
        .eq('client_id', userId)
        .not('session_id', 'is', null)
        .order('performed_at', { ascending: false })
        .order('id', { ascending: true })
        .range(offset, offset + 499);

      if (error) throw error;
      rows.push(...data);
      if (data.length < 500) break;
    }

    const sessions = new Map();

    for (const row of rows) {
      const key = row.session_id;

      if (!sessions.has(key)) {
        const date = new Date(row.performed_at);

        sessions.set(key, {
          id: key,
          databaseSessionId: key,
          date: date.toISOString().slice(0, 10),
          dayNum: date.getDate(),
          source: row.source || 'program',
          environment: row.environment || 'Gym',
          title: row.session_title || 'Workout',
          durationMin: Number(row.duration_min || 0),
          totalSets: 0,
          volumeKg: 0,
          prBadge: null,
          exercises: []
        });
      }

      const session = sessions.get(key);
      const sets = Array.isArray(row.set_details)
        ? row.set_details : [];

      session.totalSets += Number(row.sets || 0);
      session.volumeKg += Number(row.volume_kg || 0);

      session.exercises.push({
        name: row.exercise_name,
        summary: sets.map(x =>
          `${x.weight} kg × ${x.reps} reps`
        ).join(' • ')
      });
    }

    if (getCurrentUser()?.id !== userId) return;

    updateState(draft => {
      const profile = draft.clients[userId];
      if (!profile) return;

      const local = (profile.workoutHistory || [])
        .filter(w => !w.databaseSessionId);

      profile.workoutHistory = [
        ...sessions.values(),
        ...local
      ].sort((a, b) => b.date.localeCompare(a.date));
    });

    return [...sessions.values()];
  }

  async function syncPersonalPrograms(userId) {
    if (userId === 'u_raka' || userId === 'u_bima') {
      return;
    }

    const rows = await loadPersonalPrograms(userId);

    if (rows === null) return;

    // Pastikan pengguna belum berganti akun
    if (getCurrentUser()?.id !== userId) return;

    const programs = rows.map(mapPersonalProgram);
    const active = programs.find(p => p.isActive === true);

    updateState((draft) => {
      const profile = draft.clients[userId];

      if (!profile) return;

      // Pertahankan program lokal yang belum dimigrasikan
      const localPrograms = (profile.customPrograms || [])
        .filter(p => !p.databaseId)
        .filter(p => !programs.some(remote => remote.id === p.id));

      profile.customPrograms = [
        ...programs,
        ...localPrograms
      ];

      const previousActive = localPrograms.find(
        p => p.id === profile.activeCustomProgramId
      );

      profile.activeCustomProgramId =
        active?.id || previousActive?.id || null;
    });

    return programs;
  }

    // Menyimpan perubahan Program Pribadi
  async function persistPersonalProgramChanges(userId, before, after) {
    const previous = before.customPrograms || [];
    const current = after.customPrograms || [];

    const savedPrograms = [];

    for (const program of current) {
      const old = previous.find(p => p.id === program.id);
      const isActive = after.activeCustomProgramId === program.id;
      const wasActive = before.activeCustomProgramId === program.id;

      const payload = { ...program };
      delete payload.databaseId;
      delete payload.isActive;

      let saved;

      if (!program.databaseId) {
        saved = await savePersonalProgram(
          userId, payload, isActive
        );
      } else if (
        JSON.stringify(old) !== JSON.stringify(program) ||
        isActive !== wasActive
      ) {
        saved = await updatePersonalProgram(
          userId, program.databaseId, payload, isActive
        );
      }

      savedPrograms.push(
        saved ? mapPersonalProgram(saved) : program
      );
    }

    for (const old of previous) {
      if (
        old.databaseId &&
        !current.some(p => p.id === old.id)
      ) {
        await deletePersonalProgram(
          userId, old.databaseId
        );
      }
    }

    return savedPrograms;
  }

  function getPreferences() {
    try {
      const raw = localStorage.getItem(PREFS_KEY);
      if (raw) {
        const p = JSON.parse(raw);
        return {
          theme: p.theme || 'dark',
          lang: p.lang || 'id',
          liquidGlass: p.liquidGlass !== false
        };
      }
    } catch (e) {}
    return { theme: 'dark', lang: 'id', liquidGlass: true };
  }

  function setPreferences(patch) {
    const next = { ...getPreferences(), ...patch };
    localStorage.setItem(PREFS_KEY, JSON.stringify(next));
    if (window.REPFIT.Theme && typeof window.REPFIT.Theme.apply === 'function') {
      window.REPFIT.Theme.apply(next.theme, next.liquidGlass !== false);
    }
    notify();
    return next;
  }

  function getSession() {
    try {
      const raw = localStorage.getItem(SESSION_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch (error) {
      console.error('REPFIT: Gagal membaca sesi login:', error);
      localStorage.removeItem(SESSION_KEY);
      return null;
    }
  }

    function setSession(user) {
    if (!user) {
      localStorage.removeItem(SESSION_KEY);

      // Akhiri sesi Supabase juga saat pengguna logout dari aplikasi.
      const client = window.supabaseClient;
      if (client && client.auth) {
        client.auth.signOut().catch((error) => {
          console.error('REPFIT: Gagal mengakhiri sesi Supabase:', error);
        });
      }

      notify();
      return;
    }

    const normalizedUser = {
      id: user.id,
      name: user.name || user.full_name || 'REPFIT User',
      email: user.email || '',
      role: user.role || 'client',
      createdAt: user.createdAt || user.created_at || new Date().toISOString()
    };

    localStorage.setItem(SESSION_KEY, JSON.stringify(normalizedUser));

    updateState((draft) => {
      const index = draft.users.findIndex(
        (u) => u.id === normalizedUser.id
      );

      if (index >= 0) {
        draft.users[index] = {
          ...draft.users[index],
          ...normalizedUser
        };
      } else {
        draft.users.push({
          ...normalizedUser,
          ...(normalizedUser.role === 'coach'
            ? { ptConfig: createDefaultPtConfig(false) }
            : {})
        });
      }
    });
  }

  function getCurrentUser() {
    const sess = getSession();
    if (!sess) return null;

    return getState().users.find((u) => u.id === sess.id) || null;
  }

  // Mengembalikan sesi login Supabase ketika aplikasi dibuka ulang
    // Mengembalikan sesi login Supabase ketika aplikasi dibuka ulang
  async function restoreSupabaseSession() {
    try {
      const client = window.supabaseClient;

      if (!client || !client.auth) {
        console.error('REPFIT: Supabase Client belum tersedia.');
        return null;
      }

      const { data: sessionData, error: sessionError } =
        await client.auth.getSession();

      if (sessionError) throw sessionError;

      const authUser = sessionData.session?.user;

      // Tidak menghapus sesi demo apabila tidak ada sesi Supabase.
      if (!authUser) return null;

      let { data: profile, error: profileError } = await client
        .from('profiles')
        .select('id, full_name, email, role, created_at')
        .eq('id', authUser.id)
        .maybeSingle();

      if (profileError) throw profileError;

      // Buat profil client jika belum tersedia.
      if (!profile) {
        const { data: createdProfile, error: insertError } = await client
          .from('profiles')
          .insert({
            id: authUser.id,
            full_name:
              authUser.user_metadata?.full_name ||
              authUser.email ||
              'REPFIT User',
            email: authUser.email || '',
            role: 'client'
          })
          .select('id, full_name, email, role, created_at')
          .single();

        if (insertError) throw insertError;
        profile = createdProfile;
      }

      const user = {
        id: profile.id,
        name: profile.full_name || authUser.email || 'REPFIT User',
        email: profile.email || authUser.email || '',
        role: profile.role || 'client',
        createdAt:
          profile.created_at ||
          authUser.created_at ||
          new Date().toISOString()
      };

      setSession(user);

      if (user.role === 'client') {
        ensureClientProfile(user);
      }

      console.log('REPFIT: Sesi Supabase berhasil dipulihkan.');
      return user;
    } catch (error) {
      console.error('REPFIT: Gagal memulihkan sesi Supabase:', error);
      return null;
    }
  }

  function ensureClientProfile(user) {
    const s = getState();
    if (!s.clients[user.id]) {
      updateState((draft) => {
        draft.clients[user.id] = createDefaultClientProfile(user.id, user.name, user.email, false, { coachId: null });
      });
    }
    return getState().clients[user.id];
  }

  function getCoaches() {
    return getState().users.filter((u) => u.role === 'coach');
  }

  function getRelationship(clientId, coachId) {
    const s = getState();
    return (s.relationships || []).find((r) => r.clientId === clientId && (!coachId || r.coachId === coachId)) || null;
  }

  function getClientCoach(profile) {
    if (!profile || !profile.coachId) return null;
    const coaches = getCoaches();
    return coaches.find((c) => c.id === profile.coachId) || null;
  }

  // Strict authorization scoping: Coaches only see clients with an active/pending/paused relationship to them
  function getAssignedClientsForCoach(coachId) {
    const s = getState();
    const rels = (s.relationships || []).filter((r) => r.coachId === coachId && r.status !== 'Ended');
    const allowedIds = new Set(rels.map((r) => r.clientId));
    return s.users
      .filter((u) => u.role === 'client' && (allowedIds.has(u.id) || (s.clients[u.id] && s.clients[u.id].coachId === coachId)))
      .map((u) => ({
        user: u,
        profile: s.clients[u.id] || createDefaultClientProfile(u.id, u.name, u.email, false),
        relationship: rels.find((r) => r.clientId === u.id) || { id: 'rel_' + u.id, clientId: u.id, coachId, status: 'Active' }
      }));
  }

  function isSlotBooked(coachId, date, time, excludeBookingId = null) {
    const s = getState();
    return (s.bookings || []).some(
      (b) =>
        b.coachId === coachId &&
        b.date === date &&
        b.time === time &&
        b.id !== excludeBookingId &&
        (b.status === 'Pending' || b.status === 'Confirmed' || b.status === 'Rescheduled')
    );
  }

  function resetDemoData() {
    const fresh = createInitialState();
    localStorage.removeItem(SESSION_KEY);
    saveState(fresh, true);
  }

  function formatNowTime() {
    const d = new Date();
    return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
  }

  function showToast(message, tone = 'accent') {
    const root = document.getElementById('toast-root');
    if (!root) return;
    const el = document.createElement('div');
    const dotBg = tone === 'danger' ? 'var(--rf-danger)' : tone === 'warn' ? 'var(--rf-warn)' : 'var(--rf-accent)';
    el.className = 'pointer-events-auto rf-glass-toast px-4 py-2.5 flex items-center gap-2.5 text-xs font-medium rf-animate-in max-w-sm';
    el.style.borderColor = dotBg;
    el.innerHTML = `<span class="w-2 h-2 rounded-full shrink-0" style="background:${dotBg};box-shadow:0 0 8px ${dotBg}"></span><span class="rf-text leading-snug">${escapeHtml(message)}</span>`;
    root.appendChild(el);
    setTimeout(() => {
      el.style.opacity = '0';
      el.style.transform = 'translateY(-4px)';
      el.style.transition = 'all 0.18s ease';
      setTimeout(() => el.remove(), 200);
    }, 3200);
  }

  function escapeHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  window.addEventListener('storage', (e) => {
    if (e.key === STORAGE_KEY || e.key === SESSION_KEY || e.key === PREFS_KEY) {
      state = loadState();
      if (e.key === PREFS_KEY && window.REPFIT.Theme) {
        const p = getPreferences();
        window.REPFIT.Theme.apply(p.theme, p.liquidGlass !== false);
      }
      notify();
    }
  });

  window.REPFIT.Store = {
    SAMPLE_PHOTOS,
    getState,
    updateState,
    getPersonalProgramConnection,
    loadPersonalPrograms,
    savePersonalProgram,
    updatePersonalProgram,
    deletePersonalProgram,
    mapPersonalProgram,
    syncPersonalPrograms,
    syncWorkoutHistory,
    persistPersonalProgramChanges,
    getPreferences,
    setPreferences,
    getSession,
    setSession,
    getCurrentUser,
    restoreSupabaseSession,
    ensureClientProfile,
    createDefaultClientProfile,
    createDefaultPtConfig,
    buildWorkoutFromDay,
    getCoaches,
    getRelationship,
    getClientCoach,
    getAssignedClientsForCoach,
    isSlotBooked,
    resetDemoData,
    formatNowTime,
    showToast,
    escapeHtml,
    subscribe(fn) {
      listeners.add(fn);
      return () => listeners.delete(fn);
    }
  };
})();
