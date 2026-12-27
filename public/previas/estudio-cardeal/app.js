(function () {
  'use strict';
  const FONE = '5511952842031', $ = function (i) { return document.getElementById(i); };
  const parado = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const CABO = { d: [0.615,1.032,0.61,1.02,0.603,1.003,0.594,0.985,0.584,0.968,0.571,0.953,0.555,0.94,0.537,0.927,0.518,0.916,0.498,0.906,0.479,0.898,0.459,0.892,0.438,0.887,0.416,0.884,0.395,0.882,0.375,0.88,0.356,0.88,0.337,0.882,0.318,0.884,0.301,0.886,0.286,0.886,0.273,0.884,0.261,0.88,0.252,0.876,0.246,0.872,0.243,0.867,0.245,0.863,0.251,0.859,0.259,0.855,0.267,0.851,0.275,0.847,0.282,0.843,0.291,0.84,0.299,0.836,0.306,0.831,0.312,0.824,0.317,0.815,0.32,0.804,0.323,0.792,0.324,0.78,0.325,0.769,0.325,0.757,0.323,0.746,0.321,0.734,0.319,0.724,0.317,0.715,0.315,0.709,0.314,0.705,0.312,0.701,0.311,0.699,0.31,0.697], m: [0.75,0.919,0.737,0.909,0.722,0.895,0.704,0.88,0.681,0.866,0.653,0.854,0.619,0.843,0.58,0.832,0.539,0.823,0.496,0.814,0.455,0.808,0.411,0.803,0.365,0.799,0.319,0.796,0.273,0.794,0.23,0.793,0.189,0.793,0.147,0.794,0.107,0.796,0.069,0.798,0.036,0.798,0.008,0.796,-0.017,0.793,-0.037,0.79,-0.051,0.786,-0.056,0.782,-0.052,0.779,-0.04,0.776,-0.023,0.772,-0.005,0.769,0.012,0.765,0.028,0.762,0.046,0.759,0.064,0.756,0.08,0.752,0.093,0.746,0.103,0.739,0.11,0.73,0.116,0.72,0.119,0.71,0.121,0.701,0.12,0.691,0.117,0.681,0.112,0.672,0.107,0.663,0.103,0.656,0.1,0.651,0.096,0.647,0.093,0.645,0.089,0.643,0.087,0.641] };
  const lim = function (v) { return Math.max(0, Math.min(1, v)); }, tr = function (v, a, b) { return lim((v - a) / (b - a)); }, su = function (t) { return t * t * (3 - 2 * t); };
  const TOPO = [352, 404, 252, 265, 205, 283, 254, 206, 227, 293, 254, 317];

  /* ---------- cena: o volume sobe e a parede de amplificadores acende ---------- */
  function cena() {
    const cx = $('cena'), palco = $('palco'), cv = $('luz'), g = cv.getContext('2d'), bt = $('botao'), gb = bt.getContext('2d'), nome = document.querySelector('.nome h1'), mundo = document.querySelector('.mundo'), BASE = './assets/cena/';
    const falas = Array.from(document.querySelectorAll('.fala'));
    // régua do volume, gravada no painel
    let s = ''; for (let i = 0; i <= 10; i++) { const a = (-150 + i * 30) * Math.PI / 180, x = Math.sin(a), y = -Math.cos(a); s += '<line x1="' + (x * 68).toFixed(1) + '" y1="' + (y * 68).toFixed(1) + '" x2="' + (x * 75).toFixed(1) + '" y2="' + (y * 75).toFixed(1) + '" stroke="#17100b" stroke-width="3"/><text x="' + (x * 90).toFixed(1) + '" y="' + (y * 90 + 7).toFixed(1) + '">' + i + '</text>'; } $('escala').innerHTML = s;
    if (!parado) document.documentElement.classList.add('motion');
    const J = { d: [-3.25, -.95, 3.25, 3.11, 1800, 1124], m: [-1.5, -1.3, 1.5, 3.6, 1050, 1715] };
    // caixas que tremem: centro x, centro y e meia largura da tela, em metros
    const CX = [[-.785, .433, .33], [0, .433, .33], [.785, .433, .33], [-.775, 1.2, .33], [.005, 1.2, .33], [.775, 1.2, .33], [-1.72, .433, .30], [1.75, .52, .27], [-2.53, .433, .28], [-2.53, 1.2, .28], [2.55, .433, .28]];
    let qual = '', I = {}, W = 0, H = 0, X, Y, E, H0, pronto = false;
    const papel = document.createElement('canvas'), gp = papel.getContext('2d');
    function prepara() {
      const q = innerWidth < 820 || innerWidth <= innerHeight ? 'm' : 'd'; H0 = palco.clientHeight; if (q === qual) return; qual = q; pronto = false; I = {};
      const j = J[q], esc = q === 'm' ? .8 : (innerWidth < 1300 ? .75 : .9); W = cv.width = Math.round(j[4] * esc); H = cv.height = Math.round(j[5] * esc); papel.width = W; papel.height = H; E = W / (j[2] - j[0]); X = function (x) { return (x - j[0]) * E; }; Y = function (y) { return (j[3] - y) * E; };
      const pega = function (n) { const i = new Image(); i.src = BASE + n + '-' + q + '.webp'; return i.decode().then(function () { if (qual === q) { I[n] = i; pronto = !!I.base; acorda(); } }).catch(function () {}); };
      pega('base').then(function () { return Promise.all(['cabo', 'g4', 'g1'].map(pega)); }).then(function () { return Promise.all(['g2', 'g3', 'c'].map(pega)); });
    }
    const po = []; let ultima = -1;
    function camada(n, a) { if (a > .004 && I[n]) { g.globalAlpha = Math.min(1, a); g.drawImage(I[n], 0, 0, W, H); } }
    function bate(t) { const b = t * 1.6; return { n: Math.floor(b), e: Math.exp(-5.5 * (b - Math.floor(b))) }; }

    function pinta(v, t, vivo) {
      if (!pronto) return; const B = bate(t), e = B.e * vivo * v / 10;
      g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; g.fillStyle = '#070403'; g.fillRect(0, 0, W, H);
      const fim = su(tr(v, 6.8, 9.5)); g.globalAlpha = 1 - .70 * fim - .06 * tr(v, 1, 6); g.drawImage(I.base, 0, 0, W, H);
      cabo(tr(v, .15, 1.25));
      g.globalCompositeOperation = 'screen'; const k = (1 - .5 * fim) * (1 + .16 * e);
      const liga = function (a, b) { const q = tr(v, a, b); return q < 1 && q > 0 ? q * (.62 + .38 * Math.abs(Math.sin(v * 21))) : q; };
      camada('g4', liga(1.3, 2.3) * k); camada('g1', liga(2.4, 3.5) * k); camada('g2', liga(3.6, 4.7) * k); camada('g3', liga(4.8, 5.9) * k);
      const c = tr(v, 6.9, 9.4); if (c > 0 && I.c) { g.globalCompositeOperation = 'lighter'; // o C sobe como equalizador, barra por barra
        const ii = I.c, sx = ii.naturalWidth / W, sy = ii.naturalHeight / H, S = 1.62 / 508, px = function (q) { return X((q - 463) * S); }, py = function (q) { return Y(.985 - (q - 445) * S); }; const xa = px(183), xb = px(717), yb = py(740);
        g.globalAlpha = c * .42; g.drawImage(ii, 0, 0, W, H); g.globalAlpha = c * .58; const corta = function (x0, y0, x1, y1) { if (x1 - x0 < 1 || y1 - y0 < 1) return; g.drawImage(ii, x0 * sx, y0 * sy, (x1 - x0) * sx, (y1 - y0) * sy, x0, y0, x1 - x0, y1 - y0); };
        corta(0, 0, xa, H); corta(xb, 0, W, H); corta(xa, yb, xb, H);
        for (let i = 0; i < 12; i++) { const x0 = Math.round(px(183 + i * 44.5)), x1 = Math.round(px(183 + (i + 1) * 44.5)), on = .5 + .5 * Math.sin(t * (5.1 + i * .83) + i * 2.1), n = lim((c * 1.5 - i * .03)) * (1 - vivo * .26 * on * (1 - B.e * .7)); const y = Math.round(py(718 - (718 - TOPO[i] + 40) * n)); corta(x0, y, x1, Math.round(yb)); }
      }
      g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
      if (e > .03 && v > 1.2) CX.forEach(function (q, i) { if (v < 1.2 + i * .35) return; const x = X(q[0]), y = Y(q[1]), r = q[2] * E, d = e * (qual === 'm' ? 5 : 4.5); if (x + r < 0 || x - r > W) return; g.drawImage(cv, x - r, y - r, 2 * r, 2 * r, x - r - d, y - r - d, 2 * r + 2 * d, 2 * r + 2 * d); });
      // poeira que pula em cima das caixas a cada batida
      if (vivo && v > 2.5 && B.n !== ultima) { ultima = B.n; for (let i = 0; i < 4 + v; i++) { const c0 = CX[Math.floor(Math.random() * 6)], alto = Math.random() < .5; po.push({ x: X(c0[0] + (Math.random() - .5) * .7), y: Y(alto ? 1.90 : .02), a: (Math.random() - .5) * 30, b: -(60 + Math.random() * 26 * v) * W / 1500, t: t, r: (.7 + Math.random() * 1.5) * W / 1500 }); } }
      g.fillStyle = '#ffcf8a'; for (let i = po.length - 1; i >= 0; i--) { const p = po[i], d = t - p.t; if (d > 1.1) { po.splice(i, 1); continue; } g.globalAlpha = .75 * (1 - d / 1.1); g.beginPath(); g.arc(p.x + p.a * d, p.y + p.b * d + 150 * d * d * W / 1500, p.r, 0, 7); g.fill(); } g.globalAlpha = 1;
      mundo.style.setProperty('--brilho', (1 - .70 * fim).toFixed(2)); nome.style.color = 'rgb(' + [246, 230, 201].map(function (q, i) { return Math.round(q * (1 - .10 * fim) - fim * [0, 30, 44][i]); }) + ')';
    }
    function cabo(t) { if (t <= 0 || !I.cabo) return; const P = CABO[qual], n = P.length / 2, k = t * (n - 1);
      gp.globalCompositeOperation = 'source-over'; gp.clearRect(0, 0, W, H); gp.lineWidth = .06 * E; gp.lineCap = 'butt'; gp.lineJoin = 'round'; gp.strokeStyle = '#000'; gp.beginPath(); gp.moveTo(P[0] * W, P[1] * H); let x = 0, y = 0; for (let i = 1; i <= Math.ceil(k); i++) { const f = Math.min(1, k - i + 1); x = (P[2 * i - 2] + (P[2 * i] - P[2 * i - 2]) * f) * W; y = (P[2 * i - 1] + (P[2 * i + 1] - P[2 * i - 1]) * f) * H; gp.lineTo(x, y); } gp.stroke(); gp.globalCompositeOperation = 'source-in'; gp.drawImage(I.cabo, 0, 0, W, H);
      g.save(); g.shadowColor = 'rgba(0,0,0,.8)'; g.shadowBlur = 5; g.shadowOffsetY = 3; g.globalAlpha = 1; g.drawImage(papel, 0, 0); g.restore(); if (t < 1) { g.fillStyle = '#cfcfd2'; g.beginPath(); g.arc(x, y, .012 * E, 0, 7); g.fill(); } }

    const quadros = new Image(); quadros.src = BASE + 'botao.webp'; let qv = -1;
    function botao(v) { const q = Math.round(v * 3); if (!quadros.naturalWidth || q === qv) return; qv = q; gb.clearRect(0, 0, 220, 220); gb.drawImage(quadros, (q % 8) * 200, Math.floor(q / 8) * 200, 200, 200, 0, 0, 220, 220); bt.setAttribute('aria-valuenow', Math.round(v)); }
    const F = [[-1, -.5, .5, .95], [1.05, 1.5, 3.7, 4.1], [4.25, 4.7, 7.0, 7.4], [8.7, 9.3, 99, 100]];
    function falar(v) { falas.forEach(function (f, i) { const j = F[i], a = tr(v, j[0], j[1]) * (1 - tr(v, j[2], j[3])); f.style.opacity = a.toFixed(3); f.style.visibility = a < .01 ? 'hidden' : 'visible'; }); }

    if (parado) { document.documentElement.classList.add('acesa'); prepara(); quadros.decode().then(function () { bt.style.background = 'none'; botao(8); }).catch(function () {}); acorda(); addEventListener('resize', function () { prepara(); }); return; }
    const alvo = function () { return 10 * tr(lim(-cx.getBoundingClientRect().top / Math.max(1, cx.offsetHeight - H0)), .04, .86); };
    let mostra = 0, rodando = false, mexeu = 0, vivo = 0, antes = 0;
    function passo(n) {
      const t = n / 1000, v = alvo(), dt = Math.min(.05, t - antes || .016); antes = t; mostra += (v - mostra) * .16; if (Math.abs(v - mostra) < .004) mostra = v;
      const r = cx.getBoundingClientRect(), vis = r.bottom > 0 && r.top < innerHeight && !document.hidden, quer = n - mexeu < 6000 && mostra > .9 ? 1 : 0; vivo += (quer - vivo) * Math.min(1, dt * 3); if (vivo < .01 && !quer) vivo = 0;
      if (vis) { pinta(mostra, t, vivo); botao(mostra); falar(mostra); }
      if (vis && (mostra !== v || vivo > 0 || quer || po.length)) requestAnimationFrame(passo); else rodando = false;
    }
    function acorda() { if (parado) { if (pronto) pinta(10, 0, 0); return; } if (!rodando) { rodando = true; requestAnimationFrame(passo); } }
    addEventListener('scroll', function () { if (cx.getBoundingClientRect().bottom > -50) { mexeu = performance.now(); acorda(); } }, { passive: true });
    addEventListener('resize', function () { prepara(); acorda(); }); quadros.decode().then(acorda).catch(function () {}); prepara(); falar(0); acorda();
    // o botão também gira com o dedo, o mouse e as setas: ele leva a página junto
    function vai(v) { const m = cx.offsetHeight - H0; scrollTo({ top: cx.getBoundingClientRect().top + scrollY + m * (.04 + .82 * lim(v / 10)), behavior: 'instant' }); }
    let p0 = null; bt.addEventListener('pointerdown', function (e) { p0 = [e.clientX, e.clientY, alvo()]; bt.setPointerCapture(e.pointerId); }); bt.addEventListener('pointermove', function (e) { if (p0) vai(p0[2] + (e.clientX - p0[0] - (e.clientY - p0[1])) / 22); }); ['pointerup', 'pointercancel'].forEach(function (n) { bt.addEventListener(n, function () { p0 = null; }); });
    bt.addEventListener('keydown', function (e) { const d = /Right|Up/.test(e.key) ? 1 : /Left|Down/.test(e.key) ? -1 : 0; if (d) { e.preventDefault(); vai(Math.round(alvo()) + d); } });
  }

  function topo() {
    const cab = $('cabeca'), cx = $('cena'), barra = $('barra'), b = $('abre'), g = $('gaveta'); let m = false;
    function ve() { m = false; const f = cx.getBoundingClientRect().bottom; cab.classList.toggle('solido', f < innerHeight * .97 || !g.hidden); barra.classList.toggle('vai', f < innerHeight * .7); }
    addEventListener('scroll', function () { if (!m) { m = true; requestAnimationFrame(ve); } }, { passive: true }); addEventListener('resize', ve);
    function abre(s) { b.setAttribute('aria-expanded', s); b.setAttribute('aria-label', s ? 'Fechar menu' : 'Abrir menu'); g.hidden = !s; ve(); }
    b.addEventListener('click', function () { abre(g.hidden); }); g.addEventListener('click', function (e) { if (e.target.closest('a')) abre(false); }); addEventListener('keydown', function (e) { if (e.key === 'Escape' && !g.hidden) { abre(false); b.focus(); } }); ve();
  }

  /* ---------- monte o seu ensaio ---------- */
  // nome no botão, nome na mensagem, centro x e z e tamanho em metros (sala de 5,2 por 4), nome do que falta
  const P = { bateria: ['Bateria', 'bateria', 0, -.92, 2.10, 'pratos', 'Pratos'], guitarra1: ['Guitarra', 'guitarra', -1.62, -.02, 1.36, 'guitarra', 'Guitarra'], guitarra2: ['2ª guitarra', 'segunda guitarra', 1.62, -.02, 1.36, 'segunda guitarra', '2ª guitarra'], baixo: ['Baixo', 'baixo', -1.50, -1.18, 1.75, 'baixo', 'Baixo'], voz: ['Voz', 'voz', 0, .66, 1.05, 'microfone', 'Microfone'], teclado: ['Teclado', 'teclado', 1.50, -1.16, 1.50, 'teclado', 'Teclado'], sopro: ['Sopro', 'sopro', .86, .86, .62, '', ''] };
  const st = { quem: { bateria: 1, guitarra1: 1, baixo: 1, voz: 1 }, falta: {}, uni: 'Cardeal Arcoverde', dia: 'Sex', hora: '' };
  const junta = function (l) { return l.length < 2 ? l.join('') : l.slice(0, -1).join(', ') + ' e ' + l[l.length - 1]; };
  function ensaio() {
    const sala = $('planta'), el = {}, quem = $('op-quem'), falta = $('op-falta');
    Object.keys(P).forEach(function (k) { const p = P[k], b = document.createElement('button'); b.type = 'button'; b.className = 'peca'; b.style.left = (p[2] + 2.6) / 5.2 * 100 + '%'; b.style.top = (p[3] + 2) / 4 * 100 + '%'; b.style.width = p[4] / 5.2 * 100 + '%'; b.innerHTML = '<img src="./assets/sala/' + k + '.webp" alt="" loading="lazy" draggable="false"><i>' + (k === 'bateria' ? 'pratos do estúdio' : 'do estúdio') + '</i>'; b.addEventListener('click', function () { if (p[5]) { st.falta[k] = !st.falta[k]; mostra(); } }); sala.insertBefore(b, $('som')); el[k] = b;
      const c = document.createElement('button'); c.type = 'button'; c.textContent = p[0]; c.dataset.k = k; quem.appendChild(c); });
    quem.addEventListener('click', function (e) { const b = e.target.closest('button'); if (!b) return; const k = b.dataset.k; if (st.quem[k]) { delete st.quem[k]; delete st.falta[k]; } else st.quem[k] = 1; mostra(); });
    falta.addEventListener('click', function (e) { const b = e.target.closest('button'); if (!b) return; st.falta[b.dataset.k] = !st.falta[b.dataset.k]; mostra(b.dataset.k); });
    const HORAS = { sem: ['Manhã', 'Tarde', 'Noite', 'Madrugada, até 2h'], fim: ['Manhã', 'Tarde', 'Noite, até 23h'] }, DIA = { Seg: 'numa segunda', Ter: 'numa terça', Qua: 'numa quarta', Qui: 'numa quinta', Sex: 'numa sexta', 'Sáb': 'num sábado', Dom: 'num domingo' }, FALA = { 'Manhã': 'de manhã', Tarde: 'à tarde', Noite: 'à noite', 'Noite, até 23h': 'à noite, até 23h', 'Madrugada, até 2h': 'de madrugada, até 2h' };
    function horas() { const l = /Sáb|Dom/.test(st.dia) ? HORAS.fim : HORAS.sem; if (l.indexOf(st.hora) < 0) st.hora = /Noite|Madru/.test(st.hora) || !st.hora ? l[2] : l[0]; $('op-hora').innerHTML = l.map(function (h) { return '<button type="button" aria-pressed="' + (h === st.hora) + '">' + h + '</button>'; }).join(''); }
    function um(id, ch, cb) { $(id).addEventListener('click', function (e) { const b = e.target.closest('button'); if (!b) return; st[ch] = b.textContent; $(id).querySelectorAll('button').forEach(function (x) { x.setAttribute('aria-pressed', x === b); }); if (cb) cb(); escreve(); }); }
    function mostra(foco) {
      quem.querySelectorAll('button').forEach(function (b) { b.setAttribute('aria-pressed', !!st.quem[b.dataset.k]); }); const ks = Object.keys(P).filter(function (k) { return st.quem[k] && P[k][5]; });
      falta.innerHTML = ks.map(function (k) { return '<button type="button" data-k="' + k + '" aria-pressed="' + !!st.falta[k] + '">' + P[k][6] + '</button>'; }).join(''); $('f-falta').hidden = !ks.length; if (foco) { const b = falta.querySelector('[data-k="' + foco + '"]'); if (b) b.focus({ preventScroll: true }); }
      Object.keys(P).forEach(function (k) { const f = !st.quem[k]; el[k].classList.toggle('fora', f); el[k].disabled = f; el[k].setAttribute('aria-pressed', !!st.falta[k]); el[k].setAttribute('aria-label', P[k][0] + (P[k][5] ? st.falta[k] ? ': vamos precisar de ' + P[k][5] + ' do estúdio' : ': toque se não vão trazer ' + P[k][5] : '')); }); escreve();
    }
    function escreve() {
      const q = Object.keys(P).filter(function (k) { return st.quem[k]; }).map(function (k) { return k === 'guitarra2' && !st.quem.guitarra1 ? 'guitarra' : P[k][1]; }); let g2 = q.indexOf('segunda guitarra'); if (g2 >= 0) { q[q.indexOf('guitarra')] = 'duas guitarras'; q.splice(g2, 1); }
      const f = Object.keys(P).filter(function (k) { return st.quem[k] && st.falta[k]; }).map(function (k) { return P[k][5]; }), n = $('banda').value.trim();
      const t = 'Olá! Vi o site do Estúdio Cardeal e quero marcar um ensaio. ' + (q.length ? 'Vamos com ' + junta(q) + '. ' : '') + (f.length ? 'Não vamos levar: ' + junta(f) + '. Vocês emprestam ou alugam? ' : '') + 'Pensamos ' + DIA[st.dia] + ', ' + FALA[st.hora] + ', na unidade ' + st.uni + '. ' + (n ? 'A banda se chama ' + n + '. ' : '') + 'Tem sala livre e quanto fica a hora?';
      $('texto').textContent = t; $('manda').href = 'https://wa.me/' + FONE + '?text=' + encodeURIComponent(t);
    }
    um('op-uni', 'uni'); um('op-dia', 'dia', horas); um('op-hora', 'hora'); $('banda').addEventListener('input', escreve); horas(); mostra(); som();
  }

  /* ---------- som sintetizado, desligado até a pessoa pedir ---------- */
  function som() {
    const b = $('som'); let ac = null, sai, rel = 0, prox = 0, pas = 0, ru;
    const N = function (n) { return 440 * Math.pow(2, (n - 69) / 12); }, BAIXO = [40, 0, 40, 40, 0, 43, 0, 45, 40, 0, 40, 40, 0, 47, 45, 43], ACORDE = { 0: 40, 6: 43, 8: 45, 14: 43 }, MEL = { 0: 64, 3: 67, 6: 69, 8: 71, 11: 69, 13: 67 }, SOP = { 2: 76, 4: 74, 7: 71, 10: 74, 12: 76 };
    function nota(f, t, d, tipo, vol, corte, dist) { const o = ac.createOscillator(), g = ac.createGain(), q = ac.createBiquadFilter(); o.type = tipo; o.frequency.value = f; q.type = 'lowpass'; q.frequency.value = corte; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .008); g.gain.exponentialRampToValueAtTime(.001, t + d); let u = o; if (dist) { const w = ac.createWaveShaper(), c = new Float32Array(256); for (let i = 0; i < 256; i++) c[i] = Math.tanh((i / 128 - 1) * 7); w.curve = c; o.connect(w); u = w; } u.connect(q); q.connect(g); g.connect(sai); o.start(t); o.stop(t + d + .02); return o; }
    function chia(t, d, vol, f) { const s = ac.createBufferSource(), g = ac.createGain(), q = ac.createBiquadFilter(); s.buffer = ru; q.type = 'highpass'; q.frequency.value = f; g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + d); s.connect(q); q.connect(g); g.connect(sai); s.start(t); s.stop(t + d); }
    function toca(i, t) { const q = st.quem, s = i % 16, c = .156;
      if (q.bateria) { if (s === 0 || s === 6 || s === 8 || s === 11) { const o = nota(130, t, .26, 'sine', .75, 900); o.frequency.exponentialRampToValueAtTime(44, t + .13); } if (s === 4 || s === 12) { chia(t, .17, .30, 1400); nota(190, t, .1, 'triangle', .22, 1200); } if (s % 2 === 0) chia(t, .045, .10, 7000); if (i % 64 === 0) chia(t, 1.1, .14, 5000); }
      if (q.baixo && BAIXO[s]) nota(N(BAIXO[s] - 12), t, .24, 'sawtooth', .34, 460);
      if (q.guitarra1 && ACORDE[s]) [0, 7, 12].forEach(function (d) { nota(N(ACORDE[s] + 12 + d), t, c * 5, 'sawtooth', .055, 2300, true); }); if (q.guitarra2 && s % 2 === 0) nota(N([76, 79, 83, 79, 81, 79, 76, 74][s / 2]), t, .2, 'sawtooth', .045, 2800, true);
      if (q.teclado && (s === 0 || s === 8)) [64, 67, 71, 74].forEach(function (n) { nota(N(n - (s ? 0 : 0)), t, c * 7.5, 'triangle', .06, 2600); });
      if (q.voz && MEL[s] && i % 32 < 16) { const o = nota(N(MEL[s]), t, c * 2.8, 'triangle', .15, 1500); o.detune.setValueAtTime(-40, t); o.detune.linearRampToValueAtTime(0, t + .07); } if (q.sopro && SOP[s] && i % 32 >= 16) nota(N(SOP[s] - 7 + 7), t, c * 2.4, 'sawtooth', .07, 1700); }
    function agenda() { while (prox < ac.currentTime + .25) { toca(pas++, prox); prox += .156; } }
    function para() { clearInterval(rel); rel = 0; if (ac) ac.suspend(); b.setAttribute('aria-pressed', 'false'); b.textContent = 'Ouvir esta formação'; }
    b.addEventListener('click', function () { if (rel) return para(); if (!ac) { ac = new (window.AudioContext || window.webkitAudioContext)(); sai = ac.createDynamicsCompressor(); const v = ac.createGain(); v.gain.value = .55; sai.connect(v); v.connect(ac.destination); ru = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = ru.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; } ac.resume(); prox = ac.currentTime + .06; pas = 0; agenda(); rel = setInterval(agenda, 90); b.setAttribute('aria-pressed', 'true'); b.textContent = 'Parar o som'; });
    document.addEventListener('visibilitychange', function () { if (document.hidden && rel) para(); }); if ('IntersectionObserver' in window) new IntersectionObserver(function (e) { if (!e[0].isIntersecting && rel) para(); }).observe($('planta'));
  }

  /* ---------- 24 horas em barras ---------- */
  function horario() {
    const cx = $('barras'), op = $('op-sem'), A = [.62, .78, .55, .9, .7, .84, .6, .74, .92, .68, .86, 1, .8, .95, .72, .88, .66, .82], bs = [];
    for (let i = 0; i < 24; i++) { const h = (i + 7) % 24, d = document.createElement('div'); d.className = 'bar'; d.innerHTML = '<i></i>' + (h % 6 === 3 || h === 0 ? '' : '') + ([9, 12, 15, 18, 21, 0, 2].indexOf(h) >= 0 ? '<span>' + h + 'h</span>' : ''); cx.appendChild(d); bs.push([d, h]); }
    const f = new Intl.DateTimeFormat('en-US', { timeZone: 'America/Sao_Paulo', weekday: 'short', hour: 'numeric', hour12: false }).formatToParts(new Date()), ps = {}; f.forEach(function (p) { ps[p.type] = p.value; }); const hj = ps.weekday, ag = +ps.hour % 24, fimsem = /Sat|Sun/.test(hj), madr = ag < 2 && /Tue|Wed|Thu|Fri|Sat/.test(hj);
    function mostra(fs) { bs.forEach(function (b, i) { const h = b[1], on = fs ? h >= 9 && h < 23 : h >= 9 || h < 2; b[0].classList.toggle('on', on); b[0].style.setProperty('--y', on ? A[(i * 7 + (fs ? 3 : 0)) % 18] : .05); b[0].classList.toggle('ja', h === ag && fs === (fimsem && !madr)); }); $('hor-txt').textContent = fs ? 'Das 9h às 23h.' : 'Das 9h às 2h da manhã.'; $('t-hor').textContent = fs ? 'Aberto até as\u00a0onze.' : 'Aberto até as\u00a0duas.'; op.children[0].setAttribute('aria-pressed', !fs); op.children[1].setAttribute('aria-pressed', fs); }
    op.addEventListener('click', function (e) { const b = e.target.closest('button'); if (b) mostra(b === op.children[1]); });
    const aberto = madr || (ag >= 9 && (!fimsem || ag < 23)); $('agora').textContent = (ag === 1 ? 'Agora é 1h' : 'Agora são ' + ag + 'h') + ' em São Paulo: ' + (aberto ? 'pelo horário, o estúdio está aberto' + (madr || !fimsem ? ' até as 2h.' : ' até as 23h.') : 'pelo horário, abre às 9h.') + ' Em feriado, confirme antes.'; mostra(false);
  }
  cena(); topo(); ensaio(); horario();
})();
