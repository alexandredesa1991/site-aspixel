(function () {
  'use strict';
  const $ = function (id) { return document.getElementById(id); };
  const lim = function (v) { return v < 0 ? 0 : v > 1 ? 1 : v; };
  const faixa = function (v, a, b) { return lim((v - a) / (b - a)); };
  const suave = function (t) { return t * t * (3 - 2 * t); };
  const mistura = function (a, b, t) { return a + (b - a) * t; };
  const raiz = document.documentElement, viva = raiz.classList.contains('viva');

  /* Um laço só para a página: cada tarefa devolve true enquanto ainda tem o que mover. */
  const tarefas = []; let rodando = false;
  function passo(agora) { let mais = false; for (const t of tarefas) if (t(agora)) mais = true; if (mais) requestAnimationFrame(passo); else rodando = false; }
  function acordar() { if (!rodando) { rodando = true; requestAnimationFrame(passo); } }

  function menu() {
    const b = $('menu'), g = $('gaveta'), topo = $('cabecalho'), cena = $('cena'), barra = $('barra');
    const abre = function (v) { b.setAttribute('aria-expanded', v); b.setAttribute('aria-label', v ? 'Fechar menu' : 'Abrir menu'); g.hidden = !v; topo.classList.toggle('aberto', v); };
    b.addEventListener('click', function () { abre(g.hidden); });
    g.addEventListener('click', function (e) { if (e.target.closest('a')) abre(false); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !g.hidden) { abre(false); b.focus(); } });
    const olha = function () { const f = cena.getBoundingClientRect().bottom; topo.classList.toggle('solto', f < innerHeight - 24); barra.classList.toggle('sobe', f < innerHeight * 0.5); };
    olha(); addEventListener('scroll', olha, { passive: true });
  }

  /* Cena: o tubo de luz atravessa a foto da oficina. */
  function cena() {
    if (!viva || !window.criarLuz) return;
    const alta = matchMedia('(max-aspect-ratio: 1/1)').matches, s = document.createElement('script');
    s.src = alta ? './foto-alta.js' : './foto-larga.js';
    s.onload = function () { const i = new Image(); i.onload = function () { montar(i); }; i.src = window.FOTO.src; };
    s.onerror = parar; document.head.appendChild(s);
    function parar() { raiz.classList.remove('viva', 'acesa'); }
    function montar(img) {
      const secao = $('cena'), palco = $('palco'), luz = window.criarLuz($('luz'), window.FOTO, img); if (!luz) { parar(); return; }
      let W = 0, H = 0, p = 0, inicio = 0, visivel = true, sujo = true, x = -1, mx = null, mt = 0, inf = 0, zona = [0, 0, 1, 1];
      const alvo = function () { return lim(-secao.getBoundingClientRect().top / Math.max(1, secao.offsetHeight - H)); };
      function caixa(el) { const r = el.getBoundingClientRect(), q = palco.getBoundingClientRect(); return [r.left - q.left + r.width / 2, r.top - q.top + r.height / 2, r.width / 2 + 10, r.height / 2 + 10]; }
      function medir() {
        if (palco.clientWidth === W && Math.abs(palco.clientHeight - H) < 90) return;
        W = palco.clientWidth; H = palco.clientHeight; luz.medir(W, H, Math.min(devicePixelRatio || 1, W > 819 ? 1.5 : 2)); sujo = true;
      }
      function mostra(el, a, y) { el.style.opacity = a.toFixed(3); el.style.visibility = a < 0.01 ? 'hidden' : 'visible'; el.style.transform = 'translate3d(0,' + y.toFixed(1) + 'px,0)'; }
      function quadro(agora) {
        const largo = W > 819, nasce = agora - inicio;
        const h = 1 - faixa(p, 0.05, 0.13); mostra($('abre'), h, -(1 - h) * 40);
        const u = suave(faixa(p, 0.16, 0.23)) * (1 - faixa(p, 0.33, 0.39)); mostra($('fala1'), u, (1 - faixa(p, 0.16, 0.23)) * 30);
        const d = suave(faixa(p, 0.42, 0.48)) * (1 - faixa(p, 0.56, 0.61)); mostra($('fala2'), d, (1 - faixa(p, 0.42, 0.48)) * 30);
        const a = suave(faixa(p, 0.80, 0.88)); mostra($('assina'), a, (1 - a) * 30);
        const vez = h > 0.02 ? [$('abre'), h] : u > 0.02 ? [$('fala1'), u] : d > 0.02 ? [$('fala2'), d] : null;
        if (vez) { zona = caixa(vez[0]); zona[4] = vez[1]; } else zona[4] = 0;
        /* caminho do tubo: começa à direita, vai até a ponta e volta revelando tudo */
        const ida = suave(faixa(p, 0.05, 0.25)), volta = faixa(p, 0.28, 0.67);
        let base = mistura(mistura(largo ? 0.66 : 0.68, largo ? 0.10 : 0.06, ida), 1.14, volta * volta * (3 - 2 * volta) * 0.6 + volta * 0.4);
        const parado = agora - mt > 1500; inf += ((mx === null || parado || p > 0.66 ? 0 : 1) - inf) * 0.08; if (inf < 0.002) inf = 0;
        if (inf && mx !== null) { let m = mx; if (largo) { if (h > 0.2 || d > 0.2) m = Math.max(m, 0.50); else if (u > 0.2) m = Math.min(m, 0.5); } base = mistura(base, m, inf); }
        x = x < 0 ? base : x + (base - x) * 0.16; if (Math.abs(base - x) < 0.0004) x = base;
        const incl = (x - 0.40) * (largo ? 0.30 : 0.16), fundo = H * (largo ? 0.80 : 0.60), topo = largo ? 96 : H * 0.10, meio = x * W;
        /* a lâmpada pisca ao ligar */
        const pisca = nasce > 760 ? 1 : nasce < 120 ? 0 : nasce < 190 ? 0.7 : nasce < 300 ? 0.08 : nasce < 380 ? 0.9 : nasce < 520 ? 0.2 : mistura(0.55, 1, (nasce - 520) / 240);
        const apaga = 1 - suave(faixa(p, 0.70, 0.76)), m = p < 0.765 ? 0 : p < 0.775 ? 0.7 : p < 0.785 ? 0.12 : p < 0.795 ? 0.9 : p < 0.805 ? 0.35 : mistura(0.6, 1, faixa(p, 0.805, 0.84));
        luz.desenhar({ foco: [0.5, 0.35], tubo: [meio + incl * H * 0.5, topo, meio - incl * H * 0.35, fundo], forca: pisca * (1 - faixa(p, 0.67, 0.71)), frente: suave(faixa(p, 0.27, 0.36)), geral: pisca * apaga, marca: m, emb: largo ? [W * 0.665, H * 0.33, Math.min(H * 0.155, W * 0.10)] : [W * 0.5, H * 0.30, Math.min(W * 0.215, H * 0.115)], zona: zona });
        return x !== base || inf > 0 || nasce < 800;
      }
      tarefas.push(function (agora) {
        if (!visivel) return false; if (!inicio) inicio = agora;
        const t = alvo(), antes = p; p += (t - p) * 0.17; if (Math.abs(t - p) < 0.0005) p = t;
        if (!sujo && p === antes && p === t && x >= 0 && inf === 0 && agora - inicio > 900 && (mx === null || agora - mt > 1500)) return false;
        sujo = false; return quadro(agora) || p !== t || (mx !== null && agora - mt < 1500);
      });
      medir(); p = alvo(); raiz.classList.add('acesa');
      const leva = function (e) { mx = lim((e.clientX - palco.getBoundingClientRect().left) / W); mt = performance.now(); acordar(); };
      palco.addEventListener('pointermove', leva); palco.addEventListener('pointerdown', leva);
      addEventListener('scroll', function () { if (visivel) { mt = Math.min(mt, performance.now() - 1300); acordar(); } }, { passive: true });
      addEventListener('resize', function () { medir(); sujo = true; acordar(); });
      new IntersectionObserver(function (e) { visivel = e[0].isIntersecting; if (visivel) { sujo = true; acordar(); } }).observe(palco);
      $('luz').addEventListener('webglcontextlost', parar); acordar();
    }
  }

  function servicos() {
    const l = document.querySelectorAll('.servicos article'); if (!('IntersectionObserver' in window)) return;
    const o = new IntersectionObserver(function (e) { e.forEach(function (i) { if (i.isIntersecting) { i.target.classList.add('on'); o.unobserve(i.target); } }); }, { rootMargin: '0px 0px -22% 0px' }); l.forEach(function (a) { o.observe(a); });
  }

  /* Inspeção: arrastar a lâmpada e trocar o tipo de marca. */
  let marcaVista = '';
  function inspecao() {
    const tela = $('painel'), secao = $('inspecao'), guia = $('guia'), bt = [].slice.call($('tipos').children), ld = [].slice.call($('laudos').children);
    let painel = null, W = 0, H = 0, D = 1, x = 0, y = 0, ax = 0.62, ay = 0.42, tipo = 0, t = [1, 0, 0], visivel = false, sujo = false;
    function medir() { if (!painel) return; W = secao.clientWidth; H = secao.clientHeight; D = Math.min(devicePixelRatio || 1, W > 819 ? 1.25 : 1.5); painel.medir(W, H, D); if (!x) { x = ax * W; y = ay * H; } sujo = true; }
    tarefas.push(function () {
      if (!visivel || !painel) return false; let mais = false;
      const px = ax * W, py = ay * H, k = viva ? 0.2 : 1; x += (px - x) * k; y += (py - y) * k; if (Math.abs(px - x) + Math.abs(py - y) < 0.3) { x = px; y = py; } else mais = true;
      for (let i = 0; i < 3; i++) { const q = i === tipo ? 1 : 0; if (t[i] !== q) { t[i] += (q - t[i]) * (viva ? 0.14 : 1); if (Math.abs(q - t[i]) < 0.01) t[i] = q; mais = true; } }
      if (mais || sujo) { sujo = false; painel.desenhar(x, y, t, 1); } return mais;
    });
    const faixaLuz = function () { const b = secao.querySelector('.inspecao__topo').getBoundingClientRect().bottom, c = secao.querySelector('.inspecao__base').getBoundingClientRect().top, s = secao.getBoundingClientRect().top; return [b - s + 30, c - s - 34]; };
    const leva = function (e) { const r = secao.getBoundingClientRect(), f = faixaLuz(); ax = lim((e.clientX - r.left) / W); ay = Math.min(f[1], Math.max(f[0], e.clientY - r.top)) / H; guia.value = Math.round(ax * 100); acordar(); };
    tela.addEventListener('pointermove', leva); tela.addEventListener('pointerdown', leva);
    guia.addEventListener('input', function () { ax = guia.value / 100; acordar(); });
    bt.forEach(function (b, i) { b.addEventListener('click', function () { tipo = i; bt.forEach(function (o, k) { o.setAttribute('aria-pressed', k === i); ld[k].classList.toggle('ativo', k === i); }); marcaVista = ['marcas de lavagem', 'um risco leve', 'um risco fundo'][i]; escreve(); acordar(); }); });
    new IntersectionObserver(function (e) {
      visivel = e[0].isIntersecting; if (!visivel) return;
      if (!painel && window.criarRisco) { painel = window.criarRisco(tela); if (!painel) { tela.style.display = 'none'; return; } medir(); const f = faixaLuz(); ay = (f[0] + f[1]) / 2 / H; y = ay * H; }
      sujo = true; acordar();
    }, { rootMargin: '200px 0px' }).observe(secao);
    addEventListener('resize', function () { medir(); acordar(); });
  }

  let escreve = function () {};
  function pedido() {
    const bt = [].slice.call($('tubos').children), nada = bt[bt.length - 1];
    escreve = function () {
      const s = bt.filter(function (b) { return b !== nada && b.getAttribute('aria-pressed') === 'true'; }).map(function (b) { return b.dataset.t; });
      const nome = $('nome').value.trim(), carro = $('carro').value.trim(), junta = s.length > 1 ? s.slice(0, -1).join(', ') + ' e ' + s[s.length - 1] : s[0];
      let m = 'Olá! ' + (nome ? 'Meu nome é ' + nome + '. ' : '') + 'Vi o site da Auto Datha' + (junta ? ' e quero saber sobre ' + junta + '.' : ' e quero levar meu carro para vocês olharem.');
      if (carro) m += ' O carro é ' + carro + '.';
      if (marcaVista) m += ' Notei ' + marcaVista + ' na pintura.';
      if (nada.getAttribute('aria-pressed') === 'true') m += ' Ainda não sei qual serviço preciso.';
      if (junta) m += ' Quando posso levar para vocês olharem?';
      $('texto').textContent = m; $('enviar').href = 'https://wa.me/5527998177277?text=' + encodeURIComponent(m);
    };
    bt.forEach(function (b) { b.addEventListener('click', function () { const v = b.getAttribute('aria-pressed') !== 'true'; if (v) bt.forEach(function (o) { if ((b === nada) !== (o === nada)) o.setAttribute('aria-pressed', 'false'); }); b.setAttribute('aria-pressed', v); escreve(); }); });
    $('nome').addEventListener('input', escreve); $('carro').addEventListener('input', escreve);
  }

  menu(); cena(); servicos(); pedido(); inspecao();
})();
