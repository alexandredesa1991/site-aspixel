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

  // a cena: um só laço de desenho, parado fora da tela
  var cena = $('.cena'), palco = $('.palco'), cv = $('#tela'), g = cv.getContext('2d'), f1 = $('.f1'), f2 = $('.f2'), f3 = $('.f3'), as = $('.assina'), a1 = $('.a1'), a2 = $('.a2');
  var W, H, D, cel, P, alvo = 0, p = 0, vivo = false, laco = 0, abre = null, hero = {};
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
    W = palco.clientWidth; H = palco.clientHeight; cel = W < 900; D = Math.min(window.devicePixelRatio || 1, 2);
    cv.width = Math.round(W * D); cv.height = Math.round(H * D);
    if (cel) {
      var fim = f1.offsetTop + f1.offsetHeight;
      hero = { x: W * .56, y: Math.max(fim + 26, H * .5), u: Math.min(H * .235, W * .47), t: .24 };
      P = { x: W * .5, g1: Math.max(f2.offsetTop + f2.offsetHeight + 60, H * .4), u1: Math.min(H * .2, W * .42), g2: H * .7, u2: Math.min(H * .165, W * .31), g3: H * .47, u3: Math.min(H * .165, W * .265) };
    } else {
      var m = Math.min(H, W * .62);
      hero = { x: W * .73, y: H * .13, u: m * .335, t: .30 };
      P = { x: W * .70, g1: H * .32, u1: m * .26, g2: H * .66, u2: m * .245, g3: H * .455, u3: m * .178 };
    }
    var pw = cel ? W / 2 - P.u3 * .5 - 24 : Math.min(W * .3, 460), alt = pw * 124 / 480;
    as.style.setProperty('--pw', pw + 'px'); as.style.setProperty('--g', (P.u3 * .5 + (cel ? 8 : 26)) + 'px'); as.style.setProperty('--py', (P.g3 + P.u3 * 1.5 - alt / 2) + 'px');
    rolar(); p = alvo; acorda();
  }
  function rolar() { var r = cena.getBoundingClientRect(); alvo = cl((68 - r.top) / (cena.offsetHeight - H)); vivo = r.bottom > 0 && r.top < innerHeight; if (vivo) acorda(); }
  function acorda() { if (!laco && vivo) laco = requestAnimationFrame(quadro); }

  function implante(u, rot) {
    var w = 1.099 * u, h = 2.88 * u, x = -w / 2, y = -.09375 * h, r = (((rot % 1) + 1) % 1 * N + (abre === null ? .5 : 0)) % N, a = Math.floor(r) % N, b = (a + 1) % N, t = r - Math.floor(r);
    var G = im.giro; if (!G || (a === 0 && (abre === null || t < .02))) { if (im.raiz) g.drawImage(im.raiz, x, y, w, h); return; }
    var cw = G.width / 10, ch = G.height / 2;
    g.drawImage(G, a % 10 * cw, (a / 10 | 0) * ch, cw, ch, x, y, w, h);
    if (abre !== null && t > .02) { g.globalAlpha = t; g.drawImage(G, b % 10 * cw, (b / 10 | 0) * ch, cw, ch, x, y, w, h); g.globalAlpha = 1; }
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

  function pinta(agora) {
    var d = sv(tr(.02, .34)), e = sv(tr(.50, .64)), z = sv(tr(.80, .93));
    var x = mi(mi(hero.x, P.x, d), W * .5, z), u = mi(mi(mi(hero.u, P.u1, d), P.u2, e), P.u3, z);
    var gy = mi(mi(mi(H * 1.25, P.g1, sv(tr(.03, .30))), P.g2, e), P.g3, z);
    var y = mi(mi(mi(hero.y, P.g1, d), P.g2, e), P.g3, z), ti = hero.t * (1 - sv(tr(.02, .22)));
    var gira = 0; if (abre !== null) { var k = cl((agora - abre) / 1900); gira = -(1 - Math.pow(1 - k, 3)); if (k >= 1) abre = null; }
    var rot = gira + sv(tr(0, .37)) * 3;
    g.setTransform(D, 0, 0, D, 0, 0); g.clearRect(0, 0, W, H);
    if (e > 0) { var cr = sv(tr(.56, .78)), hl = g.createRadialGradient(x, gy - u, 0, x, gy - u, u * 2.6); hl.addColorStop(0, 'rgba(255,205,212,' + .34 * cr + ')'); hl.addColorStop(1, 'rgba(255,205,212,0)'); g.fillStyle = hl; g.fillRect(0, 0, W, gy); }
    chao(gy, u, x);
    g.save(); g.translate(x, gy); raizes(u, tr(.31, .84) * 1.3, mi(1, .5, z)); g.restore();
    g.save(); g.translate(x, y); g.rotate(ti); implante(u, rot);
    // sombra da gengiva sobre a rosca que já entrou
    g.restore();
    if (d >= 1) { var s = g.createLinearGradient(0, gy, 0, gy + u * .5); s.addColorStop(0, 'rgba(60,12,28,' + .5 * tr(.34, .40) + ')'); s.addColorStop(1, 'rgba(60,12,28,0)'); g.save(); g.beginPath(); g.rect(x - u * .46, Math.max(gy, y + u * .16), u * .92, u * .5); g.clip(); g.fillStyle = s; g.fillRect(x - u, gy, u * 2, u * .5); g.restore(); }
    // a peça do meio desce e encaixa
    var c = tr(.38, .52), desce = (1 - (1 - Math.pow(1 - c, 2.2))) ;
    if (c > 0 && im.pilar && z < 1 && tr(.72, .73) < 1) {
      var ph = 2.2 * u, pw = ph * 340 / 586, py = y - desce * (y + ph * .6);
      g.save(); g.beginPath(); g.rect(x - u, -9, u * 2, y + 9); g.ellipse(x, y, u * .3, u * .0988, 0, 0, Math.PI); g.clip(); g.drawImage(im.pilar, x - pw / 2, py - ph * .4455, pw, ph); g.restore();
    }
    // o botão desce e abre
    var bq = tr(.52, .63), ab = tr(.60, .82);
    if (bq > 0 && im.flor) {
      var F = im.flor, cw = F.width / 5, ch = F.height / 5, i = Math.round(ab * (NF - 1)), fh = 3 * u, fw = fh * cw / ch, fy = y - Math.pow(1 - bq, 2.2) * (y + fh * .4) - fh * .7067;
      g.drawImage(F, i % 5 * cw, (i / 5 | 0) * ch, cw, ch, x - fw / 2, fy, fw, fh);
    }
    var s1 = sv(tr(.03, .14)); f1.style.opacity = 1 - s1; f1.style.transform = 'translate3d(0,' + -40 * s1 + 'px,0)'; f1.style.visibility = s1 >= 1 ? 'hidden' : 'visible';
    var i2 = cel ? sv(tr(.15, .23)) : sv(tr(.20, .30)), o2 = cel ? sv(tr(.36, .41)) : sv(tr(.49, .55)); f2.style.opacity = i2 * (1 - o2); f2.style.transform = 'translate3d(0,' + (30 * (1 - i2) - 30 * o2) + 'px,0)';
    var i3 = sv(tr(.60, .68)), o3 = sv(tr(.80, .86)); f3.style.opacity = i3 * (1 - o3); f3.style.transform = 'translate3d(0,' + (30 * (1 - i3) - 30 * o3) + 'px,0)';
    var fa = sv(tr(.86, .96)); as.style.opacity = fa; a1.style.transform = 'translate3d(' + 60 * (1 - fa) + 'px,0,0)'; a2.style.transform = 'translate3d(' + -60 * (1 - fa) + 'px,0,0)';
  }
  function quadro(t) {
    laco = 0; var dif = alvo - p; p = Math.abs(dif) < .0004 ? alvo : p + dif * .2; pinta(t);
    if (vivo && (p !== alvo || abre !== null)) laco = requestAnimationFrame(quadro);
  }
  medir(); carrega('raiz', 'raiz');
  function resto() { carrega('giro', 'giro', function () { if (p < .02) abre = performance.now(); }); carrega('pilar', 'pilar'); carrega('flor', 'flor'); }
  if (document.readyState === 'complete') resto(); else addEventListener('load', resto);
  addEventListener('scroll', rolar, { passive: true });
  var tr0; addEventListener('resize', function () { clearTimeout(tr0); tr0 = setTimeout(medir, 120); });
  if (document.fonts) document.fonts.ready.then(medir);
})();
