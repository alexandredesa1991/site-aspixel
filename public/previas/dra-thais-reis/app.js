(function () {
  'use strict';
  document.documentElement.classList.add('js');
  const $ = function (id) { return document.getElementById(id); };
  const movimento = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const limitar = function (v) { return Math.max(0, Math.min(1, v)); };
  const trecho = function (v, a, b) { return limitar((v - a) / (b - a)); };
  const suave = function (t) { return t * t * (3 - 2 * t); };

  // A assinatura: uma linha só, em unidades de 760 x 640.
  const VB = [760, 640];
  const PONTOS = [[238,132],[246,92],[270,66],[296,74],[300,120],[292,200],[280,276],[258,334],[214,358],[168,336],[142,284],[132,214],[142,142],[178,82],[238,44],[312,28],[388,38],[442,76],[452,126],[420,170],[362,194],[308,198],[276,186],[284,166],[314,182],[352,232],[400,296],[456,342],[526,360],[600,344],[664,336],[708,372],[716,440],[690,520],[610,574],[480,592],[320,592],[170,590],[76,590],[40,602],[78,616],[220,614],[420,606],[600,592],[738,560]];
  function linha() {
    const P = PONTOS, bruto = [];
    const cr = function (a, b, c, d, t) { const t2 = t * t, t3 = t2 * t; return .5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t2 + (3 * b - a - 3 * c + d) * t3); };
    for (let i = 0; i < P.length - 1; i++) { const a = P[i - 1] || P[i], b = P[i], c = P[i + 1], d = P[i + 2] || c; for (let k = 0; k < 24; k++) bruto.push([cr(a[0], b[0], c[0], d[0], k / 24), cr(a[1], b[1], c[1], d[1], k / 24)]); }
    bruto.push(P[P.length - 1]);
    const pts = [bruto[0]]; let resto = 0; const PASSO = 3;
    for (let i = 1; i < bruto.length; i++) { let a = bruto[i - 1], b = bruto[i], L = Math.hypot(b[0] - a[0], b[1] - a[1]), s = PASSO - resto; while (s <= L) { pts.push([a[0] + (b[0] - a[0]) * s / L, a[1] + (b[1] - a[1]) * s / L]); s += PASSO; } resto = L - (s - PASSO); }
    // suaviza duas vezes para a linha não ter quinas
    for (let v = 0; v < 3; v++) for (let i = 2; i < pts.length - 2; i++) pts[i] = [(pts[i - 2][0] + pts[i - 1][0] * 2 + pts[i][0] * 2 + pts[i + 1][0] * 2 + pts[i + 2][0]) / 8, (pts[i - 2][1] + pts[i - 1][1] * 2 + pts[i][1] * 2 + pts[i + 1][1] * 2 + pts[i + 2][1]) / 8];
    const n = pts.length, larg = [], nx = [], ny = [];
    for (let i = 0; i < n; i++) { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)], d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, dx = (b[0] - a[0]) / d, dy = (b[1] - a[1]) / d; nx[i] = -dy; ny[i] = dx; const desce = Math.max(0, dy * .93 + dx * .3); larg[i] = 3.4 + 19 * Math.pow(desce, 1.7); const u = i / n; if (u > .8) larg[i] = 3 + 5.4 * Math.sin(Math.PI * Math.min(1, (u - .8) / .2)); }
    for (let v = 0; v < 26; v++) for (let i = 1; i < n - 1; i++) larg[i] = (larg[i - 1] + larg[i] * 2 + larg[i + 1]) / 4;
    for (let i = 0; i < 26; i++) { const k = .3 + .7 * i / 26; larg[i] *= k; larg[n - 1 - i] *= .1 + .9 * i / 26; }
    // onde a linha passa por cima dela mesma, começa um trecho novo (para a sombra cair no trecho de baixo)
    const cortes = [0]; let dentro = false;
    for (let i = 60; i < n; i++) { let perto = false; for (let j = 0; j < i - 60; j += 3) if (Math.abs(pts[i][0] - pts[j][0]) < 17 && Math.abs(pts[i][1] - pts[j][1]) < 17) { perto = true; break; } if (perto && !dentro) cortes.push(Math.max(0, i - 8)); dentro = perto; }
    return { pts: pts, larg: larg, nx: nx, ny: ny, n: n, cortes: cortes };
  }
  // Faixa de largura variável. desl: quanto vai na direção da luz; esc: fração da largura; brilho: só onde a luz bate.
  function faixa(c, T, a, b, esc, desl, brilho, mais) {
    if (b - a < 2) return; const LX = -.55, LY = -.83, e = [], d = [];
    for (let i = a; i <= b; i++) {
      let l = T.nx[i] * LX + T.ny[i] * LY, w = T.larg[i], m = w * esc / 2 + (mais || 0);
      if (brilho) m *= Math.pow(Math.abs(l), brilho);
      const o = w * desl * l, x = T.pts[i][0] + T.nx[i] * o, y = T.pts[i][1] + T.ny[i] * o;
      e.push(x + T.nx[i] * m, y + T.ny[i] * m); d.push(x - T.nx[i] * m, y - T.ny[i] * m);
    }
    c.beginPath(); c.moveTo(e[0], e[1]); for (let i = 2; i < e.length; i += 2) c.lineTo(e[i], e[i + 1]); for (let i = d.length - 2; i >= 0; i -= 2) c.lineTo(d[i], d[i + 1]); c.closePath(); c.fill();
    if (!brilho) { const r = T.larg[b] * esc / 2; c.beginPath(); c.arc(T.pts[b][0], T.pts[b][1], r, 0, 7); c.fill(); }
  }
  function tinta(c, s, T, ate) {
    const fim = Math.min(T.n - 1, Math.round(ate * (T.n - 1)));
    if (s) { s.fillStyle = '#4a1f1c'; faixa(s, T, 0, fim, 1, 0, 0, .6); }
    for (let k = 0; k < T.cortes.length; k++) {
      const a = T.cortes[k]; if (a > fim) break; const b = Math.min(fim, (T.cortes[k + 1] || T.n) + 1 - 0);
      if (k) { c.globalCompositeOperation = 'source-atop'; c.save(); c.translate(3.4, 5); c.fillStyle = 'rgba(30,2,8,.16)'; const f = Math.min(b, a + 26); faixa(c, T, a, f, 1.7, 0, 0, 2.4); faixa(c, T, a, f, 1.3, 0, 0, 1.2); faixa(c, T, a, f, 1, 0, 0, 0); c.restore(); c.globalCompositeOperation = 'source-over'; }
      // tubo de laca: várias faixas, da borda escura ao meio claro
      const nz = T.camadas || 9; for (let z = 0; z < nz; z++) { const t = z / (nz - 1); c.fillStyle = 'rgb(' + Math.round(62 + 96 * t) + ',' + Math.round(6 + 34 * t) + ',' + Math.round(22 + 50 * t) + ')'; faixa(c, T, a, b, 1 - .74 * t, .2 * t, 0); }
      c.fillStyle = 'rgba(255,214,214,.5)'; faixa(c, T, a, b, .2, .25, 1.4);
      c.fillStyle = 'rgba(255,246,242,.92)'; faixa(c, T, a, b, .09, .27, 2.4);
    }
  }

  const T = linha();
  const densidade = function () { return Math.min(2, window.devicePixelRatio || 1); };

  // Cena: a linha assina a parede conforme a rolagem
  function cena() {
    const secao = $('cena'), palco = $('palco'), frase = $('frase'), topo = $('cabecalho'), flutua = $('flutua');
    const tela = $('tinta'), tela2 = $('sombra'), c = tela.getContext('2d'), s = tela2.getContext('2d');
    let mostrado = 0, rodando = false, feito = -1;
    document.documentElement.classList.toggle('motion', movimento);
    function mede() {
      const L = frase.clientWidth, d = densidade(); tela.width = Math.round(L * d); tela.height = Math.round(L * d * VB[1] / VB[0]);
      tela2.width = 380; tela2.height = 320; feito = -1;
    }
    function poe(el, a, y) { el.style.opacity = a.toFixed(3); el.style.visibility = a < .01 ? 'hidden' : 'visible'; el.style.transform = 'translate3d(0,' + y.toFixed(1) + 'px,0)'; }
    function desenha(p) {
      const sai = trecho(p, .04, .15); poe($('titulo'), 1 - sai, -sai * 50); poe($('intro'), 1 - trecho(p, .02, .1), 0);
      const ate = trecho(p, .1, .8), a = suave(trecho(p, .42, .52)), b = suave(trecho(p, .52, .64)), q = suave(trecho(p, .8, .9));
      poe($('frase-um'), a, (1 - a) * 16); poe($('frase-dois'), b, (1 - b) * 22); poe($('frase-quem'), q, (1 - q) * 12);
      if (Math.abs(ate - feito) > .0004) {
        feito = ate; c.setTransform(1, 0, 0, 1, 0, 0); s.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, tela.width, tela.height); s.clearRect(0, 0, 380, 320);
        if (ate > .002) { c.scale(tela.width / VB[0], tela.width / VB[0]); s.scale(.5, .5); tinta(c, s, T, ate); }
      }
    }
    const alvo = function () { return limitar(-secao.getBoundingClientRect().top / Math.max(1, secao.offsetHeight - palco.clientHeight)); };
    function laco() {
      const t = movimento ? alvo() : 0; mostrado += (t - mostrado) * .16; if (Math.abs(t - mostrado) < .0005) mostrado = t;
      if (movimento) desenha(mostrado);
      const fundo = secao.getBoundingClientRect().bottom, passou = fundo < 90; topo.classList.toggle('solido', fundo < palco.clientHeight - 8 || !$('gaveta').hidden || (!movimento && window.scrollY > 60)); flutua.classList.toggle('aparece', passou);
      if (mostrado !== t) requestAnimationFrame(laco); else rodando = false;
    }
    function acorda() { if (!rodando) { rodando = true; requestAnimationFrame(laco); } }
    mede(); mostrado = movimento ? alvo() : 0; acorda();
    window.addEventListener('scroll', acorda, { passive: true });
    window.addEventListener('resize', function () { mede(); acorda(); });
  }

  // A dose: a mesma letra com a largura multiplicada
  function dose() {
    const barra = $('dose-barra'), tela = $('dose-tela'), fala = $('dose-fala'), c = tela.getContext('2d');
    const falas = ['Com pouca tinta, a letra ainda é a mesma.', 'Aqui já dá para notar que mexeram.', 'Agora virou outra letra. Por isso a dose vem depois da avaliação.'];
    let pedido = false, ultima = 0; const FIM = 600;
    function pinta() {
      pedido = false; const v = barra.value / 100, k = .5 + v * v * 6.2, grosso = v * v * 15, L = tela.clientWidth, d = densidade();
      tela.width = Math.round(L * d); tela.height = Math.round(L * d * .86);
      const U = Object.assign({}, T, { camadas: 24, larg: T.larg.map(function (w, i) { return (w * k + grosso) * Math.min(1, i / 20 + .25) * Math.min(1, (FIM - i) / 60 + .04); }) });
      const e = tela.width / 1000 * 1.7; c.setTransform(e, 0, 0, e, -34 * e, 58 * e);
      c.save(); c.translate(5, 9); c.fillStyle = 'rgba(93,13,36,.07)'; [16, 10, 5, 1].forEach(function (m) { faixa(c, U, 0, FIM, 1, 0, 0, m / 2); }); c.restore();
      tinta(c, null, U, FIM / (T.n - 1));
      const n = v < .42 ? 0 : v < .72 ? 1 : 2; if (n !== ultima) { ultima = n; fala.textContent = falas[n]; }
    }
    function pede() { if (!pedido) { pedido = true; requestAnimationFrame(pinta); } }
    barra.addEventListener('input', pede); window.addEventListener('resize', pede); pede();
  }

  function menu() {
    const b = $('menu'), g = $('gaveta');
    function abre(sim) { b.setAttribute('aria-expanded', String(sim)); b.setAttribute('aria-label', sim ? 'Fechar menu' : 'Abrir menu'); g.hidden = !sim; if (sim) $('cabecalho').classList.add('solido'); }
    b.addEventListener('click', function () { abre(g.hidden); });
    g.addEventListener('click', function (e) { if (e.target.closest('a')) abre(false); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !g.hidden) { abre(false); b.focus(); } });
  }

  function mensagem() {
    const f = $('papel'), fio = $('assine-fio');
    function monta() {
      const d = new FormData(f), nome = (d.get('nome') || '').trim(), a = d.get('assunto');
      const t = 'Olá! ' + (nome ? 'Meu nome é ' + nome + '. ' : '') + 'Vi o site da Dra. Thaís Reis e gostaria de agendar uma avaliação em ' + d.get('cidade') + (a ? ' para conversar sobre ' + a : '') + '.' + (d.get('cidade') !== 'Nova Venécia' ? ' Quais são as próximas datas?' : '');
      $('previa').textContent = t; $('enviar').href = 'https://wa.me/5527998261891?text=' + encodeURIComponent(t);
    }
    f.addEventListener('input', monta); f.addEventListener('submit', function (e) { e.preventDefault(); $('enviar').click(); }); monta();
    if (movimento && 'IntersectionObserver' in window) {
      fio.style.strokeDasharray = 1; fio.style.strokeDashoffset = 1;
      new IntersectionObserver(function (e, o) { if (e[0].isIntersecting) { fio.style.transition = 'stroke-dashoffset 1.4s cubic-bezier(.4,0,.2,1)'; fio.style.strokeDashoffset = 0; o.disconnect(); } }, { threshold: .9 }).observe(fio.parentNode);
    }
  }

  cena(); dose(); menu(); mensagem();
})();
