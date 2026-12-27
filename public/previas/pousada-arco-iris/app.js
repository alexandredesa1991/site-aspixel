(function () {
  'use strict';
  const ZAP = 'https://wa.me/5527997477097?text=';
  const $ = function (id) { return document.getElementById(id); };
  const lim = function (v) { return Math.max(0, Math.min(1, v)); };
  const tre = function (v, a, b) { return lim((v - a) / (b - a)); };
  const mix = function (a, b, t) { return a + (b - a) * t; };
  const sua = function (t) { return t * t * (3 - 2 * t); };
  const parado = !document.documentElement.classList.contains('motion');
  const LETRA = 'Caprasimo, Georgia, serif';

  function foto(src) { const i = new Image(); i.src = src; return i.decode().then(function () { return i; }); }

  /* Um laço só para as duas redes. Dorme quando nenhuma está na tela. */
  const tarefas = []; let rodando = false, antes = 0;
  function laco(t) {
    const dt = Math.min(0.05, (t - antes) / 1000 || 0.016); antes = t; let vivo = false;
    tarefas.forEach(function (f) { if (f.visivel) { f(t / 1000, dt); vivo = true; } });
    if (vivo && !document.hidden) requestAnimationFrame(laco); else rodando = false;
  }
  function acordar() { if (!rodando) { rodando = true; antes = performance.now(); requestAnimationFrame(laco); } }
  document.addEventListener('visibilitychange', acordar);
  function vigiar(el, f) { new IntersectionObserver(function (e) { f.visivel = e[0].isIntersecting; if (f.visivel) acordar(); }, {rootMargin: '60px'}).observe(el); tarefas.push(f); }

  /* Texto que deita na rede: vira imagem uma vez e acompanha a curva */
  function letras(r, linhas, dpr) { // linhas: [texto, tamanho em px]
    const c = document.createElement('canvas'), g = c.getContext('2d'); let w = 0, h = 0; const e = Math.min(2, dpr);
    linhas.forEach(function (l) { g.font = l[1] + 'px ' + LETRA; l[2] = g.measureText(l[0]).width; w = Math.max(w, l[2]); h += l[1] * (l[3] || 0.92); });
    w += 44; h += linhas[0][1] * 0.22; c.width = w * e; c.height = h * e; g.scale(e, e); g.fillStyle = '#fff'; g.textBaseline = 'alphabetic'; let y = linhas[0][1] * 0.1;
    linhas.forEach(function (l) { g.font = l[1] + 'px ' + LETRA; y += l[1] * (l[3] || 0.92); const x = (w - l[2]) / 2, yy = y - l[1] * 0.14; g.lineJoin = 'round'; g.lineWidth = l[1] * 0.13; g.strokeStyle = '#000'; g.strokeText(l[0], x, yy); l[4] = [x, yy]; });
    linhas.forEach(function (l) { g.font = l[1] + 'px ' + LETRA; g.fillText(l[0], l[4][0], l[4][1]); });
    return {uImg: r.textura(c, true), w: w, h: h};
  }

  /* Mola do embalo: empurrão, balanço e volta */
  function Balanco() { let a = 0, v = 0; return {passo: function (dt, forca) { const k = Math.max(1, Math.ceil(dt / 0.008)), h = dt / k; for (let i = 0; i < k; i++) { v += ((a > 0 ? -24 : -9.2) * a - 0.62 * v + (forca || 0)) * h; a += v * h; } a = Math.max(-0.95, Math.min(0.5, a)); return a; }, empurra: function (f) { v += f; }, por: function (x) { a = x; v = 0; }, get a() { return a; }, get v() { return v; }}; }

  /* ---------- Abertura ---------- */
  function abertura() {
    const cena = $('inicio'), palco = $('palco'), canvas = $('tela');
    if (parado) return;
    let r; try { r = window.Rede(canvas); } catch (e) { console.warn(e.message); r = null; }
    if (!r) { document.documentElement.classList.remove('motion'); return; }
    const abre = $('abre'), assina = $('assina'), dica = $('dica'), tx = {}, frases = [];
    let W = 0, H = 0, largo = true, dpr = 1, p = 0, pronto = false, fixo = null, medidas = [], lentos = 0, sobra = 0;
    const emb = Balanco(), linha = new Float32Array(64);
    const FRASES = [[['Itaúnas cabe numa rede'], ['Itaúnas', 'cabe numa rede']], [['O jardim entra no quarto'], ['O jardim entra', 'no quarto']], [['A manhã não tem pressa'], ['A manhã', 'não tem pressa']]];
    // cada passada: começo e fim no progresso da cena
    const VOLTAS = [[0.05, 0.36], [0.39, 0.68]];

    function forma() {
      const L = largo ? Math.min(H * 0.32, 290) : Math.min(H * 0.25, 205);
      return largo ? {hx: W * 0.5 + 90, y: H * 0.13, s: H * 0.42, l: L} : {hx: W * 0.5 + 118, y: H * 0.22, s: H * 0.27, l: L};
    }
    function medir() {
      W = palco.clientWidth; H = palco.clientHeight; largo = W / H > 0.95; dpr = Math.min(window.devicePixelRatio || 1, largo ? 2 : 1.5, Math.sqrt(2400000 / (W * H)));
      r.tamanho(W, H, dpr); if (!pronto) return;
      frases.forEach(function (f) { r.apagar(f.uImg); }); frases.length = 0;
      FRASES.forEach(function (f) {
        const l = largo ? f[0] : f[1], cabe = W * (largo ? 0.80 : 0.86), g = document.createElement('canvas').getContext('2d'); g.font = '100px ' + LETRA;
        const ls = l.map(function (t) { return [t, Math.min(largo ? H * 0.155 : 84, cabe / g.measureText(t).width * 100)]; });
        if (!largo && ls[0][1] > ls[1][1] * 1.45) ls[0][1] = ls[1][1] * 1.45;
        frases.push(letras(r, ls, dpr));
      });
    }
    function cobrir(iw, ih, fx, fy) { const e = Math.max(W / iw, H / ih); return [(W - iw * e) * fx, (H - ih * e) * fy, iw * e, ih * e]; }
    function mostra(el, a, y) { el.style.opacity = a.toFixed(3); el.style.visibility = a < 0.01 ? 'hidden' : 'visible'; el.style.transform = 'translate3d(0,' + (y || 0).toFixed(1) + 'px,0)'; }

    function tela(f, l, giro, a) { // mesma conta do programa da rede, só para o meio do pano
      const AB = 0.8, k = Math.min(Math.abs(a), AB); let y = Math.abs(a) > AB ? f.s * (1 - AB * AB) * (1 - (Math.abs(a) - AB) / (1 - AB)) : f.s * (1 - k * k);
      const py = f.y + y * Math.cos(giro) + l[0], pz = y * Math.sin(giro), F = foco(), e = F / Math.max(F - pz - l[1], 60), yy = py + pz * 0.3;
      return [W * 0.5 + a * f.hx * e, H * 0.5 + (yy - H * 0.5) * e];
    }
    function foco() { return Math.max(W, H) * 1.15; }

    function desenhar(p, t) {
      const f = forma(), F = foco(); let lugar = [0, 0, 0, 0], troca = 0, qual = 0, some = 0, frase = 0, peso = 1;
      VOLTAS.forEach(function (v, i) {
        if (p >= v[1]) { qual = i + 1; frase = i + 1; return; } if (p <= v[0]) return;
        const s = tre(p, v[0], v[1]);
        if (s < 0.36) { const a = s / 0.36, b = a * a; lugar = [mix(0, H * 0.52, b), mix(0, F * 0.34, sua(a)), mix(0, -0.35, sua(a)), 0]; qual = i; frase = i; }
        else if (s < 0.72) { const a = sua((s - 0.36) / 0.36); lugar = [mix(H * 0.52, -H * 0.72, a), F * 0.34, mix(-0.35, 0.5, a), 0]; qual = i; troca = 0.5; frase = -1; }
        else { const a = 1 - Math.pow(1 - (s - 0.72) / 0.28, 2.4); lugar = [mix(-H * 0.72, 0, a), mix(F * 0.34, 0, a), mix(0.5, 0, a), 0]; qual = i + 1; frase = i + 1; }
      });
      const giroT = lugar[2] + emb.a; lugar[3] = 2.2 + Math.min(9, Math.abs(emb.v) * 7);
      if (troca) {
        const pt = []; for (let i = 0; i <= 80; i++) pt.push(tela(f, lugar, giroT, -1 + i / 40)); let j = 0;
        for (let i = 0; i < 64; i++) { const x = (i + 0.5) / 64 * W; while (j < 79 && pt[j + 1][0] < x) j++; const q = lim((x - pt[j][0]) / Math.max(1, pt[j + 1][0] - pt[j][0])); linha[i] = (mix(pt[j][1], pt[j + 1][1], q) / H + 1) / 3; }
      }
      const lug = [tx.jardim, tx.quarto, tx.mesa], a = lug[Math.min(qual, 2)] || tx.jardim, b = lug[Math.min(qual + 1, 2)] || a;
      const fim = tre(p, 0.72, 0.9), muro = sua(tre(p, 0.71, 0.79)), solta = tre(p, 0.72, 0.755);
      const g = {uRes: [W, H], uT: t, uFoco: F, uForma: [f.hx, f.y, f.s, f.l], uLugar: lugar, uBal: [emb.a, -emb.v * 0.35, 0, peso], uSol: 1, uSome: some, uPasso: largo ? 3.1 : 2.5, uNos: largo ? 26 : 12, uComp: largo ? f.l * 0.86 : f.l * 0.95, uTinta: [1, 0.965, 0.87], uFeltro: [0.10, 0.12, 0.34], uEsp: largo ? 1.7 : 1.3};
      const fu = function (x) { return x && x.c ? cobrir.apply(null, x.c) : [0, 0, W, H]; };
      r.fundo(g, {uA: a.t, uB: b.t, uCA: fu(a), uCB: fu(b), uTroca: troca, uLinha: troca ? r.linha(linha) : null, uEscA: 1, uEscB: 1, uMuro: muro,
        uSomb: [W * 0.5 - emb.a * 90, H * 0.965, W * 0.44, H * 0.075], uChao: 0.55 * (1 - muro) * (1 - tre(Math.abs(lugar[0]) / H, 0, 0.4))});
      if (solta < 1) {
        const le = frase >= 0 && frases[frase] ? [{uImg: frases[frase].uImg, uTex: [frases[frase].w, frases[frase].h, -f.l * (largo ? 0.36 : 0.40), largo ? 0.12 : 0.72], uSome: solta}] : [];
        g.uSome = solta; r.rede(g, le); g.uSome = 0;
      }
      if (fim > 0) { const esc = largo ? H * 0.47 / 660 : Math.min(W * 0.74, H * 0.42) / 660; r.marca(g, {uMorfa: fim, uEsp: largo ? 2.7 : 2.1, uMarca: [W * 0.5, H * (largo ? 0.31 : 0.30), esc, 0], uSome: 1 - tre(p, 0.715, 0.74)}); }
      const s0 = tre(p, 0.045, 0.1); mostra(abre, 1 - s0, s0 * 30); mostra(dica, (1 - tre(p, 0.01, 0.04)) * 1, 0);
      const n = sua(tre(p, 0.88, 0.95)); mostra(assina, n, (1 - n) * 24);
    }

    function tarefa(t, dt) {
      if (!pronto) return;
      const topo = parseFloat(getComputedStyle(palco).top) || 0, alvo = fixo === null ? lim((topo - cena.getBoundingClientRect().top) / Math.max(1, cena.offsetHeight - H)) : fixo;
      const p0 = p; p += (alvo - p) * (1 - Math.exp(-dt * 11)); if (Math.abs(alvo - p) < 0.0003) p = alvo;
      emb.passo(dt, Math.sin(t * 3.03) * 0.11 + lim(Math.abs(p - p0) * 30) * Math.sign(p - p0) * -0.9);
      const t0 = performance.now(); desenhar(p, t);
      medidas.push(Math.max(dt * 1000, performance.now() - t0));
      if (medidas.length > 24) { const m = medidas.sort(function (a, b) { return a - b; })[14]; medidas = []; lentos = m > 25 ? lentos + 1 : 0; if (lentos > 1 && dpr > 0.75) { lentos = 0; dpr = Math.max(0.75, dpr * 0.8); r.tamanho(W, H, dpr); } }
    }

    r.tamanho(1, 1, 1); medir(); mostra(assina, 0, 0);
    canvas.addEventListener('webglcontextlost', function () { document.documentElement.classList.remove('motion'); });
    const J = largo ? ['jardim.webp', 1050, 900, 0.5, 0.62] : ['jardim-alto.webp', 640, 1280, 0.5, 0.35], Q = largo ? ['quarto.webp', 1050, 863, 0.5, 0.55] : ['quarto-alto.webp', 610, 1230, 0.5, 0.6], M = largo ? ['mesa.webp', 1050, 900, 0.5, 0.7] : ['mesa-alta.webp', 640, 1280, 0.5, 0.45];
    const pega = function (n, d) { return foto('./assets/' + d[0]).then(function (i) { tx[n] = {t: r.textura(i, false), c: d.slice(1)}; }); };
    Promise.all([pega('jardim', J), document.fonts.load('80px Caprasimo', 'Itaúnas')]).then(function () {
      pronto = true; medir(); vigiar(cena, tarefa); requestAnimationFrame(function () { requestAnimationFrame(function () { palco.classList.add('viva'); }); });
      return Promise.all([pega('quarto', Q), pega('mesa', M)]);
    }).catch(function (e) { console.warn(e); document.documentElement.classList.remove('motion'); });

    // empurrar: arrastar ou tocar na rede
    let mao = null;
    palco.addEventListener('pointerdown', function (e) { if (e.target.closest('a,button')) return; mao = {y: e.clientY, x: e.clientX, t: performance.now()}; });
    window.addEventListener('pointermove', function (e) { if (!mao) return; const d = (e.clientX - mao.x) + (mao.y - e.clientY) * 1.2; mao.x = e.clientX; mao.y = e.clientY; emb.empurra(Math.max(-0.6, Math.min(0.6, d * 0.012))); mao.foi = true; });
    window.addEventListener('pointerup', function () { if (mao && !mao.foi) emb.empurra(1.5); mao = null; }); window.addEventListener('pointercancel', function () { mao = null; });
    window.addEventListener('scroll', acordar, {passive: true});
    let lw = 0; window.addEventListener('resize', function () { if (window.innerWidth !== lw || Math.abs(palco.clientHeight - H) > 90) { lw = window.innerWidth; medir(); acordar(); } });
    window.cenaArco = {ir: function (v) { fixo = v; if (v !== null) { p = v; emb.por(0); } acordar(); }, dpr: function () { return dpr; }, limpo: function () { frases.forEach(function (f, i) { frases[i] = null; }); FRASES.length = 0; frases.length = 0; }, emb: emb};
  }

  /* ---------- Pedido: a rede que sente o peso ---------- */
  function pedido() {
    const est = {pessoas: 2, noites: 3, epoca: 'no verão'}, ficha = $('ficha'); let mudou = function () {};
    const FALAS = ['Rede inteira só para você.', 'Cabe. E ainda sobra balanço.', 'Aperta um pouco. Melhor pedir duas.', 'Aí já é varal de rede. Conte como querem se dividir.'];
    function escrever() {
      const n = $('nome').value.trim(), um = est.pessoas === 1;
      const t = 'Olá! Vi o site da Pousada Arco-Íris.' + (n ? ' Meu nome é ' + n + '.' : '') + (um ? ' Sou só eu e quero' : ' Somos ' + est.pessoas + ' pessoas e queremos') + ' ficar ' + est.noites + (est.noites > 1 ? ' noites' : ' noite') + (est.epoca ? ', ' + est.epoca : '') + '.' + (est.epoca ? '' : ' Ainda não ' + (um ? 'escolhi' : 'escolhemos') + ' a data.') + ' Tem suíte livre?';
      $('recado').textContent = t; $('enviar').href = ZAP + encodeURIComponent(t);
      $('fala-rede').textContent = FALAS[Math.min(3, est.pessoas - 1)]; $('armada-t').textContent = est.pessoas + (um ? ' pessoa' : ' pessoas');
    }
    ficha.querySelectorAll('[data-c]').forEach(function (b) { b.addEventListener('click', function () { const c = b.dataset.c, a = est[c]; est[c] = Math.max(1, Math.min(c === 'noites' ? 30 : 16, a + Number(b.dataset.d))); $(c).textContent = est[c]; escrever(); if (est[c] !== a) mudou(c, est[c] - a); }); });
    $('epocas').addEventListener('change', function (e) { est.epoca = e.target.value; escrever(); mudou('epoca', 1); }); $('nome').addEventListener('input', escrever); escrever();
    if (parado) return;
    const caixa = $('armada'), io = new IntersectionObserver(function (e) { if (e[0].isIntersecting) { io.disconnect(); montar(); } }, {rootMargin: '800px'}); io.observe(caixa);
    function montar() {
      let r; try { r = window.Rede($('tela2')); } catch (e) { return; } if (!r) return;
      let W = 0, H = 0, dpr = 1, txt = null, barriga = 0.62, vb = 0; const emb = Balanco();
      function escreve() { if (txt) r.apagar(txt.uImg); const t = $('armada-t').textContent; txt = letras(r, [[t, Math.min(W * 0.17, 132)]], dpr); }
      function medir() { W = caixa.clientWidth; H = caixa.clientHeight; dpr = Math.min(window.devicePixelRatio || 1, 1.6); r.tamanho(W, H, dpr); escreve(); acordar(); }
      function tarefa(t, dt) {
        const alvo = 0.40 + Math.min(est.pessoas, 6) * 0.045, k = Math.ceil(dt / 0.008), h = dt / k; for (let i = 0; i < k; i++) { vb += ((alvo - barriga) * 120 - vb * 6) * h; barriga += vb * h; }
        emb.passo(dt, Math.sin(t * 3.03) * 0.13); const l = Math.min(H * 0.27, W * 0.24, 170), F = Math.max(W, H) * 1.2;
        r.limpar(); r.rede({uRes: [W, H], uT: t, uFoco: F, uForma: [W * 0.5 + (W < 700 ? 60 : 30), H * 0.06, H * barriga * 1.02, l], uLugar: [0, 0, 0, 2 + Math.min(8, Math.abs(emb.v) * 7)], uBal: [emb.a, -emb.v * 0.35, 0, 1], uSol: 1, uSome: 0, uPasso: W < 700 ? 2.5 : 3, uNos: W < 700 ? 13 : 24, uComp: l * 0.8, uTinta: [1, 0.965, 0.87], uFeltro: [0.10, 0.12, 0.34], uEsp: W < 700 ? 1.3 : 1.6}, txt ? [{uImg: txt.uImg, uTex: [txt.w, txt.h, -l * 0.36, 0.4]}] : []);
      }
      mudou = function (c, d) { if (c === 'pessoas') { escreve(); vb += d * 1.1; emb.empurra(d * 0.7); } else emb.empurra(c === 'noites' ? d * 1.0 : 0.9); acordar(); };
      caixa.addEventListener('click', function () { emb.empurra(1.4); });
      document.fonts.load('80px Caprasimo', '2 pessoas').then(function () { medir(); vigiar(caixa, tarefa); caixa.classList.add('viva2'); }); window.addEventListener('resize', medir);
    }
  }

  /* ---------- Passo do forró ---------- */
  function forro() {
    const b = $('dancar'), c = $('chao'); if (!b) return;
    let mexeu = false; function dancar(v) { c.classList.toggle('danca', v); b.setAttribute('aria-pressed', v); b.textContent = v ? 'Parar' : 'Mostrar o passo'; }
    b.addEventListener('click', function () { mexeu = true; dancar(!c.classList.contains('danca')); });
    new IntersectionObserver(function (e) { c.classList.toggle('longe', !e[0].isIntersecting); if (e[0].isIntersecting && !mexeu && !parado) dancar(true); }).observe(c);
  }

  function menu() {
    const b = $('menu-b'), m = $('menu'); const abrir = function (v) { b.setAttribute('aria-expanded', v); b.setAttribute('aria-label', v ? 'Fechar menu' : 'Abrir menu'); m.hidden = !v; };
    b.addEventListener('click', function () { abrir(m.hidden); }); m.addEventListener('click', function (e) { if (e.target.closest('a')) abrir(false); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !m.hidden) { abrir(false); b.focus(); } });
    const barra = $('barra'); let cena = true, form = false; const ver = function () { barra.classList.toggle('sobe', !cena && !form); };
    new IntersectionObserver(function (e) { cena = e[0].isIntersecting; ver(); }).observe($('inicio'));
    new IntersectionObserver(function (e) { form = e[0].isIntersecting; ver(); }).observe($('pedido'));
  }
  abertura(); pedido(); forro(); menu();
})();
