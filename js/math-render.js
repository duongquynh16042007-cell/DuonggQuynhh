/* ==========================================================================
   MathHelp — Mathematical HTML/CSS Renderer (Zero raw LaTeX exposed)
   ========================================================================== */
(function (global) {
  'use strict';

  function escapeHTML(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function fmt(val, maxDecimals) {
    if (typeof val === 'string') return val;
    if (!Number.isFinite(val)) return '—';
    const d = maxDecimals === undefined ? 3 : maxDecimals;
    const cleaned = Math.abs(val) < 1e-9 ? 0 : val;
    const rounded = Number(cleaned.toFixed(d));
    const finalVal = Object.is(rounded, -0) ? 0 : rounded;
    return finalVal < 0 ? '−' + String(Math.abs(finalVal)) : String(finalVal);
  }

  function fracHTML(num, den) {
    return (
      '<span class="math-frac">' +
      '<span class="num">' + num + '</span>' +
      '<span class="den">' + den + '</span>' +
      '</span>'
    );
  }

  /**
   * Render a 2D array as a crisp bracketed matrix or determinant.
   * @param {Array<Array<number|string>>} rows
   * @param {Object} [opts] { isDet, augAfterCol, pivotCells, decimals, scalarPrefix }
   */
  function matrixHTML(rows, opts) {
    const o = opts || {};
    const dec = o.decimals === undefined ? 3 : o.decimals;
    const pivots = o.pivotCells ? new Set(o.pivotCells) : null;
    const wrapClass = 'math-matrix-wrap' + (o.isDet ? ' is-det' : '');

    let body = '';
    for (let r = 0; r < rows.length; r++) {
      body += '<tr>';
      for (let c = 0; c < rows[r].length; c++) {
        const classes = [];
        if (o.augAfterCol !== undefined && c === o.augAfterCol) {
          classes.push('aug-sep');
        }
        if (pivots && pivots.has(r + ',' + c)) {
          classes.push('pivot-cell');
        }
        const clsAttr = classes.length ? ' class="' + classes.join(' ') + '"' : '';
        const cell = rows[r][c];
        const txt = typeof cell === 'number' ? fmt(cell, dec) : String(cell);
        body += '<td' + clsAttr + '>' + txt + '</td>';
      }
      body += '</tr>';
    }

    const prefix = o.scalarPrefix ? '<span class="math-op">' + o.scalarPrefix + '</span>' : '';
    return (
      prefix +
      '<span class="' + wrapClass + '">' +
      '<table class="math-matrix" aria-label="Ma trận">' +
      body +
      '</table>' +
      '</span>'
    );
  }

  function vecHTML(arr, opts) {
    const rows = arr.map((v) => [v]);
    return matrixHTML(rows, opts);
  }

  function eqBlockHTML(innerHTML) {
    return '<div class="math-block"><div class="math-eq">' + innerHTML + '</div></div>';
  }

  function systemHTML(lines) {
    return (
      '<div class="math-sys">' +
      lines.map((l) => '<div>' + l + '</div>').join('') +
      '</div>'
    );
  }

  global.MathRender = {
    escapeHTML,
    fmt,
    fracHTML,
    matrixHTML,
    vecHTML,
    eqBlockHTML,
    systemHTML
  };
})(window);
