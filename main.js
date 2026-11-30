(function () {
  window.REPFIT = window.REPFIT || {};

  function applyTheme(theme) {
    const resolved =
      theme === 'system'
        ? window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches
          ? 'dark'
          : 'light'
        : theme;
    document.documentElement.setAttribute('data-theme', resolved);
  }

  window.REPFIT.Theme = { apply: applyTheme };

  function rerender() {
    const root = document.getElementById('app');
    const modalRoot = document.getElementById('modal-root');
    if (!root) return;

    const Store = window.REPFIT.Store;
    const user = Store.getCurrentUser();
    const prefs = Store.getPreferences ? Store.getPreferences() : { theme: 'dark' };
    applyTheme(prefs.theme || 'dark');

    if (!user) {
      if (modalRoot) modalRoot.innerHTML = '';
      window.REPFIT.Auth.render(root);
      return;
    }

    if (user.role === 'coach') {
      if (modalRoot) modalRoot.innerHTML = '';
      window.REPFIT.CoachApp.render(root, user);
    } else {
      window.REPFIT.ClientApp.render(root, user);
    }
  }

  window.REPFIT.Main = { rerender };

  document.addEventListener('DOMContentLoaded', () => {
    // Apply saved theme immediately before first render
    const Store = window.REPFIT.Store;
    const prefs = Store.getPreferences ? Store.getPreferences() : { theme: 'dark' };
    applyTheme(prefs.theme || 'dark');

    // Listen to system theme changes
    if (window.matchMedia) {
      window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => {
        const p = Store.getPreferences ? Store.getPreferences() : { theme: 'dark' };
        if (p.theme === 'system') applyTheme('system');
      });
    }

    Store.subscribe(() => {
      rerender();
    });

    rerender();
  });
})();
