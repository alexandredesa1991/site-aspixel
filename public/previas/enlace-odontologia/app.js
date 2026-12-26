(function () {
  'use strict';
  const FONE = '5527997739120', $ = function (id) { return document.getElementById(id); };
  const calmo = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const lim = function (v) { return Math.max(0, Math.min(1, v)); };
  const trecho = function (v, a, b) { return lim((v - a) / (b - a)); };
  const macio = function (t) { return t * t * (3 - 2 * t); };
  const sai = function (t) { return 1 - Math.pow(1 - t, 3); };
  const mix = function (a, b, t) { return a + (b - a) * t; };
  const sorte = function (n) { const s = Math.sin(n * 78.233 + 4.1) * 43758.5453; return s - Math.floor(s); };

  /* ---------- A trama: fitas que entram pela borda e se cruzam por cima e por baixo ---------- */
  function initCena() {
    const cena = $('cena'), palco = cena.querySelector('.cena__palco'), tela = $('trama'), foto = $('casal'), etq = $('etiqueta');
    const ctx = tela.getContext('2d');
    document.documentElement.classList.add(calmo ? 'quieto' : 'mov', 'tecida');
    if (calmo) { const q = document.createElement('div'); q.className = 'quietas'; q.append($('fala-1'), $('fala-2'), etq); cena.append(q); }
    let W, H, D, P, ox, oy, nc, nr, cx, cy, tecido, larg, fitasH, fitasV, texto, topoFixo = 0, visto = 0, rodando = false, sombra;

    function medir() {
      const w = palco.clientWidth, h = palco.clientHeight; if (w === W && h === H) return;
      W = w; H = h; topoFixo = parseFloat(getComputedStyle(palco).top) || 0; larg = W >= 900; D = Math.min(window.devicePixelRatio || 1, larg ? 1.5 : 2);
      // P = lado de uma casa; a foto ocupa 3,7 casas por 3,4 casas, e a terceira fileira passa por cima dela
      P = larg ? Math.min(W * 0.098, (H - 120) / 4.9, 168) : Math.min(W * 0.236, H * 0.4 / 3.4);
      P = Math.round(P * D) / D;
      const fw = P * 3.7, fh = P * 3.4;
      const px = function (v) { return Math.round(v * D) / D; };
      const fx = px(larg ? W - fw - Math.max(P * 0.75, W * 0.07) : (W - fw) / 2), fy = px(larg ? (H - fh) / 2 + 8 : H - fh - P * 0.3);
      foto.style.width = fw + 'px'; foto.style.height = fh + 'px'; foto.style.transform = 'translate(' + fx + 'px,' + fy + 'px)';
      [['nome-ele', 0.018, 0.225], ['nome-ela', 0.71, 0.25]].forEach(function (n) { const e = $(n[0]), l = fx + fw * n[1], w = fw * n[2]; e.style.minWidth = w + 'px'; e.style.minHeight = fh * 0.082 + 'px'; e.style.top = fy + fh * 0.052 + 'px'; e.style.left = Math.min(l, l + w - e.offsetWidth) + 'px'; });
      cx = Math.ceil(fx / P); cy = Math.ceil(fy / P); ox = fx - cx * P; oy = fy - cy * P;
      nc = Math.ceil((W - ox) / P); nr = Math.ceil((H - oy) / P);
      tela.width = Math.round(W * D); tela.height = Math.round(H * D);
      tecido = Tecido.montar(P * D, Math.max(1.6, P * D / 62));
      texto = larg ? { ate: cx - 1 } : { ate: cy };
      // sombra da foto sobre a trama
      sombra = document.createElement('canvas'); const g = 40; sombra.width = (fw + g * 2) * D; sombra.height = (fh + g * 2) * D; const s = sombra.getContext('2d');
      s.shadowColor = 'rgba(16,14,46,.6)'; s.shadowBlur = 26 * D; s.shadowOffsetY = 8 * D; s.fillRect(g * D, g * D, fw * D, fh * D);
      sombra.x = fx - g; sombra.y = fy - g; sombra.g = g; sombra.f = [fx, fy, fw, fh];
      // roteiro de cada fita: onde começa, onde espera e quando completa
      fitasH = []; fitasV = [];
      for (let r = 0; r < nr; r++) {
        const seg = r === cy + 2, noTexto = !larg && r < texto.ate, dir = larg || seg ? 1 : r % 2 ? 1 : -1;
        const tudo = W + P, ate = larg ? W - (ox + texto.ate * P) : tudo;
        const ini = seg ? W - (fx - P * (larg ? 1.15 : 0.5)) : noTexto ? 0 : larg ? P * (0.7 + sorte(r + 3) * 1.5) : P * (0.25 + sorte(r + 2) * 0.5);
        fitasH.push({ r: r, dir: dir, seg: seg, a: ini, b: noTexto ? 0 : Math.max(ini, ate), c: tudo, t1: sorte(r + 21) * 0.2, t2: sorte(r + 40) * 0.12 });
      }
      for (let k = 0; k < nc; k++) {
        const noTexto = larg && k < texto.ate, naFoto = k >= cx && k < cx + 4, dir = larg ? (k % 2 ? 1 : -1) : -1, tudo = H + P;
        const ini = noTexto ? (k === 0 ? 0 : 0) : larg ? (naFoto ? (dir > 0 ? fy + P * 0.3 : H - fy - P * 0.2) + P * 0.2 : P * (1.4 + sorte(k + 8) * 3)) : H - fy + P * (sorte(k + 5) * 0.95 + 0.12);
        fitasV.push({ k: k, dir: dir, tipo: k % 3 === 1 ? 'l' : 'v', a: ini, b: noTexto ? 0 : larg ? tudo : H - fy + P * 0.6, c: tudo, t1: sorte(k + 60) * 0.2, t2: sorte(k + 77) * 0.12, x: ox + k * P });
      }
      // a primeira fita que cai sozinha enquanto a frase fala dela
      const so = larg ? fitasV[Math.max(0, texto.ate - 1)] : fitasV[nc - 1]; if (so) { so.dir = 1; so.tipo = 'v'; so.a = larg ? 0 : 0; so.b = H * (larg ? 0.8 : 0.5); so.t1 = 0.02; }
    }

    // comprimento já percorrido pela fita
    function comp(f, p) { const u = macio(trecho(p, 0.06 + f.t1, 0.3 + f.t1)), v = macio(trecho(p, 0.52 + f.t2, 0.7 + f.t2)); return mix(mix(f.a, f.b, u), f.c, v); }

    // quanto da casa está coberto: 1 inteira, 0 nada; "bico" indica a ponta em V
    function pontaV(f, eixoH) {
      const L = f.len, n = P * 0.3, m = P / 2, y = eixoH ? oy + f.r * P : ox + f.k * P, total = eixoH ? W : H, q = f.dir > 0 === eixoH ? total - L : L, s = f.dir > 0 === eixoH ? 1 : -1;
      // polígono da fita inteira, com a ponta recortada
      const ini = s > 0 ? total + P : -P, pt = eixoH ? function (a, b) { ctx.lineTo(a, b); } : function (a, b) { ctx.lineTo(b, a); };
      const g = P * 0.16;
      ctx.beginPath(); pt(ini, y - g); pt(q, y - g); pt(q, y); pt(q + s * n, y + m); pt(q, y + P); pt(q, y + P + g); pt(ini, y + P + g); ctx.closePath();
    }
    function cobre(f, a, eixoH) { // a = começo da casa no eixo
      const total = eixoH ? W : H, doFim = f.dir > 0 === eixoH, q = doFim ? total - f.len : f.len, n = P * 0.3;
      const dentro = doFim ? (a + P - q) / P : (q - a) / P; // em casas, a partir da ponta
      return { tem: dentro > 0, cheia: doFim ? a >= q + n : a + P <= q - n, alem: dentro };
    }
    function casa(img, x, y, f, cheia, eixoH) {
      const g = (img.folga || 0) / D, X = x - (eixoH ? 0 : g), Y = y - (eixoH ? g : 0);
      if (!cheia) { ctx.save(); pontaV(f, eixoH); ctx.clip(); }
      ctx.drawImage(img, X, Y, img.width / D, img.height / D);
      if (!cheia) ctx.restore();
    }

    function tecer(p) {
      ctx.setTransform(D, 0, 0, D, 0, 0); ctx.clearRect(0, 0, W, H);
      fitasH.forEach(function (f) { f.len = comp(f, p); }); fitasV.forEach(function (f) { f.len = comp(f, p); });
      const F = sombra.f, seg = cy + 2;
      for (let passo = 0; passo < 2; passo++) for (let r = 0; r < nr; r++) for (let k = 0; k < nc; k++) {
        const x = ox + k * P, y = oy + r * P, fh = fitasH[r], fv = fitasV[k];
        const sob = k >= cx && k < cx + 3 && r >= cy && r < cy + 3; if (sob) continue; // escondida pela foto
        const h = cobre(fh, x, true), v = cobre(fv, y, false), porCima = (r + k) % 2 === 0, n = (r * 3 + k * 5) % 2;
        const pronta = h.cheia && v.cheia ? lim((Math.min(h.alem, v.alem) - 1.3) / 0.9) : 0;
        if (passo === 0) { // soltas
          if (pronta >= 1) continue;
          const dV = function () { if (v.tem) casa(tecido.solta[fv.tipo][n], x, y, fv, v.cheia, false); }, dH = function () { if (h.tem) casa(tecido.solta.h[n], x, y, fh, h.cheia, true); };
          if (porCima) { dV(); dH(); } else { dH(); dV(); }
        } else if (pronta > 0) { ctx.globalAlpha = pronta; ctx.drawImage(porCima ? tecido.cruz.h[fv.tipo][n] : tecido.cruz.v[fv.tipo][n], x, y, P, P); ctx.globalAlpha = 1; }
      }
      // a foto fica por cima da trama; só a fita do abraço passa por cima dela
      ctx.drawImage(sombra, sombra.x, sombra.y, sombra.width / D, sombra.height / D); ctx.clearRect(F[0], F[1], F[2], F[3]);
      const f = fitasH[seg]; if (f) for (let k = cx - 1; k <= cx + 4; k++) { const x = ox + k * P, c = cobre(f, x, true); if (c.tem && (k >= cx || !c.cheia || p < 0.5)) casa(tecido.solta.h[k & 1], x, oy + seg * P, f, c.cheia, true); }
    }

    function mostra(e, a, x, y) { e.style.opacity = a.toFixed(3); e.style.visibility = a < 0.01 ? 'hidden' : 'visible'; e.style.transform = 'translate3d(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px,0)'; }
    function textos(p) {
      const o = trecho(p, 0.05, 0.13); mostra($('abre'), 1 - o, 0, -40 * o);
      [[$('fala-1'), 0.16, 0.32], [$('fala-2'), 0.36, 0.53]].forEach(function (f) { const e = sai(trecho(p, f[1], f[1] + 0.06)), s = trecho(p, f[2], f[2] + 0.05); mostra(f[0], e * (1 - s), (1 - e) * -50, -30 * s); });
      const t = sai(trecho(p, 0.8, 0.92)); etq.style.opacity = Math.min(1, t * 2.5).toFixed(3); etq.style.visibility = t < 0.01 ? 'hidden' : 'visible'; etq.style.transform = 'translate3d(0,' + ((1 - t) * -70).toFixed(1) + 'px,0) rotate(' + mix(-7, -2, t).toFixed(2) + 'deg) scale(' + mix(1.16, 1, t).toFixed(3) + ')';
    }
    const alvo = function () { return lim((topoFixo - cena.getBoundingClientRect().top) / Math.max(1, cena.offsetHeight - H)); };
    function quadro() {
      const t = alvo(); visto += (t - visto) * 0.22; if (Math.abs(t - visto) < 0.0008) visto = t;
      tecer(visto); textos(visto);
      if (visto !== t) requestAnimationFrame(quadro); else rodando = false;
    }
    const topoCena = function () { return -cena.getBoundingClientRect().top; };
    function acorda() { if (!rodando && topoCena() < cena.offsetHeight + 200) { rodando = true; requestAnimationFrame(quadro); } }
    medir();
    if (calmo) { tecer(0); window.addEventListener('resize', function () { medir(); tecer(0); }); return; }
    visto = alvo(); tecer(visto); textos(visto);
    window.addEventListener('scroll', acorda, { passive: true });
    window.addEventListener('resize', function () { medir(); tecer(visto); textos(visto); });
    if (document.fonts) document.fonts.ready.then(function () { W = 0; medir(); tecer(visto); });
  }

  /* ---------- Puxe uma fita: o espaço vazio e os vizinhos ---------- */
  function initArcada() {
    const caixa = $('arcada'), msg = $('puxe-msg'), volta = $('puxe-volta'); let tirada = -1;
    const d = Array.from(caixa.querySelectorAll('.dente'));
    d.forEach(function (b, i) { b.addEventListener('click', function () { puxa(tirada === i ? -1 : i); }); });
    function puxa(i) {
      tirada = i; volta.disabled = i < 0;
      d.forEach(function (b, k) { b.classList.toggle('fora', k === i); b.setAttribute('aria-pressed', k === i ? 'true' : 'false'); const dist = k - i; b.style.setProperty('--g', i < 0 || !dist ? '0deg' : Math.abs(dist) === 1 ? -dist * 7 + 'deg' : Math.abs(dist) === 2 ? -Math.sign(dist) * 2.5 + 'deg' : '0deg'); b.style.setProperty('--x', i < 0 || !dist ? '0%' : Math.abs(dist) === 1 ? -dist * 15 + '%' : Math.abs(dist) === 2 ? -Math.sign(dist) * 5 + '%' : '0%'); });
      msg.textContent = i < 0 ? 'Todas no lugar: uma apoia a outra.' : 'As vizinhas caem para o espaço vazio. Na boca, com o tempo, isso também pode acontecer. É um dos motivos para não deixar o lugar vago.';
    }
    volta.addEventListener('click', function () { puxa(-1); d[0].focus({ preventScroll: true }); msg.textContent = 'Pronto. Com o lugar preenchido, as vizinhas voltam a ter apoio.'; });
  }

  /* ---------- Mensagem pronta ---------- */
  function initBilhete() {
    const nome = $('b-nome'), tema = $('b-tema'), turno = $('b-turno'), a = $('b-enviar');
    function muda() {
      const n = nome.value.trim();
      a.href = 'https://wa.me/' + FONE + '?text=' + encodeURIComponent('Olá! ' + (n ? 'Meu nome é ' + n + '. ' : '') + 'Vi o site da Enlace e quero conversar sobre ' + tema.value + '. Prefiro ser atendido ' + turno.value + '.');
      nome.style.width = Math.max(n ? 3 : 9, n.length + 1) + 'ch';
    }
    [nome, tema, turno].forEach(function (e) { e.addEventListener('input', muda); e.addEventListener('change', muda); }); muda();
    $('bilhete').addEventListener('submit', function (e) { e.preventDefault(); window.open(a.href, '_blank', 'noopener'); });
  }

  function initMenu() {
    const b = document.querySelector('.menu'), g = $('gaveta');
    const abre = function (v) { b.setAttribute('aria-expanded', v); b.setAttribute('aria-label', v ? 'Fechar menu' : 'Abrir menu'); g.hidden = !v; };
    b.addEventListener('click', function () { abre(g.hidden); });
    g.addEventListener('click', function (e) { if (e.target.closest('a')) abre(false); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !g.hidden) { abre(false); b.focus(); } });
  }

  function initEntradas() {
    if (calmo || !('IntersectionObserver' in window)) return;
    const o = new IntersectionObserver(function (l) { l.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('veio'); o.unobserve(e.target); } }); }, { rootMargin: '0px 0px -12% 0px' });
    document.querySelectorAll('.fita').forEach(function (f) { o.observe(f); });
  }
  initMenu(); initBilhete(); initArcada(); initEntradas(); initCena();
})();
