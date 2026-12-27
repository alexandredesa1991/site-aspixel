(function () {
  'use strict';
  const $ = function (id) { return document.getElementById(id); };
  const ZAP = 'https://wa.me/5527999105100?text=';
  const parado = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const lim = function (v) { return Math.max(0, Math.min(1, v)); };
  const tre = function (v, a, b) { return lim((v - a) / (b - a)); };
  const mix = function (a, b, t) { return a + (b - a) * t; };
  const suave = function (t) { return t * t * (3 - 2 * t); };
  const pousa = function (t) { return 1 - Math.pow(1 - t, 3); };

  /* A casa mora num mundo em metros. Esta conta leva um ponto (x, altura, z) para o desenho de 1880 x 1376. */
  const P = function (x, y, z) { return [((x - z) / Math.SQRT2 + 12) * 80, (9.2 - (2 * y - x - z) / Math.sqrt(6)) * 80]; };
  const NOTELHADO = function (x, v) { return P(x, 4.75 - 0.342 * v + 0.23, -0.3 + 0.94 * v + 0.08); };
  const CAM = function (pts) { return 'M' + pts.map(function (q) { return q[0].toFixed(1) + ' ' + q[1].toFixed(1); }).join('L'); };

  /* As doze placas: posição de cada recorte no desenho. As quatro da direita já estão no HTML. */
  const POS = [[639, 338], [704, 376], [769, 413], [835, 451], [900, 489], [965, 526], [544, 433], [609, 470], [674, 508], [740, 546], [805, 583], [870, 621]];
  const ORDEM = [3, 9, 2, 8, 1, 7, 0, 6];
  function placas() {
    const caixa = $('placas'), feitas = {};
    ORDEM.forEach(function (n) {
      const d = document.createElement('div'); d.className = 'placa voa';
      d.style.setProperty('--x', POS[n][0]); d.style.setProperty('--y', POS[n][1]);
      d.innerHTML = '<img class="sombra" src="./assets/sombra.webp" alt=""><img src="./assets/m' + n + '.webp" width="158" height="132" alt="">';
      caixa.appendChild(d); feitas[n] = { el: d, img: d.lastChild, som: d.firstChild };
    });
    return ORDEM.map(function (n) { return feitas[n]; });
  }

  function cotas() {
    const a = P(-8.6, -1.2, 9.5), b = P(8.6, -1.2, 9.5), t = function (q) { return 'M' + (q[0] - 12) + ' ' + (q[1] + 12) + 'l24 -24'; };
    const g1 = P(-8.6, -1.2, 8.3), g2 = P(-8.6, -1.2, 10);
    $('cotas').innerHTML = '<path d="' + CAM([a, b]) + t(a) + t(b) + CAM([g1, g2]) + '"/>' +
      '<text transform="matrix(.866 .5 -.866 .5 ' + (a[0] + 150) + ' ' + (a[1] + 128) + ')">largura do terreno</text>';
  }

  function energia() {
    const x = 5.34, p1 = [NOTELHADO(3.47, 3.4), NOTELHADO(5.75, 3.4), P(x, 3.05, 1.95), P(x, 1.75, 1.95)], p2 = [P(x, 1.75, 1.95), P(x, 1.75, 0.5)], p3 = [P(x, 1.75, 0.5), P(5.1, 1.75, -1.4)], p4 = [P(x, 1.3, 0.5), P(5.2, 0.12, 0.5), P(7.2, 0, 0.5), P(7.2, 0, 7.5), P(-7.6, 0, 7.5), P(-7.6, 1.1, 7.35)];
    const j = [P(5.1, 2.15, -1.45), P(5.1, 2.15, -2.55), P(5.1, 1.25, -2.55), P(5.1, 1.25, -1.45)];
    $('energia').innerHTML = '<path class="jan" d="' + CAM(j) + 'Z"/>' + [p1, p2, p3, p4].map(function (q) { return '<path class="q" pathLength="1" d="' + CAM(q) + '"/><path class="c" d="' + CAM(q) + '"/>'; }).join('');
    return { q: Array.from($('energia').querySelectorAll('.q')), c: Array.from($('energia').querySelectorAll('.c')), jan: $('energia').querySelector('.jan') };
  }

  function cena() {
    cotas(); const secao = $('cena'), palco = $('palco'), mesa = $('mesa');
    if (parado) return;
    document.documentElement.classList.add('motion'); const voa = placas();
    const luz = energia(), corte = $('corte'), dentro = corte.firstElementChild, fio = corte.lastElementChild, ct = $('corte-trilho'), ctd = ct.firstElementChild, quadro = $('quadro'), en = $('energia'), lupa = $('lupa'), final = $('final'), cf = $('corte-foto'), cfd = cf.firstElementChild, fim = $('fim'), brilho = $('brilho'), abre = $('abre'), cot = $('cotas'), etapas = Array.from($('etapas').children), carimbo = $('carimbo');
    const guia = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); guia.setAttribute('class', 'guia'); guia.innerHTML = '<line/><circle r="20"/>'; palco.insertBefore(guia, lupa); const linha = guia.firstChild, bola = guia.lastChild;
    const falas = [['f1', 0.185, 0.225, 0.29, 0.315], ['f2', 0.325, 0.365, 0.5, 0.53], ['f3', 0.555, 0.595, 0.675, 0.7], ['f4', 0.715, 0.755, 0.84, 0.87]].map(function (j) { j[0] = $(j[0]); return j; });
    let W = 0, H = 0, u = 1, bx = 0, by = 0, largo = true, lp = {}, mostrado = 0, rodando = false, et = -1;
    function medir() {
      mesa.style.transform = 'none'; lupa.style.transform = 'none'; const s = palco.getBoundingClientRect(), r = mesa.getBoundingClientRect(), l = lupa.getBoundingClientRect();
      W = palco.clientWidth; H = palco.clientHeight; largo = innerWidth >= 820 && W > H; u = r.width / 1880; bx = r.left - s.left; by = r.top - s.top;
      lp = { x: l.left - s.left + l.width / 2, y: l.top - s.top + l.height / 2, r: l.width / 2 };
    }
    const op = function (el, a) { el.style.opacity = a.toFixed(3); el.style.visibility = a < 0.005 ? 'hidden' : 'visible'; };
    const cortar = function (fora, den, e) { fora.style.transform = 'translateX(' + (e / 37.6).toFixed(3) + '%) skewX(-45deg)'; den.style.transform = 'skewX(45deg) translateX(' + (-e / 18.8).toFixed(3) + '%)'; };
    // câmera: escala e onde um ponto do desenho cai na tela
    const olhar = function (s, fx, fy, sx, sy) { return [s, sx - bx - fx * u * s, sy - by - fy * u * s]; };
    function render(p) {
      const A = [1, 0, 0], T = largo ? olhar(1.32, 760, 560, W * 0.66, H * 0.5) : olhar(1.3, 770, 560, W * 0.5, H * 0.4), I = largo ? olhar(1, 1184, 832, W * 0.72, H * 0.47) : olhar(1.35, 1150, 832, W * 0.42, H * 0.5), D = largo ? A : olhar(1, 940, 700, W * 0.5, H * 0.4);
      const a = suave(tre(p, 0.12, 0.27)), b = suave(tre(p, 0.52, 0.6)), c = suave(tre(p, 0.69, 0.76));
      const k = [0, 1, 2].map(function (i) { return mix(mix(mix(A[i], T[i], a), I[i], b), D[i], c); });
      mesa.style.transform = 'translate3d(' + k[1].toFixed(2) + 'px,' + k[2].toFixed(2) + 'px,0) scale(' + k[0].toFixed(4) + ')';
      // o desenho vira obra
      const e = mix(1481, 480, suave(tre(p, 0.02, 0.2))); cortar(corte, dentro, e); fio.style.opacity = 1 - tre(p, 0.17, 0.2); op(cot, 1 - tre(p, 0.03, 0.1));
      cortar(ct, ctd, mix(1481, 800, suave(tre(p, 0.2, 0.3))));
      voa.forEach(function (v, i) {
        const t = tre(p, 0.315 + i * 0.022, 0.385 + i * 0.022), h = (1 - pousa(t)) * 520 * u; v.el.style.visibility = t > 0 ? 'visible' : 'hidden';
        v.img.style.transform = 'translate3d(' + (-0.36 * h).toFixed(1) + 'px,' + (-0.93 * h).toFixed(1) + 'px,0)'; v.img.style.opacity = tre(t, 0, 0.18).toFixed(2); v.som.style.opacity = (0.5 * t * t).toFixed(2);
      });
      op(quadro, tre(p, 0.54, 0.57));
      const l = pousa(tre(p, 0.575, 0.635)) * (1 - tre(p, 0.69, 0.72)); op(lupa, l); lupa.style.transform = 'scale(' + mix(0.5, 1, l).toFixed(3) + ')'; op(guia, l);
      if (l > 0.005) { const x = bx + k[1] + 1184 * u * k[0], y = by + k[2] + 832 * u * k[0], dx = lp.x - x, dy = lp.y - y, n = Math.hypot(dx, dy) || 1, R = 62 * u * k[0]; bola.setAttribute('cx', x); bola.setAttribute('cy', y); bola.setAttribute('r', R); linha.setAttribute('x1', x + dx / n * R); linha.setAttribute('y1', y + dy / n * R); linha.setAttribute('x2', lp.x); linha.setAttribute('y2', lp.y); }
      // a energia corre
      const g = tre(p, 0.72, 0.82), lig = g >= 1; op(en, g > 0 ? 1 : 0); [[0, 0.35], [0.33, 0.45], [0.43, 0.55], [0.5, 1]].forEach(function (j, i) { luz.q[i].style.strokeDashoffset = (1 - tre(g, j[0], j[1])).toFixed(3); luz.q[i].style.opacity = tre(g, j[0], j[1]) > 0 ? 1 : 0; luz.c[i].style.opacity = lig ? 1 : 0; }); luz.jan.style.opacity = (tre(g, 0.5, 0.65) * 0.8).toFixed(2);
      const z = tre(p, 0.725, 0.86); op(brilho, z > 0 && z < 1 ? 1 : 0); brilho.firstChild.style.transform = 'translate3d(' + mix(-60, 330, suave(z)).toFixed(1) + '%,0,0) skewX(-45deg)';
      mesa.classList.toggle('ligada', lig && p < 0.95);
      // a foto entra pelo mesmo corte
      const f = suave(tre(p, 0.855, 0.95)), E = mix(W + H + 10, -10, f); final.style.visibility = f > 0 ? 'visible' : 'hidden'; cf.style.transform = 'translate3d(' + E.toFixed(1) + 'px,0,0) skewX(-45deg)'; cfd.style.transform = 'skewX(45deg) translate3d(' + (-E).toFixed(1) + 'px,0,0)';
      const m = pousa(tre(p, 0.915, 0.985)); op(fim, m); fim.style.transform = 'translate3d(0,' + ((1 - m) * 40).toFixed(1) + 'px,0)';
      // textos e carimbo
      const t = tre(p, 0.03, 0.11); op(abre, 1 - t); abre.style.transform = 'translate3d(0,' + (-t * 40).toFixed(1) + 'px,0)';
      falas.forEach(function (j) { const n = pousa(tre(p, j[1], j[2])), o = tre(p, j[3], j[4]); op(j[0], n * (1 - o)); j[0].style.transform = 'translate3d(0,' + ((1 - n) * 34 - o * 24).toFixed(1) + 'px,0)'; });
      const q = p < 0.2 ? 0 : p < 0.315 ? 1 : p < 0.54 ? 2 : p < 0.72 ? 3 : 4; if (q !== et) { et = q; etapas.forEach(function (s, i) { s.style.display = i === q ? 'block' : 'none'; }); }
      op(carimbo, 1 - tre(p, 0.86, 0.9));
    }
    const alvo = function () { return lim(-secao.getBoundingClientRect().top / Math.max(1, secao.offsetHeight - H)); };
    function passo() { const t = alvo(); mostrado += (t - mostrado) * 0.17; if (Math.abs(t - mostrado) < 0.0004) mostrado = t; render(mostrado); if (mostrado !== t) requestAnimationFrame(passo); else rodando = false; }
    function acordar() { if (!rodando && alvo() !== mostrado) { rodando = true; requestAnimationFrame(passo); } }
    medir(); mostrado = alvo(); render(mostrado); addEventListener('scroll', acordar, { passive: true });
    let larg = innerWidth; addEventListener('resize', function () { if (innerWidth === larg && palco.clientHeight === H) return; larg = innerWidth; medir(); render(mostrado); acordar(); });
  }

  function menu() {
    const b = $('hamb'), g = $('gaveta'), t = $('cabeca'), cena = $('cena');
    const passou = function () { return cena.getBoundingClientRect().bottom < innerHeight * .97; };
    const abrir = function (s) { b.setAttribute('aria-expanded', s); b.setAttribute('aria-label', s ? 'Fechar menu' : 'Abrir menu'); g.hidden = !s; t.classList.toggle('desceu', s || passou()); };
    b.addEventListener('click', function () { abrir(b.getAttribute('aria-expanded') !== 'true'); });
    g.addEventListener('click', function (e) { if (e.target.closest('a')) abrir(false); });
    addEventListener('keydown', function (e) { if (e.key === 'Escape' && !g.hidden) { abrir(false); b.focus(); } });
    const ver = function () { if (g.hidden) t.classList.toggle('desceu', passou()); }; addEventListener('scroll', ver, { passive: true }); ver();
  }

  /* Folha 1: a obra escolhida troca o desenho, e o carimbo vira a mensagem. */
  function folha() {
    const NOME = { casa: 'Casa', agro: 'Sítio ou fazenda', empresa: 'Empresa' }, bts = Array.from($('tipos').children), qds = Array.from($('quadros').children), form = $('ficha'); let obra = 'casa';
    const val = function (n) { const e = form.querySelector('input[name=' + n + ']:checked'); return e ? e.value : ''; };
    function escrever() {
      const c = $('cidade').value.trim(), n = $('nome').value.trim(), t = val('telha'), l = val('conta');
      const m = 'Olá! ' + (n ? 'Sou ' + n + '. ' : '') + 'Preenchi a folha 1 no site da Tática Solar. Obra: ' + NOME[obra].toLowerCase() + '.' + (c ? ' Cidade: ' + c + '.' : '') + (t ? ' Onde vão as placas: ' + t + '.' : '') + (l ? ' Conta de luz: ' + l + ' por mês.' : '') + ' Qual é o próximo passo?';
      $('msg').textContent = m; $('enviar').href = ZAP + encodeURIComponent(m);
    }
    function escolher(o, foco) {
      obra = o; bts.forEach(function (b) { const s = b.dataset.o === o; b.setAttribute('aria-checked', s ? 'true' : 'false'); b.tabIndex = s ? 0 : -1; if (s && foco) b.focus(); });
      qds.forEach(function (q) { q.classList.toggle('ativo', q.dataset.o === o); }); $('c-obra').textContent = NOME[o]; escrever();
    }
    bts.forEach(function (b, i) {
      b.addEventListener('click', function () { escolher(b.dataset.o); });
      b.addEventListener('keydown', function (e) { const s = /^Arrow(Down|Right)$/.test(e.key) ? 1 : /^Arrow(Up|Left)$/.test(e.key) ? -1 : 0; if (s) { e.preventDefault(); escolher(bts[(i + s + bts.length) % bts.length].dataset.o, true); } });
    });
    form.addEventListener('input', escrever); form.addEventListener('change', escrever); form.addEventListener('submit', function (e) { e.preventDefault(); $('enviar').click(); });
    escrever();
    if (!parado && 'IntersectionObserver' in window) { qds[0].classList.remove('ativo'); const io = new IntersectionObserver(function (v) { if (v[0].isIntersecting) { io.disconnect(); escolher(obra); } }, { threshold: 0.35 }); io.observe($('quadros')); }
  }
  cena(); menu(); folha();
})();
