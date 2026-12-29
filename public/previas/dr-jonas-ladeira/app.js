(function () {
  'use strict';
  const FONE = '5527999319292', $ = function (id) { return document.getElementById(id); }, raiz = document.documentElement;
  const calmo = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const lim = function (v) { return Math.max(0, Math.min(1, v)); };
  const trecho = function (v, a, b) { return lim((v - a) / (b - a)); };
  const macio = function (t) { return t * t * (3 - 2 * t); };
  const sai = function (t) { return 1 - Math.pow(1 - t, 3); };
  const mix = function (a, b, t) { return a + (b - a) * t; };
  const milhar = function (n) { return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, '.'); };

  /* ---------- Relógio do coração: 70 por minuto até a pessoa medir o próprio ---------- */
  let porMinuto = 70, base = 0, desde = 0;
  const batidas = function () { return Math.max(1, Math.floor(base + (performance.now() - desde) * porMinuto / 60000)); };
  function ritmo(novo) { base = base + (performance.now() - desde) * porMinuto / 60000; desde = performance.now(); porMinuto = novo; raiz.style.setProperty('--ritmo', (60 / novo).toFixed(3) + 's'); }

  /* ---------- Um coração feito de 4.200 pontos, as batidas de uma hora ---------- */
  const TOTAL = 4200;
  const Coracao = (function () {
    const borda = [], N = 220;
    for (let i = 0; i < N; i++) { const t = i / N * Math.PI * 2, s = Math.sin(t); borda.push([16.4 * s * s * s, -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) - 1.2]); }
    const forma = new Path2D(); borda.forEach(function (b, i) { forma[i ? 'lineTo' : 'moveTo'](b[0], b[1]); }); forma.closePath();
    const dentro = function (x, y) { let d = false; for (let i = 0, j = N - 1; i < N; j = i++) { const a = borda[i], b = borda[j]; if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) d = !d; } return d; };
    let e = 0.3745, pts;
    for (let v = 0; v < 12; v++) { pts = []; let l = 0; for (let y = -14; y < 18; y += e * 0.866, l++) for (let x = -17 + (l & 1) * e / 2; x < 17; x += e) if (dentro(x, y)) pts.push({ x: x, y: y, l: l, c: Math.round((x + 17 - (l & 1) * e / 2) / e) }); if (pts.length >= TOTAL && pts.length < TOTAL + 60) break; e *= Math.sqrt(pts.length / (TOTAL + 25)); }
    // luz de estúdio vinda do alto, à esquerda: o relevo sai da distância até a borda
    pts.forEach(function (p) { let m = 1e9, q; for (let i = 0; i < N; i += 1) { const dx = p.x - borda[i][0], dy = p.y - borda[i][1], d = dx * dx + dy * dy; if (d < m) { m = d; q = borda[i]; } } p.d = Math.sqrt(m); const k = Math.max(0, 1 - p.d / 8.5), nx = -(p.x - q[0]) / (p.d + 0.01) * k, ny = -(p.y - q[1]) / (p.d + 0.01) * k, nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny)); p.nx = nx; p.ny = ny; });
    // suaviza o relevo com os seis vizinhos, para o volume ficar redondo e sem vinco
    const mapa = new Map(); pts.forEach(function (p) { mapa.set(p.l * 1000 + p.c, p); });
    pts.forEach(function (p) { const i = p.l & 1; p.v = [[0, -1], [0, 1], [-1, i - 1], [-1, i], [1, i - 1], [1, i]].map(function (o) { return mapa.get((p.l + o[0]) * 1000 + p.c + o[1]); }).filter(Boolean); });
    for (let v = 0; v < 26; v++) { pts.forEach(function (p) { let a = 0, b = 0; p.v.forEach(function (q) { a += q.nx; b += q.ny; }); const n = p.v.length, k = n < 6 ? 0.12 : 0.8; p.ax = mix(p.nx, a / n, k); p.ay = mix(p.ny, b / n, k); }); pts.forEach(function (p) { p.nx = p.ax; p.ny = p.ay; }); }
    pts.forEach(function (p) { const nz = Math.sqrt(Math.max(0, 1 - p.nx * p.nx - p.ny * p.ny)); p.luz = -p.nx * 0.52 - p.ny * 0.6 + nz * 0.61; p.v = null; });
    pts.sort(function (a, b) { return b.d - a.d; }); pts.length = TOTAL;
    pts.forEach(function (p) { p.o = 1e6; });
    return { pts: pts, forma: forma, passo: e };
  })();

  // Desenha pontos por cor. u = pixels por unidade; f = quanto a luz aparece (0 perto, 1 longe)
  function pintar(x, ox, oy, u, f, W, H, aceso, livres) {
    const pts = Coracao.pts, r0 = Coracao.passo * u * 0.5, tons = [[], [], [], [], [], []], vivo = [];
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], X = ox + p.x * u, Y = oy + p.y * u; if (X < -r0 || Y < -r0 || X > W + r0 || Y > H + r0) continue;
      if (p.o < aceso) { vivo.push(X, Y, r0 * 0.78); continue; }
      let g = 1; if (livres) for (let k = 0; k < livres.length; k++) { const q = livres[k]; if (X > q[0] - 8 && X < q[2] + 8 && Y > q[1] - 8 && Y < q[3] + 8) { g = q[4]; break; } }
      if (g < 0.02) continue;
      const L = p.luz, t = L < 0.35 ? 0 : L < 0.62 ? 1 : L < 0.73 ? 2 : L < 0.84 ? 3 : L < 0.93 ? 4 : 5;
      tons[t].push(X, Y, r0 * mix(0.42, Math.min(0.96, L < 0.62 ? 0.3 + (0.62 - L) * 0.95 : 0.3 + (L - 0.62) * 1.3), f) * g);
    }
    const cor = function (a, b) { return 'rgb(' + a.map(function (v, i) { return Math.round(mix(v, b[i], f)); }).join(',') + ')'; }, perto = [[158, 10, 36], [160, 11, 37], [198, 33, 60], [200, 34, 62], [202, 36, 64], [204, 38, 66]], longe = [[98, 3, 28], [126, 6, 32], [214, 48, 72], [236, 86, 104], [248, 134, 144], [255, 200, 200]];
    tons.map(function (a, i) { return [a, cor(perto[i], longe[i])]; }).concat([[vivo, '#FFD9DA']]).forEach(function (l) {
      const a = l[0]; if (!a.length) return; x.fillStyle = l[1]; x.beginPath();
      for (let i = 0; i < a.length; i += 3) { const R = Math.max(0.3, a[i + 2]); x.moveTo(a[i] + R, a[i + 1]); x.arc(a[i], a[i + 1], R, 0, 6.2832); } x.fill();
    });
  }
  function silhueta(x, ox, oy, u) { x.save(); x.translate(ox, oy); x.scale(u, u); const g = x.createRadialGradient(-6, -7, 1, 0, 0, 21); g.addColorStop(0, '#CB1F3C'); g.addColorStop(0.55, '#B40F2B'); g.addColorStop(1, '#7E0720'); x.fillStyle = u > 60 ? '#B40F2B' : g; x.fill(Coracao.forma); x.restore(); }
  window.CoracaoArte = function (x, ox, oy, u, D) { x.save(); x.shadowColor = 'rgba(0,4,24,.55)'; x.shadowBlur = 46 * D; x.shadowOffsetY = 20 * D; silhueta(x, ox, oy, u); x.restore(); pintar(x, ox, oy, u, 1, 1e5, 1e5, 0); };

  function initCena() {
    const cena = $('cena'), palco = $('palco'), tela = $('campo'), x = tela.getContext('2d', { alpha: true });
    const num = $('num'), valor = $('valor'), antes = $('antes'), depois = $('depois'), conta = $('conta'), quem = $('quemsou'), fim = $('fim'), doutor = $('doutor');
    raiz.classList.add('js', calmo ? 'quieto' : 'mov');
    let W, H, D, larg, fimX, fimY, u1, u0, topo = 0, visto = 0, rodando = false, foto = null, fotoU = 0, medidas = {}, mostrou = '', etapa = -1, livres = [], vagas = 0;

    function medir() {
      W = palco.clientWidth; H = calmo ? innerHeight * 0.85 : palco.clientHeight; larg = W >= 900; D = Math.min(devicePixelRatio || 1, larg ? 1.5 : 2); topo = parseFloat(getComputedStyle(palco).top) || 0;
      tela.width = Math.round(W * D); tela.height = Math.round(H * D);
      const lado = larg ? Math.min(W * 0.42, H * 0.86) : Math.min(W * 0.8, H * 0.44); u1 = lado / 33; u0 = (larg ? 66 : 36) / Coracao.passo;
      fimX = larg ? W * 0.735 : W / 2; fimY = larg ? H * 0.5 : H * 0.285;
      // versão pronta do coração inteiro, para quando a câmera já está longe
      fotoU = u1 * (larg ? 1.35 : 1.7); foto = document.createElement('canvas'); foto.width = foto.height = Math.ceil(fotoU * 40 * D); window.CoracaoArte(foto.getContext('2d'), foto.width / 2, foto.height / 2, fotoU * D, D);
      medidas = {}; mostrou = ''; etapa = -1;
    }
    // Cada quantidade de algarismos usa a largura de letra que melhor enche o espaço: poucos ficam largos, muitos ficam comprimidos
    function metrica(w, peso) { // topo e base reais do algarismo, para o número encostar nas frases
      const c = document.createElement('canvas').getContext('2d'); c.font = peso + ' 200px Anybody, sans-serif'; const m = c.measureText('8'); return [m.actualBoundingBoxAscent / 200, m.fontBoundingBoxAscent / 200, m.fontBoundingBoxDescent / 200];
    }
    function cabe(txt) {
      const ch = txt.replace(/\d/g, '8'); if (medidas[ch]) return medidas[ch];
      const n = ch.length, peso = n > 8 ? 750 : n > 5 ? 820 : 900, esp = n > 5 ? 0.022 : n > 2 ? 0.012 : 0, a = metrica(100, 900), curto = n <= 3, Tw = conta.clientWidth * (curto && larg ? 0.46 : 1), Th = H * (larg ? (curto ? 0.36 : 0.47) : (curto ? 0.13 : 0.33)); let best = null;
      [50, 62, 75, 88, 100, 115, 130, 150].forEach(function (w) { const css = 'font-weight:' + peso + ';letter-spacing:' + esp + 'em;font-variation-settings:"wdth" ' + w; valor.style.cssText = 'font-size:100px;' + css; valor.textContent = ch; const l = valor.offsetWidth, fs = Math.min(Tw / l * 97, Th / a[0]), area = fs * fs * l; if (!best || area > best.a) best = { a: area, css: css, fs: fs, alt: a[0] * fs, sobe: (a[0] - ((1 - a[1] - a[2]) / 2 + a[1])) * fs }; });
      medidas[ch] = best; return best;
    }
    function escreve(n) { const t = milhar(n); if (t === mostrou) return; const m = cabe(t); valor.style.cssText = m.css + ';font-size:' + m.fs.toFixed(1) + 'px;margin-top:' + m.sobe.toFixed(1) + 'px'; valor.textContent = t; num.style.height = m.alt.toFixed(1) + 'px'; mostrou = t; }
    const ETAPAS = [['Desde que você abriu esta página, seu coração já bateu cerca de', 'vezes.'], ['Em uma hora, cerca de', 'batidas, sem você pedir.'], ['Em um dia, cerca de', 'batidas. Nenhuma pausa.'], ['Em um ano, cerca de', 'batidas. Nenhum dia de folga.']];
    function poeEtapa(i) { if (i === etapa) return; etapa = i; antes.textContent = ETAPAS[i][0]; depois.textContent = ETAPAS[i][1]; }

    const A = [[0.07, 0.2], [0.31, 0.43], [0.53, 0.65]];
    function quantia(p) {
      let v = batidas(), e = 0; const alvos = [4200, 100800, 36792000];
      A.forEach(function (a, i) { const t = macio(trecho(p, a[0], a[1])); if (t > 0) { v = Math.exp(mix(Math.log(v), Math.log(alvos[i]), t)); if (t > 0.45) e = i + 1; } });
      return [v, e];
    }
    // abre uma clareira nos pontos atrás dos textos e escolhe a ordem em que eles acendem
    function limpa() {
      const b = palco.getBoundingClientRect(); livres = [antes, valor, depois, quem, $('legenda')].map(function (el) { const r = el.getBoundingClientRect(); return [r.left - b.left, r.top - b.top, r.right - b.left, r.bottom - b.top, 0]; });
      const ax = larg ? W * 0.56 : W * 0.9, ay = larg ? H * 0.3 : H * 0.4, d = [], f = doutor.getBoundingClientRect(), atras = [[0.24, 0, 0.68, 0.62], [0.1, 0.55, 0.9, 0.75], [0, 0.72, 1, 1.1]].map(function (q) { return [f.left - b.left + q[0] * f.width, f.top - b.top + q[1] * f.height, f.left - b.left + q[2] * f.width, f.top - b.top + q[3] * f.height]; });
      Coracao.pts.forEach(function (p) { const X = W / 2 + (p.x - 0.6) * u0, Y = H / 2 + (p.y + 0.5) * u0; p.o = 1e6; if (X < 12 || Y < 12 || X > W - 12 || Y > H - 12) return; if (atras.some(function (q) { return X > q[0] && X < q[2] && Y > q[1] && Y < q[3]; })) return; if (livres.some(function (q) { return X > q[0] - 26 && X < q[2] + 26 && Y > q[1] - 26 && Y < q[3] + 26; })) return; d.push([Math.hypot(X - ax, Y - ay), p]); });
      d.sort(function (a, b) { return a[0] - b[0]; }).forEach(function (q, i) { q[1].o = i; }); vagas = d.length;
    }
    function mostra(el, a, y) { el.style.opacity = a.toFixed(3); el.style.visibility = a < 0.01 ? 'hidden' : 'visible'; el.style.transform = 'translate3d(0,' + (y || 0).toFixed(1) + 'px,0)'; }

    function desenha(p) {
      // zoom em degraus: cada salto do número afasta a câmera
      const z = 0.3 * macio(trecho(p, 0.06, 0.21)) + 0.27 * macio(trecho(p, 0.3, 0.44)) + 0.18 * macio(trecho(p, 0.52, 0.66)) + 0.25 * macio(trecho(p, 0.73, 0.88));
      const u = Math.exp(mix(Math.log(u0), Math.log(u1), z)), v = macio(trecho(z, 0.55, 1)), cx = mix(0.6, 0, z), cy = mix(-0.5, 0, z), X = mix(W / 2, fimX, v) - cx * u, Y = mix(H / 2, fimY, v) - cy * u;
      x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, tela.width, tela.height);
      if (u <= fotoU) { const l = foto.width / D * u / fotoU; x.setTransform(D, 0, 0, D, 0, 0); x.drawImage(foto, X - l / 2, Y - l / 2, l, l); }
      else { x.setTransform(D, 0, 0, D, 0, 0); silhueta(x, X, Y, u); const g = trecho(p, 0.02, 0.12); livres.forEach(function (q) { q[4] = g; }); pintar(x, X, Y, u, 0.34 * trecho(z, 0.28, 0.7) + 0.66 * macio(trecho(z, 0.75, 0.865)), W, H, z < 0.3 && vagas > 20 ? batidas() : 0, g < 1 ? livres : null); }
    }
    function textos(p) {
      const q = quantia(p); poeEtapa(q[1]); escreve(q[0]);
      const troca = Math.max.apply(null, A.map(function (a) { const m = mix(a[0], a[1], 0.5); return 1 - lim(Math.abs(p - m) / ((a[1] - a[0]) * 0.42)); }));
      antes.style.opacity = depois.style.opacity = (1 - troca).toFixed(3);
      const s = trecho(p, 0.73, 0.79); mostra(conta, 1 - s, -60 * s);
      const o = trecho(p, 0.035, 0.085); mostra(quem, 1 - o, 30 * o); mostra($('legenda'), vagas > 20 && batidas() <= vagas ? 1 - o : 0, 0);
      const g = macio(trecho(p, 0.03, 0.17)); doutor.style.transform = 'translateY(' + (larg ? 0 : 92 * macio(trecho(p, 0.008, 0.055))).toFixed(1) + 'px) scale(' + (1 - 0.42 * g).toFixed(4) + ')'; doutor.style.opacity = (1 - trecho(p, 0.09, 0.165)).toFixed(3); doutor.style.visibility = p > 0.165 ? 'hidden' : 'visible';
      const f = sai(trecho(p, 0.8, 0.9)); mostra(fim, f, (1 - f) * 50);
      palco.classList.toggle('longe', p > 0.89);
    }
    const alvo = function () { return lim((topo - cena.getBoundingClientRect().top) / Math.max(1, cena.offsetHeight - H)); };
    function quadro() { const t = alvo(); visto += (t - visto) * 0.2; if (Math.abs(t - visto) < 0.0008) visto = t; textos(visto); desenha(visto); if (visto !== t) requestAnimationFrame(quadro); else rodando = false; }
    function acorda() { if (!rodando) { rodando = true; requestAnimationFrame(quadro); } }

    function pronto() {
      medir(); visto = calmo ? 0 : alvo(); textos(visto); limpa(); desenha(visto);
    }
    pronto(); if (document.fonts) document.fonts.ready.then(pronto);
    addEventListener('resize', pronto);
    // o número só anda na primeira etapa e com a cena à vista
    let naTela = true;
    new IntersectionObserver(function (e) { naTela = e[0].isIntersecting; raiz.classList.toggle('cena-fora', !naTela); }).observe(cena);
    setInterval(function () { if (naTela && !document.hidden && !rodando && visto < 0.07) { const n = mostrou.length; textos(visto); if (visto < 0.03 && mostrou.length !== n) limpa(); desenha(visto); } }, calmo ? 4000 : 214);
    if (!calmo) addEventListener('scroll', acorda, { passive: true });
  }

  /* ---------- Toque no ritmo do seu pulso ---------- */
  function initPulso() {
    const b = $('toque'), t = $('toque-txt'), num = $('bpm'), txt = $('bpm-txt'); let v = [];
    b.addEventListener('click', function () {
      const a = performance.now(); if (v.length && a - v[v.length - 1] > 2600) v = []; v.push(a);
      b.classList.remove('bateu'); void b.offsetWidth; b.classList.add('bateu');
      if (v.length < 10) { t.textContent = v.length < 2 ? 'Isso. Continue' : 'Faltam ' + (10 - v.length); return; }
      const d = []; for (let i = 1; i < v.length; i++) d.push(v[i] - v[i - 1]); d.sort(function (x, y) { return x - y; });
      const bpm = Math.round(60000 / d[Math.floor(d.length / 2)]); v = []; t.textContent = 'Medir de novo';
      if (bpm < 35 || bpm > 200) { num.hidden = true; txt.textContent = 'Não deu para acompanhar. Respire, sinta a batida e tente de novo.'; return; }
      num.hidden = false; num.innerHTML = '<b>' + bpm + '</b> por minuto'; txt.textContent = 'Nesse ritmo, seriam cerca de ' + milhar(Math.round(bpm * 1440 / 100) * 100) + ' batidas por dia. A página agora bate com você.'; ritmo(bpm);
    });
  }

  function initRecado() {
    const f = $('recado'), nome = $('r-nome'), msg = $('r-msg'), a = $('r-enviar');
    function muda() {
      const n = nome.value.trim(), t = 'Olá! ' + (n ? 'Meu nome é ' + n + '. ' : '') + 'Vi o site do Dr. Jonas e quero ' + f.elements.tema.value + ', de preferência ' + f.elements.hora.value + '.';
      msg.textContent = t; a.href = 'https://wa.me/' + FONE + '?text=' + encodeURIComponent(t);
    }
    f.addEventListener('input', muda); f.addEventListener('change', muda); f.addEventListener('submit', function (e) { e.preventDefault(); window.open(a.href, '_blank', 'noopener'); }); muda();
  }
  function initMenu() {
    const b = document.querySelector('.menu'), g = $('gaveta');
    const abre = function (v) { b.setAttribute('aria-expanded', v); b.setAttribute('aria-label', v ? 'Fechar menu' : 'Abrir menu'); g.hidden = !v; };
    b.addEventListener('click', function () { abre(g.hidden); }); g.addEventListener('click', function (e) { if (e.target.closest('a')) abre(false); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !g.hidden) { abre(false); b.focus(); } });
  }
  function initFim() { const t = $('total'); new IntersectionObserver(function (e) { if (e[0].isIntersecting) t.textContent = 'cerca de ' + milhar(batidas()); }).observe(t); }
  if ($('cena')) { initMenu(); initRecado(); initPulso(); initFim(); initCena(); }
})();
