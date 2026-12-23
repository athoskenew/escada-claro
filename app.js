(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var elModo = $('modo');
  var pBlondel = $('panel-blondel');
  var pEspaco = $('panel-espaco');
  var resMain = $('res-main');
  var resSub = $('res-sub');
  var resGrid = $('res-grid');
  var fig = $('fig');
  var btnCopy = $('btn-copy');
  var lastCopy = '';

  function num(el) {
    if (!el) return NaN;
    var s = String(el.value || '').trim().replace(/\./g, '').replace(',', '.');
    var n = parseFloat(s);
    return isFinite(n) ? n : NaN;
  }

  function fmt(v, d) {
    return Number(v || 0).toLocaleString('pt-BR', { minimumFractionDigits: d, maximumFractionDigits: d });
  }

  function tiles(arr) {
    return arr.map(function (t) {
      return '<div class="res-tile"><span>' + t[0] + '</span><strong>' + t[1] + '</strong></div>';
    }).join('');
  }

  function statusBlondel(b, e, p) {
    if (b >= 63 && b <= 64.5 && e >= 16 && e <= 18.5 && p >= 27) {
      return { ok: true, warn: false, texto: 'Conforto ideal (Blondel ' + fmt(b, 1) + ' cm)' };
    }
    if (b >= 60 && b <= 66 && e >= 15 && e <= 19.5 && p >= 25) {
      return { ok: false, warn: true, texto: 'Aceitável (Blondel ' + fmt(b, 1) + ' cm)' };
    }
    return { ok: false, warn: false, texto: 'Fora do conforto (Blondel ' + fmt(b, 1) + ' cm — avalie L ou U)' };
  }

  function modoAtual() {
    return (elModo && elModo.value) === 'espaco' ? 'espaco' : 'blondel';
  }

  function syncModo() {
    var m = modoAtual();
    if (pBlondel) pBlondel.hidden = m !== 'blondel';
    if (pEspaco) pEspaco.hidden = m !== 'espaco';
    calc();
  }

  function calc() {
    var m = modoAtual();
    if (m === 'blondel') {
      var h = num($('e-alt'));
      var eAlvo = num($('e-esp'));
      if (!(eAlvo > 0)) eAlvo = 17.5;

      if (!(h > 30)) {
        resMain.textContent = '—';
        resSub.textContent = 'Informe a altura total de piso a piso (cm) para calcular os degraus.';
        resGrid.innerHTML = '';
        lastCopy = '';
        window.EscadaVisual.render(fig, null);
        if (window.Kit && Kit.show) Kit.show(null);
        return;
      }

      var n = Math.max(2, Math.round(h / eAlvo));
      var e = h / n;
      var p = Math.max(24, Math.min(34, 64 - 2 * e));
      var blondel = 2 * e + p;
      var comp = (n - 1) * p;
      var ang = Math.atan2(e, p) * (180 / Math.PI);
      var st = statusBlondel(blondel, e, p);

      resMain.textContent = n + ' degraus';
      resMain.setAttribute('data-peek-value', n + ' degraus');
      resSub.textContent = 'Espelho ' + fmt(e, 2) + ' cm × Piso ' + fmt(p, 1) + ' cm · ' + st.texto;
      resGrid.innerHTML = tiles([
        ['Espelho (altura E)', fmt(e, 2) + ' cm'],
        ['Piso (profundidade P)', fmt(p, 1) + ' cm'],
        ['Comprimento horizontal', fmt(comp / 100, 2) + ' m (' + fmt(comp, 0) + ' cm)'],
        ['Inclinação / Blondel', fmt(ang, 1) + '° · 2E+P = ' + fmt(blondel, 1) + ' cm']
      ]);
      lastCopy = 'Escada Clara — Altura ' + fmt(h, 0) + ' cm: ' + n + ' degraus (espelho ' + fmt(e, 2) + ' cm × piso ' + fmt(p, 1) + ' cm), comprimento ' + fmt(comp / 100, 2) + ' m, inclinação ' + fmt(ang, 1) + '°, Blondel ' + fmt(blondel, 1) + ' cm.';

      window.EscadaVisual.render(fig, {
        n: n,
        ok: st.ok,
        warn: st.warn,
        titulo: n + ' degraus (' + fmt(h, 0) + ' cm alt.)',
        blondel: '2E + P = ' + fmt(blondel, 1) + ' cm',
        sub: 'E = ' + fmt(e, 2) + ' cm · P = ' + fmt(p, 1) + ' cm',
        rodape: 'Vão horizontal: ' + fmt(comp / 100, 2) + ' m · ' + fmt(ang, 1) + '°'
      });
      if (window.Kit && Kit.show) Kit.show({ mode: 'blondel', n: n });
    } else {
      var h2 = num($('s-alt'));
      var compDisp = num($('s-comp'));
      if (!(h2 > 30) || !(compDisp > 40)) {
        resMain.textContent = '—';
        resSub.textContent = 'Informe a altura total e o comprimento disponível no vão (em cm).';
        resGrid.innerHTML = '';
        lastCopy = '';
        window.EscadaVisual.render(fig, null);
        if (window.Kit && Kit.show) Kit.show(null);
        return;
      }

      var n2 = Math.max(2, Math.round(h2 / 17.5));
      var e2 = h2 / n2;
      var p2 = compDisp / (n2 - 1);
      var b2 = 2 * e2 + p2;
      var ang2 = Math.atan2(e2, p2) * (180 / Math.PI);
      var st2 = statusBlondel(b2, e2, p2);

      resMain.textContent = st2.ok ? 'Cabe reta com conforto' : (st2.warn ? 'Cabe reta (no limite)' : 'Prefira escada em L ou U');
      resMain.setAttribute('data-peek-value', resMain.textContent);
      resSub.textContent = n2 + ' degraus · Espelho ' + fmt(e2, 2) + ' cm × Piso ' + fmt(p2, 1) + ' cm';
      resGrid.innerHTML = tiles([
        ['Degraus estimados', n2 + ' espelhos (' + (n2 - 1) + ' pisos)'],
        ['Espelho × Piso', fmt(e2, 2) + ' × ' + fmt(p2, 1) + ' cm'],
        ['Fórmula de Blondel', fmt(b2, 1) + ' cm (ideal 63–64)'],
        ['Inclinação resultante', fmt(ang2, 1) + '° (ideal 30°–35°)']
      ]);
      lastCopy = 'Escada Clara — Vão ' + fmt(h2, 0) + '×' + fmt(compDisp, 0) + ' cm: ' + resMain.textContent + ' (' + n2 + ' degraus, E=' + fmt(e2, 2) + ' cm, P=' + fmt(p2, 1) + ' cm, Blondel ' + fmt(b2, 1) + ' cm, ' + fmt(ang2, 1) + '°).';

      window.EscadaVisual.render(fig, {
        n: n2,
        ok: st2.ok,
        warn: st2.warn,
        titulo: resMain.textContent,
        blondel: '2E + P = ' + fmt(b2, 1) + ' cm',
        sub: n2 + ' degraus · ' + fmt(e2, 2) + ' × ' + fmt(p2, 1) + ' cm',
        rodape: 'Inclinação: ' + fmt(ang2, 1) + '° · Vão ' + fmt(compDisp / 100, 2) + ' m'
      });
      if (window.Kit && Kit.show) Kit.show({ mode: 'espaco', n: n2 });
    }
  }

  function exemplo() {
    if (modoAtual() === 'blondel') {
      $('e-alt').value = '280';
      $('e-esp').value = '17,5';
    } else {
      $('s-alt').value = '280';
      $('s-comp').value = '420';
    }
    calc();
  }

  function limpar() {
    ['e-alt', 's-alt', 's-comp'].forEach(function (id) {
      var el = $(id);
      if (el) el.value = '';
    });
    calc();
  }

  if (btnCopy) {
    btnCopy.addEventListener('click', function () {
      if (!lastCopy) return;
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(lastCopy).then(function () {
          if (window.Kit && Kit.toast) Kit.toast('Resumo copiado');
        });
      }
    });
  }

  if (elModo) {
    elModo.addEventListener('change', syncModo);
    elModo.addEventListener('ct-change', syncModo);
  }
  ['e-alt', 'e-esp', 's-alt', 's-comp'].forEach(function (id) {
    var el = $(id);
    if (!el) return;
    el.addEventListener('input', calc);
    el.addEventListener('change', calc);
  });

  if ($('btn-ex')) $('btn-ex').addEventListener('click', exemplo);
  if ($('btn-limpar')) $('btn-limpar').addEventListener('click', limpar);

  if (location.hash === '#espaco' && elModo) elModo.value = 'espaco';
  syncModo();
})();
