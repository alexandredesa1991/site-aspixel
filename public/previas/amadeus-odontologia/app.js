(function () {
  'use strict';
  const $ = function (id) { return document.getElementById(id); };
  const movimento = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const limitar = function (v) { return Math.max(0, Math.min(1, v)); };
  const trecho = function (v, a, b) { return limitar((v - a) / (b - a)); };
  const suave = function (t) { return t * t * (3 - 2 * t); };
  const mistura = function (a, b, t) { return a + (b - a) * t; };

  /* Som: só depois de um toque da pessoa, baixo e com botão para desligar */
  let audio = null, ligado = true;
  function toca(midi) {
    if (!ligado) return;
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    if (!audio) audio = new AC(); if (audio.state === 'suspended') audio.resume();
    const t = audio.currentTime + .01, f = 440 * Math.pow(2, (midi - 69) / 12), saida = audio.createGain(), filtro = audio.createBiquadFilter();
    filtro.type = 'lowpass'; filtro.frequency.setValueAtTime(Math.min(9000, f * 9), t); filtro.frequency.exponentialRampToValueAtTime(f * 2.2, t + 1.2); saida.gain.value = .13; filtro.connect(saida); saida.connect(audio.destination);
    [[1, 1, 2.2], [2.001, .42, 1.5], [3.003, .2, 1], [4.008, .11, .7], [5.016, .05, .45]].forEach(function (h) {
      const o = audio.createOscillator(), g = audio.createGain(); o.frequency.value = f * h[0]; g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(h[1], t + .006); g.gain.exponentialRampToValueAtTime(.0001, t + h[2]);
      o.connect(g); g.connect(filtro); o.start(t); o.stop(t + h[2] + .05);
    });
  }

  /* Teclado: posições num arco; antes de alinhar, cada tecla tem o seu desvio */
  const NOMES = ['dó', 'ré', 'mi', 'fá', 'sol', 'lá', 'si'], GRAUS = [0, 2, 4, 5, 7, 9, 11];
  const DESVIO = [[34, -4, -6], [-58, 3, 4], [52, 5, 3], [-22, -5, -5], [66, 2, 6], [-64, -2, -3], [18, 6, 5], [-40, -6, -4], [70, 3, 2], [-10, -4, 6], [44, 5, -5], [-66, -3, 3], [26, 4, 5], [-34, -5, -2]];
  function teclado() {
    const secao = $('cena'), palco = $('palco'), caixa = $('teclado'), topo = $('cabecalho'), flutua = $('flutua'), som = $('som'), raiz = document.documentElement;
    raiz.classList.add('vivo'); raiz.classList.toggle('motion', movimento); $('som-caixa').hidden = false;
    let teclas = [], grupo, feltro, G = {}, mostrado = 0, rodando = false, alta = false;

    function cria(N) {
      if (grupo) grupo.remove(); teclas = []; grupo = document.createElement('div'); grupo.className = 'grupo'; grupo.setAttribute('role', 'group'); grupo.setAttribute('aria-label', 'Teclado de piano. Use as setas para tocar.');
      const nova = function (preta, i, midi, nome) {
        const el = document.createElement(preta ? 'span' : 'button'), src = './assets/' + (preta ? 'preta' : 'branca') + '.webp'; el.className = 'tecla' + (preta ? ' tecla--preta' : '');
        if (!preta) { el.type = 'button'; el.setAttribute('aria-label', 'Tecla ' + nome); el.tabIndex = i ? -1 : 0; } else el.setAttribute('aria-hidden', 'true');
        el.innerHTML = '<img class="sombra" src="' + src + '" alt="" draggable="false"><img src="' + src + '" alt="" draggable="false"><img class="fundo" src="' + src + '" alt="" draggable="false">' + (preta ? '' : '<b aria-hidden="true">' + nome + '</b>');
        const k = { el: el, fundo: el.querySelector('.fundo'), preta: preta, i: i, midi: midi, aperto: 0, pede: 0 };
        const bate = function () { k.pede = 1; el.classList.add('toca'); toca(midi); acorda(); setTimeout(function () { k.pede = 0; el.classList.remove('toca'); acorda(); }, 230); };
        el.addEventListener('pointerdown', function (e) { if (e.pointerType === 'mouse' && e.button) return; k.dedo = [e.clientX, e.clientY]; if (e.pointerType === 'mouse') bate(); });
        el.addEventListener('click', function (e) { if (e.detail === 0 || e.pointerType !== 'mouse') bate(); });
        k.bate = bate; grupo.appendChild(el); teclas.push(k);
      };
      for (let i = 0; i < N; i++) nova(false, i, 60 + 12 * Math.floor(i / 7) + GRAUS[i % 7], NOMES[i % 7]);
      for (let i = 0; i < N - 1; i++) if (i % 7 !== 2 && i % 7 !== 6) nova(true, i, 61 + 12 * Math.floor(i / 7) + GRAUS[i % 7], '');
      grupo.addEventListener('keydown', function (e) {
        const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (!d) return; e.preventDefault();
        const b = teclas.filter(function (k) { return !k.preta; }), j = (b.findIndex(function (k) { return k.el === document.activeElement; }) + d + b.length) % b.length;
        b.forEach(function (k, n) { k.el.tabIndex = n === j ? 0 : -1; }); b[j].el.focus({ preventScroll: true }); b[j].bate();
      });
      feltro = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); feltro.setAttribute('class', 'feltro'); feltro.setAttribute('aria-hidden', 'true'); grupo.appendChild(feltro); caixa.appendChild(grupo);
    }
    function mede() {
      const W = palco.clientWidth, H = movimento ? palco.clientHeight : 0; alta = W < 820 || (H && H > W); const N = alta ? 8 : 14; if (teclas.filter(function (k) { return !k.preta; }).length !== N) cria(N);
      let kw = W * (alta ? .855 : .905) / (N * 1.03); if (H) kw = Math.min(kw, H * (alta ? .13 : .108));
      const Lw = kw * 1000 / 240, R = kw * (alta ? 11.5 : 19), esconde = kw * .95;
      G = { W: W, H: H, N: N, kw: kw, w: kw * 256 / 240, h: Lw, R: R, Rr: R - esconde, da: kw * 1.004 / (R - esconde + Lw * .3), esconde: esconde, curva: kw * (alta ? .34 : .62) };
      teclas.forEach(function (k) { const w = k.preta ? kw * 170 / 240 : G.w, h = k.preta ? kw * 640 / 240 : G.h; k.w = w; k.el.style.width = w + 'px'; k.el.style.height = h + 'px'; });
      // o tampo cobre o alto das teclas; a borda dele leva o feltro azul
      const m = (N / 2 + 1.5) * G.da, x = Math.sin(m) * R * 1.12, y = Math.cos(m) * R - R - kw * .1, X = x * 1.3, alto = kw * 6;
      feltro.style.left = -X + 'px'; feltro.style.top = -alto + 'px'; feltro.setAttribute('width', 2 * X); feltro.setAttribute('height', alto + 20); feltro.setAttribute('viewBox', [-X, -alto, 2 * X, alto + 20].join(' '));
      const arco = 'M' + -x + ' ' + (y - kw * .06) + 'A' + R + ' ' + R + ' 0 0 0 ' + x + ' ' + (y - kw * .06), e = kw * .15;
      feltro.innerHTML = '<defs><radialGradient id="gt" gradientUnits="userSpaceOnUse" cx="0" cy="' + -(R + kw * .16) + '" r="' + R + '"><stop offset="' + (1 - 4.2 * kw / R) + '" stop-color="#0f1017" stop-opacity="0"/><stop offset="' + (1 - 2.3 * kw / R) + '" stop-color="#0f1016"/><stop offset="' + (1 - .5 * kw / R) + '" stop-color="#15161f"/><stop offset="' + (1 - .12 * kw / R) + '" stop-color="#2b2e42"/><stop offset="1" stop-color="#101117"/></radialGradient><filter id="gs" x="-5%" y="-60%" width="110%" height="260%"><feGaussianBlur stdDeviation="' + kw * .1 + '"/></filter></defs>'
        + '<path d="' + arco + '" fill="none" stroke="#000" stroke-width="' + e * 2.6 + '" opacity=".55" filter="url(#gs)" transform="translate(0 ' + e * 1.2 + ')"/>'
        + '<path d="' + arco + 'V' + -alto + 'H' + -x + 'Z" fill="url(#gt)"/><path d="' + arco + '" fill="none" stroke="#1b35b8" stroke-width="' + e + '"/><path d="' + arco + '" fill="none" stroke="#5b78ff" stroke-width="' + e * .2 + '" transform="translate(0 ' + -e * .28 + ')" opacity=".8"/><path d="' + arco + '" fill="none" stroke="#e9ecff" stroke-width="1.4" transform="translate(0 ' + -e * .62 + ')" opacity=".6"/>';
      if (!movimento) { const sobe = R * (1 - Math.cos((N / 2) * G.da)); caixa.style.height = sobe + G.h - esconde + G.curva + 60 + 'px'; grupo.style.transform = 'translate(' + W / 2 + 'px,' + (sobe + 24) + 'px)'; }
    }
    // t = 0 desalinhada, t = 1 no lugar; toque = quanto está apertada
    function poe(k, t, toque) {
      const c = k.i - (G.N - 1) / 2 + (k.preta ? .5 : 0), D = DESVIO[k.i % DESVIO.length], D2 = k.preta ? DESVIO[(k.i + 1) % DESVIO.length] : D, q = (1 - t) * G.kw / 84;
      const dy = (k.preta ? Math.min(D[0], D2[0]) * .6 : D[0]) * q, rot = (D[1] + D2[1]) / 2 * (1 - t), dx = (D[2] + D2[2]) / 2 * q, a = c * G.da, u = c / (G.N / 2), r = G.Rr + dy + G.curva * (1 - u * u) + (k.preta ? -G.kw * .05 : 0) + toque * G.kw * .05;
      const x = Math.sin(a) * r + dx, y = Math.cos(a) * r - G.R;
      k.el.style.transform = 'translate3d(' + (x - k.w / 2).toFixed(2) + 'px,' + y.toFixed(2) + 'px,0) rotate(' + (-a * 57.296 + rot).toFixed(3) + 'deg) scale(' + (1 - toque * .012).toFixed(4) + ')'; k.fundo.style.opacity = (toque * .5).toFixed(3);
    }
    function mostra(el, a, y) { el.style.opacity = a.toFixed(3); el.style.visibility = a < .01 ? 'hidden' : 'visible'; el.style.transform = 'translate3d(0,' + y.toFixed(1) + 'px,0)'; }
    function quadro(p) {
      let mexe = false;
      teclas.forEach(function (k) {
        k.aperto += (k.pede - k.aperto) * (k.pede ? .5 : .16); if (Math.abs(k.pede - k.aperto) < .01) k.aperto = k.pede; else mexe = true;
        const ini = .1 + .42 * k.i / (G.N - 1), t = movimento ? trecho(p, ini, ini + .16) : 1; // a escala: uma tecla depois da outra
        poe(k, suave(t), Math.max(k.aperto, Math.sin(Math.PI * t) * .9));
      });
      if (movimento) {
        const g = suave(trecho(p, .1, .74)), alturaFinal = G.h - G.esconde + G.curva, y1 = alta ? G.H * .56 : G.H - alturaFinal - G.H * .085, y0 = alta ? Math.max(G.H * .6, 370) : G.H * .67, e0 = alta ? 1.22 : 1.2;
        grupo.style.transform = 'translate3d(' + mistura(G.W * (alta ? .5 : .5), G.W / 2, g).toFixed(1) + 'px,' + mistura(y0, y1, g).toFixed(1) + 'px,0) scale(' + mistura(e0, 1, g).toFixed(4) + ')';
        const s = trecho(p, .05, .15); mostra($('titulo'), 1 - s, -s * 50); mostra($('intro'), 1 - trecho(p, .03, .11), 0);
        const a = suave(trecho(p, .18, .25)) * (1 - trecho(p, .38, .43)), b = suave(trecho(p, .45, .52)) * (1 - trecho(p, .64, .69)), f = suave(trecho(p, .73, .86));
        mostra($('fala-um'), a, (1 - a) * 18); mostra($('fala-dois'), b, (1 - b) * 18); mostra($('selo'), f, (1 - f) * 26); mostra2($('som-caixa'), f);
      }
      return mexe;
    }
    function mostra2(el, a) { el.style.opacity = a.toFixed(2); el.style.visibility = a < .02 ? 'hidden' : 'visible'; }
    const alvo = function () { return movimento ? limitar(-secao.getBoundingClientRect().top / Math.max(1, secao.offsetHeight - palco.clientHeight)) : 1; };
    function laco() {
      const t = alvo(); mostrado += (t - mostrado) * .16; if (Math.abs(t - mostrado) < .0005) mostrado = t;
      const b = secao.getBoundingClientRect().bottom, mexe = b > -50 && quadro(mostrado);
      topo.classList.toggle('solido', b < palco.clientHeight - 8 || !$('gaveta').hidden || (!movimento && window.scrollY > 60)); flutua.classList.toggle('aparece', b < 90);
      if (mostrado !== t || mexe) requestAnimationFrame(laco); else rodando = false;
    }
    function acorda() { if (!rodando) { rodando = true; requestAnimationFrame(laco); } }
    mede(); mostrado = alvo(); quadro(mostrado); acorda();
    window.addEventListener('scroll', acorda, { passive: true }); window.addEventListener('resize', function () { mede(); quadro(mostrado); acorda(); });
    som.addEventListener('click', function () { ligado = !ligado; som.setAttribute('aria-pressed', String(ligado)); som.firstElementChild.textContent = ligado ? 'Som ligado' : 'Som desligado'; });
  }

  function notas() {
    document.querySelectorAll('.cabeca').forEach(function (b) { b.addEventListener('click', function () { toca(Number(b.dataset.som)); b.classList.add('toca'); setTimeout(function () { b.classList.remove('toca'); }, 260); }); });
  }
  function menu() {
    const b = $('menu'), g = $('gaveta');
    function abre(sim) { b.setAttribute('aria-expanded', String(sim)); b.setAttribute('aria-label', sim ? 'Fechar menu' : 'Abrir menu'); g.hidden = !sim; if (sim) $('cabecalho').classList.add('solido'); }
    b.addEventListener('click', function () { abre(g.hidden); }); g.addEventListener('click', function (e) { if (e.target.closest('a')) abre(false); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !g.hidden) { abre(false); b.focus(); } });
  }
  function mensagem() {
    const f = $('frase');
    function monta() {
      const d = new FormData(f), nome = (d.get('nome') || '').trim(), a = d.get('assunto'), h = d.get('turno');
      const t = 'Olá! ' + (nome ? 'Meu nome é ' + nome + '. ' : '') + 'Vi o site da Amadeus Odontologia e gostaria de agendar uma avaliação' + (a ? ' sobre ' + a : '') + (h ? ', de preferência ' + h : '') + '.';
      $('previa').textContent = t; $('enviar').href = 'https://wa.me/552737112764?text=' + encodeURIComponent(t);
    }
    f.addEventListener('input', monta); f.addEventListener('submit', function (e) { e.preventDefault(); $('enviar').click(); }); monta();
  }
  teclado(); notas(); menu(); mensagem();
})();
