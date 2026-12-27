(function () {
  'use strict';
  var $ = function (i) { return document.getElementById(i); };
  var FONE = '5527998826576', mexe = document.documentElement.classList.contains('motion');
  var lim = function (v) { return v < 0 ? 0 : v > 1 ? 1 : v; }, tr = function (v, a, b) { return lim((v - a) / (b - a)); }, sua = function (t) { return t * t * (3 - 2 * t); }, mix = function (a, b, t) { return a + (b - a) * t; };

  /* menu */
  (function () {
    var b = $('menu'), g = $('gaveta');
    function abre(s) { b.setAttribute('aria-expanded', s); b.setAttribute('aria-label', s ? 'Fechar menu' : 'Abrir menu'); g.hidden = !s; }
    b.addEventListener('click', function () { abre(g.hidden); });
    g.addEventListener('click', function (e) { if (e.target.closest('a')) abre(false); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !g.hidden) { abre(false); b.focus(); } });
  })();

  /* câmera da maquete: projeção paralela, a mesma usada no cálculo das imagens (metros da maquete) */
  var AZ = -24, EL = 47, LG = 22.2, RAIO = Math.PI / 180, DIA = [230, 216, 204], NOITE = [23, 11, 24];
  function eixo(az, el) { var a = az * RAIO, e = el * RAIO, D = [-Math.sin(a) * Math.cos(e), -Math.sin(e), -Math.cos(a) * Math.cos(e)], R = [Math.cos(a), 0, -Math.sin(a)]; return { R: R, U: [R[1] * D[2] - R[2] * D[1], R[2] * D[0] - R[0] * D[2], R[0] * D[1] - R[1] * D[0]] }; }
  function proj(p, V, E) { var d = [p[0] - V[0], p[1] - V[1], p[2] - V[2]]; return [d[0] * E.R[0] + d[1] * E.R[1] + d[2] * E.R[2], d[0] * E.U[0] + d[1] * E.U[1] + d[2] * E.U[2]]; }
  var V0 = [0, .3, .2], E0 = eixo(AZ, EL), img = {}, espera = {};
  function pega(n, f) { if (!espera[n]) espera[n] = new Promise(function (ok, no) { var i = new Image(); i.onload = function () { var pronto = function (x) { img[n] = x || i; ok(); }; (window.createImageBitmap ? createImageBitmap(i) : i.decode()).then(function (x) { pronto(x); }, function () { pronto(); }); }; i.onerror = no; i.src = './assets/' + n + '.webp'; }); return espera[n].then(f || function () {}, function () {}); }
  /* c: x,y alvo em metros no plano da imagem; ax,ay ponto da tela; m pixels por metro */
  function fundo(g, c, w, h, n) { var q = LG * c.m, x = c.ax * w - (c.x + LG / 2) * c.m, y = c.ay * h - (LG * .4 - c.y) * c.m, d = img.dia || img['dia-p'];
    g.globalAlpha = 1; g.fillStyle = 'rgb(' + DIA.map(function (v, i) { return Math.round(mix(v, NOITE[i], n)); }) + ')'; g.fillRect(0, 0, w, h);
    if (n < 1 && d) g.drawImage(d, x, y, q, q * .8); if (n > 0 && img.noite) { g.globalAlpha = n; g.drawImage(img.noite, x, y, q, q * .8); g.globalAlpha = 1; } }

  /* cena */
  (function () {
    if (!mexe) return;
    var cena = $('inicio'), palco = $('palco'), cv = $('maquete'), g = cv.getContext('2d'), veu = $('veu'), planta = $('planta'), nota = $('nota'), f = [$('f1'), $('f2'), $('f3'), $('f4'), $('f5'), $('f0')], tr_ = planta.querySelectorAll('.t'), nar = planta.querySelector('.n');
    var W, H, D, alto, p = 0, roda = false, visto = true, N = 12, KS, sp = document.createElement('canvas'), sg = sp.getContext('2d');
    var alvoDe = function (x, z) { return proj([x, 0, z], V0, E0); };
    function mede() { W = palco.clientWidth; H = palco.clientHeight; D = Math.min(2, devicePixelRatio || 1); alto = W < H || W < 761; cv.width = Math.round(W * D); cv.height = Math.round(H * D);
      var k = function (p, x, z, ax, ay, larg) { var a = alvoDe(x, z); return { p: p, x: a[0], y: a[1], ax: ax, ay: ay, m: W / larg }; };
      var mx = Math.max(W / (H * 1.22), .1), geral = 20.6 * W / Math.min(W * .76, H * 1.30);
      KS = alto ? [k(0, 0, .6, .5, .272, 18.3 * W / H / .56), k(.17, .2, 4.4, .5, .40, 8.6), k(.27, .0, 1.6, .5, .42, 9), k(.40, -3.5, .1, .5, .38, 8.2), k(.47, -3.5, .1, .5, .38, 8.2), k(.61, 3.7, .0, .5, .38, 8.2), k(.67, 3.7, .0, .5, .38, 8.2), k(.77, 0, .3, .5, .36, 18.5), k(1, 0, 0, .5, .35, 16)]
        : [k(0, 0, .4, .695, .50, geral * 1.02), k(.17, .1, 4.0, .64, .54, geral * .52), k(.27, -.2, 1.4, .64, .52, geral * .52), k(.40, -3.4, .1, .66, .50, geral * .47), k(.47, -3.4, .1, .66, .50, geral * .47), k(.61, 3.7, .1, .66, .50, geral * .47), k(.67, 3.7, .1, .66, .50, geral * .47), k(.77, 0, .3, .69, .50, geral * 1.02), k(1, 0, 0, .5, .345, 15.6 * W / (H * .66))]; }
    function camera(p) { for (var i = 0; i < KS.length - 2 && p > KS[i + 1].p; i++); var a = KS[i], b = KS[i + 1], t = sua(tr(p, a.p, b.p)), o = {}; ['x', 'y', 'ax', 'ay'].forEach(function (k) { o[k] = mix(a[k], b[k], t); }); o.m = Math.exp(mix(Math.log(a.m), Math.log(b.m), t)); return o; }
    /* bichos: caminho em metros [x,z,giro] */
    var CAO = [[-1.3, 7.15, 0], [-.42, 7.1, 0], [-.34, 6.7, 90], [-.34, 1.3, 90], [-.85, .72, 135], [-1.2, .62, 180], [-3.0, .52, 180]], GATO = [[1.75, 7.0, 180], [.62, 7.0, 180], [.52, 6.6, 90], [.52, 1.4, 90], [.95, .75, 45], [1.2, .66, 0], [3.1, .5, 0]];
    [CAO, GATO].forEach(function (c) { var s = 0; c.forEach(function (q, i) { if (i) s += Math.hypot(q[0] - c[i - 1][0], q[1] - c[i - 1][1]); q[3] = s; }); });
    var SW = 254, SH = 224, SL = 254 / 118, NOM = { c: [0, 45, 90, 135, 180], g: [180, 135, 90, 45, 0] };
    function quadro(b, gi, ph) { var o = b === 'c' ? 0 : 23, l = NOM[b], n = 0; for (var i = 0; i < l.length; i++) { var q = l[i] % 90 ? 2 : 6; if (l[i] === gi) return o + n + Math.floor(ph * q) % q; n += q; } return o + n; }
    function bicho(c, b, s, passo, deita, lx, lz) {
      if (!img.bichos) return; var x, z, k, frente;
      if (deita) { k = (b === 'c' ? 22 : 45); x = lx; z = lz; } else { var P = b === 'c' ? CAO : GATO; s = Math.min(s, P[P.length - 1][3]); for (var i = 1; i < P.length - 1 && s > P[i][3]; i++); var a = P[i - 1], q = P[i], t = lim((s - a[3]) / (q[3] - a[3])); x = mix(a[0], q[0], t); z = mix(a[1], q[1], t); k = quadro(b, t > .5 ? q[2] : a[2], ((s / passo) % 1 + 1) % 1); }
      var e = proj([x, 0, z], V0, E0), m = c.m * D, px = c.ax * cv.width + (e[0] - c.x) * m, py = c.ay * cv.height - (e[1] - c.y) * m, z0 = mix(1.62, 1, sua(tr(p, .06, .34))) , w = SL * m * z0, h = w * SH / SW, oy = .32 * E0.U[1] * m * z0; var X = px - w / 2, Y = py - h / 2 - oy;
      if (X > cv.width || Y > cv.height || X + w < 0 || Y + h < 0) return; frente = z < 6.25 && z > 1.2;
      if (!frente || !img.mascara) { g.drawImage(img.bichos, k % 8 * SW, Math.floor(k / 8) * SH, SW, SH, X, Y, w, h); return; }
      var w1 = Math.ceil(w), h1 = Math.ceil(h); if (sp.width < w1 || sp.height < h1) { sp.width = Math.max(sp.width, w1); sp.height = Math.max(sp.height, h1); } sg.globalCompositeOperation = 'source-over'; sg.clearRect(0, 0, sp.width, sp.height); sg.drawImage(img.bichos, k % 8 * SW, Math.floor(k / 8) * SH, SW, SH, 0, 0, w1, h1);
      sg.globalCompositeOperation = 'destination-out'; var Q = LG * m; sg.drawImage(img.mascara, c.ax * cv.width - (c.x + LG / 2) * m - X, c.ay * cv.height - (LG * .4 - c.y) * m - Y, Q, Q * .8); g.drawImage(sp, 0, 0, w1, h1, X, Y, w1, h1);
    }
    function mostra(e, a, y, fim) { e.style.opacity = a.toFixed(3); e.style.visibility = a < .01 ? 'hidden' : 'visible'; e.style.transform = 'translate3d(0,' + (fim ? y.toFixed(1) + 'px' : 'calc(' + (alto ? '0%' : '-50%') + ' + ' + y.toFixed(1) + 'px)') + ',0)'; }
    function pinta() {
      var c = camera(p), nt = sua(tr(p, .40, .66)), gi = sua(tr(p, .775, .945)), c2 = { x: c.x, y: c.y, ax: c.ax, ay: c.ay, m: c.m * D };
      g.setTransform(1, 0, 0, 1, 0, 0); g.imageSmoothingQuality = 'high';
      var i = Math.round(gi * N), nm = i >= N ? 'topo' : 'g' + ('0' + i).slice(-2); if (gi > 0 && i > 0) { for (var d = 0; d < N && !img[nm]; d++) { i--; nm = i > 0 ? 'g' + ('0' + i).slice(-2) : ''; if (!nm) break; } } else nm = '';
      if (nm) { var t = i / N, az = AZ * (1 - t), el = EL + (90 - EL) * t, E = eixo(az, el), Vt = [0, .3 * (1 - t), .2 * (1 - t)], o = proj([0, 0, 0], Vt, E), q = img[nm], larg = 20.4 * c.m * D, al = larg * q.height / q.width; g.fillStyle = 'rgb(' + NOITE + ')'; g.fillRect(0, 0, cv.width, cv.height); g.drawImage(q, c.ax * cv.width - larg / 2 - o[0] * c.m * D, c.ay * cv.height - al / 2 + o[1] * c.m * D, larg, al); }
      else {
        fundo(g, c2, cv.width, cv.height, nt);
        var sc = sua(tr(p, .035, .16)) * 3.2 + tr(p, .16, .28) * 4.2 + tr(p, .28, .40) * 3.0, sg_ = sua(tr(p, .045, .17)) * 2.6 + tr(p, .17, .29) * 3.4 + tr(p, .47, .60) * 5; var dl = p > .405, gl = p > .605;
        var A = function () { bicho(c, 'c', sc, .51, dl, -3.62, .30); }, B = function () { bicho(c, 'g', sg_, .42, gl, 3.75, .30); }; B(); A();
      }
      var v = tr(p, .09, .14) * (1 - tr(p, .70, .76)); veu.style.opacity = v.toFixed(3);
      var a0 = tr(p, .135, .175) * (1 - tr(p, .285, .32)), a1 = 1 - tr(p, .05, .10), a2 = tr(p, .345, .40) * (1 - tr(p, .475, .52)), a3 = tr(p, .55, .60) * (1 - tr(p, .665, .70)), a4 = tr(p, .73, .765) * (1 - tr(p, .80, .835)), a5 = tr(p, .945, .985), L = tr(p, .925, .985);
      mostra(f[0], a1, -26 * (1 - a1)); mostra(f[1], a2, 30 * (p < .43 ? 1 - sua(a2) : a2 - 1)); mostra(f[2], a3, 30 * (p < .63 ? 1 - sua(a3) : a3 - 1)); mostra(f[3], a4, 30 * (p < .78 ? 1 - sua(a4) : a4 - 1)); mostra(f[4], a5, 26 * (1 - sua(a5)), true);
      mostra(f[5], a0, 30 * (p < .22 ? 1 - sua(a0) : a0 - 1));
      cv.style.opacity = (1 - .80 * sua(tr(p, .955, 1))).toFixed(3); palco.style.background = gi > 0 ? '#4A0A1C' : '';
      if (L > 0) { var e = .0424 * c.m; planta.style.opacity = 1; planta.style.transform = 'translate3d(' + (c.ax * W - 200 * e) + 'px,' + (c.ay * H - 200 * e) + 'px,0) scale(' + e + ')'; tr_.forEach(function (x, i) { x.style.strokeDashoffset = (1.01 * (1 - sua(tr(L, i * .09, .5 + i * .1)))).toFixed(4); x.style.visibility = L > i * .09 ? 'visible' : 'hidden'; }); nar.style.opacity = tr(L, .75, 1); } else planta.style.opacity = 0;
      nota.style.opacity = (1 - tr(p, .90, .94)).toFixed(2);
    }
    function alvo() { return lim((parseFloat(getComputedStyle(palco).top) - cena.getBoundingClientRect().top) / Math.max(1, cena.offsetHeight - H)); }
    function laco() { var a = alvo(); p += (a - p) * .15; if (Math.abs(a - p) < .0004) p = a; pinta(); if (visto && p !== a) requestAnimationFrame(laco); else roda = false; }
    function acorda() { if (!roda && visto) { roda = true; requestAnimationFrame(laco); } }
    window.addEventListener('scroll', acorda, { passive: true }); window.addEventListener('resize', function () { mede(); acorda(); });
    new IntersectionObserver(function (e) { visto = e[0].isIntersecting; acorda(); }).observe(palco);
    mede(); p = alvo();
    Promise.all([pega('dia-p'), pega('bichos'), pega('mascara')]).then(function () { pinta(); cv.classList.add('viva'); palco.querySelector('.base').style.visibility = 'hidden'; acorda(); return pega('dia'); }).then(function () { acorda(); return pega('noite'); }).then(function () { acorda(); var l = []; for (var i = 1; i < N; i++) l.push('g' + ('0' + i).slice(-2)); return Promise.all(l.map(function (n) { return pega(n, acorda); }).concat(pega('topo', acorda))); });
  })();

  /* cômodos: tocar acende o lugar e escreve a mensagem */
  (function () {
    var S = {
      emergencia: { c: [-3.7, 3.7], r: [-5.5, 2.3, -2.3, 5.5], d: 'Ligue e conte o que aconteceu. O hospital atende 24 horas, todos os dias.', m: 'Preciso de atendimento de emergência agora para {o}.' },
      consulta: { c: [-3.7, -3.7], r: [-5.5, -5.5, -2.3, -2.3], d: 'Para a rotina e para aquilo que você notou em casa e quer mostrar.', m: 'Quero marcar consulta ou vacina para {o}.' },
      exames: { c: [3.7, -3.7], r: [2.3, -5.5, 5.5, -2.3], d: 'Já tem exame antigo? Leve junto.', m: 'Quero saber sobre um exame para {o}.' },
      caes: { c: [-4.4, .1], r: [-6.9, -2.3, -2.6, 2.3], d: 'Os cães têm um ambiente só deles, com acompanhamento dia e noite.', m: 'Quero saber sobre a internação de cães, para {o}.', b: 'cachorro' },
      gatos: { c: [4.5, .1], r: [2.6, -2.3, 6.9, 2.3], d: 'Os gatos ficam em outro ambiente, sem cachorro por perto.', m: 'Quero saber sobre a internação de gatos, para {o}.', b: 'gato' },
      visita: { c: [3.8, 3.9], r: [2.3, 2.3, 5.5, 5.5], d: 'Um canto com poltronas para você ver quem ficou internado.', m: 'Quero saber os horários de visita para ver {o}.' },
      farmacia: { c: [0, -4.4], r: [-2.4, -6.3, 2.4, -2.5], d: 'A farmácia veterinária fica na recepção, para seguir o tratamento em casa.', m: 'Quero saber se vocês têm um remédio para {o}.' }
    };
    var caixa = $('mapa'), cv = $('planta2'), g = cv.getContext('2d'), pts = $('pontos'), W, H, D, C, atual = 'emergencia', luz = 1, m2 = document.createElement('canvas'), q2 = m2.getContext('2d'), dentro = false, bt = {};
    function tela(x, y, z) { var e = proj([x, y, z], V0, E0); return [C.ax * W + (e[0] - C.x) * C.m, C.ay * H - (e[1] - C.y) * C.m]; }
    function mede() { W = caixa.clientWidth; H = caixa.clientHeight; if (!W) return; D = Math.min(2, devicePixelRatio || 1); cv.width = Math.round(W * D); cv.height = Math.round(H * D); m2.width = cv.width; m2.height = cv.height; var a = proj([0, 0, 0], V0, E0), L = innerWidth < 1001 ? 16 : 16; C = { x: a[0], y: a[1], ax: .5, ay: .515, m: W / L }; Object.keys(S).forEach(function (k) { var t = tela(S[k].c[0], .3, S[k].c[1]); bt[k].style.left = t[0].toFixed(1) + 'px'; bt[k].style.top = t[1].toFixed(1) + 'px'; }); pinta(); }
    function casco(P) { P.sort(function (a, b) { return a[0] - b[0] || a[1] - b[1]; }); var c = function (o, a, b) { return (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]); }, l = [], u = []; P.forEach(function (p) { while (l.length > 1 && c(l[l.length - 2], l[l.length - 1], p) <= 0) l.pop(); l.push(p); }); P.reverse().forEach(function (p) { while (u.length > 1 && c(u[u.length - 2], u[u.length - 1], p) <= 0) u.pop(); u.push(p); }); return l.slice(0, -1).concat(u.slice(0, -1)); }
    function pinta() {
      if (!dentro || !W) return; var c = { x: C.x, y: C.y, ax: C.ax, ay: C.ay, m: C.m * D }, w = cv.width, h = cv.height; fundo(g, c, w, h, 1); if (!img.noite) return;
      g.fillStyle = 'rgba(23,11,24,.52)'; g.fillRect(0, 0, w, h);
      var r = S[atual].r, P = []; [[0, 1], [2, 1], [2, 3], [0, 3]].forEach(function (i) { [0, 1.34].forEach(function (y) { P.push(tela(r[i[0]], y, r[i[1]])); }); }); P = casco(P);
      q2.setTransform(1, 0, 0, 1, 0, 0); q2.globalCompositeOperation = 'source-over'; q2.clearRect(0, 0, w, h); q2.save(); q2.shadowColor = '#000'; q2.shadowBlur = 26 * D; q2.shadowOffsetX = 3 * w; q2.fillStyle = '#000'; q2.beginPath(); P.forEach(function (p, i) { q2[i ? 'lineTo' : 'moveTo'](p[0] * D - 3 * w, p[1] * D); }); q2.closePath(); q2.fill(); q2.fill(); q2.restore();
      q2.globalCompositeOperation = 'source-in'; fundoSo(q2, c, w, h); g.globalAlpha = luz; g.drawImage(m2, 0, 0); g.globalCompositeOperation = 'lighter'; g.globalAlpha = luz * .22; g.drawImage(m2, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
    }
    function fundoSo(q, c, w, h) { var L = LG * c.m; q.drawImage(img.noite, c.ax * w - (c.x + LG / 2) * c.m, c.ay * h - (LG * .4 - c.y) * c.m, L, L * .8); }
    function escreve() {
      var s = S[atual], b = document.querySelector('[name=bicho]:checked').value, n = $('nome').value.trim(), t = 'Olá! ' + s.m.replace('{o}', (b === 'gato' ? 'o meu gato' : 'o meu cachorro') + (n ? ', ' + n : '')); t = t.replace('vocês têm', 'vocês têm');
      $('saida-d').textContent = s.d; $('saida-m').textContent = t; $('b-zap').href = 'https://wa.me/' + FONE + '?text=' + encodeURIComponent(t); var u = atual === 'emergencia'; $('b-ligar').style.order = u ? 0 : 1; $('b-zap').className = 'btn ' + (u ? 'btn--linha' : 'btn--creme'); $('b-ligar').className = 'btn ' + (u ? 'btn--creme' : 'btn--linha');
    }
    function escolhe(k) { atual = k; if (S[k].b) document.querySelector('[name=bicho][value=' + S[k].b + ']').checked = true; document.querySelector('[name=sala][value=' + k + ']').checked = true; Object.keys(bt).forEach(function (x) { bt[x].setAttribute('aria-pressed', x === k); }); escreve(); if (!mexe) { luz = 1; pinta(); return; } var t0 = performance.now(); luz = 0; (function a(t) { var e = (t - t0) / 460; luz = e < .12 ? .8 : e < .22 ? .25 : e < .3 ? .9 : Math.min(1, .45 + e * .55); pinta(); if (e < 1) requestAnimationFrame(a); })(t0); }
    Object.keys(S).forEach(function (k) { var b = document.createElement('button'); b.type = 'button'; b.setAttribute('aria-label', document.querySelector('[name=sala][value=' + k + ']').nextSibling.textContent); b.setAttribute('aria-pressed', k === atual); b.addEventListener('click', function () { escolhe(k); }); pts.appendChild(b); bt[k] = b; });
    $('ficha').addEventListener('change', function (e) { if (e.target.name === 'sala') escolhe(e.target.value); else escreve(); }); $('nome').addEventListener('input', escreve);
    new IntersectionObserver(function (e) { if (e[0].isIntersecting && !dentro) { dentro = true; mede(); pega('noite', pinta); } }, { rootMargin: '500px' }).observe(caixa);
    window.addEventListener('resize', mede); mede(); escreve();
  })();

  /* barra do celular: aparece depois da cena */
  (function () { var b = $('barra'); new IntersectionObserver(function (e) { b.classList.toggle('sim', !e[0].isIntersecting && e[0].boundingClientRect.top < 0); }).observe($('inicio')); })();
})();
