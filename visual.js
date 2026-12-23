window.EscadaVisual = (function () {
  function esc(s) {
    return String(s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }
  function render(el, st) {
    if (!el) return;
    if (!st) {
      el.innerHTML = '<svg viewBox="0 0 520 150" role="img" aria-label="Perfil lateral da escada">' +
        '<rect x="10" y="14" width="500" height="122" rx="16" fill="var(--s2,#f1f5f9)"/>' +
        '<text x="260" y="72" text-anchor="middle" fill="var(--mut,#64748b)" font-size="16" font-weight="600">Informe a altura de piso a piso (cm)</text>' +
        '<text x="260" y="96" text-anchor="middle" fill="var(--mut,#64748b)" font-size="13">O desenho mostra os degraus, inclinação e fórmula de Blondel</text>' +
        '</svg>';
      return;
    }
    var n = Math.max(2, Math.min(20, st.n || 10));
    var x0 = 40, y0 = 114, wMax = 250, hMax = 72;
    var dx = wMax / n;
    var dy = hMax / n;
    var pts = ['M ' + x0 + ' ' + y0];
    var cx = x0, cy = y0;
    for (var i = 0; i < n; i++) {
      cy -= dy;
      pts.push('L ' + cx.toFixed(1) + ' ' + cy.toFixed(1));
      cx += dx;
      pts.push('L ' + cx.toFixed(1) + ' ' + cy.toFixed(1));
    }
    var pathD = pts.join(' ');
    var fillD = pathD + ' L ' + cx.toFixed(1) + ' ' + y0 + ' Z';
    var cor = st.ok ? '#4F46E5' : (st.warn ? '#D97706' : '#DC2626');

    el.innerHTML =
      '<svg viewBox="0 0 520 150" role="img" aria-label="' + esc(st.titulo) + '">' +
      '<rect x="10" y="10" width="500" height="130" rx="16" fill="var(--s2,#f1f5f9)"/>' +
      '<path d="' + fillD + '" fill="' + cor + '" opacity=".14"/>' +
      '<path d="' + pathD + '" fill="none" stroke="' + cor + '" stroke-width="3.5" stroke-linejoin="round" stroke-linecap="round"/>' +
      '<line x1="' + x0 + '" y1="122" x2="' + cx.toFixed(1) + '" y2="122" stroke="#64748b" stroke-width="1.5" stroke-dasharray="4 3"/>' +
      '<text x="315" y="42" fill="var(--fg,#0f172a)" font-size="15" font-weight="700">' + esc(st.titulo) + '</text>' +
      '<text x="315" y="66" fill="' + cor + '" font-size="14" font-weight="700">' + esc(st.blondel) + '</text>' +
      '<text x="315" y="90" fill="var(--mut,#475569)" font-size="13" font-weight="600">' + esc(st.sub) + '</text>' +
      '<text x="315" y="112" fill="var(--mut,#64748b)" font-size="12">' + esc(st.rodape) + '</text>' +
      '</svg>';
  }
  return { render: render };
})();
