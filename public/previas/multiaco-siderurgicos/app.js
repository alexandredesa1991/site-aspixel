(function () {
  'use strict';
  const FONE = '5527998565951', $ = function (id) { return document.getElementById(id); };
  const parado = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const lim = function (v) { return Math.max(0, Math.min(1, v)); }, trecho = function (v, a, b) { return lim((v - a) / (b - a)); }, suave = function (t) { return t * t * (3 - 2 * t); };

  function menu() {
    const b = $('menu-btn'), g = $('gaveta'), topo = $('cabecalho');
    function abrir(sim) { b.setAttribute('aria-expanded', sim ? 'true' : 'false'); b.setAttribute('aria-label', sim ? 'Fechar menu' : 'Abrir menu'); g.hidden = !sim; }
    b.addEventListener('click', function () { abrir(g.hidden); });
    g.querySelectorAll('a').forEach(function (a) { a.addEventListener('click', function () { abrir(false); }); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !g.hidden) { abrir(false); b.focus(); } });
    const firmar = function () { topo.classList.toggle('firme', $('cena').getBoundingClientRect().bottom < window.innerHeight - 6); }; window.addEventListener('scroll', firmar, { passive: true }); firmar();
  }

  /* Lista de orçamento: o que se toca nos produtos aparece aqui, com medida e quantidade */
  function lista() {
    const itens = [], ol = $('itens'), f = $('bloco'), nome = $('nome'), figuras = {};
    document.querySelectorAll('[data-por]').forEach(function (b) { figuras[b.dataset.por] = b.closest('li').querySelector('svg').innerHTML; });
    const UN = ['barras', 'peças', 'metros', 'quilos'], UM = { barras: 'barra', 'peças': 'peça', metros: 'metro', quilos: 'quilo' };
    function texto() {
      const L = itens.map(function (i) { const outro = i.nome === 'Outro material' && i.medida.trim(); if (outro) return '• ' + i.n + ' ' + (i.n === 1 ? UM[i.un] : i.un) + ' de ' + outro; return '• ' + i.n + ' ' + (i.n === 1 ? UM[i.un] : i.un) + ' de ' + i.nome.toLowerCase().replace('viga i', 'viga I').replace('perfil u', 'perfil U') + (i.medida.trim() ? ', ' + i.medida.trim() : ''); });
      return 'Olá! Quero um orçamento da Multiaço.' + (L.length ? '\n' + L.join('\n') : '') + '\nUnidade: ' + f.elements.unidade.value + '. ' + f.elements.entrega.value + (nome.value.trim() ? '\nMeu nome: ' + nome.value.trim() + '.' : '');
    }
    function mensagem() { const t = texto(); $('recado').textContent = t; $('enviar').href = 'https://wa.me/' + FONE + '?text=' + encodeURIComponent(t); }
    function fila(el, i) { const s = figuras[i.nome] || '<path d="M10 10h44v44H10z"/>', n = Math.min(i.n, window.innerWidth < 820 ? 8 : 14); el.innerHTML = Array(n + 1).join('<svg viewBox="0 0 64 64" aria-hidden="true">' + s + '</svg>') + (i.n > n ? '<span>+' + (i.n - n) + '</span>' : ''); }
    function geral() {
      document.querySelectorAll('[data-conta]').forEach(function (c) { c.textContent = itens.length; }); $('vazia').hidden = itens.length > 0;
      document.querySelectorAll('[data-por]').forEach(function (b) { const tem = itens.some(function (i) { return i.nome === b.dataset.por; }); b.setAttribute('aria-pressed', tem ? 'true' : 'false'); b.firstElementChild.textContent = tem ? 'Na lista' : 'Pôr na lista'; b.closest('li').classList.toggle('tem', tem); });
      mensagem();
    }
    function tirar(i) { const k = itens.indexOf(i); itens.splice(k, 1); i.li.remove(); geral(); }
    function por(n) {
      const i = { nome: n, medida: '', n: 1, un: n === 'Chapa' || n === 'Telha' || n === 'Outro material' ? 'peças' : 'barras' }, li = document.createElement('li'); i.li = li;
      li.innerHTML = '<h3></h3><button type="button" class="tirar">Tirar</button><div class="fila"></div><div class="dados"><input type="text" maxlength="40" /><div class="conta"><button type="button">−</button><output>1</output><button type="button">+</button></div><select></select></div>';
      const q = function (s) { return li.querySelector(s); }, bs = li.querySelectorAll('.conta button'), out = q('output'), m = q('input'), s = q('select');
      q('h3').textContent = n; q('.tirar').setAttribute('aria-label', 'Tirar ' + n + ' da lista'); m.placeholder = n === 'Outro material' ? 'Qual material?' : 'Medida, se souber'; m.setAttribute('aria-label', 'Medida de ' + n); s.setAttribute('aria-label', 'Contar ' + n + ' em');
      UN.forEach(function (u) { s.add(new Option(u, u, false, u === i.un)); }); bs[0].setAttribute('aria-label', 'Menos ' + n); bs[1].setAttribute('aria-label', 'Mais ' + n);
      const muda = function (d) { i.n = Math.max(1, Math.min(999, i.n + d)); out.textContent = i.n; fila(q('.fila'), i); mensagem(); }; bs[0].onclick = function () { muda(-1); }; bs[1].onclick = function () { muda(1); };
      m.oninput = function () { i.medida = m.value; mensagem(); }; s.onchange = function () { i.un = s.value; mensagem(); }; q('.tirar').onclick = function () { tirar(i); $('novo').focus({ preventScroll: true }); };
      itens.push(i); ol.appendChild(li); muda(0); geral();
    }
    document.querySelectorAll('[data-por]').forEach(function (b) { b.addEventListener('click', function () { const j = itens.filter(function (i) { return i.nome === b.dataset.por; }); if (j.length) j.forEach(tirar); else por(b.dataset.por); }); });
    $('somar').addEventListener('click', function () { por($('novo').value); }); f.addEventListener('input', mensagem); geral();
  }

  function trena() { const t = document.querySelector('[data-trena]'); if (parado) return; t.classList.add('js-trena'); const io = new IntersectionObserver(function (e) { if (e[0].isIntersecting) { t.classList.add('puxou'); io.disconnect(); } }, { threshold: .45 }); io.observe(t); }

  /* Cena: seções planas viram barras, o pátio chega e a pilha sustenta o nome */
  function cena() {
    const raiz = document.documentElement; if (parado || !window.Patio) { raiz.classList.remove('motion'); return; } const tela = $('aco'), P = window.Patio.criar(tela); if (!P) { raiz.classList.remove('motion'); return; }
    document.documentElement.classList.add('motion');
    const c = $('cena'), palco = $('palco'), abre = $('abre'), assina = $('assina'), nomes = Array.from(document.querySelectorAll('[data-nome]')), JAN = [[.1, .22], [.24, .34], [.36, .46], [.48, .59], [.63, .76]];
    let mostrado = 0, rodando = false, ultimo = '', H = 0, zonas = null, fator = 1, lentos = 0, antes = 0;
    function medir() { const w = palco.clientWidth, dpr = Math.min(window.devicePixelRatio || 1, 2); H = palco.clientHeight; const k = Math.min(dpr, Math.sqrt(3.2e6 / (w * H))) * fator; tela.width = Math.round(w * k); tela.height = Math.round(H * k);
      const largo = w / H > .95, base = (abre.offsetTop + abre.offsetHeight) / H; zonas = { abre: largo ? [.05, Math.max(.5, base + .07), .95, .93] : [.08, base + .035, .92, .955], meio: largo ? [.34, .36, 1.02, .97] : [0, .42, 1, .93], fim: [0, largo ? .55 : .58, 1, largo ? .98 : .95] }; ultimo = ''; }
    function por(el, a, y) { el.style.opacity = a.toFixed(3); el.style.visibility = a < .01 ? 'hidden' : ''; el.style.transform = 'translate3d(0,' + y.toFixed(1) + 'px,0)'; }
    function desenhar(p) {
      const r = P.desenhar(p, zonas), s = trecho(p, .03, .09); por(abre, 1 - s, -60 * s);
      const vn = suave(trecho(p, .08, .13)) * (1 - trecho(p, .73, .78)); $('nomes').style.opacity = vn.toFixed(3); $('nomes').style.visibility = vn < .01 ? 'hidden' : 'visible';
      nomes.forEach(function (n, i) { const a = suave(trecho(p, JAN[i][0], JAN[i][0] + .03)), b = trecho(p, JAN[i][1] - .02, JAN[i][1]); por(n, a * (1 - b), (1 - a) * 40 - b * 30); });
      const f = suave(trecho(p, .84, .94)); por(assina, f, r.topo * H - (1 - f) * 90);
    }
    const alvo = function () { return lim(-c.getBoundingClientRect().top / Math.max(1, c.offsetHeight - palco.clientHeight)); };
    function quadro(t) {
      const a = alvo(); mostrado += (a - mostrado) * .16; if (Math.abs(a - mostrado) < .0004) mostrado = a; const k = mostrado.toFixed(4);
      if (k !== ultimo) { desenhar(mostrado); ultimo = k; if (antes && t - antes > 30 && t - antes < 400) { if (++lentos > 14 && fator > .55) { fator *= .8; lentos = 0; medir(); } } else lentos = Math.max(0, lentos - 1); antes = t; }
      if (mostrado !== a || ultimo === '') requestAnimationFrame(quadro); else { rodando = false; antes = 0; }
    }
    function acordar() { if (!rodando && c.getBoundingClientRect().bottom > 0) { rodando = true; requestAnimationFrame(quadro); } }
    medir(); mostrado = alvo(); desenhar(mostrado); acordar();
    window.addEventListener('scroll', acordar, { passive: true }); let w0 = window.innerWidth, h0 = window.innerHeight; window.addEventListener('resize', function () { if (window.innerWidth === w0 && Math.abs(window.innerHeight - h0) < 2) return; w0 = window.innerWidth; h0 = window.innerHeight; medir(); acordar(); });
    if (document.fonts) document.fonts.ready.then(function () { medir(); acordar(); });
    tela.addEventListener('webglcontextlost', function () { document.documentElement.classList.remove('motion'); });
  }
  document.addEventListener('DOMContentLoaded', function () { menu(); lista(); trena(); cena(); });
})();
