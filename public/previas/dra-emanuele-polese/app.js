(function () {
  'use strict';

  const CIDADES = { linhares: { nome: 'Linhares', fone: '5527997748009' }, saomateus: { nome: 'São Mateus', fone: '5527999885888' } };
  const ASSUNTOS = {
    avaliacao: 'gostaria de marcar uma primeira avaliação em ',
    sono: 'gostaria de conversar sobre odontologia do sono em ',
    mandibula: 'gostaria de marcar uma avaliação da mandíbula em ',
    outro: 'gostaria de tirar uma dúvida sobre o atendimento em '
  };
  const parado = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = function (id) { return document.getElementById(id); };
  const limitar = function (v) { return Math.max(0, Math.min(1, v)); };
  const trecho = function (v, a, b) { return limitar((v - a) / (b - a)); };
  const entre = function (a, b, t) { return a + (b - a) * t; };
  const suave = function (t) { return t * t * (3 - 2 * t); };

  /* ===== 1. A noite: um laço só, que dorme quando não há o que mover ===== */
  // [progresso, minutos depois das 23:00]: o tempo corre entre as frases e desacelera nelas
  const TEMPO = [[0, 0], [0.05, 0], [0.19, 145], [0.34, 185], [0.41, 250], [0.53, 278], [0.60, 362], [0.71, 384], [0.83, 450], [1, 450]];
  function minutos(p) {
    for (let i = 1; i < TEMPO.length; i++) if (p <= TEMPO[i][0]) return entre(TEMPO[i - 1][1], TEMPO[i][1], trecho(p, TEMPO[i - 1][0], TEMPO[i][0]));
    return 450;
  }

  function initNoite() {
    const cena = $('noite'), palco = $('palco'), topo = $('topo-barra');
    if (!cena || !palco) return;
    if (parado) { topo.classList.add('solto-ok'); }
    document.documentElement.classList.toggle('motion', !parado);
    const e = { dra: $('retrato'), lua: $('lua'), estrelas: $('estrelas'), nuvens: $('nuvens'), dia: $('ceu-dia'), alva: $('ceu-alva'), relogio: $('relogio'), luz: $('luz'), rua: $('cidade-dia'), abre: $('abre'), h1: $('h1'), h2: $('h2'), h3: $('h3'), manha: $('manha') };
    const digitos = Array.from(e.relogio.querySelectorAll('b'));
    let W = 0, H = 0, largo = true, D = 0, visto = 0, correndo = false, hora = '', fim = 1;

    function medir() {
      W = palco.clientWidth; H = palco.clientHeight; largo = W >= 820;
      D = largo ? Math.min(W * 0.2, H * 0.34) : Math.min(W * 0.34, H * 0.17);
      palco.style.setProperty('--lua', D.toFixed(0) + 'px');
      fim = Math.max(1, cena.offsetHeight - H);
    }
    function mostra(el, a, x, y) {
      el.style.opacity = a.toFixed(3);
      el.style.visibility = a < 0.01 ? 'hidden' : 'visible';
      el.style.transform = 'translate3d(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px,0)';
    }
    function frase(el, p, a, b, c, d) { const i = suave(trecho(p, a, b)), o = trecho(p, c, d); mostra(el, i * (1 - o), 0, (1 - i) * 34 - o * 30); }

    function desenha(p) {
      const m = minutos(p), n = m / 450, dia = suave(trecho(p, 0.75, 0.88));
      // no hemisfério sul, olhando para o norte, a lua nasce à direita e se põe à esquerda
      const arco = Math.sin(Math.PI * (0.16 + 0.80 * n));
      const sobe = 1 - suave(trecho(p, 0.03, 0.22)); // na abertura a lua fica às costas dela
      const x = largo ? entre(W * 0.60, W * 0.13, n) : entre(W * 0.76, W * 0.16, n), y = (largo ? H * 0.60 : H * 0.62) - arco * H * 0.17 - sobe * H * (largo ? 0.15 : 0.08);
      e.lua.style.transform = 'translate3d(' + (x - D / 2).toFixed(1) + 'px,' + (y - D / 2).toFixed(1) + 'px,0)';
      e.lua.style.opacity = (1 - trecho(p, 0.72, 0.84)).toFixed(3);
      e.estrelas.style.transform = 'rotate(' + (14 - n * 62).toFixed(2) + 'deg)';
      e.estrelas.style.opacity = (1 - trecho(p, 0.68, 0.78)).toFixed(3);
      e.nuvens.style.transform = 'translate3d(' + ((0.5 - n) * W * 0.34).toFixed(1) + 'px,0,0)';
      e.nuvens.style.opacity = (0.75 * (1 - trecho(p, 0.72, 0.84))).toFixed(3);
      e.alva.style.opacity = suave(trecho(p, 0.68, 0.79)).toFixed(3);
      e.dia.style.opacity = dia.toFixed(3);
      e.rua.style.opacity = dia.toFixed(3);
      // a janela: acesa às 23h, apaga, acende com o ronco, apaga de novo e acende antes de clarear
      const luz = Math.max(1 - trecho(p, 0.09, 0.13), trecho(p, 0.20, 0.225) * (1 - trecho(p, 0.35, 0.39)), trecho(p, 0.585, 0.61) * (1 - trecho(p, 0.76, 0.82)));
      e.luz.style.opacity = luz.toFixed(3);
      const t = (23 * 60 + Math.round(m / 2) * 2) % 1440, s = String(Math.floor(t / 60)).padStart(2, '0') + String(t % 60).padStart(2, '0');
      if (s !== hora) { hora = s; digitos.forEach(function (d, i) { if (d.textContent !== s[i]) d.textContent = s[i]; }); }
      const desce = trecho(p, 0.02, 0.11), dq = desce * desce * (3 - 2 * desce); e.dra.style.transform = 'translate3d(0,' + (dq * 9).toFixed(2) + '%,0)'; e.dra.style.opacity = (1 - suave(desce)).toFixed(3); e.dra.style.visibility = desce === 1 ? 'hidden' : 'visible'; e.relogio.style.opacity = suave(trecho(p, 0.09, 0.17)).toFixed(3);
      const o = trecho(p, 0.05, 0.12); mostra(e.abre, 1 - o, 0, -o * 46);
      frase(e.h1, p, 0.185, 0.235, 0.335, 0.37);
      frase(e.h2, p, 0.395, 0.445, 0.53, 0.565);
      frase(e.h3, p, 0.59, 0.635, 0.70, 0.735);
      const f = suave(trecho(p, 0.80, 0.90)); mostra(e.manha, f, 0, (1 - f) * 34);
      palco.classList.toggle('dia', p > 0.80);
      topo.classList.toggle('dia', p > 0.815);
    }
    function alvo() { return limitar(-cena.getBoundingClientRect().top / fim); }
    function passo() {
      const t = alvo();
      visto += (t - visto) * 0.16;
      if (Math.abs(t - visto) < 0.0005) visto = t;
      if (!parado) desenha(visto);
      const abaixo = cena.getBoundingClientRect().bottom < window.innerHeight - 40;
      topo.classList.toggle('solto', abaixo);
      if (parado) topo.classList.toggle('dia', abaixo);
      if (visto !== t && !parado) window.requestAnimationFrame(passo); else correndo = false;
    }
    function acorda() { if (!correndo) { correndo = true; window.requestAnimationFrame(passo); } }
    medir(); visto = alvo(); if (!parado) desenha(visto); acorda();
    window.addEventListener('scroll', acorda, { passive: true });
    window.addEventListener('resize', function () { medir(); if (!parado) desenha(visto); acorda(); });
  }

  /* ===== 2. Menu ===== */
  function initMenu() {
    const b = $('menu-botao'), g = $('menu-celular');
    function abrir(v) { b.setAttribute('aria-expanded', String(v)); b.setAttribute('aria-label', v ? 'Fechar menu' : 'Abrir menu'); g.hidden = !v; }
    b.addEventListener('click', function () { abrir(g.hidden); });
    g.addEventListener('click', function (ev) { if (ev.target.closest('a')) abrir(false); });
    document.addEventListener('keydown', function (ev) { if (ev.key === 'Escape' && !g.hidden) { abrir(false); b.focus(); } });
    document.addEventListener('click', function (ev) { if (!g.hidden && !ev.target.closest('#topo-barra')) abrir(false); });
  }

  /* ===== 3. A mandíbula gira no ponto perto do ouvido ===== */
  function initMandibula() {
    const r = $('abrir'), q = $('queixo'), msg = $('mand-msg'), anel = $('anel');
    function muda() {
      const v = r.value / 100;
      q.style.transform = 'rotate(' + (v * 17).toFixed(2) + 'deg)';
      anel.setAttribute('r', (84 + v * 34).toFixed(0));
      const t = v < 0.12 ? 'Boca fechada: a articulação descansa.' : v < 0.6 ? 'Falar e mastigar: ela gira muitas vezes por dia.' : 'Bocejo: a articulação gira e também desliza para a frente.';
      if (msg.textContent !== t) msg.textContent = t;
    }
    r.addEventListener('input', muda); muda();
  }

  /* ===== 4. Sete luas ===== */
  function initLuas() {
    const c = $('luas'), saida = $('semana-r'); if (!c) return;
    const dias = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb'], longos = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'], hoje = new Date().getDay();
    for (let i = 7; i >= 1; i--) {
      const d = (hoje - i + 7) % 7, b = document.createElement('button');
      b.type = 'button'; b.className = 'lua-b'; b.setAttribute('aria-pressed', 'false'); b.setAttribute('aria-label', 'Dormi mal: ' + longos[d]);
      b.innerHTML = '<i aria-hidden="true"></i><span aria-hidden="true">' + dias[d] + '</span>';
      b.addEventListener('click', function () { b.setAttribute('aria-pressed', String(b.getAttribute('aria-pressed') !== 'true')); conta(); });
      c.appendChild(b);
    }
    function conta() {
      const n = c.querySelectorAll('[aria-pressed=true]').length;
      saida.textContent = !n ? 'Sete luas acesas. Marque as noites em que você dormiu mal.' : n === 1 ? 'Uma noite ruim em sete. Acontece. Se virar hábito, conte na consulta.' : n + ' noites ruins em sete. Guarde esse número: ele ajuda a começar a conversa na consulta.';
    }
  }

  /* ===== 5. Mensagem pronta ===== */
  function initAgenda() {
    const f = $('form'), b = $('bilhete'), a = $('enviar'), nome = $('nome');
    function monta() {
      const c = CIDADES[f.elements.cidade.value], n = nome.value.trim().replace(/\s+/g, ' ');
      const t = 'Olá! ' + (n ? 'Meu nome é ' + n + '. ' : '') + 'Vi o site da Dra. Emanuele e ' + ASSUNTOS[f.elements.assunto.value] + c.nome + '.';
      b.textContent = t; a.href = 'https://wa.me/' + c.fone + '?text=' + encodeURIComponent(t);
    }
    f.addEventListener('input', monta); f.addEventListener('submit', function (ev) { ev.preventDefault(); a.click(); });
    document.querySelectorAll('[data-assunto]').forEach(function (l) { l.addEventListener('click', function () { f.elements.assunto.value = l.dataset.assunto; monta(); }); });
    monta();
  }

  /* ===== 6. A respiração se desenha e a palavra se aperta quando chegam à tela ===== */
  function initEntradas() {
    if (parado || !('IntersectionObserver' in window)) return;
    const onda = $('onda-l'), g = Array.from(document.querySelectorAll('.aperta__g span'));
    if (onda && onda.animate) {
      const o = new IntersectionObserver(function (es) { if (!es[0].isIntersecting) return; o.disconnect(); onda.animate([{ clipPath: 'inset(-10% 100% -10% 0)' }, { clipPath: 'inset(-10% 0 -10% 0)' }], { duration: 3400, easing: 'linear' }); }, { threshold: 0.35 });
      o.observe(onda);
      const k = new IntersectionObserver(function (es) { if (!es[0].isIntersecting) return; g.forEach(function (s, i) { const y = i ? 14 : -14; s.animate([{ transform: 'translateY(' + y + '%)' }, { transform: 'translateY(0)', offset: 0.45 }, { transform: 'translateY(0) scaleY(.93)', offset: 0.7 }, { transform: 'translateY(0)' }], { duration: 1700, iterations: 2, easing: 'ease-in-out' }); }); k.disconnect(); }, { threshold: 0.6 });
      k.observe(document.querySelector('.aperta__g'));
    }
  }

  document.addEventListener('DOMContentLoaded', function () { initNoite(); initMenu(); initMandibula(); initLuas(); initAgenda(); initEntradas(); });
})();
