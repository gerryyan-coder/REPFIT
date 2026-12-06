(function () {
  window.REPFIT = window.REPFIT || {};

  const ui = {
    nav: 'home', // 'home' | 'training' | 'progress' | 'coach' | 'profile'
    trainingTab: 'program', // 'program' | 'independent' | 'history'
    activeWorkoutSession: null, // null | { source: 'program'|'independent', environment, title, exercises, currentExIdx, startedAt, finishedSummary }
    indEnv: 'home', // 'home' | 'gym' | 'outdoor' | 'other'
    indEquip: 'bodyweight', // 'bodyweight' | 'dumbbells' | 'barbell' | 'bands'
    progressTab: 'overview', // 'overview' | 'body' | 'strength' | 'muscles'
    period: '1M', // '1W' | '1M' | '3M' | '6M' | 'ALL'
    bodyChartMetric: 'weight',
    compareMode: 'slider',
    compareSliderPct: 50,
    compareToggleSide: 'after',
    selectedMuscle: 'chest',
    muscleViewMode: 'both',
    selectedHistoryDay: null,
    expandedWorkoutId: 'wh1',
    coachView: 'overview', // 'overview' | 'chat' | 'booking' | 'checkin'
    bookingStep: 1,
    bookingDraft: {
      sessionType: '',
      locationType: '',
      durationMin: 60,
      date: '',
      time: '',
      address: '',
      gymName: '',
      notes: ''
    },
    restTimerSeconds: 90,
    restTimerRunning: false,
    restTimerInterval: null,
    showAddMeasurementModal: false,
    showInstructionsExId: null,
    prevDockRect: null
  };

  function getGreeting(t) {
    const h = new Date().getHours();
    if (h < 12) return t('greetingMorning');
    if (h < 17) return t('greetingAfternoon');
    return t('greetingEvening');
  }

  function navSvg(id) {
    const map = {
      home: `<svg class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M3 10.5L12 3l9 7.5V20a1 1 0 01-1 1h-5v-6H9v6H4a1 1 0 01-1-1v-9.5z"/></svg>`,
      training: `<svg class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M6.5 6.5v11M17.5 6.5v11M3.5 9v6M20.5 9v6M6.5 12h11"/></svg>`,
      progress: `<svg class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M4 19h16M7 15l4-4 3 3 5-6"/></svg>`,
      coach: `<svg class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z"/></svg>`,
      profile: `<svg class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24"><circle cx="12" cy="8" r="4"/><path stroke-linecap="round" d="M4 20c0-3.5 3.6-6 8-6s8 2.5 8 6"/></svg>`
    };
    return map[id] || '';
  }

  function bookingStatusBadge(status, t) {
    const map = {
      Pending: { cls: 'rf-badge-warn', label: t('bookingPending') },
      Confirmed: { cls: 'rf-badge-accent', label: t('bookingConfirmed') },
      Rejected: { cls: 'rf-badge-danger', label: t('bookingRejected') },
      Rescheduled: { cls: 'rf-badge-info', label: t('bookingRescheduled') },
      Completed: { cls: 'rf-badge-neutral', label: t('bookingCompleted') },
      Cancelled: { cls: 'rf-badge-neutral', label: t('bookingCancelled') }
    };
    const item = map[status] || { cls: 'rf-badge-neutral', label: status };
    return `<span class="rf-badge ${item.cls}">${item.label}</span>`;
  }

  function locationLabel(locType, t) {
    const map = {
      coach_gym: t('locCoachGym'),
      client_home: t('locClientHome'),
      client_gym: t('locClientGym'),
      outdoor: t('locOutdoor'),
      online: t('locOnline')
    };
    return map[locType] || locType;
  }

  function generateIndependentExercises(env, equip) {
    const db = {
      bodyweight: [
        { id: 'ind_1', name: 'Push-ups', muscleGroup: 'Chest', equipment: 'Bodyweight', target: '3 × 12–15 reps • 0 kg', restSec: 60, instructions: 'Keep core braced and lower chest near floor.', sets: [{ id: 'is1', weight: 0, reps: 15, done: false }, { id: 'is2', weight: 0, reps: 14, done: false }, { id: 'is3', weight: 0, reps: 12, done: false }] },
        { id: 'ind_2', name: 'Bulgarian Split Squat', muscleGroup: 'Quads', equipment: 'Bodyweight', target: '3 × 12/leg • 0 kg', restSec: 75, instructions: 'Rear foot elevated, drop back knee softly.', sets: [{ id: 'is4', weight: 0, reps: 12, done: false }, { id: 'is5', weight: 0, reps: 12, done: false }, { id: 'is6', weight: 0, reps: 12, done: false }] },
        { id: 'ind_3', name: 'Plank Shoulder Taps', muscleGroup: 'Core', equipment: 'Bodyweight', target: '3 × 20 taps • 0 kg', restSec: 45, instructions: 'Minimize hip sway while tapping opposite shoulder.', sets: [{ id: 'is7', weight: 0, reps: 20, done: false }, { id: 'is8', weight: 0, reps: 20, done: false }, { id: 'is9', weight: 0, reps: 20, done: false }] }
      ],
      dumbbells: [
        { id: 'ind_d1', name: 'Dumbbell Floor / Bench Press', muscleGroup: 'Chest', equipment: 'Dumbbells', target: '3 × 10–12 reps • 20 kg', restSec: 90, instructions: 'Lower elbows at 45° angle, press smoothly.', sets: [{ id: 'ds1', weight: 20, reps: 12, done: false }, { id: 'ds2', weight: 20, reps: 10, done: false }, { id: 'ds3', weight: 20, reps: 10, done: false }] },
        { id: 'ind_d2', name: 'One-Arm Dumbbell Row', muscleGroup: 'Back', equipment: 'Dumbbells', target: '3 × 12 reps • 22 kg', restSec: 75, instructions: 'Pull dumbbell toward hip pocket with flat back.', sets: [{ id: 'ds4', weight: 22, reps: 12, done: false }, { id: 'ds5', weight: 22, reps: 12, done: false }, { id: 'ds6', weight: 22, reps: 12, done: false }] },
        { id: 'ind_d3', name: 'Goblet Squat', muscleGroup: 'Quads', equipment: 'Dumbbells', target: '3 × 12 reps • 24 kg', restSec: 90, instructions: 'Hold dumbbell at chest height, sit between knees.', sets: [{ id: 'ds7', weight: 24, reps: 12, done: false }, { id: 'ds8', weight: 24, reps: 12, done: false }, { id: 'ds9', weight: 24, reps: 12, done: false }] }
      ],
      barbell: [
        { id: 'ind_b1', name: 'Barbell Bench Press', muscleGroup: 'Chest', equipment: 'Barbell', target: '3 × 8 reps • 65 kg', restSec: 120, instructions: 'Control descent to mid-chest and drive feet into floor.', sets: [{ id: 'bs1', weight: 65, reps: 8, done: false }, { id: 'bs2', weight: 65, reps: 8, done: false }, { id: 'bs3', weight: 65, reps: 8, done: false }] },
        { id: 'ind_b2', name: 'Barbell Row', muscleGroup: 'Back', equipment: 'Barbell', target: '3 × 8–10 reps • 60 kg', restSec: 90, instructions: 'Hinge at hips with braced spine and row to lower ribs.', sets: [{ id: 'bs4', weight: 60, reps: 10, done: false }, { id: 'bs5', weight: 60, reps: 9, done: false }, { id: 'bs6', weight: 60, reps: 8, done: false }] },
        { id: 'ind_b3', name: 'Barbell Back Squat', muscleGroup: 'Quads', equipment: 'Barbell', target: '3 × 6 reps • 95 kg', restSec: 150, instructions: 'Brace core and descend to parallel.', sets: [{ id: 'bs7', weight: 95, reps: 6, done: false }, { id: 'bs8', weight: 95, reps: 6, done: false }, { id: 'bs9', weight: 95, reps: 6, done: false }] }
      ],
      bands: [
        { id: 'ind_r1', name: 'Banded Chest Press', muscleGroup: 'Chest', equipment: 'Resistance Band', target: '3 × 15 reps • 10 kg eq.', restSec: 60, instructions: 'Anchor band securely behind torso and press forward.', sets: [{ id: 'rs1', weight: 10, reps: 15, done: false }, { id: 'rs2', weight: 10, reps: 15, done: false }, { id: 'rs3', weight: 10, reps: 15, done: false }] },
        { id: 'ind_r2', name: 'Banded Seated Row', muscleGroup: 'Back', equipment: 'Resistance Band', target: '3 × 15 reps • 12 kg eq.', restSec: 60, instructions: 'Squeeze shoulder blades together at peak contraction.', sets: [{ id: 'rs4', weight: 12, reps: 15, done: false }, { id: 'rs5', weight: 12, reps: 15, done: false }, { id: 'rs6', weight: 12, reps: 15, done: false }] }
      ]
    };
    return JSON.parse(JSON.stringify(db[equip] || db.bodyweight));
  }

  // -------------------- HOME SCREEN --------------------

  function renderHome(user, profile) {
    const Store = window.REPFIT.Store;
    const I18n = window.REPFIT.I18n;
    const t = I18n.t;
    const esc = Store.escapeHtml;
    const state = Store.getState();

    const firstName = user.name.split(' ')[0];
    const todayFormatted = I18n.formatDate(new Date().toISOString().slice(0, 10));
    const w = profile.todayWorkout;
    const doneSets = w.exercises.reduce((acc, ex) => acc + ex.sets.filter((s) => s.done).length, 0);
    const totalSets = w.exercises.reduce((acc, ex) => acc + ex.sets.length, 0);

    const weeklyTarget = profile.goal.weeklyTargetSessions || 4;
    const completedThisWeek = Math.min(weeklyTarget, profile.workoutHistory.slice(0, weeklyTarget).length);
    const remainingThisWeek = Math.max(0, weeklyTarget - completedThisWeek);
    const weeklyPct = Math.round((completedThisWeek / weeklyTarget) * 100);

    const coach = Store.getClientCoach(profile);
    const myBookings = (state.bookings || []).filter(
      (b) => b.clientId === user.id && (b.status === 'Confirmed' || b.status === 'Pending' || b.status === 'Rescheduled')
    );
    const nextBooking = myBookings[0] || null;
    const latestWeight = profile.measurements[0] ? profile.measurements[0].weight : profile.goal.currentWeight;
    const prevWeight = profile.measurements[1] ? profile.measurements[1].weight : null;
    const weightDelta = prevWeight !== null ? (latestWeight - prevWeight).toFixed(1) : null;
    const latestPR = profile.prs[0] || null;

    return `
      <div class="space-y-5 rf-animate-in">
        <!-- Greeting -->
        <div class="flex flex-wrap items-end justify-between gap-2">
          <div>
            <p class="text-xs rf-text-muted">${esc(todayFormatted)}</p>
            <h1 class="text-2xl font-bold rf-text tracking-tight mt-0.5">${getGreeting(t)}, ${esc(firstName)}</h1>
          </div>
          ${
            profile.unreadByClient > 0
              ? `<button type="button" data-open-chat class="rf-badge rf-badge-accent">${profile.unreadByClient} ${t('unreadMessages')}</button>`
              : ''
          }
        </div>

        <!-- Primary Action: Today's Workout -->
        <div class="rf-card p-5 sm:p-6">
          <div class="flex flex-wrap items-center justify-between gap-2 mb-3">
            <span class="rf-badge rf-badge-accent">${t('todaysWorkout')}</span>
            <span class="text-xs rf-text-muted rf-tabular">${w.exercises.length} ${t('exercisesCount')} • ${t('estDuration')} ${w.estMinutes || 50} ${t('minutes')}</span>
          </div>
          <h2 class="text-xl font-semibold rf-text">${esc(w.title)}</h2>
          <p class="text-sm rf-text-secondary mt-1">${esc(w.focus || w.targetNote)}</p>
          <div class="mt-4 flex flex-wrap items-center gap-3">
            <button type="button" id="btn-home-start-workout" class="rf-btn-primary px-5 py-2.5 text-sm">
              ${doneSets > 0 ? `${t('resumeWorkout')} (${doneSets}/${totalSets})` : t('startWorkout')}
            </button>
            <button type="button" data-go-nav="training" data-training-tab="independent" class="rf-btn-secondary px-4 py-2.5 text-sm">
              ${t('independentTitle')}
            </button>
          </div>
        </div>

        <!-- Weekly Activity & Progress Overview (Compact 2-col on desktop) -->
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <!-- Weekly Activity -->
          <div class="rf-card p-5">
            <div class="flex items-center justify-between mb-3">
              <h3 class="text-sm font-semibold rf-text">${t('weeklyActivity')}</h3>
              <span class="text-xs font-semibold rf-text-accent rf-tabular">${completedThisWeek}/${weeklyTarget} ${t('sessions')}</span>
            </div>
            <div class="h-2 w-full rounded-full overflow-hidden mb-3" style="background:var(--rf-surface-subtle)">
              <div class="h-full rounded-full transition-all duration-300" style="width:${weeklyPct}%;background:var(--rf-accent)"></div>
            </div>
            <div class="flex items-center justify-between text-xs rf-text-muted">
              <span>${t('remainingWorkouts')}: <strong class="rf-text rf-tabular">${remainingThisWeek}</strong></span>
              <span>${t('consistencyLabel')}: <strong class="rf-text rf-tabular">${profile.adherenceScore}%</strong></span>
            </div>
          </div>

          <!-- Progress Overview (Real data only) -->
          <div class="rf-card p-5">
            <div class="flex items-center justify-between mb-3">
              <h3 class="text-sm font-semibold rf-text">${t('progressOverview')}</h3>
              <button type="button" data-go-nav="progress" class="text-xs font-semibold rf-text-accent hover:underline">${t('navProgress')} →</button>
            </div>
            <div class="grid grid-cols-2 gap-3">
              <div class="p-3 rounded-xl rf-card-elevated">
                <p class="text-[11px] rf-text-muted">${t('bodyWeight')}</p>
                <p class="text-lg font-semibold rf-text rf-tabular mt-0.5">${latestWeight} ${t('kg')}</p>
                ${weightDelta !== null ? `<p class="text-[11px] rf-text-accent rf-tabular">${Number(weightDelta) >= 0 ? '+' : ''}${weightDelta} ${t('kg')}</p>` : ''}
              </div>
              <div class="p-3 rounded-xl rf-card-elevated">
                <p class="text-[11px] rf-text-muted">${t('recentPR')}</p>
                ${
                  latestPR
                    ? `<p class="text-xs font-semibold rf-text mt-1 truncate">${esc(latestPR.exercise)}</p><p class="text-xs rf-text-accent font-semibold rf-tabular">${esc(latestPR.record)}</p>`
                    : `<p class="text-xs rf-text-muted mt-1">—</p>`
                }
              </div>
            </div>
          </div>
        </div>

        <!-- Upcoming PT Session + Coach Updates -->
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div class="rf-card p-5 flex flex-col justify-between">
            <div>
              <div class="flex items-center justify-between mb-2">
                <h3 class="text-sm font-semibold rf-text">${t('upcomingPTSession')}</h3>
                ${nextBooking ? bookingStatusBadge(nextBooking.status, t) : ''}
              </div>
              ${
                nextBooking
                  ? `
                <p class="text-sm font-medium rf-text mt-1">${esc(nextBooking.sessionType)}</p>
                <p class="text-xs rf-text-secondary mt-1 rf-tabular">${I18n.formatDate(nextBooking.date)} • ${esc(nextBooking.time)} (${nextBooking.durationMin} ${t('minutes')})</p>
                <p class="text-xs rf-text-muted mt-0.5">${esc(locationLabel(nextBooking.locationType, t))}</p>
              `
                  : `<p class="text-xs rf-text-muted mt-1">${t('noUpcomingSession')}</p>`
              }
            </div>
            <div class="mt-4">
              <button type="button" data-open-booking class="rf-btn-secondary px-4 py-2 text-xs">
                ${nextBooking ? t('openCoachHub') : t('bookSessionCTA')}
              </button>
            </div>
          </div>

          <div class="rf-card p-5 flex flex-col justify-between">
            <div>
              <div class="flex items-center justify-between mb-2">
                <h3 class="text-sm font-semibold rf-text">${t('coachUpdates')}</h3>
                ${
                  profile.checkin.status === 'Ready to Submit'
                    ? `<span class="rf-badge rf-badge-warn">${t('statusReady')}</span>`
                    : `<span class="rf-badge rf-badge-accent">${esc(profile.checkin.status)}</span>`
                }
              </div>
              <p class="text-xs rf-text-secondary leading-relaxed">
                ${
                  coach
                    ? `${esc(coach.name)}: "${esc(profile.checkin.coachFeedbackNote || profile.programUpdate.title)}"`
                    : t('noCoachDesc')
                }
              </p>
            </div>
            <div class="mt-4 flex items-center gap-2">
              <button type="button" data-open-checkin class="rf-btn-primary px-4 py-2 text-xs">
                ${t('actionCheckinTitle')}
              </button>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  // -------------------- TRAINING SCREEN --------------------

  function renderActiveWorkoutSession(profile) {
    const Store = window.REPFIT.Store;
    const t = window.REPFIT.I18n.t;
    const esc = Store.escapeHtml;
    const sess = ui.activeWorkoutSession;

    if (sess.finishedSummary) {
      const sum = sess.finishedSummary;
      return `
        <div class="max-w-xl mx-auto rf-card p-6 text-center space-y-4 rf-animate-in">
          <span class="rf-badge rf-badge-accent">${sum.source === 'custom' ? t('cp_title') : sum.source === 'independent' ? t('independentBadge') : t('coachProgramBadge')}</span>
          <h2 class="text-2xl font-bold rf-text">${t('workoutSummaryTitle')}</h2>
          <p class="text-sm rf-text-secondary">${esc(sum.title)} • ${esc(sum.environment)}</p>
          <div class="grid grid-cols-3 gap-3 pt-2">
            <div class="p-3 rounded-xl rf-card-elevated">
              <p class="text-[11px] rf-text-muted">${t('totalVolumeLabel')}</p>
              <p class="text-lg font-bold rf-text rf-tabular">${sum.volumeKg.toLocaleString()} ${t('kg')}</p>
            </div>
            <div class="p-3 rounded-xl rf-card-elevated">
              <p class="text-[11px] rf-text-muted">${t('completedSetsLabel')}</p>
              <p class="text-lg font-bold rf-text-accent rf-tabular">${sum.totalSets}</p>
            </div>
            <div class="p-3 rounded-xl rf-card-elevated">
              <p class="text-[11px] rf-text-muted">${t('durationLabel')}</p>
              <p class="text-lg font-bold rf-text rf-tabular">${sum.durationMin} ${t('minutes')}</p>
            </div>
          </div>
          <button type="button" id="btn-close-workout-summary" class="rf-btn-primary w-full py-3 text-sm mt-2">
            ${t('backToTraining')}
          </button>
        </div>
      `;
    }

    const exercises = sess.exercises;
    const ex = exercises[sess.currentExIdx] || exercises[0];
    const doneSetsTotal = exercises.reduce((a, e) => a + e.sets.filter((s) => s.done).length, 0);
    const totalSetsAll = exercises.reduce((a, e) => a + e.sets.length, 0);
    const mins = String(Math.floor(ui.restTimerSeconds / 60)).padStart(2, '0');
    const secs = String(ui.restTimerSeconds % 60).padStart(2, '0');

    return `
      <div class="max-w-2xl mx-auto space-y-4 rf-animate-in">
        <!-- Session Header -->
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div>
            <div class="flex items-center gap-2">
              <span class="rf-badge ${sess.source === 'independent' ? 'rf-badge-info' : 'rf-badge-accent'}">
                ${sess.source === 'custom' ? t('cp_title') : sess.source === 'independent' ? `${t('independentBadge')} • ${esc(sess.environment)}` : t('coachProgramBadge')}
              </span>
              <span class="text-xs rf-text-muted rf-tabular">${doneSetsTotal}/${totalSetsAll} ${t('sets')}</span>
            </div>
            <h1 class="text-xl font-bold rf-text mt-1">${esc(sess.title)}</h1>
          </div>
          <button type="button" id="btn-exit-active-workout" class="rf-btn-ghost px-3 py-1.5 text-xs">${t('close')}</button>
        </div>

        <!-- Exercise Progress Stepper -->
        <div class="flex items-center gap-1.5 overflow-x-auto pb-1">
          ${exercises
            .map((e, i) => {
              const allDone = e.sets.every((s) => s.done);
              const isCur = i === sess.currentExIdx;
              return `
              <button type="button" data-jump-ex="${i}"
                class="px-3 py-1.5 rounded-xl text-xs font-medium shrink-0 transition ${
                  isCur
                    ? 'rf-btn-primary'
                    : allDone
                      ? 'rf-badge-accent'
                      : 'rf-btn-secondary'
                }">
                ${i + 1}. ${esc(e.name.split(' ')[0])}
              </button>
            `;
            })
            .join('')}
        </div>

        <!-- Rest Timer Bar -->
        <div class="rf-card p-3.5 flex items-center justify-between gap-3">
          <div>
            <p class="text-[11px] rf-text-muted">${t('restTimer')}</p>
            <p id="rest-timer-display" class="text-xl font-bold rf-tabular ${ui.restTimerRunning ? 'rf-text-accent' : 'rf-text'}">${mins}:${secs}</p>
          </div>
          <div class="flex items-center gap-2">
            <button type="button" id="btn-timer-toggle" class="rf-btn-primary px-3.5 py-2 text-xs">
              ${ui.restTimerRunning ? t('pauseTimer') : t('startTimer')}
            </button>
            <button type="button" id="btn-timer-reset" class="rf-btn-secondary px-3 py-2 text-xs rf-tabular">90s</button>
          </div>
        </div>

        <!-- Focused Current Exercise Card -->
        <div class="rf-card p-5 space-y-4">
          <div class="flex items-start justify-between gap-3">
            <div>
              <p class="text-xs rf-text-muted">${t('exerciseOf', { n: sess.currentExIdx + 1, total: exercises.length })}</p>
              <h2 class="text-lg font-bold rf-text mt-0.5">${esc(ex.name)}</h2>
              <div class="flex flex-wrap items-center gap-2 mt-1.5">
                ${ex.muscleGroup ? `<span class="rf-badge rf-badge-neutral">${esc(ex.muscleGroup)}</span>` : ''}
                ${ex.equipment ? `<span class="rf-badge rf-badge-neutral">${esc(ex.equipment)}</span>` : ''}
              </div>
            </div>
            <button type="button" id="btn-skip-exercise" class="rf-btn-ghost px-2.5 py-1 text-xs">${t('skipExercise')}</button>
          </div>

          ${
            ex.instructions
              ? `
            <div class="p-3 rounded-xl rf-card-elevated text-xs rf-text-secondary">
              <strong class="rf-text block mb-0.5">${t('instructionsLabel')}</strong>
              ${esc(ex.instructions)}
            </div>
          `
              : ''
          }

          ${
            ex.prevPerformance
              ? `<p class="text-xs rf-text-muted">${t('prevPerformance')}: <span class="rf-text font-medium rf-tabular">${esc(ex.prevPerformance)}</span></p>`
              : ''
          }

          <!-- Touch-friendly Set Logger Rows -->
          <div class="space-y-2.5">
            ${ex.sets
              .map(
                (s, sIdx) => `
              <div class="p-3 rounded-xl flex flex-wrap sm:flex-nowrap items-center justify-between gap-2.5 transition"
                   style="background:${s.done ? 'var(--rf-accent-soft)' : 'var(--rf-surface-elevated)'};border:1px solid ${s.done ? 'var(--rf-accent)' : 'var(--rf-border)'}">
                <span class="text-xs font-semibold rf-text w-12 rf-tabular">Set ${sIdx + 1}</span>
                <div class="flex items-center gap-2 flex-1">
                  <div class="flex-1">
                    <label class="block text-[10px] rf-text-muted mb-0.5">${t('weightKgInput')}</label>
                    <input type="number" step="0.5" data-set-weight="${ex.id}:${s.id}" value="${s.weight}"
                      class="w-full px-2.5 py-2 text-sm rf-input rf-tabular text-center" />
                  </div>
                  <div class="flex-1">
                    <label class="block text-[10px] rf-text-muted mb-0.5">${t('repsInput')}</label>
                    <input type="number" step="1" data-set-reps="${ex.id}:${s.id}" value="${s.reps}"
                      class="w-full px-2.5 py-2 text-sm rf-input rf-tabular text-center" />
                  </div>
                </div>
                <button type="button" data-toggle-session-set="${ex.id}:${s.id}"
                  class="px-3.5 py-2.5 rounded-xl text-xs font-semibold transition shrink-0 ${
                    s.done ? 'rf-btn-primary' : 'rf-btn-secondary'
                  }">
                  ${s.done ? '✓ ' + t('setCompleted') : t('completeSet')}
                </button>
              </div>
            `
              )
              .join('')}
          </div>

          <!-- Exercise Navigation -->
          <div class="flex items-center justify-between gap-3 pt-2">
            <button type="button" id="btn-prev-ex" ${sess.currentExIdx === 0 ? 'disabled' : ''} class="rf-btn-secondary px-4 py-2.5 text-xs">
              ← ${t('prevExercise')}
            </button>
            ${
              sess.currentExIdx < exercises.length - 1
                ? `<button type="button" id="btn-next-ex" class="rf-btn-primary px-4 py-2.5 text-xs">${t('nextExercise')} →</button>`
                : `<button type="button" id="btn-finish-workout" class="rf-btn-primary px-5 py-2.5 text-xs">${t('finishWorkout')}</button>`
            }
          </div>
        </div>

        <button type="button" id="btn-finish-workout-bottom" class="rf-btn-secondary w-full py-3 text-sm">
          ${t('finishWorkout')} (${doneSetsTotal}/${totalSetsAll} ${t('sets')})
        </button>
      </div>
    `;
  }


  // Personal programs: separate from coach assignments and existing workout data.
  function customPrograms(profile) { return profile.customPrograms || []; }
  function customId() { return 'cp_' + Date.now().toString(36) + Math.random().toString(36).slice(2,10); }
  function renderCustomPrograms(profile) {
    const t = window.REPFIT.I18n.t, esc = window.REPFIT.Store.escapeHtml;
    const field = (name, value, type='text', extra='') => `<label class="block text-xs rf-text-secondary">${t('cp_'+name)}<input required name="${name}" type="${type}" value="${esc(String(value ?? ''))}" ${extra} class="rf-input w-full p-2 mt-1"></label>`;
    const programs = customPrograms(profile);
    return `<section class="rf-card p-5 space-y-3"><h3 class="text-base font-bold rf-text">${t('cp_title')}</h3>
      <form data-cp-create class="flex flex-wrap gap-2 items-end">${field('name','')}<button class="rf-btn-primary px-3 py-2 text-xs">${t('cp_create')}</button></form>
      ${programs.map(p=>`<details class="rf-card-elevated p-3 space-y-3" ${profile.activeCustomProgramId===p.id?'open':''}><summary class="cursor-pointer font-semibold rf-text">${esc(p.name)} ${profile.activeCustomProgramId===p.id?' • '+t('cp_active'):''}</summary>
      <div class="flex flex-wrap gap-2">${['activate','duplicate','delete'].map(a=>`<button type="button" data-cp-action="${a}" data-cp-id="${p.id}" class="rf-btn-secondary px-3 py-2 text-xs">${t('cp_'+a)}</button>`).join('')}</div>
      <form data-cp-rename="${p.id}" class="flex flex-wrap gap-2 items-end">${field('name',p.name)}<button class="rf-btn-secondary px-3 py-2 text-xs">${t('save')}</button></form>
      ${p.days.map(d=>`<div class="rf-card-elevated p-3 space-y-2"><h4 class="font-semibold rf-text">${esc(d.name)} • ${t('cp_day'+d.weekday)}</h4>
      <form data-cp-day-edit="${p.id}:${d.id}" class="grid grid-cols-2 gap-2">${field('name',d.name)}${field('weekday',d.weekday,'number','min="1" max="7"')}<button class="rf-btn-secondary p-2 text-xs">${t('save')}</button></form>
      <div class="flex gap-2 flex-wrap"><button type="button" data-cp-action="start" data-cp-id="${p.id}:${d.id}" class="rf-btn-primary px-3 py-2 text-xs" ${d.exercises.length?'':'disabled'}>${t('startWorkout')}</button><button type="button" data-cp-action="removeDay" data-cp-id="${p.id}:${d.id}" class="rf-btn-secondary px-3 py-2 text-xs">${t('delete')}</button></div>
      ${d.exercises.map((e,i)=>`<form data-cp-ex-edit="${p.id}:${d.id}:${e.id}" class="grid grid-cols-2 gap-2 border-t pt-3" style="border-color:var(--rf-border)">${field('exercise',e.name)}${field('muscle',e.muscleGroup)}${field('sets',e.sets,'number','min="1" max="30"')}${field('reps',e.reps,'number','min="1" max="500"')}${field('weight',e.weight,'number','min="0" max="2000" step="0.1"')}${field('rest',e.rest,'number','min="0" max="3600"')}${field('rpe',e.rpe,'number','min="1" max="10" step="0.5"')}<button class="rf-btn-secondary p-2 text-xs">${t('save')}</button><div class="col-span-2 flex gap-2">${['up','down','removeEx'].map(a=>`<button type="button" data-cp-action="${a}" data-cp-id="${p.id}:${d.id}:${e.id}" class="rf-btn-secondary p-2 text-xs">${t('cp_'+a)}</button>`).join('')}</div></form>`).join('')}
      <button type="button" data-cp-action="addEx" data-cp-id="${p.id}:${d.id}" class="rf-btn-secondary p-2 text-xs">+ ${t('cp_exercise')}</button></div>`).join('')}
      <form data-cp-add-day="${p.id}" class="grid grid-cols-2 gap-2">${field('name','')}${field('weekday',1,'number','min="1" max="7"')}<button class="rf-btn-secondary p-2 text-xs">${t('cp_addDay')}</button></form><p class="text-xs rf-text-muted">${t('cp_restNote')}</p></details>`).join('')}</section>`;
  }
  function bindCustomPrograms(container,user,profile) {
    const Store=window.REPFIT.Store,t=window.REPFIT.I18n.t;
    const mutate=fn=>Store.updateState(draft=>{const cp=draft.clients[user.id]; cp.customPrograms ||= []; fn(cp,cp.customPrograms);});
    const lookup=(ps,id)=>ps.find(p=>p.id===id);
    const bindForm=(selector,fn)=>container.querySelectorAll(selector).forEach(form=>form.addEventListener('submit',ev=>{ev.preventDefault(); const f=new FormData(form); if([...f.values()].some(v=>!String(v).trim())) return; mutate((cp,ps)=>fn(form,f,cp,ps));}));
    bindForm('[data-cp-create]',(form,f,cp,ps)=>{const p={id:customId(),name:f.get('name').trim(),days:[]};ps.push(p);cp.activeCustomProgramId=p.id;});
    bindForm('[data-cp-rename]',(form,f,cp,ps)=>{lookup(ps,form.dataset.cpRename).name=f.get('name').trim();});
    bindForm('[data-cp-add-day]',(form,f,cp,ps)=>{lookup(ps,form.dataset.cpAddDay).days.push({id:customId(),name:f.get('name').trim(),weekday:Number(f.get('weekday')),exercises:[]});});
    bindForm('[data-cp-day-edit]',(form,f,cp,ps)=>{const [p,d]=form.dataset.cpDayEdit.split(':');Object.assign(lookup(ps,p).days.find(x=>x.id===d),{name:f.get('name').trim(),weekday:Number(f.get('weekday'))});});
    bindForm('[data-cp-ex-edit]',(form,f,cp,ps)=>{const [p,d,e]=form.dataset.cpExEdit.split(':');Object.assign(lookup(ps,p).days.find(x=>x.id===d).exercises.find(x=>x.id===e),{name:f.get('exercise').trim(),muscleGroup:f.get('muscle').trim(),sets:Number(f.get('sets')),reps:Number(f.get('reps')),weight:Number(f.get('weight')),rest:Number(f.get('rest')),rpe:Number(f.get('rpe'))});});
    container.querySelectorAll('[data-cp-action]').forEach(btn=>btn.addEventListener('click',()=>{
      const a=btn.dataset.cpAction,[pid,did,eid]=btn.dataset.cpId.split(':');
      if(a==='start') {const p=lookup(customPrograms(profile),pid),d=p?.days.find(x=>x.id===did);if(!d?.exercises.length)return;ui.activeWorkoutSession={source:'custom',environment:'Gym',title:p.name+' — '+d.name,exercises:d.exercises.map(e=>({id:e.id,name:e.name,muscleGroup:e.muscleGroup,target:`${e.sets} × ${e.reps} • ${e.weight} kg • RPE ${e.rpe}`,restSec:e.rest,instructions:'',sets:Array.from({length:e.sets},(_,i)=>({id:e.id+'_s'+i,weight:e.weight,reps:e.reps,done:false}))})),currentExIdx:0,startedAt:Date.now(),finishedSummary:null};ui.restTimerSeconds=d.exercises[0].rest;render(container,user);return;}
      if(['delete','removeDay','removeEx'].includes(a)&&!window.confirm(t('cp_confirm')))return;
      mutate((cp,ps)=>{const p=lookup(ps,pid);if(!p)return;const d=p.days.find(x=>x.id===did);
        if(a==='activate')cp.activeCustomProgramId=pid;
        if(a==='duplicate'){const copy=JSON.parse(JSON.stringify(p));copy.id=customId();copy.name+=' ('+t('cp_copy')+')';copy.days.forEach(d=>{d.id=customId();d.exercises.forEach(e=>e.id=customId());});ps.push(copy);}
        if(a==='delete'){ps.splice(ps.indexOf(p),1);if(cp.activeCustomProgramId===pid)cp.activeCustomProgramId=null;}
        if(a==='removeDay'&&d)p.days.splice(p.days.indexOf(d),1);
        if(a==='addEx'&&d)d.exercises.push({id:customId(),name:t('cp_exercise'),muscleGroup:'General',sets:3,reps:10,weight:0,rest:90,rpe:7});
        if(d&&eid){const i=d.exercises.findIndex(e=>e.id===eid);if(i<0)return;if(a==='removeEx')d.exercises.splice(i,1);const j=i+(a==='up'?-1:1);if(['up','down'].includes(a)&&j>=0&&j<d.exercises.length)[d.exercises[i],d.exercises[j]]=[d.exercises[j],d.exercises[i]];}
      });
    }));
  }

  function renderTraining(user, profile) {
    if (ui.activeWorkoutSession) {
      return renderActiveWorkoutSession(profile);
    }

    const Store = window.REPFIT.Store;
    const I18n = window.REPFIT.I18n;
    const t = I18n.t;
    const esc = Store.escapeHtml;
    const state = Store.getState();

    // Find Coach assigned program if any
    const assignedPrograms = (state.programs || []).filter((p) => (p.assignedClientIds || []).includes(user.id));
    const activeProgram = assignedPrograms[0] || (profile.coachId ? state.programs[0] : null);

    const tabs = [
      { id: 'program', label: t('assignedProgramTab') },
      { id: 'independent', label: t('independentTab') },
      { id: 'history', label: t('historyTab') }
    ];

    let tabBody = '';
    if (ui.trainingTab === 'program') {
      const w = profile.todayWorkout;
      tabBody = `
        <div class="space-y-4">
          ${renderCustomPrograms(profile)}
          <div class="rf-card p-5">
            <div class="flex flex-wrap items-center justify-between gap-2 mb-2">
              <span class="rf-badge rf-badge-accent">${t('coachProgramBadge')}</span>
              <span class="text-xs rf-text-muted">${w.exercises.length} ${t('exercisesCount')} • ${w.estMinutes || 50} ${t('minutes')}</span>
            </div>
            <h2 class="text-lg font-semibold rf-text">${esc(w.title)}</h2>
            <p class="text-xs rf-text-secondary mt-1">${esc(w.targetNote)}</p>

            <div class="mt-4 space-y-2">
              ${w.exercises
                .map(
                  (ex, i) => `
                <div class="p-3 rounded-xl rf-card-elevated flex items-center justify-between gap-3">
                  <div>
                    <p class="text-sm font-medium rf-text">${i + 1}. ${esc(ex.name)}</p>
                    <p class="text-xs rf-text-muted">${esc(ex.target)} ${ex.muscleGroup ? '• ' + esc(ex.muscleGroup) : ''}</p>
                  </div>
                  <span class="text-xs font-semibold rf-text-accent rf-tabular">${ex.sets.length} ${t('sets')}</span>
                </div>
              `
                )
                .join('')}
            </div>

            <div class="mt-4 flex flex-wrap gap-2.5">
              <button type="button" id="btn-launch-program-workout" class="rf-btn-primary px-5 py-2.5 text-sm">
                ${t('startWorkout')}
              </button>
            </div>
          </div>

          ${
            activeProgram
              ? `
            <div class="rf-card p-5">
              <h3 class="text-sm font-semibold rf-text mb-1">${esc(activeProgram.name)}</h3>
              <p class="text-xs rf-text-muted mb-3">${esc(activeProgram.goal)} • ${activeProgram.durationWeeks} weeks</p>
              <div class="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                ${activeProgram.days
                  .map(
                    (day) => `
                  <button type="button" data-select-program-day="${activeProgram.id}:${day.id}"
                    class="p-3 rounded-xl rf-card-interactive text-left">
                    <p class="text-xs font-semibold rf-text">${esc(day.name)}</p>
                    <p class="text-[11px] rf-text-muted mt-0.5">${day.exercises.length} ${t('exercisesCount')}</p>
                  </button>
                `
                  )
                  .join('')}
              </div>
            </div>
          `
              : ''
          }
        </div>
      `;
    } else if (ui.trainingTab === 'independent') {
      const envs = [
        { id: 'home', label: t('envHome') },
        { id: 'gym', label: t('envGym') },
        { id: 'outdoor', label: t('envOutdoor') },
        { id: 'other', label: t('envOther') }
      ];
      const equips = [
        { id: 'bodyweight', label: t('eqBodyweight') },
        { id: 'dumbbells', label: t('eqDumbbells') },
        { id: 'barbell', label: t('eqBarbell') },
        { id: 'bands', label: t('eqBands') }
      ];
      const previewExercises = generateIndependentExercises(ui.indEnv, ui.indEquip);

      tabBody = `
        <div class="rf-card p-5 space-y-5">
          <div>
            <span class="rf-badge rf-badge-info mb-2">${t('independentBadge')}</span>
            <h2 class="text-lg font-semibold rf-text">${t('independentTitle')}</h2>
            <p class="text-xs rf-text-secondary mt-1">${t('independentDesc')}</p>
          </div>

          <div>
            <label class="block text-xs font-semibold rf-text-secondary mb-2">${t('chooseEnvironment')}</label>
            <div class="grid grid-cols-2 sm:grid-cols-4 gap-2">
              ${envs
                .map(
                  (ev) => `
                <button type="button" data-ind-env="${ev.id}"
                  class="py-2.5 px-3 rounded-xl text-xs font-semibold border transition ${
                    ui.indEnv === ev.id ? 'rf-btn-primary' : 'rf-btn-secondary'
                  }">
                  ${ev.label}
                </button>
              `
                )
                .join('')}
            </div>
          </div>

          <div>
            <label class="block text-xs font-semibold rf-text-secondary mb-2">${t('availableEquipment')}</label>
            <div class="grid grid-cols-2 gap-2">
              ${equips
                .map(
                  (eq) => `
                <button type="button" data-ind-equip="${eq.id}"
                  class="py-2.5 px-3 rounded-xl text-xs font-semibold border transition ${
                    ui.indEquip === eq.id ? 'rf-btn-primary' : 'rf-btn-secondary'
                  }">
                  ${eq.label}
                </button>
              `
                )
                .join('')}
            </div>
          </div>

          <div class="space-y-2">
            ${previewExercises
              .map(
                (ex, idx) => `
              <div class="p-3 rounded-xl rf-card-elevated flex items-center justify-between">
                <div>
                  <p class="text-sm font-medium rf-text">${idx + 1}. ${esc(ex.name)}</p>
                  <p class="text-xs rf-text-muted">${esc(ex.target)}</p>
                </div>
                <span class="rf-badge rf-badge-neutral">${esc(ex.muscleGroup)}</span>
              </div>
            `
              )
              .join('')}
          </div>

          <button type="button" id="btn-start-independent" class="rf-btn-primary w-full py-3 text-sm">
            ${t('startIndependentBtn')}
          </button>
        </div>
      `;
    } else {
      const completedDays = new Set(profile.workoutHistory.map((w) => w.dayNum));
      const offset = 6;
      const cells = [];
      for (let i = 0; i < offset; i++) cells.push(null);
      for (let d = 1; d <= 30; d++) cells.push(d);
      const filteredLogs = ui.selectedHistoryDay
        ? profile.workoutHistory.filter((w) => w.dayNum === ui.selectedHistoryDay)
        : profile.workoutHistory;

      tabBody = `
        <div class="space-y-4">
          <div class="rf-card p-5">
            <div class="flex items-center justify-between mb-3">
              <h3 class="text-sm font-semibold rf-text">Nov 2026</h3>
              ${
                ui.selectedHistoryDay
                  ? `<button type="button" id="btn-clear-day-filter" class="rf-badge rf-badge-accent">Nov ${ui.selectedHistoryDay} ✕</button>`
                  : `<span class="text-xs rf-text-muted rf-tabular">${profile.workoutHistory.length} ${t('sessions')}</span>`
              }
            </div>
            <div class="grid grid-cols-7 gap-1 text-center">
              ${cells
                .map((day) => {
                  if (!day) return '<div></div>';
                  const hasW = completedDays.has(day);
                  const isSel = ui.selectedHistoryDay === day;
                  return `
                    <button type="button" ${hasW ? `data-cal-day="${day}"` : ''}
                      class="h-8 rounded-lg flex flex-col items-center justify-center text-xs rf-tabular transition ${
                        isSel
                          ? 'rf-btn-primary'
                          : hasW
                            ? 'rf-card-elevated rf-text cursor-pointer'
                            : 'rf-text-muted cursor-default'
                      }">
                      <span>${day}</span>
                      ${hasW ? `<span class="w-1 h-1 rounded-full mt-0.5" style="background:${isSel ? '#101110' : 'var(--rf-accent)'}"></span>` : ''}
                    </button>
                  `;
                })
                .join('')}
            </div>
          </div>

          <div class="space-y-3">
            ${
              filteredLogs.length === 0
                ? `<div class="rf-card p-6 text-center text-xs rf-text-muted">No workouts logged yet.</div>`
                : filteredLogs
                    .map((log) => {
                      const isExp = ui.expandedWorkoutId === log.id;
                      return `
                    <div class="rf-card overflow-hidden">
                      <button type="button" data-expand-workout="${log.id}" class="w-full p-4 text-left">
                        <div class="flex items-start justify-between gap-2">
                          <div>
                            <div class="flex flex-wrap items-center gap-2 mb-1">
                              <span class="rf-badge ${log.source === 'independent' ? 'rf-badge-info' : 'rf-badge-accent'}">
                                ${log.source === 'custom' ? t('cp_title') : log.source === 'independent' ? t('independentBadge') : t('coachProgramBadge')}
                              </span>
                              ${log.environment ? `<span class="text-[11px] rf-text-muted">${esc(log.environment)}</span>` : ''}
                              <span class="text-[11px] rf-text-muted">${I18n.formatDate(log.date)}</span>
                            </div>
                            <h3 class="text-sm font-semibold rf-text">${esc(log.title)}</h3>
                          </div>
                          <span class="text-xs rf-text-muted">${isExp ? '▲' : '▼'}</span>
                        </div>
                        <div class="flex flex-wrap items-center gap-3 mt-2 text-xs rf-text-secondary rf-tabular">
                          <span>${log.durationMin} ${t('minutes')}</span>
                          <span>• ${log.totalSets} ${t('sets')}</span>
                          <span class="rf-text-accent font-semibold">• ${log.volumeKg.toLocaleString()} ${t('kg')}</span>
                        </div>
                      </button>
                      ${
                        isExp
                          ? `
                        <div class="px-4 pb-4 pt-2 border-t space-y-1.5" style="border-color:var(--rf-border)">
                          ${log.exercises
                            .map(
                              (ex) => `
                            <div class="flex items-center justify-between text-xs py-1">
                              <span class="font-medium rf-text">${esc(ex.name)}</span>
                              <span class="rf-text-muted rf-tabular">${esc(ex.summary)}</span>
                            </div>
                          `
                            )
                            .join('')}
                        </div>
                      `
                          : ''
                      }
                    </div>
                  `;
                    })
                    .join('')
            }
          </div>
        </div>
      `;
    }

    return `
      <div class="space-y-5 rf-animate-in">
        <div class="flex flex-wrap items-center justify-between gap-3">
          <h1 class="text-2xl font-bold rf-text">${t('trainingTitle')}</h1>
          <div class="inline-flex p-1 rounded-xl rf-card-elevated gap-1">
            ${tabs
              .map(
                (tb) => `
              <button type="button" data-training-tab="${tb.id}"
                class="px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                  ui.trainingTab === tb.id ? 'rf-btn-primary' : 'rf-text-muted'
                }">
                ${tb.label}
              </button>
            `
              )
              .join('')}
          </div>
        </div>
        ${tabBody}
      </div>
    `;
  }

  // -------------------- PROGRESS SCREEN --------------------

  function renderProgress(profile) {
    const Store = window.REPFIT.Store;
    const I18n = window.REPFIT.I18n;
    const t = I18n.t;
    const MM = window.REPFIT.MuscleMap;
    const lang = I18n.getLang();

    const pTabs = [
      { id: 'overview', label: t('tabOverview') },
      { id: 'body', label: t('tabBody') },
      { id: 'strength', label: t('tabStrength') },
      { id: 'muscles', label: t('tabMuscles') }
    ];

    const periods = [
      { id: '1W', label: t('period1W') },
      { id: '1M', label: t('period1M') },
      { id: '3M', label: t('period3M') },
      { id: '6M', label: t('period6M') },
      { id: 'ALL', label: t('periodAll') }
    ];

    let content = '';
    if (ui.progressTab === 'overview') {
      const latestW = profile.measurements[0] ? profile.measurements[0].weight : profile.goal.currentWeight;
      content = `
        <div class="space-y-4">
          <div class="flex flex-wrap gap-1.5">
            ${periods
              .map(
                (p) => `
              <button type="button" data-period="${p.id}"
                class="px-3 py-1.5 rounded-xl text-xs font-semibold transition ${
                  ui.period === p.id ? 'rf-btn-primary' : 'rf-btn-secondary'
                }">
                ${p.label}
              </button>
            `
              )
              .join('')}
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div class="rf-card p-4">
              <p class="text-xs rf-text-muted">${t('bodyWeight')}</p>
              <p class="text-xl font-bold rf-text rf-tabular mt-1">${latestW} ${t('kg')}</p>
              <p class="text-[11px] rf-text-accent mt-0.5 rf-tabular">${t('weeklyTarget')}: ${profile.goal.targetWeight} ${t('kg')}</p>
            </div>
            <div class="rf-card p-4">
              <p class="text-xs rf-text-muted">${t('totalWorkouts')}</p>
              <p class="text-xl font-bold rf-text rf-tabular mt-1">${profile.workoutHistory.length}</p>
              <p class="text-[11px] rf-text-muted mt-0.5">${t('consistencyLabel')}: ${profile.adherenceScore}%</p>
            </div>
            <div class="rf-card p-4">
              <p class="text-xs rf-text-muted">${t('personalRecords')}</p>
              <p class="text-xl font-bold rf-text-accent rf-tabular mt-1">${profile.prs.length}</p>
              <p class="text-[11px] rf-text-muted mt-0.5 truncate">${profile.prs[0] ? profile.prs[0].exercise : '—'}</p>
            </div>
          </div>

          <div class="rf-card p-5">
            <h3 class="text-sm font-semibold rf-text mb-2">${t('bodyWeight')}</h3>
            <div id="chart-weight-trend"></div>
          </div>

          ${
            profile.isDemoSample
              ? `<p class="text-[11px] rf-text-muted">${t('demoDataNote')}</p>`
              : ''
          }
        </div>
      `;
    } else if (ui.progressTab === 'body') {
      const latest = profile.measurements[0] || {};
      const metricPills = [
        { key: 'weight', label: t('bodyWeight') },
        { key: 'bodyFat', label: t('bodyFat') },
        { key: 'waist', label: t('waist') },
        { key: 'chest', label: t('chest') },
        { key: 'arms', label: t('arms') }
      ];
      const cards = [
        { label: t('bodyWeight'), value: latest.weight != null ? `${latest.weight} ${t('kg')}` : '—' },
        { label: t('bodyFat'), value: latest.bodyFat != null ? `${latest.bodyFat}%` : '—', note: t('manualEntry') },
        { label: t('chest'), value: latest.chest != null ? `${latest.chest} ${t('cm')}` : '—' },
        { label: t('waist'), value: latest.waist != null ? `${latest.waist} ${t('cm')}` : '—' },
        { label: t('arms'), value: latest.arms != null ? `${latest.arms} ${t('cm')}` : '—' },
        { label: t('thighs'), value: latest.thighs != null ? `${latest.thighs} ${t('cm')}` : '—' }
      ];

      content = `
        <div class="space-y-4">
          <div class="flex items-center justify-between">
            <h2 class="text-base font-semibold rf-text">${t('bodyProgress')}</h2>
            <button type="button" id="btn-open-add-meas" class="rf-btn-primary px-3.5 py-2 text-xs">${t('addMeasurement')}</button>
          </div>

          <div class="grid grid-cols-2 sm:grid-cols-3 gap-3">
            ${cards
              .map(
                (c) => `
              <div class="rf-card p-3.5">
                <p class="text-xs rf-text-muted">${c.label}</p>
                <p class="text-lg font-bold rf-text rf-tabular mt-0.5">${c.value}</p>
                ${c.note ? `<p class="text-[10px] rf-text-accent mt-0.5">${c.note}</p>` : ''}
              </div>
            `
              )
              .join('')}
          </div>

          <div class="rf-card p-5">
            <h3 class="text-sm font-semibold rf-text mb-3">${t('measurementTrend')}</h3>
            <div class="flex flex-wrap gap-1.5 mb-3">
              ${metricPills
                .map(
                  (mp) => `
                <button type="button" data-body-metric="${mp.key}"
                  class="px-2.5 py-1 rounded-lg text-xs font-medium transition ${
                    ui.bodyChartMetric === mp.key ? 'rf-btn-primary' : 'rf-btn-secondary'
                  }">
                  ${mp.label}
                </button>
              `
                )
                .join('')}
            </div>
            <div id="chart-body-metric"></div>
          </div>

          ${
            profile.isDemoSample
              ? `
            <div class="rf-card p-5">
              <div class="flex items-center justify-between mb-3">
                <h3 class="text-sm font-semibold rf-text">${t('progressPhotos')}</h3>
                <div class="inline-flex p-0.5 rounded-lg rf-card-elevated">
                  <button type="button" data-compare-mode="slider" class="px-2.5 py-1 rounded-md text-[11px] font-semibold ${ui.compareMode === 'slider' ? 'rf-btn-primary' : 'rf-text-muted'}">${t('sliderMode')}</button>
                  <button type="button" data-compare-mode="toggle" class="px-2.5 py-1 rounded-md text-[11px] font-semibold ${ui.compareMode === 'toggle' ? 'rf-btn-primary' : 'rf-text-muted'}">${t('toggleMode')}</button>
                </div>
              </div>
              ${
                ui.compareMode === 'slider'
                  ? `
                <div id="photo-compare-slider" class="compare-wrapper rounded-xl border border-[var(--rf-border)] h-64 w-full bg-[#101110]">
                  <img src="${Store.SAMPLE_PHOTOS.week1}" alt="Week 1" class="w-full h-full object-contain pointer-events-none" />
                  <div class="compare-after-layer" style="clip-path: inset(0 ${100 - ui.compareSliderPct}% 0 0);">
                    <img src="${Store.SAMPLE_PHOTOS.week6}" alt="Week 6" class="w-full h-full object-contain pointer-events-none bg-[#101110]" />
                  </div>
                  <div class="compare-handle" style="left:${ui.compareSliderPct}%"><div class="compare-handle-knob text-xs">⇄</div></div>
                </div>
                <div class="mt-2.5 flex items-center gap-3">
                  <span class="text-xs rf-text-muted">${t('week1Label')}</span>
                  <input type="range" id="compare-range" min="5" max="95" value="${ui.compareSliderPct}" class="flex-1 accent-[#A5D65E]" />
                  <span class="text-xs rf-text-accent font-semibold">${t('week6Label')}</span>
                </div>
              `
                  : `
                <div class="rounded-xl border border-[var(--rf-border)] h-64 w-full bg-[#101110] flex items-center justify-center">
                  <img src="${ui.compareToggleSide === 'before' ? Store.SAMPLE_PHOTOS.week1 : Store.SAMPLE_PHOTOS.week6}" alt="Comparison" class="w-full h-full object-contain" />
                </div>
                <div class="grid grid-cols-2 gap-2 mt-2.5">
                  <button type="button" data-compare-side="before" class="py-2 rounded-xl text-xs font-semibold ${ui.compareToggleSide === 'before' ? 'rf-btn-primary' : 'rf-btn-secondary'}">${t('week1Label')}</button>
                  <button type="button" data-compare-side="after" class="py-2 rounded-xl text-xs font-semibold ${ui.compareToggleSide === 'after' ? 'rf-btn-primary' : 'rf-btn-secondary'}">${t('week6Label')}</button>
                </div>
              `
              }
            </div>
          `
              : ''
          }
        </div>
      `;
    } else if (ui.progressTab === 'strength') {
      content = `
        <div class="space-y-4">
          <div class="rf-card p-5">
            <h3 class="text-sm font-semibold rf-text mb-2">${t('strengthProgress')}</h3>
            <div id="chart-strength-dual"></div>
          </div>
          <div class="rf-card p-5">
            <h3 class="text-sm font-semibold rf-text mb-2">${t('weeklyVolume')}</h3>
            <div id="chart-volume-bars"></div>
          </div>
          <div class="rf-card p-5">
            <h3 class="text-sm font-semibold rf-text mb-3">${t('personalRecords')}</h3>
            ${
              profile.prs.length
                ? `<div class="space-y-2">
                  ${profile.prs
                    .map(
                      (pr) => `
                    <div class="p-3 rounded-xl rf-card-elevated flex items-center justify-between">
                      <div>
                        <p class="text-sm font-medium rf-text">${Store.escapeHtml(pr.exercise)}</p>
                        <p class="text-[11px] rf-text-muted">${I18n.formatDate(pr.date)}</p>
                      </div>
                      <span class="text-sm font-bold rf-text-accent rf-tabular">${Store.escapeHtml(pr.record)}</span>
                    </div>
                  `
                    )
                    .join('')}
                </div>`
                : `<p class="text-xs rf-text-muted py-3">—</p>`
            }
          </div>
        </div>
      `;
    } else {
      const m = MM.getLocalizedMuscle(ui.selectedMuscle, lang);
      content = `
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div class="rf-card p-5">
            <div class="flex items-center justify-between mb-3">
              <div class="inline-flex p-0.5 rounded-lg rf-card-elevated">
                <button type="button" data-muscle-view="both" class="px-2.5 py-1 rounded-md text-[11px] font-semibold ${ui.muscleViewMode === 'both' ? 'rf-btn-primary' : 'rf-text-muted'}">${t('bothView')}</button>
                <button type="button" data-muscle-view="front" class="px-2.5 py-1 rounded-md text-[11px] font-semibold ${ui.muscleViewMode === 'front' ? 'rf-btn-primary' : 'rf-text-muted'}">${t('frontView')}</button>
                <button type="button" data-muscle-view="back" class="px-2.5 py-1 rounded-md text-[11px] font-semibold ${ui.muscleViewMode === 'back' ? 'rf-btn-primary' : 'rf-text-muted'}">${t('backView')}</button>
              </div>
              <div class="flex items-center gap-2 text-[10px] rf-text-muted">
                <span class="flex items-center gap-1"><span class="w-2 h-2 rounded-full bg-[#A5D65E]"></span>${t('trainedTag')}</span>
              </div>
            </div>
            <div class="${ui.muscleViewMode === 'both' ? 'grid grid-cols-2 gap-2' : 'flex justify-center'}">
              ${ui.muscleViewMode !== 'back' ? MM.renderFrontSvg(ui.selectedMuscle) : ''}
              ${ui.muscleViewMode !== 'front' ? MM.renderBackSvg(ui.selectedMuscle) : ''}
            </div>
          </div>

          <div class="rf-card p-5 flex flex-col justify-between space-y-4">
            <div>
              <div class="flex items-center justify-between gap-2 mb-3">
                <h3 class="text-lg font-bold rf-text">${m.name}</h3>
                <span class="rf-badge ${m.trainedRecently ? 'rf-badge-accent' : 'rf-badge-neutral'}">${m.recoveryStatus}</span>
              </div>
              <div class="grid grid-cols-3 gap-2.5">
                <div class="p-3 rounded-xl rf-card-elevated">
                  <p class="text-[11px] rf-text-muted">${t('lastTrained')}</p>
                  <p class="text-sm font-semibold rf-text mt-0.5">${m.lastTrained}</p>
                </div>
                <div class="p-3 rounded-xl rf-card-elevated">
                  <p class="text-[11px] rf-text-muted">${t('weeklyVolume')}</p>
                  <p class="text-sm font-semibold rf-text-accent rf-tabular mt-0.5">${m.weeklyVolume}</p>
                </div>
                <div class="p-3 rounded-xl rf-card-elevated">
                  <p class="text-[11px] rf-text-muted">${t('frequency')}</p>
                  <p class="text-sm font-semibold rf-text mt-0.5">${m.frequency}</p>
                </div>
              </div>
            </div>
            <div>
              <div class="flex justify-between text-xs mb-1">
                <span class="rf-text-muted">${t('readiness')}</span>
                <span class="font-semibold rf-text rf-tabular">${m.recoveryPct}%</span>
              </div>
              <div class="h-2 rounded-full overflow-hidden" style="background:var(--rf-surface-subtle)">
                <div class="h-full rounded-full" style="width:${m.recoveryPct}%;background:var(--rf-accent)"></div>
              </div>
            </div>
          </div>
        </div>
      `;
    }

    return `
      <div class="space-y-5 rf-animate-in">
        <div class="flex flex-wrap items-center justify-between gap-3">
          <h1 class="text-2xl font-bold rf-text">${t('progressTitle')}</h1>
          <div class="inline-flex flex-wrap p-1 rounded-xl rf-card-elevated gap-1">
            ${pTabs
              .map(
                (pt) => `
              <button type="button" data-progress-tab="${pt.id}"
                class="px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                  ui.progressTab === pt.id ? 'rf-btn-primary' : 'rf-text-muted'
                }">
                ${pt.label}
              </button>
            `
              )
              .join('')}
          </div>
        </div>
        ${content}
      </div>
    `;
  }

  // -------------------- COACH HUB, CHAT, 7-STEP BOOKING & CHECK-IN --------------------

  function renderCoachSection(user, profile) {
    const Store = window.REPFIT.Store;
    const I18n = window.REPFIT.I18n;
    const t = I18n.t;
    const esc = Store.escapeHtml;
    const state = Store.getState();
    const coach = Store.getClientCoach(profile);
    const rel = coach ? Store.getRelationship(user.id, coach.id) : null;
    const coaches = Store.getCoaches();

    if (!coach) {
      return `
        <div class="max-w-xl mx-auto rf-card p-6 text-center space-y-4 rf-animate-in">
          <h1 class="text-xl font-bold rf-text">${t('noCoachTitle')}</h1>
          <p class="text-sm rf-text-secondary">${t('noCoachDesc')}</p>
          <div class="space-y-2 text-left pt-2">
            ${coaches
              .map(
                (c) => `
              <div class="p-3.5 rounded-xl rf-card-elevated flex items-center justify-between gap-3">
                <div>
                  <p class="text-sm font-semibold rf-text">${esc(c.name)}</p>
                  <p class="text-xs rf-text-muted">${esc(c.specialty || '')}</p>
                </div>
                <button type="button" data-connect-coach="${esc(c.id)}" class="rf-btn-primary px-3.5 py-2 text-xs">
                  ${t('connectCoachBtn')}
                </button>
              </div>
            `
              )
              .join('')}
          </div>
        </div>
      `;
    }

    // Sub-view: CHAT
    if (ui.coachView === 'chat') {
      return `
        <div class="max-w-2xl mx-auto space-y-4 rf-animate-in">
          <div class="flex items-center justify-between">
            <button type="button" data-coach-view="overview" class="rf-btn-ghost px-3 py-1.5 text-xs">← ${t('back')}</button>
            <h1 class="text-base font-semibold rf-text">${esc(coach.name)}</h1>
            <span class="rf-badge rf-badge-neutral">PT</span>
          </div>

          <div class="rf-card p-4 flex flex-col h-[520px]">
            <div id="client-chat-thread" class="flex-1 overflow-y-auto rf-scroll space-y-3 pr-1 mb-3">
              ${
                profile.messages.length === 0
                  ? `<p class="text-xs rf-text-muted text-center py-12">${t('chatEmpty')}</p>`
                  : profile.messages
                      .map((msg) => {
                        const isMe = msg.sender === 'client';
                        return `
                        <div class="flex flex-col ${isMe ? 'items-end' : 'items-start'}">
                          <div class="max-w-[82%] px-3.5 py-2.5 rounded-2xl text-xs leading-relaxed"
                               style="background:${isMe ? 'var(--rf-accent)' : 'var(--rf-surface-elevated)'};color:${isMe ? '#101110' : 'var(--rf-text)'};font-weight:${isMe ? '500' : '400'}">
                            ${esc(msg.text)}
                          </div>
                          <span class="text-[10px] rf-text-muted mt-1 px-1">${esc(msg.senderName)} • ${esc(msg.time)}</span>
                        </div>
                      `;
                      })
                      .join('')
              }
            </div>

            ${
              profile.workoutHistory[0]
                ? `
              <div class="mb-2">
                <button type="button" id="btn-share-latest-workout" class="rf-btn-ghost px-2.5 py-1 text-[11px] rf-text-accent">
                  + ${t('shareWorkoutBtn')}
                </button>
              </div>
            `
                : ''
            }

            <form id="client-chat-form" class="flex items-center gap-2 pt-2 border-t" style="border-color:var(--rf-border)">
              <input type="text" id="client-chat-input" placeholder="${t('chatPlaceholder')}" class="flex-1 px-3.5 py-2.5 text-sm rf-input" />
              <button type="submit" class="rf-btn-primary px-4 py-2.5 text-sm">${t('sendBtn')}</button>
            </form>
          </div>
          <p class="text-[11px] rf-text-muted text-center">${t('localChatNote')}</p>
        </div>
      `;
    }

    // Sub-view: 7-STEP BOOKING FLOW
    if (ui.coachView === 'booking') {
      const cfg = coach.ptConfig || Store.createDefaultPtConfig(false);
      const d = ui.bookingDraft;
      if (!d.sessionType && cfg.services.length) d.sessionType = cfg.services[0];
      if (!d.locationType && cfg.locations.length) d.locationType = cfg.locations[0];
      if (!d.durationMin && cfg.durations.length) d.durationMin = cfg.durations[0];
      if (!d.date && cfg.availableDates.length) d.date = cfg.availableDates[0];

      const step = ui.bookingStep;
      const basePrice = cfg.prices && cfg.prices[d.locationType] != null ? Number(cfg.prices[d.locationType]) : null;
      const travelFee = d.locationType === 'client_home' && basePrice != null ? Number(cfg.travelFeeHomeVisit || 0) : 0;
      const totalCost = basePrice != null ? basePrice + travelFee : null;

      let stepBody = '';
      if (step === 1) {
        stepBody = `
          <h2 class="text-base font-semibold rf-text mb-3">${t('step1Title')}</h2>
          <div class="space-y-2">
            ${cfg.services
              .map(
                (srv) => `
              <button type="button" data-bk-service="${esc(srv)}"
                class="w-full p-3.5 rounded-xl text-left text-sm font-medium border transition ${
                  d.sessionType === srv ? 'rf-btn-primary' : 'rf-btn-secondary'
                }">
                ${esc(srv)}
              </button>
            `
              )
              .join('')}
          </div>
        `;
      } else if (step === 2) {
        stepBody = `
          <h2 class="text-base font-semibold rf-text mb-3">${t('step2Title')}</h2>
          <div class="space-y-2">
            ${cfg.locations
              .map((loc) => {
                const pr = cfg.prices && cfg.prices[loc] != null ? I18n.formatCurrency(cfg.prices[loc]) : t('priceNotConfigured');
                return `
                <button type="button" data-bk-loc="${loc}"
                  class="w-full p-3.5 rounded-xl text-left border flex items-center justify-between transition ${
                    d.locationType === loc ? 'rf-btn-primary' : 'rf-btn-secondary'
                  }">
                  <span class="text-sm font-medium">${locationLabel(loc, t)}</span>
                  <span class="text-xs rf-tabular opacity-90">${pr}</span>
                </button>
              `;
              })
              .join('')}
          </div>
        `;
      } else if (step === 3) {
        stepBody = `
          <h2 class="text-base font-semibold rf-text mb-3">${t('step3Title')}</h2>
          <div class="grid grid-cols-3 gap-2.5">
            ${cfg.durations
              .map(
                (dur) => `
              <button type="button" data-bk-dur="${dur}"
                class="py-3 px-3 rounded-xl text-sm font-semibold rf-tabular border transition ${
                  Number(d.durationMin) === Number(dur) ? 'rf-btn-primary' : 'rf-btn-secondary'
                }">
                ${dur} ${t('minutes')}
              </button>
            `
              )
              .join('')}
          </div>
        `;
      } else if (step === 4) {
        stepBody = `
          <h2 class="text-base font-semibold rf-text mb-3">${t('step4Title')}</h2>
          <div class="space-y-4">
            <div>
              <label class="block text-xs font-medium rf-text-secondary mb-1.5">${t('selectDateLabel')}</label>
              <div class="grid grid-cols-2 sm:grid-cols-3 gap-2">
                ${cfg.availableDates
                  .map(
                    (dt) => `
                  <button type="button" data-bk-date="${dt}"
                    class="py-2 px-3 rounded-xl text-xs font-medium border transition ${
                      d.date === dt ? 'rf-btn-primary' : 'rf-btn-secondary'
                    }">
                    ${I18n.formatDate(dt)}
                  </button>
                `
                  )
                  .join('')}
              </div>
            </div>
            <div>
              <label class="block text-xs font-medium rf-text-secondary mb-1.5">${t('selectTimeLabel')}</label>
              <div class="grid grid-cols-3 gap-2">
                ${cfg.availableSlots
                  .map((slot) => {
                    const taken = Store.isSlotBooked(coach.id, d.date, slot);
                    return `
                    <button type="button" ${taken ? 'disabled' : `data-bk-time="${slot}"`}
                      class="py-2.5 px-2 rounded-xl text-xs font-semibold rf-tabular border transition ${
                        taken
                          ? 'opacity-40 cursor-not-allowed rf-btn-secondary line-through'
                          : d.time === slot
                            ? 'rf-btn-primary'
                            : 'rf-btn-secondary'
                      }">
                      ${slot} ${taken ? `(${t('slotBookedLabel')})` : ''}
                    </button>
                  `;
                  })
                  .join('')}
              </div>
            </div>
          </div>
        `;
      } else if (step === 5) {
        if (d.locationType === 'coach_gym') {
          stepBody = `
            <h2 class="text-base font-semibold rf-text mb-3">${t('step5Title')}</h2>
            <div class="p-4 rounded-xl rf-card-elevated space-y-1 mb-3">
              <p class="text-sm font-semibold rf-text">${esc(cfg.coachGymName || t('locCoachGym'))}</p>
              <p class="text-xs rf-text-secondary">${esc(cfg.coachGymAddress || '—')}</p>
            </div>
            <label class="block text-xs font-medium rf-text-secondary mb-1.5">${t('locationNotesLabel')} (${t('optional')})</label>
            <textarea id="bk-notes" rows="2" class="w-full p-3 text-sm rf-input">${esc(d.notes)}</textarea>
          `;
        } else if (d.locationType === 'online') {
          stepBody = `
            <h2 class="text-base font-semibold rf-text mb-3">${t('step5Title')}</h2>
            <div class="p-4 rounded-xl rf-card-elevated text-xs rf-text-secondary leading-relaxed mb-3">
              ${t('onlineNoAddress')}
            </div>
            <label class="block text-xs font-medium rf-text-secondary mb-1.5">${t('locationNotesLabel')} (${t('optional')})</label>
            <textarea id="bk-notes" rows="2" class="w-full p-3 text-sm rf-input">${esc(d.notes)}</textarea>
          `;
        } else {
          const isHome = d.locationType === 'client_home';
          const isGym = d.locationType === 'client_gym';
          stepBody = `
            <h2 class="text-base font-semibold rf-text mb-3">${t('step5Title')}</h2>
            ${isHome ? `<p class="text-xs rf-text-accent mb-3 p-2.5 rounded-xl" style="background:var(--rf-accent-soft)">${t('homePrivacyNotice')}</p>` : ''}
            <div class="space-y-3">
              ${
                !isHome
                  ? `<div>
                      <label class="block text-xs font-medium rf-text-secondary mb-1">${isGym ? t('gymNameLabel') : t('outdoorSpotLabel')}</label>
                      <input type="text" id="bk-gym-name" value="${esc(d.gymName)}" required class="w-full px-3.5 py-2.5 text-sm rf-input" />
                    </div>`
                  : ''
              }
              <div>
                <label class="block text-xs font-medium rf-text-secondary mb-1">${t('addressLabel')}</label>
                <input type="text" id="bk-address" value="${esc(d.address)}" required class="w-full px-3.5 py-2.5 text-sm rf-input" />
              </div>
              <div>
                <label class="block text-xs font-medium rf-text-secondary mb-1">${t('locationNotesLabel')} (${t('optional')})</label>
                <textarea id="bk-notes" rows="2" class="w-full p-3 text-sm rf-input">${esc(d.notes)}</textarea>
              </div>
            </div>
          `;
        }
      } else {
        // Step 6 & 7: Summary + Submit
        stepBody = `
          <h2 class="text-base font-semibold rf-text mb-3">${t('step6Title')}</h2>
          <div class="p-4 rounded-xl rf-card-elevated space-y-2.5 text-xs">
            <div class="flex justify-between"><span class="rf-text-muted">Coach</span><strong class="rf-text">${esc(coach.name)}</strong></div>
            <div class="flex justify-between"><span class="rf-text-muted">${t('step1Title')}</span><strong class="rf-text">${esc(d.sessionType)}</strong></div>
            <div class="flex justify-between"><span class="rf-text-muted">${t('step2Title')}</span><strong class="rf-text">${locationLabel(d.locationType, t)}</strong></div>
            <div class="flex justify-between"><span class="rf-text-muted">${t('step4Title')}</span><strong class="rf-text rf-tabular">${I18n.formatDate(d.date)} • ${esc(d.time)} (${d.durationMin} ${t('minutes')})</strong></div>
            <div class="border-t pt-2 flex justify-between" style="border-color:var(--rf-border)">
              <span class="rf-text-muted">${t('priceLabel')}</span>
              <span class="rf-text rf-tabular font-medium">${basePrice != null ? I18n.formatCurrency(basePrice) : t('priceNotConfigured')}</span>
            </div>
            ${
              travelFee > 0
                ? `<div class="flex justify-between"><span class="rf-text-muted">${t('travelFeeLabel')}</span><span class="rf-text rf-tabular">${I18n.formatCurrency(travelFee)}</span></div>`
                : ''
            }
            <div class="flex justify-between text-sm font-bold">
              <span class="rf-text">${t('totalCostLabel')}</span>
              <span class="rf-text-accent rf-tabular">${totalCost != null ? I18n.formatCurrency(totalCost) : t('priceNotConfigured')}</span>
            </div>
            ${
              cfg.cancellationPolicy
                ? `<p class="text-[11px] rf-text-muted pt-1 border-t" style="border-color:var(--rf-border)">${t('cancellationPolicyLabel')}: ${esc(cfg.cancellationPolicy)}</p>`
                : ''
            }
          </div>
          <p class="text-[11px] rf-text-muted mt-3">${t('paymentFutureNote')}</p>
        `;
      }

      return `
        <div class="max-w-xl mx-auto space-y-4 rf-animate-in">
          <div class="flex items-center justify-between">
            <button type="button" data-coach-view="overview" class="rf-btn-ghost px-3 py-1.5 text-xs">← ${t('back')}</button>
            <span class="text-xs font-semibold rf-text-muted rf-tabular">${t('stepOf', { step: Math.min(step, 7) })}</span>
          </div>
          <div class="h-1.5 rounded-full overflow-hidden" style="background:var(--rf-surface-subtle)">
            <div class="h-full rounded-full transition-all" style="width:${Math.round((step / 7) * 100)}%;background:var(--rf-accent)"></div>
          </div>

          <div class="rf-card p-5">
            ${stepBody}
            <div class="flex items-center justify-between gap-3 mt-6">
              <button type="button" id="btn-bk-prev" ${step === 1 ? 'disabled' : ''} class="rf-btn-secondary px-4 py-2.5 text-xs">${t('back')}</button>
              ${
                step < 6
                  ? `<button type="button" id="btn-bk-next" class="rf-btn-primary px-5 py-2.5 text-xs">${t('next')}</button>`
                  : `<button type="button" id="btn-bk-submit" class="rf-btn-primary px-5 py-2.5 text-sm">${t('submitBookingBtn')}</button>`
              }
            </div>
          </div>
        </div>
      `;
    }

    // Sub-view: WEEKLY CHECK-IN
    if (ui.coachView === 'checkin') {
      const ck = profile.checkin;
      const bioItems = [
        { key: 'workoutAdherence', label: t('bioWorkout') },
        { key: 'nutritionAdherence', label: t('bioNutrition') },
        { key: 'sleepQuality', label: t('bioSleep') },
        { key: 'energyLevel', label: t('bioEnergy') },
        { key: 'stressLevel', label: t('bioStress') }
      ];
      const photoSlots = [
        { key: 'front', label: 'Front', sample: Store.SAMPLE_PHOTOS.frontSample },
        { key: 'side', label: 'Side', sample: Store.SAMPLE_PHOTOS.sideSample },
        { key: 'back', label: 'Back', sample: Store.SAMPLE_PHOTOS.backSample }
      ];

      return `
        <div class="max-w-xl mx-auto space-y-4 rf-animate-in">
          <div class="flex items-center justify-between">
            <button type="button" data-coach-view="overview" class="rf-btn-ghost px-3 py-1.5 text-xs">← ${t('back')}</button>
            <h1 class="text-base font-bold rf-text">${t('checkinTitle')}</h1>
            <span class="rf-badge rf-badge-accent">${esc(ck.status)}</span>
          </div>

          <div class="rf-card p-5 space-y-4">
            <div>
              <label class="block text-xs font-medium rf-text-secondary mb-2">${t('currentWeightLabel')}</label>
              <div class="flex items-center gap-2">
                <button type="button" id="btn-weight-minus" class="rf-btn-secondary px-3 py-2.5 text-xs rf-tabular">-0.1</button>
                <input type="number" step="0.1" id="checkin-weight-input" value="${ck.weight}" class="flex-1 py-2 text-center text-lg font-bold rf-input rf-tabular" />
                <button type="button" id="btn-weight-plus" class="rf-btn-secondary px-3 py-2.5 text-xs rf-tabular">+0.1</button>
              </div>
            </div>

            <div class="space-y-3 pt-2">
              <h3 class="text-xs font-semibold rf-text-secondary uppercase tracking-wider">${t('biofeedbackTitle')}</h3>
              ${bioItems
                .map((item) => {
                  const val = ck.metrics[item.key] || 5;
                  return `
                  <div>
                    <div class="flex justify-between text-xs mb-1">
                      <span class="rf-text">${item.label}</span>
                      <span class="font-semibold rf-text-accent rf-tabular">${val}/10</span>
                    </div>
                    <div class="grid grid-cols-10 gap-1">
                      ${[1, 2, 3, 4, 5, 6, 7, 8, 9, 10]
                        .map(
                          (n) => `
                        <button type="button" data-bio-metric="${item.key}:${n}"
                          class="h-7 rounded-lg text-xs font-semibold rf-tabular transition ${
                            val === n ? 'rf-btn-primary' : 'rf-btn-secondary'
                          }">
                          ${n}
                        </button>
                      `
                        )
                        .join('')}
                    </div>
                  </div>
                `;
                })
                .join('')}
            </div>

            <div>
              <h3 class="text-xs font-semibold rf-text-secondary mb-2">${t('photosCheckinTitle')}</h3>
              <div class="grid grid-cols-3 gap-2">
                ${photoSlots
                  .map(
                    (slot) => `
                  <div class="p-2 rounded-xl rf-card-elevated text-center space-y-1.5">
                    <div class="h-24 rounded-lg bg-[#101110] overflow-hidden flex items-center justify-center">
                      ${ck.photos[slot.key] ? `<img src="${ck.photos[slot.key]}" alt="${slot.label}" class="w-full h-full object-cover" />` : `<span class="text-[10px] rf-text-muted">—</span>`}
                    </div>
                    <div class="flex gap-1">
                      <label class="flex-1 py-1 rounded-lg rf-btn-secondary text-[10px] cursor-pointer">
                        ${t('uploadPhoto')}
                        <input type="file" accept="image/*" data-photo-upload="${slot.key}" class="hidden" />
                      </label>
                      <button type="button" data-photo-sample="${slot.key}" class="px-1.5 py-1 rounded-lg rf-badge-accent text-[10px] font-semibold">
                        ${t('useSample')}
                      </button>
                    </div>
                  </div>
                `
                  )
                  .join('')}
              </div>
            </div>

            <div>
              <label class="block text-xs font-medium rf-text-secondary mb-1.5">${t('notesReflection')}</label>
              <textarea id="checkin-notes-input" rows="3" class="w-full p-3 text-sm rf-input">${esc(ck.notes)}</textarea>
            </div>

            <button type="button" id="btn-submit-checkin" class="rf-btn-primary w-full py-3 text-sm">
              ${t('submitCheckinBtn')}
            </button>
          </div>
        </div>
      `;
    }

    // Default: COACH OVERVIEW HUB (Clear 3 actions + Booking History)
    const myBookings = (state.bookings || []).filter((b) => b.clientId === user.id);
    const relStatusLabel = rel ? t('rel' + rel.status) : t('relActive');

    return `
      <div class="space-y-5 rf-animate-in">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <h1 class="text-2xl font-bold rf-text">${t('coachHubTitle')}</h1>
          <span class="rf-badge rf-badge-accent">${t('relationshipStatus')}: ${relStatusLabel}</span>
        </div>

        <!-- Assigned Coach Card -->
        <div class="rf-card p-5 flex flex-wrap items-center justify-between gap-4">
          <div class="flex items-center gap-3.5">
            <div class="w-12 h-12 rounded-2xl flex items-center justify-center font-bold text-base" style="background:var(--rf-accent-soft);color:var(--rf-accent-text)">
              ${esc(coach.name.slice(0, 2).toUpperCase())}
            </div>
            <div>
              <h2 class="text-base font-bold rf-text">${esc(coach.name)}</h2>
              <p class="text-xs rf-text-muted">${esc(coach.specialty || 'Personal Trainer')}</p>
            </div>
          </div>
          <div class="flex items-center gap-2">
            ${profile.unreadByClient > 0 ? `<span class="rf-badge rf-badge-accent">${profile.unreadByClient} ${t('unreadMessages')}</span>` : ''}
            <button type="button" id="btn-disconnect-coach" class="rf-btn-ghost px-3 py-1.5 text-xs">${t('disconnectCoachBtn')}</button>
          </div>
        </div>

        <!-- 3 Clear Action Cards -->
        <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
          <button type="button" data-coach-view="chat" class="rf-card-interactive p-5 text-left flex flex-col justify-between">
            <div>
              <span class="rf-badge rf-badge-accent mb-3">1</span>
              <h3 class="text-base font-semibold rf-text">${t('actionChatTitle')}</h3>
              <p class="text-xs rf-text-secondary mt-1">${t('actionChatDesc')}</p>
            </div>
            <span class="text-xs font-semibold rf-text-accent mt-4">${t('actionChatTitle')} →</span>
          </button>

          <button type="button" data-coach-view="booking" class="rf-card-interactive p-5 text-left flex flex-col justify-between">
            <div>
              <span class="rf-badge rf-badge-neutral mb-3">2</span>
              <h3 class="text-base font-semibold rf-text">${t('actionBookTitle')}</h3>
              <p class="text-xs rf-text-secondary mt-1">${t('actionBookDesc')}</p>
            </div>
            <span class="text-xs font-semibold rf-text-accent mt-4">${t('bookSessionCTA')} →</span>
          </button>

          <button type="button" data-coach-view="checkin" class="rf-card-interactive p-5 text-left flex flex-col justify-between">
            <div>
              <span class="rf-badge rf-badge-neutral mb-3">3</span>
              <h3 class="text-base font-semibold rf-text">${t('actionCheckinTitle')}</h3>
              <p class="text-xs rf-text-secondary mt-1">${t('actionCheckinDesc')}</p>
            </div>
            <span class="text-xs font-semibold rf-text-accent mt-4">${esc(profile.checkin.status)} →</span>
          </button>
        </div>

        <!-- Client Bookings List -->
        <div class="rf-card p-5">
          <h3 class="text-sm font-semibold rf-text mb-3">${t('myBookingsTitle')}</h3>
          ${
            myBookings.length === 0
              ? `<p class="text-xs rf-text-muted">${t('noUpcomingSession')}</p>`
              : `<div class="space-y-3">
                ${myBookings
                  .map(
                    (bk) => `
                  <div class="p-4 rounded-xl rf-card-elevated flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <div class="flex flex-wrap items-center gap-2 mb-1">
                        ${bookingStatusBadge(bk.status, t)}
                        <span class="text-xs font-semibold rf-text rf-tabular">${I18n.formatDate(bk.date)} • ${esc(bk.time)}</span>
                      </div>
                      <p class="text-sm font-medium rf-text">${esc(bk.sessionType)} (${bk.durationMin} ${t('minutes')})</p>
                      <p class="text-xs rf-text-muted">${locationLabel(bk.locationType, t)} • ${bk.totalCost != null ? I18n.formatCurrency(bk.totalCost) : t('priceNotConfigured')}</p>
                      ${
                        bk.status === 'Rescheduled' && bk.rescheduleProposal
                          ? `<p class="text-xs rf-text-accent mt-1">${t('bookingRescheduled')}: ${I18n.formatDate(bk.rescheduleProposal.date)} ${esc(bk.rescheduleProposal.time)}</p>`
                          : ''
                      }
                    </div>
                    <div class="flex items-center gap-2">
                      ${
                        bk.status === 'Rescheduled'
                          ? `<button type="button" data-accept-reschedule="${bk.id}" class="rf-btn-primary px-3 py-1.5 text-xs">${t('acceptReschedule')}</button>
                             <button type="button" data-cancel-booking="${bk.id}" class="rf-btn-danger px-3 py-1.5 text-xs">${t('declineReschedule')}</button>`
                          : bk.status === 'Pending' || bk.status === 'Confirmed'
                            ? `<button type="button" data-cancel-booking="${bk.id}" class="rf-btn-secondary px-3 py-1.5 text-xs">${t('cancelBookingBtn')}</button>`
                            : ''
                      }
                    </div>
                  </div>
                `
                  )
                  .join('')}
              </div>`
          }
        </div>
      </div>
    `;
  }

  // -------------------- PROFILE & SETTINGS --------------------

  function renderProfile(user, profile) {
    const Store = window.REPFIT.Store;
    const t = window.REPFIT.I18n.t;
    const esc = Store.escapeHtml;
    const prefs = Store.getPreferences();
    const np = profile.notificationPrefs || {};

    return `
      <div class="max-w-2xl mx-auto space-y-5 rf-animate-in">
        <div class="flex items-center justify-between">
          <h1 class="text-2xl font-bold rf-text">${t('profileTitle')}</h1>
          <button type="button" data-logout class="rf-btn-danger px-4 py-2 text-xs">${t('logout')}</button>
        </div>

        <!-- Account -->
        <form id="client-profile-form" class="rf-card p-5 space-y-4">
          <h2 class="text-sm font-semibold rf-text">${t('accountSection')}</h2>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label class="block text-xs rf-text-secondary mb-1">${t('fullNameLabel')}</label>
              <input type="text" id="prof-name" value="${esc(user.name)}" required class="w-full px-3 py-2 text-sm rf-input" />
            </div>
            <div>
              <label class="block text-xs rf-text-secondary mb-1">${t('emailLabel')}</label>
              <input type="email" id="prof-email" value="${esc(user.email)}" required class="w-full px-3 py-2 text-sm rf-input" />
            </div>
          </div>

          <h2 class="text-sm font-semibold rf-text pt-2">${t('goalsSection')}</h2>
          <div class="grid grid-cols-2 gap-3">
            <div>
              <label class="block text-xs rf-text-secondary mb-1">${t('targetWeightLabel')}</label>
              <input type="number" step="0.1" id="prof-target-weight" value="${profile.goal.targetWeight}" class="w-full px-3 py-2 text-sm rf-input rf-tabular" />
            </div>
            <div>
              <label class="block text-xs rf-text-secondary mb-1">${t('weeklyTarget')}</label>
              <input type="number" min="1" max="7" id="prof-weekly-target" value="${profile.goal.weeklyTargetSessions || 4}" class="w-full px-3 py-2 text-sm rf-input rf-tabular" />
            </div>
          </div>

          <button type="submit" class="rf-btn-primary px-5 py-2.5 text-sm">${t('saveProfileBtn')}</button>
        </form>

        <!-- Appearance & Language -->
        <div class="rf-card p-5 space-y-4">
          <h2 class="text-sm font-semibold rf-text">${t('appearance')} & ${t('language')}</h2>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label class="block text-xs rf-text-secondary mb-1.5">${t('appearance')}</label>
              <div class="grid grid-cols-3 gap-1.5">
                ${[
                  { id: 'dark', label: t('themeDark') },
                  { id: 'light', label: t('themeLight') },
                  { id: 'system', label: t('themeSystem') }
                ]
                  .map(
                    (th) => `
                  <button type="button" data-pref-theme="${th.id}"
                    class="py-2 rounded-xl text-xs font-semibold border transition ${
                      prefs.theme === th.id ? 'rf-btn-primary' : 'rf-btn-secondary'
                    }">
                    ${th.label}
                  </button>
                `
                  )
                  .join('')}
              </div>
            </div>
            <div>
              <label class="block text-xs rf-text-secondary mb-1.5">${t('language')}</label>
              <div class="grid grid-cols-2 gap-1.5">
                <button type="button" data-pref-lang="id"
                  class="py-2 rounded-xl text-xs font-semibold border transition ${prefs.lang === 'id' ? 'rf-btn-primary' : 'rf-btn-secondary'}">
                  ${t('langId')}
                </button>
                <button type="button" data-pref-lang="en"
                  class="py-2 rounded-xl text-xs font-semibold border transition ${prefs.lang === 'en' ? 'rf-btn-primary' : 'rf-btn-secondary'}">
                  ${t('langEn')}
                </button>
              </div>
            </div>
          </div>
          <div>
            <label class="block text-xs rf-text-secondary mb-1.5">${t('liquidGlass')}</label>
            <div class="grid grid-cols-2 gap-1.5">
              <button type="button" data-pref-glass="on"
                class="py-2 rounded-xl text-xs font-semibold border transition ${prefs.liquidGlass !== false ? 'rf-btn-primary' : 'rf-btn-secondary'}">
                ${t('liquidGlassOn')}
              </button>
              <button type="button" data-pref-glass="off"
                class="py-2 rounded-xl text-xs font-semibold border transition ${prefs.liquidGlass === false ? 'rf-btn-primary' : 'rf-btn-secondary'}">
                ${t('liquidGlassOff')}
              </button>
            </div>
          </div>
        </div>

        <!-- Notifications -->
        <div class="rf-card p-5 space-y-3">
          <h2 class="text-sm font-semibold rf-text">${t('notificationsSection')}</h2>
          ${[
            { key: 'workoutReminders', label: t('notifWorkout') },
            { key: 'bookingUpdates', label: t('notifBooking') },
            { key: 'coachMessages', label: t('notifMessages') },
            { key: 'checkinReminders', label: t('notifCheckin') }
          ]
            .map(
              (n) => `
            <label class="flex items-center justify-between py-1.5 text-sm rf-text-secondary cursor-pointer">
              <span>${n.label}</span>
              <input type="checkbox" data-notif-pref="${n.key}" ${np[n.key] !== false ? 'checked' : ''} class="w-4 h-4 accent-[#A5D65E]" />
            </label>
          `
            )
            .join('')}
        </div>

        <p class="text-[11px] rf-text-muted">${t('demoModeNotice')}</p>
      </div>
    `;
  }

  // -------------------- MODALS & CHARTS --------------------

  function renderModals(user, profile) {
    const modalRoot = document.getElementById('modal-root');
    if (!modalRoot) return;
    const t = window.REPFIT.I18n.t;

    if (ui.showAddMeasurementModal) {
      const latest = profile.measurements[0] || {};
      modalRoot.innerHTML = `
        <div class="fixed inset-0 z-50 rf-modal-backdrop flex items-end sm:items-center justify-center p-4">
          <div class="w-full max-w-md rf-modal-panel p-5 rf-animate-in">
            <div class="flex items-center justify-between mb-4">
              <h3 class="text-base font-bold rf-text">${t('addMeasurement')}</h3>
              <button type="button" id="close-meas-modal" class="rf-btn-ghost px-2.5 py-1 text-sm">✕</button>
            </div>
            <form id="add-measurement-form" class="grid grid-cols-2 gap-3 text-xs">
              <div>
                <label class="block rf-text-secondary mb-1">${t('bodyWeight')} (${t('kg')})</label>
                <input type="number" step="0.1" id="m-weight" value="${latest.weight || 76.5}" required class="w-full px-3 py-2 rf-input rf-tabular" />
              </div>
              <div>
                <label class="block rf-text-secondary mb-1">${t('bodyFat')}</label>
                <input type="number" step="0.1" id="m-bf" value="${latest.bodyFat || 13.8}" class="w-full px-3 py-2 rf-input rf-tabular" />
              </div>
              <div>
                <label class="block rf-text-secondary mb-1">${t('chest')} (${t('cm')})</label>
                <input type="number" step="0.1" id="m-chest" value="${latest.chest || 104}" class="w-full px-3 py-2 rf-input rf-tabular" />
              </div>
              <div>
                <label class="block rf-text-secondary mb-1">${t('waist')} (${t('cm')})</label>
                <input type="number" step="0.1" id="m-waist" value="${latest.waist || 79}" class="w-full px-3 py-2 rf-input rf-tabular" />
              </div>
              <div>
                <label class="block rf-text-secondary mb-1">${t('arms')} (${t('cm')})</label>
                <input type="number" step="0.1" id="m-arms" value="${latest.arms || 38.5}" class="w-full px-3 py-2 rf-input rf-tabular" />
              </div>
              <div>
                <label class="block rf-text-secondary mb-1">${t('thighs')} (${t('cm')})</label>
                <input type="number" step="0.1" id="m-thighs" value="${latest.thighs || 59}" class="w-full px-3 py-2 rf-input rf-tabular" />
              </div>
              <div class="col-span-2 pt-2">
                <button type="submit" class="rf-btn-primary w-full py-2.5 text-sm">${t('save')}</button>
              </div>
            </form>
          </div>
        </div>
      `;
      modalRoot.querySelector('#close-meas-modal').addEventListener('click', () => {
        ui.showAddMeasurementModal = false;
        modalRoot.innerHTML = '';
      });
      modalRoot.querySelector('#add-measurement-form').addEventListener('submit', (e) => {
        e.preventDefault();
        const w = parseFloat(modalRoot.querySelector('#m-weight').value);
        const bf = parseFloat(modalRoot.querySelector('#m-bf').value) || null;
        const chest = parseFloat(modalRoot.querySelector('#m-chest').value) || null;
        const waist = parseFloat(modalRoot.querySelector('#m-waist').value) || null;
        const arms = parseFloat(modalRoot.querySelector('#m-arms').value) || null;
        const thighs = parseFloat(modalRoot.querySelector('#m-thighs').value) || null;
        window.REPFIT.Store.updateState((draft) => {
          const cp = draft.clients[user.id];
          cp.measurements.unshift({
            date: new Date().toISOString().slice(0, 10),
            label: new Date().toISOString().slice(5, 10),
            weight: w,
            bodyFat: bf,
            chest,
            waist,
            arms,
            thighs,
            shoulders: latest.shoulders || null
          });
          cp.goal.currentWeight = w;
          cp.checkin.weight = w;
        });
        ui.showAddMeasurementModal = false;
        modalRoot.innerHTML = '';
        window.REPFIT.Store.showToast(t('save'));
      });
      return;
    }

    modalRoot.innerHTML = '';
  }

  function mountCharts(profile) {
    const Charts = window.REPFIT.Charts;
    if (ui.nav !== 'progress') return;

    if (ui.progressTab === 'overview') {
      const tf = profile.progressByTimeframe && (profile.progressByTimeframe[ui.period] || profile.progressByTimeframe['1M']);
      const series = tf
        ? tf.weightSeries
        : [...profile.measurements].reverse().map((m) => ({ label: m.label, value: m.weight }));
      Charts.renderSingleLineChart(document.getElementById('chart-weight-trend'), series, { unit: 'kg' });
    } else if (ui.progressTab === 'body') {
      const unitMap = { weight: 'kg', bodyFat: '%', waist: 'cm', chest: 'cm', arms: 'cm' };
      const series = [...profile.measurements]
        .reverse()
        .filter((m) => m[ui.bodyChartMetric] != null)
        .map((m) => ({ label: m.label, value: m[ui.bodyChartMetric] }));
      Charts.renderSingleLineChart(document.getElementById('chart-body-metric'), series, {
        unit: unitMap[ui.bodyChartMetric] || ''
      });
    } else if (ui.progressTab === 'strength') {
      const tf = profile.progressByTimeframe && (profile.progressByTimeframe[ui.period] || profile.progressByTimeframe['1M']);
      if (tf) {
        Charts.renderDualLineChart(
          document.getElementById('chart-strength-dual'),
          tf.strengthSeries.labels,
          { name: 'Incline DB Press', values: tf.strengthSeries.inclineDb },
          { name: 'Squat 1RM', values: tf.strengthSeries.squat1rm }
        );
        Charts.renderVolumeBarChart(document.getElementById('chart-volume-bars'), tf.weeklyVolume);
      } else {
        const el1 = document.getElementById('chart-strength-dual');
        const el2 = document.getElementById('chart-volume-bars');
        if (el1) el1.innerHTML = `<p class="text-xs rf-text-muted py-6 text-center">—</p>`;
        if (el2) el2.innerHTML = `<p class="text-xs rf-text-muted py-6 text-center">—</p>`;
      }
    }
  }

  function bindEvents(container, user, profile) {
    bindCustomPrograms(container, user, profile);
    const Store = window.REPFIT.Store;
    const t = window.REPFIT.I18n.t;
    
        // Main navigation
    container.querySelectorAll('[data-go-nav]').forEach((btn) => {
      btn.addEventListener('click', () => {
        ui.nav = btn.dataset.goNav;

        if (btn.dataset.trainingTab) {
          ui.trainingTab = btn.dataset.trainingTab;
        }

        if (ui.nav === 'coach') {
          ui.coachView = 'overview';
        }

        render(container, user);
      });
    });

    // Liquid Glass: isolated gesture and spring animation.
    const dock = container.querySelector('.rf-mobile-dock');
    if (dock) {
      const glass = dock.querySelector('.rf-liquid-indicator');
      const items = [...dock.querySelectorAll('.rf-dock-item')];
      const active = items.find(b => b.classList.contains('is-active'));
      if (glass && active) {
        const enabled = () => document.documentElement.dataset.glass !== 'off';
        const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
        const rect = b => ({x:b.offsetLeft,y:b.offsetTop,w:b.offsetWidth,h:b.offsetHeight});
        const target = rect(active);
        let p = enabled() && ui.prevDockRect?.w ? {...ui.prevDockRect} : {...target};
        ui.prevDockRect = null;
        let goal = {...target}, velocity = {x:0,y:0,w:0,h:0}, frame=0, last=0, gesture=null, stretch=1, stretchGoal=1, sv=0;
        const draw = () => {
          glass.style.width = `${p.w}px`; glass.style.height = `${p.h}px`;
          glass.style.transform = `translate3d(${p.x}px,${p.y}px,0)`;
          glass.style.scale = `${stretch} ${1-(stretch-1)*.35}`;
          glass.style.opacity = '1';
        };
        const tick = now => {
          frame=0; if (!dock.isConnected) return;
          const dt=Math.min(.032,last?(now-last)/1000:1/60); last=now;
          let moving=false;
          for(const k of ['x','y','w','h']) {
            velocity[k]+=(420*(goal[k]-p[k])-36*velocity[k])*dt;
            p[k]+=velocity[k]*dt;
            if(Math.abs(goal[k]-p[k])>.08 || Math.abs(velocity[k])>.1) moving=true;
          }
          sv+=(420*(stretchGoal-stretch)-36*sv)*dt; stretch+=sv*dt;
          if(Math.abs(stretchGoal-stretch)>.001 || Math.abs(sv)>.01) moving=true;
          if(!moving){p={...goal};stretch=stretchGoal;last=0;}
          draw(); if(moving) frame=requestAnimationFrame(tick);
        };
        const wake=()=>{if(reduced||!enabled()){p={...goal};stretch=1;draw();return;} if(!frame){last=0;frame=requestAnimationFrame(tick);}};
        const aim=(r,scale=1)=>{goal={...r};stretchGoal=scale;wake();};
        const xOf=e=>e.clientX-dock.getBoundingClientRect().left-dock.clientLeft;
        const nearest=x=>items.reduce((a,b)=>Math.abs(b.offsetLeft+b.offsetWidth/2-x)<Math.abs(a.offsetLeft+a.offsetWidth/2-x)?b:a,items[0]);
        draw(); wake();
        const down=(id,x)=>{if(!enabled()||gesture)return;gesture={id,start:x,offset:x-(p.x+p.w/2),drag:false};aim(rect(nearest(x)),1.08);};
        const move=(id,x)=>{if(!gesture||gesture.id!==id)return; if(Math.abs(x-gesture.start)>3)gesture.drag=true; if(!gesture.drag)return;
          const r=rect(nearest(x)); r.x=Math.max(items[0].offsetLeft,Math.min(items[items.length-1].offsetLeft+items[items.length-1].offsetWidth-r.w,x-r.w/2));
          aim(r,1.15);
        };
        const finish=(id,x,cancel)=>{if(!gesture||gesture.id!==id)return;const dragged=gesture.drag;gesture=null;const b=cancel?active:nearest(x);aim(rect(b));if(dragged&&!cancel){b.click();return true;}return false;};
        // Touch events explicitly prevent browser scrolling only during a dock gesture.
        dock.addEventListener('touchstart',e=>{if(e.touches.length!==1||!enabled())return;const t=e.changedTouches[0];down(t.identifier,xOf(t));},{passive:true});
        dock.addEventListener('touchmove',e=>{if(!gesture)return;const t=[...e.changedTouches].find(t=>t.identifier===gesture.id);if(t){move(t.identifier,xOf(t));if(gesture.drag&&e.cancelable)e.preventDefault();}},{passive:false});
        dock.addEventListener('touchend',e=>{if(!gesture)return;const t=[...e.changedTouches].find(t=>t.identifier===gesture.id);if(t){if(gesture.drag&&e.cancelable)e.preventDefault();finish(t.identifier,xOf(t),false);}},{passive:false});
        dock.addEventListener('touchcancel',()=>{gesture=null;aim(rect(active));});
        dock.addEventListener('pointerdown',e=>{if(e.pointerType==='touch'||e.button!==0||!enabled())return;down(e.pointerId,xOf(e));});
        dock.addEventListener('pointermove',e=>{if(e.pointerType==='touch')return;if(gesture){move(e.pointerId,xOf(e));if(gesture.drag&&!dock.hasPointerCapture(e.pointerId))dock.setPointerCapture(e.pointerId);}else if(e.pointerType==='mouse'&&enabled())aim(rect(nearest(xOf(e))));});
        dock.addEventListener('pointerup',e=>{if(e.pointerType!=='touch')finish(e.pointerId,xOf(e),false);});
        dock.addEventListener('pointercancel',e=>{if(e.pointerType!=='touch')finish(e.pointerId,xOf(e),true);});
        dock.addEventListener('pointerleave',()=>{if(!gesture)aim(rect(active));});
        const resize=()=>{if(!gesture)aim(rect(active));};
        window.addEventListener('resize',resize);
        ui.dockCleanup=()=>{cancelAnimationFrame(frame);window.removeEventListener('resize',resize);};
      }
    }

    container.querySelectorAll('[data-open-chat]').forEach((btn) => {
      btn.addEventListener('click', () => {
        ui.nav = 'coach';
        ui.coachView = 'chat';
        Store.updateState((draft) => {
          draft.clients[user.id].unreadByClient = 0;
        });
      });
    });

    container.querySelectorAll('[data-open-booking]').forEach((btn) => {
      btn.addEventListener('click', () => {
        ui.nav = 'coach';
        ui.coachView = 'booking';
        ui.bookingStep = 1;
        render(container, user);
      });
    });

    container.querySelectorAll('[data-open-checkin]').forEach((btn) => {
      btn.addEventListener('click', () => {
        ui.nav = 'coach';
        ui.coachView = 'checkin';
        render(container, user);
      });
    });

    container.querySelectorAll('[data-logout]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (ui.restTimerInterval) clearInterval(ui.restTimerInterval);
        ui.restTimerInterval = null;
        ui.restTimerRunning = false;
        ui.activeWorkoutSession = null;
        ui.nav = 'home';
        ui.coachView = 'overview';
        Store.setSession(null);
      });
    });

    // Home -> Start Program Workout
    const startWorkoutBtn = container.querySelector('#btn-home-start-workout');
    const launchProgBtn = container.querySelector('#btn-launch-program-workout');
    const startProgramSession = () => {
      ui.nav = 'training';
      ui.activeWorkoutSession = {
        source: 'program',
        environment: 'Gym',
        title: profile.todayWorkout.title,
        exercises: JSON.parse(JSON.stringify(profile.todayWorkout.exercises)),
        currentExIdx: 0,
        startedAt: Date.now(),
        finishedSummary: null
      };
      render(container, user);
    };
    if (startWorkoutBtn) startWorkoutBtn.addEventListener('click', startProgramSession);
    if (launchProgBtn) launchProgBtn.addEventListener('click', startProgramSession);

    // Training sub-tabs & Independent Workout
    container.querySelectorAll('[data-training-tab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        ui.trainingTab = btn.dataset.trainingTab;
        render(container, user);
      });
    });

    container.querySelectorAll('[data-select-program-day]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const [pid, did] = btn.dataset.selectProgramDay.split(':');
        const prog = Store.getState().programs.find((p) => p.id === pid);
        const day = prog && prog.days.find((d) => d.id === did);
        if (!day) return;
        Store.updateState((draft) => {
          draft.clients[user.id].todayWorkout = Store.buildWorkoutFromDay(day, true, prog.name);
        });
        Store.showToast(day.name);
      });
    });

    container.querySelectorAll('[data-ind-env]').forEach((btn) => {
      btn.addEventListener('click', () => {
        ui.indEnv = btn.dataset.indEnv;
        render(container, user);
      });
    });
    container.querySelectorAll('[data-ind-equip]').forEach((btn) => {
      btn.addEventListener('click', () => {
        ui.indEquip = btn.dataset.indEquip;
        render(container, user);
      });
    });

    const btnStartInd = container.querySelector('#btn-start-independent');
    if (btnStartInd) {
      btnStartInd.addEventListener('click', () => {
        const envMap = { home: t('envHome'), gym: t('envGym'), outdoor: t('envOutdoor'), other: t('envOther') };
        ui.activeWorkoutSession = {
          source: 'independent',
          environment: envMap[ui.indEnv] || 'Gym',
          title: `${t('independentTitle')} (${envMap[ui.indEnv]})`,
          exercises: generateIndependentExercises(ui.indEnv, ui.indEquip),
          currentExIdx: 0,
          startedAt: Date.now(),
          finishedSummary: null
        };
        render(container, user);
      });
    }

    // Active Workout Session Handlers
    if (ui.activeWorkoutSession) {
      const sess = ui.activeWorkoutSession;
      const exitBtn = container.querySelector('#btn-exit-active-workout');
      if (exitBtn) {
        exitBtn.addEventListener('click', () => {
          ui.activeWorkoutSession = null;
          render(container, user);
        });
      }
      const closeSumBtn = container.querySelector('#btn-close-workout-summary');
      if (closeSumBtn) {
        closeSumBtn.addEventListener('click', () => {
          ui.activeWorkoutSession = null;
          ui.trainingTab = 'history';
          render(container, user);
        });
      }
      container.querySelectorAll('[data-jump-ex]').forEach((btn) => {
        btn.addEventListener('click', () => {
          sess.currentExIdx = Number(btn.dataset.jumpEx);
          render(container, user);
        });
      });
      const prevEx = container.querySelector('#btn-prev-ex');
      const nextEx = container.querySelector('#btn-next-ex');
      const skipEx = container.querySelector('#btn-skip-exercise');
      if (prevEx) prevEx.addEventListener('click', () => { sess.currentExIdx = Math.max(0, sess.currentExIdx - 1); render(container, user); });
      if (nextEx) nextEx.addEventListener('click', () => { sess.currentExIdx = Math.min(sess.exercises.length - 1, sess.currentExIdx + 1); render(container, user); });
      if (skipEx) skipEx.addEventListener('click', () => { sess.currentExIdx = (sess.currentExIdx + 1) % sess.exercises.length; render(container, user); });

      container.querySelectorAll('[data-set-weight]').forEach((inp) => {
        inp.addEventListener('change', () => {
          const [exId, setId] = inp.dataset.setWeight.split(':');
          const ex = sess.exercises.find((e) => e.id === exId);
          const s = ex && ex.sets.find((st) => st.id === setId);
          if (s) s.weight = Number(inp.value) || 0;
        });
      });
      container.querySelectorAll('[data-set-reps]').forEach((inp) => {
        inp.addEventListener('change', () => {
          const [exId, setId] = inp.dataset.setReps.split(':');
          const ex = sess.exercises.find((e) => e.id === exId);
          const s = ex && ex.sets.find((st) => st.id === setId);
          if (s) s.reps = Number(inp.value) || 0;
        });
      });
      container.querySelectorAll('[data-toggle-session-set]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const [exId, setId] = btn.dataset.toggleSessionSet.split(':');
          const ex = sess.exercises.find((e) => e.id === exId);
          const s = ex && ex.sets.find((st) => st.id === setId);
          if (s) s.done = !s.done;
          if (sess.source === 'program') {
            Store.updateState((draft) => {
              draft.clients[user.id].todayWorkout.exercises = JSON.parse(JSON.stringify(sess.exercises));
            });
          } else {
            render(container, user);
          }
        });
      });

      const timerToggle = container.querySelector('#btn-timer-toggle');
      const timerReset = container.querySelector('#btn-timer-reset');
      if (timerToggle) {
        timerToggle.addEventListener('click', () => {
          if (ui.restTimerRunning) {
            clearInterval(ui.restTimerInterval);
            ui.restTimerInterval = null;
            ui.restTimerRunning = false;
            render(container, user);
          } else {
            ui.restTimerRunning = true;
            ui.restTimerInterval = setInterval(() => {
              if (ui.restTimerSeconds > 0) {
                ui.restTimerSeconds -= 1;
                const d = document.getElementById('rest-timer-display');
                if (d) d.textContent = `${String(Math.floor(ui.restTimerSeconds / 60)).padStart(2, '0')}:${String(ui.restTimerSeconds % 60).padStart(2, '0')}`;
              } else {
                clearInterval(ui.restTimerInterval);
                ui.restTimerInterval = null;
                ui.restTimerRunning = false;
                ui.restTimerSeconds = 90;
                Store.showToast(t('restTimer'));
                render(container, user);
              }
            }, 1000);
            render(container, user);
          }
        });
      }
      if (timerReset) {
        timerReset.addEventListener('click', () => {
          if (ui.restTimerInterval) clearInterval(ui.restTimerInterval);
          ui.restTimerInterval = null;
          ui.restTimerRunning = false;
          ui.restTimerSeconds = 90;
          render(container, user);
        });
      }

      const finishFn = () => {
        const doneSets = sess.exercises.reduce((a, e) => a + e.sets.filter((s) => s.done).length, 0);
        if (doneSets === 0) {
          Store.showToast(t('noExercisesCheck'), 'warn');
          return;
        }
        const volumeKg = Math.round(
          sess.exercises.reduce((a, e) => a + e.sets.reduce((sa, s) => sa + (s.done ? s.weight * s.reps : 0), 0), 0)
        );
        const durationMin = Math.max(10, Math.round((Date.now() - sess.startedAt) / 60000) || 45);
        const newLog = {
          id: 'wh_' + Date.now().toString(36),
          date: new Date().toISOString().slice(0, 10),
          dayNum: new Date().getDate(),
          source: sess.source,
          environment: sess.environment,
          title: sess.title,
          durationMin,
          totalSets: doneSets,
          volumeKg,
          prBadge: null,
          exercises: sess.exercises.map((ex) => {
            const c = ex.sets.filter((s) => s.done);
            return {
              name: ex.name,
              summary: c.length ? `${c.length} × ${c[0].weight} kg (${c.map((x) => x.reps).join(', ')})` : 'Skipped'
            };
          })
        };
        sess.finishedSummary = newLog;
        Store.updateState((draft) => {
          draft.clients[user.id].workoutHistory.unshift(newLog);
        });
        Store.showToast(t('workoutLoggedToast'));
      };
      const f1 = container.querySelector('#btn-finish-workout');
      const f2 = container.querySelector('#btn-finish-workout-bottom');
      if (f1) f1.addEventListener('click', finishFn);
      if (f2) f2.addEventListener('click', finishFn);
    }

    // History calendar
    container.querySelectorAll('[data-cal-day]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const d = Number(btn.dataset.calDay);
        ui.selectedHistoryDay = ui.selectedHistoryDay === d ? null : d;
        render(container, user);
      });
    });
    const clearDayBtn = container.querySelector('#btn-clear-day-filter');
    if (clearDayBtn) clearDayBtn.addEventListener('click', () => { ui.selectedHistoryDay = null; render(container, user); });
    container.querySelectorAll('[data-expand-workout]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.expandWorkout;
        ui.expandedWorkoutId = ui.expandedWorkoutId === id ? null : id;
        render(container, user);
      });
    });

    // Progress tabs & filters
    container.querySelectorAll('[data-progress-tab]').forEach((btn) => {
      btn.addEventListener('click', () => { ui.progressTab = btn.dataset.progressTab; render(container, user); });
    });
    container.querySelectorAll('[data-period]').forEach((btn) => {
      btn.addEventListener('click', () => { ui.period = btn.dataset.period; render(container, user); });
    });
    container.querySelectorAll('[data-body-metric]').forEach((btn) => {
      btn.addEventListener('click', () => { ui.bodyChartMetric = btn.dataset.bodyMetric; render(container, user); });
    });
    const btnAddMeas = container.querySelector('#btn-open-add-meas');
    if (btnAddMeas) btnAddMeas.addEventListener('click', () => { ui.showAddMeasurementModal = true; renderModals(user, profile); });
    container.querySelectorAll('[data-compare-mode]').forEach((btn) => {
      btn.addEventListener('click', () => { ui.compareMode = btn.dataset.compareMode; render(container, user); });
    });
    container.querySelectorAll('[data-compare-side]').forEach((btn) => {
      btn.addEventListener('click', () => { ui.compareToggleSide = btn.dataset.compareSide; render(container, user); });
    });
    const compareRange = container.querySelector('#compare-range');
    const sliderWrap = container.querySelector('#photo-compare-slider');
    if (compareRange && sliderWrap) {
      const updateSplit = (pct) => {
        ui.compareSliderPct = Math.max(5, Math.min(95, pct));
        const after = sliderWrap.querySelector('.compare-after-layer');
        const handle = sliderWrap.querySelector('.compare-handle');
        if (after) after.style.clipPath = `inset(0 ${100 - ui.compareSliderPct}% 0 0)`;
        if (handle) handle.style.left = `${ui.compareSliderPct}%`;
        compareRange.value = ui.compareSliderPct;
      };
      compareRange.addEventListener('input', (e) => updateSplit(Number(e.target.value)));
    }
    container.querySelectorAll('[data-muscle-view]').forEach((btn) => {
      btn.addEventListener('click', () => { ui.muscleViewMode = btn.dataset.muscleView; render(container, user); });
    });
    container.querySelectorAll('[data-muscle]').forEach((el) => {
      el.addEventListener('click', () => { ui.selectedMuscle = el.dataset.muscle; render(container, user); });
    });

    // Coach hub navigation & connect
    const btnDisconnectCoach = container.querySelector('#btn-disconnect-coach');
    if (btnDisconnectCoach) {
      btnDisconnectCoach.addEventListener('click', () => {
        Store.updateState((draft) => {
          const oldCid = draft.clients[user.id].coachId;
          draft.clients[user.id].coachId = null;
          (draft.relationships || []).forEach((r) => {
            if (r.clientId === user.id && (!oldCid || r.coachId === oldCid)) r.status = 'Ended';
          });
        });
        Store.showToast(t('coachDisconnectedToast'));
      });
    }
    container.querySelectorAll('[data-connect-coach]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const cid = btn.dataset.connectCoach;
        Store.updateState((draft) => {
          draft.clients[user.id].coachId = cid;
          const existing = (draft.relationships || []).find((r) => r.clientId === user.id && r.coachId === cid);
          if (existing) {
            existing.status = 'Active';
          } else {
            draft.relationships.push({
              id: `rel_${user.id}_${cid}`,
              clientId: user.id,
              coachId: cid,
              status: 'Active',
              createdAt: new Date().toISOString()
            });
          }
        });
      });
    });

    container.querySelectorAll('[data-coach-view]').forEach((btn) => {
      btn.addEventListener('click', () => {
        ui.coachView = btn.dataset.coachView;
        if (ui.coachView === 'chat') {
          Store.updateState((draft) => {
            draft.clients[user.id].unreadByClient = 0;
          });
        } else {
          render(container, user);
        }
      });
    });

    // Chat send & share workout
    const chatForm = container.querySelector('#client-chat-form');
    if (chatForm) {
      chatForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const inp = container.querySelector('#client-chat-input');
        const txt = inp.value.trim();
        if (!txt) return;
        Store.updateState((draft) => {
          const cp = draft.clients[user.id];
          cp.messages.push({ id: 'm_' + Date.now().toString(36), sender: 'client', senderName: user.name.split(' ')[0], text: txt, time: Store.formatNowTime() });
          cp.unreadByCoach = (cp.unreadByCoach || 0) + 1;
        });
      });
    }
    const shareWBtn = container.querySelector('#btn-share-latest-workout');
    if (shareWBtn && profile.workoutHistory[0]) {
      shareWBtn.addEventListener('click', () => {
        const w = profile.workoutHistory[0];
        Store.updateState((draft) => {
          const cp = draft.clients[user.id];
          cp.messages.push({
            id: 'm_' + Date.now().toString(36),
            sender: 'client',
            senderName: user.name.split(' ')[0],
            text: `[Workout Log] ${w.title} — ${w.totalSets} sets, ${w.volumeKg.toLocaleString()} kg (${w.durationMin} min)`,
            time: Store.formatNowTime()
          });
          cp.unreadByCoach = (cp.unreadByCoach || 0) + 1;
        });
      });
    }

    // 7-Step Booking handlers
    container.querySelectorAll('[data-bk-service]').forEach((btn) => {
      btn.addEventListener('click', () => { ui.bookingDraft.sessionType = btn.dataset.bkService; render(container, user); });
    });
    container.querySelectorAll('[data-bk-loc]').forEach((btn) => {
      btn.addEventListener('click', () => { ui.bookingDraft.locationType = btn.dataset.bkLoc; render(container, user); });
    });
    container.querySelectorAll('[data-bk-dur]').forEach((btn) => {
      btn.addEventListener('click', () => { ui.bookingDraft.durationMin = Number(btn.dataset.bkDur); render(container, user); });
    });
    container.querySelectorAll('[data-bk-date]').forEach((btn) => {
      btn.addEventListener('click', () => { ui.bookingDraft.date = btn.dataset.bkDate; ui.bookingDraft.time = ''; render(container, user); });
    });
    container.querySelectorAll('[data-bk-time]').forEach((btn) => {
      btn.addEventListener('click', () => { ui.bookingDraft.time = btn.dataset.bkTime; render(container, user); });
    });

    const saveStep5Fields = () => {
      const addrEl = container.querySelector('#bk-address');
      const gymEl = container.querySelector('#bk-gym-name');
      const notesEl = container.querySelector('#bk-notes');
      if (addrEl) ui.bookingDraft.address = addrEl.value.trim();
      if (gymEl) ui.bookingDraft.gymName = gymEl.value.trim();
      if (notesEl) ui.bookingDraft.notes = notesEl.value.trim();
    };

    const btnBkPrev = container.querySelector('#btn-bk-prev');
    const btnBkNext = container.querySelector('#btn-bk-next');
    const btnBkSubmit = container.querySelector('#btn-bk-submit');
    if (btnBkPrev) {
      btnBkPrev.addEventListener('click', () => {
        saveStep5Fields();
        ui.bookingStep = Math.max(1, ui.bookingStep - 1);
        render(container, user);
      });
    }
    if (btnBkNext) {
      btnBkNext.addEventListener('click', () => {
        saveStep5Fields();
        if (ui.bookingStep === 4 && !ui.bookingDraft.time) {
          Store.showToast(t('selectTimeLabel'), 'warn');
          return;
        }
        if (ui.bookingStep === 5 && (ui.bookingDraft.locationType === 'client_home' || ui.bookingDraft.locationType === 'client_gym' || ui.bookingDraft.locationType === 'outdoor') && !ui.bookingDraft.address) {
          Store.showToast(t('addressLabel'), 'warn');
          return;
        }
        ui.bookingStep = Math.min(6, ui.bookingStep + 1);
        render(container, user);
      });
    }
    if (btnBkSubmit) {
      btnBkSubmit.addEventListener('click', () => {
        const coach = Store.getClientCoach(profile);
        if (!coach) return;
        const cfg = coach.ptConfig || Store.createDefaultPtConfig(false);
        const d = ui.bookingDraft;
        if (Store.isSlotBooked(coach.id, d.date, d.time)) {
          Store.showToast(t('slotBookedLabel'), 'danger');
          ui.bookingStep = 4;
          render(container, user);
          return;
        }
        const basePrice = cfg.prices && cfg.prices[d.locationType] != null ? Number(cfg.prices[d.locationType]) : null;
        const travelFee = d.locationType === 'client_home' && basePrice != null ? Number(cfg.travelFeeHomeVisit || 0) : 0;
        const totalCost = basePrice != null ? basePrice + travelFee : null;

        Store.updateState((draft) => {
          draft.bookings.unshift({
            id: 'bk_' + Date.now().toString(36),
            clientId: user.id,
            coachId: coach.id,
            sessionType: d.sessionType,
            locationType: d.locationType,
            locationDetails: {
              gymName: d.locationType === 'coach_gym' ? cfg.coachGymName : d.gymName,
              address: d.locationType === 'coach_gym' ? cfg.coachGymAddress : d.address,
              notes: d.notes
            },
            durationMin: d.durationMin,
            date: d.date,
            time: d.time,
            price: basePrice,
            travelFee,
            totalCost,
            cancellationPolicy: cfg.cancellationPolicy || '',
            status: 'Pending',
            rescheduleProposal: null,
            createdAt: new Date().toISOString()
          });
        });
        ui.coachView = 'overview';
        ui.bookingStep = 1;
        ui.bookingDraft.time = '';
        Store.showToast(t('bookingSubmittedToast'));
      });
    }

    container.querySelectorAll('[data-accept-reschedule]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const bid = btn.dataset.acceptReschedule;
        Store.updateState((draft) => {
          const bk = draft.bookings.find((b) => b.id === bid);
          if (bk && bk.rescheduleProposal) {
            bk.date = bk.rescheduleProposal.date;
            bk.time = bk.rescheduleProposal.time;
            bk.rescheduleProposal = null;
            bk.status = 'Confirmed';
          }
        });
      });
    });
    container.querySelectorAll('[data-cancel-booking]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const bid = btn.dataset.cancelBooking;
        Store.updateState((draft) => {
          const bk = draft.bookings.find((b) => b.id === bid);
          if (bk) bk.status = 'Cancelled';
        });
      });
    });

    // Weekly Check-in handlers
    const wMinus = container.querySelector('#btn-weight-minus');
    const wPlus = container.querySelector('#btn-weight-plus');
    const wInp = container.querySelector('#checkin-weight-input');
    if (wMinus) wMinus.addEventListener('click', () => Store.updateState((d) => { d.clients[user.id].checkin.weight = Number((d.clients[user.id].checkin.weight - 0.1).toFixed(1)); }));
    if (wPlus) wPlus.addEventListener('click', () => Store.updateState((d) => { d.clients[user.id].checkin.weight = Number((d.clients[user.id].checkin.weight + 0.1).toFixed(1)); }));
    if (wInp) wInp.addEventListener('change', () => Store.updateState((d) => { const v = parseFloat(wInp.value); if (!isNaN(v)) d.clients[user.id].checkin.weight = Number(v.toFixed(1)); }));
    container.querySelectorAll('[data-bio-metric]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const [k, v] = btn.dataset.bioMetric.split(':');
        Store.updateState((d) => { d.clients[user.id].checkin.metrics[k] = Number(v); });
      });
    });
    container.querySelectorAll('[data-photo-sample]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const slot = btn.dataset.photoSample;
        const map = { front: Store.SAMPLE_PHOTOS.frontSample, side: Store.SAMPLE_PHOTOS.sideSample, back: Store.SAMPLE_PHOTOS.backSample };
        Store.updateState((d) => { d.clients[user.id].checkin.photos[slot] = map[slot]; });
      });
    });
    container.querySelectorAll('[data-photo-upload]').forEach((inp) => {
      inp.addEventListener('change', (e) => {
        const f = e.target.files && e.target.files[0];
        if (!f) return;
        const slot = inp.dataset.photoUpload;
        const r = new FileReader();
        r.onload = () => Store.updateState((d) => { d.clients[user.id].checkin.photos[slot] = r.result; });
        r.readAsDataURL(f);
      });
    });
    const submitCkBtn = container.querySelector('#btn-submit-checkin');
    if (submitCkBtn) {
      submitCkBtn.addEventListener('click', () => {
        const nVal = container.querySelector('#checkin-notes-input') ? container.querySelector('#checkin-notes-input').value.trim() : '';
        Store.updateState((draft) => {
          const cp = draft.clients[user.id];
          cp.checkin.notes = nVal;
          cp.checkin.status = 'Submitted';
          cp.checkin.submittedAt = Store.formatNowTime();
          cp.unreadByCoach = (cp.unreadByCoach || 0) + 1;
        });
        ui.coachView = 'overview';
        Store.showToast(t('checkinSavedToast'));
      });
    }

    // Profile & Settings handlers
    const profForm = container.querySelector('#client-profile-form');
    if (profForm) {
      profForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const name = container.querySelector('#prof-name').value.trim();
        const email = container.querySelector('#prof-email').value.trim().toLowerCase();
        const tw = parseFloat(container.querySelector('#prof-target-weight').value);
        const wt = parseInt(container.querySelector('#prof-weekly-target').value, 10);
        if (!name || !email) {
          Store.showToast(t('errRequiredFields'), 'danger');
          return;
        }
        const dup = Store.getState().users.some((u) => u.id !== user.id && u.email.toLowerCase() === email);
        if (dup) {
          Store.showToast(t('errProfileEmailTaken'), 'danger');
          return;
        }
        Store.updateState((draft) => {
          const u = draft.users.find((x) => x.id === user.id);
          if (u) { u.name = name; u.email = email; }
          draft.clients[user.id].name = name;
          draft.clients[user.id].email = email;
          if (!isNaN(tw)) draft.clients[user.id].goal.targetWeight = tw;
          if (!isNaN(wt)) draft.clients[user.id].goal.weeklyTargetSessions = wt;
        });
        Store.setSession({ ...user, name, email });
        Store.showToast(t('profileSavedToast'));
      });
    }
    container.querySelectorAll('[data-pref-theme]').forEach((btn) => {
      btn.addEventListener('click', () => Store.setPreferences({ theme: btn.dataset.prefTheme }));
    });
    container.querySelectorAll('[data-pref-lang]').forEach((btn) => {
      btn.addEventListener('click', () => Store.setPreferences({ lang: btn.dataset.prefLang }));
    });
    container.querySelectorAll('[data-pref-glass]').forEach((btn) => {
      btn.addEventListener('click', () => Store.setPreferences({ liquidGlass: btn.dataset.prefGlass === 'on' }));
    });
    container.querySelectorAll('[data-notif-pref]').forEach((chk) => {
      chk.addEventListener('change', () => {
        const key = chk.dataset.notifPref;
        Store.updateState((draft) => {
          draft.clients[user.id].notificationPrefs = draft.clients[user.id].notificationPrefs || {};
          draft.clients[user.id].notificationPrefs[key] = chk.checked;
        });
      });
    });
  }

  function render(container, user) {
    const Store = window.REPFIT.Store;
    const t = window.REPFIT.I18n.t;
    const esc = Store.escapeHtml;
    const profile = Store.ensureClientProfile(user);

    const navItems = [
      { id: 'home', label: t('navHome') },
      { id: 'training', label: t('navTraining') },
      { id: 'progress', label: t('navProgress') },
      { id: 'coach', label: t('navCoach') },
      { id: 'profile', label: t('navProfile') }
    ];

    let pageHtml = '';
    if (ui.nav === 'training') pageHtml = renderTraining(user, profile);
    else if (ui.nav === 'progress') pageHtml = renderProgress(profile);
    else if (ui.nav === 'coach') pageHtml = renderCoachSection(user, profile);
    else if (ui.nav === 'profile') pageHtml = renderProfile(user, profile);
    else pageHtml = renderHome(user, profile);

    // Preserve the actual visual position across the existing full render.
    const oldDock = container.querySelector('.rf-mobile-dock');
    const oldGlass = oldDock?.querySelector('.rf-liquid-indicator');
    if (oldGlass && oldDock.offsetWidth && oldGlass.offsetWidth) {
      const m = new DOMMatrixReadOnly(getComputedStyle(oldGlass).transform === 'none' ? undefined : getComputedStyle(oldGlass).transform);
      ui.prevDockRect = { x: m.m41, y: m.m42, w: oldGlass.offsetWidth, h: oldGlass.offsetHeight };
    }
    if (ui.dockCleanup) { ui.dockCleanup(); ui.dockCleanup = null; }
    container.innerHTML = `
      <div class="min-h-screen flex flex-col lg:flex-row">
        <!-- Desktop Sidebar -->
        <aside class="hidden lg:flex lg:flex-col lg:w-64 lg:shrink-0 border-r px-4 py-5 justify-between rf-glass-chrome lg:sticky lg:top-0 lg:h-screen">
          <div class="space-y-6">
            <div class="px-2">${window.REPFIT.Logo.render('compact')}</div>
            <nav class="space-y-1">
              ${navItems
                .map(
                  (item) => `
                <button type="button" data-go-nav="${item.id}" class="rf-nav-item w-full text-left ${ui.nav === item.id ? 'is-active' : ''}">
                  ${navSvg(item.id)}
                  <span>${item.label}</span>
                  ${item.id === 'coach' && profile.unreadByClient > 0 ? `<span class="ml-auto rf-badge rf-badge-accent">${profile.unreadByClient}</span>` : ''}
                </button>
              `
                )
                .join('')}
            </nav>
          </div>
          <div class="pt-4 border-t space-y-2" style="border-color:var(--rf-border)">
            <div class="px-2">
              <p class="text-xs font-semibold rf-text truncate">${esc(user.name)}</p>
              <p class="text-[11px] rf-text-muted truncate">${esc(user.email)}</p>
            </div>
            <button type="button" data-logout class="rf-btn-ghost w-full text-left px-2 py-2 text-xs" style="color:var(--rf-danger)">
              ${t('logout')}
            </button>
          </div>
        </aside>

        <!-- Main Responsive Content -->
        <div class="flex-1 flex flex-col min-w-0">
          <!-- Mobile Top Header -->
          <header class="lg:hidden sticky top-0 z-20 px-4 py-3 border-b flex items-center justify-between rf-glass-chrome">
            <div>${window.REPFIT.Logo.render('compact')}</div>
            <span class="text-xs font-medium rf-text-secondary truncate max-w-[140px]">${esc(user.name)}</span>
          </header>

          <main class="flex-1 w-full max-w-5xl mx-auto px-4 sm:px-6 py-5 rf-pb-mobile-nav">
            ${pageHtml}
          </main>
        </div>

        <!-- Floating iPhone-Style Liquid Glass Bottom Dock -->
        <div class="lg:hidden fixed inset-x-0 bottom-0 z-30 px-3 pointer-events-none"
             style="padding-bottom:calc(0.65rem + env(safe-area-inset-bottom, 0px))">
          <nav class="pointer-events-auto max-w-md mx-auto rf-mobile-dock grid grid-cols-5 p-1.5 gap-1">
            <span class="rf-liquid-indicator" aria-hidden="true"></span>
            ${navItems
              .map((item) => {
                const active = ui.nav === item.id;
                return `
                <button type="button" data-go-nav="${item.id}"
                  class="rf-dock-item relative flex flex-col items-center justify-center gap-0.5 py-1.5 px-1 text-[10.5px] font-medium ${
                    active ? 'is-active font-semibold' : 'rf-text-muted'
                  }">
                  ${navSvg(item.id)}
                  <span class="truncate max-w-full">${item.label}</span>
                  ${item.id === 'coach' && profile.unreadByClient > 0 ? `<span class="absolute top-1 right-2.5 w-2 h-2 rounded-full" style="background:var(--rf-accent)"></span>` : ''}
                </button>
              `;
              })
              .join('')}
          </nav>
        </div>
      </div>
    `;

    mountCharts(profile);
    bindEvents(container, user, profile);
    renderModals(user, profile);

    if (ui.nav === 'coach' && ui.coachView === 'chat') {
      const th = document.getElementById('client-chat-thread');
      if (th) th.scrollTop = th.scrollHeight;
    }
  }

  window.REPFIT.ClientApp = { render };
})();
