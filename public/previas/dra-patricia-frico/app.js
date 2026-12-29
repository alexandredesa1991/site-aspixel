(function () {
  'use strict';
  const FONE = { 'Vila Velha': '5527999454242', 'São Paulo': '5511955504242' };
  const parado = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = function (id) { return document.getElementById(id); };
  const limitar = function (v) { return Math.max(0, Math.min(1, v)); };
  const trecho = function (v, a, b) { return limitar((v - a) / (b - a)); };
  const entre = function (a, b, t) { return a + (b - a) * t; };
  const suave = function (t) { return t * t * (3 - 2 * t); };

  /* Menu e topo */
  function menu() {
    const topo = $('cabecalho'), b = $('menu-btn'), g = $('gaveta'), cena = $('cena');
    function abrir(sim) { b.setAttribute('aria-expanded', sim ? 'true' : 'false'); b.setAttribute('aria-label', sim ? 'Fechar menu' : 'Abrir menu'); g.hidden = !sim; }
    b.addEventListener('click', function () { abrir(g.hidden); });
    g.querySelectorAll('a').forEach(function (a) { a.addEventListener('click', function () { abrir(false); }); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !g.hidden) { abrir(false); b.focus(); } });
    new IntersectionObserver(function (e) { if (parado || !e[0].isIntersecting) topo.classList.toggle('firme', !e[0].isIntersecting); }, { rootMargin: '-80px 0px 0px 0px' }).observe(cena);
  }

  /* Anel que gira para escolher o assunto e montar a mensagem */
  const ASSUNTOS = { rosto: ['Rosto', ' sobre rosto'], emagrecer: ['Depois de emagrecer', ' sobre o que mudou depois de emagrecer'], gluteos: ['Glúteos', ' sobre glúteos'], pele: ['Consulta de pele', ' de pele'], naosei: ['Ainda não sei', '. Ainda não sei qual tratamento faz sentido e quero uma avaliação'] };
  function monta() {
    const form = $('monta'), botao = $('botao'), luz = $('botao-luz'), nome = $('nome'), ops = Array.from(form.elements.assunto);
    let ang = 0;
    function mudar() {
      const a = ASSUNTOS[form.elements.assunto.value], cidade = form.elements.cidade.value, n = nome.value.trim();
      const alvo = ops.findIndex(function (o) { return o.checked; }) * 72, d = ((alvo - ang) % 360 + 540) % 360 - 180; ang += d;
      luz.style.transform = 'rotate(' + ang + 'deg)'; $('botao-centro').textContent = a[0];
      const t = 'Olá! Vi o site da Dra. Patrícia Friço e quero agendar uma consulta' + (a[1].charAt(0) === '.' ? ' em ' + cidade + a[1] : a[1] + ' em ' + cidade) + '.' + (n ? ' Meu nome é ' + n + '.' : '');
      $('recado').textContent = t; $('enviar').href = 'https://wa.me/' + FONE[cidade] + '?text=' + encodeURIComponent(t);
    }
    function escolher(i) { ops[(i + 5) % 5].checked = true; mudar(); }
    form.addEventListener('input', mudar);
    function apontar(e) { const r = botao.getBoundingClientRect(), x = e.clientX - r.left - r.width / 2, y = e.clientY - r.top - r.height / 2; if (Math.hypot(x, y) < r.width * .16) return; escolher(Math.round((Math.atan2(y, x) * 180 / Math.PI - 90 + 360) % 360 / 72) % 5); }
    let preso = false;
    botao.addEventListener('pointerdown', function (e) { preso = true; if (e.pointerType === 'mouse') botao.setPointerCapture(e.pointerId); apontar(e); });
    botao.addEventListener('pointermove', function (e) { if (preso) apontar(e); });
    ['pointerup', 'pointercancel'].forEach(function (t) { botao.addEventListener(t, function () { preso = false; }); });
    document.querySelectorAll('[data-assunto]').forEach(function (l) { l.addEventListener('click', function () { const i = ops.findIndex(function (o) { return o.value === l.dataset.assunto; }); if (i >= 0) escolher(i); }); });
    mudar();
  }

  /* Cena: o anel sai da cintura dela, abre em mostrador, dá a volta e fica atrás dela como marca */
  function cena() {
    const topo = $('cabecalho'), cena = $('cena'), palco = $('palco'), tela = $('anel'), foto = $('foto'), ela = $('foto-ela'), abre = $('abre'), conta = $('conta'), graus = $('graus'), assina = $('assina'), arco = $('arco');
    const itens = Array.from($('voltas').children), ctx = tela.getContext('2d'), mascara = new Image();
    let W, H, largo, F, textos, P, mostrado = 0, rodando = false, entrada = 0, visivel = true, ultimo = -1, comecou = 0;
    if (parado) return;
    document.documentElement.classList.add('motion');

    function medir() {
      W = palco.clientWidth; H = palco.clientHeight; largo = W >= 820 && (W > 1120 || W > H);
      const d = Math.min(2, window.devicePixelRatio || 1); tela.width = Math.round(W * d); tela.height = Math.round(H * d); ctx.setTransform(d, 0, 0, d, 0, 0);
      const r = foto.getBoundingClientRect(), p = palco.getBoundingClientRect(); F = { x: r.left - p.left, y: r.top - p.top, w: r.width, h: r.height, s: r.width / 1080 };
      const s = F.s, R1 = Math.min((largo ? 520 : 330) * s, W - (F.x + 478 * s) - 8), R2 = Math.min(W * .47, H * .4), R3 = largo ? Math.min(440 * s, H * .4) : Math.min(R2, 400 * s);
      P = {
        a: { cx: F.x + 478 * s, cy: F.y + (largo ? 835 : H < 700 ? 752 : 790) * s, R: R1, faixa: largo ? R1 * .14 : 38, visao: 14, queda: 90, rolo: -7 },
        b: { cx: W / 2, cy: largo ? H * .54 : H * .45, R: R2, faixa: largo ? R2 * .17 : 36, visao: 90, queda: 0, rolo: 0 },
        c: { cx: F.x + 505 * s, cy: F.y + 570 * s, R: R3, faixa: largo ? R3 * .17 : 36, visao: 90, queda: 0, rolo: 0 },
        corpoA: largo ? R1 * .082 : 20, corpoB: largo ? R2 * .072 : 15.5, friso: largo ? 2.2 : 1.6
      };
      textos = window.anelTextos(ctx, { curto: !largo, corpoA: P.corpoA, corpoB: P.corpoB, raioA: P.a.R, raioB: P.b.R - P.b.faixa / 2 });
      conta.style.top = (P.b.cy - (largo ? P.b.R * .54 : 78)) + 'px';
      itens.forEach(function (li) { li.style.top = (P.b.cy + (largo ? P.b.R * .02 : 12)) + 'px'; const p = li.querySelector('p'); if (!largo) p.style.top = (P.b.R * 1.3 + 4) + 'px'; else p.style.top = ''; });
      ultimo = -1;
    }
    function por(el, a, y) { el.style.opacity = a.toFixed(3); el.style.visibility = a < .01 ? 'hidden' : 'visible'; el.style.transform = 'translate3d(0,' + y.toFixed(1) + 'px,0)'; }

    function giroDe(p) { // para em 0, 90, 180 e 270; fecha em 360
      let g = -180 + 180 * suave(trecho(p, .03, .27));
      [[.35, .43], [.51, .59], [.67, .75], [.82, .92]].forEach(function (t) { g += 90 * suave(trecho(p, t[0], t[1])); });
      return g;
    }
    function desenhar(p) {
      const k = suave(trecho(p, .05, .27)), z = suave(trecho(p, .81, .9)), de = z > 0 ? P.b : P.a, para = z > 0 ? P.c : P.b, t = z > 0 ? z : k, giro = giroDe(p), o = {};
      ['cx', 'cy', 'R', 'faixa', 'visao', 'queda', 'rolo'].forEach(function (c) { o[c] = entre(de[c], para[c], t); });
      const fotoA = Math.max(1 - trecho(p, .1, .22), trecho(p, .85, .92)), nomes = trecho(k, .55, .95) * (1 - trecho(p, .82, .87));
      Object.assign(o, textos, { giro: giro - 150 * Math.pow(1 - entrada, 3), frase: 1 - trecho(k, .2, .6), nomes: nomes, halo: trecho(p, .88, .94), aceso: p < .27 ? -20 : giro, lampadas: trecho(k, .5, 1), corpoA: P.corpoA, corpoB: P.corpoB, friso: P.friso, modo: p < .6 ? 'cilindro' : 'disco', sombra: 1 - trecho(k, 0, .3), ativo: Math.round(giro / 90), vazio: largo ? [150, 212] : [28, 152] });
      if (fotoA > .01 && mascara.naturalWidth) o.cortar = function (c) { c.globalCompositeOperation = 'destination-out'; c.globalAlpha = fotoA; c.drawImage(mascara, F.x, F.y, F.w, F.h); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; };
      ctx.clearRect(0, 0, W, H); window.desenharAnel(ctx, o);
      ela.style.opacity = fotoA.toFixed(3); topo.classList.toggle('firme', p > .86);
      const s = trecho(p, .03, .12); por(abre, 1 - s, -s * 50);
      const c = trecho(k, .75, 1) * (1 - trecho(p, .82, .86)); por(conta, c, 0); graus.textContent = Math.max(0, Math.round(giro));
      itens.forEach(function (li, i) { const d = giro - i * 90, a = c * (1 - limitar((Math.abs(d) - 8) / 26)); por(li, a, -d * .5); });
      const f = suave(trecho(p, .88, .96)); por(assina, f, (1 - f) * 40);
    }
    const alvo = function () { return limitar(-cena.getBoundingClientRect().top / Math.max(1, cena.offsetHeight - H)); };
    function quadro(agora) {
      const t = alvo(), e = comecou ? limitar((agora - comecou) / 1700) : 0;
      mostrado += (t - mostrado) * .2; if (Math.abs(t - mostrado) < .0005) mostrado = t;
      const chave = mostrado + e * 10;
      if (visivel && chave !== ultimo) { entrada = e; desenhar(mostrado); ultimo = chave; }
      const r = arco.getBoundingClientRect(); if (r.top < innerHeight && r.bottom > 0) arco.style.strokeDashoffset = (1 - trecho((innerHeight * .72 - r.top) / r.height, 0, 1)).toFixed(4);
      if (mostrado !== t || (comecou && e < 1)) requestAnimationFrame(quadro); else rodando = false;
    }
    function acordar() { if (!rodando) { rodando = true; requestAnimationFrame(quadro); } }

    medir(); mostrado = alvo(); acordar();
    new IntersectionObserver(function (e) { visivel = e[0].isIntersecting; if (visivel) acordar(); }).observe(cena);
    window.addEventListener('scroll', acordar, { passive: true });
    let lw = innerWidth; window.addEventListener('resize', function () { if (innerWidth === lw && !largo && Math.abs(palco.clientHeight - H) < 90) return; lw = innerWidth; medir(); acordar(); });
    mascara.onload = function () { ultimo = -1; acordar(); }; mascara.src = './assets/mascara.webp';
    const fonte = document.fonts ? Promise.race([document.fonts.load('30px "Tenor Sans"', 'SUAÚ°'), new Promise(function (r) { setTimeout(r, 2500); })]) : Promise.resolve();
    fonte.then(function () { medir(); comecou = performance.now(); acordar(); });
  }

  document.addEventListener('DOMContentLoaded', function () { menu(); monta(); cena(); });
})();
