(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var parado = matchMedia('(prefers-reduced-motion: reduce)').matches, emPe = matchMedia('(max-width:819px),(max-aspect-ratio:1/1)');
  var lim = function (v) { return Math.max(0, Math.min(1, v)); }, tr = function (v, a, b) { return lim((v - a) / (b - a)); }, mix = function (a, b, t) { return a + (b - a) * t; }, sua = function (t) { return t * t * (3 - 2 * t); }, sai = function (t) { return 1 - Math.pow(1 - t, 3); };

  /* ---------- menu ---------- */
  var hamb = $('hamb'), gav = $('gaveta');
  function menu(ab) { hamb.setAttribute('aria-expanded', ab); hamb.setAttribute('aria-label', ab ? 'Fechar menu' : 'Abrir menu'); gav.hidden = !ab; $('barra').classList.toggle('cheia', ab || passou); }
  var passou = false;
  hamb.addEventListener('click', function () { menu(gav.hidden); });
  gav.addEventListener('click', function (e) { if (e.target.closest('a')) menu(false); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !gav.hidden) { menu(false); hamb.focus(); } });

  /* ---------- cena: a taça ---------- */
  // Quadros calculados antes, com refração de verdade. A tela só troca o nível e a cor.
  var PPU = 230, N = 16, FW = 497, FH = 557, OX = 1.12, OY = 3.9, L0 = -1, BEB = {
    suco: { cheio: 0.30, cor: ['#2a0418', '#6d0f3c', '#c04a78'] }, vinho: { cheio: 0.14, cor: ['#4a0410', '#a01226', '#ef6a6a'] }, esp: { cheio: 0.42, cor: ['#a98d4a', '#efe0ae', '#ffffff'] } };
  var raio = function (y) { return 0.985 * Math.sqrt(Math.max(1 - Math.pow(y / (y < 0 ? 1.1 : 1.97), 2), 0.0004)); };

  function cena() {
    var cena = $('cena'), palco = $('palco'), mundo = $('mundo'), cv = $('taca'), g = cv.getContext('2d'), cacho = $('cacho');
    if (parado) return;
    document.documentElement.classList.add('motion');
    cv.width = Math.round(2.24 * PPU); cv.height = Math.round(5.15 * PPU);
    var img = {}, pronto = false, H = 1, W = 1, topo = 0, visto = true, mostra = 0, rodando = false, tempo = 0, antes = 0, ult = '';
    function carrega(n, src) { var i = new Image(); i.src = './assets/' + src; return i.decode().then(function () { img[n] = i; }); }
    function tudo() {
      ['vazia', 'suco', 'vinho'].forEach(function (k) { $('mesa-' + k).src = './assets/mesa-' + k + '.webp'; });
      Promise.all([carrega('vaz', 'vazia.webp'), carrega('esp', 'nivel-esp.webp'), carrega('suco', 'nivel-suco.webp'), carrega('vinho', 'nivel-vinho.webp')]).then(function () { pronto = true; acorda(); });
    }
    if (document.readyState === 'complete') tudo(); else addEventListener('load', tudo);

    var X = function (x) { return (x + OX) * PPU; }, Y = function (y) { return (OY - y) * PPU; };
    // contorno do bojo, para recortar os quadros sem emenda
    var bojo = new Path2D(); (function () { var k, y, r; for (k = 0; k <= 40; k++) { y = mix(1.17, -1.19, k / 40); r = 1.045 * Math.sqrt(Math.max(1 - Math.pow(y / (y < 0 ? 1.21 : 2.05), 2), 0.004)); bojo[k ? 'lineTo' : 'moveTo'](X(r), Y(y)); } for (k = 40; k >= 0; k--) { y = mix(1.17, -1.19, k / 40); r = 1.045 * Math.sqrt(Math.max(1 - Math.pow(y / (y < 0 ? 1.21 : 2.05), 2), 0.004)); bojo.lineTo(X(-r), Y(y)); } bojo.closePath(); })();
    function quadro(b, i, sx, sy, sw, sh, dx, dy, dw, dh) {
      var im = i < 0 ? img.vaz : img[b], ox = i < 0 ? 0 : (i % 8) * FW, oy = i < 0 ? 0 : (i >> 3) * FH;
      if (sx == null) g.drawImage(im, ox, oy, FW, FH, X(-1.08), Y(1.2), FW, FH); else g.drawImage(im, ox + sx, oy + sy, sw, sh, dx, dy, dw, dh);
    }
    // bolhas
    var bolhas = [], spr = document.createElement('canvas'); spr.width = spr.height = 32; (function () { var s = spr.getContext('2d'), r = s.createRadialGradient(16, 16, 3, 16, 16, 15); r.addColorStop(0, 'rgba(255,255,255,.05)'); r.addColorStop(.72, 'rgba(255,250,230,.14)'); r.addColorStop(.88, 'rgba(255,252,240,.85)'); r.addColorStop(1, 'rgba(60,40,10,0)'); s.fillStyle = r; s.fillRect(0, 0, 32, 32); s.fillStyle = '#fff'; s.beginPath(); s.arc(11, 11, 3, 0, 7); s.fill(); })();
    var fontes = [-0.34, -0.12, 0.05, 0.2, 0.42, -0.55, 0.6]; for (var k = 0; k < 92; k++) bolhas.push({ f: fontes[k % fontes.length], t: (k * 0.6180339) % 1, v: 0.16 + 0.10 * ((k * 0.37) % 1), r: 1.5 + 2.6 * ((k * 0.7548) % 1), w: k });
    function sobe(nivel, forca) {
      var i, b, y, x, R, s, a; for (i = 0; i < bolhas.length * forca; i++) { b = bolhas[i]; a = (b.t + tempo * b.v) % 1; var ini = -1.08 * Math.sqrt(1 - b.f * b.f) + 0.05; y = ini + (nivel - ini) * Math.pow(a, 1.35); R = raio(y) * 0.9; x = lim2(b.f * (1 + 0.25 * a) + 0.018 * Math.sin(tempo * 3 + b.w * 2 + y * 9), R); s = b.r * (0.5 + 0.75 * a) * 2; g.globalAlpha = Math.min(1, a * 9) * 0.9; g.drawImage(spr, X(x) - s, Y(y) - s, s * 2, s * 2); }
      // cordão de espuma na borda
      R = raio(nivel) * 0.985; var ry = R * 0.0646 * (1 - nivel) + 0.006; for (i = 0; i < 74 * forca; i++) { a = i / 74 * 6.2832 + 0.05 * Math.sin(i * 7 + tempo * 0.7); var pr = 1 - 0.05 * ((i * 0.618) % 1); s = 1.6 + 2.2 * ((i * 0.37) % 1); g.globalAlpha = Math.sin(a) > 0 ? 0.8 : 0.4; g.drawImage(spr, X(Math.cos(a) * R * pr) - s, Y(nivel - Math.sin(a) * ry * pr) - s, s * 2, s * 2); }
      g.globalAlpha = 1;
    }
    var lim2 = function (x, r) { return Math.max(-r, Math.min(r, x)); };
    function fio(b, nivel, a) { // o fio que cai, visto pela frente
      var c = BEB[b].cor, y0 = 0, y1 = Y(nivel), i, y, w, xc, n = 26, L = [], D = []; if (y1 < 20) return;
      for (i = 0; i <= n; i++) { y = mix(y0, y1, i / n); w = 11.5 / Math.pow(1 + i / n * 2.4, 0.42) + 1.1 * Math.sin(y * 0.055 - tempo * 15) + 0.8 * Math.sin(y * 0.021 - tempo * 9); xc = X(0.06) + 2.2 * Math.sin(y * 0.012 - tempo * 4); L.push([xc - w, y]); D.push([xc + w, y]); }
      g.globalAlpha = a; g.beginPath(); L.forEach(function (p, i) { g[i ? 'lineTo' : 'moveTo'](p[0], p[1]); }); D.reverse().forEach(function (p) { g.lineTo(p[0], p[1]); }); g.closePath();
      var xg = X(0.06), gr = g.createLinearGradient(xg - 12, 0, xg + 12, 0); gr.addColorStop(0, c[0]); gr.addColorStop(.3, c[1]); gr.addColorStop(.42, c[2]); gr.addColorStop(.52, c[1]); gr.addColorStop(1, c[0]); g.fillStyle = gr; g.fill();
      g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 1.4; g.beginPath(); L.forEach(function (p, i) { var x = p[0] + 4.2 + Math.sin(p[1] * .05 - tempo * 13); g[i ? 'lineTo' : 'moveTo'](x, p[1]); }); g.stroke();
      // onde o fio entra: anéis e bolhinhas
      for (i = 0; i < 3; i++) { var f = (tempo * 1.7 + i / 3) % 1, rx = mix(12, raio(nivel) * PPU * .8, f); g.globalAlpha = a * (1 - f) * .5; g.strokeStyle = c[2]; g.lineWidth = 2; g.beginPath(); g.ellipse(X(0.06 * (1 - f)), y1, rx, rx * 0.0646 * (1 - nivel) + 1, 0, 0, 7); g.stroke(); }
      for (i = 0; i < 22; i++) { var h = (i * .618) % 1, q = (tempo * 1.9 + h) % 1; g.globalAlpha = a * (1 - q) * .9; var s = 2 + 3.4 * ((i * .37) % 1); g.drawImage(spr, X(0.06) + (h - .5) * 90 * (0.4 + q) - s, y1 + 6 + q * 70 * ((i * .27) % 1) - s, s * 2, s * 2); }
      g.globalAlpha = 1;
    }
    function taca(b, nivel, cai) {
      g.clearRect(0, 0, cv.width, cv.height); var B = BEB[b], cheio = nivel >= B.cheio - 0.001, vazio = nivel <= L0 - 0.1;
      if (!(b === 'esp' && cheio)) {
        if (!pronto) return; g.save(); g.clip(bojo); var p = (B.cheio - L0) / (N - 1), f = (nivel - L0) / p, i = Math.floor(f + 1e-6); if (cheio) i = N - 1;
        quadro(b, vazio ? -1 : Math.max(-1, Math.min(N - 1, i)));
        if (!cheio && !vazio) { var j = Math.min(N - 1, Math.max(0, i + 1)), lj = L0 + j * p, R = raio(nivel) * 1.012 * PPU, ry = R * 0.0646 * (1 - nivel) + 2, Rj = raio(lj) * 1.012 * PPU, ryj = Rj * 0.0646 * (1 - lj) + 2, cy = Y(nivel);
          g.save(); g.beginPath(); g.moveTo(X(-1.3), cv.height); g.lineTo(X(-1.3), cy); g.lineTo(X(0) - R, cy); g.ellipse(X(0), cy, R, ry, 0, Math.PI, 0, true); g.lineTo(X(1.3), cy); g.lineTo(X(1.3), cv.height); g.closePath(); g.clip(); quadro(b, j); g.restore();
          g.save(); g.beginPath(); g.ellipse(X(0), cy, R, ry, 0, 0, 7); g.clip(); quadro(b, j, 1.08 * PPU - Rj, (1.2 - lj) * PPU - ryj, 2 * Rj, 2 * ryj, X(0) - R, cy - ry, 2 * R, 2 * ry); g.restore(); }
        g.restore();
      }
      if (cai > 0.01) fio(b, Math.max(nivel, -1.02), cai);
      if (b === 'esp' && nivel > -0.8) { g.save(); g.clip(bojo); sobe(nivel, lim((nivel + 0.9) / 0.8)); g.restore(); }
    }

    var el = {}; ['titulo', 'entrada', 'b-suco', 'b-vinho', 'b-esp', 'veu', 'fecho', 'casa', 'casa-folha', 'fecho-nome', 'fecho-p', 'mesa-vazia', 'mesa-suco', 'mesa-vinho'].forEach(function (k) { el[k] = $(k); });
    function poe(e, a, t) { e.style.opacity = a.toFixed(3); e.style.visibility = a < 0.01 ? 'hidden' : 'visible'; if (t != null) e.style.transform = t; }
    var casaW = 560, casaY = 0;
    function mede() { W = palco.clientWidth; H = palco.clientHeight; var c = el.casa, t = c.style.transform; c.style.transform = 'none'; var r = c.getBoundingClientRect(); casaW = r.width; casaY = r.top + r.height / 2 - palco.getBoundingClientRect().top; c.style.transform = t; }
    function alvo() { return lim(-cena.getBoundingClientRect().top / Math.max(1, cena.offsetHeight - H)); }
    var anda = false;
    function desenha(p) {
      var pe = emPe.matches, sobeT = pe ? '' : 'translateY(-50%) ';
      var o = tr(p, 0.045, 0.10); poe(el.titulo, 1 - o, 'translate3d(0,' + (-o * 50).toFixed(1) + 'px,0)'); poe(el.entrada, 1 - tr(p, 0.03, 0.08));
      // bebida e nível
      var b, n, cai = 0, v = L0 - 0.12;
      if (p < 0.17) { b = 'esp'; n = mix(BEB.esp.cheio, v, sua(tr(p, 0.06, 0.165))); }
      else if (p < 0.45) { b = 'suco'; n = p < 0.4 ? mix(v, BEB.suco.cheio, sai(tr(p, 0.18, 0.30))) : mix(BEB.suco.cheio, v, sua(tr(p, 0.40, 0.45))); cai = tr(p, 0.17, 0.185) * (1 - tr(p, 0.27, 0.295)); }
      else if (p < 0.70) { b = 'vinho'; n = p < 0.65 ? mix(v, BEB.vinho.cheio, sai(tr(p, 0.455, 0.56))) : mix(BEB.vinho.cheio, v, sua(tr(p, 0.65, 0.70))); cai = tr(p, 0.45, 0.465) * (1 - tr(p, 0.53, 0.555)); }
      else { b = 'esp'; n = mix(v, BEB.esp.cheio, sai(tr(p, 0.705, 0.81))); cai = tr(p, 0.70, 0.715) * (1 - tr(p, 0.78, 0.805)); }
      taca(b, n, p > 0.93 ? 0 : cai); anda = (b === 'esp' && p < 0.97) || cai > 0.01;
      var q = lim((n - v) / (BEB[b].cheio - v)), m;
      m = b === 'esp' ? 1 - q : 1; el['mesa-vazia'].style.opacity = m.toFixed(3); el['mesa-suco'].style.opacity = (b === 'suco' ? q : 0).toFixed(3); el['mesa-vinho'].style.opacity = (b === 'vinho' ? q : 0).toFixed(3);
      // textos
      [['b-suco', 0.18, 0.25, 0.39, 0.43], ['b-vinho', 0.44, 0.51, 0.64, 0.68], ['b-esp', 0.69, 0.76, 0.86, 0.895]].forEach(function (t) { var a = sai(tr(p, t[1], t[2])), s = tr(p, t[3], t[4]); poe(el[t[0]], a * (1 - s), sobeT + 'translate3d(0,' + ((1 - a) * 46 - s * 40).toFixed(1) + 'px,0)'); });
      // câmera
      var z = sua(tr(p, 0.05, 0.30)), f = sua(tr(p, 0.85, 0.97)), e = mix(mix(1, pe ? 1.05 : 1.12, z), pe ? 1.05 : 1.0, f), gx = pe ? 0.43 : 0.66, dx = mix(mix(0, pe ? 0.07 : 0.0, z), 0.5 - gx, f) * W, dy = mix(0, pe ? 0.03 : 0.012, z) * H;
      mundo.style.transform = 'translate3d(' + dx.toFixed(1) + 'px,' + dy.toFixed(1) + 'px,0) scale(' + e.toFixed(4) + ')';
      cacho.style.transform = 'translate3d(' + (z * (pe ? 38 : 6)).toFixed(1) + '%,' + (-z * (pe ? 46 : 0) - f * 90).toFixed(1) + '%,0) rotate(' + (0.7 * Math.sin(tempo * 1.1) - z * 2).toFixed(2) + 'deg)';
      // fecho: o reflexo vira a casa da marca
      var d = tr(p, 0.85, 0.93), s = sua(tr(p, 0.90, 0.975)); poe(el.veu, s * 0.96); poe(el.fecho, d > 0 ? 1 : 0);
      if (d > 0) { var c = el.casa, u = mundo.firstElementChild.lastElementChild.offsetHeight / (pe ? 7.58 : 4.41), cw = casaW, larg = u * e * 1.75 / cw, bx = gx * W + dx - W / 2, by = mundo.offsetTop + dy + 0.28 * u * e - casaY;
        c.style.setProperty('--d', (1 - sua(d)).toFixed(3)); c.style.transform = 'translate3d(' + mix(bx, 0, s).toFixed(1) + 'px,' + mix(by, 0, s).toFixed(1) + 'px,0) scale(' + mix(larg, 1, s).toFixed(4) + ',' + (mix(larg, 1, s) * mix(-1, 1, sua(tr(p, 0.905, 0.965)))).toFixed(4) + ')'; c.style.opacity = lim(d * 4).toFixed(2);
        el['casa-folha'].style.opacity = sua(tr(p, 0.95, 0.985)).toFixed(3); var w = sai(tr(p, 0.945, 0.985)); poe(el['fecho-nome'], w, 'translateX(-50%) translateY(' + ((1 - w) * 26).toFixed(1) + 'px)'); poe(el['fecho-p'], sai(tr(p, 0.965, 0.995))); }
    }
    function laco(t) {
      var dt = Math.min(0.05, (t - antes) / 1000 || 0.016); antes = t; tempo += dt; var a = alvo(); mostra += (a - mostra) * (1 - Math.pow(0.0008, dt)); if (Math.abs(a - mostra) < 0.0004) mostra = a;
      desenha(mostra); if (visto && (mostra !== a || anda || mostra < 0.3)) requestAnimationFrame(laco); else rodando = false;
    }
    function acorda() { if (!rodando && visto) { rodando = true; antes = performance.now(); requestAnimationFrame(laco); } }
    mede(); mostra = alvo(); desenha(mostra); acorda();
    addEventListener('scroll', acorda, { passive: true }); addEventListener('resize', function () { mede(); acorda(); });
    new IntersectionObserver(function (e) { visto = e[0].isIntersecting && !document.hidden; if (!visto) { mostra = alvo(); desenha(mostra); } acorda(); }).observe(cena);
    document.addEventListener('visibilitychange', function () { visto = !document.hidden; acorda(); });
  }

  /* ---------- topo sólido antes de o conteúdo passar ---------- */
  function topo() { var c = $('cena').getBoundingClientRect(); var p = parado ? true : c.bottom < innerHeight * 0.985; if (p !== passou) { passou = p; $('barra').classList.toggle('cheia', p || !gav.hidden); } $('flutua').classList.toggle('on', c.bottom < innerHeight * 0.4 && $('agendar').getBoundingClientRect().top > innerHeight * 0.5 || $('agendar').getBoundingClientRect().bottom < innerHeight * 0.3 && $('onde').getBoundingClientRect().top > innerHeight * 0.8); }

  /* ---------- venha colher ---------- */
  function pedido() {
    var pes = [].slice.call(document.querySelectorAll('.pe')), q = 2, out = $('quantas'), quem = $('quem');
    function junta(l) { return l.length < 2 ? l.join('') : l.slice(0, -1).join(', ') + ' e ' + l[l.length - 1]; }
    function escreve() {
      var l = pes.filter(function (b) { return b.getAttribute('aria-pressed') === 'true'; }).map(function (b) { return b.dataset.f; }), dia = document.querySelector('.dias input:checked').value, nome = quem.value.trim().replace(/[<>]/g, '');
      var t = 'Olá! Vi o site da Vinícola Nonno Francesco e quero agendar uma visita' + (l.length ? ' para ' + junta(l) : '') + '. ' + (q === 1 ? 'É só uma pessoa, e penso em ir ' : 'Somos ' + q + ' pessoas e pensamos em ir ') + dia + '. Tem horário?' + (nome ? ' Meu nome é ' + nome + '.' : '');
      $('mensagem').textContent = t; $('enviar').href = 'https://wa.me/5527999146667?text=' + encodeURIComponent(t); out.textContent = q;
    }
    pes.forEach(function (b) { b.addEventListener('click', function () { b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') !== 'true'); escreve(); }); });
    $('menos').addEventListener('click', function () { q = Math.max(1, q - 1); escreve(); }); $('mais').addEventListener('click', function () { q = Math.min(60, q + 1); escreve(); });
    $('dias').addEventListener('change', escreve); quem.addEventListener('input', escreve); escreve();
  }

  cena(); pedido(); topo(); addEventListener('scroll', topo, { passive: true }); addEventListener('resize', topo);
})();
