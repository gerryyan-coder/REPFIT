
(function () {
  'use strict';

  window.REPFIT = window.REPFIT || {};

  function applyTheme(theme, liquidGlass) {
    const resolved =
      theme === 'system'
        ? window.matchMedia &&
          window.matchMedia('(prefers-color-scheme: dark)').matches
          ? 'dark'
          : 'light'
        : theme || 'dark';

    document.documentElement.setAttribute('data-theme', resolved);

    if (typeof liquidGlass === 'boolean') {
      document.documentElement.setAttribute(
        'data-glass',
        liquidGlass ? 'on' : 'off'
      );
    }

    const metaTheme = document.querySelector('meta[name="theme-color"]');

    if (metaTheme) {
      metaTheme.setAttribute(
        'content',
        resolved === 'dark' ? '#0E100E' : '#EEF1ED'
      );
    }
  }

  window.REPFIT.Theme = {
    apply: applyTheme
  };

    let syncedProgramUserId = null;
  let syncedWorkoutUserId = null;

  function autoSyncPersonalPrograms(Store, user) {
    if (!user) {
      syncedProgramUserId = null;
      return;
    }

    if (
      user.role !== 'client' ||
      user.id === 'u_raka' ||
      user.id === 'u_bima'
    ) {
      syncedProgramUserId = null;
      return;
    }

    if (!Store.getState().clients[user.id]) return;

    if (syncedProgramUserId === user.id) return;

    syncedProgramUserId = user.id;

    Store.syncPersonalPrograms(user.id)
      .then(() => {
        console.log(
          'REPFIT: Program Pribadi berhasil disinkronkan.'
        );
      })
      .catch(error => {
        console.error(
          'REPFIT: Sinkronisasi Program Pribadi gagal:',
          error
        );
      });
  }

  function rerender() {
    const root = document.getElementById('app');
    const modalRoot = document.getElementById('modal-root');

    if (!root) return;

    const Store = window.REPFIT.Store;

    if (!Store) {
      console.error('REPFIT: Store belum tersedia.');
      return;
    }

    const user = Store.getCurrentUser();
    autoSyncPersonalPrograms(Store, user);

    if (!user || user.role !== 'client') {
      syncedWorkoutUserId = null;
    } else if (
      user.id !== 'u_raka' &&
      user.id !== 'u_bima' &&
      Store.getState().clients[user.id] &&
      syncedWorkoutUserId !== user.id
    ) {
      syncedWorkoutUserId = user.id;

      Store.syncWorkoutHistory(user.id)
        .then(() => {
          console.log('REPFIT: Riwayat latihan berhasil disinkronkan.');
        })
        .catch(error => {
          console.error('REPFIT HISTORY ERROR:', error);
        });
    }


    const prefs = Store.getPreferences
      ? Store.getPreferences()
      : { theme: 'dark', liquidGlass: true };

    applyTheme(
      prefs.theme || 'dark',
      prefs.liquidGlass !== false
    );

    if (!user) {
      if (modalRoot) modalRoot.innerHTML = '';

      if (window.REPFIT.Auth) {
        window.REPFIT.Auth.render(root);
      }

      return;
    }

    if (user.role === 'coach') {
      if (modalRoot) modalRoot.innerHTML = '';

      if (window.REPFIT.CoachApp) {
        window.REPFIT.CoachApp.render(root, user);
      }
    } else {
      if (window.REPFIT.ClientApp) {
        window.REPFIT.ClientApp.render(root, user);
      }
    }
  }

  window.REPFIT.Main = {
    rerender
  };

  document.addEventListener('DOMContentLoaded', async function () {
    const Store = window.REPFIT.Store;

    if (!Store) {
      console.error('REPFIT: Store tidak ditemukan.');
      return;
    }

    // Terapkan tema sebelum aplikasi ditampilkan
    const prefs = Store.getPreferences
      ? Store.getPreferences()
      : { theme: 'dark', liquidGlass: true };

    applyTheme(
      prefs.theme || 'dark',
      prefs.liquidGlass !== false
    );

    // Pantau perubahan tema sistem
    if (window.matchMedia) {
      const mediaQuery = window.matchMedia(
        '(prefers-color-scheme: dark)'
      );

      const handleThemeChange = function () {
        const currentPrefs = Store.getPreferences
          ? Store.getPreferences()
          : { theme: 'dark', liquidGlass: true };

        if (currentPrefs.theme === 'system') {
          applyTheme(
            'system',
            currentPrefs.liquidGlass !== false
          );
        }
      };

      if (mediaQuery.addEventListener) {
        mediaQuery.addEventListener('change', handleThemeChange);
      } else if (mediaQuery.addListener) {
        mediaQuery.addListener(handleThemeChange);
      }
    }

    // Pulihkan sesi Supabase sebelum menampilkan aplikasi
    try {
      if (typeof Store.restoreSupabaseSession === 'function') {
        await Store.restoreSupabaseSession();
      }
    } catch (error) {
      console.error(
        'REPFIT: Pemulihan sesi Supabase gagal:',
        error
      );
    }

    // Dengarkan perubahan data setelah pemulihan sesi selesai
    Store.subscribe(function () {
      rerender();
    });

    // Tampilkan halaman sesuai status login dan role pengguna
    rerender();

    console.log('REPFIT: Aplikasi berhasil diinisialisasi.');
  });
})();
