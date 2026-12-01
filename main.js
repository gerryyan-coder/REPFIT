(function () {
  window.REPFIT = window.REPFIT || {};

  function applyTheme(theme, liquidGlass) {
    const resolved =
      theme === 'system'
        ? window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches
          ? 'dark'
          : 'light'
        : theme || 'dark';
    document.documentElement.setAttribute('data-theme', resolved);

    if (typeof liquidGlass === 'boolean') {
      document.documentElement.setAttribute('data-glass', liquidGlass ? 'on' : 'off');
    }

    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute('content', resolved === 'dark' ? '#0E100E' : '#EEF1ED');
    }
  }

  window.REPFIT.Theme = { apply: applyTheme };

  function rerender() {
    const root = document.getElementById('app');
    const modalRoot = document.getElementById('modal-root');
    if (!root) return;

    const Store = window.REPFIT.Store;
    const user = Store.getCurrentUser();
    const prefs = Store.getPreferences ? Store.getPreferences() : { theme: 'dark', liquidGlass: true };
    applyTheme(prefs.theme || 'dark', prefs.liquidGlass !== false);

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
    const Store = window.REPFIT.Store;
    const prefs = Store.getPreferences ? Store.getPreferences() : { theme: 'dark', liquidGlass: true };
    applyTheme(prefs.theme || 'dark', prefs.liquidGlass !== false);

    if (window.matchMedia) {
      window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => {
        const p = Store.getPreferences ? Store.getPreferences() : { theme: 'dark', liquidGlass: true };
        if (p.theme === 'system') applyTheme('system', p.liquidGlass !== false);
      });
    }

    Store.subscribe(() => {
      rerender();
    });

    rerender();
  });
})();

