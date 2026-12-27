(function () {
  'use strict';
  const $ = function (id) { return document.getElementById(id); };
  const ZAP = 'https://wa.me/5527998807253?text=';
  const parado = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const lim = function (v) { return Math.max(0, Math.min(1, v)); };
  const tre = function (v, a, b) { return lim((v - a) / (b - a)); };
  const mix = function (a, b, t) { return a + (b - a) * t; };
  const suave = function (t) { return t * t * (3 - 2 * t); };
  const sai = function (t) { return 1 - Math.pow(1 - t, 3); };

  /* Cena: a câmera chega perto da chapa, a luz para em cada ponto e o lápis dourado explica.
     Medidas em unidades da chapa: 300 de largura, 150 de altura, zero no centro. */
  function cena() {
    const secao = $('cena'), palco = $('palco'), chapa = $('img-chapa');
    if (!secao || parado) return;
    document.documentElement.classList.add('motion');
    const mundo = $('mundo'), perto = $('perto'), pino = $('pino'), coroa = $('coroa'), foco = $('foco'), noite = $('noite'), contorno = $('contorno'), credito = palco.querySelector('.credito'), penumbra = palco.querySelector('.penumbra');
    const lapisCena = $('lapis-cena'), riscos = { falta: $('r-falta'), medida: $('r-medida'), nervo: $('r-nervo') }, nomes = { osso: $('n-osso'), nervo: $('n-nervo') }, marca = $('r-marca');
    const MARCA = { x: 69.05, y: 9.0, ang: -11.46, k: 0.0272 };
    let W = 0, H = 0, largo = true, base = {}, k1 = 1, mostrado = 0, rodando = false;

    function medir() {
      mundo.style.transform = 'none';
      W = palco.clientWidth; H = palco.clientHeight; largo = W >= 820;
      const r = chapa.getBoundingClientRect(), s = palco.getBoundingClientRect();
      base = { k: r.width / 300, x: r.left - s.left + r.width / 2, y: r.top - s.top + r.height / 2 };
      k1 = largo ? Math.min(Math.max(H / 66, W / 112), W / 92) : Math.min(W / 50, H / 74);
      [perto, lapisCena].forEach(function (e) { e.style.width = e.style.height = (76 * k1).toFixed(1) + 'px'; });
      const f = ((largo ? 20 : 17) / k1).toFixed(2); nomes.osso.setAttribute('font-size', f); nomes.nervo.setAttribute('font-size', f);
    }
    const op = function (el, a) { el.style.opacity = a.toFixed(3); el.style.visibility = a < 0.005 ? 'hidden' : 'visible'; };
    const mover = function (el, x, y, extra) { el.style.transform = 'translate3d(' + x.toFixed(2) + 'px,' + y.toFixed(2) + 'px,0)' + (extra || ''); };
    const riscar = function (el, q, a) { op(el, q <= 0 ? 0 : a); const d = (1 - q).toFixed(3); if (el.dataset.d !== d) { el.dataset.d = d; el.style.strokeDashoffset = d; } };

    function render(p) {
      const chega = suave(tre(p, 0.03, 0.2)), fecha = suave(tre(p, 0.835, 0.94)), apaga = suave(tre(p, 0.85, 0.95));
      const k = base.k * Math.pow(k1 / base.k, chega), peso = (k - base.k) / (k1 - base.k || 1);
      const fx = 55, fy = 8 + 7 * suave(tre(p, 0.3, 0.4)) * (1 - suave(tre(p, 0.6, 0.72)));
      const ox = mix(base.x + fx * base.k, largo ? W * 0.69 : W * 0.5, peso) - fx * k, oy = mix(base.y + fy * base.k, largo ? H * 0.52 : H * 0.36, peso) - fy * k;
      const s = k / base.k;
      mover(mundo, ox - s * base.x, oy - s * base.y, ' scale(' + s.toFixed(4) + ')');
      mover(perto, ox + 22 * k, oy - 26 * k, ' scale(' + (k / k1).toFixed(4) + ')'); op(perto, tre(chega, 0.35, 0.8)); lapisCena.style.transform = perto.style.transform;
      // o implante desce, depois a parte de cima
      const desce = suave(tre(p, 0.5, 0.6)), sobe = suave(tre(p, 0.655, 0.73)), u = k1;
      op(pino, tre(desce, 0, 0.18)); pino.style.transform = 'rotate(-8deg) translate3d(0,' + (-15 * u * (1 - desce)).toFixed(1) + 'px,0)';
      op(coroa, tre(sobe, 0, 0.4)); coroa.style.transform = 'rotate(-8deg) translate3d(0,' + (-7 * u * (1 - sobe)).toFixed(1) + 'px,0)';
      // a luz: só o trecho da vez fica aceso
      const vai = suave(tre(p, 0.05, 0.2)), osso = suave(tre(p, 0.31, 0.4)), volta = suave(tre(p, 0.48, 0.58)), dente = suave(tre(p, 0.73, 0.79));
      let lx = mix(-70, 54, vai), ly = mix(-4, 4, vai), r = mix(60, 21, vai);
      lx = mix(lx, 57, osso); ly = mix(ly, 23, osso); r = mix(r, 23, osso);
      lx = mix(lx, 54.5, volta); ly = mix(ly, 14, volta); r = mix(r, 25, volta);
      lx = mix(lx, 69, dente); ly = mix(ly, 10, dente); r = mix(r, 19, dente);
      const R = r * 1.5 * k * 5; mover(foco, lx * k + ox - 300, ly * k + oy - 300, ' scale(' + (R / 300).toFixed(4) + ')'); op(foco, suave(tre(p, 0.05, 0.17)));
      // o lápis
      const m = 1 - tre(p, 0.47, 0.51);
      riscar(riscos.falta, sai(tre(p, 0.17, 0.25)), 1 - tre(p, 0.3, 0.34)); riscar(riscos.medida, tre(p, 0.35, 0.42), m); riscar(riscos.nervo, tre(p, 0.38, 0.46), m);
      op(nomes.osso, tre(p, 0.37, 0.41) * m); op(nomes.nervo, tre(p, 0.4, 0.43) * m);
      // o último traço contorna o dente vizinho, que tem a forma da marca
      const alt = largo ? Math.min(H * 0.4, 380) : Math.min(H * 0.36, 300), esc = mix(MARCA.k * k, alt / 833, fecha) * 4;
      const x0 = MARCA.x * k + ox, y0 = MARCA.y * k + oy, cy = (largo ? 0.34 : 0.36) * H + mix(0, -101 * alt / 833, 1);
      mover(contorno, mix(x0, W / 2, fecha), mix(y0, cy, fecha), ' rotate(' + (MARCA.ang * (1 - fecha)).toFixed(2) + 'deg) scale(' + esc.toFixed(4) + ')');
      riscar(marca, suave(tre(p, 0.745, 0.83)), 1); op(noite, apaga);
      // textos
      const t = tre(p, 0.03, 0.1); mostrar($('abre'), 1 - t, -t * 50); op(penumbra, 1 - tre(p, 0.03, 0.14)); op(credito, 1 - tre(p, 0.84, 0.9));
      falas.forEach(function (j) { const e = sai(tre(p, j[1], j[2])), o = tre(p, j[3], j[4]); mostrar(j[0], e * (1 - o), (1 - e) * 34 - o * 26); });
      const f = sai(tre(p, 0.89, 0.97)); mostrar($('fim'), f, (1 - f) * 30);
    }
    const falas = [['f1', 0.16, 0.22, 0.29, 0.33], ['f2', 0.34, 0.39, 0.46, 0.5], ['f3', 0.51, 0.55, 0.62, 0.65], ['f4', 0.66, 0.7, 0.76, 0.79]].map(function (j) { j[0] = $(j[0]); return j; });
    function mostrar(el, a, y) { op(el, a); mover(el, 0, y); }

    const alvo = function () { return lim(-secao.getBoundingClientRect().top / Math.max(1, secao.offsetHeight - H)); };
    function passo() {
      const t = alvo(); mostrado += (t - mostrado) * 0.17; if (Math.abs(t - mostrado) < 0.0005) mostrado = t;
      render(mostrado); if (mostrado !== t) requestAnimationFrame(passo); else rodando = false;
    }
    function acordar() { if (!rodando && alvo() !== mostrado) { rodando = true; requestAnimationFrame(passo); } }
    medir(); mostrado = alvo(); render(mostrado);
    addEventListener('scroll', acordar, { passive: true });
    let larg = innerWidth;
    addEventListener('resize', function () { if (innerWidth === larg && palco.clientHeight === H) return; larg = innerWidth; medir(); render(mostrado); acordar(); });
  }

  function menu() {
    const b = $('hamb'), g = $('gaveta'), t = $('cabeca');
    const abrir = function (s) { b.setAttribute('aria-expanded', s); b.setAttribute('aria-label', s ? 'Fechar menu' : 'Abrir menu'); g.hidden = !s; t.classList.toggle('desceu', s || passou()); };
    const cena = $('cena'), passou = function () { return cena.getBoundingClientRect().bottom < innerHeight * .97; };
    b.addEventListener('click', function () { abrir(b.getAttribute('aria-expanded') !== 'true'); });
    g.addEventListener('click', function (e) { if (e.target.closest('a')) abrir(false); });
    addEventListener('keydown', function (e) { if (e.key === 'Escape' && !g.hidden) { abrir(false); b.focus(); } });
    const ver = function () { if (g.hidden) t.classList.toggle('desceu', passou()); };
    addEventListener('scroll', ver, { passive: true }); ver();
  }

  function pergunte() {
    const Q = ['Falta um dente: o que dá para fazer?', 'Como sei se tenho osso para implante?', 'Dá para trocar a dentadura por dentes fixos?', 'Dá para rever um dente já tratado?'];
    const opcoes = Array.from($('perguntas').children), pontos = Array.from(document.querySelectorAll('.ponto')), luz = $('luz'), lapis = $('lapis'), nome = $('nome'), form = $('bilhete');
    let q = 0;
    function escrever() {
      const rx = (form.querySelector('input[name=rx]:checked') || {}).value, n = nome.value.trim();
      const t = 'Olá! ' + (n ? 'Sou ' + n + '. ' : '') + 'Vi o site da Oral SR e tenho uma pergunta. ' + Q[q] + (rx === 'sim' ? ' Já tenho radiografia e posso levar.' : rx === 'nao' ? ' Ainda não tenho radiografia.' : '') + ' Quero marcar uma avaliação.';
      $('msg').textContent = t; $('enviar').href = ZAP + encodeURIComponent(t);
    }
    function escolher(i, foco) {
      q = i;
      opcoes.forEach(function (o, k) { o.setAttribute('aria-checked', k === i ? 'true' : 'false'); o.tabIndex = k === i ? 0 : -1; });
      pontos.forEach(function (p) { p.classList.toggle('ativo', +p.dataset.q === i); });
      const p = pontos.find(function (x) { return +x.dataset.q === i; }), x = parseFloat(p.style.getPropertyValue('--x')), y = parseFloat(p.style.getPropertyValue('--y'));
      luz.style.transform = 'translate(' + (x / 2.6) + '%,' + (y / 5.2) + '%)';
      lapis.style.transform = 'translate(' + (x / 0.15) + '%,' + (y / 0.30) + '%)';
      lapis.classList.remove('traca'); void lapis.getBoundingClientRect(); lapis.classList.add('traca');
      if (foco) opcoes[i].focus();
      escrever();
    }
    opcoes.forEach(function (o, i) {
      o.addEventListener('click', function () { escolher(i); });
      o.addEventListener('keydown', function (e) { const s = /^Arrow(Down|Right)$/.test(e.key) ? 1 : /^Arrow(Up|Left)$/.test(e.key) ? -1 : 0; if (s) { e.preventDefault(); escolher((i + s + opcoes.length) % opcoes.length, true); } });
    });
    pontos.forEach(function (p) { p.addEventListener('click', function () { escolher(+p.dataset.q); }); });
    form.addEventListener('change', escrever); nome.addEventListener('input', escrever); form.addEventListener('submit', function (e) { e.preventDefault(); $('enviar').click(); });
    escolher(0);
  }

  document.addEventListener('DOMContentLoaded', function () { menu(); pergunte(); cena(); });
})();
