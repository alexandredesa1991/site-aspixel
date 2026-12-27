(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var parado = matchMedia('(prefers-reduced-motion: reduce)').matches, emPe = matchMedia('(max-width:819px),(max-aspect-ratio:1/1)');
  var lim = function (v) { return Math.max(0, Math.min(1, v)); }, tr = function (v, a, b) { return lim((v - a) / (b - a)); }, mix = function (a, b, t) { return a + (b - a) * t; }, sua = function (t) { return t * t * (3 - 2 * t); }, sai = function (t) { return 1 - Math.pow(1 - t, 3); };

  /* ---------- menu ---------- */
  var hamb = $('hamb'), gav = $('gaveta'), passou = false;
  function barra() { $('barra').classList.toggle('cheia', passou || !gav.hidden); }
  function menu(ab) { hamb.setAttribute('aria-expanded', ab); hamb.setAttribute('aria-label', ab ? 'Fechar menu' : 'Abrir menu'); gav.hidden = !ab; barra(); }
  hamb.addEventListener('click', function () { menu(gav.hidden); });
  gav.addEventListener('click', function (e) { if (e.target.closest('a')) menu(false); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !gav.hidden) { menu(false); hamb.focus(); } });

  /* ---------- cena: por onde a luz entra ----------
     Sala calculada antes, com luz de verdade. A tela soma o sol à sala e entra pelos vãos do cobogó. */
  function cena() {
    if (parado) return;
    document.documentElement.classList.add('motion');
    var cena = $('cena'), palco = $('palco'), cv = $('tela'), g = cv.getContext('2d', { alpha: false }), pe = emPe.matches, img = {}, pronto = false, W = 1, H = 1, u = 1, CX = 0, CY = 0, visto = true, rodando = false, antes = 0, mostra = 0, abre = 0;
    var N = 48, F0 = 14, COB = [0.5, 1.06, 1.74, 2.3], B, S, Q, SY, FOTOS;
    function modo() { pe = emPe.matches; B = pe ? [-1, -2.35, 3.5, 5] : [-4.1, -1.5, 3.6, 2.8]; S = pe ? [-1, -2.35, 3.5, 2.9] : B; Q = pe ? [338, 394] : [616, 344]; }
    // vãos de um bloco, em coordenadas do bloco (-1 a 1)
    var V = { d1: [-0.912, 0.428, 0.292, 0.912], d2: [-0.292, -0.912, 0.912, -0.428], e1: [-0.912, -0.912, -0.428, 0.292], e2: [0.428, -0.292, 0.912, 0.912], q: [-0.292, -0.292, 0.292, 0.292] };
    function vao(c, r, t) { var v = V[t], x = 0.56 * c, y = 0.56 * r; return [x + (v[0] + 1) * 0.28, y + (v[1] + 1) * 0.28, x + (v[2] + 1) * 0.28, y + (v[3] + 1) * 0.28]; }
    var vistas = [], alvos;
    function monta() {
      var id = pe ? [[1, 3, 'e1'], [2, 3, 'e2'], [1, 2, 'e2']] : [[1, 3, 'd1'], [2, 3, 'd2'], [1, 2, 'd2']], nd = 0, ne = 0, nq = 0; vistas = [];
      alvos = id.map(function (a) { var v = vao(a[0], a[1], a[2]); v[2] = v[0] + (v[2] - v[0]) * (pe ? 0.815 : 0.94); return { v: v, x: (v[0] + v[2]) / 2, y: (v[1] + v[3]) / 2 }; });
      for (var li = 4; li >= 1; li--) for (var co = 0; co < 5; co++) (function (m) { ['d1', 'd2', 'e1', 'e2', 'q'].forEach(function (t) {
        var k = -1; id.forEach(function (a, i) { if (a[0] === m[0] && a[1] === m[1] && a[2] === t) k = i; }); var o = { v: vao(m[0], m[1], t), k: k };
        if (k < 0) o.s = t[0] === 'd' ? [(nd++ % 4) * 250, 0, 250, 101] : t[0] === 'e' ? [(ne++ % 4) * 101, 101, 101, 250] : [404 + (nq++ % 2) * 130, 101, 130, 130]; o.l = m[1]; vistas.push(o); }); })([co, li]);
    }
    function carrega(n, src) { var i = new Image(); i.src = './assets/' + src; return i.decode().then(function () { img[n] = i; }); }
    function parede() { // acima do quadro a luz continua lisa: média das primeiras linhas de cada quadro
      var c = document.createElement('canvas'), x = c.getContext('2d', { willReadFrequently: true }), m = document.createElement('canvas'), y, q, i, k, s, j; m.width = 338; m.height = 4; var mx = m.getContext('2d', { willReadFrequently: true }); c.width = 42; c.height = N; var o = x.createImageData(42, N);
      for (i = 0; i < N; i++) { mx.drawImage(img.sol, (i % 8) * Q[0], (i >> 3) * Q[1], Q[0], 4, 0, 0, 338, 4); q = mx.getImageData(0, 0, 338, 4).data; for (k = 0; k < 42; k++) { s = [0, 0, 0]; y = 0; for (j = 0; j < q.length; j += 4) if (Math.abs((j / 4) % 338 - (k + 0.5) * 8.05) < 9) { s[0] += q[j]; s[1] += q[j + 1]; s[2] += q[j + 2]; y++; } j = (i * 42 + k) * 4; o.data[j] = s[0] / y; o.data[j + 1] = s[1] / y; o.data[j + 2] = s[2] / y; o.data[j + 3] = 255; } }
      x.putImageData(o, 0, 0); img.alto = c;
    }
    function tudo() {
      var s = pe ? '-p' : '-g', f = pe ? 'k-' : 'j-'; pronto = false;
      Promise.all([carrega('sala', 'sala' + s + '.webp'), carrega('sol', 'sol' + s + '.webp')]).then(function () { if (pe) parede(); pronto = true; cv.classList.add('on'); acorda(); });
      Promise.all([carrega('cob', 'cobogo.webp'), carrega('vis', 'vistas.webp'), carrega('f0', f + 'sala.webp'), carrega('f1', f + 'cozinha.webp'), carrega('f2', f + 'banho.webp')]).then(acorda);
    }
    var el = {}; ['titulo', 'v0', 'v1', 'v2', 'fecho'].forEach(function (k) { el[k] = $(k); });
    function poe(e, a, y) { e.style.opacity = a.toFixed(3); e.style.visibility = a < 0.01 ? 'hidden' : 'visible'; if (y != null) e.style.transform = 'translate3d(0,' + y.toFixed(1) + 'px,0)'; }
    function mede() {
      var era = pe; modo(); if (era !== pe) { monta(); tudo(); } W = palco.clientWidth; H = palco.clientHeight; var d = Math.min(devicePixelRatio || 1, 2); d = Math.min(d, Math.sqrt(3e6 / (W * H))); d = Math.max(d, 1); cv.width = Math.round(W * d); cv.height = Math.round(H * d); cv.dpr = d;
      if (pe) { u = W < 640 ? Math.max(H / 6.9, W / 3.3) : Math.max(H / 6.9, W / 3.6); CX = W < 640 ? 1.42 : 1.58; CY = 4.72 - H / u / 2; } else { u = Math.max(H / 4.2, W / 7.4); CX = 3.5 - 0.32 * lim((1.6 - W / H) / 0.27) - W / u / 2; CY = 0.62; }
    }
    // desenha um pedaço do mundo; recorta antes, para não pedir uma imagem gigante
    var fx = 0, fy = 0, e = 1;
    function mundo(im, s, r) {
      var x0 = W / 2 + (r[0] - fx) * e, x1 = W / 2 + (r[2] - fx) * e, y0 = H / 2 - (r[3] - fy) * e, y1 = H / 2 - (r[1] - fy) * e, a = Math.max(x0, -2), b = Math.min(x1, W + 2), c = Math.max(y0, -2), d = Math.min(y1, H + 2); if (b <= a || d <= c) return;
      var kx = s[2] / (x1 - x0), ky = s[3] / (y1 - y0); g.drawImage(im, s[0] + (a - x0) * kx, s[1] + (c - y0) * ky, (b - a) * kx, (d - c) * ky, a, c, b - a, d - c);
    }
    var TX = [[0.262, 0.30, 0.405, 0.43], [0.482, 0.515, 0.615, 0.64], [0.69, 0.725, 0.815, 0.838]];
    function escurece(r, a, mais) { // sombra só dentro do vão, atrás do texto
      var x0 = Math.max(0, W / 2 + (r[0] - fx) * e), x1 = Math.min(W, W / 2 + (r[2] - fx) * e), y0 = Math.max(0, H / 2 - (r[3] - fy) * e), y1 = Math.min(H, H / 2 - (r[1] - fy) * e); if (x1 <= x0 || y1 <= y0) return;
      var q = pe ? g.createLinearGradient(0, H, 0, H - Math.max(420, H * 0.5)) : g.createLinearGradient(0, 0, W * 0.66, 0); q.addColorStop(0, mais ? 'rgba(18,12,7,.9)' : 'rgba(18,12,7,.84)'); q.addColorStop(0.5, mais ? 'rgba(18,12,7,.76)' : 'rgba(18,12,7,.55)'); q.addColorStop(1, 'rgba(18,12,7,0)'); g.globalAlpha = a; g.fillStyle = q; g.fillRect(x0, y0, x1 - x0, y1 - y0);
    }
    function todo(im) { return [0, 0, im.naturalWidth, im.naturalHeight]; }
    function sol(f, a) { // soma a luz do quadro f sobre a sala
      var i = Math.min(N - 1, Math.floor(f)), t = f - i, qs = [Q[0], Q[1]]; g.globalCompositeOperation = 'lighter';
      [[i, 1 - t], [Math.min(N - 1, i + 1), t]].forEach(function (q) { if (q[1] < 0.004) return; g.globalAlpha = q[1] * a; mundo(img.sol, [(q[0] % 8) * qs[0], (q[0] >> 3) * qs[1], qs[0], qs[1]], S); if (pe && img.alto) mundo(img.alto, [0, q[0], 42, 1], [S[0], S[3], S[2], B[3]]); });
      g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
    }
    function cheioDe(im, r) { // encaixa a foto no vão, sem esticar
      var a = (r[2] - r[0]) / (r[3] - r[1]), w = im.naturalWidth, h = im.naturalHeight, b = w / h; return b > a ? [(w - h * a) / 2, 0, h * a, h] : [0, (h - w / a) / 2, w, w / a];
    }

    /* a sombra que vira a marca: 14 barras, do cobogó à casinha */
    function reta(x0, y0, x1, y1) { var l = [], i; for (i = 0; i <= 10; i++) l.push([mix(x0, x1, i / 10), mix(y0, y1, i / 10)]); return l; }
    function bez(p) { var l = [], i, t, m; for (i = 0; i <= 10; i++) { t = i / 10; m = 1 - t; l.push([m * m * m * p[0] + 3 * m * m * t * p[2] + 3 * m * t * t * p[4] + t * t * t * p[6], m * m * m * p[1] + 3 * m * m * t * p[3] + 3 * m * t * t * p[5] + t * t * t * p[7]]); } return l; }
    var CASA = [[reta(350, 189, 672, 70), 17], [reta(672, 70, 966, 189), 17], [reta(446, 197, 875, 197), 24], [reta(446, 185, 446, 452), 24], [reta(446, 440, 875, 440), 24], [reta(489, 239, 803, 239), 13], [reta(495, 239, 495, 396), 13], [bez([803, 239, 880, 239, 872, 318, 803, 318]), 12], [bez([803, 318, 880, 318, 872, 396, 803, 396]), 12], [reta(534, 318, 803, 318), 12], [reta(489, 396, 803, 396), 13], [reta(570, 281, 782, 281), 9], [reta(567, 355, 782, 355), 9], [reta(347, 472, 1318, 472), 10]];
    var GRADE = (function () { var o = [330, 60], m = 340, q = function (c, x, y) { return [o[0] + c * m + (x + 1) * m / 2, o[1] + (1 - y) * m / 2 + 20]; }, b = function (c, x0, y0, x1, y1) { var a = q(c, x0, y0), d = q(c, x1, y1); return reta(a[0], a[1], d[0], d[1]); };
      return [b(0, -1, 1, 1, 1), b(1, -1, 1, 1, 1), b(0, -1, 0.36, 0.36, 0.36), b(0, -1, 1, -1, -1), b(0, -1, -1, 1, -1), b(1, -1, 0.36, 0.36, 0.36), b(0, -0.36, 0.36, -0.36, -1), b(0, 0.36, 1, 0.36, -0.36), b(1, -0.36, 0.36, -0.36, -1), b(0, -0.36, -0.36, 1, -0.36), b(1, -0.36, -0.36, 1, -0.36), b(1, -1, 1, -1, -1), b(1, 0.36, 1, 0.36, -0.36), b(1, -1, -1, 1, -1)]; })();
    var arv = document.querySelector('#marca'), TR = new Path2D(arv.querySelector('.m-tronco').getAttribute('d')), FO = new Path2D(arv.querySelector('.m-folhas').getAttribute('d'));
    function marca(p) {
      var luz = sua(tr(p, 0.872, 0.905)); if (luz <= 0) return; var L = Math.min(W * (pe ? 0.86 : 0.5) / 1010, H * 0.40 / 440), ox = W / 2 - 835 * L, oy = H * (pe ? 0.36 : 0.35) - 270 * L, m = tr(p, 0.912, 0.97), i, k, inc = (1 - sua(m)) * -0.42;
      var ponto = function (a) { return [ox + (a[0] + (a[1] - 270) * inc) * L, oy + a[1] * L]; };
      // o retângulo de sol cresce até tomar a parede
      var c = sua(tr(p, 0.925, 0.985)), dx = c * W / L, dy = c * H / L, qd = [[300 - dx, 40 - dy], [1040 + dx, 40 - dy], [1040 + dx, 460 + dy], [300 - dx, 460 + dy]].map(ponto);
      for (k = 0; k < 4; k++) { g.globalAlpha = luz * [0.14, 0.2, 0.34, 0.5][k]; g.fillStyle = '#FFF1D8'; g.strokeStyle = '#FFF1D8'; g.lineJoin = 'round'; g.lineWidth = (3 - k) * 7; g.beginPath(); qd.forEach(function (a, j) { g[j ? 'lineTo' : 'moveTo'](a[0], a[1]); }); g.closePath(); g.fill(); if (k < 3) g.stroke(); }
      g.lineJoin = 'miter'; g.lineCap = 'butt';
      CASA.forEach(function (c2, n) { var t = sua(tr(m, n * 0.022, 0.70 + n * 0.022)), A = GRADE[n], w = mix(40, c2[1], t) * L, bor = (1 - tr(m, 0.5, 1)) * 9; g.beginPath(); for (i = 0; i <= 10; i++) { var a = ponto([mix(A[i][0], c2[0][i][0], t), mix(A[i][1], c2[0][i][1], t)]); g[i ? 'lineTo' : 'moveTo'](a[0], a[1]); }
        g.strokeStyle = 'rgb(' + [mix(150, 23, t), mix(130, 19, t), mix(104, 15, t)].map(Math.round).join() + ')'; if (bor > 0.4) { g.globalAlpha = luz * 0.28; g.lineWidth = w + bor; g.stroke(); g.lineWidth = w + bor * 0.5; g.stroke(); } g.globalAlpha = luz; g.lineWidth = Math.max(1, w - bor * 0.3); g.stroke(); });
      var a2 = sai(tr(p, 0.955, 0.985)), a3 = sai(tr(p, 0.965, 0.995)); g.save(); g.translate(ox, oy); g.scale(L, L); g.globalAlpha = a2; g.save(); g.translate(1160, 468); g.scale(1, a2); g.translate(-1160, -468); g.fillStyle = '#A65A1E'; g.fill(TR); g.restore(); g.globalAlpha = a3; g.translate(1160, 300); g.scale(mix(0.5, 1, a3), mix(0.5, 1, a3)); g.translate(-1160, -300); g.fillStyle = '#3F7D1C'; g.fill(FO); g.restore(); g.globalAlpha = 1;
    }

    function desenha(p) {
      if (!pronto) return; g.setTransform(cv.dpr, 0, 0, cv.dpr, 0, 0); g.imageSmoothingQuality = 'high';
      var A = alvos[0].v, wv = A[2] - A[0], hv = A[3] - A[1], zf = pe ? Math.max(1.04 * W / wv, 0.95 * H / hv) : Math.max(1.06 * W / wv, 0.8 * H / hv), pw = pe ? [1.25, 3.9, Math.max(H / 1.95, W / 4.2)] : [-2.33, 1.5, Math.max(W / 3.25, H / 2.5)], t, a, b, i;
      if (p < 0.29) { t = sua(tr(p, 0.09, 0.285)); a = alvos[0]; e = Math.exp(mix(Math.log(u), Math.log(zf), t)); fx = a.x - (a.x - CX) * u / e * (1 - t); fy = a.y - (a.y - CY) * u / e * (1 - t); }
      else if (p < 0.83) { i = p < 0.56 ? 0 : 1; t = i ? tr(p, 0.63, 0.715) : tr(p, 0.42, 0.505); a = alvos[i]; b = alvos[i + 1]; e = zf * Math.exp(-(pe ? 1.15 : 1.25) * Math.pow(Math.sin(Math.PI * t), 1.2)) * (1 + 0.05 * Math.sin(Math.PI * tr(p, 0.285, 0.83) * 3)); t = sua(t); fx = mix(a.x, b.x, t); fy = mix(a.y, b.y, t); }
      else { t = sua(tr(p, 0.83, 0.915)); a = alvos[2]; e = Math.exp(mix(Math.log(zf), Math.log(pw[2]), t)); var r = (pw[2] / e); fx = mix(a.x, pw[0], t) ; fy = mix(a.y, pw[1], t); if (t < 1) { fx = a.x + (pw[0] - a.x) * t * r; fy = a.y + (pw[1] - a.y) * t * r; } }
      var som = 0; TX.forEach(function (q, i) { var a = sai(tr(p, q[0], q[1])), s = tr(p, q[2], q[3]); som = Math.max(som, a * (1 - s)); poe(el['v' + i], a * (1 - s), (1 - a) * 50 - s * 30); });
      var f = F0 - 10 * Math.pow(Math.sin(Math.PI * sua(abre)), 2) * (1 - tr(p, 0, 0.05)) + (N - 1 - F0) * sua(tr(p, 0, 0.18)), z = e / u;
      if (z < 30) { mundo(img.sala, todo(img.sala), B); sol(f, 1); }
      var dentro = img.cob && img.vis && img.f2 ? tr(z, 1.5, pe ? 3 : 3.6) : 0, baixo = img.cob && img.vis && img.f2 ? (p > 0.5 ? dentro : tr(z, 3.6, 6.5)) : 0;
      if (dentro > 0) {
        var fora = [fx - W / 2 / e, fy - H / 2 / e, fx + W / 2 / e, fy + H / 2 / e], ve = function (v) { return v[2] > fora[0] && v[0] < fora[2] && v[3] > fora[1] && v[1] < fora[3]; };
        vistas.forEach(function (o) { var v = o.v; if (!ve(v)) return; var mx = (v[2] - v[0]) * 0.02, my = (v[3] - v[1]) * 0.02, im = o.k >= 0 ? img['f' + o.k] : img.vis, r = [v[0] - mx, v[1] - my, v[2] + mx, v[3] + my]; g.globalAlpha = o.l > 1 ? dentro : baixo; if (g.globalAlpha > 0.004) mundo(im, o.s || cheioDe(im, r), r); if (o.k >= 0 && som > 0.004) escurece(r, som, o.k === 2); });
        // o mesmo bloco se repete pelo painel inteiro
        var k = img.cob.naturalWidth / 1.24, c, l;
        for (l = 4; l >= 1; l--) for (c = 0; c < 5; c++) { var R = [c * 0.56, l * 0.56, c * 0.56 + 0.56, l * 0.56 + 0.56]; if (!ve(R)) continue; var cc = c === 0 ? 1 : c > 2 ? 2 : c, ll = l < 2 ? 2 : l > 3 ? 3 : l; g.globalAlpha = l > 1 ? dentro : baixo; if (g.globalAlpha > 0.004) mundo(img.cob, [(cc * 0.56 - COB[0]) * k, (COB[3] - ll * 0.56 - 0.56) * k, 0.56 * k, 0.56 * k], R); }
        g.globalAlpha = 1;
      }
      marca(p);
      // textos
      var o = tr(p, 0.045, 0.10); poe(el.titulo, 1 - o, -o * (pe ? 14 : 60));
      var n = sai(tr(p, 0.965, 0.995)); poe(el.fecho, n, (1 - n) * 26);
    }
    function alvo() { return lim(-cena.getBoundingClientRect().top / Math.max(1, cena.offsetHeight - H)); }
    function laco(t) {
      var dt = Math.min(0.05, (t - antes) / 1000 || 0.016); antes = t; var a = alvo(); mostra += (a - mostra) * (1 - Math.pow(0.0006, dt)); if (Math.abs(a - mostra) < 0.0003) mostra = a; if (pronto) abre = Math.min(1, abre + dt / 5.5);
      desenha(mostra); if (visto && pronto && (mostra !== a || abre < 1)) requestAnimationFrame(laco); else rodando = false;
    }
    function acorda() { if (!rodando && visto) { rodando = true; antes = performance.now(); requestAnimationFrame(laco); } }
    modo(); monta(); mede(); mostra = alvo(); if (mostra > 0.02) abre = 1; if (document.readyState === 'complete') tudo(); else addEventListener('load', tudo);
    addEventListener('scroll', acorda, { passive: true }); addEventListener('resize', function () { mede(); desenha(mostra); acorda(); });
    new IntersectionObserver(function (l) { visto = l[0].isIntersecting && !document.hidden; if (!visto) { mostra = alvo(); desenha(mostra); } acorda(); }).observe(cena);
    document.addEventListener('visibilitychange', function () { visto = !document.hidden; acorda(); });
  }

  /* ---------- botão do celular ---------- */
  function topo() { var c = $('cena').getBoundingClientRect(), ps = parado || -c.top > (c.height - innerHeight) * 0.13; if (ps !== passou) { passou = ps; barra(); } var q = $('planta').getBoundingClientRect(), o = $('onde').getBoundingClientRect(); $('flutua').classList.toggle('on', c.bottom < innerHeight * 0.4 && (q.top > innerHeight * 0.6 || q.bottom < innerHeight * 0.3) && o.top > innerHeight * 0.8); }

  /* ---------- que parte da casa ---------- */
  function conte() {
    var C = { sala: ['a sala', 'p-sala', 'Projeto em 3D de sala com jantar', 'Projeto em 3D'], cozinha: ['a cozinha', 'p-cozinha', 'Projeto em 3D de cozinha branca em L', 'Projeto em 3D'], quarto: ['um quarto', 'p-quarto', 'Projeto em 3D de quarto com bancada de estudo', 'Projeto em 3D'], banheiro: ['um banheiro', 'p-banho', 'Banheiro com bancada de pedra e metais em cobre', 'Projeto de Carla Bigossi'], frente: ['a fachada', 'p-frente', 'Projeto em 3D de fachada com portão e brises', 'Projeto em 3D'], quintal: ['a área externa', 'p-quintal', 'Projeto em 3D de área externa à noite', 'Projeto em 3D'] };
    var bs = [].slice.call(document.querySelectorAll('#plantinha button')), sel = 'sala', foto = $('foto'), quem = $('quem'), vez = 0;
    function val(n) { return document.querySelector('input[name=' + n + ']:checked').value; }
    function escreve() {
      var a = C[sel][0], t = val('tipo'), n = quem.value.trim().replace(/[<>]/g, '');
      var m = 'Olá, Carla! Vi o seu site e quero ' + (t === 'nova' ? 'construir uma casa. A parte que mais me importa é ' + a.replace(/^um /, 'o ') : t === 'reforma' ? 'reformar ' + a : t === 'so' ? 'um projeto só para ' + a : 'um projeto para o meu comércio') + '. ' + (val('tem') === 'sim' ? 'Já tenho a planta' : 'Ainda não tenho a planta') + '. Podemos conversar?' + (n ? ' Meu nome é ' + n + '.' : '');
      $('mensagem').textContent = m; $('enviar').href = 'https://wa.me/5527992345019?text=' + encodeURIComponent(m);
    }
    function abre(c, ja) {
      sel = c; bs.forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.c === c); }); [].forEach.call(document.querySelectorAll('.cm'), function (x) { x.classList.toggle('on', x.dataset.c === c); }); escreve(); if (ja) return;
      var eu = ++vez, i = new Image(); i.src = './assets/' + C[c][1] + '.webp'; foto.classList.add('troca'); Promise.all([i.decode().catch(function () {}), new Promise(function (r) { setTimeout(r, 260); })]).then(function () { if (eu !== vez) return; foto.src = i.src; foto.alt = C[c][2]; $('foto-l').textContent = C[c][3]; foto.classList.remove('troca'); });
    }
    bs.forEach(function (b) { b.addEventListener('click', function () { abre(b.dataset.c); }); }); $('tipo').addEventListener('change', escreve); $('tem').addEventListener('change', escreve); quem.addEventListener('input', escreve); abre('sala', true);
  }

  cena(); conte(); if (parado) { passou = true; barra(); } topo(); addEventListener('scroll', topo, { passive: true }); addEventListener('resize', topo);
})();
