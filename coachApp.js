(function () {
  window.REPFIT = window.REPFIT || {};

  const ui = {
    nav: 'overview', // 'overview' | 'clients' | 'programs' | 'schedule' | 'inbox' | 'settings'
    clientTab: 'overview', // 'overview' | 'program' | 'history' | 'progress' | 'checkins' | 'bookings' | 'messages' | 'notes'
    clientSearch: '',
    clientFilter: 'all', // 'all' | 'attention' | 'active' | 'pending'
    scheduleFilter: 'all', // 'all' | 'Pending' | 'Confirmed' | 'Rescheduled' | 'Completed'
    rescheduleId: null,
    editingProgram: null,
    prevDockRect: null
  };

  function navSvg(id) {
    const map = {
      overview: `<svg class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24"><rect x="3" y="3" width="7" height="9" rx="2"/><rect x="14" y="3" width="7" height="5" rx="2"/><rect x="14" y="12" width="7" height="9" rx="2"/><rect x="3" y="16" width="7" height="5" rx="2"/></svg>`,
      clients: `<svg class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2"/><circle cx="9" cy="7" r="4"/><path stroke-linecap="round" stroke-linejoin="round" d="M23 21v-2a4 4 0 00-3-3.87M16 3.13a4 4 0 010 7.75"/></svg>`,
      programs: `<svg class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M6.5 6.5v11M17.5 6.5v11M3.5 9v6M20.5 9v6M6.5 12h11"/></svg>`,
      schedule: `<svg class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="18" rx="2"/><path stroke-linecap="round" d="M16 2v4M8 2v4M3 10h18"/></svg>`,
      inbox: `<svg class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z"/></svg>`,
      settings: `<svg class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24"><circle cx="12" cy="12" r="3"/><path stroke-linecap="round" stroke-linejoin="round" d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 010 2.83 2 2 0 01-2.83 0l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-4 0v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 01-2.83-2.83l.06-.06a1.65 1.65 0 00.33-1.82 1.65 1.65 0 00-1.51-1H3a2 2 0 010-4h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 012.83-2.83l.06.06a1.65 1.65 0 001.82.33H9a1.65 1.65 0 001-1.51V3a2 2 0 014 0v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 012.83 2.83l-.06.06a1.65 1.65 0 00-.33 1.82V9c.26.6.82 1.02 1.51 1H21a2 2 0 010 4h-.09a1.65 1.65 0 00-1.51 1z"/></svg>`
    };
    return map[id] || '';
  }

  function checkinBadge(status, t) {
    const map = {
      'Feedback Received': { cls: 'rf-badge-accent', label: t('statusFeedback') },
      'Reviewed by Trainer': { cls: 'rf-badge-info', label: t('statusReviewed') },
      Submitted: { cls: 'rf-badge-warn', label: t('statusSubmitted') },
      'Ready to Submit': { cls: 'rf-badge-neutral', label: t('statusReady') }
    };
    const item = map[status] || { cls: 'rf-badge-neutral', label: status };
    return `<span class="rf-badge ${item.cls}">${item.label}</span>`;
  }

  function bookingBadge(status, t) {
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

  function needsAttention(entry, bookings) {
    const cp = entry.profile;
    const hasPendingCk = cp.checkin && cp.checkin.status === 'Submitted';
    const hasPendingBk = bookings.some((b) => b.clientId === entry.user.id && b.status === 'Pending');
    const hasUnread = (cp.unreadByCoach || 0) > 0;
    const lowAdh = (cp.adherenceScore || 0) < 75;
    return hasPendingCk || hasPendingBk || hasUnread || lowAdh;
  }

  /* ─── 1. OVERVIEW TAB ─── */
  function renderOverview(user, clients, bookings) {
    const Store = window.REPFIT.Store;
    const I18n = window.REPFIT.I18n;
    const t = I18n.t;
    const esc = Store.escapeHtml;

    const pendingBookings = bookings.filter((b) => b.status === 'Pending');
    const pendingCheckins = clients.filter((c) => c.profile.checkin && c.profile.checkin.status === 'Submitted');
    const unreadClients = clients.filter((c) => (c.profile.unreadByCoach || 0) > 0);
    const totalUnread = unreadClients.reduce((acc, c) => acc + (c.profile.unreadByCoach || 0), 0);
    const confirmedSessions = bookings.filter((b) => b.status === 'Confirmed' || b.status === 'Rescheduled');

    const actions = [];
    pendingBookings.forEach((b) => {
      const c = clients.find((x) => x.user.id === b.clientId);
      actions.push({
        type: 'booking',
        id: b.id,
        clientId: b.clientId,
        badge: 'rf-badge-warn',
        badgeText: t('reasonPendingBooking'),
        title: `${c ? c.user.name : 'Client'} — ${b.sessionType}`,
        sub: `${I18n.formatDate(b.date)} • ${b.time} (${locationLabel(b.locationType, t)})`
      });
    });
    pendingCheckins.forEach((c) => {
      actions.push({
        type: 'checkin',
        clientId: c.user.id,
        badge: 'rf-badge-info',
        badgeText: t('reasonPendingCheckin'),
        title: `${c.user.name} — ${c.profile.checkin.weekLabel}`,
        sub: `${c.profile.checkin.weight} kg • ${c.profile.checkin.submittedAt}`
      });
    });
    unreadClients.forEach((c) => {
      actions.push({
        type: 'chat',
        clientId: c.user.id,
        badge: 'rf-badge-accent',
        badgeText: `${c.profile.unreadByCoach} ${t('unreadInboxMetric')}`,
        title: c.user.name,
        sub: (c.profile.messages[c.profile.messages.length - 1] || {}).text || ''
      });
    });

    return `
      <div class="space-y-5 rf-animate-in">
        <div class="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p class="text-xs rf-text-muted">${esc(user.specialty || t('portalCoachTitle'))}</p>
            <h1 class="text-2xl font-bold rf-text tracking-tight mt-0.5">${t('coachOverviewTitle')}</h1>
          </div>
          <div class="flex items-center gap-2">
            <button type="button" data-coach-nav="schedule" class="rf-btn-secondary px-3.5 py-2 text-xs">${t('coachNavSchedule')}</button>
            <button type="button" data-coach-nav="programs" class="rf-btn-primary px-3.5 py-2 text-xs">${t('coachNavPrograms')}</button>
          </div>
        </div>

        <!-- 4 KPI Cards -->
        <div class="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
          <button type="button" data-coach-nav="clients" class="rf-card-interactive p-4 text-left">
            <p class="text-xs rf-text-muted">${t('activeClientsMetric')}</p>
            <p class="text-2xl font-bold rf-text rf-tabular mt-1">${clients.length}</p>
          </button>
          <button type="button" data-coach-nav="schedule" class="rf-card-interactive p-4 text-left">
            <p class="text-xs rf-text-muted">${t('pendingBookingsMetric')}</p>
            <p class="text-2xl font-bold rf-tabular mt-1" style="color:${pendingBookings.length ? 'var(--rf-warn)' : 'var(--rf-text)'}">${pendingBookings.length}</p>
          </button>
          <button type="button" data-coach-nav="clients" class="rf-card-interactive p-4 text-left">
            <p class="text-xs rf-text-muted">${t('pendingCheckinsMetric')}</p>
            <p class="text-2xl font-bold rf-tabular mt-1" style="color:${pendingCheckins.length ? 'var(--rf-info)' : 'var(--rf-text)'}">${pendingCheckins.length}</p>
          </button>
          <button type="button" data-coach-nav="inbox" class="rf-card-interactive p-4 text-left">
            <p class="text-xs rf-text-muted">${t('unreadInboxMetric')}</p>
            <p class="text-2xl font-bold rf-text-accent rf-tabular mt-1">${totalUnread}</p>
          </button>
        </div>

        <div class="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <!-- Action Required -->
          <div class="lg:col-span-7 rf-card p-5 space-y-3">
            <div class="flex items-center justify-between">
              <h2 class="text-sm font-semibold rf-text">${t('actionNeededTitle')}</h2>
              <span class="rf-badge rf-badge-neutral rf-tabular">${actions.length}</span>
            </div>
            ${
              actions.length === 0
                ? `<p class="text-xs rf-text-muted py-4">${t('noActionsNeeded')}</p>`
                : `<div class="space-y-2.5">
                  ${actions
                    .map(
                      (a) => `
                    <div class="p-3.5 rounded-xl rf-card-elevated flex flex-wrap items-center justify-between gap-3">
                      <div class="min-w-0 flex-1">
                        <span class="rf-badge ${a.badge} mb-1">${a.badgeText}</span>
                        <p class="text-sm font-semibold rf-text truncate">${esc(a.title)}</p>
                        <p class="text-xs rf-text-muted truncate">${esc(a.sub)}</p>
                      </div>
                      <button type="button" data-jump-action="${a.type}:${esc(a.clientId)}" class="rf-btn-primary px-3.5 py-2 text-xs shrink-0">
                        ${t('reviewNow')}
                      </button>
                    </div>
                  `
                    )
                    .join('')}
                </div>`
            }
          </div>

          <!-- Upcoming Sessions -->
          <div class="lg:col-span-5 rf-card p-5 space-y-3">
            <div class="flex items-center justify-between">
              <h2 class="text-sm font-semibold rf-text">${t('upcomingSessionsTitle')}</h2>
              <button type="button" data-coach-nav="schedule" class="text-xs rf-text-accent font-medium">${t('all')} →</button>
            </div>
            ${
              confirmedSessions.length === 0
                ? `<p class="text-xs rf-text-muted py-4">${t('noUpcomingSession')}</p>`
                : `<div class="space-y-2.5">
                  ${confirmedSessions
                    .slice(0, 4)
                    .map((bk) => {
                      const c = clients.find((x) => x.user.id === bk.clientId);
                      return `
                      <div class="p-3.5 rounded-xl rf-card-elevated space-y-1">
                        <div class="flex items-center justify-between gap-2">
                          <span class="text-xs font-semibold rf-text">${esc(c ? c.user.name : 'Client')}</span>
                          ${bookingBadge(bk.status, t)}
                        </div>
                        <p class="text-xs rf-text-secondary rf-tabular">${I18n.formatDate(bk.date)} • ${esc(bk.time)} (${bk.durationMin} ${t('minutes')})</p>
                        <p class="text-[11px] rf-text-muted">${locationLabel(bk.locationType, t)}</p>
                      </div>
                    `;
                    })
                    .join('')}
                </div>`
            }
          </div>
        </div>
      </div>
    `;
  }

  /* ─── 2. MY CLIENTS TAB ─── */
  function renderClients(user, clients, bookings, programs) {
    const Store = window.REPFIT.Store;
    const I18n = window.REPFIT.I18n;
    const t = I18n.t;
    const esc = Store.escapeHtml;
    const state = Store.getState();

    if (clients.length === 0) {
      return `
        <div class="rf-card p-8 text-center space-y-2 rf-animate-in">
          <h1 class="text-lg font-bold rf-text">${t('noClientsAssigned')}</h1>
          <p class="text-xs rf-text-muted">${t('noClientsSub')}</p>
        </div>
      `;
    }

    const q = ui.clientSearch.trim().toLowerCase();
    const filtered = clients.filter((entry) => {
      if (q && !entry.user.name.toLowerCase().includes(q) && !entry.user.email.toLowerCase().includes(q)) return false;
      if (ui.clientFilter === 'attention') return needsAttention(entry, bookings);
      if (ui.clientFilter === 'active') return entry.relationship.status === 'Active';
      if (ui.clientFilter === 'pending') return entry.relationship.status === 'Pending';
      return true;
    });

    let selectedId = state.selectedCoachClientId;
    if (!clients.some((c) => c.user.id === selectedId)) {
      selectedId = clients[0].user.id;
    }
    const activeEntry = clients.find((c) => c.user.id === selectedId) || clients[0];
    const cp = activeEntry.profile;
    const cu = activeEntry.user;
    const rel = activeEntry.relationship;
    const ck = cp.checkin;
    const latestMeas = cp.measurements[0] || { weight: cp.goal.currentWeight, bodyFat: '—' };
    const clientBookings = bookings.filter((b) => b.clientId === cu.id);

    const tabs = [
      { id: 'overview', label: t('clientTabOverview') },
      { id: 'program', label: t('clientTabProgram') },
      { id: 'history', label: t('clientTabHistory') },
      { id: 'progress', label: t('clientTabProgress') },
      { id: 'checkins', label: t('clientTabCheckins') },
      { id: 'bookings', label: t('clientTabBookings') },
      { id: 'messages', label: t('clientTabMessages') },
      { id: 'notes', label: t('clientTabNotes') }
    ];

    let tabBody = '';
    if (ui.clientTab === 'program') {
      tabBody = `
        <div class="space-y-4">
          <div class="rf-card p-5 space-y-3">
            <div class="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p class="text-xs rf-text-muted">${t('todaysWorkout')}</p>
                <h3 class="text-base font-bold rf-text">${esc(cp.todayWorkout.title)}</h3>
              </div>
              <span class="rf-badge rf-badge-neutral">${esc(cp.programUpdate.updatedAt || '—')}</span>
            </div>
            <div class="space-y-2">
              ${cp.todayWorkout.exercises
                .map(
                  (ex) => `
                <div class="p-3 rounded-xl rf-card-elevated flex items-center justify-between gap-2">
                  <div>
                    <p class="text-sm font-medium rf-text">${esc(ex.name)}</p>
                    <p class="text-xs rf-text-muted">${esc(ex.muscleGroup)} • ${esc(ex.target)}</p>
                  </div>
                  <span class="text-xs rf-tabular rf-text-secondary">${ex.sets.length} ${t('sets')}</span>
                </div>
              `
                )
                .join('')}
            </div>
          </div>

          <div class="rf-card p-5 space-y-3">
            <h3 class="text-sm font-semibold rf-text">${t('quickOverloadTitle')}</h3>
            <input type="text" id="coach-adjust-note" value="${esc(cp.todayWorkout.targetNote || '')}" class="w-full px-3.5 py-2.5 text-xs rf-input" />
            <div class="flex flex-wrap gap-2">
              <button type="button" id="btn-push-quick-adjust" class="rf-btn-primary px-4 py-2.5 text-xs">${t('pushQuickAdjustBtn')}</button>
              <button type="button" data-coach-nav="programs" class="rf-btn-secondary px-4 py-2.5 text-xs">${t('coachNavPrograms')}</button>
            </div>
          </div>
        </div>
      `;
    } else if (ui.clientTab === 'history') {
      tabBody = `
        <div class="rf-card p-5 space-y-3">
          <h3 class="text-sm font-semibold rf-text">${t('clientTabHistory')} (${cp.workoutHistory.length})</h3>
          ${
            cp.workoutHistory.length === 0
              ? `<p class="text-xs rf-text-muted">—</p>`
              : cp.workoutHistory
                  .map(
                    (wh) => `
                <div class="p-3.5 rounded-xl rf-card-elevated space-y-2">
                  <div class="flex flex-wrap items-center justify-between gap-2">
                    <div class="flex items-center gap-2">
                      <span class="rf-badge ${wh.source === 'independent' ? 'rf-badge-neutral' : 'rf-badge-accent'}">
                        ${wh.source === 'independent' ? t('independentBadge') : t('coachProgramBadge')}
                      </span>
                      <span class="text-sm font-semibold rf-text">${esc(wh.title)}</span>
                    </div>
                    <span class="text-xs rf-text-muted rf-tabular">${I18n.formatDate(wh.date)} • ${wh.volumeKg.toLocaleString()} kg</span>
                  </div>
                  <div class="flex flex-wrap gap-2 text-xs rf-text-secondary">
                    ${(wh.exercises || []).map((ex) => `<span class="px-2 py-0.5 rounded-lg rf-badge-neutral">${esc(ex.name)}: ${esc(ex.summary)}</span>`).join('')}
                  </div>
                </div>
              `
                  )
                  .join('')
          }
        </div>
      `;
    } else if (ui.clientTab === 'progress') {
      tabBody = `
        <div class="space-y-4">
          <div class="rf-card p-5">
            <h3 class="text-sm font-semibold rf-text mb-3">${t('bodyWeight')} (${t('measurementTrend')})</h3>
            <div id="coach-client-weight-chart"></div>
          </div>
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div class="rf-card p-5 space-y-2">
              <h3 class="text-sm font-semibold rf-text">${t('personalRecords')}</h3>
              ${
                cp.prs.length === 0
                  ? `<p class="text-xs rf-text-muted">—</p>`
                  : cp.prs
                      .map(
                        (pr) => `
                    <div class="p-3 rounded-xl rf-card-elevated flex items-center justify-between text-xs">
                      <span class="font-medium rf-text">${esc(pr.exercise)}</span>
                      <span class="font-bold rf-text-accent rf-tabular">${esc(pr.value)}</span>
                    </div>
                  `
                      )
                      .join('')
              }
            </div>
            <div class="rf-card p-5 space-y-2">
              <h3 class="text-sm font-semibold rf-text">${t('measurementHistory')}</h3>
              ${cp.measurements
                .slice(0, 5)
                .map(
                  (m) => `
                <div class="p-2.5 rounded-xl rf-card-elevated flex items-center justify-between text-xs rf-tabular">
                  <span class="rf-text-muted">${esc(m.date)}</span>
                  <span class="rf-text font-semibold">${m.weight} kg ${m.bodyFat ? `• ${m.bodyFat}%` : ''}</span>
                </div>
              `
                )
                .join('')}
            </div>
          </div>
        </div>
      `;
    } else if (ui.clientTab === 'checkins') {
      const bioRows = [
        { label: t('bioWorkout'), val: ck.metrics.workoutAdherence },
        { label: t('bioNutrition'), val: ck.metrics.nutritionAdherence },
        { label: t('bioSleep'), val: ck.metrics.sleepQuality },
        { label: t('bioEnergy'), val: ck.metrics.energyLevel },
        { label: t('bioStress'), val: ck.metrics.stressLevel }
      ];
      tabBody = `
        <div class="rf-card p-5 space-y-4">
          <div class="flex flex-wrap items-center justify-between gap-2 pb-3 border-b" style="border-color:var(--rf-border)">
            <div>
              <h3 class="text-base font-bold rf-text">${esc(ck.weekLabel)}</h3>
              <p class="text-xs rf-text-muted">${esc(ck.submittedAt)}</p>
            </div>
            ${checkinBadge(ck.status, t)}
          </div>

          <div class="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
            <div class="p-3 rounded-xl rf-card-elevated">
              <p class="text-[11px] rf-text-muted">${t('bodyWeight')}</p>
              <p class="text-lg font-bold rf-text-accent rf-tabular">${ck.weight} kg</p>
            </div>
            ${bioRows
              .map(
                (b) => `
              <div class="p-3 rounded-xl rf-card-elevated">
                <p class="text-[11px] rf-text-muted truncate">${b.label}</p>
                <p class="text-lg font-bold rf-text rf-tabular">${b.val}<span class="text-xs rf-text-muted font-normal">/10</span></p>
              </div>
            `
              )
              .join('')}
          </div>

          <div>
            <p class="text-xs font-medium rf-text-secondary mb-2">${t('photosCheckinTitle')}</p>
            <div class="grid grid-cols-3 gap-2.5">
              ${['front', 'side', 'back']
                .map((slot) => {
                  const img = ck.photos && ck.photos[slot];
                  return `
                  <div class="rounded-xl rf-card-elevated overflow-hidden">
                    <div class="h-28 flex items-center justify-center bg-black/20">
                      ${img ? `<img src="${esc(img)}" alt="${slot}" class="w-full h-full object-cover" />` : `<span class="text-[11px] rf-text-muted">—</span>`}
                    </div>
                    <p class="text-[10px] text-center py-1 rf-text-muted uppercase">${slot}</p>
                  </div>
                `;
                })
                .join('')}
            </div>
          </div>

          <div class="p-3.5 rounded-xl rf-card-elevated">
            <p class="text-[11px] rf-text-muted uppercase mb-1">${t('notesReflection')}</p>
            <p class="text-xs rf-text leading-relaxed">${esc(ck.notes || '—')}</p>
          </div>

          <div class="space-y-2.5">
            <label class="block text-xs font-medium rf-text-secondary">${t('coachUpdates')}</label>
            <textarea id="coach-feedback-input" rows="3" placeholder="${t('coachFeedbackPlaceholder')}" class="w-full p-3 text-xs rf-input resize-none">${esc(ck.coachFeedbackNote || '')}</textarea>
            <div class="flex flex-wrap gap-2">
              <button type="button" id="btn-send-feedback-reviewed" class="rf-btn-primary flex-1 py-2.5 px-4 text-xs">${t('sendFeedbackMarkReviewed')}</button>
              <button type="button" id="btn-mark-reviewed-only" class="rf-btn-secondary py-2.5 px-4 text-xs">${t('markReviewedOnly')}</button>
            </div>
          </div>
        </div>
      `;
    } else if (ui.clientTab === 'bookings') {
      tabBody = `
        <div class="rf-card p-5 space-y-3">
          <h3 class="text-sm font-semibold rf-text">${t('clientTabBookings')}</h3>
          ${
            clientBookings.length === 0
              ? `<p class="text-xs rf-text-muted">${t('noBookingsFound')}</p>`
              : clientBookings
                  .map(
                    (bk) => `
                <div class="p-4 rounded-xl rf-card-elevated flex flex-wrap items-center justify-between gap-3">
                  <div class="space-y-1">
                    <div class="flex items-center gap-2">
                      ${bookingBadge(bk.status, t)}
                      <span class="text-xs font-semibold rf-text rf-tabular">${I18n.formatDate(bk.date)} • ${esc(bk.time)}</span>
                    </div>
                    <p class="text-sm font-medium rf-text">${esc(bk.sessionType)} (${bk.durationMin} ${t('minutes')})</p>
                    <p class="text-xs rf-text-muted">${locationLabel(bk.locationType, t)} ${bk.locationDetails && bk.locationDetails.address ? '• ' + esc(bk.locationDetails.address) : ''}</p>
                  </div>
                  <div class="flex items-center gap-2">
                    ${
                      bk.status === 'Pending'
                        ? `<button type="button" data-bk-approve="${bk.id}" class="rf-btn-primary px-3 py-1.5 text-xs">${t('approveBooking')}</button>
                           <button type="button" data-bk-reject="${bk.id}" class="rf-btn-danger px-3 py-1.5 text-xs">${t('rejectBooking')}</button>`
                        : bk.status === 'Confirmed'
                          ? `<button type="button" data-bk-complete="${bk.id}" class="rf-btn-secondary px-3 py-1.5 text-xs">${t('completeBooking')}</button>`
                          : ''
                    }
                  </div>
                </div>
              `
                  )
                  .join('')
          }
        </div>
      `;
    } else if (ui.clientTab === 'messages') {
      tabBody = renderChatCard(user, cu, cp);
    } else if (ui.clientTab === 'notes') {
      tabBody = `
        <div class="rf-card p-5 space-y-3">
          <h3 class="text-sm font-semibold rf-text">${t('coachPrivateNotesLabel')}</h3>
          <textarea id="coach-private-notes" rows="5" class="w-full p-3 text-sm rf-input">${esc(cp.coachNotes || '')}</textarea>
          <button type="button" id="btn-save-coach-notes" class="rf-btn-primary px-5 py-2.5 text-xs">${t('saveNotesBtn')}</button>
        </div>
      `;
    } else {
      tabBody = `
        <div class="space-y-4">
          <div class="rf-card p-5 space-y-4">
            <div class="flex flex-wrap items-center justify-between gap-3">
              <div class="flex items-center gap-3">
                <div class="w-12 h-12 rounded-2xl flex items-center justify-center font-bold text-base" style="background:var(--rf-accent-soft);color:var(--rf-accent-text)">
                  ${esc(cu.name.slice(0, 2).toUpperCase())}
                </div>
                <div>
                  <h2 class="text-lg font-bold rf-text">${esc(cu.name)}</h2>
                  <p class="text-xs rf-text-muted">${esc(cu.email)} • ${t('relationshipStatus')}: ${t('rel' + rel.status)}</p>
                </div>
              </div>
              <div class="flex items-center gap-2">
                ${
                  rel.status === 'Pending' || rel.status === 'Paused'
                    ? `<button type="button" data-rel-status="${cu.id}:Active" class="rf-btn-primary px-3 py-1.5 text-xs">${t('approveClientRel')}</button>`
                    : `<button type="button" data-rel-status="${cu.id}:Paused" class="rf-btn-secondary px-3 py-1.5 text-xs">${t('pauseClientRel')}</button>`
                }
              </div>
            </div>

            <div class="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div class="p-3 rounded-xl rf-card-elevated">
                <p class="text-[11px] rf-text-muted">${t('bodyWeight')}</p>
                <p class="text-lg font-bold rf-text-accent rf-tabular">${latestMeas.weight} kg</p>
              </div>
              <div class="p-3 rounded-xl rf-card-elevated">
                <p class="text-[11px] rf-text-muted">${t('targetWeightLabel')}</p>
                <p class="text-lg font-bold rf-text rf-tabular">${cp.goal.targetWeight} kg</p>
              </div>
              <div class="p-3 rounded-xl rf-card-elevated">
                <p class="text-[11px] rf-text-muted">${t('consistencyLabel')}</p>
                <p class="text-lg font-bold rf-text rf-tabular">${cp.adherenceScore}%</p>
              </div>
              <div class="p-3 rounded-xl rf-card-elevated">
                <p class="text-[11px] rf-text-muted">${t('totalWorkouts')}</p>
                <p class="text-lg font-bold rf-text rf-tabular">${cp.workoutHistory.length}</p>
              </div>
            </div>
          </div>

          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div class="rf-card p-5 space-y-2.5">
              <div class="flex items-center justify-between">
                <h3 class="text-sm font-semibold rf-text">${t('weeklyCheckinReview')}</h3>
                ${checkinBadge(ck.status, t)}
              </div>
              <p class="text-xs rf-text-secondary">${esc(ck.weekLabel)} • ${ck.weight} kg</p>
              <p class="text-xs rf-text-muted line-clamp-2">${esc(ck.notes || '—')}</p>
              <button type="button" data-client-tab="checkins" class="text-xs font-semibold rf-text-accent">${t('reviewNow')} →</button>
            </div>

            <div class="rf-card p-5 space-y-2.5">
              <div class="flex items-center justify-between">
                <h3 class="text-sm font-semibold rf-text">${t('todaysWorkout')}</h3>
                <span class="rf-badge rf-badge-neutral">${cp.todayWorkout.exercises.length} ${t('exercisesCount')}</span>
              </div>
              <p class="text-xs font-medium rf-text">${esc(cp.todayWorkout.title)}</p>
              <p class="text-xs rf-text-muted">${esc(cp.todayWorkout.targetNote || '')}</p>
              <button type="button" data-client-tab="program" class="text-xs font-semibold rf-text-accent">${t('edit')} →</button>
            </div>
          </div>
        </div>
      `;
    }

    return `
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-5 rf-animate-in">
        <div class="lg:col-span-4 space-y-3">
          <div class="rf-card p-4 space-y-3">
            <input type="text" id="coach-client-search" value="${esc(ui.clientSearch)}" placeholder="${t('searchClientsPlaceholder')}" class="w-full px-3.5 py-2 text-xs rf-input" />
            <div class="flex flex-wrap gap-1.5">
              ${[
                { id: 'all', label: t('filterAll') },
                { id: 'attention', label: t('filterAttention') },
                { id: 'active', label: t('filterActive') },
                { id: 'pending', label: t('filterPending') }
              ]
                .map(
                  (f) => `
                <button type="button" data-client-filter="${f.id}"
                  class="px-2.5 py-1 rounded-full text-[11px] font-semibold border transition ${
                    ui.clientFilter === f.id ? 'rf-btn-primary' : 'rf-btn-secondary'
                  }">
                  ${f.label}
                </button>
              `
                )
                .join('')}
            </div>

            <div class="space-y-2 max-h-[460px] overflow-y-auto rf-scroll pr-1">
              ${
                filtered.length === 0
                  ? `<p class="text-xs rf-text-muted text-center py-6">—</p>`
                  : filtered
                      .map(({ user: cUser, profile: cProf }) => {
                        const isSel = cUser.id === cu.id;
                        const w = cProf.measurements[0] ? cProf.measurements[0].weight : cProf.goal.currentWeight;
                        return `
                        <button type="button" data-select-client="${esc(cUser.id)}"
                          class="w-full p-3 rounded-xl text-left border transition ${
                            isSel ? 'rf-card-elevated border-[var(--rf-accent)]' : 'rf-card-elevated opacity-85 hover:opacity-100'
                          }">
                          <div class="flex items-center justify-between gap-2 mb-1">
                            <span class="text-sm font-semibold rf-text truncate">${esc(cUser.name)}</span>
                            <span class="text-xs font-bold rf-text-accent rf-tabular">${cProf.adherenceScore}%</span>
                          </div>
                          <div class="flex items-center justify-between text-[11px] rf-text-muted mb-1.5">
                            <span>${w} kg • ${cProf.workoutHistory.length} logs</span>
                            ${cProf.unreadByCoach ? `<span class="rf-badge rf-badge-accent">${cProf.unreadByCoach}</span>` : ''}
                          </div>
                          ${checkinBadge(cProf.checkin.status, t)}
                        </button>
                      `;
                      })
                      .join('')
              }
            </div>
          </div>
        </div>

        <div class="lg:col-span-8 space-y-4">
          <div class="flex flex-wrap gap-1.5">
            ${tabs
              .map(
                (tb) => `
              <button type="button" data-client-tab="${tb.id}"
                class="px-3 py-1.5 rounded-full text-xs font-semibold border transition ${
                  ui.clientTab === tb.id ? 'rf-btn-primary' : 'rf-btn-secondary'
                }">
                ${tb.label}
              </button>
            `
              )
              .join('')}
          </div>
          ${tabBody}
        </div>
      </div>
    `;
  }

  function renderChatCard(coachUser, clientUser, clientProfile) {
    const Store = window.REPFIT.Store;
    const t = window.REPFIT.I18n.t;
    const esc = Store.escapeHtml;

    return `
      <div class="rf-card p-5 flex flex-col h-[520px]">
        <div class="flex items-center justify-between pb-3 mb-3 border-b" style="border-color:var(--rf-border)">
          <div class="flex items-center gap-2.5">
            <div class="w-9 h-9 rounded-full flex items-center justify-center font-bold text-xs" style="background:var(--rf-accent-soft);color:var(--rf-accent-text)">
              ${esc(clientUser.name.slice(0, 2).toUpperCase())}
            </div>
            <div>
              <h3 class="text-sm font-bold rf-text">${esc(clientUser.name)}</h3>
              <p class="text-[11px] rf-text-muted">${esc(clientUser.email)}</p>
            </div>
          </div>
          <span class="rf-badge rf-badge-accent">${t('coachNavInbox')}</span>
        </div>

        <div id="coach-chat-thread" class="flex-1 overflow-y-auto rf-scroll space-y-3 pr-1 mb-3">
          ${
            (clientProfile.messages || []).length === 0
              ? `<p class="text-xs rf-text-muted text-center py-12">${t('chatEmpty')}</p>`
              : clientProfile.messages
                  .map((m) => {
                    const isCoach = m.sender === 'coach';
                    return `
                    <div class="flex flex-col ${isCoach ? 'items-end' : 'items-start'}">
                      <div class="max-w-[82%] px-3.5 py-2.5 rounded-2xl text-xs leading-relaxed"
                           style="background:${isCoach ? 'var(--rf-accent)' : 'var(--rf-surface-elevated)'};color:${isCoach ? '#101110' : 'var(--rf-text)'};font-weight:${isCoach ? '500' : '400'}">
                        ${esc(m.text)}
                      </div>
                      <span class="text-[10px] rf-text-muted mt-1 px-1">${esc(m.senderName)} • ${esc(m.time)}</span>
                    </div>
                  `;
                  })
                  .join('')
          }
        </div>

        <form id="coach-chat-form" class="flex items-center gap-2 pt-2 border-t" style="border-color:var(--rf-border)">
          <input type="text" id="coach-chat-input" placeholder="${t('chatPlaceholder')}" class="flex-1 px-3.5 py-2.5 text-sm rf-input" />
          <button type="submit" class="rf-btn-primary px-4 py-2.5 text-xs shrink-0">${t('sendBtn')}</button>
        </form>
      </div>
    `;
  }

  /* ─── 3. PROGRAMS TAB ─── */
  function renderPrograms(user, clients, programs) {
    const Store = window.REPFIT.Store;
    const t = window.REPFIT.I18n.t;
    const esc = Store.escapeHtml;

    const myPrograms = programs.filter((p) => !p.coachId || p.coachId === user.id);

    return `
      <div class="space-y-5 rf-animate-in">
        <div class="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 class="text-2xl font-bold rf-text">${t('programsTitle')}</h1>
            <p class="text-xs rf-text-muted mt-0.5">${t('programSafeNote')}</p>
          </div>
          <button type="button" id="btn-create-program" class="rf-btn-primary px-4 py-2.5 text-xs">${t('createProgramBtn')}</button>
        </div>

        ${
          ui.editingProgram
            ? renderProgramEditor(ui.editingProgram, clients, t, esc)
            : myPrograms.length === 0
              ? `<div class="rf-card p-6 text-center text-xs rf-text-muted">—</div>`
              : `<div class="grid grid-cols-1 lg:grid-cols-2 gap-4">
                ${myPrograms
                  .map(
                    (prog) => `
                  <div class="rf-card p-5 space-y-3">
                    <div class="flex items-start justify-between gap-2">
                      <div>
                        <span class="rf-badge rf-badge-accent mb-1.5">${prog.durationWeeks || 8}w • ${esc(prog.goal)}</span>
                        <h2 class="text-base font-bold rf-text">${esc(prog.name)}</h2>
                      </div>
                      <button type="button" data-edit-program="${esc(prog.id)}" class="rf-btn-secondary px-3 py-1.5 text-xs">${t('edit')}</button>
                    </div>
                    <div class="space-y-2">
                      ${(prog.days || [])
                        .map(
                          (day) => `
                        <div class="p-3 rounded-xl rf-card-elevated flex flex-wrap items-center justify-between gap-2">
                          <div>
                            <p class="text-xs font-semibold rf-text">${esc(day.name)}</p>
                            <p class="text-[11px] rf-text-muted">${day.exercises.length} ${t('exercisesCount')} • ~${day.estMinutes || 50} ${t('minutes')}</p>
                          </div>
                          ${
                            clients.length > 0
                              ? `<div class="flex items-center gap-1.5">
                                  <select data-assign-client-select="${prog.id}:${day.id}" class="rf-input px-2 py-1 text-[11px]">
                                    ${clients.map((c) => `<option value="${esc(c.user.id)}">${esc(c.user.name)}</option>`).join('')}
                                  </select>
                                  <button type="button" data-assign-day="${prog.id}:${day.id}" class="rf-btn-primary px-2.5 py-1 text-[11px]">${t('assignToClientLabel')}</button>
                                </div>`
                              : ''
                          }
                        </div>
                      `
                        )
                        .join('')}
                    </div>
                  </div>
                `
                  )
                  .join('')}
              </div>`
        }
      </div>
    `;
  }

  function renderProgramEditor(prog, clients, t, esc) {
    return `
      <div class="rf-card p-5 space-y-4">
        <div class="flex items-center justify-between">
          <h2 class="text-base font-bold rf-text">${t('programNameLabel')}</h2>
          <button type="button" id="btn-cancel-program-edit" class="rf-btn-ghost px-3 py-1.5 text-xs">${t('cancel')}</button>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div class="sm:col-span-1">
            <label class="block text-xs rf-text-secondary mb-1">${t('programNameLabel')}</label>
            <input type="text" id="pe-name" value="${esc(prog.name)}" class="w-full px-3 py-2 text-sm rf-input" />
          </div>
          <div>
            <label class="block text-xs rf-text-secondary mb-1">${t('programGoalLabel')}</label>
            <input type="text" id="pe-goal" value="${esc(prog.goal)}" class="w-full px-3 py-2 text-sm rf-input" />
          </div>
          <div>
            <label class="block text-xs rf-text-secondary mb-1">${t('programDurationLabel')}</label>
            <input type="number" min="1" max="52" id="pe-weeks" value="${prog.durationWeeks || 8}" class="w-full px-3 py-2 text-sm rf-input rf-tabular" />
          </div>
        </div>

        <div class="space-y-3">
          ${prog.days
            .map(
              (day, dIdx) => `
            <div class="p-4 rounded-xl rf-card-elevated space-y-3">
              <div class="flex flex-wrap items-center justify-between gap-2">
                <input type="text" data-pe-day-name="${dIdx}" value="${esc(day.name)}" class="flex-1 min-w-[200px] px-3 py-1.5 text-sm font-semibold rf-input" />
                <button type="button" data-pe-add-ex="${dIdx}" class="rf-btn-secondary px-3 py-1.5 text-xs">${t('addExerciseBtn')}</button>
              </div>
              <div class="space-y-2">
                ${day.exercises
                  .map(
                    (ex, eIdx) => `
                  <div class="grid grid-cols-2 sm:grid-cols-6 gap-2 items-center p-2.5 rounded-xl rf-card">
                    <input type="text" data-pe-ex="${dIdx}:${eIdx}:name" value="${esc(ex.name)}" placeholder="${t('exerciseNameLabel')}" class="col-span-2 px-2.5 py-1.5 text-xs rf-input" />
                    <input type="text" data-pe-ex="${dIdx}:${eIdx}:muscleGroup" value="${esc(ex.muscleGroup)}" placeholder="${t('muscleGroupLabel')}" class="px-2.5 py-1.5 text-xs rf-input" />
                    <input type="number" min="1" max="10" data-pe-ex="${dIdx}:${eIdx}:sets" value="${ex.sets}" title="${t('setsLabel')}" class="px-2.5 py-1.5 text-xs rf-input rf-tabular" />
                    <input type="text" data-pe-ex="${dIdx}:${eIdx}:reps" value="${esc(ex.reps)}" placeholder="${t('repsLabel')}" class="px-2.5 py-1.5 text-xs rf-input" />
                    <div class="flex items-center gap-1">
                      <input type="number" step="0.5" data-pe-ex="${dIdx}:${eIdx}:targetWeight" value="${ex.targetWeight}" title="${t('targetWeightLabelShort')}" class="w-full px-2 py-1.5 text-xs rf-input rf-tabular" />
                      <button type="button" data-pe-del-ex="${dIdx}:${eIdx}" class="rf-btn-danger px-2 py-1.5 text-xs">✕</button>
                    </div>
                  </div>
                `
                  )
                  .join('')}
              </div>
            </div>
          `
            )
            .join('')}
        </div>

        <div class="flex flex-wrap items-center justify-between gap-3 pt-2">
          <button type="button" id="btn-pe-add-day" class="rf-btn-secondary px-4 py-2 text-xs">${t('addDayBtn')}</button>
          <div class="flex items-center gap-2">
            ${
              clients.length > 0
                ? `<select id="pe-assign-client" class="rf-input px-3 py-2 text-xs">
                    <option value="">— ${t('assignToClientLabel')} —</option>
                    ${clients.map((c) => `<option value="${esc(c.user.id)}">${esc(c.user.name)}</option>`).join('')}
                  </select>`
                : ''
            }
            <button type="button" id="btn-pe-save" class="rf-btn-primary px-5 py-2 text-xs">${t('saveProgramBtn')}</button>
          </div>
        </div>
      </div>
    `;
  }

  /* ─── 4. SCHEDULE & BOOKINGS TAB ─── */
  function renderSchedule(user, clients, bookings) {
    const Store = window.REPFIT.Store;
    const I18n = window.REPFIT.I18n;
    const t = I18n.t;
    const esc = Store.escapeHtml;
    const cfg = user.ptConfig || Store.createDefaultPtConfig(false);

    const filters = [
      { id: 'all', label: t('all') },
      { id: 'Pending', label: t('bookingPending') },
      { id: 'Confirmed', label: t('bookingConfirmed') },
      { id: 'Rescheduled', label: t('bookingRescheduled') },
      { id: 'Completed', label: t('bookingCompleted') }
    ];

    const list = bookings.filter((b) => ui.scheduleFilter === 'all' || b.status === ui.scheduleFilter);

    return `
      <div class="space-y-5 rf-animate-in">
        <div class="flex flex-wrap items-center justify-between gap-3">
          <h1 class="text-2xl font-bold rf-text">${t('scheduleTitle')}</h1>
          <div class="flex flex-wrap gap-1.5">
            ${filters
              .map(
                (f) => `
              <button type="button" data-sched-filter="${f.id}"
                class="px-3 py-1.5 rounded-full text-xs font-semibold border transition ${
                  ui.scheduleFilter === f.id ? 'rf-btn-primary' : 'rf-btn-secondary'
                }">
                ${f.label}
              </button>
            `
              )
              .join('')}
          </div>
        </div>

        ${
          list.length === 0
            ? `<div class="rf-card p-8 text-center text-xs rf-text-muted">${t('noBookingsFound')}</div>`
            : `<div class="space-y-3">
              ${list
                .map((bk) => {
                  const c = clients.find((x) => x.user.id === bk.clientId);
                  const isRescheduling = ui.rescheduleId === bk.id;
                  return `
                  <div class="rf-card p-5 space-y-3">
                    <div class="flex flex-wrap items-start justify-between gap-3">
                      <div class="space-y-1">
                        <div class="flex flex-wrap items-center gap-2">
                          ${bookingBadge(bk.status, t)}
                          <span class="text-sm font-bold rf-text">${esc(c ? c.user.name : 'Client')}</span>
                          <span class="text-xs rf-text-muted rf-tabular">${I18n.formatDate(bk.date)} • ${esc(bk.time)} (${bk.durationMin} ${t('minutes')})</span>
                        </div>
                        <p class="text-xs font-medium rf-text-secondary">${esc(bk.sessionType)} • ${locationLabel(bk.locationType, t)}</p>
                        ${
                          bk.locationDetails && bk.locationDetails.address
                            ? `<p class="text-xs rf-text-muted">${esc(bk.locationDetails.gymName ? bk.locationDetails.gymName + ' — ' : '')}${esc(bk.locationDetails.address)}</p>`
                            : ''
                        }
                        ${
                          bk.locationDetails && bk.locationDetails.notes
                            ? `<p class="text-[11px] rf-text-muted italic">"${esc(bk.locationDetails.notes)}"</p>`
                            : ''
                        }
                        <p class="text-xs font-semibold rf-text-accent rf-tabular">${bk.totalCost != null ? I18n.formatCurrency(bk.totalCost) : t('priceNotConfigured')}</p>
                      </div>

                      <div class="flex flex-wrap items-center gap-2">
                        ${
                          bk.status === 'Pending'
                            ? `<button type="button" data-bk-approve="${bk.id}" class="rf-btn-primary px-3.5 py-2 text-xs">${t('approveBooking')}</button>
                               <button type="button" data-bk-open-resched="${bk.id}" class="rf-btn-secondary px-3 py-2 text-xs">${t('rescheduleBooking')}</button>
                               <button type="button" data-bk-reject="${bk.id}" class="rf-btn-danger px-3 py-2 text-xs">${t('rejectBooking')}</button>`
                            : bk.status === 'Confirmed'
                              ? `<button type="button" data-bk-open-resched="${bk.id}" class="rf-btn-secondary px-3 py-2 text-xs">${t('rescheduleBooking')}</button>
                                 <button type="button" data-bk-complete="${bk.id}" class="rf-btn-primary px-3.5 py-2 text-xs">${t('completeBooking')}</button>`
                              : ''
                        }
                      </div>
                    </div>

                    ${
                      isRescheduling
                        ? `<div class="p-3.5 rounded-xl rf-card-elevated flex flex-wrap items-end gap-2.5">
                            <div>
                              <label class="block text-[11px] rf-text-muted mb-1">${t('proposeNewDate')}</label>
                              <input type="date" id="resched-date-${bk.id}" value="${esc(bk.date)}" class="rf-input px-3 py-1.5 text-xs" />
                            </div>
                            <div>
                              <label class="block text-[11px] rf-text-muted mb-1">${t('proposeNewTime')}</label>
                              <select id="resched-time-${bk.id}" class="rf-input px-3 py-1.5 text-xs">
                                ${(cfg.availableSlots || ['09:00', '11:00', '16:00', '18:00']).map((s) => `<option value="${s}" ${s === bk.time ? 'selected' : ''}>${s}</option>`).join('')}
                              </select>
                            </div>
                            <button type="button" data-bk-send-resched="${bk.id}" class="rf-btn-primary px-4 py-2 text-xs">${t('sendRescheduleBtn')}</button>
                            <button type="button" id="btn-cancel-resched" class="rf-btn-ghost px-3 py-2 text-xs">${t('cancel')}</button>
                          </div>`
                        : ''
                    }
                  </div>
                `;
                })
                .join('')}
            </div>`
        }
      </div>
    `;
  }

  /* ─── 5. INBOX TAB ─── */
  function renderInbox(user, clients) {
    const Store = window.REPFIT.Store;
    const t = window.REPFIT.I18n.t;
    const esc = Store.escapeHtml;
    const state = Store.getState();

    if (clients.length === 0) {
      return `<div class="rf-card p-8 text-center text-xs rf-text-muted">${t('noClientsAssigned')}</div>`;
    }

    let selectedId = state.selectedCoachClientId;
    if (!clients.some((c) => c.user.id === selectedId)) selectedId = clients[0].user.id;
    const active = clients.find((c) => c.user.id === selectedId) || clients[0];

    return `
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-5 rf-animate-in">
        <div class="lg:col-span-4 rf-card p-4 space-y-2">
          <h2 class="text-sm font-semibold rf-text mb-2">${t('coachNavInbox')}</h2>
          ${clients
            .map(({ user: cu, profile: cp }) => {
              const lastMsg = cp.messages && cp.messages[cp.messages.length - 1];
              const activeCls = cu.id === active.user.id ? 'border-[var(--rf-accent)]' : '';
              return `
              <button type="button" data-select-inbox-client="${esc(cu.id)}" class="w-full p-3 rounded-xl rf-card-elevated text-left border transition ${activeCls}">
                <div class="flex items-center justify-between gap-2">
                  <span class="text-sm font-semibold rf-text truncate">${esc(cu.name)}</span>
                  ${cp.unreadByCoach > 0 ? `<span class="rf-badge rf-badge-accent">${cp.unreadByCoach}</span>` : ''}
                </div>
                <p class="text-xs rf-text-muted truncate mt-0.5">${esc(lastMsg ? lastMsg.text : t('chatEmpty'))}</p>
              </button>
            `;
            })
            .join('')}
        </div>
        <div class="lg:col-span-8">
          ${renderChatCard(user, active.user, active.profile)}
        </div>
      </div>
    `;
  }

  /* ─── 6. SETTINGS TAB ─── */
  function renderSettings(user) {
    const Store = window.REPFIT.Store;
    const t = window.REPFIT.I18n.t;
    const esc = Store.escapeHtml;
    const prefs = Store.getPreferences();
    const cfg = user.ptConfig || Store.createDefaultPtConfig(false);

    const locOptions = [
      { id: 'coach_gym', label: t('locCoachGym') },
      { id: 'client_home', label: t('locClientHome') },
      { id: 'client_gym', label: t('locClientGym') },
      { id: 'outdoor', label: t('locOutdoor') },
      { id: 'online', label: t('locOnline') }
    ];

    return `
      <div class="max-w-3xl mx-auto space-y-5 rf-animate-in">
        <div class="flex items-center justify-between">
          <h1 class="text-2xl font-bold rf-text">${t('coachNavSettings')}</h1>
          <button type="button" data-coach-logout class="rf-btn-danger px-4 py-2 text-xs">${t('logout')}</button>
        </div>

        <form id="coach-settings-form" class="rf-card p-5 space-y-4">
          <div>
            <h2 class="text-sm font-semibold rf-text">${t('ptServicesSettingsTitle')}</h2>
            <p class="text-xs rf-text-muted mt-0.5">${t('enablePricingNote')}</p>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label class="block text-xs rf-text-secondary mb-1">${t('fullNameLabel')}</label>
              <input type="text" id="cs-name" value="${esc(user.name)}" required class="w-full px-3 py-2 text-sm rf-input" />
            </div>
            <div>
              <label class="block text-xs rf-text-secondary mb-1">${t('specialtyLabel')}</label>
              <input type="text" id="cs-specialty" value="${esc(user.specialty || '')}" class="w-full px-3 py-2 text-sm rf-input" />
            </div>
          </div>

          <div>
            <label class="block text-xs rf-text-secondary mb-1">${t('servicesOfferedLabel')}</label>
            <input type="text" id="cs-services" value="${esc((cfg.services || []).join(', '))}" class="w-full px-3 py-2 text-sm rf-input" />
          </div>

          <div>
            <label class="block text-xs rf-text-secondary mb-1.5">${t('locationsOfferedLabel')}</label>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              ${locOptions
                .map((loc) => {
                  const enabled = (cfg.locations || []).includes(loc.id);
                  const price = cfg.prices && cfg.prices[loc.id] != null ? cfg.prices[loc.id] : '';
                  return `
                  <div class="p-3 rounded-xl rf-card-elevated flex items-center justify-between gap-2">
                    <label class="flex items-center gap-2 text-xs font-medium rf-text cursor-pointer">
                      <input type="checkbox" data-cs-loc="${loc.id}" ${enabled ? 'checked' : ''} class="w-4 h-4 accent-[#A5D65E]" />
                      <span>${loc.label}</span>
                    </label>
                    <input type="number" step="10000" min="0" data-cs-price="${loc.id}" value="${price}" placeholder="Rp" class="w-28 px-2.5 py-1.5 text-xs rf-input rf-tabular" />
                  </div>
                `;
                })
                .join('')}
            </div>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label class="block text-xs rf-text-secondary mb-1">${t('coachGymNameLabel')}</label>
              <input type="text" id="cs-gym-name" value="${esc(cfg.coachGymName || '')}" class="w-full px-3 py-2 text-sm rf-input" />
            </div>
            <div>
              <label class="block text-xs rf-text-secondary mb-1">${t('coachGymAddressLabel')}</label>
              <input type="text" id="cs-gym-address" value="${esc(cfg.coachGymAddress || '')}" class="w-full px-3 py-2 text-sm rf-input" />
            </div>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label class="block text-xs rf-text-secondary mb-1">${t('travelFeeLabel')} (Rp)</label>
              <input type="number" step="5000" min="0" id="cs-travel-fee" value="${cfg.travelFeeHomeVisit || 0}" class="w-full px-3 py-2 text-sm rf-input rf-tabular" />
            </div>
            <div>
              <label class="block text-xs rf-text-secondary mb-1">${t('durationsOfferedLabel')}</label>
              <input type="text" id="cs-durations" value="${esc((cfg.durations || [60]).join(', '))}" class="w-full px-3 py-2 text-sm rf-input rf-tabular" />
            </div>
            <div>
              <label class="block text-xs rf-text-secondary mb-1">${t('availableSlotsLabel')}</label>
              <input type="text" id="cs-slots" value="${esc((cfg.availableSlots || []).join(', '))}" class="w-full px-3 py-2 text-sm rf-input rf-tabular" />
            </div>
          </div>

          <div>
            <label class="block text-xs rf-text-secondary mb-1">${t('availableDatesLabel')}</label>
            <input type="text" id="cs-dates" value="${esc((cfg.availableDates || []).join(', '))}" class="w-full px-3 py-2 text-sm rf-input rf-tabular" />
          </div>

          <div>
            <label class="block text-xs rf-text-secondary mb-1">${t('cancellationPolicyLabel')}</label>
            <input type="text" id="cs-policy" value="${esc(cfg.cancellationPolicy || '')}" class="w-full px-3 py-2 text-sm rf-input" />
          </div>

          <button type="submit" class="rf-btn-primary px-5 py-2.5 text-sm">${t('saveProfileBtn')}</button>
        </form>

        <div class="rf-card p-5 space-y-4">
          <h2 class="text-sm font-semibold rf-text">${t('appearance')} & ${t('language')}</h2>
          <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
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
                    class="py-2 rounded-xl text-xs font-semibold border transition ${prefs.theme === th.id ? 'rf-btn-primary' : 'rf-btn-secondary'}">
                    ${th.label}
                  </button>
                `
                  )
                  .join('')}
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
            <div>
              <label class="block text-xs rf-text-secondary mb-1.5">${t('language')}</label>
              <div class="grid grid-cols-2 gap-1.5">
                <button type="button" data-pref-lang="id"
                  class="py-2 rounded-xl text-xs font-semibold border transition ${prefs.lang === 'id' ? 'rf-btn-primary' : 'rf-btn-secondary'}">
                  ID
                </button>
                <button type="button" data-pref-lang="en"
                  class="py-2 rounded-xl text-xs font-semibold border transition ${prefs.lang === 'en' ? 'rf-btn-primary' : 'rf-btn-secondary'}">
                  EN
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  /* ─── EVENTS ─── */
  function bindEvents(container, user, clients, bookings, programs) {
    const Store = window.REPFIT.Store;
    const t = window.REPFIT.I18n.t;

    container.querySelectorAll('[data-coach-nav]').forEach((btn) => {
      btn.addEventListener('click', () => {
        ui.nav = btn.dataset.coachNav;
        ui.rescheduleId = null;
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

    container.querySelectorAll('[data-coach-logout]').forEach((btn) => {
      btn.addEventListener('click', () => {
        ui.nav = 'overview';
        Store.setSession(null);
      });
    });

    container.querySelectorAll('[data-jump-action]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const [type, cid] = btn.dataset.jumpAction.split(':');
        Store.updateState((d) => {
          d.selectedCoachClientId = cid;
          if (type === 'chat' && d.clients[cid]) d.clients[cid].unreadByCoach = 0;
        });
        if (type === 'booking') ui.nav = 'schedule';
        else if (type === 'checkin') {
          ui.nav = 'clients';
          ui.clientTab = 'checkins';
        } else {
          ui.nav = 'clients';
          ui.clientTab = 'messages';
        }
        render(container, user);
      });
    });

    const searchEl = container.querySelector('#coach-client-search');
    if (searchEl) {
      searchEl.addEventListener('input', (e) => {
        ui.clientSearch = e.target.value;
        render(container, user);
        const inp = container.querySelector('#coach-client-search');
        if (inp) {
          inp.focus();
          inp.setSelectionRange(inp.value.length, inp.value.length);
        }
      });
    }
    container.querySelectorAll('[data-client-filter]').forEach((btn) => {
      btn.addEventListener('click', () => {
        ui.clientFilter = btn.dataset.clientFilter;
        render(container, user);
      });
    });
    container.querySelectorAll('[data-select-client]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const cid = btn.dataset.selectClient;
        Store.updateState((d) => {
          d.selectedCoachClientId = cid;
          if (ui.clientTab === 'messages' && d.clients[cid]) d.clients[cid].unreadByCoach = 0;
        });
      });
    });
    container.querySelectorAll('[data-select-inbox-client]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const cid = btn.dataset.selectInboxClient;
        Store.updateState((d) => {
          d.selectedCoachClientId = cid;
          if (d.clients[cid]) d.clients[cid].unreadByCoach = 0;
        });
      });
    });
    container.querySelectorAll('[data-client-tab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        ui.clientTab = btn.dataset.clientTab;
        const cid = Store.getState().selectedCoachClientId;
        if (ui.clientTab === 'messages' && cid) {
          Store.updateState((d) => {
            if (d.clients[cid]) d.clients[cid].unreadByCoach = 0;
          });
        } else {
          render(container, user);
        }
      });
    });

    container.querySelectorAll('[data-rel-status]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const [cid, status] = btn.dataset.relStatus.split(':');
        Store.updateState((draft) => {
          const r = (draft.relationships || []).find((x) => x.clientId === cid && x.coachId === user.id);
          if (r) r.status = status;
        });
      });
    });

    const cid = Store.getState().selectedCoachClientId || (clients[0] && clients[0].user.id);

    const btnPushAdj = container.querySelector('#btn-push-quick-adjust');
    if (btnPushAdj && cid) {
      btnPushAdj.addEventListener('click', () => {
        const note = container.querySelector('#coach-adjust-note').value.trim();
        Store.updateState((draft) => {
          const cp = draft.clients[cid];
          if (!cp) return;
          cp.todayWorkout.adjustedByCoach = true;
          if (note) cp.todayWorkout.targetNote = note;
          cp.programUpdate = {
            title: t('programUpdated'),
            updatedAt: Store.formatNowTime(),
            details: [note || 'Progressive overload target updated']
          };
          cp.unreadByClient = (cp.unreadByClient || 0) + 1;
        });
        Store.showToast(t('programSavedToast'));
      });
    }

    const btnMarkRev = container.querySelector('#btn-mark-reviewed-only');
    if (btnMarkRev && cid) {
      btnMarkRev.addEventListener('click', () => {
        Store.updateState((draft) => {
          if (draft.clients[cid]) draft.clients[cid].checkin.status = 'Reviewed by Trainer';
        });
        Store.showToast(t('statusReviewed'));
      });
    }

    const btnSendFb = container.querySelector('#btn-send-feedback-reviewed');
    if (btnSendFb && cid) {
      btnSendFb.addEventListener('click', () => {
        const fb = container.querySelector('#coach-feedback-input').value.trim();
        if (!fb) {
          Store.showToast(t('coachFeedbackPlaceholder'), 'warn');
          return;
        }
        Store.updateState((draft) => {
          const cp = draft.clients[cid];
          if (!cp) return;
          cp.checkin.status = 'Feedback Received';
          cp.checkin.coachFeedbackNote = fb;
          cp.messages.push({
            id: 'm_' + Date.now().toString(36),
            sender: 'coach',
            senderName: user.name,
            text: `[${cp.checkin.weekLabel}] ${fb}`,
            time: Store.formatNowTime()
          });
          cp.unreadByClient = (cp.unreadByClient || 0) + 1;
        });
        Store.showToast(t('statusFeedback'));
      });
    }

    const btnSaveNotes = container.querySelector('#btn-save-coach-notes');
    if (btnSaveNotes && cid) {
      btnSaveNotes.addEventListener('click', () => {
        const txt = container.querySelector('#coach-private-notes').value;
        Store.updateState((draft) => {
          if (draft.clients[cid]) draft.clients[cid].coachNotes = txt;
        });
        Store.showToast(t('notesSavedToast'));
      });
    }

    const chatForm = container.querySelector('#coach-chat-form');
    if (chatForm && cid) {
      chatForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const inp = container.querySelector('#coach-chat-input');
        const txt = inp.value.trim();
        if (!txt) return;
        Store.updateState((draft) => {
          const cp = draft.clients[cid];
          if (!cp) return;
          cp.messages.push({
            id: 'm_' + Date.now().toString(36),
            sender: 'coach',
            senderName: user.name,
            text: txt,
            time: Store.formatNowTime()
          });
          cp.unreadByClient = (cp.unreadByClient || 0) + 1;
          cp.unreadByCoach = 0;
        });
      });
    }

    const btnCreateProg = container.querySelector('#btn-create-program');
    if (btnCreateProg) {
      btnCreateProg.addEventListener('click', () => {
        ui.editingProgram = {
          id: 'prog_' + Date.now().toString(36),
          coachId: user.id,
          name: 'New Custom Program',
          goal: 'Strength & Hypertrophy',
          durationWeeks: 6,
          status: 'Active',
          assignedClientIds: [],
          days: [
            {
              id: 'day_' + Date.now().toString(36),
              name: 'Day 1 — Full Body',
              focus: 'Compound Foundation',
              estMinutes: 55,
              exercises: [
                { id: 'ex_' + Date.now().toString(36), name: 'Barbell Squat', muscleGroup: 'Quads', equipment: 'Barbell', sets: 3, reps: '8–10', targetWeight: 60, restSec: 90, instructions: '' }
              ]
            }
          ]
        };
        render(container, user);
      });
    }
    container.querySelectorAll('[data-edit-program]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const p = programs.find((x) => x.id === btn.dataset.editProgram);
        if (p) {
          ui.editingProgram = JSON.parse(JSON.stringify(p));
          render(container, user);
        }
      });
    });
    const btnCancelEdit = container.querySelector('#btn-cancel-program-edit');
    if (btnCancelEdit) {
      btnCancelEdit.addEventListener('click', () => {
        ui.editingProgram = null;
        render(container, user);
      });
    }
    if (ui.editingProgram) {
      const syncEditorInputs = () => {
        const nameEl = container.querySelector('#pe-name');
        const goalEl = container.querySelector('#pe-goal');
        const weeksEl = container.querySelector('#pe-weeks');
        if (nameEl) ui.editingProgram.name = nameEl.value;
        if (goalEl) ui.editingProgram.goal = goalEl.value;
        if (weeksEl) ui.editingProgram.durationWeeks = parseInt(weeksEl.value, 10) || 6;
        container.querySelectorAll('[data-pe-day-name]').forEach((inp) => {
          ui.editingProgram.days[Number(inp.dataset.peDayName)].name = inp.value;
        });
        container.querySelectorAll('[data-pe-ex]').forEach((inp) => {
          const [dI, eI, field] = inp.dataset.peEx.split(':');
          const ex = ui.editingProgram.days[Number(dI)].exercises[Number(eI)];
          if (!ex) return;
          ex[field] = field === 'sets' || field === 'targetWeight' ? Number(inp.value) || 0 : inp.value;
        });
      };
      container.querySelectorAll('[data-pe-add-ex]').forEach((btn) => {
        btn.addEventListener('click', () => {
          syncEditorInputs();
          ui.editingProgram.days[Number(btn.dataset.peAddEx)].exercises.push({
            id: 'ex_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5),
            name: 'Dumbbell Press',
            muscleGroup: 'Chest',
            equipment: 'Dumbbells',
            sets: 3,
            reps: '10–12',
            targetWeight: 20,
            restSec: 90,
            instructions: ''
          });
          render(container, user);
        });
      });
      container.querySelectorAll('[data-pe-del-ex]').forEach((btn) => {
        btn.addEventListener('click', () => {
          syncEditorInputs();
          const [dI, eI] = btn.dataset.peDelEx.split(':').map(Number);
          ui.editingProgram.days[dI].exercises.splice(eI, 1);
          render(container, user);
        });
      });
      const btnAddDay = container.querySelector('#btn-pe-add-day');
      if (btnAddDay) {
        btnAddDay.addEventListener('click', () => {
          syncEditorInputs();
          ui.editingProgram.days.push({
            id: 'day_' + Date.now().toString(36),
            name: `Day ${ui.editingProgram.days.length + 1}`,
            focus: 'Strength',
            estMinutes: 50,
            exercises: []
          });
          render(container, user);
        });
      }
      const btnSaveProg = container.querySelector('#btn-pe-save');
      if (btnSaveProg) {
        btnSaveProg.addEventListener('click', () => {
          syncEditorInputs();
          const assignEl = container.querySelector('#pe-assign-client');
          const assignCid = assignEl ? assignEl.value : '';
          const saved = JSON.parse(JSON.stringify(ui.editingProgram));
          ui.editingProgram = null;
          Store.updateState((draft) => {
            const idx = draft.programs.findIndex((p) => p.id === saved.id);
            if (idx >= 0) draft.programs[idx] = saved;
            else draft.programs.unshift(saved);

            if (assignCid && draft.clients[assignCid] && saved.days[0]) {
              if (!saved.assignedClientIds.includes(assignCid)) saved.assignedClientIds.push(assignCid);
              draft.clients[assignCid].todayWorkout = Store.buildWorkoutFromDay(saved.days[0], true, saved.name);
              draft.clients[assignCid].programUpdate = {
                title: saved.name,
                updatedAt: Store.formatNowTime(),
                details: saved.days.map((d) => `${d.name} (${d.exercises.length} exercises)`)
              };
              draft.clients[assignCid].unreadByClient = (draft.clients[assignCid].unreadByClient || 0) + 1;
            }
          });
          Store.showToast(t('programSavedToast'));
        });
      }
    }
    container.querySelectorAll('[data-assign-day]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const [pid, did] = btn.dataset.assignDay.split(':');
        const sel = container.querySelector(`[data-assign-client-select="${pid}:${did}"]`);
        const targetCid = sel ? sel.value : '';
        const prog = programs.find((p) => p.id === pid);
        const day = prog && prog.days.find((d) => d.id === did);
        if (!targetCid || !day) return;
        Store.updateState((draft) => {
          const cp = draft.clients[targetCid];
          if (!cp) return;
          cp.todayWorkout = Store.buildWorkoutFromDay(day, true, prog.name);
          cp.programUpdate = {
            title: `${prog.name} — ${day.name}`,
            updatedAt: Store.formatNowTime(),
            details: day.exercises.map((e) => `${e.name}: ${e.sets} × ${e.reps} @ ${e.targetWeight} kg`)
          };
          cp.unreadByClient = (cp.unreadByClient || 0) + 1;
        });
        Store.showToast(t('programSavedToast'));
      });
    });

    container.querySelectorAll('[data-sched-filter]').forEach((btn) => {
      btn.addEventListener('click', () => {
        ui.scheduleFilter = btn.dataset.schedFilter;
        render(container, user);
      });
    });
    container.querySelectorAll('[data-bk-approve]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const bid = btn.dataset.bkApprove;
        Store.updateState((draft) => {
          const bk = draft.bookings.find((b) => b.id === bid);
          if (bk) bk.status = 'Confirmed';
        });
        Store.showToast(t('bookingApprovedToast'));
      });
    });
    container.querySelectorAll('[data-bk-reject]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const bid = btn.dataset.bkReject;
        Store.updateState((draft) => {
          const bk = draft.bookings.find((b) => b.id === bid);
          if (bk) bk.status = 'Rejected';
        });
        Store.showToast(t('bookingRejectedToast'), 'warn');
      });
    });
    container.querySelectorAll('[data-bk-complete]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const bid = btn.dataset.bkComplete;
        Store.updateState((draft) => {
          const bk = draft.bookings.find((b) => b.id === bid);
          if (bk) bk.status = 'Completed';
        });
        Store.showToast(t('bookingCompletedToast'));
      });
    });
    container.querySelectorAll('[data-bk-open-resched]').forEach((btn) => {
      btn.addEventListener('click', () => {
        ui.rescheduleId = btn.dataset.bkOpenResched;
        render(container, user);
      });
    });
    const btnCancelResched = container.querySelector('#btn-cancel-resched');
    if (btnCancelResched) {
      btnCancelResched.addEventListener('click', () => {
        ui.rescheduleId = null;
        render(container, user);
      });
    }
    container.querySelectorAll('[data-bk-send-resched]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const bid = btn.dataset.bkSendResched;
        const dEl = container.querySelector(`#resched-date-${bid}`);
        const tEl = container.querySelector(`#resched-time-${bid}`);
        if (!dEl || !tEl || !dEl.value || !tEl.value) return;
        ui.rescheduleId = null;
        Store.updateState((draft) => {
          const bk = draft.bookings.find((b) => b.id === bid);
          if (bk) {
            bk.status = 'Rescheduled';
            bk.rescheduleProposal = { date: dEl.value, time: tEl.value };
          }
        });
        Store.showToast(t('rescheduleSentToast'));
      });
    });

    const settingsForm = container.querySelector('#coach-settings-form');
    if (settingsForm) {
      settingsForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const name = container.querySelector('#cs-name').value.trim();
        const specialty = container.querySelector('#cs-specialty').value.trim();
        const services = container.querySelector('#cs-services').value.split(',').map((s) => s.trim()).filter(Boolean);
        const gymName = container.querySelector('#cs-gym-name').value.trim();
        const gymAddress = container.querySelector('#cs-gym-address').value.trim();
        const travelFee = Number(container.querySelector('#cs-travel-fee').value) || 0;
        const durations = container.querySelector('#cs-durations').value.split(',').map((s) => parseInt(s.trim(), 10)).filter((n) => n > 0);
        const availableSlots = container.querySelector('#cs-slots').value.split(',').map((s) => s.trim()).filter(Boolean);
        const availableDates = container.querySelector('#cs-dates').value.split(',').map((s) => s.trim()).filter(Boolean);
        const cancellationPolicy = container.querySelector('#cs-policy').value.trim();

        const locations = [];
        const prices = {};
        container.querySelectorAll('[data-cs-loc]').forEach((chk) => {
          const locId = chk.dataset.csLoc;
          if (chk.checked) locations.push(locId);
          const pEl = container.querySelector(`[data-cs-price="${locId}"]`);
          if (pEl && pEl.value !== '') prices[locId] = Number(pEl.value);
        });

        Store.updateState((draft) => {
          const u = draft.users.find((x) => x.id === user.id);
          if (!u) return;
          if (name) u.name = name;
          u.specialty = specialty;
          u.ptConfig = {
            ...(u.ptConfig || {}),
            services: services.length ? services : ['1-on-1 Personal Training'],
            locations: locations.length ? locations : ['online'],
            coachGymName: gymName,
            coachGymAddress: gymAddress,
            travelFeeHomeVisit: travelFee,
            durations: durations.length ? durations : [60],
            prices,
            availableDates: availableDates.length ? availableDates : Store.createDefaultPtConfig(false).availableDates,
            availableSlots: availableSlots.length ? availableSlots : ['09:00', '16:00'],
            cancellationPolicy
          };
        });
        if (name) Store.setSession({ ...user, name });
        Store.showToast(t('settingsSavedToast'));
      });
    }

    container.querySelectorAll('[data-pref-theme]').forEach((btn) => {
      btn.addEventListener('click', () => Store.setPreferences({ theme: btn.dataset.prefTheme }));
    });
    container.querySelectorAll('[data-pref-glass]').forEach((btn) => {
      btn.addEventListener('click', () => Store.setPreferences({ liquidGlass: btn.dataset.prefGlass === 'on' }));
    });
    container.querySelectorAll('[data-pref-lang]').forEach((btn) => {
      btn.addEventListener('click', () => Store.setPreferences({ lang: btn.dataset.prefLang }));
    });
  }

  /* ─── MAIN RENDER ─── */
  function render(container, user) {
    const Store = window.REPFIT.Store;
    const t = window.REPFIT.I18n.t;
    const esc = Store.escapeHtml;
    const state = Store.getState();

    state.users
      .filter((u) => u.role === 'client')
      .forEach((cu) => {
        if (!state.clients[cu.id]) Store.ensureClientProfile(cu);
      });

    const clients = Store.getAssignedClientsForCoach(user.id);
    const bookings = (Store.getState().bookings || []).filter((b) => b.coachId === user.id);
    const programs = Store.getState().programs || [];

    const pendingBookingsCount = bookings.filter((b) => b.status === 'Pending').length;
    const unreadTotal = clients.reduce((sum, c) => sum + (c.profile.unreadByCoach || 0), 0);

    const navItems = [
      { id: 'overview', label: t('coachNavOverview') },
      { id: 'clients', label: t('coachNavClients') },
      { id: 'programs', label: t('coachNavPrograms') },
      { id: 'schedule', label: t('coachNavSchedule'), badge: pendingBookingsCount },
      { id: 'inbox', label: t('coachNavInbox'), badge: unreadTotal },
      { id: 'settings', label: t('coachNavSettings') }
    ];

    let pageHtml = '';
    if (ui.nav === 'clients') pageHtml = renderClients(user, clients, bookings, programs);
    else if (ui.nav === 'programs') pageHtml = renderPrograms(user, clients, programs);
    else if (ui.nav === 'schedule') pageHtml = renderSchedule(user, clients, bookings);
    else if (ui.nav === 'inbox') pageHtml = renderInbox(user, clients);
    else if (ui.nav === 'settings') pageHtml = renderSettings(user);
    else pageHtml = renderOverview(user, clients, bookings);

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
        <aside class="hidden lg:flex lg:flex-col lg:w-64 lg:shrink-0 border-r px-4 py-5 justify-between rf-glass-chrome lg:sticky lg:top-0 lg:h-screen">
          <div class="space-y-6">
            <div class="px-2 flex items-center justify-between gap-2">
              ${window.REPFIT.Logo.render('compact')}
              <span class="rf-badge rf-badge-info text-[10px]">PT</span>
            </div>
            <nav class="space-y-1">
              ${navItems
                .map(
                  (item) => `
                <button type="button" data-coach-nav="${item.id}" class="rf-nav-item w-full text-left ${ui.nav === item.id ? 'is-active' : ''}">
                  ${navSvg(item.id)}
                  <span>${item.label}</span>
                  ${item.badge > 0 ? `<span class="ml-auto rf-badge rf-badge-accent rf-tabular">${item.badge}</span>` : ''}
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
            <button type="button" data-coach-logout class="rf-btn-ghost w-full text-left px-2 py-2 text-xs" style="color:var(--rf-danger)">
              ${t('logout')}
            </button>
          </div>
        </aside>

        <div class="flex-1 flex flex-col min-w-0">
          <header class="lg:hidden sticky top-0 z-20 px-4 py-3 border-b flex items-center justify-between rf-glass-chrome">
            <div class="flex items-center gap-2">
              ${window.REPFIT.Logo.render('compact')}
              <span class="rf-badge rf-badge-info text-[10px]">PT</span>
            </div>
            <span class="text-xs font-medium rf-text-secondary truncate max-w-[140px]">${esc(user.name)}</span>
          </header>

          <main class="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 py-5 rf-pb-mobile-nav">
            ${pageHtml}
          </main>
        </div>

        <div class="lg:hidden fixed inset-x-0 bottom-0 z-30 px-2 pointer-events-none"
             style="padding-bottom:calc(0.65rem + env(safe-area-inset-bottom, 0px))">
          <nav class="pointer-events-auto max-w-lg mx-auto rf-mobile-dock grid grid-cols-6 p-1.5 gap-0.5">
            <span class="rf-liquid-indicator" aria-hidden="true"></span>
            ${navItems
              .map((item) => {
                const active = ui.nav === item.id;
                return `
                <button type="button" data-coach-nav="${item.id}"
                  class="rf-dock-item relative flex flex-col items-center justify-center gap-0.5 py-1.5 px-0.5 text-[10px] font-medium ${
                    active ? 'is-active font-semibold' : 'rf-text-muted'
                  }">
                  ${navSvg(item.id)}
                  <span class="truncate max-w-full">${item.label}</span>
                  ${item.badge > 0 ? `<span class="absolute top-1 right-2 w-2 h-2 rounded-full" style="background:var(--rf-accent)"></span>` : ''}
                </button>
              `;
              })
              .join('')}
          </nav>
        </div>
      </div>
    `;

    if (ui.nav === 'clients' && ui.clientTab === 'progress' && clients.length > 0) {
      const selectedId = Store.getState().selectedCoachClientId || clients[0].user.id;
      const entry = clients.find((c) => c.user.id === selectedId) || clients[0];
      const chartEl = document.getElementById('coach-client-weight-chart');
      if (chartEl && entry) {
        const series = [...entry.profile.measurements].reverse().map((m) => ({ label: m.label, value: m.weight }));
        window.REPFIT.Charts.renderSingleLineChart(chartEl, series, { unit: 'kg' });
      }
    }

    const thread = container.querySelector('#coach-chat-thread');
    if (thread) thread.scrollTop = thread.scrollHeight;

    bindEvents(container, user, clients, bookings, programs);
  }

  window.REPFIT.CoachApp = { render };
})();
