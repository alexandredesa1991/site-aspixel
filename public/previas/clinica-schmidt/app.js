(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var raiz = document.documentElement, mexe = raiz.classList.contains('motion');
  var lim = function (v, a, b) { return Math.max(a, Math.min(b, v)); };
  var suave = function (t) { t = lim(t, 0, 1); return t * t * (3 - 2 * t); };

  /* 1. A câmera sobe a régua, o lápis risca cada altura e os dentes balançam. Um laço só. */
  function cena() {
    var abre = $('inicio'), fixo = abre.querySelector('.abre__fixo'), mundo = $('mundo'), lapis = $('lapis');
    var marcas = [].slice.call(abre.querySelectorAll('.marca')).map(function (el) { return { el: el, risco: el.querySelector('.risco'), dente: el.querySelector('.dente'), a: 0, v: 0, r: -1 }; });
    var u = 1, vis = 1, alt = 1, curso = 1, rd = 0, fim = 0, ys = [], cams = [], rest = [0, 0], faixa = 0, cam = -1, rodando = false, visivel = true, ult = 0, pant = -1, topo = 64;
    function medir() {
      topo = parseFloat(getComputedStyle(raiz).getPropertyValue('--topo')) || 64;
      var s = getComputedStyle(fixo), w = fixo.clientWidth, n = function (k) { return parseFloat(s.getPropertyValue(k)); };
      var cel = n('--alt') > 40; u = w / (cel ? 8 : 16); vis = fixo.clientHeight; alt = n('--alt') * u; rd = n('--rd') * u; fim = n('--fim') * u;
      ys = marcas.map(function (m) { return parseFloat(getComputedStyle(m.el).getPropertyValue('--y')) * u; });
      cams = ys.map(function (y, i) { return i ? lim(y - vis * (cel ? 0.5 : 0.52), 0, alt - vis) : n('--c0') * u; }); cams.push(alt - vis); ys.push(ys[4] + (cel ? 3.4 : 1.4) * u);
      rest = cel ? [2.05 * u, 0.85 * u] : [13.5 * u, 0.5 * u]; faixa = (cel ? -1.1 : 7.15) * u;
      curso = Math.max(1, abre.offsetHeight - vis); cam = -1;
    }
    function quadro(t) {
      var dt = Math.min(0.034, (t - (ult || t)) / 1000); ult = t;
      var p = lim((topo - abre.getBoundingClientRect().top) / curso, 0, 1) * 5, k = Math.min(4, Math.floor(p)), f = p - k;
      var c = cams[k] + (cams[k + 1] - cams[k]) * suave(f / 0.86), vel = cam < 0 ? 0 : (c - cam) / Math.max(dt, 0.008);
      // o lápis descansa ao lado do dente, sobe por cima da régua e risca a próxima altura
      var sai = suave(f / 0.2), sobe = suave((f - 0.1) / 0.4), risca = lim((f - 0.5) / 0.32, 0, 1), fica = suave((f - 0.83) / 0.17), fora = fim - 0.2 * u;
      var x = f < 0.5 ? rest[0] + (faixa - rest[0]) * sai : k === 4 ? faixa : faixa + (fora - faixa) * risca + (rest[0] - fora) * fica;
      var y = ys[k] + (ys[k + 1] - ys[k]) * sobe - rest[1] * (1 - sai) - (k === 4 ? 0 : rest[1] * fica);
      if (c !== cam || p !== pant) {
        pant = p; mundo.style.transform = 'translate3d(0,' + c.toFixed(1) + 'px,0)';
        lapis.style.transform = 'translate3d(' + x.toFixed(1) + 'px,' + (lapis.offsetHeight - y).toFixed(1) + 'px,0)';
        marcas.forEach(function (m, i) {
          var r = i <= k ? 1 : i === k + 1 && f > 0.5 ? lim((x - rd) / (fora - rd), 0, 1) : 0; if (i === k + 1 && fica > 0) r = 1;
          if (r !== m.r) { if (m.r >= 0 && m.r < 0.97 && r >= 0.97) m.v += 95; m.r = r; m.risco.style.setProperty('--r', r.toFixed(3)); }
        });
      }
      cam = c; var vivo = false;
      marcas.forEach(function (m, i) { // cada dente é um pêndulo preso no pino
        m.v += (-46 * m.a - 2.1 * m.v + lim(vel, -2600, 2600) * 0.05 * (i % 2 ? 1 : -1)) * dt; m.a = lim(m.a + m.v * dt, -26, 26);
        if (Math.abs(m.a) + Math.abs(m.v) > 0.06) vivo = true; else if (m.a) m.a = m.v = 0;
        m.dente.style.transform = 'rotate(' + m.a.toFixed(2) + 'deg)';
      });
      return vivo || Math.abs(vel) > 1;
    }
    var parado = 0;
    function laco(t) { if (!visivel) { rodando = false; return; } parado = quadro(t) ? 0 : parado + 1; if (parado > 20) { rodando = false; return; } requestAnimationFrame(laco); }
    function acorda() { if (!rodando && visivel) { rodando = true; parado = 0; ult = 0; requestAnimationFrame(laco); } }
    marcas.forEach(function (m) {
      m.dente.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') { m.v += e.movementX > 0 ? -60 : 60; acorda(); } });
      m.dente.addEventListener('click', function () { m.v += m.a > 0 ? -150 : 150; acorda(); });
    });
    medir(); quadro(0); setTimeout(function () { marcas[0].v = 70; acorda(); }, 500);
    addEventListener('scroll', acorda, { passive: true });
    var rs; addEventListener('resize', function () { clearTimeout(rs); rs = setTimeout(function () { medir(); acorda(); }, 80); });
    new IntersectionObserver(function (e) { visivel = e[0].isIntersecting; if (visivel) acorda(); }).observe(abre);
  }

  /* 2. Quem vem? Cada pessoa vira um risco na régua e uma palavra no recado */
  function quemVem() {
    var li = [].slice.call(document.querySelectorAll('#linhas li')), f = $('bilhete'), rec = $('recado'), env = $('enviar'), junto = $('junto'), jl = $('junto-l');
    var n = {}; li.forEach(function (l) { n[l.dataset.k] = +l.querySelector('output').textContent; });
    function riscar(l, q, novo) {
      var s = '', b = 58;
      for (var i = 0; i < q; i++) { var y = b - i * 9, j = (i * 37 % 7) - 3; s += '<path pathLength="1"' + (i < q - 1 || !novo ? ' style="animation:none"' : '') + ' d="M' + (4 + j) + ' ' + y + 'C40 ' + (y - 1.5) + ' 80 ' + (y + 2) + ' ' + (104 + j * 2) + ' ' + (y - 1) + 'M' + (7 + j) + ' ' + (y + 1) + 'C50 ' + (y + 1.6) + ' 70 ' + (y - 1) + ' ' + (101 + j) + ' ' + (y + .6) + '"/>'; }
      l.querySelector('.riscos').innerHTML = s;
    }
    function escreve() {
      var g = li.slice().reverse().filter(function (l) { return n[l.dataset.k]; }).map(function (l) { var q = n[l.dataset.k]; return q + ' ' + (q > 1 ? (l.dataset.k === 'avo' ? 'avós' : l.dataset.p) : l.dataset.s); });
      var total = li.reduce(function (s, l) { return s + n[l.dataset.k]; }, 0), quem = g.length > 1 ? g.slice(0, -1).join(', ') + ' e ' + g[g.length - 1] : g[0];
      var q = f.querySelector('[name=q]:checked').value, nome = $('nome').value.trim().replace(/\s+/g, ' ');
      jl.hidden = total < 2;
      var t = 'Oi! ' + (total ? 'Quero marcar na Clínica Schmidt para ' + quem + '.' : 'Quero marcar um horário na Clínica Schmidt.') + (q ? ' Fica melhor ' + q + '.' : '') + (total > 1 && junto.checked ? ' Dá para atender todo mundo no mesmo dia?' : '') + (nome ? ' Meu nome é ' + nome + '.' : '');
      rec.textContent = t; env.href = 'https://wa.me/5527996916353?text=' + encodeURIComponent(t);
    }
    li.forEach(function (l) {
      var k = l.dataset.k, o = l.querySelector('output'), img = l.querySelector('img');
      l.addEventListener('click', function (e) {
        var b = e.target.closest('button'); if (!b) return; var a = n[k]; n[k] = lim(a + +b.dataset.d, 0, 6); o.textContent = n[k]; l.classList.toggle('zero', !n[k]); riscar(l, n[k], n[k] > a);
        if (mexe && n[k] !== a && img.animate) img.animate([{ transform: 'rotate(0)' }, { transform: 'rotate(' + 16 * b.dataset.d + 'deg)' }, { transform: 'rotate(' + -9 * b.dataset.d + 'deg)' }, { transform: 'rotate(0)' }], { duration: 520, easing: 'ease-out' }); escreve();
      });
      l.classList.toggle('zero', !n[k]); riscar(l, n[k]);
    });
    f.addEventListener('input', escreve); f.addEventListener('submit', function (e) { e.preventDefault(); env.click(); }); escreve();
  }

  /* 3. Menu e barra de contato */
  function menu() {
    var b = $('menu'), g = $('gaveta');
    function abre(v) { g.hidden = !v; b.setAttribute('aria-expanded', v); b.setAttribute('aria-label', v ? 'Fechar menu' : 'Abrir menu'); }
    b.addEventListener('click', function () { abre(g.hidden); });
    g.addEventListener('click', function (e) { if (e.target.closest('a')) abre(false); });
    addEventListener('keydown', function (e) { if (e.key === 'Escape' && !g.hidden) { abre(false); b.focus(); } });
    document.addEventListener('click', function (e) { if (!g.hidden && !e.target.closest('.topo')) abre(false); });
    var naCena = true, noBilhete = false, por = function () { $('barra').classList.toggle('on', !naCena && !noBilhete); };
    new IntersectionObserver(function (e) { naCena = e[0].isIntersecting; por(); }).observe($('inicio'));
    new IntersectionObserver(function (e) { noBilhete = e[0].isIntersecting; por(); }).observe($('enviar'));
  }

  menu(); quemVem(); if (mexe) cena();
})();
