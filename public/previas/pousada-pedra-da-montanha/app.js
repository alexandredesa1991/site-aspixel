(function () {
  'use strict';
  const ZAP = 'https://wa.me/5527996153679?text=';
  const $ = function (id) { return document.getElementById(id); };
  const lim = function (v) { return Math.max(0, Math.min(1, v)); };
  const tre = function (v, a, b) { return lim((v - a) / (b - a)); };
  const mix = function (a, b, t) { return a + (b - a) * t; };
  const sua = function (t) { return t * t * (3 - 2 * t); };
  const parado = !document.documentElement.classList.contains('motion');

  function foto(src) { const i = new Image(); i.src = src; return i.decode().then(function () { return i; }); }

  /* Um laço só para as duas cortinas. Dorme quando nenhuma está na tela. */
  const tarefas = []; let rodando = false, antes = 0;
  function laco(t) {
    const dt = Math.min(0.05, (t - antes) / 1000 || 0.016); antes = t; let vivo = false;
    tarefas.forEach(function (f) { if (f.visivel && f(t / 1000, dt)) vivo = true; });
    if (vivo && !document.hidden) requestAnimationFrame(laco); else rodando = false;
  }
  function acordar() { if (!rodando) { rodando = true; antes = performance.now(); requestAnimationFrame(laco); } }
  document.addEventListener('visibilitychange', acordar);
  function vigiar(el, f) { new IntersectionObserver(function (e) { f.visivel = e[0].isIntersecting; if (f.visivel) acordar(); }, {rootMargin: '80px'}).observe(el); tarefas.push(f); }

  /* ---------- Abertura ---------- */
  function abertura() {
    const cena = $('inicio'), palco = $('palco'), canvas = $('tela');
    if (parado || !cena) return;
    let c; try { c = window.Cortina(canvas); } catch (e) { c = null; }
    const falas = ['f-luz', 'f-manha', 'f-tarde', 'f-marca'].map($), abre = $('abre'), puxe = $('puxe');
    const peso = [window.Peso(0), window.Peso(0)], tx = {};
    let W = 0, H = 0, largo = true, dpr = Math.min(window.devicePixelRatio || 1, 1.6), p = 0, pronto = false, fixo = null, txt = null, gastos = [], lentos = 0;
    const luz = {l: 0};

    function cam() { // câmera de descanso, em pixels da foto do quarto (588 x 640)
      if (largo) { const s = Math.max(W / 716, H / 466); return {x: 292, y: 76 + H / s / 2, s: s}; }
      const s = Math.max(H / 500, W / 268); return {x: 288, y: 62 + H / s / 2, s: s};
    }
    function medir() {
      W = palco.clientWidth; H = palco.clientHeight; largo = W / H > 0.95;
      if (c) { dpr = Math.min(dpr, Math.sqrt(2600000 / (W * H))); c.tamanho(W, H, dpr); if (pronto) bordar(); }
    }
    function bordar() { // o título vira bordado: mesma fonte, mesmo lugar, agora preso ao pano
      const h = $('bordado'), k = document.createElement('canvas'), e = Math.min(2, dpr * 1.25); k.width = W * e; k.height = H * e;
      const g = k.getContext('2d'), st = getComputedStyle(h), b = palco.getBoundingClientRect(), a0 = abre.style.transform; abre.style.transform = 'none';
      g.scale(e, e); g.font = st.fontWeight + ' ' + st.fontSize + ' ' + st.fontFamily; if ('letterSpacing' in g) g.letterSpacing = st.letterSpacing;
      g.textBaseline = 'alphabetic'; g.fillStyle = '#fff';
      h.querySelectorAll('span').forEach(function (s) {
        const r = document.createRange(); r.selectNodeContents(s); const q = r.getBoundingClientRect(), m = g.measureText(s.textContent);
        g.fillText(s.textContent, q.left - b.left, q.top - b.top + (q.height - (m.fontBoundingBoxAscent + m.fontBoundingBoxDescent)) / 2 + m.fontBoundingBoxAscent);
      });
      abre.style.transform = a0; c.apagar(txt); txt = c.textura(k);
    }
    function mostra(el, a, y) { el.style.opacity = a.toFixed(3); el.style.visibility = a < 0.01 ? 'hidden' : 'visible'; el.style.transform = 'translate3d(0,' + (y || 0).toFixed(1) + 'px,0)'; }

    function desenhar(p, t) {
      const r = cam(), z = tre(p, 0.33, 0.53), za = z * z, abriu = peso[0].pos[5];
      luz.l = sua(lim((abriu - 0.05) / 0.75));
      const perto = largo ? mix(1, Math.max(1, W / 588 / r.s), sua(tre(p, 0.06, 0.3))) : 1;
      const s = r.s * perto * Math.exp(za * 1.95), alvoY = mix(r.y, 372, sua(z));
      const cq = [mix(r.x, 278, sua(z)), alvoY, s, 0], fora = p > 0.53;
      const clarao = fora ? 1 - sua(tre(p, 0.53, 0.62)) : Math.pow(tre(p, 0.42, 0.53), 1.6);
      const v = {uRes: [W, H], uQ: tx.q, uMasc: tx.m, uM: tx.man, uP: tx.tar, uCam: cq, uLuz: luz.l, uClarao: clarao, uFora: fora ? 1 : 0, uFrente: 0, uT: t};
      if (fora) {
        const a = tre(p, 0.53, 0.78), b = tre(p, 0.68, 1);
        const em = (largo ? Math.max(W / 1080, H / 700) : H / 735) * mix(1.12, 1, sua(a));
        v.uCM = largo ? [-(1080 * em - W) * 0.1, -30 * em, em, 0] : [-(58 * em), -8, em, 0];
        const et = (largo ? Math.max(W / 1215, H / 800) : W / 640) * mix(1.1, 1, sua(b));
        v.uCP = largo ? [W - 1262 * et, H * 0.4, et, 0] : [W * 0.5 - 945 * et, H * 0.45, et, 0];
        v.uTarde = sua(tre(p, 0.695, 0.745)); v.uNevoa = Math.sin(Math.PI * tre(p, 0.655, 0.785)); v.uNevoa *= v.uNevoa * 0.8; v.uNoite = tre(p, 0.85, 1);
      }
      c.tela(v);
      if (!fora) {
        const some = sua(tre(abriu, 0.93, 1)) * tre(p, 0.3, 0.36);
        if (some < 1) [-1, 1].forEach(function (lado, i) {
          c.pano({uCam: cq, uFixa: [r.x, r.y, r.s, 0], uRes: [W, H], uLado: lado, uT: t, uVento: 1, uModo: 0, uGeo: [285, 234, 90, 244], uGeo2: [354, 492, 25, 0], uO: peso[i].pos,
            uMasc: tx.m, uTxt: txt, uTemTxt: txt ? 1 : 0, uDia: mix(1, 0.5, luz.l), uAmb: mix(0.1, 0.62, luz.l), uVela: mix(0.62, 0.2, luz.l), uTom: [mix(0.75, 1, luz.l), mix(0.8, 0.93, luz.l), mix(1, 0.82, luz.l)], uSome: some, uN: 11, uEsc: s});
        });
        v.uFrente = 1; const f = s * (1 + 0.05 * z); v.uCam = [cq[0], cq[1] - 2 * z, f, 0]; c.tela(v);
      }
      const y0 = tre(p, 0.03, 0.13);
      mostra(abre, 1 - y0, 0); mostra(puxe, 1 - tre(p, 0.01, 0.05), 0);
      const jan = function (a, b, d, e) { return Math.min(sua(tre(p, a, b)), 1 - sua(tre(p, d, e))); };
      const l = jan(0.2, 0.27, 0.36, 0.42), m = jan(0.565, 0.61, 0.665, 0.7), k = jan(0.755, 0.8, 0.995, 1.2), a = sua(tre(p, 0.85, 0.93));
      mostra(falas[0], l, (1 - l) * 18); mostra(falas[1], m, (1 - m) * 18); mostra(falas[2], k, (1 - k) * 18); mostra(falas[3], a, (1 - a) * 26);
    }

    function tarefa(t, dt) {
      if (!pronto) return false;
      const topo = parseFloat(getComputedStyle(palco).top) || 0;
      const alvo = fixo === null ? lim((topo - cena.getBoundingClientRect().top) / Math.max(1, cena.offsetHeight - H)) : fixo;
      p += (alvo - p) * (1 - Math.exp(-dt * 11)); if (Math.abs(alvo - p) < 0.0004) p = alvo;
      const o = tre(p, 0.04, 0.27); peso[0].passo(Math.pow(o, 0.9), dt); peso[1].passo(Math.pow(tre(p, 0.055, 0.285), 0.9), dt);
      const t0 = performance.now(); desenhar(p, t);
      // se o aparelho não acompanha, diminui a nitidez aos poucos
      gastos.push(Math.max(dt * 1000, performance.now() - t0)); if (gastos.length > 24) { const g = gastos.sort(function (a, b) { return a - b; })[14]; gastos = []; lentos = g > 25 ? lentos + 1 : 0; if (lentos > 1 && dpr > 0.7) { lentos = 0; dpr = Math.max(0.7, dpr * 0.78); c.tamanho(W, H, dpr); } }
      return true;
    }

    medir(); mostra(abre, 1, 0);
    if (!c) { document.documentElement.classList.remove('motion'); return; }
    canvas.addEventListener('webglcontextlost', function () { document.documentElement.classList.remove('motion'); });
    Promise.all([foto('./assets/quarto.webp'), foto('./assets/mascara.webp'), document.fonts.load('700 80px Vollkorn', 'Abra cortina').catch(function () {})]).then(function (r) {
      tx.q = c.textura(r[0]); tx.m = c.textura(r[1]); return document.fonts.ready;
    }).then(function () {
      pronto = true; medir(); vigiar(cena, tarefa); requestAnimationFrame(function () { requestAnimationFrame(function () { palco.classList.add('viva'); }); });
      return Promise.all([foto('./assets/manha.webp'), foto('./assets/tarde.webp')]);
    }).then(function (r) { tx.man = c.textura(r[0]); tx.tar = c.textura(r[1]); acordar(); }).catch(function () { document.documentElement.classList.remove('motion'); });
    window.addEventListener('scroll', acordar, {passive: true});
    let lw = 0; window.addEventListener('resize', function () { if (window.innerWidth !== lw || Math.abs(palco.clientHeight - H) > 90) { lw = window.innerWidth; dpr = Math.min(window.devicePixelRatio || 1, 1.6); medir(); acordar(); } });
    window.cenaPedra = {ir: function (v) { fixo = v; if (v !== null) { p = v; peso[0].ir(tre(v, 0.04, 0.27)); peso[1].ir(tre(v, 0.055, 0.285)); } acordar(); }, dpr: function () { return dpr; }, limpo: function () { txt = null; }};
  }

  /* ---------- Pedido: a cortina que se puxa ---------- */
  const MOTIVOS = {
    dois: {foto: './assets/varanda.webp', nome: 'Só nós dois', frase: 'uma viagem a dois', w: 760, h: 686, fy: 0.6, fx: 0.42},
    familia: {foto: './assets/piscina.webp', nome: 'Com a família', frase: 'uma viagem em família', w: 1120, h: 768, fy: 0.5, fx: 0.62},
    descanso: {foto: './assets/redario.webp', nome: 'Para descansar', frase: 'uns dias para descansar', w: 800, h: 790, fy: 0.5, fx: 0.1}
  };
  function pedido() {
    const est = {motivo: 'dois', noites: 2, pessoas: 2}, ficha = $('ficha'), caixa = $('janelao'), vista = $('vista'), leg = $('legenda');
    const ordem = Object.keys(MOTIVOS);
    let trocar = function (k) { vista.src = MOTIVOS[k].foto; leg.textContent = MOTIVOS[k].nome; };

    function escrever() {
      const n = $('nome').value.trim(), d = $('chegada').value, m = MOTIVOS[est.motivo];
      const data = d ? ', chegando em ' + d.split('-').reverse().join('/') : '';
      const t = 'Olá! Vi o site da Pousada Pedra da Montanha.' + (n ? ' Meu nome é ' + n + '.' : '') + ' Quero ' + m.frase + data + ', ' + est.noites + (est.noites > 1 ? ' noites' : ' noite') + ', para ' + est.pessoas + (est.pessoas > 1 ? ' pessoas' : ' pessoa') + '. Quais chalés estão livres?';
      $('recado').textContent = t; $('enviar').href = ZAP + encodeURIComponent(t);
    }
    function escolher(k, semPano) {
      if (est.motivo === k && !semPano) return; est.motivo = k;
      ficha.querySelector('input[value=' + k + ']').checked = true;
      if (k === 'familia' && est.pessoas < 3) est.pessoas = 4; if (k === 'dois') est.pessoas = 2;
      $('pessoas').textContent = est.pessoas; escrever(); if (!semPano) trocar(k);
    }
    $('motivos').addEventListener('change', function (e) { escolher(e.target.value); });
    ficha.querySelectorAll('[data-c]').forEach(function (b) { b.addEventListener('click', function () { const c = b.dataset.c; est[c] = Math.max(1, Math.min(c === 'noites' ? 30 : 12, est[c] + Number(b.dataset.d))); $(c).textContent = est[c]; escrever(); }); });
    $('nome').addEventListener('input', escrever); $('chegada').addEventListener('input', escrever);
    const hoje = new Date(); $('chegada').min = new Date(hoje - hoje.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
    escrever();
    if (parado || !('IntersectionObserver' in window)) return;

    // Só monta a segunda cortina quando a pessoa chega perto
    const io = new IntersectionObserver(function (e) { if (e[0].isIntersecting) { io.disconnect(); montar(); } }, {rootMargin: '900px'}); io.observe(caixa);
    function montar() {
      let c; try { c = window.Cortina($('tela2'), 'janela'); } catch (x) { return; } if (!c) return;
      const peso = [window.Peso(1), window.Peso(1)], tx = {}; let W = 0, H = 0, puxa = null, fila = null, atual = est.motivo, alvo = 1, tempo = 0;
      function medir() { W = caixa.clientWidth; H = caixa.clientHeight; c.tamanho(W, H, Math.min(window.devicePixelRatio || 1, 1.6)); acordar(); }
      function carregar(k) { return tx[k] ? Promise.resolve() : foto(MOTIVOS[k].foto).then(function (i) { tx[k] = c.textura(i); }); }
      function tarefa(t, dt) {
        const pos = peso[0].pos[5];
        if (fila && pos < 0.03 && tx[fila]) { atual = fila; fila = null; leg.textContent = MOTIVOS[atual].nome; tempo = 0; }
        if (!puxa) alvo = fila ? 0 : (tempo += dt) > 0.16 ? 1 : 0;
        const mx = peso[0].passo(alvo, dt), my = peso[1].passo(alvo, dt);
        leg.style.opacity = lim((pos - 0.35) / 0.4);
        const m = MOTIVOS[atual], e = Math.max(W / m.w, H / m.h), S = H / 300, vw = W / S;
        c.tela({uQ: tx[atual], uRes: [W, H], uCam: [(W - m.w * e) * m.fx, (H - m.h * e) * m.fy, m.w * e, m.h * e], uLuz: lim(pos * 1.5)});
        [-1, 1].forEach(function (l, i) { c.pano({uCam: [285, 150, S, 0], uFixa: [285, 150, S, 0], uRes: [W, H], uLado: l, uT: t, uVento: 1.1, uModo: 1, uGeo: [285, vw / 2 + 3, -6, -6], uGeo2: [150, 304, vw * 0.075, 0], uO: peso[i].pos, uTemTxt: 0, uDia: mix(0.78, 0.6, pos), uAmb: 0.34, uVela: 0, uTom: [1, 0.95, 0.88], uSome: 0, uN: 7, uEsc: S}); });
        return mx || my || !!fila || !!puxa || alvo !== 1 || true;
      }
      trocar = function (k) { fila = k; carregar(k).then(acordar); acordar(); };
      caixa.addEventListener('pointerdown', function (e) { if (e.button) return; puxa = {x: e.clientX, y: e.clientY, de: 1, foi: false}; });
      window.addEventListener('pointermove', function (e) {
        if (!puxa) return; const dx = Math.abs(e.clientX - puxa.x); if (!puxa.foi && dx < 8) return;
        if (!puxa.foi) { puxa.foi = true; caixa.classList.add('puxando'); try { caixa.setPointerCapture(e.pointerId); } catch (x) { /* segue sem captura */ } carregar(ordem[(ordem.indexOf(atual) + (e.clientX < puxa.x ? 1 : 2)) % 3]); }
        alvo = lim(1 - dx / (W * 0.42)); puxa.lado = e.clientX < puxa.x ? 1 : 2; acordar();
      });
      function soltar() { if (!puxa) return; const q = puxa; puxa = null; caixa.classList.remove('puxando'); if (q.foi && alvo < 0.62) { const k = ordem[(ordem.indexOf(atual) + q.lado) % 3]; escolher(k, true); trocar(k); } else tempo = 1; acordar(); }
      window.addEventListener('pointerup', soltar); window.addEventListener('pointercancel', soltar);
      carregar(atual).then(function () { medir(); vigiar(caixa, tarefa); caixa.classList.add('viva2'); ordem.forEach(carregar); });
      window.addEventListener('resize', medir);
    }
  }

  /* ---------- Menu e barra do celular ---------- */
  function menu() {
    const b = $('menu-b'), m = $('menu'); const abrir = function (v) { b.setAttribute('aria-expanded', v); b.setAttribute('aria-label', v ? 'Fechar menu' : 'Abrir menu'); m.hidden = !v; };
    b.addEventListener('click', function () { abrir(m.hidden); }); m.addEventListener('click', function (e) { if (e.target.closest('a')) abrir(false); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !m.hidden) { abrir(false); b.focus(); } });
    const barra = $('barra'); let cena = true, form = false; const ver = function () { barra.classList.toggle('sobe', !cena && !form); };
    new IntersectionObserver(function (e) { cena = e[0].isIntersecting; ver(); }).observe($('inicio'));
    new IntersectionObserver(function (e) { form = e[0].isIntersecting; ver(); }).observe($('pedido'));
  }

  abertura(); pedido(); menu();
})();
