(function () {
  window.REPFIT = window.REPFIT || {};

  /**
   * REPFIT OFFICIAL BRAND SYSTEM — LOGO CONCEPT #1: MODERN BOLD
   * Geometric custom R symbol integrated with barbell bar & weight plate geometry.
   * Variations: 'primary' | 'appIcon' | 'compact' | 'dark' | 'light' | 'monochrome' | 'splash'
   */
  function renderSymbol(size, symbolColor, plateAccent) {
    return `
      <svg width="${size}" height="${size}" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <!-- Integrated left barbell plate -->
        <rect x="4" y="25" width="4.5" height="14" rx="1.8" fill="${plateAccent}" />
        <rect x="9.5" y="28.5" width="3.5" height="7" rx="1" fill="${plateAccent}" opacity="0.85" />
        <!-- Geometric R with barbell crossbar extension -->
        <path d="M15 15H35.5C43.5 15 48.5 19.6 48.5 26.2C48.5 31.1 45.6 34.8 40.8 36.4L50 50H40.6L32.4 37.6H23.2V50H15V15ZM23.2 21.8V31.1H34.6C38.1 31.1 40.3 29.4 40.3 26.4C40.3 23.5 38.1 21.8 34.6 21.8H23.2Z" fill="${symbolColor}" />
        <!-- Integrated right barbell collar & plate aligned with R crossbar -->
        <rect x="49.5" y="27.5" width="3" height="7" rx="1" fill="${plateAccent}" opacity="0.85" />
        <rect x="53.5" y="24" width="5" height="14" rx="1.8" fill="${plateAccent}" />
      </svg>
    `;
  }

  function renderWordmark(repColor, fitColor, sizeClass) {
    return `
      <span class="font-bold tracking-tight select-none ${sizeClass}" style="letter-spacing:-0.025em;">
        <span style="color:${repColor}">REP</span><span style="color:${fitColor}">FIT</span>
      </span>
    `;
  }

  function render(variant = 'primary', opts = {}) {
    const theme = opts.theme || document.documentElement.getAttribute('data-theme') || 'dark';
    const isDark = theme === 'dark';

    if (variant === 'appIcon') {
      const sz = opts.size || 40;
      const bg = opts.bg || (isDark ? '#1A1A1A' : '#101110');
      return `
        <div class="inline-flex items-center justify-center rounded-xl shrink-0"
             style="width:${sz}px;height:${sz}px;background:${bg};border:1px solid rgba(165,214,94,0.22);">
          ${renderSymbol(Math.round(sz * 0.7), '#A5D65E', '#A5D65E')}
        </div>
      `;
    }

    if (variant === 'compact') {
      const repCol = isDark ? '#F5F5F5' : '#1A1A1A';
      const symCol = isDark ? '#A5D65E' : '#1A1A1A';
      const plateCol = '#A5D65E';
      return `
        <span class="inline-flex items-center gap-2 shrink-0">
          ${renderSymbol(opts.size || 26, symCol, plateCol)}
          ${renderWordmark(repCol, isDark ? '#A5D65E' : '#4A6E14', 'text-lg')}
        </span>
      `;
    }

    if (variant === 'dark') {
      return `
        <span class="inline-flex items-center gap-2.5 shrink-0">
          ${renderSymbol(opts.size || 32, '#A5D65E', '#A5D65E')}
          ${renderWordmark('#F5F5F5', '#A5D65E', opts.textClass || 'text-xl')}
        </span>
      `;
    }

    if (variant === 'light') {
      return `
        <span class="inline-flex items-center gap-2.5 shrink-0">
          ${renderSymbol(opts.size || 32, '#1A1A1A', '#A5D65E')}
          ${renderWordmark('#1A1A1A', '#4A6E14', opts.textClass || 'text-xl')}
        </span>
      `;
    }

    if (variant === 'monochrome') {
      const mono = opts.monoColor || (isDark ? '#F5F5F5' : '#1A1A1A');
      return `
        <span class="inline-flex items-center gap-2.5 shrink-0">
          ${renderSymbol(opts.size || 30, mono, mono)}
          ${renderWordmark(mono, mono, opts.textClass || 'text-xl')}
        </span>
      `;
    }

    if (variant === 'splash') {
      const repCol = isDark ? '#F5F5F5' : '#1A1A1A';
      const fitCol = isDark ? '#A5D65E' : '#4A6E14';
      const symCol = isDark ? '#A5D65E' : '#1A1A1A';
      return `
        <div class="flex flex-col items-center text-center gap-3">
          <div class="inline-flex items-center justify-center w-16 h-16 rounded-2xl"
               style="background:${isDark ? '#1A1A1A' : '#101110'};border:1px solid rgba(165,214,94,0.28);">
            ${renderSymbol(42, '#A5D65E', '#A5D65E')}
          </div>
          <div class="flex flex-col items-center">
            ${renderWordmark(repCol, fitCol, 'text-3xl')}
            <p class="text-xs font-medium tracking-[0.18em] rf-text-muted mt-1.5 uppercase">
              ${opts.tagline || 'TRAIN. TRACK. IMPROVE.'}
            </p>
          </div>
        </div>
      `;
    }

    // 'primary' adapts cleanly to active theme
    return render(isDark ? 'dark' : 'light', opts);
  }

  window.REPFIT.Logo = { render, renderSymbol };
})();
