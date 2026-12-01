(function () {
  window.REPFIT = window.REPFIT || {};

  /* ─── helpers ─── */
  function statusClass(status) {
    switch (status) {
      case 'Feedback Received':
        return 'bg-[#A5D65E]/10 text-[#A5D65E] border-[#A5D65E]/30';
      case 'Reviewed by Trainer':
        return 'bg-[#60A5D1]/10 text-[#60A5D1] border-[#60A5D1]/30';
      case 'Submitted':
        return 'bg-amber-400/10 text-amber-300 border-amber-400/30';
      default:
        return 'bg-white/5 text-neutral-300 border-white/10';
    }
  }

  function t(key) {
    if (window.REPFIT && window.REPFIT.I18n && window.REPFIT.I18n.t) {
      return window.REPFIT.I18n.t(key);
    }

    const fallback = {
      logout: 'Keluar',
      checkInPending: 'Check-in Menunggu',
      clientRoster: 'Client Roster',
      active: 'Active',
      clientSnapshot: 'Client Snapshot',
      recentSessions: 'Sesi Terakhir',
      weeklyCheckinReview: 'Weekly Check-in Review',
      checkinWeight: 'Check-in Weight',
      progressPhotos: 'Foto Progres',
      clientNotes: 'Catatan Client',
      coachFeedback: 'Feedback Coach',
      sendFeedback: 'Kirim Feedback & Tandai Reviewed',
      markReviewed: 'Tandai Reviewed',
      programAdjust: 'Quick Program Adjustment',
      pushAdjust: 'Push Update Program',
      noClient: 'Belum ada client terdaftar.',
      noPhoto: 'Belum ada foto',
      upcomingAppt: 'Jadwal Mendatang',
      directChat: 'Chat Langsung',
      liveSyncNote: '● Live Two-Way Sync',
      send: 'Kirim',
      writeReview: 'Tulis feedback review...',
      writeFeedbackFirst: 'Tulis feedback terlebih dahulu.',
      feedbackSent: 'Feedback terkirim!',
      programPushed: 'Program adjustment berhasil dipush!',
      markedReviewed: 'Check-in telah ditandai Reviewed',
      ptWorkspace: 'PT Workspace',
      realTimeSync: 'Real-time Sync'
    };

    return fallback[key] || key;
  }

  /* ─── main render ─── */
  function render(container, user) {
    const Store = window.REPFIT && window.REPFIT.Store;

    if (!container) {
      console.error('REPFIT CoachApp: container tidak ditemukan.');
      return;
    }

    if (!user) {
      container.innerHTML = `
        <div class="min-h-screen bg-[#101110] text-white flex items-center justify-center p-6">
          <p class="text-neutral-400">Data akun PT tidak ditemukan. Silakan login kembali.</p>
        </div>`;
      return;
    }

    if (
      !Store ||
      typeof Store.getState !== 'function' ||
      typeof Store.escapeHtml !== 'function'
    ) {
      container.innerHTML = `
        <div class="min-h-screen bg-[#101110] text-white flex items-center justify-center p-6">
          <div class="max-w-md text-center">
            <h2 class="text-lg font-bold mb-2">REPFIT belum siap</h2>
            <p class="text-sm text-neutral-400">
              Modul Store belum berhasil dimuat. Periksa urutan file JavaScript dan refresh halaman.
            </p>
          </div>
        </div>`;
      return;
    }

    const esc = Store.escapeHtml;
    const state = Store.getState() || {};

    const users = Array.isArray(state.users) ? state.users : [];
    const clients = state.clients && typeof state.clients === 'object'
      ? state.clients
      : {};

    /* Pastikan setiap client mempunyai profile */
    const clientUsers = users.filter(
      (u) => u && u.role === 'client' && u.id
    );

    if (typeof Store.ensureClientProfile === 'function') {
      clientUsers.forEach((cu) => {
        if (!clients[cu.id]) {
          Store.ensureClientProfile(cu);
        }
      });
    }

    const freshState = Store.getState() || {};
    const freshClients = freshState.clients || {};

    const clientList = clientUsers
      .map((cu) => ({
        user: cu,
        profile: freshClients[cu.id]
      }))
      .filter((item) => item.profile);

    let selectedId = freshState.selectedCoachClientId;

    if (
      !selectedId ||
      !freshClients[selectedId]
    ) {
      selectedId = clientList.length > 0
        ? clientList[0].user.id
        : null;
    }

    const activeEntry =
      clientList.find((c) => c.user.id === selectedId) ||
      clientList[0];

    const activeClient = activeEntry
      ? activeEntry.profile
      : null;

    /* ─── Jika belum ada client ─── */
    if (!activeClient) {
      container.innerHTML = `
        <div class="min-h-screen bg-[#101110] text-white flex flex-col items-center justify-center">
          ${renderHeader(user, Store, 0)}

          <div class="mt-24 text-center space-y-3">
            <div class="w-16 h-16 rounded-2xl bg-[#1A1A1A] border border-white/8 flex items-center justify-center mx-auto">
              <svg class="w-8 h-8 text-neutral-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="1.5"
                  d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0"
                />
              </svg>
            </div>

            <p class="font-display font-bold text-neutral-300">
              ${t('noClient')}
            </p>

            <p class="text-xs text-neutral-500">
              Client yang mendaftar akan muncul di sini.
            </p>
          </div>
        </div>`;

      const logoutButton = container.querySelector('#btn-coach-logout');

      if (logoutButton) {
        logoutButton.addEventListener('click', () => {
          Store.setSession(null);
          Store.showToast(t('logout') + '...', 'lime');
        });
      }

      return;
    }

    /* ─── Pengamanan data client ─── */
    activeClient.checkin = activeClient.checkin || {};
    activeClient.checkin.metrics = activeClient.checkin.metrics || {};
    activeClient.checkin.photos = activeClient.checkin.photos || {};

    activeClient.measurements = Array.isArray(activeClient.measurements)
      ? activeClient.measurements
      : [];

    activeClient.workoutHistory = Array.isArray(activeClient.workoutHistory)
      ? activeClient.workoutHistory
      : [];

    activeClient.messages = Array.isArray(activeClient.messages)
      ? activeClient.messages
      : [];

    activeClient.appointment = activeClient.appointment || {
      title: 'Belum ada jadwal',
      type: '-'
    };

    activeClient.todayWorkout = activeClient.todayWorkout || {
      targetNote: '',
      adjustedByCoach: false
    };

    activeClient.programUpdate = activeClient.programUpdate || {
      title: 'Belum ada update',
      updatedAt: '-',
      details: []
    };

    const ck = activeClient.checkin;

    const latestMeas = activeClient.measurements[0] || {
      weight: ck.weight || 0,
      bodyFat: 0
    };

    const assignedCoach =
      typeof Store.getClientCoach === 'function'
        ? Store.getClientCoach(activeClient)
        : { name: 'Belum ditentukan' };

    const pendingReviews = clientList.filter((c) => {
      return c.profile &&
        c.profile.checkin &&
        c.profile.checkin.status === 'Submitted';
    }).length;

    const bioRows = [
      {
        label: 'Workout Adherence',
        val: ck.metrics.workoutAdherence || 0
      },
      {
        label: 'Nutrition Adherence',
        val: ck.metrics.nutritionAdherence || 0
      },
      {
        label: 'Sleep Quality',
        val: ck.metrics.sleepQuality || 0
      },
      {
        label: 'Energy Level',
        val: ck.metrics.energyLevel || 0
      },
      {
        label: 'Stress Level',
        val: ck.metrics.stressLevel || 0
      }
    ];

    /* ─── Main dashboard ─── */
    container.innerHTML = `
      <div class="min-h-screen bg-[#101110] text-[#F5F5F5] flex flex-col">

        ${renderHeader(user, Store, pendingReviews)}

        <main class="max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 grid grid-cols-1 lg:grid-cols-12 gap-5 flex-1">

          <!-- Left Sidebar -->
          <aside class="lg:col-span-3 space-y-4">

            <!-- Client Roster -->
            <div class="bg-[#1A1A1A] border border-white/8 rounded-2xl p-4">
              <div class="flex items-center justify-between mb-3">
                <h2 class="font-display text-sm font-bold uppercase tracking-wider text-neutral-300">
                  ${t('clientRoster')}
                </h2>

                <span class="text-[11px] px-2 py-0.5 rounded-full bg-[#60A5D1]/12 text-[#60A5D1] font-semibold">
                  ${clientList.length} ${t('active')}
                </span>
              </div>

              <div class="space-y-2.5">
                ${clientList.map(({ user: cu, profile: cp }) => {
                  const isSelected = cu.id === activeClient.userId;
                  const isMine = (cp.coachId || 'u_bima') === user.id;

                  const measurements = Array.isArray(cp.measurements)
                    ? cp.measurements
                    : [];

                  const weight = measurements[0]
                    ? measurements[0].weight
                    : (cp.checkin ? cp.checkin.weight : 0);

                  const history = Array.isArray(cp.workoutHistory)
                    ? cp.workoutHistory
                    : [];

                  const adherence = cp.adherenceScore || 0;
                  const checkinStatus = cp.checkin
                    ? cp.checkin.status || 'Belum ada check-in'
                    : 'Belum ada check-in';

                  return `
                    <button
                      type="button"
                      data-select-client="${esc(cu.id)}"
                      class="w-full text-left p-3.5 rounded-xl border transition ${
                        isSelected
                          ? 'bg-[#1E2420] border-[#A5D65E]/40'
                          : 'bg-[#141514] border-white/6 hover:border-white/14'
                      }"
                    >
                      <div class="flex items-center justify-between gap-2 mb-1">
                        <span class="font-display font-bold text-sm text-white truncate">
                          ${esc(cu.name || 'Client')}
                        </span>

                        <span class="font-display text-xs font-bold text-[#A5D65E]">
                          ${adherence}%
                        </span>
                      </div>

                      <div class="flex items-center justify-between text-[11px] text-neutral-400 mb-2">
                        <span>${weight} kg • ${history.length} logs</span>

                        <span class="${isMine ? 'text-[#60A5D1]' : 'text-neutral-500'} text-[10px]">
                          ${isMine ? 'My Client' : 'Shared'}
                        </span>
                      </div>

                      <span class="inline-block px-2 py-0.5 rounded-full border text-[10px] font-semibold ${statusClass(checkinStatus)}">
                        ${esc(checkinStatus)}
                      </span>
                    </button>
                  `;
                }).join('')}
              </div>
            </div>

            <!-- Client Snapshot -->
            <div class="bg-[#1A1A1A] border border-white/8 rounded-2xl p-4 space-y-3">

              <div class="flex items-center justify-between">
                <h3 class="font-display text-xs font-bold uppercase tracking-wider text-neutral-400">
                  ${t('clientSnapshot')}
                </h3>

                <span class="text-[10px] text-neutral-400">
                  PT: ${esc(assignedCoach && assignedCoach.name
                    ? assignedCoach.name
                    : 'Belum ditentukan')}
                </span>
              </div>

              <div class="grid grid-cols-2 gap-2.5">
                <div class="p-3 rounded-xl bg-[#101110]">
                  <p class="text-[10px] text-neutral-400">Weight</p>
                  <p class="font-display text-lg font-bold text-[#A5D65E]">
                    ${latestMeas.weight || 0} kg
                  </p>
                </div>

                <div class="p-3 rounded-xl bg-[#101110]">
                  <p class="text-[10px] text-neutral-400">Body Fat</p>
                  <p class="font-display text-lg font-bold text-white">
                    ${latestMeas.bodyFat || 0}%
                  </p>
                </div>
              </div>

              <div class="p-3 rounded-xl bg-[#101110] text-xs">
                <p class="text-[10px] text-neutral-400 uppercase">
                  ${t('upcomingAppt')}
                </p>

                <p class="font-semibold text-white mt-0.5">
                  ${esc(activeClient.appointment.title || 'Belum ada jadwal')}
                </p>

                <p class="text-[11px] text-[#60A5D1] mt-0.5">
                  ${esc(activeClient.appointment.type || '-')}
                </p>
              </div>

              <div class="pt-1 border-t border-white/6">
                <p class="text-[10px] text-neutral-400 uppercase tracking-wider mb-2">
                  ${t('recentSessions')}
                </p>

                <div class="space-y-1.5">
                  ${activeClient.workoutHistory.slice(0, 3).map((wh) => `
                    <div class="flex items-center justify-between text-[11px] px-2.5 py-1.5 rounded-lg bg-[#101110] border border-white/5">
                      <span class="text-neutral-200 truncate max-w-[130px]">
                        ${esc(wh.title || 'Workout')}
                      </span>

                      <span class="text-[#A5D65E] font-display font-semibold shrink-0">
                        ${Number(wh.volumeKg || 0).toLocaleString()} kg
                      </span>
                    </div>
                  `).join('')}
                </div>
              </div>
            </div>
          </aside>

          <!-- Center Column -->
          <section class="lg:col-span-5 space-y-5">

            <!-- Weekly Check-in Review -->
            <div class="bg-[#1A1A1A] border border-white/8 rounded-2xl p-5">

              <div class="flex flex-wrap items-center justify-between gap-2 mb-4 pb-3 border-b border-white/8">
                <div>
                  <span class="text-[11px] font-semibold uppercase tracking-wider text-[#60A5D1]">
                    ${t('weeklyCheckinReview')}
                  </span>

                  <h2 class="font-display text-xl font-bold text-white">
                    ${esc(activeClient.name || 'Client')} — ${esc(ck.weekLabel || '-')}
                  </h2>

                  <p class="text-[11px] text-neutral-400 mt-0.5">
                    ${esc(ck.submittedAt || '-')}
                  </p>
                </div>

                <span class="px-3 py-1 rounded-full border text-xs font-semibold ${statusClass(ck.status)}">
                  ${esc(ck.status || 'Belum ada status')}
                </span>
              </div>

              <!-- Biofeedback Grid -->
              <div class="grid grid-cols-2 sm:grid-cols-3 gap-2.5 mb-4">

                <div class="p-3 rounded-xl bg-[#101110] border border-white/5">
                  <p class="text-[10px] text-neutral-400">${t('checkinWeight')}</p>
                  <p class="font-display text-lg font-bold text-[#A5D65E]">
                    ${ck.weight || 0} kg
                  </p>
                </div>

                ${bioRows.map((b) => `
                  <div class="p-3 rounded-xl bg-[#101110] border border-white/5">
                    <p class="text-[10px] text-neutral-400 truncate">${b.label}</p>

                    <p class="font-display text-lg font-bold text-white">
                      ${b.val}
                      <span class="text-xs text-neutral-400 font-normal">/10</span>
                    </p>
                  </div>
                `).join('')}
              </div>

              <!-- Progress Photos -->
              <div class="mb-4">
                <p class="text-xs font-medium text-neutral-300 mb-2">
                  ${t('progressPhotos')}
                </p>

                <div class="grid grid-cols-3 gap-2.5">
                  ${['front', 'side', 'back'].map((slot) => {
                    const img = ck.photos[slot];

                    return `
                      <div class="rounded-xl bg-[#101110] border border-white/8 overflow-hidden">
                        <div class="h-28 flex items-center justify-center">
                          ${img
                            ? `<img src="${esc(img)}" alt="${slot}" class="w-full h-full object-cover" />`
                            : `<span class="text-[10px] text-neutral-500">${t('noPhoto')}</span>`
                          }
                        </div>

                        <p class="text-[10px] text-center py-1 bg-[#1A1A1A] text-neutral-300 uppercase tracking-wider">
                          ${slot}
                        </p>
                      </div>
                    `;
                  }).join('')}
                </div>
              </div>

              <!-- Client Notes -->
              <div class="p-3.5 rounded-xl bg-[#101110] border border-white/5 mb-4">
                <p class="text-[10px] uppercase tracking-wider text-neutral-400 mb-1">
                  ${t('clientNotes')}
                </p>

                <p class="text-xs text-neutral-200 leading-relaxed">
                  ${esc(ck.notes || 'Tidak ada catatan.')}
                </p>
              </div>

              <!-- Coach Feedback -->
              <div class="space-y-3">
                <label class="block text-xs font-medium text-neutral-300">
                  ${t('coachFeedback')} — ${esc((activeClient.name || 'Client').split(' ')[0])}
                </label>

                <textarea
                  id="coach-feedback-input"
                  rows="3"
                  class="w-full p-3 rounded-xl text-xs bg-[#101110] border border-white/10 text-neutral-100 placeholder-neutral-500 focus:outline-none focus:border-[#60A5D1]/50 resize-none transition"
                  placeholder="${t('writeReview')}"
                >${esc(ck.coachFeedbackNote || '')}</textarea>

                <div class="flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    id="btn-send-feedback-reviewed"
                    class="flex-1 py-3 px-4 rounded-xl bg-[#A5D65E] text-[#101110] font-display font-bold text-xs sm:text-sm hover:brightness-105 active:scale-[.98] transition"
                  >
                    ${t('sendFeedback')}
                  </button>

                  <button
                    type="button"
                    id="btn-mark-reviewed-only"
                    class="py-3 px-3.5 rounded-xl bg-[#101110] hover:bg-[#1D2920] border border-[#A5D65E]/30 text-xs font-semibold text-[#A5D65E] transition"
                  >
                    ${t('markReviewed')}
                  </button>
                </div>
              </div>
            </div>

            <!-- Quick Program Adjustment -->
            <div class="bg-[#1A1A1A] border border-[#60A5D1]/20 rounded-2xl p-5">

              <div class="flex items-center justify-between mb-3">
                <div>
                  <span class="text-[11px] font-semibold uppercase tracking-wider text-[#60A5D1]">
                    ${t('programAdjust')}
                  </span>

                  <h3 class="font-display text-base font-bold text-white mt-0.5">
                    Progressive Overload Push
                  </h3>
                </div>

                <span class="text-[11px] text-neutral-400">
                  Last: ${esc(activeClient.programUpdate.updatedAt || '-')}
                </span>
              </div>

              <div class="space-y-3">
                <input
                  type="text"
                  id="program-adjust-note"
                  value="${esc(activeClient.todayWorkout.targetNote || '')}"
                  class="w-full px-3.5 py-2.5 rounded-xl text-xs bg-[#101110] border border-white/10 text-neutral-100 placeholder-neutral-500 focus:outline-none focus:border-[#60A5D1]/50 transition"
                />

                <button
                  type="button"
                  id="btn-push-program-adjust"
                  class="w-full py-3 px-4 rounded-xl bg-[#60A5D1] text-[#101110] font-display font-bold text-xs sm:text-sm hover:brightness-105 active:scale-[.98] transition"
                >
                  ${t('pushAdjust')} — Day 1
                </button>
              </div>
            </div>
          </section>

          <!-- Right Column: Chat -->
          <section class="lg:col-span-4 flex flex-col">

            <div class="bg-[#1A1A1A] border border-white/8 rounded-2xl p-5 flex flex-col h-[620px] lg:h-[calc(100vh-130px)] lg:sticky lg:top-20">

              <div class="flex items-center justify-between pb-3 mb-3 border-b border-white/8">
                <div class="flex items-center gap-2.5">

                  <div class="w-9 h-9 rounded-full bg-[#A5D65E]/12 border border-[#A5D65E]/30 flex items-center justify-center font-display font-bold text-xs text-[#A5D65E]">
                    ${esc((activeClient.name || 'CL').slice(0, 2).toUpperCase())}
                  </div>

                  <div>
                    <h3 class="font-display text-sm font-bold text-white">
                      ${esc(activeClient.name || 'Client')}
                    </h3>

                    <p class="text-[10px] text-[#A5D65E]">
                      ${t('liveSyncNote')}
                    </p>
                  </div>
                </div>

                <span class="text-[10px] px-2 py-0.5 rounded-full bg-[#101110] border border-white/8 text-neutral-300">
                  ${t('directChat')}
                </span>
              </div>

              <div
                id="coach-chat-thread"
                class="flex-1 overflow-y-auto space-y-3 pr-1 mb-3 scroll-smooth"
                style="scrollbar-width:thin;scrollbar-color:#2a2a2a transparent"
              >
                ${activeClient.messages.map((m) => {
                  const isCoach = m.sender === 'coach';

                  return `
                    <div class="flex flex-col ${isCoach ? 'items-end' : 'items-start'}">
                      <div class="max-w-[85%] px-3.5 py-2.5 rounded-2xl text-xs leading-relaxed ${
                        isCoach
                          ? 'bg-[#1D2B36] text-[#DCECF7] border border-[#60A5D1]/30 rounded-br-sm'
                          : 'bg-[#1E1E1E] text-neutral-100 border border-white/8 rounded-bl-sm'
                      }">
                        ${esc(m.text || '')}
                      </div>

                      <span class="text-[10px] text-neutral-500 mt-1 px-1">
                        ${esc(m.senderName || 'User')} • ${esc(m.time || '')}
                      </span>
                    </div>
                  `;
                }).join('')}
              </div>

              <form
                id="coach-chat-form"
                class="flex items-center gap-2 pt-2 border-t border-white/8"
              >
                <input
                  type="text"
                  id="coach-chat-input"
                  placeholder="Reply to ${esc((activeClient.name || 'Client').split(' ')[0])}..."
                  class="flex-1 px-3.5 py-2.5 rounded-xl text-xs bg-[#101110] border border-white/10 text-neutral-100 placeholder-neutral-500 focus:outline-none focus:border-[#60A5D1]/50 transition"
                />

                <button
                  type="submit"
                  class="px-4 py-2.5 rounded-xl bg-[#60A5D1] text-[#101110] font-display font-bold text-xs hover:brightness-105 active:scale-[.98] transition shrink-0"
                >
                  ${t('send')}
                </button>
              </form>
            </div>
          </section>
        </main>
      </div>
    `;

    /* ─── Scroll chat to bottom ─── */
    const thread = container.querySelector('#coach-chat-thread');

    if (thread) {
      thread.scrollTop = thread.scrollHeight;
    }

    /* ─── Logout ─── */
    const logoutButton = container.querySelector('#btn-coach-logout');

    if (logoutButton) {
      logoutButton.addEventListener('click', () => {
        Store.setSession(null);
        Store.showToast(t('logout') + '...', 'lime');
      });
    }

    /* ─── Select client ─── */
    container.querySelectorAll('[data-select-client]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const cid = btn.dataset.selectClient;

        if (typeof Store.updateState === 'function') {
          Store.updateState((draft) => {
            draft.selectedCoachClientId = cid;
          });
        }
      });
    });

    /* ─── Mark reviewed ─── */
    const markReviewedButton = container.querySelector('#btn-mark-reviewed-only');

    if (markReviewedButton) {
      markReviewedButton.addEventListener('click', () => {
        if (typeof Store.updateState !== 'function') return;

        Store.updateState((draft) => {
          const cp = draft.clients && draft.clients[activeClient.userId];

          if (cp && cp.checkin) {
            cp.checkin.status = 'Reviewed by Trainer';
          }
        });

        Store.showToast(`${t('markedReviewed')}: ${activeClient.name}`, 'lime');
      });
    }

    /* ─── Send feedback ─── */
    const feedbackButton = container.querySelector('#btn-send-feedback-reviewed');

    if (feedbackButton) {
      feedbackButton.addEventListener('click', () => {
        const feedbackInput = container.querySelector('#coach-feedback-input');
        const feedbackTxt = feedbackInput ? feedbackInput.value.trim() : '';

        if (!feedbackTxt) {
          Store.showToast(t('writeFeedbackFirst'), 'sky');
          return;
        }

        if (typeof Store.updateState !== 'function') return;

        Store.updateState((draft) => {
          const cp = draft.clients && draft.clients[activeClient.userId];

          if (!cp) return;

          cp.checkin = cp.checkin || {};
          cp.checkin.status = 'Feedback Received';
          cp.checkin.coachFeedbackNote = feedbackTxt;
          cp.messages = Array.isArray(cp.messages) ? cp.messages : [];

          cp.messages.push({
            id: 'm_' + Date.now().toString(36),
            sender: 'coach',
            senderName: user.name || 'PT',
            text: `[${ck.weekLabel || 'Weekly'} Review] ${feedbackTxt}`,
            time: Store.formatNowTime()
          });
        });

        Store.showToast(`${t('feedbackSent')} ${activeClient.name}`, 'lime');
      });
    }

    /* ─── Program adjustment ─── */
    const programButton = container.querySelector('#btn-push-program-adjust');

    if (programButton) {
      programButton.addEventListener('click', () => {
        const noteInput = container.querySelector('#program-adjust-note');
        const note = noteInput ? noteInput.value.trim() : '';

        if (typeof Store.updateState !== 'function') return;

        Store.updateState((draft) => {
          const cp = draft.clients && draft.clients[activeClient.userId];

          if (!cp) return;

          cp.todayWorkout = cp.todayWorkout || {};
          cp.todayWorkout.adjustedByCoach = true;

          if (note) {
            cp.todayWorkout.targetNote = note;
          }

          cp.programUpdate = {
            title: 'Day 1 weights adjusted',
            updatedAt: 'Today, ' + (
              typeof Store.formatNowTime === 'function'
                ? Store.formatNowTime()
                : ''
            ),
            details: [
              note || 'Incline DB Press: Target bumped from 32 kg → 34 kg (4 × 8–10)',
              'Flat Machine Chest Press: Added +10 reps total weekly volume target',
              'Overhead Rope Ext.: Controlled 2-sec eccentric emphasis'
            ]
          };

          cp.messages = Array.isArray(cp.messages) ? cp.messages : [];

          cp.messages.push({
            id: 'm_' + Date.now().toString(36),
            sender: 'coach',
            senderName: user.name || 'PT',
            text: `Program Update: Day 1 weights adjusted (${note || 'Progressive overload updated'}).`,
            time: typeof Store.formatNowTime === 'function'
              ? Store.formatNowTime()
              : ''
          });
        });

        Store.showToast(t('programPushed'), 'sky');
      });
    }

    /* ─── Send chat message ─── */
    const chatForm = container.querySelector('#coach-chat-form');

    if (chatForm) {
      chatForm.addEventListener('submit', (e) => {
        e.preventDefault();

        const input = container.querySelector('#coach-chat-input');
        const txt = input ? input.value.trim() : '';

        if (!txt) return;
        if (typeof Store.updateState !== 'function') return;

        Store.updateState((draft) => {
          const cp = draft.clients && draft.clients[activeClient.userId];

          if (!cp) return;

          cp.messages = Array.isArray(cp.messages) ? cp.messages : [];

          cp.messages.push({
            id: 'm_' + Date.now().toString(36),
            sender: 'coach',
            senderName: user.name || 'PT',
            text: txt,
            time: typeof Store.formatNowTime === 'function'
              ? Store.formatNowTime()
              : ''
          });
        });

        input.value = '';
      });
    }
  }

  /* ─── Header helper ─── */
  function renderHeader(user, Store, pendingReviews) {
    const esc = Store.escapeHtml;

    // PERBAIKAN: Gunakan fungsi Logo.render yang memang tersedia di logo.js
    const logoSvg =
      window.REPFIT && window.REPFIT.Logo &&
      typeof window.REPFIT.Logo.render === 'function'
        ? window.REPFIT.Logo.render('compact', { size: 32 })
        : `
          <div class="w-8 h-8 rounded-xl bg-[#A5D65E]/12 border border-[#A5D65E]/30 flex items-center justify-center font-display font-bold text-sm text-[#A5D65E]">
            RF
          </div>
        `;

    return `
      <header class="sticky top-0 z-30 bg-[#101110]/95 backdrop-blur-md border-b border-white/7">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 py-3.5 flex flex-wrap items-center justify-between gap-3">

          <div class="flex items-center gap-3">
            ${logoSvg}

            <div>
              <div class="flex items-center gap-2">
                <span class="font-display text-lg font-bold tracking-tight text-white">
                  REP<span class="text-[#A5D65E]">FIT</span>
                </span>

                <span class="px-2 py-0.5 rounded-full bg-[#60A5D1]/10 border border-[#60A5D1]/25 text-[10px] font-semibold text-[#60A5D1]">
                  ${t('ptWorkspace')}
                </span>
              </div>

              <p class="text-[11px] text-neutral-400">
                ${esc(user.specialty || 'Certified Strength & Conditioning Coach')} • ${t('realTimeSync')}
              </p>
            </div>
          </div>

          <div class="flex items-center gap-3">
            ${pendingReviews > 0
              ? `
                <span class="hidden md:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-amber-400/10 border border-amber-400/25 text-xs text-amber-300 font-medium">
                  <span class="w-1.5 h-1.5 rounded-full bg-amber-400"></span>
                  ${pendingReviews} ${t('checkInPending')}
                </span>
              `
              : ''
            }

            <div class="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#1A1A1A] border border-white/8 text-xs">
              <span class="w-1.5 h-1.5 rounded-full bg-[#A5D65E]"></span>

              <span class="text-neutral-300">
                PT: <strong class="text-white">${esc(user.name || 'Personal Trainer')}</strong>
              </span>
            </div>

            <button
              type="button"
              id="btn-coach-logout"
              class="px-3.5 py-2 rounded-xl bg-[#1A1A1A] hover:bg-rose-500/15 border border-white/8 hover:border-rose-500/35 text-xs font-semibold text-neutral-200 hover:text-rose-300 transition"
            >
              ${t('logout')}
            </button>
          </div>
        </div>
      </header>
    `;
  }

  window.REPFIT.CoachApp = { render };
})();
