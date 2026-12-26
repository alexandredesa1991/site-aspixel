/* Leal Clinic: quatro letras são quatro portas. Um laço só, que dorme quando a rolagem para. */
(function () {
  'use strict';
  const FONE = '5527999793568', raiz = document.documentElement, $ = function (i) { return document.getElementById(i); };
  const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const lim = function (v) { return v < 0 ? 0 : v > 1 ? 1 : v; }, mix = function (a, b, t) { return a + (b - a) * t; }, trecho = function (p, a, b) { return lim((p - a) / (b - a)); }, macio = function (t) { return t * t * (3 - 2 * t); };

  /* As letras são desenhadas para encher a porta inteira, seja qual for a proporção dela */
  function letra(ch, w, h) {
    const s = Math.min(w * 0.37, h * 0.27), b = Math.min(s * 0.92, h * 0.21), n = function (v) { return v.toFixed(1); };
    if (ch === 'L') return 'M0 0H' + n(s) + 'V' + n(h - b) + 'H' + n(w) + 'V' + n(h) + 'H0Z';
    if (ch === 'E') return 'M0 0H' + n(w) + 'V' + n(b) + 'H' + n(s) + 'V' + n((h - b) / 2) + 'H' + n(w * 0.9) + 'V' + n((h + b) / 2) + 'H' + n(s) + 'V' + n(h - b) + 'H' + n(w) + 'V' + n(h) + 'H0Z';
    const t = w * 0.42, k = (w - t) / 2 / h, ya = h - (w / 2 - s) / k, c1 = Math.max(h * 0.62, ya + h * 0.1), c2 = c1 + b * 0.78, e = function (y) { return s + (h - y) * k; };
    return 'M' + n((w - t) / 2) + ' 0H' + n((w + t) / 2) + 'L' + n(w) + ' ' + n(h) + 'H' + n(w - s) + 'L' + n(w - e(c2)) + ' ' + n(c2) + 'H' + n(e(c2)) + 'L' + n(s) + ' ' + n(h) + 'H0Z' + 'M' + n(w / 2) + ' ' + n(ya) + 'L' + n(w - e(c1)) + ' ' + n(c1) + 'H' + n(e(c1)) + 'Z';
  }
  /* Letra em relevo: sombra, corpo e um filete de luz na quina de cima */
  function relevo(svg, w, h) {
    const m = Math.round(Math.min(w, h) * 0.1), d = letra(svg.dataset.l, w - 2 * m, h - 2 * m), g = function (x, y, c) { return '<path fill-rule="evenodd" transform="translate(' + (m + x) + ' ' + (m + y) + ')" d="' + d + '" fill="' + c + '"/>'; }, q = w / 300;
    svg.setAttribute('viewBox', '0 0 ' + w.toFixed(1) + ' ' + h.toFixed(1));
    svg.innerHTML = '<g opacity=".2">' + g(7 * q, 10 * q, '#03150F') + '</g><g opacity=".45">' + g(3 * q, 4.5 * q, '#03150F') + '</g>' + g(0, 0, '#FFF3EF') + g(1.3 * q, 1.6 * q, '#F2C8C1');
  }
  window.LealLetra = letra; window.LealRelevo = relevo;

  function initCena() {
    const cena = $('cena'), palco = $('palco'), mundo = $('mundo'), chao = $('chao'), entrada = $('entrada'), fim = $('final');
    const portas = Array.from(mundo.querySelectorAll('.porta')).map(function (el, i) { return { el: el, lado: el.classList.contains('porta--dir') ? 1 : -1, folha: el.querySelector('.folha'), brilho: el.querySelector('.brilho'), treva: el.querySelector('.treva'), breu: el.querySelector('.breu'), tudo: el.querySelector('.vao__tudo'), svg: el.querySelector('.frente svg'), luz: chao.querySelectorAll('.luz')[i], som: chao.querySelectorAll('.som')[i], a: -1 }; });
    raiz.classList.add(calmo ? 'quieto' : 'mov');
    if (calmo) return;
    let W, H, larg, k, dw, dh, g, topo = 0, visto = 0, abre0 = 0, rodando = false, cams = [];

    function medir() {
      W = palco.clientWidth; H = palco.clientHeight; larg = W >= 900; topo = parseFloat(getComputedStyle(palco).top) || 0;
      const res = larg ? Math.max(176, H * 0.25) : (H < 640 ? 172 : 196), cols = larg ? 4 : 2, lin = larg ? 1 : 2, gb = larg ? 16 : 10, alto = larg ? H * 0.045 : 16;
      const bh = (H - res - alto - gb * (lin - 1)) / lin, bw = Math.min((W - (larg ? 2 * Math.max(28, W * 0.028) : 32) - gb * (cols - 1)) / cols, bh * 0.98);
      k = larg ? Math.max(1.05, Math.min((W * 0.5 - 22) / bw, H * 0.96 / bh)) : Math.min((W - 26) / bw, H * 0.94 / bh);
      dw = bw * k; dh = bh * k; g = gb * k; const mw = cols * dw + (cols - 1) * g, mh = lin * dh + (lin - 1) * g;
      mundo.style.width = mw + 'px'; mundo.style.height = mh + 'px'; mundo.style.setProperty('--dw', dw + 'px'); mundo.style.setProperty('--dh', dh + 'px');
      const centro = [];
      portas.forEach(function (p, i) {
        const c = i % cols, l = Math.floor(i / cols), x = c * (dw + g), y = l * (dh + g); p.x = x; p.y = y; centro.push([x + dw / 2, y + dh / 2]);
        p.el.style.cssText = 'left:' + x + 'px;top:' + y + 'px;width:' + dw + 'px;height:' + dh + 'px'; relevo(p.svg, dw, dh); p.a = -1;
        const no = l === lin - 1; p.luz.style.display = p.som.style.display = no ? '' : 'none';
        p.luz.style.left = 'calc(50% + ' + (x - mw / 2 - dw * 0.32) + 'px)'; p.luz.style.width = dw * 1.64 + 'px'; p.luz.style.height = dw * 2.1 + 'px';
        p.som.style.left = 'calc(50% + ' + (x - mw / 2 + (p.lado > 0 ? dw : 0)) + 'px)'; p.som.style.width = dw + 'px';
      });
      const geral = { x: mw / 2, y: (H / 2 - alto) * k, s: 1 / k }, perto = larg ? [[(centro[0][0] + centro[1][0]) / 2, dh / 2], [(centro[2][0] + centro[3][0]) / 2, dh / 2]] : centro;
      // paradas da câmera: [começa, chega, posição]
      const P = larg ? [[0.05, 0.17], [0.38, 0.5]] : [[0.05, 0.16], [0.22, 0.31], [0.38, 0.47], [0.54, 0.63]];
      cams = [[0, 0, geral]].concat(P.map(function (q, i) { return [q[0], q[1], { x: perto[i][0], y: perto[i][1], s: 1 }]; }), [[larg ? 0.68 : 0.7, larg ? 0.82 : 0.84, geral]]);
    }
    // [abre de, até, fecha de, até]
    function tempos(i) { return larg ? [[0.07, 0.2, 0.8, 0.9], [0.19, 0.31, 0.83, 0.93], [0.4, 0.53, 0.86, 0.96], [0.51, 0.63, 0.89, 0.99]][i] : [[0.07, 0.19, 0.8, 0.9], [0.24, 0.35, 0.83, 0.93], [0.4, 0.51, 0.86, 0.96], [0.56, 0.67, 0.89, 0.99]][i]; }

    function desenha(p) {
      let c = cams[0][2], cx = c.x, cy = c.y, s = c.s;
      for (let i = 1; i < cams.length; i++) { const t = macio(trecho(p, cams[i][0], cams[i][1])), n = cams[i][2]; if (t > 0) { cx = mix(cx, n.x, t); cy = mix(cy, n.y, t); s = Math.exp(mix(Math.log(s), Math.log(n.s), t)); } }
      mundo.style.transform = 'translate3d(' + (W / 2 - cx * s).toFixed(2) + 'px,' + (H / 2 - cy * s).toFixed(2) + 'px,0) scale3d(' + s.toFixed(5) + ',' + s.toFixed(5) + ',' + s.toFixed(5) + ')';
      portas.forEach(function (d, i) {
        const T = tempos(i), ab = macio(trecho(p, T[0], T[1])), fe = macio(trecho(p, T[2], T[3])), fresta = i === 0 ? 17 * abre0 * (1 - fe) : 0, a = Math.max(fresta, mix(0, 96, ab)) * (1 - fe);
        if (Math.abs(a - d.a) < 0.02) return; d.a = a; const q = lim(a / 96), v = q * q * (3 - 2 * q);
        d.folha.style.transform = 'translateZ(16px) rotateY(' + (d.lado * a).toFixed(2) + 'deg)';
        d.brilho.style.transform = 'translateX(' + (-60 + 130 * q).toFixed(1) + '%)'; d.brilho.style.opacity = (0.35 + 0.65 * Math.sin(Math.PI * Math.min(1, q * 1.4))).toFixed(3);
        d.treva.style.opacity = (0.5 * q).toFixed(3); d.breu.style.opacity = (0.62 * (1 - lim(q * 1.7))).toFixed(3);
        d.tudo.style.transform = 'scale(' + (0.93 + 0.07 * v).toFixed(4) + ')';
        d.luz.style.opacity = lim(q * 1.6).toFixed(3); d.luz.style.transform = 'scaleX(' + (0.2 + 0.8 * Math.sin(Math.PI / 2 * q)).toFixed(3) + ')'; d.luz.style.transformOrigin = (d.lado > 0 ? '20%' : '80%') + ' 0';
        d.som.style.opacity = (0.75 * Math.sin(Math.PI * Math.min(0.75, q * 1.2))).toFixed(3); d.som.style.transform = d.lado < 0 ? 'rotate(' + a.toFixed(2) + 'deg)' : 'rotate(' + (180 - a).toFixed(2) + 'deg) scaleY(-1)';
        d.el.classList.toggle('aberta', a > 60);
      });
      const e = trecho(p, 0.03, 0.09), f = macio(trecho(p, 0.9, 0.99));
      entrada.style.opacity = (1 - e).toFixed(3); entrada.style.visibility = e > 0.99 ? 'hidden' : 'visible'; entrada.style.transform = 'translate3d(0,' + (e * 40).toFixed(1) + 'px,0)';
      fim.style.opacity = f.toFixed(3); fim.style.visibility = f < 0.01 ? 'hidden' : 'visible'; fim.style.transform = 'translate3d(0,' + ((1 - f) * 34).toFixed(1) + 'px,0)';
    }
    const alvo = function () { return lim((topo - cena.getBoundingClientRect().top) / Math.max(1, cena.offsetHeight - H)); };
    function quadro() {
      const t = alvo(); visto += (t - visto) * 0.17; if (Math.abs(t - visto) < 0.0006) visto = t; if (abre0 < 1) abre0 = 1 - abre0 < 0.004 ? 1 : abre0 + (1 - abre0) * 0.045;
      desenha(visto); if (visto !== t || abre0 < 1) requestAnimationFrame(quadro); else rodando = false;
    }
    function acorda() { if (!rodando) { rodando = true; requestAnimationFrame(quadro); } }
    function pronto() { medir(); visto = alvo(); desenha(visto); acorda(); }
    pronto(); addEventListener('resize', pronto); addEventListener('scroll', acorda, { passive: true });
  }

  /* Olho mágico: escolha o que espiar da primeira visita */
  function initOlho() {
    const f = $('olho'), faixa = $('olho-cena'), lente = $('lente'), txt = Array.from(document.querySelectorAll('.espia__txt')); let i = 0;
    function vai(n) { i = (n + 3) % 3; faixa.style.transform = 'translateX(' + (-100 / 3 * i) + '%)'; txt.forEach(function (t, j) { t.hidden = j !== i; }); f.elements.passo[i].checked = true; if (!calmo) { lente.classList.remove('pisca'); void lente.offsetWidth; lente.classList.add('pisca'); } }
    raiz.classList.add('espiavel'); vai(0);
    f.addEventListener('change', function () { vai(+f.elements.passo.value); }); lente.addEventListener('click', function () { vai(i + 1); });
  }
  function initRecado() {
    const f = $('recado'), nome = $('r-nome'), msg = $('r-msg'), a = $('r-enviar'), pend = $('pendura'); let antes = '';
    function muda() {
      const n = nome.value.trim(), h = f.elements.hora.value, t = 'Olá! ' + (n ? 'Meu nome é ' + n + '. ' : '') + 'Vi o site da Leal Clinic e quero ' + f.elements.tema.value + (h ? ', de preferência ' + h : '') + '.';
      if (t === antes) return; if (antes && !calmo) { pend.classList.remove('balanca'); void pend.offsetWidth; pend.classList.add('balanca'); } antes = t;
      msg.textContent = t; a.href = 'https://wa.me/' + FONE + '?text=' + encodeURIComponent(t);
    }
    f.addEventListener('input', muda); f.addEventListener('change', muda); f.addEventListener('submit', function (e) { e.preventDefault(); window.open(a.href, '_blank', 'noopener'); }); muda();
  }
  function initMenu() {
    const b = document.querySelector('.menu'), g = $('gaveta');
    const abre = function (v) { b.setAttribute('aria-expanded', v); b.setAttribute('aria-label', v ? 'Fechar menu' : 'Abrir menu'); g.hidden = !v; };
    b.addEventListener('click', function () { abre(g.hidden); }); g.addEventListener('click', function (e) { if (e.target.closest('a')) abre(false); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !g.hidden) { abre(false); b.focus(); } });
  }
  function initVisto() {
    const o = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('visto'); o.unobserve(e.target); } }); }, { threshold: 0.45 });
    document.querySelectorAll('.trat').forEach(function (t) { o.observe(t); });
  }
  if ($('cena')) { initMenu(); initRecado(); initOlho(); initCena(); initVisto(); }
})();
