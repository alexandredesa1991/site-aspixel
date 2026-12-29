(function () {
  'use strict';
  var ZAP = 'https://wa.me/5528999220907', $ = function (s, r) { return (r || document).querySelector(s); }, $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
  var ola = 'Olá! Vi o site e quero marcar uma avaliação com a Dra. Eliciane.';
  $$('[data-zap]').forEach(function (a) { a.href = ZAP + '?text=' + encodeURIComponent(ola); a.target = '_blank'; a.rel = 'noopener'; });

  // menu do celular
  var bm = $('.menu'), gv = $('#gaveta');
  function menu(v) { gv.hidden = !v; bm.setAttribute('aria-expanded', v); bm.setAttribute('aria-label', v ? 'Fechar menu' : 'Abrir menu'); }
  bm.addEventListener('click', function () { menu(gv.hidden); });
  gv.addEventListener('click', function (e) { if (e.target.closest('a')) menu(false); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !gv.hidden) { menu(false); bm.focus(); } });

  // a bandeja escreve o recado
  var f = $('#plano'), rec = $('#recado'), env = $('#enviar'), nome = $('#nome');
  var assunto = { canal: 'O assunto é tratamento de canal.', implante: 'O assunto é implante.', protese: 'O assunto é prótese.', revisao: 'É uma revisão de rotina.', naosei: 'Ainda não sei qual é o tratamento.' };
  function escreve() {
    var p = $('[name=peca]:checked', f).value, h = $('[name=hora]:checked', f).value, n = nome.value.trim();
    var t = 'Olá! ' + (n ? 'Meu nome é ' + n + '. ' : '') + 'Quero marcar uma avaliação com a Dra. Eliciane. ' + assunto[p] + (h ? ' Prefiro ' + h + '.' : '');
    rec.textContent = t; env.href = ZAP + '?text=' + encodeURIComponent(t);
  }
  f.addEventListener('input', escreve); f.addEventListener('change', escreve);
  f.addEventListener('submit', function (e) { e.preventDefault(); env.click(); });
  $$('[data-peca]').forEach(function (a) { a.addEventListener('click', function () { var i = $('[name=peca][value=' + a.dataset.peca + ']', f); i.checked = true; escreve(); }); });
  escreve();

  if (!document.documentElement.classList.contains('anda')) return;

  // a sala escurece, a luz da orquídea atravessa e acha o implante. Um só laço de desenho, parado fora da tela
  var cena = $('.cena'), palco = $('.palco'), miolo = $('.miolo'), sala = $('.sala'), luz = $('.luz'), foto = $('.foto'), topo = $('.topo'), cv = $('#tela'), g = cv.getContext('2d'), f1 = $('.f1'), f2 = $('.f2'), f3 = $('.f3'), as = $('.assina'), a1 = $('.a1'), a2 = $('.a2');
  var W, H, D, cel, P, flor, alvo = 0, p = 0, vivo = false, laco = 0, antes = 0, hero = {};
  var N = 20, NF = 25, im = {};
  function carrega(n, arq, cb) { var i = new Image(); i.decoding = 'async'; i.src = './assets/' + arq + '.webp'; i.decode().then(function () { im[n] = i; if (cb) cb(); acorda(); }).catch(function () {}); }
  var cl = function (v) { return v < 0 ? 0 : v > 1 ? 1 : v; }, tr = function (a, b) { return cl((p - a) / (b - a)); }, sv = function (t) { return t * t * (3 - 2 * t); }, mi = function (a, b, t) { return a + (b - a) * t; };

  // raízes finas que nascem da rosca (sorteio fixo)
  var sem = 7; function rnd() { sem = (sem * 16807) % 2147483647; return sem / 2147483647; }
  var fios = [];
  (function () {
    for (var i = 0; i < 34; i++) {
      var lado = i % 2 ? 1 : -1, y = .35 + (i / 34) * 2.1, x = lado * (.43 - .05 * y), an = lado > 0 ? .05 + rnd() * .55 : Math.PI - .05 - rnd() * .55, L = [[x, y]], n = 26 + (rnd() * 22 | 0);
      cresce(L, x, y, an, n, lado, .11); fios.push({ L: L, a: rnd() * .3, w: 1.5 });
      for (var k = 0; k < 2; k++) { var q = 6 + (rnd() * (n - 12) | 0), b = [L[q].slice()]; cresce(b, L[q][0], L[q][1], an + (rnd() - .5) * 1.5, 12 + (rnd() * 14 | 0), lado, .085); fios.push({ L: b, a: .3 + q / n * .35, w: .8 }); }
    }
    function cresce(L, x, y, an, n, lado, s) { for (var j = 0; j < n; j++) { an += (rnd() - .5) * .52 + (lado > 0 ? 1 : -1) * .008; x += Math.cos(an) * s; y += Math.sin(an) * s * .8; if (y < .3 && Math.sin(an) < .1) { an += (lado > 0 ? 1 : -1) * .3; } if (y < .1) y = .1; L.push([x, y]); } }
  })();

  function medir() {
    W = miolo.clientWidth; H = miolo.clientHeight; cel = W < 900; D = Math.min(window.devicePixelRatio || 1, 2);
    cv.width = Math.round(W * D); cv.height = Math.round(H * D);
    if (cel) {
      hero = { x: W * .54, y: H * .36, u: Math.min(H * .215, W * .43), t: .2 };
      P = { x: W * .5, g1: Math.max(f2.offsetTop + f2.offsetHeight + 60, H * .4), u1: Math.min(H * .2, W * .42), g2: H * .7, u2: Math.min(H * .165, W * .31), g3: H * .47, u3: Math.min(H * .165, W * .265) };
    } else {
      var m = Math.min(H, W * .62);
      hero = { x: W * .73, y: H * .13, u: m * .335, t: .30 };
      P = { x: W * .70, g1: H * .32, u1: m * .26, g2: H * .66, u2: m * .245, g3: H * .455, u3: m * .178 };
    }
    // onde está a orquídea na tela (px da foto original: 130, 236)
    var fw = foto.clientWidth, fh = foto.clientHeight, pe = matchMedia('(max-width: 899px), (max-aspect-ratio: 1/1)').matches, s = pe ? Math.max(fw / 668, fh / 820) : Math.max(fw / 1700, fh / 720);
    flor = pe ? { x: (fw - 668 * s) * .28 + 124 * s, y: 198 * s, r: 128 * s } : { x: fw - 544 * s, y: 168 * s, r: 128 * s };
    var pw = cel ? W / 2 - P.u3 * .5 - 24 : Math.min(W * .3, 460), alt = pw * 124 / 480;
    as.style.setProperty('--pw', pw + 'px'); as.style.setProperty('--g', (P.u3 * .5 + (cel ? 8 : 26)) + 'px'); as.style.setProperty('--py', (P.g3 + P.u3 * 1.5 - alt / 2) + 'px');
    rolar(); p = alvo; antes = 0; pinta(); acorda();
  }
  function rolar() { var r = cena.getBoundingClientRect(); alvo = cl(-r.top / (cena.offsetHeight - palco.offsetHeight)); topo.classList.toggle('claro', alvo < .045); vivo = r.bottom > 0 && r.top < innerHeight; if (vivo) acorda(); else if (p !== alvo) { p = alvo; pinta(); } }
  function acorda() { if (!laco && vivo) laco = requestAnimationFrame(quadro); }

  // mistura dois quadros vizinhos sem fantasma nem salto
  var mix = document.createElement('canvas'), mg = mix.getContext('2d');
  function entre(F, cols, a, b, t, cw, ch, x, y, w, h) {
    if (mix.width !== Math.ceil(cw) || mix.height !== Math.ceil(ch)) { mix.width = Math.ceil(cw); mix.height = Math.ceil(ch); }
    mg.globalCompositeOperation = 'copy'; mg.globalAlpha = 1 - t; mg.drawImage(F, a % cols * cw, (a / cols | 0) * ch, cw, ch, 0, 0, cw, ch);
    if (t > 0) { mg.globalCompositeOperation = 'lighter'; mg.globalAlpha = t; mg.drawImage(F, b % cols * cw, (b / cols | 0) * ch, cw, ch, 0, 0, cw, ch); }
    g.drawImage(mix, 0, 0, cw, ch, x, y, w, h);
  }
  function implante(u, rot, al) {
    var w = 1.099 * u, h = 2.88 * u, x = -w / 2, y = -.09375 * h, r = ((rot % 1) + 1) % 1 * N, a = Math.floor(r) % N, G = im.giro, perto = Math.max(1 - r, r - (N - 1), 0);
    g.globalAlpha = al; if (G && perto < 1) entre(G, 10, a, (a + 1) % N, r - Math.floor(r), G.width / 10, G.height / 2, x, y, w, h);
    if (im.raiz && (perto > 0 || !G)) { g.globalAlpha = al * (G ? sv(perto) : 1); g.drawImage(im.raiz, x, y, w, h); }
    g.globalAlpha = 1;
  }
  // a luz que sai da flor passa pelo implante: ele aparece do lado dela para o outro, com um brilho na frente da luz
  var vela = document.createElement('canvas'), vg = vela.getContext('2d');
  function acende(x, y, u, ti, rot, k, al) {
    if (al <= 0) return;
    var bx = x - 1.8 * u, by = y - .7 * u, bw = 3.2 * u, bh = 3.8 * u, w = Math.ceil(bw * D), h = Math.ceil(bh * D), tela = g; if (vela.width !== w || vela.height !== h) { vela.width = w; vela.height = h; }
    vg.setTransform(1, 0, 0, 1, 0, 0); vg.globalCompositeOperation = 'source-over'; vg.clearRect(0, 0, w, h); vg.setTransform(D, 0, 0, D, -bx * D, -by * D);
    g = vg; vg.save(); vg.translate(x, y); vg.rotate(ti); implante(u, rot, 1); vg.restore(); g = tela;
    var dx = x - flor.x, dy = y + u - flor.y, n = Math.hypot(dx, dy) || 1, r = mi(n - 2.1 * u, n + 3.4 * u, sv(k)), z = 1.5 * u, r0 = Math.max(0, r - z), r1 = Math.max(1, r + z * .4), b = vg.createRadialGradient(flor.x, flor.y, 0, flor.x, flor.y, r1), m = r0 / r1;
    vg.globalCompositeOperation = 'source-atop'; b.addColorStop(m, 'rgba(255,238,228,0)'); b.addColorStop(m + (1 - m) * .5, 'rgba(255,238,228,' + .5 * (1 - sv(cl(k * 2 - 1))) + ')'); b.addColorStop(1, 'rgba(255,238,228,0)'); vg.fillStyle = b; vg.fillRect(bx, by, bw, bh);
    vg.globalCompositeOperation = 'destination-in'; b = vg.createRadialGradient(flor.x, flor.y, 0, flor.x, flor.y, r1); b.addColorStop(m, '#000'); b.addColorStop(m + (1 - m) * .5, 'rgba(0,0,0,.55)'); b.addColorStop(1, 'rgba(0,0,0,0)'); vg.fillStyle = b; vg.fillRect(bx, by, bw, bh);
    g.globalAlpha = al; g.drawImage(vela, bx, by, bw, bh); g.globalAlpha = 1;
  }
  function chao(gy, u, x) {
    if (gy > H + 60) return;
    var s = g.createLinearGradient(0, gy - u * .55, 0, gy); s.addColorStop(0, 'rgba(190,92,116,0)'); s.addColorStop(1, 'rgba(196,98,122,.55)'); g.fillStyle = s; g.fillRect(0, gy - u * .55, W, u * .55);
    var b = g.createLinearGradient(0, gy, 0, gy + H * .7); b.addColorStop(0, '#8a3a52'); b.addColorStop(.08, '#6a2339'); b.addColorStop(.5, '#431222'); b.addColorStop(1, '#2a0913'); g.fillStyle = b; g.fillRect(0, gy, W, H - gy + 2);
    g.fillStyle = 'rgba(255,214,220,.75)'; g.fillRect(0, gy, W, 1.6);
    var l = g.createRadialGradient(x, gy + u, 0, x, gy + u, u * 2.4); l.addColorStop(0, 'rgba(214,110,136,.38)'); l.addColorStop(1, 'rgba(214,110,136,0)'); g.fillStyle = l; g.fillRect(0, gy + 2, W, H - gy);
  }
  function raizes(u, c, al) {
    if (c <= 0) return; g.lineCap = 'round'; g.lineJoin = 'round';
    [1.5, .8].forEach(function (w) {
      g.beginPath();
      fios.forEach(function (o) { if (o.w !== w) return; var t = cl((c - o.a) / .62) * (o.L.length - 1), n = t | 0; if (t <= 0) return; g.moveTo(o.L[0][0] * u, o.L[0][1] * u); for (var j = 1; j <= n; j++) g.lineTo(o.L[j][0] * u, o.L[j][1] * u); if (n < o.L.length - 1) { var a = o.L[n], b = o.L[n + 1], k = t - n; g.lineTo(mi(a[0], b[0], k) * u, mi(a[1], b[1], k) * u); } });
      g.strokeStyle = 'rgba(247,200,208,' + (w > 1 ? .55 : .36) * al + ')'; g.lineWidth = w * (cel ? .8 : 1); g.stroke();
    });
  }

  function ambiente(q) {
    // a foto inteira escurece por multiplicação até o vinho; a doutora some na penumbra e a orquídea fica acesa por último
    var a = sv(cl((q - .012) / .098)), some = sv(cl((q - .044) / .05)), fim = sv(cl((q - .185) / .07));
    if (fim >= 1) sala.style.visibility = 'hidden'; else {
      var fecha = 1 - Math.pow(1 - a, 2), rx = flor.r * mi(4.6, .82, fecha), ry = flor.r * mi(4.6, 1.5, fecha), b = 1 - a, sp = [1, .96, .93], amb = [mi(.34, 1, b), mi(.11, 1, Math.pow(b, 1.2)), mi(.18, 1, Math.pow(b, 1.1))], passo = [1, .93, .75, .5, .25, .07, 0], onde = 'radial-gradient(' + rx.toFixed(1) + 'px ' + ry.toFixed(1) + 'px at ' + flor.x.toFixed(1) + 'px ' + flor.y.toFixed(1) + 'px,';
      var anel = function (cor) { return onde + passo.map(function (k, i) { return cor(k) + ' ' + (i / 6 * 100).toFixed(1) + '%'; }).join(',') + ')'; };
      sala.style.visibility = 'visible'; foto.style.transform = 'scale(' + (1 + .05 * sv(cl(q / .22))).toFixed(4) + ')';
      luz.style.background = a <= 0 ? 'none' : anel(function (k) { return 'rgb(' + sp.map(function (n, z) { return (mi(amb[z], n, k) * 255).toFixed(1); }).join(',') + ')'; });
      sala.style.webkitMaskImage = sala.style.maskImage = some <= 0 ? 'none' : anel(function (k) { return 'rgba(0,0,0,' + (mi(1 - some, 1, k) * (1 - fim)).toFixed(4) + ')'; });
    }
  }
  // o clarão sai da flor, atravessa e pousa no implante
  function clarao(q, x, y, u) {
    var f = sv(cl((q - .055) / .06)) * (1 - sv(cl((q - .27) / .16))); if (f <= 0) return;
    var k = sv(cl((q - .075) / .13)), cx = mi(flor.x, x, k), cy = mi(flor.y - 68, y, k) - Math.sin(k * Math.PI) * H * .05, r = mi(flor.r * 1.5, u * 2.5, k), l = g.createRadialGradient(cx, cy, 0, cx, cy, r);
    l.addColorStop(0, 'rgba(255,222,220,' + .30 * f + ')'); l.addColorStop(.35, 'rgba(240,170,184,' + .15 * f + ')'); l.addColorStop(1, 'rgba(200,100,126,0)'); g.fillStyle = l; g.fillRect(0, 0, W, H);
  }

  function pinta() {
    var q = p; ambiente(q); var guarda = p; p = q < .18 ? .05 : mi(.05, 1, (q - .18) / .82); cenaDoImplante(q); p = guarda;
  }
  function cenaDoImplante(q) {
    var d = sv(tr(.05, .34)), e = sv(tr(.50, .64)), z = sv(tr(.80, .93)), nasce = cl((q - .056) / .125);
    var x = mi(mi(hero.x, P.x, d), W * .5, z), u = mi(mi(mi(hero.u, P.u1, d), P.u2, e), P.u3, z);
    var gy = mi(mi(mi(H * 1.25, P.g1, sv(tr(.05, cel ? .32 : .25))), P.g2, e), P.g3, z);
    var y = mi(mi(mi(hero.y, P.g1, d), P.g2, e), P.g3, z), ti = hero.t * (1 - sv(tr(.05, .28)));
    var rot = 1 + sv(tr(.05, .37)) * 2;
    g.setTransform(D, 0, 0, D, 0, 0); g.clearRect(0, 0, W, H);
    clarao(q, x, y + u * .5, u);
    if (e > 0) { var cr = sv(tr(.56, .78)), hl = g.createRadialGradient(x, gy - u, 0, x, gy - u, u * 2.6); hl.addColorStop(0, 'rgba(255,205,212,' + .34 * cr + ')'); hl.addColorStop(1, 'rgba(255,205,212,0)'); g.fillStyle = hl; g.fillRect(0, 0, W, gy); }
    if (q > .18) chao(gy, u, x);
    g.save(); g.translate(x, gy); raizes(u, tr(.31, .84) * 1.3, mi(1, .5, z)); g.restore();
    if (nasce > 0 && nasce < 1) acende(x, y, u, ti, rot, nasce, sv(cl((q - .088) / .022))); else if (nasce >= 1) { g.save(); g.translate(x, y); g.rotate(ti); implante(u, rot, 1); g.restore(); }
    // sombra da gengiva sobre a rosca que já entrou
    if (d >= 1) { var s = g.createLinearGradient(0, gy, 0, gy + u * .5); s.addColorStop(0, 'rgba(60,12,28,' + .5 * tr(.34, .40) + ')'); s.addColorStop(1, 'rgba(60,12,28,0)'); g.save(); g.beginPath(); g.rect(x - u * .46, Math.max(gy, y + u * .16), u * .92, u * .5); g.clip(); g.fillStyle = s; g.fillRect(x - u, gy, u * 2, u * .5); g.restore(); }
    // a peça do meio desce e encaixa
    var c = tr(.38, .52), desce = (1 - (1 - Math.pow(1 - c, 2.2))) ;
    if (c > 0 && im.pilar && z < 1 && tr(.72, .73) < 1) {
      var ph = 2.2 * u, pw = ph * 340 / 586, py = y - desce * (y + ph * .6);
      g.save(); g.beginPath(); g.rect(x - u, -9, u * 2, y + 9); g.ellipse(x, y, u * .3, u * .0988, 0, 0, Math.PI); g.clip(); g.drawImage(im.pilar, x - pw / 2, py - ph * .4455, pw, ph); g.restore();
    }
    // o botão desce e abre
    var bq = tr(.52, .63), ab = sv(tr(.58, .84));
    if (bq > 0 && im.flor) {
      var F = im.flor, cw = F.width / 5, ch = F.height / 5, i = ab * (NF - 1), i0 = Math.floor(i), fh = 3 * u, fw = fh * cw / ch, fy = y - Math.pow(1 - bq, 2.2) * (y + fh * .4) - fh * .7067;
      entre(F, 5, i0, Math.min(NF - 1, i0 + 1), i - i0, cw, ch, x - fw / 2, fy, fw, fh);
    }
    var s1 = sv(cl((q - .012) / .075)); f1.style.opacity = 1 - s1; f1.style.transform = 'translate3d(0,' + -40 * s1 + 'px,0)'; f1.style.visibility = s1 >= 1 ? 'hidden' : 'visible';
    var i2 = cel ? sv(tr(.12, .20)) : sv(tr(.19, .27)), o2 = cel ? sv(tr(.36, .41)) : sv(tr(.49, .55)); f2.style.opacity = i2 * (1 - o2); f2.style.transform = 'translate3d(0,' + (30 * (1 - i2) - 30 * o2) + 'px,0)';
    var i3 = sv(tr(.60, .68)), o3 = sv(tr(.80, .86)); f3.style.opacity = i3 * (1 - o3); f3.style.transform = 'translate3d(0,' + (30 * (1 - i3) - 30 * o3) + 'px,0)';
    var fa = sv(tr(.86, .96)); as.style.opacity = fa; a1.style.transform = 'translate3d(' + 60 * (1 - fa) + 'px,0,0)'; a2.style.transform = 'translate3d(' + -60 * (1 - fa) + 'px,0,0)';
  }
  function quadro(t) {
    laco = 0; var dt = antes ? Math.min(.05, (t - antes) / 1000) : .016, dif = alvo - p; antes = t; p = Math.abs(dif) < .0002 ? alvo : p + dif * (1 - Math.exp(-dt * 6.5)); pinta();
    if (vivo && p !== alvo) laco = requestAnimationFrame(quadro); else antes = 0;
  }
  medir();
  function resto() { carrega('raiz', 'raiz'); carrega('giro', 'giro'); carrega('pilar', 'pilar'); carrega('flor', 'flor'); }
  if (document.readyState === 'complete') resto(); else addEventListener('load', resto);
  addEventListener('scroll', rolar, { passive: true });
  var tr0; addEventListener('resize', function () { clearTimeout(tr0); tr0 = setTimeout(medir, 120); });
  if (document.fonts) document.fonts.ready.then(medir);
})();
