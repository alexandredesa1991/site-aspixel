(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var raiz = document.documentElement, calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var zap = function (n, t) { return 'https://wa.me/55' + n + '?text=' + encodeURIComponent(t); };
  var lim = function (v, a, b) { return Math.max(a, Math.min(b, v)); };

  /* Um batimento em linha reta: serve ao recibo, à lista de serviços e, girado, à margem do papel */
  function batidas(w, meio, periodo, amp, orelha) {
    var d = 'M0 ' + meio, x = periodo * 0.35, u = Math.min(1, periodo / 150);
    var f = function (dx, dy) { x += dx * u; d += 'L' + x.toFixed(1) + ' ' + (meio - dy * amp).toFixed(1); };
    while (x < w - 60 * u) {
      d += 'L' + x.toFixed(1) + ' ' + meio;
      f(5, 5); f(5, 0); f(8, 0);
      if (orelha) { f(4, 30); f(12, 14); f(8, 14); f(12, 30); f(4, 0); } // duas orelhas de gato
      else { f(4, -7); f(8, 34); f(9, -24); f(6, 0); }
      f(12, 0); f(6, 9); f(7, 0);
      x += Math.max(10, periodo - 74 * u);
    }
    return d + 'L' + w + ' ' + meio;
  }

  /* 1. A hora de verdade em Vila Velha */
  function hora() {
    var h = $('h-hora'), f = $('h-frase'); if (!h) return;
    function por() {
      var t; try { t = new Intl.DateTimeFormat('pt-BR', { hour: '2-digit', minute: '2-digit', hourCycle: 'h23', timeZone: 'America/Sao_Paulo' }).format(new Date()); } catch (e) { return; }
      var n = +t.slice(0, 2);
      h.textContent = (n < 2 ? 'É ' : 'São ') + t + '.';
      f.textContent = n < 6 ? 'De madrugada, como agora, tem equipe de plantão.' : n < 12 ? 'De manhã, de tarde e de madrugada também.' : n < 18 ? 'E à noite continuamos aqui.' : 'E de madrugada continuamos aqui.';
      raiz.dataset.luz = n >= 6 && n < 18 ? 'dia' : 'noite';
      setTimeout(por, 60500 - Date.now() % 60000);
    }
    por();
  }

  /* 2. O monitor: um ponto de luz percorre o traçado e deixa o rastro */
  function monitor(aoBater) {
    var caixa = $('traco'), cv = $('fosforo'), linha = $('linha'); if (!caixa || !cv || !linha || !linha.getTotalLength || calmo) return null;
    var L = linha.getTotalLength(), N = 760, P = [], tempo = [0], cortes = [[0, 512, '.p1'], [512, 970, '.p2'], [970, 1240, '.p3']];
    for (var i = 0; i <= N; i++) { var q = linha.getPointAtLength(L * i / N); P.push([q.x, q.y]); if (i) tempo.push(tempo[i - 1] + Math.abs(q.x - P[i - 1][0]) + 0.34 * Math.hypot(q.x - P[i - 1][0], q.y - P[i - 1][1])); }
    var g = cv.getContext('2d'), peças = [], fim = N, esc = 1, dpr = 1, pico = [], t0 = 0, ult = -1;
    function medir() {
      dpr = Math.min(2, devicePixelRatio || 1); var b = caixa.getBoundingClientRect(); if (!b.width) return;
      cv.width = Math.round(b.width * dpr); cv.height = Math.round(b.height * dpr);
      peças = cortes.map(function (c) { var s = caixa.querySelector(c[2]), r = s.getBoundingClientRect(); return { a: c[0], b: c[1], x: r.left - b.left, y: r.top - b.top, k: r.width / (c[1] - c[0]), on: r.width > 2 }; });
      fim = N; if (!peças[2].on) while (P[fim][0] > 970) fim--;
      esc = peças[0].k; pico = []; for (var i = 2; i < fim; i++) if (P[i][1] < -39 && P[i][1] <= P[i - 1][1] && P[i][1] < P[i + 1][1] && [139, 587, 1043].some(function (v) { return Math.abs(v - P[i][0]) < 3; })) pico.push(i);
    }
    function ponto(i) { var p = P[i], z = p[0] < 512 ? peças[0] : p[0] < 970 ? peças[1] : peças[2]; return [z.x + (p[0] - z.a) * z.k, z.y + (p[1] + 82) * z.k, z]; }
    function quadro(t) {
      if (!t0) t0 = t; var total = tempo[fim], pos = ((t - t0) / 1000 * 330) % (total + 240), cab = 0;
      while (cab < fim && tempo[cab] < pos) cab++;
      g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, cv.width, cv.height); g.lineCap = g.lineJoin = 'round'; g.globalCompositeOperation = 'lighter';
      var grupo = 14, rastro = 560;
      for (var i = 0; i < cab; i += grupo) {
        var idade = pos - tempo[Math.min(cab, i + grupo)], f = 1 - idade / rastro; if (f <= 0) continue; f = f * f;
        var a = ponto(i); g.beginPath(); g.moveTo(a[0], a[1]);
        for (var j = i + 1; j <= Math.min(cab, i + grupo); j++) { var b = ponto(j); if (b[2] !== a[2]) { g.moveTo(b[0], b[1]); a = b; } else g.lineTo(b[0], b[1]); }
        g.strokeStyle = 'rgba(40,255,170,' + (0.2 * f).toFixed(3) + ')'; g.lineWidth = Math.max(9, 17 * esc); g.stroke();
        g.strokeStyle = 'rgba(190,255,228,' + (0.95 * f).toFixed(3) + ')'; g.lineWidth = Math.max(2.4, 4.4 * esc); g.stroke();
      }
      if (cab < fim) { var c = ponto(cab), r = 30 * Math.max(0.6, esc), gr = g.createRadialGradient(c[0], c[1], 0, c[0], c[1], r); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.16, 'rgba(190,255,225,.9)'); gr.addColorStop(0.4, 'rgba(60,255,175,.28)'); gr.addColorStop(1, 'rgba(60,255,175,0)'); g.fillStyle = gr; g.fillRect(c[0] - r, c[1] - r, 2 * r, 2 * r); }
      pico.forEach(function (k) { if (ult < k && cab >= k) aoBater(); }); ult = cab >= fim ? -1 : cab;
    }
    medir(); caixa.classList.add('viva');
    return { quadro: quadro, medir: medir, caixa: caixa };
  }

  /* 3. A cena: o monitor sobe, o papel sai da fenda e a caneta desce pela margem. Um laço só. */
  function cena() {
    var abre = $('inicio'), grupo = $('grupo'), fita = $('fita-in'), papel = $('papel'), margem = $('margem'), dentro = margem.querySelector('.margem__in'), svg = margem.querySelector('svg'), pena = margem.querySelector('i'), cor = document.querySelector('.marca .coracao');
    var mexe = !calmo, rodando = false, visivel = true, curso = 1, alt = 0, xs = [], y = 0;
    raiz.classList.toggle('motion', mexe);
    var mon = monitor(function () { cor.classList.remove('pulsa'); void cor.getBoundingClientRect(); cor.classList.add('pulsa'); });
    if (mon) mon.medir();

    function riscar() { // a linha da margem segue o ritmo de cada seção
      alt = papel.offsetHeight; var w = margem.clientWidth, m = w / 2, a = w / 84 * 0.95, d = 'M' + m + ' 0'; xs = [[0, m]];
      papel.querySelectorAll('[data-ritmo]').forEach(function (s) {
        var r = s.dataset.ritmo.split(','), h = s.offsetHeight, topo = s.offsetTop, traz = batidas(h, 0, +r[0], +r[1], s.dataset.orelhas);
        traz.replace(/[ML]([\d.-]+) ([\d.-]+)/g, function (_, p, q) { var yy = topo + +p, xx = m - +q * a; if (yy < xs[xs.length - 1][0]) return ''; xs.push([yy, xx]); d += 'L' + xx.toFixed(1) + ' ' + yy.toFixed(1); return ''; });
      });
      d += 'L' + m + ' ' + alt; xs.push([alt, m]);
      svg.setAttribute('viewBox', '0 0 ' + w + ' ' + alt); svg.innerHTML = '<path d="' + d + '"/>'; raiz.classList.add('tinta');
    }
    function medir() { curso = abre.offsetHeight - abre.firstElementChild.offsetHeight; if (mon) mon.medir(); riscar(); }
    function por() {
      if (!mexe) return;
      var r = abre.getBoundingClientRect(), p = lim((parseFloat(getComputedStyle(abre.firstElementChild).top) - r.top) / Math.max(1, curso), 0, 1), s = p * innerHeight * 0.62;
      grupo.style.transform = 'translate3d(0,' + (-s).toFixed(1) + 'px,0)';
      fita.style.transform = 'translate3d(0,' + (-(innerHeight * 0.62) + s).toFixed(1) + 'px,0)';
      var q = papel.getBoundingClientRect(), ponta = lim(innerHeight * 0.66 - q.top, 0, alt); y += (ponta - y) * 0.22; if (Math.abs(ponta - y) < 0.6) y = ponta;
      margem.style.transform = 'translate3d(0,' + (y - alt).toFixed(1) + 'px,0)'; dentro.style.transform = 'translate3d(0,' + (alt - y).toFixed(1) + 'px,0)';
      var i = 1, j = xs.length - 1; while (i < j) { var k = (i + j) >> 1; if (xs[k][0] < y) i = k + 1; else j = k; }
      var A = xs[i - 1], B = xs[i], t = B[0] > A[0] ? (y - A[0]) / (B[0] - A[0]) : 1; pena.style.transform = 'translate3d(' + (A[1] + (B[1] - A[1]) * t).toFixed(1) + 'px,' + (alt - 9).toFixed(1) + 'px,0)';
      return y !== ponta;
    }
    function laco(t) { var falta = por(); if (mon && visivel) mon.quadro(t); if ((mon && visivel) || falta) requestAnimationFrame(laco); else rodando = false; }
    function acordar() { if (!rodando && mexe) { rodando = true; requestAnimationFrame(laco); } }
    medir(); acordar();
    if (mon) new IntersectionObserver(function (e) { visivel = e[0].isIntersecting; acordar(); }).observe(mon.caixa);
    addEventListener('scroll', acordar, { passive: true });
    var larg = innerWidth; addEventListener('resize', function () { if (innerWidth !== larg || !('ontouchstart' in window)) { larg = innerWidth; medir(); } acordar(); });
    if (document.fonts) document.fonts.ready.then(function () { medir(); acordar(); }); addEventListener('load', function () { medir(); acordar(); });
    new ResizeObserver(function () { if (papel.offsetHeight !== alt) { riscar(); acordar(); } }).observe(papel);
  }

  /* 4. O que está acontecendo? Cada resposta tem número, ritmo e mensagem */
  var CASOS = {
    urgente: { t: 'Ligue agora ou venha direto.', p: 'Tem equipe de plantão neste momento, na Rodovia do Sol, 44.', r: [78, 1.15], n: '27988152225', m: 'Olá! Preciso do plantão agora.', liga: 1 },
    consulta: { t: 'Vamos marcar a consulta.', p: 'Escolha quem vem e mande a mensagem pronta.', r: [170, 0.8], n: '27997072225', m: 'Olá! Vim pelo site e quero marcar uma consulta para {q}.', c: 1 },
    gato: { t: 'Gato tem ala própria.', p: 'Há especialistas em felinos e internação só para eles.', r: [150, 0.9], n: '27997072225', m: 'Olá! Vim pelo site e quero marcar um atendimento para o meu gato.', c: 2, o: 1 },
    vacina: { t: 'Vacina em dia, coração calmo.', p: 'Conte quem vem e pergunte o melhor horário.', r: [290, 0.55], n: '27997072225', m: 'Olá! Vim pelo site e quero saber sobre vacina para {q}.', c: 1 },
    castracao: { t: 'Tire as dúvidas antes de marcar.', p: 'A equipe explica como funciona a castração.', r: [210, 0.7], n: '27997072225', m: 'Olá! Vim pelo site e quero saber sobre castração para {q}.', c: 1 },
    curso: { t: 'Sua turma começa por aqui.', p: 'O curso de auxiliar veterinário tem um número só dele.', r: [130, 0.85], n: '27995702225', m: 'Olá! Vim pelo site e quero saber sobre o curso de auxiliar veterinário.' }
  };
  function falar() {
    var atual = 'urgente', quem = 'cachorro', nome = $('pet');
    function grupo(cx, ao) {
      var bs = [].slice.call(cx.children);
      function marca(b, foco) { bs.forEach(function (x) { x.setAttribute('aria-checked', x === b); x.tabIndex = x === b ? 0 : -1; }); if (foco) b.focus(); ao(b); }
      bs.forEach(function (b, i) { b.tabIndex = i ? -1 : 0; b.addEventListener('click', function () { marca(b); }); b.addEventListener('keydown', function (e) { var s = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]; if (s) { e.preventDefault(); marca(bs[(i + s + bs.length) % bs.length], true); } }); });
    }
    function escrever() {
      var c = CASOS[atual], n = nome.value.trim(), txt = c.m.replace('{q}', 'o meu ' + quem); if (c.c && n) txt += ' O nome é ' + n + '.';
      $('saida-t').textContent = c.t; $('saida-p').textContent = c.p; $('saida-r').setAttribute('d', batidas(600, 52, c.r[0], c.r[1] * 1.15, c.o));
      $('saida-c').hidden = !c.c; $('quem').hidden = c.c !== 1; $('quem').style.display = c.c === 1 ? '' : 'none';
      $('saida-m').hidden = !!c.liga; $('saida-m').textContent = txt; $('b1').hidden = !c.liga;
      $('b2').href = zap(c.n, txt); $('b2').textContent = c.liga ? 'WhatsApp do plantão' : 'Enviar para (27) ' + c.n.slice(2, 7) + '-' + c.n.slice(7);
    }
    function animar() { if (!calmo && $('saida-r').animate) $('saida-r').animate([{ strokeDasharray: 1600, strokeDashoffset: 1600 }, { strokeDasharray: 1600, strokeDashoffset: 0 }], { duration: 900, easing: 'ease-out' }); }
    grupo($('chaves'), function (b) { atual = b.dataset.k; escrever(); animar(); if (innerWidth <= 760) { var r = $('saida').getBoundingClientRect(); if (r.top > innerHeight * 0.55) scrollBy({ top: r.top - innerHeight * 0.3, behavior: calmo ? 'auto' : 'smooth' }); } });
    grupo($('quem'), function (b) { quem = b.dataset.q; escrever(); });
    nome.addEventListener('input', escrever); escrever();
  }
  function ritmos() { document.querySelectorAll('.ritmos li').forEach(function (l) { var s = l.querySelector('svg'), w = Math.max(60, s.clientWidth), h = s.clientHeight; s.setAttribute('viewBox', '0 0 ' + w + ' ' + h); s.firstElementChild.setAttribute('d', batidas(w, h * 0.62, Math.min(+l.dataset.p, w * 0.7), l.dataset.a * (h / 62))); }); }

  function menu() {
    var b = $('menu'), g = $('gaveta'), abre = function (v) { b.setAttribute('aria-expanded', v); b.setAttribute('aria-label', v ? 'Fechar menu' : 'Abrir menu'); g.hidden = !v; };
    b.addEventListener('click', function () { abre(g.hidden); }); g.addEventListener('click', function (e) { if (e.target.closest('a')) abre(false); });
    addEventListener('keydown', function (e) { if (e.key === 'Escape' && !g.hidden) { abre(false); b.focus(); } });
    new IntersectionObserver(function (e) { $('barra').classList.toggle('vem', !e[0].isIntersecting && e[0].boundingClientRect.top < 0); }).observe(document.querySelector('.teclas'));
  }
  hora(); menu(); falar(); ritmos(); cena(); addEventListener('resize', ritmos); if (document.fonts) document.fonts.ready.then(ritmos);
})();
