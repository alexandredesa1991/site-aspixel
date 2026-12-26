(function () {
  'use strict';
  const $ = function (id) { return document.getElementById(id); };
  const raiz = document.documentElement;
  const calmo = raiz.hasAttribute('data-parado') || window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const lim = function (v) { return Math.max(0, Math.min(1, v)); };
  const trecho = function (v, a, b) { return lim((v - a) / (b - a)); };
  const mix = function (a, b, t) { return a + (b - a) * t; };
  const suave = function (t) { return t * t * (3 - 2 * t); };

  /* A cena: uma faixa reta se curva, abre e vira sorriso; no fim, fecha e vira a linha do logotipo. */
  function cena() {
    const secao = $('inicio'), palco = $('palco'), frase = $('frase'), boca = $('boca'), halo = $('halo');
    if (!secao || !frase || !boca.getContext) return;
    const c = boca.getContext('2d'), h = halo.getContext('2d');
    raiz.classList.add('viva', calmo ? 'quieta' : 'motion');
    const texto = frase.textContent, blocos = frase.dataset.linhas.split('|');
    let W = 0, H = 0, dpr = 1, largo = true, linhas = [], corpo = 100, cap = 70, A, B, C, visto = -1, rodando = false, mostrado = 0;

    function montar() {
      frase.setAttribute('aria-label', texto); frase.innerHTML = '';
      linhas = (largo ? [blocos.join(' ')] : blocos).map(function (t) {
        return Array.from(t).map(function (ch) {
          if (ch === ' ') return { vao: true, w: .34 };
          const el = document.createElement('span'); el.setAttribute('aria-hidden', 'true'); el.textContent = ch; frase.appendChild(el);
          return { el: el, ac: ch === 'É' };
        });
      });
    }
    function medir() {
      W = palco.clientWidth; H = palco.clientHeight; dpr = Math.min(2, window.devicePixelRatio || 1);
      const agora = W >= 820; if (agora !== largo || !linhas.length) { largo = agora; montar(); }
      boca.width = Math.round(W * dpr); boca.height = Math.round(H * dpr); halo.width = 200; halo.height = Math.max(60, Math.round(200 * H / W));
      const k = linhas.length, alto = Math.min(H * (largo ? .4 : .42), W * (largo ? .29 : .6));
      corpo = Math.round(alto * .8 / k / .7 * 1.04); frase.style.fontSize = corpo + 'px';
      c.font = corpo + 'px Marcellus, serif'; const m = c.measureText('H'); cap = m.actualBoundingBoxAscent || corpo * .7;
      const base = m.fontBoundingBoxAscent || corpo * .93, desce = m.fontBoundingBoxDescent || corpo * .3; const linhaDeBase = (corpo - (base + desce)) / 2 + base;
      linhas.forEach(function (l) { l.soma = 0; l.forEach(function (o) { o.w = o.vao ? corpo * .3 : c.measureText(o.el.textContent).width; o.b = linhaDeBase; l.soma += o.w; }); l.vaos = l.length - 1; });
      const letra = (largo ? W * .86 : W * .84) / Math.max.apply(null, linhas.map(function (l) { return l.soma + l.vaos * corpo * .035; }));
      const capA = letra * cap;
      A = { x: W / 2, y: H * (largo ? .39 : .35), meia: W * .62, alto: capA * (k > 1 ? 1.62 * k + .5 : 2.5), arco: 0, bico: 0, cheio: k > 1 ? .62 : .4, usa: W * (largo ? .43 : .42), sx: letra };
      B = { x: W / 2, y: H * (calmo ? .38 : largo ? .56 : .5), meia: Math.min(W * (largo ? .455 : .485), H * 1.02), alto: alto, arco: largo ? H * .2 : W * .36, bico: 1, cheio: k > 1 ? .76 : .73, usa: k > 1 ? .8 : .85 };
      const nome = $('assina-n').getBoundingClientRect(), p = palco.getBoundingClientRect(); const lar = nome.width || Math.min(620, W * .74);
      C = { x: W / 2, y: (nome.height ? nome.bottom - p.top : H * .5) + lar * .1, meia: lar * .53, alto: Math.max(6, lar * .017), arco: lar * .062, bico: 1, cheio: .7, usa: .88 };
      visto = -1;
    }
    // altura da boca em u (-1 a 1) e curva do meio
    const alturaEm = function (S, u) { const q = Math.min(1, Math.abs(u)); return S.alto * mix(1, Math.pow(1 - Math.pow(q, 2.5), .8), S.bico); };
    const meioEm = function (S, u) { return S.y + S.arco * (.45 - u * u); };
    function estado(p) {
      const t = suave(trecho(p, .05, .45)), f = suave(trecho(p, .64, .82)), S = {};
      ['x', 'y', 'meia', 'alto', 'arco', 'bico', 'cheio'].forEach(function (k) { S[k] = mix(mix(A[k], B[k], t), C[k], f); });
      S.bico = mix(suave(trecho(t, 0, .62)), 1, f); S.t = t; S.f = f; S.usa = mix(A.usa / A.meia, B.usa, t); return S;
    }
    function contorno(g, S, fat) {
      g.beginPath(); const n = 72;
      for (let i = 0; i <= n; i++) { const u = -Math.cos(Math.PI * i / n), x = (S.x + u * S.meia) * fat, y = (meioEm(S, u) - alturaEm(S, u) / 2) * fat; i ? g.lineTo(x, y) : g.moveTo(x, y); }
      for (let i = n; i >= 0; i--) { const u = -Math.cos(Math.PI * i / n); g.lineTo((S.x + u * S.meia) * fat, (meioEm(S, u) + alturaEm(S, u) / 2) * fat); }
      g.closePath();
    }
    function letras(S) {
      const k = linhas.length, some = 1 - trecho(S.f, 0, .3);
      frase.style.opacity = some.toFixed(3); frase.style.visibility = some < .01 ? 'hidden' : 'visible'; if (some < .01) return;
      linhas.forEach(function (l, r) {
        const meta = 2 * S.usa * S.meia * (k > 1 ? (r ? mix(1, .79, S.t) : mix(.8, .97, S.t)) : 1); const fun = l.f || (l.f = l.map(function (_, i) { return (i + .5) / l.length * 2 - 1; }));
        const peso = function (u) { return mix(1, .5 + .5 * alturaEm(S, u) / S.alto, S.t); };
        let e = 1, tr = mix(corpo * .035, corpo * .03, S.t);
        for (let v = 0; v < 4; v++) { // distribui as letras: a do meio é larga, a da ponta é estreita
          let tot = 0; l.forEach(function (o, i) { o.s = peso(fun[i]); tot += (o.w + tr) * o.s; }); e = meta / tot; let x = -meta / 2;
          l.forEach(function (o, i) { const w = (o.w + tr) * o.s * e; fun[i] = (x + w / 2) / S.meia; o.x = x; x += w; });
        }
        l.forEach(function (o, i) {
          if (o.vao) return; const u = fun[i], alt = alturaEm(S, u), sx = o.s * e, faixa = alt / k, sobra = (1 - S.cheio) * alt / (k + 1), hl = alt * S.cheio / k;
          let sy = hl / cap; if (o.ac) sy *= mix(1, .86, S.t);
          const pe = meioEm(S, u) - alt / 2 + (k > 1 ? sobra * (r + 1) + hl * (r + 1) : alt / 2 + hl / 2 + (o.ac ? 0 : 0));
          // inclinação: topo e base acompanham a curva, a letra fica quase em pé (como dente)
          const du = .02, incl = function (v) { return meioEm(S, v) + alturaEm(S, v) * ((k > 1 ? (r + 1) / k : .5 + S.cheio / 2) - .5); };
          const inc = (incl(u + du) - incl(u - du)) / (2 * du * S.meia), giro = Math.atan(inc) * (k > 1 ? .1 : .3), cis = inc - Math.tan(giro);
          const cs = Math.cos(giro), sn = Math.sin(giro), w = o.w;
          // matriz = giro x cisalhamento x escala, com origem no meio da base da letra
          const a = cs * sx - sn * cis * sx, b2 = sn * sx + cs * cis * sx, cc = -sn * sy, d = cs * sy; const X = S.x + o.x + (o.w + tr) * sx / 2;
          const tx = X - a * w / 2 - cc * o.b, ty = pe - b2 * w / 2 - d * o.b;
          o.el.style.transform = 'matrix(' + a.toFixed(4) + ',' + b2.toFixed(4) + ',' + cc.toFixed(4) + ',' + d.toFixed(4) + ',' + tx.toFixed(2) + ',' + ty.toFixed(2) + ')';
        });
      });
    }
    function luz(S) {
      const f = halo.width / W; h.clearRect(0, 0, halo.width, halo.height); h.globalCompositeOperation = 'lighter'; h.lineJoin = 'round';
      const forca = mix(mix(.75, 1, S.t), .62, S.f), raio = mix(1, .5, S.f) * (largo ? 1 : .55);
      contorno(h, S, f); for (let i = 0; i < 22; i++) { h.lineWidth = 250 * Math.pow(.86, i) * raio * f * 1.5; h.strokeStyle = 'rgba(255,226,170,' + (.005 + i * .0028) * forca + ')'; h.stroke(); }
    }
    function desenhar(p) {
      if (p === visto) return; visto = p; const S = estado(p); luz(S);
      c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, boca.width, boca.height); contorno(c, S, dpr);
      const y0 = (S.y - S.alto / 2) * dpr, y1 = (S.y + S.alto / 2 + S.arco * .45) * dpr, g = c.createLinearGradient(0, y0, 0, y1); const claro = trecho(S.f, .86, 1);
      if (claro < 1) { g.addColorStop(0, '#0f0805'); g.addColorStop(.45, '#24170e'); g.addColorStop(1, '#3b2718'); c.fillStyle = g; c.fill(); }
      if (claro > 0) { c.fillStyle = 'rgba(255,255,255,' + claro + ')'; c.fill(); }
      const fio = mix(3.2, 1, S.f) * dpr; c.lineJoin = 'round'; c.strokeStyle = 'rgba(255,214,140,.5)'; c.lineWidth = fio * 2.6; c.stroke(); c.strokeStyle = '#fff6df'; c.lineWidth = fio; c.stroke();
      letras(S);
      if (calmo) return;
      const sai = trecho(p, .05, .15); mostra($('intro'), 1 - sai, sai * 30);
      const an = suave(trecho(p, .4, .5)) * (1 - trecho(p, .6, .67)); $('anos').style.top = (largo ? Math.max(H * .06, meioEm(S, 0) - S.alto / 2 - H * .19) : H * .08) + 'px'; mostra($('anos'), an, 0);
      const as = suave(trecho(p, .76, .9)); mostra($('assina'), as, 0); if (as > 0) { const y = C.y + C.arco * .45 + Math.max(30, H * .05); $('assina-d').style.top = y + 'px'; }
    }
    function mostra(el, a, y) { el.style.opacity = a.toFixed(3); el.style.visibility = a < .01 ? 'hidden' : 'visible'; el.style.transform = y ? 'translate3d(0,' + y.toFixed(1) + 'px,0)' : 'none'; }
    const alvo = function () { return lim((parseFloat(getComputedStyle(palco).top) - secao.getBoundingClientRect().top) / Math.max(1, secao.offsetHeight - H)); };
    function passo() { const t = alvo(); mostrado += (t - mostrado) * .2; if (Math.abs(t - mostrado) < .0006) mostrado = t; desenhar(mostrado); if (mostrado !== t) requestAnimationFrame(passo); else rodando = false; }
    function acordar() { if (!rodando) { rodando = true; requestAnimationFrame(passo); } }
    function tudo() { medir(); if (calmo) { $('anos').style.top = H * .07 + 'px'; desenhar(.5); } else { mostrado = alvo(); desenhar(mostrado); } }
    tudo(); if (document.fonts && document.fonts.load) document.fonts.load('100px Marcellus', 'DOSÉRIA').then(tudo).catch(function () {});
    let largura = window.innerWidth; window.addEventListener('resize', function () { if (window.innerWidth === largura && window.innerWidth < 820) { acordar(); return; } largura = window.innerWidth; tudo(); });
    if (!calmo) window.addEventListener('scroll', acordar, { passive: true });
  }

  /* Serviços: tocar numa palavra mostra a explicação dela */
  function servicos() {
    const bt = Array.from(document.querySelectorAll('#lista button')), dt = Array.from(document.querySelectorAll('#detalhe > div'));
    function abre(k) { bt.forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.k === k)); }); dt.forEach(function (d) { d.classList.toggle('on', d.dataset.k === k); }); }
    bt.forEach(function (b) { b.addEventListener('click', function () { abre(b.dataset.k); const s = $('f-tema'); Array.from(s.options).forEach(function (o) { if (o.text === b.textContent.replace(/[,.\s]+$/, '').toLowerCase()) { s.value = o.value; s.dispatchEvent(new Event('change')); } }); if (window.innerWidth <= 900) { const r = $('detalhe').getBoundingClientRect(); if (r.bottom > window.innerHeight - 70) window.scrollBy({ top: r.bottom - window.innerHeight + 90, behavior: calmo ? 'auto' : 'smooth' }); } }); });
    abre('implantes');
  }

  /* Linha do sorriso: dentes desenhados em canvas, a curva muda com o controle */
  function linhaDoSorriso() {
    const cv = $('dentes'), sl = $('curva'), msg = $('curva-msg'); if (!cv || !cv.getContext) return;
    const g = cv.getContext('2d'), L = [[132, 200], [104, 176], [112, 190], [96, 160], [92, 142]]; // largura e altura: centrais, laterais, caninos, pré-molares
    function dente(x, y, w, a, rot, i) {
      g.save(); g.translate(x, y); g.rotate(rot); const m = w / 2, p = i === 2 ? .3 : .16;
      g.beginPath(); g.moveTo(-m * .66, 0); g.bezierCurveTo(-m * .74, a * .3, -m * 1.02, a * .5, -m * .98, a * .82); g.bezierCurveTo(-m * .96, a * (1 - p * .3), -m * .72, a * (i === 2 ? .95 : 1), -m * .3, a * 1.0); g.quadraticCurveTo(0, a * (i === 2 ? 1.07 : 1.012), m * .3, a); g.bezierCurveTo(m * .72, a * (i === 2 ? .95 : 1), m * .96, a * (1 - p * .3), m * .98, a * .82); g.bezierCurveTo(m * 1.02, a * .5, m * .74, a * .3, m * .66, 0); g.bezierCurveTo(m * .4, -a * .1, -m * .4, -a * .1, -m * .66, 0); g.closePath();
      let k = g.createLinearGradient(0, -a * .08, 0, a); k.addColorStop(0, '#d9c3a0'); k.addColorStop(.2, '#f1e6d2'); k.addColorStop(.62, '#fffdf8'); k.addColorStop(.9, '#f3f1ee'); k.addColorStop(1, '#d5dade'); g.fillStyle = k; g.shadowColor = 'rgba(0,0,0,.6)'; g.shadowBlur = 18; g.shadowOffsetY = 8; g.fill(); g.shadowColor = 'transparent'; g.clip();
      k = g.createLinearGradient(-m, 0, m, 0); k.addColorStop(0, 'rgba(70,44,22,.5)'); k.addColorStop(.2, 'rgba(70,44,22,.05)'); k.addColorStop(.78, 'rgba(70,44,22,.04)'); k.addColorStop(1, 'rgba(70,44,22,.46)'); g.fillStyle = k; g.fillRect(-w, -a, 2 * w, 3 * a);
      g.fillStyle = 'rgba(40,24,12,' + (i * .075) + ')'; g.fillRect(-w, -a, 2 * w, 3 * a);
      k = g.createRadialGradient(-m * .28, a * .42, 2, -m * .28, a * .42, w * .5); k.addColorStop(0, 'rgba(255,255,255,.95)'); k.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = k; g.save(); g.scale(.6, 1.35); g.fillRect(-w * 2, -a, 4 * w, 3 * a); g.restore();
      g.restore();
    }
    function desenha() {
      const v = sl.value / 100, W = 1200, H = 560, labio = function (u) { return 470 - 190 * u * u; }; g.clearRect(0, 0, W, H);
      const xs = []; let x = 0; L.forEach(function (d) { xs.push(x + d[0] / 2); x += d[0] + 1; }); const meia = x, base = function (u) { return 128 - (24 + 46 * v) * u * u; };
      // gengiva
      g.beginPath(); g.moveTo(600 - meia - 30, 20); for (let i = 0; i <= 60; i++) { const u = i / 30 - 1; g.lineTo(600 + u * (meia + 26), base(u) + 34); } g.lineTo(600 + meia + 30, 20); g.quadraticCurveTo(600, 78, 600 - meia - 30, 20); g.closePath();
      let k = g.createLinearGradient(0, 20, 0, 170); k.addColorStop(0, 'rgba(70,28,24,0)'); k.addColorStop(.5, '#8d463e'); k.addColorStop(1, '#c97e70'); g.fillStyle = k; g.fill();
      for (let i = 4; i >= 0; i--) [-1, 1].forEach(function (s) { const u = xs[i] / meia; const a = L[i][1] * (1 + (.14 * v - .1) * (1 - i * .5)) * (i === 1 ? .97 : 1); const fim = mix(292, 292 + 128 * (1 - u * u * 1.45), v); const topo = Math.min(base(u) + (i === 1 ? 12 : 0), fim - a * .7); dente(600 + s * xs[i], topo, L[i][0] * (i > 2 ? 1.04 : 1), fim - topo, -s * u * v * .1, i); });
      // lábio de baixo
      for (const q of [[26, .06], [14, .12], [5, 1]]) { g.beginPath(); for (let i = 0; i <= 60; i++) { const u = i / 30 - 1; g[i ? 'lineTo' : 'moveTo'](600 + u * 560, labio(u)); } g.lineCap = 'round'; g.lineWidth = q[0]; g.strokeStyle = q[1] === 1 ? '#fff1d0' : 'rgba(255,214,140,' + q[1] + ')'; g.stroke(); }
      const m = v < .34 ? 'Reta: os dentes da frente parecem mais curtos e o sorriso fica sério.' : v < .78 ? 'Suave: as pontas acompanham o desenho do lábio de baixo.' : 'Bem curva: os dentes da frente aparecem mais do que os outros.';
      if (msg.textContent !== m) msg.textContent = m; sl.setAttribute('aria-valuetext', m.split(':')[0]);
    }
    sl.addEventListener('input', desenha); desenha();
  }

  function mensagem() {
    const n = $('f-nome'), t = $('f-tema'), h = $('f-turno'), ir = $('f-ir');
    function monta() { const nome = n.value.trim().replace(/\s+/g, ' '); ir.href = 'https://wa.me/5527998814824?text=' + encodeURIComponent('Olá! ' + (nome ? 'Meu nome é ' + nome + '. ' : '') + 'Quero marcar uma avaliação' + (t.value ? ' sobre ' + t.value : '') + (h.value ? ', de preferência ' + h.value : '') + '. Vi o site da Amplla Odontologia.'); }
    [n, t, h].forEach(function (e) { e.addEventListener('input', monta); e.addEventListener('change', monta); }); monta();
  }

  function menu() {
    const b = $('abre'), g = $('gaveta');
    function por(v) { b.setAttribute('aria-expanded', String(v)); b.setAttribute('aria-label', v ? 'Fechar o menu' : 'Abrir o menu'); g.hidden = !v; }
    b.addEventListener('click', function () { por(g.hidden); }); g.addEventListener('click', function (e) { if (e.target.closest('a')) por(false); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !g.hidden) { por(false); b.focus(); } });
  }
  cena(); if (!$('abre')) return; // o cartão do link usa só a cena
  menu(); servicos(); linhaDoSorriso(); mensagem();
})();
