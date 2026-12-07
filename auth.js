(function () {
  window.REPFIT = window.REPFIT || {};

  const authState = {
    view: 'landing',
    portal: 'client',
    tab: 'login',
    showPassword: false,
    showConfirmPassword: false,
    errorMsg: '',
    wrongPortalHint: null
  };

  function evaluatePasswordStrength(pw) {
    const t = window.REPFIT.I18n.t;
    if (!pw) return { label: t('pwEmpty'), color: 'var(--rf-border-strong)', pct: 0 };

    let score = 0;
    if (pw.length >= 6) score += 1;
    if (pw.length >= 9) score += 1;
    if (/[A-Z]/.test(pw) && /[0-9]/.test(pw)) score += 1;
    if (/[^A-Za-z0-9]/.test(pw)) score += 1;

    if (pw.length < 6) return { label: t('pwShort'), color: 'var(--rf-danger)', pct: 25 };
    if (score <= 2) return { label: t('pwMedium'), color: 'var(--rf-warn)', pct: 55 };
    if (score === 3) return { label: t('pwStrong'), color: '#A5D65E', pct: 80 };
    return { label: t('pwVeryStrong'), color: '#A5D65E', pct: 100 };
  }

  function demoLogin(role) {
    const Store = window.REPFIT.Store;
    const state = Store.getState();
    const user = state.users.find((u) => u.role === role);

    if (!user) return;

    if (role === 'client') Store.ensureClientProfile(user);

    Store.setSession(user);
    Store.showToast(`${user.name}`);
  }

  function eyeIcon(visible) {
    if (visible) {
      return `<svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M3 3l18 18M10.58 10.58a2 2 0 002.83 2.83M9.88 4.24A9.77 9.77 0 0112 4c5.52 0 9.8 4.2 10 8-.1 1.6-.9 3.4-2.2 4.8M6.61 6.61C4.54 8 3.2 10.1 3 12c.2 3.8 4.48 8 10 8 1.56 0 3.04-.35 4.35-.98"/></svg>`;
    }

    return `<svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M2.46 12C3.73 7.94 7.52 5 12 5s8.27 2.94 9.54 7c-1.27 4.06-5.06 7-9.54 7s-8.27-2.94-9.54-7z"/><circle cx="12" cy="12" r="3"/></svg>`;
  }

  function renderTopBarControls() {
    const Store = window.REPFIT.Store;
    const t = window.REPFIT.I18n.t;
    const prefs = Store.getPreferences();

    return `
      <div class="flex items-center justify-between gap-3 w-full max-w-4xl mx-auto mb-6">
        <div>${window.REPFIT.Logo.render('compact')}</div>
        <div class="flex items-center gap-2">
          <div class="inline-flex rounded-xl p-0.5 rf-card-elevated">
            <button type="button" data-set-lang="id"
              class="px-2.5 py-1 rounded-lg text-xs font-semibold transition ${prefs.lang === 'id' ? 'rf-btn-primary' : 'rf-text-muted'}">
              ID
            </button>
            <button type="button" data-set-lang="en"
              class="px-2.5 py-1 rounded-lg text-xs font-semibold transition ${prefs.lang === 'en' ? 'rf-btn-primary' : 'rf-text-muted'}">
              EN
            </button>
          </div>

          <select id="auth-theme-select" class="rf-input px-2.5 py-1.5 text-xs font-medium cursor-pointer" aria-label="${t('appearance')}">
            <option value="dark" ${prefs.theme === 'dark' ? 'selected' : ''}>${t('themeDark')}</option>
            <option value="light" ${prefs.theme === 'light' ? 'selected' : ''}>${t('themeLight')}</option>
            <option value="system" ${prefs.theme === 'system' ? 'selected' : ''}>${t('themeSystem')}</option>
          </select>
        </div>
      </div>
    `;
  }

  function renderLanding() {
    const t = window.REPFIT.I18n.t;

    return `
      <div class="rf-auth-screen min-h-screen w-full flex flex-col justify-between px-4 py-6 sm:py-8">
        ${renderTopBarControls()}

        <div class="w-full max-w-4xl mx-auto rf-animate-in">
          <div class="mb-8">
            ${window.REPFIT.Logo.render('splash', { tagline: t('taglinePrimary') })}
            <p class="text-center text-xs sm:text-sm rf-text-muted mt-3">${t('authBadge')}</p>
          </div>

          <div class="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div class="rf-card p-6 flex flex-col justify-between">
              <div>
                <span class="rf-badge rf-badge-accent mb-4">${t('portalClientTitle')}</span>
                <h2 class="text-xl font-semibold rf-text mb-2">${t('portalClientTitle')}</h2>
                <p class="text-sm rf-text-secondary leading-relaxed mb-6">${t('portalClientDesc')}</p>
              </div>

              <div class="space-y-2.5">
                <div class="grid grid-cols-2 gap-2.5">
                  <button type="button" id="btn-login-client-portal" class="rf-btn-primary py-2.5 px-3 text-sm">
                    ${t('loginBtn')}
                  </button>
                  <button type="button" id="btn-register-client-portal" class="rf-btn-secondary py-2.5 px-3 text-sm">
                    ${t('registerBtn')}
                  </button>
                </div>

                <button type="button" id="btn-demo-client-landing" class="rf-btn-ghost w-full py-2 px-3 text-xs border border-[var(--rf-border)]">
                  ${t('quickDemoClient')}
                </button>
              </div>
            </div>

            <div class="rf-card p-6 flex flex-col justify-between">
              <div>
                <span class="rf-badge rf-badge-neutral mb-4">${t('portalCoachTitle')}</span>
                <h2 class="text-xl font-semibold rf-text mb-2">${t('portalCoachTitle')}</h2>
                <p class="text-sm rf-text-secondary leading-relaxed mb-6">${t('portalCoachDesc')}</p>
              </div>

              <div class="space-y-2.5">
                <div class="grid grid-cols-2 gap-2.5">
                  <button type="button" id="btn-login-coach-portal" class="rf-btn-primary py-2.5 px-3 text-sm">
                    ${t('loginBtn')}
                  </button>
                  <button type="button" id="btn-register-coach-portal" class="rf-btn-secondary py-2.5 px-3 text-sm">
                    ${t('registerBtn')}
                  </button>
                </div>

                <button type="button" id="btn-demo-coach-landing" class="rf-btn-ghost w-full py-2 px-3 text-xs border border-[var(--rf-border)]">
                  ${t('quickDemoCoach')}
                </button>
              </div>
            </div>
          </div>

          <div class="mt-6 text-center space-y-2">
            <p class="text-xs rf-text-muted max-w-2xl mx-auto">${t('demoModeNotice')}</p>
            <button type="button" id="btn-reset-demo-data" class="text-xs rf-text-secondary hover:underline">
              ${t('resetDemoData')}
            </button>
          </div>
        </div>

        <div class="text-center text-[11px] rf-text-muted mt-8">
          REPFIT • ${t('taglineSecondary')}
        </div>
      </div>
    `;
  }

  function renderAuthForm() {
    const Store = window.REPFIT.Store;
    const esc = Store.escapeHtml;
    const t = window.REPFIT.I18n.t;
    const isClient = authState.portal === 'client';
    const portalTitle = isClient ? t('portalClientTitle') : t('portalCoachTitle');
    const switchText = isClient ? t('switchToCoach') : t('switchToClient');
    const demoLabel = isClient ? t('quickDemoClient') : t('quickDemoCoach');
    const coaches = Store.getCoaches();

    return `
      <div class="rf-auth-screen min-h-screen w-full flex flex-col px-4 py-6 sm:py-8">
        ${renderTopBarControls()}

        <div class="w-full max-w-md mx-auto my-auto rf-animate-in">
          <div class="flex items-center justify-between mb-4">
            <button type="button" id="btn-back-landing" class="rf-btn-ghost px-2.5 py-1.5 text-xs flex items-center gap-1">
              ← ${t('choosePortal')}
            </button>
            <button type="button" id="btn-switch-portal" class="rf-btn-secondary px-3 py-1.5 text-xs">
              ${switchText}
            </button>
          </div>

          <div class="rf-card p-6 sm:p-7">
            <div class="flex items-center justify-between mb-5">
              <div>
                <span class="rf-badge ${isClient ? 'rf-badge-accent' : 'rf-badge-neutral'} mb-1.5">${portalTitle}</span>
                <h1 class="text-lg font-semibold rf-text">${authState.tab === 'login' ? t('loginTab') : t('registerTab')}</h1>
              </div>
              ${window.REPFIT.Logo.render('appIcon', { size: 38 })}
            </div>

            <div class="grid grid-cols-2 gap-1.5 p-1 rounded-xl rf-card-elevated mb-5">
              <button type="button" data-auth-tab="login"
                class="py-2 rounded-lg text-xs font-semibold transition ${authState.tab === 'login' ? 'rf-btn-primary' : 'rf-text-muted'}">
                ${t('loginTab')}
              </button>

              <button type="button" data-auth-tab="register"
                class="py-2 rounded-lg text-xs font-semibold transition ${authState.tab === 'register' ? 'rf-btn-primary' : 'rf-text-muted'}">
                ${t('registerTab')}
              </button>
            </div>

            ${
              authState.errorMsg
                ? `
              <div class="mb-4 p-3 rounded-xl text-xs leading-relaxed" style="background:var(--rf-danger-soft);color:var(--rf-danger)">
                <p>${esc(authState.errorMsg)}</p>
                ${
                  authState.wrongPortalHint
                    ? `<button type="button" id="btn-switch-hint-portal" class="mt-2 font-semibold underline">
                        ${authState.wrongPortalHint === 'client' ? t('switchToClient') : t('switchToCoach')} →
                      </button>`
                    : ''
                }
              </div>
            `
                : ''
            }

            ${
              authState.tab === 'login'
                ? `
              <form id="login-form" class="space-y-4">
                <div>
                  <label class="block text-xs font-medium rf-text-secondary mb-1.5">${t('emailLabel')}</label>
                  <input type="email" id="login-identifier" required placeholder="${isClient ? 'raka@repfit.id' : 'bima@repfit.id'}"
                    class="w-full px-3.5 py-2.5 text-sm rf-input" />
                </div>

                <div>
                  <label class="block text-xs font-medium rf-text-secondary mb-1.5">${t('passwordLabel')}</label>
                  <div class="relative">
                    <input type="${authState.showPassword ? 'text' : 'password'}" id="login-password" required placeholder="••••••••"
                      class="w-full px-3.5 py-2.5 pr-10 text-sm rf-input" />
                    <button type="button" id="toggle-login-pw" class="absolute right-3 top-1/2 -translate-y-1/2 rf-text-muted hover:rf-text">
                      ${eyeIcon(authState.showPassword)}
                    </button>
                  </div>
                </div>

                <button type="submit" class="w-full py-2.5 text-sm rf-btn-primary">
                  ${t('loginBtn')}
                </button>
              </form>

              <div class="my-5 flex items-center gap-3">
                <div class="h-px flex-1" style="background:var(--rf-border)"></div>
                <span class="text-[11px] rf-text-muted">${t('demoCredsHint')}</span>
                <div class="h-px flex-1" style="background:var(--rf-border)"></div>
              </div>

              <button type="button" id="btn-demo-form" class="w-full py-2.5 px-4 text-xs rf-btn-secondary">
                ${demoLabel}
              </button>

              <p class="mt-2.5 text-[11px] rf-text-muted text-center rf-tabular">
                ${isClient ? 'raka@repfit.id / raka123' : 'bima@repfit.id / bima123'}
              </p>
            `
                : `
              <form id="register-form" class="space-y-3.5">
                <div>
                  <label class="block text-xs font-medium rf-text-secondary mb-1.5">${t('registerAs')}</label>
                  <div class="grid grid-cols-2 gap-2">
                    <button type="button" data-reg-role="client"
                      class="py-2 px-3 rounded-xl text-xs font-semibold border transition ${isClient ? 'rf-badge-accent border-[var(--rf-accent)]' : 'rf-btn-secondary'}">
                      ${t('portalClientTitle')}
                    </button>

                    <button type="button" data-reg-role="coach"
                      class="py-2 px-3 rounded-xl text-xs font-semibold border transition ${!isClient ? 'rf-badge-accent border-[var(--rf-accent)]' : 'rf-btn-secondary'}">
                      ${t('portalCoachTitle')}
                    </button>
                  </div>
                </div>

                <div>
                  <label class="block text-xs font-medium rf-text-secondary mb-1.5">${t('fullNameLabel')}</label>
                  <input type="text" id="reg-name" required placeholder="${isClient ? 'Raka Pratama' : 'Coach Andi'}"
                    class="w-full px-3.5 py-2.5 text-sm rf-input" />
                </div>

                <div>
                  <label class="block text-xs font-medium rf-text-secondary mb-1.5">${t('emailLabel')}</label>
                  <input type="email" id="reg-email" required placeholder="${isClient ? 'client@repfit.id' : 'coach@repfit.id'}"
                    class="w-full px-3.5 py-2.5 text-sm rf-input" />
                </div>

                ${
                  isClient
                    ? `
                  <div class="grid grid-cols-2 gap-2.5">
                    <div>
                      <label class="block text-xs font-medium rf-text-secondary mb-1.5">${t('currentWeightLabel')}</label>
                      <input type="number" step="0.1" id="reg-weight" value="72.0" class="w-full px-3 py-2 text-sm rf-input rf-tabular" />
                    </div>

                    <div>
                      <label class="block text-xs font-medium rf-text-secondary mb-1.5">${t('targetWeightLabel')}</label>
                      <input type="number" step="0.1" id="reg-target" value="76.0" class="w-full px-3 py-2 text-sm rf-input rf-tabular" />
                    </div>
                  </div>

                  <div>
                    <label class="block text-xs font-medium rf-text-secondary mb-1.5">${t('chooseCoachLabel')}</label>
                    <select id="reg-coach-id" class="w-full px-3.5 py-2.5 text-sm rf-input">
                      ${coaches.map((c) => `<option value="${esc(c.id)}">${esc(c.name)}${c.specialty ? ' • ' + esc(c.specialty) : ''}</option>`).join('')}
                      <option value="">${t('noCoachIndependent')}</option>
                    </select>
                  </div>
                `
                    : `
                  <div>
                    <label class="block text-xs font-medium rf-text-secondary mb-1.5">${t('specialtyLabel')}</label>
                    <input type="text" id="reg-specialty" value="Certified Personal Trainer"
                      class="w-full px-3.5 py-2.5 text-sm rf-input" />
                  </div>
                `
                }

                <div>
                  <label class="block text-xs font-medium rf-text-secondary mb-1.5">${t('createPasswordLabel')}</label>
                  <div class="relative">
                    <input type="${authState.showPassword ? 'text' : 'password'}" id="reg-password" required minlength="6" placeholder="••••••••"
                      class="w-full px-3.5 py-2.5 pr-10 text-sm rf-input" />
                    <button type="button" id="toggle-reg-pw" class="absolute right-3 top-1/2 -translate-y-1/2 rf-text-muted">
                      ${eyeIcon(authState.showPassword)}
                    </button>
                  </div>

                  <div class="mt-2">
                    <div class="h-1.5 w-full rounded-full overflow-hidden" style="background:var(--rf-surface-subtle)">
                      <div id="pw-strength-bar" class="h-full transition-all duration-200" style="width:0%"></div>
                    </div>
                    <p id="pw-strength-text" class="text-[11px] rf-text-muted mt-1">${t('pwStrengthLabel')}: ${t('pwEmpty')}</p>
                  </div>
                </div>

                <div>
                  <label class="block text-xs font-medium rf-text-secondary mb-1.5">${t('confirmPasswordLabel')}</label>
                  <div class="relative">
                    <input type="${authState.showConfirmPassword ? 'text' : 'password'}" id="reg-confirm" required minlength="6" placeholder="••••••••"
                      class="w-full px-3.5 py-2.5 pr-10 text-sm rf-input" />
                    <button type="button" id="toggle-reg-confirm" class="absolute right-3 top-1/2 -translate-y-1/2 rf-text-muted">
                      ${eyeIcon(authState.showConfirmPassword)}
                    </button>
                  </div>
                  <p id="pw-match-text" class="text-[11px] mt-1 rf-text-muted"></p>
                </div>

                <button type="submit" class="w-full py-2.5 text-sm rf-btn-primary mt-1">
                  ${t('registerBtn')}
                </button>
              </form>
            `
            }
          </div>
        </div>
      </div>
    `;
  }

  function getSupabaseClient() {
    const client = window.supabaseClient;

    if (!client || !client.auth) {
      throw new Error('Koneksi Supabase belum siap. Muat ulang halaman dan coba lagi.');
    }

    return client;
  }

  function readableAuthError(error) {
    const message = String(error && error.message ? error.message : error || 'Terjadi kesalahan.');

    if (/invalid login credentials/i.test(message)) return 'Email atau password salah.';
    if (/email not confirmed/i.test(message)) return 'Email belum dikonfirmasi. Periksa kotak masuk email kamu.';
    if (/user already registered/i.test(message)) return 'Email sudah terdaftar. Silakan login.';
    if (/password should be at least/i.test(message)) return 'Password minimal 6 karakter.';
    if (/row-level security|permission denied|not allowed/i.test(message)) {
      return 'Akses database ditolak. Periksa kebijakan RLS tabel profiles di Supabase.';
    }

    return message;
  }

  async function loadOrCreateProfile(client, authUser, fullName) {
    const { data: existing, error: readError } = await client
      .from('profiles')
      .select('id, full_name, email, role, created_at')
      .eq('id', authUser.id)
      .maybeSingle();

    if (readError) throw readError;
    if (existing) return existing;

    const { data: created, error: insertError } = await client
      .from('profiles')
      .insert({
        id: authUser.id,
        full_name: fullName || authUser.user_metadata?.full_name || authUser.email || 'REPFIT User',
        email: authUser.email || '',
        role: 'client'
      })
      .select('id, full_name, email, role, created_at')
      .single();

    if (insertError) throw insertError;
    return created;
  }

  function bindEvents(container) {
    const Store = window.REPFIT.Store;
    const t = window.REPFIT.I18n.t;

    container.querySelectorAll('[data-set-lang]').forEach((btn) => {
      btn.addEventListener('click', () => {
        Store.setPreferences({ lang: btn.dataset.setLang });
      });
    });

    const themeSelect = container.querySelector('#auth-theme-select');

    if (themeSelect) {
      themeSelect.addEventListener('change', () => {
        Store.setPreferences({ theme: themeSelect.value });
      });
    }

    const openForm = (portal, tab) => {
      authState.view = 'form';
      authState.portal = portal;
      authState.tab = tab;
      authState.errorMsg = '';
      authState.wrongPortalHint = null;
      render(container);
    };

    const btnLoginClient = container.querySelector('#btn-login-client-portal');
    const btnRegClient = container.querySelector('#btn-register-client-portal');
    const btnLoginCoach = container.querySelector('#btn-login-coach-portal');
    const btnRegCoach = container.querySelector('#btn-register-coach-portal');
    const btnDemoClient = container.querySelector('#btn-demo-client-landing');
    const btnDemoCoach = container.querySelector('#btn-demo-coach-landing');
    const btnResetDemo = container.querySelector('#btn-reset-demo-data');

    if (btnLoginClient) btnLoginClient.addEventListener('click', () => openForm('client', 'login'));
    if (btnRegClient) btnRegClient.addEventListener('click', () => openForm('client', 'register'));
    if (btnLoginCoach) btnLoginCoach.addEventListener('click', () => openForm('coach', 'login'));
    if (btnRegCoach) btnRegCoach.addEventListener('click', () => openForm('coach', 'register'));
    if (btnDemoClient) btnDemoClient.addEventListener('click', () => demoLogin('client'));
    if (btnDemoCoach) btnDemoCoach.addEventListener('click', () => demoLogin('coach'));

    if (btnResetDemo) {
      btnResetDemo.addEventListener('click', () => {
        if (typeof window.confirm === 'function' && !window.confirm(t('resetDemoConfirm'))) return;
        Store.resetDemoData();
        Store.showToast(t('resetDemoData'));
        render(container);
      });
    }

    const btnBack = container.querySelector('#btn-back-landing');

    if (btnBack) {
      btnBack.addEventListener('click', () => {
        authState.view = 'landing';
        authState.errorMsg = '';
        authState.wrongPortalHint = null;
        render(container);
      });
    }

    const btnSwitchPortal = container.querySelector('#btn-switch-portal');

    if (btnSwitchPortal) {
      btnSwitchPortal.addEventListener('click', () => {
        authState.portal = authState.portal === 'client' ? 'coach' : 'client';
        authState.errorMsg = '';
        authState.wrongPortalHint = null;
        render(container);
      });
    }

    container.querySelectorAll('[data-reg-role]').forEach((btn) => {
      btn.addEventListener('click', () => {
        authState.portal = btn.dataset.regRole;
        authState.errorMsg = '';
        authState.wrongPortalHint = null;
        render(container);
      });
    });

    const btnSwitchHint = container.querySelector('#btn-switch-hint-portal');

    if (btnSwitchHint) {
      btnSwitchHint.addEventListener('click', () => {
        authState.portal = authState.wrongPortalHint;
        authState.errorMsg = '';
        authState.wrongPortalHint = null;
        render(container);
      });
    }

    container.querySelectorAll('[data-auth-tab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        authState.tab = btn.dataset.authTab;
        authState.errorMsg = '';
        authState.wrongPortalHint = null;
        render(container);
      });
    });

    const togglePw = (btnId, inputId, field) => {
      const btn = container.querySelector(btnId);
      if (!btn) return;

      btn.addEventListener('click', () => {
        authState[field] = !authState[field];
        const inp = container.querySelector(inputId);
        if (inp) inp.type = authState[field] ? 'text' : 'password';
        btn.innerHTML = eyeIcon(authState[field]);
      });
    };

    togglePw('#toggle-login-pw', '#login-password', 'showPassword');
    togglePw('#toggle-reg-pw', '#reg-password', 'showPassword');
    togglePw('#toggle-reg-confirm', '#reg-confirm', 'showConfirmPassword');

    const btnDemoForm = container.querySelector('#btn-demo-form');

    if (btnDemoForm) {
      btnDemoForm.addEventListener('click', () => demoLogin(authState.portal));
    }

    const loginForm = container.querySelector('#login-form');

    if (loginForm) {
      loginForm.addEventListener('submit', async (e) => {
        e.preventDefault();

        const identifier = container.querySelector('#login-identifier').value.trim().toLowerCase();
        const password = container.querySelector('#login-password').value;
        const submitButton = loginForm.querySelector('button[type="submit"]');

        if (!identifier || !password) return;

        if (!identifier.includes('@')) {
          authState.errorMsg = 'Gunakan alamat email yang terdaftar di Supabase untuk login.';
          render(container);
          return;
        }

        if (submitButton) submitButton.disabled = true;

        try {
          const client = getSupabaseClient();

          const { data, error } = await client.auth.signInWithPassword({
            email: identifier,
            password
          });

          if (error) throw error;
          if (!data.user) throw new Error('Akun Supabase tidak ditemukan setelah login.');

          const profile = await loadOrCreateProfile(client, data.user);
          const role = profile.role || 'client';

          if (role !== authState.portal) {
            await client.auth.signOut();

            authState.errorMsg = `Akun ini terdaftar sebagai ${role === 'coach' ? 'Coach' : 'Client'}. Silakan masuk melalui portal yang sesuai.`;
            authState.wrongPortalHint = role;
            render(container);
            return;
          }

          const user = {
            id: profile.id,
            name: profile.full_name || data.user.email || 'REPFIT User',
            email: profile.email || data.user.email || '',
            role,
            createdAt: profile.created_at || data.user.created_at || new Date().toISOString()
          };

          if (role === 'client') Store.ensureClientProfile(user);

          Store.setSession(user);
          authState.errorMsg = '';
          authState.wrongPortalHint = null;
          Store.showToast(user.name);
        } catch (error) {
          console.error('REPFIT login error:', error);
          authState.errorMsg = readableAuthError(error);
          render(container);
        } finally {
          const currentButton = container.querySelector('#login-form button[type="submit"]');
          if (currentButton) currentButton.disabled = false;
        }
      });
    }

    const regForm = container.querySelector('#register-form');

    if (regForm) {
      const pwInput = container.querySelector('#reg-password');
      const confirmInput = container.querySelector('#reg-confirm');
      const strengthBar = container.querySelector('#pw-strength-bar');
      const strengthText = container.querySelector('#pw-strength-text');
      const matchText = container.querySelector('#pw-match-text');

      const updateStrengthAndMatch = () => {
        const res = evaluatePasswordStrength(pwInput.value);

        strengthBar.style.background = res.color;
        strengthBar.style.width = `${res.pct}%`;
        strengthText.textContent = `${t('pwStrengthLabel')}: ${res.label}`;

        if (!confirmInput.value) {
          matchText.textContent = '';
        } else if (pwInput.value === confirmInput.value) {
          matchText.textContent = '✓ ' + t('pwMatchOk');
          matchText.style.color = 'var(--rf-accent-text)';
        } else {
          matchText.textContent = '✕ ' + t('pwMatchFail');
          matchText.style.color = 'var(--rf-danger)';
        }
      };

      pwInput.addEventListener('input', updateStrengthAndMatch);
      confirmInput.addEventListener('input', updateStrengthAndMatch);

      regForm.addEventListener('submit', async (e) => {
        e.preventDefault();

        const name = container.querySelector('#reg-name').value.trim();
        const email = container.querySelector('#reg-email').value.trim().toLowerCase();
        const password = pwInput.value;
        const confirm = confirmInput.value;
        const submitButton = regForm.querySelector('button[type="submit"]');

        if (!name || !email) {
          authState.errorMsg = 'Nama lengkap dan email wajib diisi.';
          render(container);
          return;
        }

        if (password.length < 6) {
          authState.errorMsg = 'Password minimal 6 karakter.';
          render(container);
          return;
        }

        if (password !== confirm) {
          authState.errorMsg = 'Konfirmasi password tidak sama.';
          render(container);
          return;
        }

        if (authState.portal !== 'client') {
          authState.errorMsg = 'Pendaftaran Coach tidak dibuka untuk umum. Buat akun Client terlebih dahulu, lalu minta admin memberikan role Coach melalui Supabase.';
          render(container);
          return;
        }

        if (submitButton) submitButton.disabled = true;

        try {
          const client = getSupabaseClient();

          const { data, error } = await client.auth.signUp({
            email,
            password,
            options: {
              emailRedirectTo: 'https://gerryyan-coder.github.io/REPFIT/',
              data: {
                full_name: name,
                role: 'client'
              }
            }
          });

          if (error) throw error;
          if (!data.user) throw new Error('Supabase belum mengembalikan data akun.');

          let profile = null;

          if (data.session) {
            profile = await loadOrCreateProfile(client, data.user, name);
          }

          if (!data.session) {
            authState.errorMsg = 'Akun berhasil dibuat. Silakan cek email untuk konfirmasi, lalu login kembali.';
            authState.tab = 'login';
            render(container);
            return;
          }

          const user = {
            id: profile.id,
            name: profile.full_name || name,
            email: profile.email || email,
            role: 'client',
            createdAt: profile.created_at || data.user.created_at || new Date().toISOString()
          };

          const coachSelectEl = container.querySelector('#reg-coach-id');
          const weightEl = container.querySelector('#reg-weight');
          const targetEl = container.querySelector('#reg-target');

          const chosenCoachId = coachSelectEl && coachSelectEl.value
            ? coachSelectEl.value
            : null;

          const curW = weightEl ? parseFloat(weightEl.value) || 72.0 : 72.0;
          const tgtW = targetEl ? parseFloat(targetEl.value) || 76.0 : 76.0;

          Store.ensureClientProfile(user);

          Store.updateState((draft) => {
            const cp = draft.clients[user.id];

            if (cp) {
              cp.currentWeight = curW;
              cp.targetWeight = tgtW;

              if (chosenCoachId) cp.coachId = chosenCoachId;
            }
          });

          Store.setSession(user);
          authState.errorMsg = '';
          Store.showToast(user.name);
        } catch (error) {
          console.error('REPFIT registration error:', error);
          authState.errorMsg = readableAuthError(error);
          render(container);
        } finally {
          const currentButton = container.querySelector('#register-form button[type="submit"]');
          if (currentButton) currentButton.disabled = false;
        }
      });
    }
  }

  function render(container) {
    container.innerHTML = authState.view === 'landing'
      ? renderLanding()
      : renderAuthForm();

    bindEvents(container);
  }

  window.REPFIT.Auth = { render };
})();
