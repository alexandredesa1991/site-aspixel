(function () {
  'use strict';
  const FONE = '5527997573334';
  const parado = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = function (id) { return document.getElementById(id); };
  const limitar = function (v) { return Math.max(0, Math.min(1, v)); };
  const trecho = function (v, a, b) { return limitar((v - a) / (b - a)); };
  const suave = function (t) { return t * t * (3 - 2 * t); };

  function menu() {
    const b = $('menu-btn'), g = $('gaveta'), topo = $('cabecalho');
    function abrir(sim) { b.setAttribute('aria-expanded', sim ? 'true' : 'false'); b.setAttribute('aria-label', sim ? 'Fechar menu' : 'Abrir menu'); g.hidden = !sim; }
    b.addEventListener('click', function () { abrir(g.hidden); });
    g.querySelectorAll('a').forEach(function (a) { a.addEventListener('click', function () { abrir(false); }); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !g.hidden) { abrir(false); b.focus(); } });
    new IntersectionObserver(function (e) { if (parado || !e[0].isIntersecting) topo.classList.toggle('firme', !e[0].isIntersecting); }, { rootMargin: '-68px 0px 0px 0px' }).observe($('cena'));
  }

  /* Lâmpadas que faltam acendem quando a linha aparece */
  function varal() {
    const io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('acesa'); io.unobserve(e.target); } }); }, { threshold: .55, rootMargin: '0px 0px -14% 0px' });
    document.querySelectorAll('[data-acende]').forEach(function (l) { if (parado) l.classList.add('acesa'); else io.observe(l); });
  }

  /* Partes do implante */
  const FALAS = { coroa: 'A coroa é a parte que aparece. Pode ser de porcelana ou de zircônia.', conexao: 'A conexão fica escondida e prende a coroa no pino.', pino: 'O pino de titânio faz o papel da raiz. Ele fica dentro do osso, que se firma em volta dele.' };
  function partes() {
    const bs = Array.from(document.querySelectorAll('[data-ver]'));
    bs.forEach(function (b) { b.addEventListener('click', function () {
      bs.forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
      document.querySelectorAll('[data-parte]').forEach(function (p) { p.classList.toggle('acesa', p.dataset.parte === b.dataset.ver); });
      $('fala').textContent = FALAS[b.dataset.ver];
    }); });
  }

  /* Mensagem pronta */
  const CASOS = { perdi: 'Perdi um dente e quero agendar uma avaliação', varios: 'Perdi alguns dentes e quero agendar uma avaliação', dentadura: 'Uso dentadura e quero saber quais são as opções com implante', quebrado: 'Tenho um dente quebrado e quero agendar uma avaliação', duvida: 'Quero tirar uma dúvida antes de marcar' };
  function monta() {
    const f = $('monta'), nome = $('nome');
    function mudar() {
      const n = nome.value.trim(), t = f.elements.turno.value, m = 'Olá! Vi o site da Lumina Implantes. ' + CASOS[f.elements.caso.value] + '.' + (t ? ' Prefiro ir ' + t + '.' : '') + (n ? ' Meu nome é ' + n + '.' : '');
      $('recado').textContent = m; $('enviar').href = 'https://wa.me/' + FONE + '?text=' + encodeURIComponent(m);
    }
    document.addEventListener('input', function (e) { if (e.target.form === f) mudar(); });
    document.querySelectorAll('[data-caso]').forEach(function (a) { a.addEventListener('click', function () { f.elements.caso.value = a.dataset.caso; mudar(); }); });
    mudar();
  }

  /* Cena: cada letra acende, a luz revela as perguntas na parede e o dia amanhece */
  function cena() {
    if (parado) return;
    document.documentElement.classList.add('motion');
    const c = $('cena'), palco = $('palco'), luzes = Array.from(document.querySelectorAll('.luz')), dia = $('dia'), abre = $('abre'), chave = $('chave'), escuro = Array.from($('escuro').children), claro = $('claro'), assina = $('assina'), topo = $('cabecalho');
    let mostrado = 0, rodando = false, mao = 0, alvoMao = 0, antes = 0, ultimo = '';
    // A letra I demora a pegar: sobe, cai devagar e firma. Uma vez só, sem piscar.
    function pega(t, i) { if (i !== 3) return suave(t); return t < .35 ? .6 * suave(t / .35) : t < .6 ? .6 - .42 * suave((t - .35) / .25) : .18 + .82 * suave((t - .6) / .4); }
    function por(el, a, y) { el.style.opacity = a.toFixed(3); el.style.visibility = a < .01 ? 'hidden' : 'visible'; el.style.transform = 'translate3d(0,' + (y || 0).toFixed(1) + 'px,0)'; }
    function desenhar(p) {
      const manha = suave(trecho(p, .74, .88)), niveis = luzes.map(function (l, i) { const a = .09 + i * .066, n = Math.max(pega(trecho(p, a, a + (i === 3 ? .1 : .07)), i), pega(trecho(mao, i * .14, i * .14 + .3), i)); l.style.opacity = (manha > .99 ? 0 : n).toFixed(3); return n; });
      dia.style.opacity = manha.toFixed(3); $('sombra').style.opacity = (1 - manha).toFixed(3);
      const s = trecho(p, .04, .12); por(abre, 1 - s, -s * 40);
      const vai = trecho(p, .56, .61), base = trecho(p, .1, .15);
      escuro.forEach(function (q, i) { por(q, (base * .13 + .87 * niveis[i * 2 + 1] * base) * (1 - vai), 0); });
      por(claro, suave(trecho(p, .6, .66)) * (1 - trecho(p, .74, .78)), 0);
      const f = suave(trecho(p, .84, .93)); por(assina, f, (1 - f) * 30);
      const k = 1 - trecho(p, .74, .8); chave.style.opacity = k.toFixed(3); chave.style.visibility = k < .01 ? 'hidden' : 'visible';
      const lig = niveis[5] > .5; chave.lastElementChild.textContent = lig ? 'Apague' : 'Acenda'; if ((chave.getAttribute('aria-checked') === 'true') !== lig && alvoMao === mao) chave.setAttribute('aria-checked', lig ? 'true' : 'false');
      topo.classList.toggle('firme', manha > .45);
    }
    const alvo = function () { return limitar(-c.getBoundingClientRect().top / Math.max(1, c.offsetHeight - palco.clientHeight)); };
    function quadro(agora) {
      const dt = Math.min(50, agora - antes); antes = agora;
      const t = alvo(); mostrado += (t - mostrado) * .2; if (Math.abs(t - mostrado) < .0005) mostrado = t;
      if (mao !== alvoMao) mao = alvoMao > mao ? Math.min(1, mao + dt / 1900) : Math.max(0, mao - dt / 700);
      const k = mostrado.toFixed(4) + '|' + mao.toFixed(3); if (k !== ultimo) { desenhar(mostrado); ultimo = k; }
      if (mostrado !== t || mao !== alvoMao) requestAnimationFrame(quadro); else rodando = false;
    }
    function acordar() { if (!rodando) { rodando = true; antes = performance.now(); requestAnimationFrame(quadro); } }
    chave.addEventListener('click', function () {
      const liga = chave.getAttribute('aria-checked') !== 'true'; chave.setAttribute('aria-checked', liga ? 'true' : 'false');
      if (liga) alvoMao = 1; else { alvoMao = 0; if (alvo() > .1) window.scrollTo({ top: c.offsetTop, behavior: 'smooth' }); } acordar();
    });
    mostrado = alvo(); desenhar(mostrado); acordar();
    window.addEventListener('scroll', acordar, { passive: true }); window.addEventListener('resize', acordar);
  }

  document.addEventListener('DOMContentLoaded', function () { menu(); varal(); partes(); monta(); cena(); });
})();
