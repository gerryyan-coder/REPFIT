(function () {
  window.REPFIT = window.REPFIT || {};

  function getThemeColors() {
    const isDark = (document.documentElement.getAttribute('data-theme') || 'dark') === 'dark';
    return {
      isDark,
      accent: '#A5D65E',
      secondary: isDark ? '#8B8F94' : '#4E5257',
      surface: isDark ? '#1A1A1A' : '#FFFFFF',
      grid: isDark ? 'rgba(245,245,245,0.07)' : 'rgba(26,26,26,0.08)',
      label: isDark ? '#8B8F94' : '#6B7076'
    };
  }

  function buildSmoothPath(points) {
    if (!points.length) return '';
    if (points.length === 1) return `M ${points[0].x} ${points[0].y}`;
    let d = `M ${points[0].x.toFixed(1)} ${points[0].y.toFixed(1)}`;
    for (let i = 0; i < points.length - 1; i++) {
      const p0 = points[i];
      const p1 = points[i + 1];
      const cx = (p0.x + p1.x) / 2;
      d += ` C ${cx.toFixed(1)} ${p0.y.toFixed(1)}, ${cx.toFixed(1)} ${p1.y.toFixed(1)}, ${p1.x.toFixed(1)} ${p1.y.toFixed(1)}`;
    }
    return d;
  }

  function renderSingleLineChart(containerEl, data, opts = {}) {
    if (!containerEl) return;
    if (!data || !data.length) {
      containerEl.innerHTML = `<p class="text-xs rf-text-muted py-6 text-center">${opts.emptyText || '—'}</p>`;
      return;
    }
    const tc = getThemeColors();
    const accent = opts.accent || tc.accent;
    const unit = opts.unit || 'kg';
    const width = 340;
    const height = 148;
    const padL = 36;
    const padR = 14;
    const padT = 18;
    const padB = 26;

    const validData = data.filter((d) => !isNaN(Number(d.value)));
    const values = validData.map((d) => Number(d.value));
    if (!values.length) {
      containerEl.innerHTML = `<p class="text-xs rf-text-muted py-6 text-center">${opts.emptyText || '—'}</p>`;
      return;
    }

    let minV = Math.min(...values);
    let maxV = Math.max(...values);
    if (minV === maxV) {
      minV -= 1;
      maxV += 1;
    } else {
      const span = maxV - minV;
      minV -= span * 0.2;
      maxV += span * 0.2;
    }

    const plotW = width - padL - padR;
    const plotH = height - padT - padB;

    const pts = validData.map((d, idx) => {
      const x = validData.length === 1 ? padL + plotW / 2 : padL + (idx / (validData.length - 1)) * plotW;
      const y = padT + (1 - (Number(d.value) - minV) / (maxV - minV)) * plotH;
      return { x, y, label: d.label, value: Number(d.value) };
    });

    const lineD = buildSmoothPath(pts);
    const areaD = `${lineD} L ${pts[pts.length - 1].x.toFixed(1)} ${(padT + plotH).toFixed(1)} L ${pts[0].x.toFixed(1)} ${(padT + plotH).toFixed(1)} Z`;
    const gradId = 'grad_' + Math.random().toString(36).slice(2, 9);

    const gridTicks = [0, 0.5, 1]
      .map((t) => {
        const y = padT + t * plotH;
        const val = (maxV - t * (maxV - minV)).toFixed(1);
        return `
          <line x1="${padL}" y1="${y.toFixed(1)}" x2="${width - padR}" y2="${y.toFixed(1)}" stroke="${tc.grid}" stroke-dasharray="3 3"/>
          <text x="${padL - 6}" y="${(y + 3).toFixed(1)}" text-anchor="end" fill="${tc.label}" font-size="9.5" font-family="Inter, sans-serif">${val}</text>
        `;
      })
      .join('');

    const xLabels = pts
      .map((p, idx) => {
        if (pts.length > 6 && idx % 2 !== 0 && idx !== pts.length - 1) return '';
        return `<text x="${p.x.toFixed(1)}" y="${height - 6}" text-anchor="middle" fill="${tc.label}" font-size="9.5" font-family="Inter, sans-serif">${p.label}</text>`;
      })
      .join('');

    const nodes = pts
      .map((p, idx) => {
        const isLast = idx === pts.length - 1;
        return `
          <g class="chart-node cursor-pointer" data-idx="${idx}">
            <circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="12" fill="transparent"/>
            <circle class="node-dot" cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="${isLast ? 4.5 : 3.2}" fill="${isLast ? accent : tc.surface}" stroke="${accent}" stroke-width="2"/>
          </g>
        `;
      })
      .join('');

    const latest = pts[pts.length - 1];
    containerEl.innerHTML = `
      <div class="flex items-center justify-between mb-2">
        <span class="text-[11px] rf-text-muted">${opts.hint || ''}</span>
        <span class="chart-readout rf-tabular text-xs font-semibold px-2.5 py-0.5 rounded-full rf-badge-neutral">
          ${latest.label}: ${latest.value} ${unit}
        </span>
      </div>
      <svg viewBox="0 0 ${width} ${height}" class="w-full h-auto overflow-visible">
        <defs>
          <linearGradient id="${gradId}" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="${accent}" stop-opacity="0.22"/>
            <stop offset="100%" stop-color="${accent}" stop-opacity="0.0"/>
          </linearGradient>
        </defs>
        ${gridTicks}
        <path d="${areaD}" fill="url(#${gradId})"/>
        <path d="${lineD}" fill="none" stroke="${accent}" stroke-width="2.2" stroke-linecap="round"/>
        ${xLabels}
        ${nodes}
      </svg>
    `;

    const readout = containerEl.querySelector('.chart-readout');
    const nodeEls = containerEl.querySelectorAll('.chart-node');
    nodeEls.forEach((node) => {
      const activate = () => {
        const i = Number(node.dataset.idx);
        const pt = pts[i];
        if (!pt) return;
        readout.textContent = `${pt.label}: ${pt.value} ${unit}`;
        nodeEls.forEach((n) => {
          const dot = n.querySelector('.node-dot');
          if (n === node) {
            dot.setAttribute('r', '5.2');
            dot.setAttribute('fill', accent);
          } else {
            dot.setAttribute('r', '3.2');
            dot.setAttribute('fill', tc.surface);
          }
        });
      };
      node.addEventListener('mouseenter', activate);
      node.addEventListener('click', activate);
    });
  }

  function renderDualLineChart(containerEl, labels, seriesA, seriesB) {
    if (!containerEl || !labels || !labels.length) return;
    const tc = getThemeColors();
    const width = 340;
    const height = 154;
    const padL = 36;
    const padR = 14;
    const padT = 18;
    const padB = 26;

    const allVals = [...seriesA.values, ...seriesB.values];
    let minV = Math.min(...allVals) * 0.88;
    let maxV = Math.max(...allVals) * 1.06;
    if (maxV <= minV) {
      minV -= 1;
      maxV += 1;
    }

    const plotW = width - padL - padR;
    const plotH = height - padT - padB;

    const toPts = (vals) =>
      vals.map((v, idx) => {
        const x = labels.length === 1 ? padL + plotW / 2 : padL + (idx / (labels.length - 1)) * plotW;
        const y = padT + (1 - (v - minV) / (maxV - minV)) * plotH;
        return { x, y, v, label: labels[idx] };
      });

    const ptsA = toPts(seriesA.values);
    const ptsB = toPts(seriesB.values);
    const pathA = buildSmoothPath(ptsA);
    const pathB = buildSmoothPath(ptsB);

    const grid = [0, 0.5, 1]
      .map((t) => {
        const y = padT + t * plotH;
        const val = Math.round(maxV - t * (maxV - minV));
        return `
          <line x1="${padL}" y1="${y.toFixed(1)}" x2="${width - padR}" y2="${y.toFixed(1)}" stroke="${tc.grid}" stroke-dasharray="3 3"/>
          <text x="${padL - 6}" y="${(y + 3).toFixed(1)}" text-anchor="end" fill="${tc.label}" font-size="9.5">${val}</text>
        `;
      })
      .join('');

    const xLabels = labels
      .map((lbl, idx) => {
        const x = labels.length === 1 ? padL + plotW / 2 : padL + (idx / (labels.length - 1)) * plotW;
        return `<text x="${x.toFixed(1)}" y="${height - 6}" text-anchor="middle" fill="${tc.label}" font-size="9.5">${lbl}</text>`;
      })
      .join('');

    const hoverColumns = labels
      .map((lbl, idx) => {
        const x = ptsA[idx].x;
        return `
          <g class="dual-col cursor-pointer" data-idx="${idx}">
            <rect x="${(x - 16).toFixed(1)}" y="${padT}" width="32" height="${plotH}" fill="transparent"/>
            <circle cx="${ptsA[idx].x.toFixed(1)}" cy="${ptsA[idx].y.toFixed(1)}" r="3.6" fill="${tc.accent}" stroke="${tc.surface}" stroke-width="1.5"/>
            <circle cx="${ptsB[idx].x.toFixed(1)}" cy="${ptsB[idx].y.toFixed(1)}" r="3.6" fill="${tc.secondary}" stroke="${tc.surface}" stroke-width="1.5"/>
          </g>
        `;
      })
      .join('');

    const lastIdx = labels.length - 1;
    containerEl.innerHTML = `
      <div class="flex items-center justify-between gap-2 mb-2 flex-wrap">
        <div class="flex items-center gap-3 text-[11px] rf-text-secondary">
          <span class="flex items-center gap-1.5">
            <span class="w-2.5 h-2.5 rounded-full" style="background:${tc.accent}"></span>${seriesA.name}
          </span>
          <span class="flex items-center gap-1.5">
            <span class="w-2.5 h-2.5 rounded-full" style="background:${tc.secondary}"></span>${seriesB.name}
          </span>
        </div>
        <span class="dual-readout rf-tabular text-[11px] font-semibold rf-badge-neutral px-2.5 py-0.5 rounded-full">
          ${labels[lastIdx]}: ${seriesA.values[lastIdx]}kg / ${seriesB.values[lastIdx]}kg
        </span>
      </div>
      <svg viewBox="0 0 ${width} ${height}" class="w-full h-auto overflow-visible">
        ${grid}
        <path d="${pathB}" fill="none" stroke="${tc.secondary}" stroke-width="2" stroke-linecap="round"/>
        <path d="${pathA}" fill="none" stroke="${tc.accent}" stroke-width="2.4" stroke-linecap="round"/>
        ${xLabels}
        ${hoverColumns}
      </svg>
    `;

    const readout = containerEl.querySelector('.dual-readout');
    containerEl.querySelectorAll('.dual-col').forEach((col) => {
      const update = () => {
        const i = Number(col.dataset.idx);
        readout.textContent = `${labels[i]}: ${seriesA.values[i]}kg / ${seriesB.values[i]}kg`;
      };
      col.addEventListener('mouseenter', update);
      col.addEventListener('click', update);
    });
  }

  function renderVolumeBarChart(containerEl, items, labels = {}) {
    if (!containerEl || !items || !items.length) return;
    const tc = getThemeColors();
    const maxKg = Math.max(...items.map((i) => i.kg), 1);

    containerEl.innerHTML = `
      <div class="flex items-center justify-between mb-3">
        <span class="text-[11px] rf-text-muted">${labels.subtitle || 'Volume (kg)'}</span>
        <span class="vol-readout rf-tabular text-[11px] font-semibold rf-badge-accent px-2.5 py-0.5 rounded-full">
          ${items[items.length - 1].label}: ${items[items.length - 1].kg.toLocaleString()} kg (${items[items.length - 1].sessions}x)
        </span>
      </div>
      <div class="grid gap-2 items-end h-28 pt-2" style="grid-template-columns: repeat(${items.length}, minmax(0, 1fr));">
        ${items
          .map((item, idx) => {
            const hPct = Math.max(0, Math.round((item.kg / maxKg) * 100));
            const isLast = idx === items.length - 1;
            return `
              <button type="button" class="vol-bar-btn group flex flex-col items-center justify-end h-full focus:outline-none" data-idx="${idx}">
                <div class="w-full flex items-end justify-center h-20">
                  <div class="w-5 sm:w-6 rounded-t-md transition-all duration-200"
                       style="visibility:${item.kg > 0 ? 'visible' : 'hidden'};height:${hPct}%;background:${isLast ? tc.accent : 'var(--rf-surface-subtle)'};border:1px solid ${isLast ? 'transparent' : 'var(--rf-border)'}"></div>
                </div>
                <span class="mt-1.5 text-[10px] rf-text-muted truncate max-w-full">${item.label}</span>
              </button>
            `;
          })
          .join('')}
      </div>
    `;

    const readout = containerEl.querySelector('.vol-readout');
    containerEl.querySelectorAll('.vol-bar-btn').forEach((btn) => {
      const update = () => {
        const item = items[Number(btn.dataset.idx)];
        readout.textContent = `${item.label}: ${item.kg.toLocaleString()} kg (${item.sessions}x)`;
      };
      btn.addEventListener('mouseenter', update);
      btn.addEventListener('click', update);
    });
  }

  window.REPFIT.Charts = {
    renderSingleLineChart,
    renderDualLineChart,
    renderVolumeBarChart
  };
})();
