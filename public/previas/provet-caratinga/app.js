(function () {
  'use strict';
  var $ = function (i) { return document.getElementById(i); };
  var FONE = '5533988338666';
  var mexe = document.documentElement.classList.contains('motion');
  var lim = function (v) { return v < 0 ? 0 : v > 1 ? 1 : v; };
  var tr = function (v, a, b) { return lim((v - a) / (b - a)); };
  var sua = function (t) { return t * t * (3 - 2 * t); };
  var mix = function (a, b, t) { return a + (b - a) * t; };

  /* menu */
  (function () {
    var b = $('menu'), g = $('gaveta');
    function abre(s) { b.setAttribute('aria-expanded', s); b.setAttribute('aria-label', s ? 'Fechar menu' : 'Abrir menu'); g.hidden = !s; }
    b.addEventListener('click', function () { abre(g.hidden); });
    g.addEventListener('click', function (e) { if (e.target.closest('a')) abre(false); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !g.hidden) { abre(false); b.focus(); } });
  })();

  /* cena: a medalha dá três meias-voltas; o balanço é um pêndulo de verdade */
  (function () {
    var cena = $('inicio'), palco = $('palco'), pende = $('pende'), cv = $('medalha');
    if (!mexe) return;
    var g = cv.getContext('2d'), q = [], ult = -1, W, H, U, larg, p = 0, roda = false, ang = 0, vel = 0, yAnt = scrollY, tAnt = 0, visto = true;
    var correia = $('correia'), corN = $('correia-n'), noite = $('noite'), luz = $('luz'), sombra = palco.querySelector('.sombra'), halo = palco.querySelector('.halo'), f = [$('f1'), $('f2'), $('f3'), $('f4')];
    function mede() { W = palco.clientWidth; H = palco.clientHeight; larg = matchMedia('(min-width: 761px) and (min-aspect-ratio: 1/1)').matches; U = pende.offsetWidth / 2.24; }
    function carrega(k) { var i = new Image(); i.src = './assets/m/' + (k % 12 ? 'm' + ('0' + k).slice(-2) : 'r' + k / 12) + '.webp'; return i.decode().then(function () { q[k] = i; ult = -1; acorda(); }, function () {}); }
    function tudo() { var a = [12, 24, 36], b = []; for (var k = 1; k < 36; k++) if (k % 12) (k % 3 === 0 ? a : b).push(k); Promise.all(a.map(carrega)).then(function () { b.forEach(carrega); }); }
    function desenha(k) {
      for (var d = 0; d < 36; d++) { if (q[k - d]) { k -= d; break; } if (q[k + d]) { k += d; break; } }
      if (!q[k] || k === ult) return;
      g.clearRect(0, 0, 672, 810); g.drawImage(q[k], 0, 0, 672, 810);
      if (ult < 0) pende.classList.add('viva'); ult = k;
    }
    function mostra(e, a, y) { e.style.opacity = a.toFixed(3); e.style.visibility = a < .01 ? 'hidden' : 'visible'; e.style.transform = 'translate3d(0,' + y.toFixed(1) + 'px,0)'; }
    function volta(p) { return sua(tr(p, .07, .26)) + sua(tr(p, .37, .56)) + sua(tr(p, .70, .88)); }
    function pinta() {
      desenha(Math.round(volta(p) * 12));
      var nt = sua(tr(p, .40, .54)) * (1 - sua(tr(p, .72, .86)));
      noite.style.opacity = nt.toFixed(3); corN.style.opacity = nt.toFixed(3); luz.style.opacity = nt.toFixed(3);
      var fim = sua(tr(p, .74, .95));
      correia.style.transform = 'translate3d(0,' + (-2.6 * U * sua(tr(p, .74, .90))).toFixed(1) + 'px,0)'; sombra.style.opacity = (.75 * (1 - tr(p, .72, .82)) * (1 - nt)).toFixed(3); halo.style.opacity = (1 - nt * .8).toFixed(3);
      var mx = W * (larg ? .53 : .38), cx = larg ? W * .49 : W * .40, my = 2.42 * U, cy = larg ? H * .47 : H * .29, e = larg ? 1.16 : 1.1;
      pende.style.transform = 'translate3d(' + mix(0, cx - mx, fim).toFixed(1) + 'px,' + mix(0, cy - my, fim).toFixed(1) + 'px,0) rotate(' + ang.toFixed(3) + 'deg) scale(' + mix(1, e, fim).toFixed(4) + ')';
      var a1 = 1 - tr(p, .05, .11), a2 = tr(p, .19, .25) * (1 - tr(p, .36, .41)), a3 = tr(p, .48, .54) * (1 - tr(p, .69, .73)), a4 = tr(p, .84, .92);
      mostra(f[0], a1, -30 * (1 - a1)); mostra(f[1], a2, p < .3 ? 34 * (1 - sua(a2)) : -26 * (1 - a2)); mostra(f[2], a3, p < .6 ? 34 * (1 - sua(a3)) : -26 * (1 - a3)); mostra(f[3], a4, 34 * (1 - sua(a4)));
    }
    function alvo() { return lim((palco.offsetTop ? 0 : 0) + (parseFloat(getComputedStyle(palco).top) - cena.getBoundingClientRect().top) / Math.max(1, cena.offsetHeight - H)); }
    function laco(t) {
      var dt = Math.min(.032, (t - tAnt) / 1000 || .016); tAnt = t;
      var a = alvo(), y = scrollY; vel += lim(Math.abs(y - yAnt) / 60) * (y > yAnt ? 1 : -1) * 9 * dt * 10 * (1 - tr(p, .74, .9)); yAnt = y;
      vel += (-30 * ang - 1.15 * vel) * dt; ang = Math.max(-9, Math.min(9, ang + vel * dt));
      p += (a - p) * .16; if (Math.abs(a - p) < .0005) p = a;
      pinta();
      if (visto && (p !== a || Math.abs(ang) > .04 || Math.abs(vel) > .15)) requestAnimationFrame(laco); else roda = false;
    }
    function acorda() { if (!roda && visto) { roda = true; tAnt = performance.now(); requestAnimationFrame(laco); } }
    mede(); p = alvo(); ang = 5;
    var r0 = pende.querySelector('img.medalha'); r0.decode().then(function () { q[0] = r0; acorda(); }, function () {});
    pinta(); acorda();
    if (document.readyState === 'complete') tudo(); else addEventListener('load', tudo);
    addEventListener('scroll', acorda, { passive: true });
    addEventListener('resize', function () { mede(); pinta(); acorda(); });
    pende.addEventListener('pointerdown', function (e) { var r = pende.getBoundingClientRect(); vel += e.clientX < r.left + r.width / 2 ? -34 : 34; acorda(); });
    if ('IntersectionObserver' in window) new IntersectionObserver(function (e) { visto = e[0].isIntersecting; $('barra').classList.toggle('on', !visto); acorda(); }).observe(cena);
  })();
  if (!mexe && 'IntersectionObserver' in window) new IntersectionObserver(function (e) { $('barra').classList.toggle('on', !e[0].isIntersecting); }).observe($('inicio'));

  /* gravador: letra cortada no latão, com lábio claro embaixo, sombra em cima e fundo pintado */
  (function () {
    var cv = $('gravura'), g = cv.getContext('2d'), N = cv.width, R = N / 2, campo = $('nome');
    var mask = document.createElement('canvas'), arte = document.createElement('canvas'), aux = document.createElement('canvas');
    [mask, arte, aux].forEach(function (c) { c.width = c.height = N; });
    var m = mask.getContext('2d'), a = arte.getContext('2d'), x = aux.getContext('2d');
    var tipo = 'cao', nome = '', cortes = [], fag = [], t0 = 0, de = 0, ativo = false, bx = [0, 0], by = 0, px = 0;
    function arco(t, r, corpo, esp) { m.save(); m.font = '800 ' + corpo + 'px Grandstander, sans-serif'; var w = t.split('').map(function (c) { return m.measureText(c).width + esp; }), s = w.reduce(function (p, c) { return p + c; }, 0), an = Math.PI / 2 + s / 2 / r; t.split('').forEach(function (c, i) { an -= w[i] / 2 / r; m.save(); m.rotate(an - Math.PI / 2); m.translate(0, r); m.textAlign = 'center'; m.fillText(c, 0, 0); m.restore(); an -= w[i] / 2 / r; }); m.restore(); }
    function icone() {
      m.save(); m.translate(0, -.47 * R); var s = .25 * R; m.scale(s, s); m.beginPath();
      if (tipo === 'cao') { m.lineCap = 'round'; m.lineWidth = .52; m.moveTo(-.75, 0); m.lineTo(.75, 0); m.stroke(); [[-1, -.32], [-1, .32], [1, -.32], [1, .32]].forEach(function (p) { m.beginPath(); m.arc(p[0], p[1], .42, 0, 7); m.fill(); }); }
      else if (tipo === 'gato') { m.moveTo(-1.35, 0); m.bezierCurveTo(-.8, -.9, .3, -.95, .85, -.1); m.lineTo(1.5, -.62); m.quadraticCurveTo(1.28, 0, 1.5, .62); m.lineTo(.85, .1); m.bezierCurveTo(.3, .95, -.8, .9, -1.35, 0); m.moveTo(-.68, -.18); m.arc(-.82, -.18, .14, 0, 7, true); m.fill('evenodd'); }
      else { [[-.78, -.12, .25, .36, -.5], [-.3, -.62, .26, .39, -.14], [.3, -.62, .26, .39, .14], [.78, -.12, .25, .36, .5]].forEach(function (e) { m.beginPath(); m.ellipse(e[0], e[1], e[2], e[3], e[4], 0, 7); m.fill(); }); m.beginPath(); m.moveTo(0, .02); m.bezierCurveTo(.38, .02, .78, .52, .62, .82); m.bezierCurveTo(.5, 1.05, .2, .88, 0, .88); m.bezierCurveTo(-.2, .88, -.5, 1.05, -.62, .82); m.bezierCurveTo(-.78, .52, -.38, .02, 0, .02); m.fill(); }
      m.restore();
    }
    function camada(cor, dx, dy) { x.globalCompositeOperation = 'source-over'; x.clearRect(0, 0, N, N); x.drawImage(mask, 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = cor; x.fillRect(0, 0, N, N); a.drawImage(aux, dx, dy); }
    function monta() {
      var t = nome || 'SEU BICHO';
      m.setTransform(1, 0, 0, 1, 0, 0); m.clearRect(0, 0, N, N); m.translate(R, R); m.fillStyle = m.strokeStyle = '#000';
      icone(); arco('PROVET 24H', .78 * R, .17 * R, 5);
      var c = .52 * R; m.textAlign = 'left'; m.font = '800 ' + c + 'px Grandstander, sans-serif'; var w = m.measureText(t).width; if (w > 1.5 * R) { c *= 1.5 * R / w; m.font = '800 ' + c + 'px Grandstander, sans-serif'; w = m.measureText(t).width; }
      by = .06 * R + c * .36; m.fillText(t, -w / 2, by); bx = [R - w / 2, R + w / 2]; by += R;
      cortes = []; for (var i = 0; i <= t.length; i++) cortes.push(bx[0] + m.measureText(t.slice(0, i)).width);
      a.setTransform(1, 0, 0, 1, 0, 0); a.globalCompositeOperation = 'source-over'; a.clearRect(0, 0, N, N);
      camada('rgba(255,243,196,.95)', 2.4, 3); camada('rgba(255,232,160,.6)', 3.6, 4.4); camada('rgba(58,38,6,.9)', -2, -2.6); camada('rgba(40,26,4,.45)', -3.2, -4);
      camada('#0E4A2C', 0, 0);
      // sombra que a borda faz dentro do corte
      x.globalCompositeOperation = 'source-over'; x.clearRect(0, 0, N, N); x.fillStyle = '#000'; x.fillRect(0, 0, N, N); x.globalCompositeOperation = 'destination-out'; x.drawImage(mask, 0, 0);
      var s = document.createElement('canvas'); s.width = s.height = N; var k = s.getContext('2d'); k.shadowColor = 'rgba(0,12,4,.95)'; k.shadowBlur = 9; k.shadowOffsetX = 5; k.shadowOffsetY = 7; k.drawImage(aux, 0, 0); k.globalCompositeOperation = 'destination-in'; k.shadowColor = 'transparent'; k.drawImage(mask, 0, 0); a.drawImage(s, 0, 0);
    }
    function quadro(t) {
      var e = mexe ? lim((t - t0) / Math.max(260, (bx[1] - de) * 1.7)) : 1; px = mix(de, bx[1] + 6, e);
      g.clearRect(0, 0, N, N); g.save(); g.beginPath(); g.rect(0, 0, N, R * .72); g.rect(0, by + 34, N, N); g.rect(0, R * .72, e < 1 ? px : N, N); g.clip(); g.drawImage(arte, 0, 0); g.restore();
      if (e < 1) { var hy = by - R * .15 + Math.sin(t / 26) * R * .15; for (var i = 0; i < 3; i++) fag.push([px, hy, (Math.random() - .2) * 7, -Math.random() * 7 - 1, 1]); var b = g.createRadialGradient(px, hy, 0, px, hy, 34); b.addColorStop(0, 'rgba(255,255,240,1)'); b.addColorStop(.25, 'rgba(255,214,120,.8)'); b.addColorStop(1, 'rgba(255,170,60,0)'); g.fillStyle = b; g.fillRect(px - 34, hy - 34, 68, 68); }
      g.lineCap = 'round'; fag = fag.filter(function (f) { f[0] += f[2]; f[1] += f[3]; f[3] += .55; f[4] -= .035; if (f[4] <= 0) return false; g.strokeStyle = 'rgba(255,' + (150 + 90 * f[4] | 0) + ',90,' + f[4].toFixed(2) + ')'; g.lineWidth = 2.4 * f[4]; g.beginPath(); g.moveTo(f[0], f[1]); g.lineTo(f[0] - f[2] * 1.6, f[1] - f[3] * 1.6); g.stroke(); return true; });
      if (e < 1 || fag.length) requestAnimationFrame(quadro); else ativo = false;
    }
    function grava(ini) { monta(); de = cortes[Math.min(ini || 0, cortes.length - 1)]; if (de >= bx[1]) de = bx[0] + (bx[1] - bx[0]) * .85; t0 = performance.now(); if (!mexe) { quadro(t0); return; } if (!ativo) { ativo = true; requestAnimationFrame(quadro); } }

    var BICHO = { cao: ['um cachorro', 'o meu cachorro'], gato: ['um gato', 'o meu gato'], outro: ['outro bicho', 'o meu bicho'] };
    var MOT = {
      agora: ['Não espere a resposta escrita. Ligue.', function (b) { return 'Olá! Preciso do plantão agora. É ' + b[0] + '.'; }],
      consulta: ['Conte a idade e o melhor dia.', function (b) { return 'Olá! Quero marcar consulta ou vacina para ' + b[1] + '.'; }],
      cirurgia: ['Se tiver exame, leve na conversa.', function (b) { return 'Olá! Quero conversar sobre uma cirurgia para ' + b[1] + '.'; }],
      banho: ['Diga o tamanho e o tipo de pelo.', function (b) { return 'Olá! Quero marcar banho e tosa para ' + b[1] + '.'; }],
      farmacia: ['Pergunte antes de sair de casa.', function (b) { return 'Olá! Quero saber da farmácia pet para ' + b[1] + '.'; }]
    };
    function escreve() {
      var k = document.querySelector('[name=motivo]:checked').value, n = campo.value.trim().replace(/\s+/g, ' '), t = MOT[k][1](BICHO[tipo]);
      if (n) t += ' O nome é ' + n.toLowerCase().replace(/(^|\s)\S/g, function (c) { return c.toUpperCase(); }) + '.';
      $('saida-d').textContent = MOT[k][0]; $('saida-m').textContent = t; $('b-zap').href = 'https://wa.me/' + FONE + '?text=' + encodeURIComponent(t); $('saida-b').classList.toggle('zap', k !== 'agora');
    }
    campo.addEventListener('input', function () { var v = campo.value.replace(/\s+/g, ' ').trimStart().toUpperCase(), i = 0; while (i < v.length && v[i] === nome[i]) i++; if (v.trim() !== nome.trim()) { var some = v.length < nome.length; nome = v; grava(some ? 99 : i); } escreve(); });
    document.querySelectorAll('[name=tipo]').forEach(function (r) { r.addEventListener('change', function () { tipo = r.value; grava(99); escreve(); }); });
    document.querySelectorAll('[name=motivo]').forEach(function (r) { r.addEventListener('change', escreve); });
    escreve();
    function pronto() { monta(); if (!mexe || !('IntersectionObserver' in window)) { grava(0); return; } var o = new IntersectionObserver(function (e) { if (e[0].isIntersecting) { o.disconnect(); grava(0); } }, { threshold: .35 }); o.observe($('placa')); }
    if (document.fonts && document.fonts.load) document.fonts.load('800 40px Grandstander', 'SEU BICHO').then(pronto, pronto); else pronto();
  })();
})();
