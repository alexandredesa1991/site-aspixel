(function () {
  'use strict';
  const $ = id => document.getElementById(id), html = document.documentElement, move = html.classList.contains('move');
  const lim = v => Math.max(0, Math.min(1, v)), tr = (v, a, b) => lim((v - a) / (b - a)), mix = (a, b, t) => a + (b - a) * t, sua = t => t * t * (3 - 2 * t);
  const FONE = '5511974890609', foto = n => { const i = new Image(); i.src = './assets/' + n + '.webp'; return i.decode().then(() => i); };

  /* topo, menu e botão fixo */
  (function () {
    const t = $('topo-fixo'), b = $('menu'), g = $('gaveta'), cena = $('cena'), fixo = $('fixo');
    const abre = v => { g.hidden = !v; b.setAttribute('aria-expanded', v); b.setAttribute('aria-label', v ? 'Fechar menu' : 'Abrir menu'); t.classList.toggle('aberto', v); };
    b.addEventListener('click', () => abre(g.hidden)); g.querySelectorAll('a').forEach(a => a.addEventListener('click', () => abre(false)));
    addEventListener('keydown', e => { if (e.key === 'Escape' && !g.hidden) { abre(false); b.focus(); } });
    const ve = () => { const r = cena.getBoundingClientRect().bottom; t.classList.toggle('solido', r < innerHeight * .97); fixo.classList.toggle('on', r < innerHeight * .4); };
    addEventListener('scroll', ve, {passive: true}); addEventListener('resize', ve); ve();
  })();

  /* teste da unha: mostra o corte do vidro e escreve a mensagem */
  (function () {
    const R = {
      nao: {r: 'Sinal de risco raso, o tipo que mais costuma responder ao polimento. A confirmação vem com o carro aqui, contra a luz.', d: 'M60 232H1040', m: o => 'Tem riscos ' + o + ' do meu carro{c} e a unha não prende neles. Dá para polir?'},
      leve: {r: 'O risco já tem fundura. Pode pedir mais passadas, e às vezes fica uma marca leve. Uma foto ajuda a adiantar a conversa.', d: 'M60 232H508L552 280 590 232H1040', m: o => 'Tem riscos ' + o + ' do meu carro{c} e a unha prende de leve. Vocês avaliam se dá para polir?'},
      trinca: {r: 'Aí é reparo, não polimento. Mostre logo, porque trinca pode crescer com calor, frio e buraco na rua.', d: 'M60 232H470L552 322', m: o => 'Tem uma trinca ' + o + ' do meu carro{c}. Vocês avaliam o reparo?'}};
    let u = 'nao', o = 'no para-brisa', vez = 0; const tri = $('trilha'), ponta = $('ponta'), carro = $('carro'), nome = $('nome');
    const escreve = () => { const c = carro.value.trim(), n = nome.value.trim(), t = 'Olá! Vi o site da Bahia Detail. ' + R[u].m(o).replace('{c}', c ? ' (' + c + ')' : '') + (n ? ' Meu nome é ' + n + '.' : ''); $('recado').textContent = t; $('enviar').href = 'https://wa.me/' + FONE + '?text=' + encodeURIComponent(t); };
    const passa = () => { const v = ++vez, L = tri.getTotalLength(), t0 = performance.now(), dur = move ? (u === 'trinca' ? 900 : 1500) : 0; const q = t => { if (v !== vez) return; const k = dur ? sua(lim((t - t0) / dur)) : 1, p = tri.getPointAtLength(L * k); tri.style.strokeDashoffset = 1 - k; ponta.setAttribute('transform', 'translate(' + p.x.toFixed(1) + ' ' + (p.y - 8).toFixed(1) + ')'); if (k < 1) requestAnimationFrame(q); }; q(t0); };
    const grupo = (bs, f) => bs.forEach((b, i) => { b.tabIndex = b.getAttribute('aria-checked') === 'true' ? 0 : -1; const vai = x => { bs.forEach(y => { y.setAttribute('aria-checked', y === x); y.tabIndex = y === x ? 0 : -1; }); f(x); }; b.addEventListener('click', () => vai(b)); b.addEventListener('keydown', e => { const s = /Right|Down/.test(e.key) ? 1 : /Left|Up/.test(e.key) ? -1 : 0; if (!s) return; e.preventDefault(); const x = bs[(i + s + bs.length) % bs.length]; x.focus(); vai(x); }); });
    const imgs = [...document.querySelectorAll('.unha__img img')];
    grupo([...document.querySelectorAll('[data-u]')], b => { u = b.dataset.u; imgs.forEach(i => i.classList.toggle('on', i.dataset.r === u)); tri.setAttribute('d', R[u].d); $('unha-r').textContent = R[u].r; escreve(); passa(); });
    grupo([...document.querySelectorAll('[data-o]')], b => { o = b.dataset.o; escreve(); }); carro.addEventListener('input', escreve); nome.addEventListener('input', escreve); escreve();
    let foi = false; new IntersectionObserver(e => { if (e[0].isIntersecting && !foi) { foi = true; passa(); } }, {threshold: .5}).observe(tri.closest('.unha__img'));
  })();
  $('ano').textContent = new Date().getFullYear();

  /* um laço só para a página: cada cena avisa quando precisa de quadro */
  const cenas = []; let rodando = false, ant = 0, lentos = 0;
  const laco = t => { const dt = Math.min(50, t - ant || 16); if (ant && t - ant > 30 && t - ant < 200) { if (++lentos > 14) { lentos = 0; cenas.forEach(c => c.v && c.v.menos()); } } else lentos = Math.max(0, lentos - .25); ant = t; let vivo = false; for (const c of cenas) if (c.perto && c.quadro(dt)) vivo = true; if (vivo) requestAnimationFrame(laco); else { rodando = false; ant = 0; } };
  const acorda = () => { if (!rodando) { rodando = true; requestAnimationFrame(laco); } };
  const vigia = (el, c, m) => new IntersectionObserver(e => { c.perto = e[0].isIntersecting; if (c.perto) { if (c.chama) { c.chama(); c.chama = null; } acorda(); } }, {rootMargin: m}).observe(el);

  /* cena principal */
  const PAL = {
    l: {palco: [1600, 1000], cam: [[1330, 620], [110, 620], [110, 420], [1490, 420], [1490, 225], [110, 225], [-820, 225]], raio: 132, fil: [620, 420, 225], disco: .82, luz: [1144, 400], halo: 84, piv: [800, 800, 760], marca: [350, 322, 900, 160], vidro: [0, 60, 1600, 740], riscos: 9000, arcos: [[430, 1080, 300, 1000, 60], [1250, 1080, 300, 900, 50]]},
    p: {palco: [1000, 1600], cam: [[850, 1030], [130, 1030], [130, 860], [870, 860], [870, 680], [130, 680], [130, 500], [870, 500], [870, 325], [60, 325], [-560, 325]], raio: 112, fil: [1030, 860, 680, 500, 325], disco: .62, luz: [650, 585], halo: 66, piv: [500, 1190, 960], marca: [170, 560, 660, 117], vidro: [0, 200, 1000, 1150], riscos: 6500, arcos: [[200, 1500, 350, 1300, 60], [900, 1500, 350, 1300, 50]]}
  };
  function marcaPronta() { const c = document.createElement('canvas'), w = 1416, h = 252; c.width = w; c.height = h; const x = c.getContext('2d'); x.translate(-14, -28); x.fillStyle = '#fff'; x.fill(new Path2D($('logo-p').getAttribute('d')), 'evenodd'); return c; }
  async function abrir(canvas, k) {
    const P = PAL[k], mapa = Vidro.mapear(P.cam, P.raio, ...P.palco), [fora, dentro, chave, politriz, palheta] = await Promise.all(['fora-' + k, 'int-' + k, 'key-' + k, 'politriz', 'palheta'].map(foto));
    const v = Vidro.criar(canvas, {palco: P.palco, img: {fora, dentro, chave, politriz, palheta, marca: marcaPronta()}, mapa, fileiras: P.fil.map((y, i) => [y, i % 2 ? 1 : -1]), vidro: P.vidro, riscos: P.riscos, arcos: P.arcos, piv: P.piv, lugarMarca: P.marca, dpr: k === 'p' ? 1.6 : 1.5});
    if (!v) return null;
    return {v, P, estado(p, dx, dy, ent) {
      const s = p < .10 ? mix(.052, .066, p / .10) : mix(.066, 1, tr(p, .10, .66)), m = mapa.em(s), l = 1 - sua(tr(p, .44, .64)), fim = sua(tr(p, .60, .70)), ang = mix(-1.72, 1.74, sua(tr(p, .72, .89)));
      const disco = s < .999 ? [m[0], m[1] + Math.sin(s * 160) * 2, P.disco, Math.sin(s * 34) * .07] : null, lx = P.luz[0] + dx - (1 - ent) * 420, ly = P.luz[1] + dy;
      let i = l * (.25 + .75 * ent); if (disco) { const r = Math.hypot(lx - m[0], ly - m[1]) / (150 * P.disco); i *= mix(.42, 1, tr(r, .7, 1.3)); }
      return {s, fim, luzes: [[lx, ly, i, P.halo]], disco, cabo: Math.sin(s * 22) * 40, ex: mix(mix(.42, 1, sua(tr(p, .12, .60))), .42, sua(tr(p, .70, .80))), foco: sua(tr(p, .70, .80)), chave: l * mix(.3, 1, ent), claro: mix(1, .85, fim), ang: p < .715 ? -9 : ang, marca: 1};
    }};
  }
  window.__cena = {abrir, PAL};
  if (location.search.includes('quadro')) return; // usado só para gerar as imagens paradas

  if (move && window.Vidro) (function () {
    const cena = $('cena'), pin = $('pin'), tela = $('tela'), abre = $('abre').querySelector('h1'), baixo = $('abre-b'), falas = [$('f0'), $('f1'), $('f2')], fim = $('fim');
    let alvo = 0, p = 0, dx = 0, dy = 0, ax = 0, ay = 0, ent = 0, c = null, kk = '', sujo = true;
    const mostra = (el, a, y) => { el.style.opacity = a.toFixed(3); el.style.visibility = a < .01 ? 'hidden' : 'visible'; el.style.transform = 'translate3d(0,' + (y || 0).toFixed(1) + 'px,0)'; };
    const textos = () => {
      const s = tr(p, .035, .115); mostra(abre, 1 - s, -s * 50); mostra(baixo, 1 - tr(p, .03, .10), 0);
      [[.145, .30], [.35, .48], [.53, .665]].forEach(([a, b], i) => mostra(falas[i], sua(tr(p, a, a + .04)) * (1 - tr(p, b - .035, b)), (1 - sua(tr(p, a, a + .05))) * 24)); mostra(fim, sua(tr(p, .86, .93)), (1 - tr(p, .86, .93)) * 20);
    };
    const api = {perto: false, v: null, chama: null, quadro(dt) {
      const r = cena.getBoundingClientRect(); alvo = lim(-r.top / Math.max(1, r.height - pin.clientHeight)); const k = 1 - Math.pow(.80, dt / 16.7), a0 = p; p += (alvo - p) * k; if (Math.abs(alvo - p) < .0004) p = alvo; dx += (ax - dx) * k * .5; dy += (ay - dy) * k * .5; const entrando = c && ent < 1; if (entrando) ent = Math.min(1, ent + dt / 1500);
      if (a0 !== p || sujo) textos(); if (c && (a0 !== p || sujo || entrando || Math.abs(ax - dx) + Math.abs(ay - dy) > .4)) { c.v.desenhar(c.estado(p, dx, dy, 1 - Math.pow(1 - ent, 3))); if (!tela.classList.contains('on')) tela.classList.add('on'); }
      sujo = false; return p !== alvo || entrando || Math.abs(ax - dx) + Math.abs(ay - dy) > .4;
    }};
    const monta = async () => { const k = innerWidth / innerHeight < .85 ? 'p' : 'l'; if (k === kk) return; if (kk) { location.reload(); return; } kk = k; try { c = await abrir(tela, k); if (c) { api.v = c.v; if (scrollY > 40) ent = 1; sujo = true; acorda(); } } catch (e) { console.warn(e.message); } };
    cenas.push(api); vigia(cena, api, '0px'); textos();
    if (document.readyState === 'complete') monta(); else addEventListener('load', monta);
    addEventListener('scroll', () => { if (api.perto) acorda(); }, {passive: true});
    addEventListener('resize', () => { if (c) { c.v.medir(); sujo = true; acorda(); } const k = innerWidth / innerHeight < .85 ? 'p' : 'l'; if (kk && k !== kk) monta(); });
    if (matchMedia('(hover: hover)').matches) pin.addEventListener('pointermove', e => { if (!c) return; ax = (e.clientX / innerWidth - .72) * 190; ay = (e.clientY / innerHeight - .4) * 130; acorda(); });
  })();

  /* rua à noite: a pessoa pole com o dedo */
  if (window.Vidro) (function () {
    const sec = $('noite'), tela = $('tela-noite'), frase = $('noite-p'), W = 1600, H = 1000, m = document.createElement('canvas'); m.width = 320; m.height = 200; const x = m.getContext('2d', {willReadFrequently: true}); x.fillStyle = '#000'; x.fillRect(0, 0, 320, 200);
    const LUZ = [[369, 73, 1, 62], [622, 391, .8, 36], [588, 586, .85, 42], [645, 586, .85, 42], [879, 309, .9, 46]];
    let v = null, sujo = false, ult = null, auto = null, lido = false;
    const conta = () => { const d = x.getImageData(200, 65, 60, 45).data; let s = 0; for (let i = 0; i < d.length; i += 4) s += d[i]; const ok = s / (d.length / 4) > 150; if (ok !== lido) { lido = ok; frase.textContent = ok ? 'PARE. Agora dá para ler antes de chegar perto.' : 'Passe o dedo no vidro. Tem uma placa ali na frente.'; } };
    const pinta = (a, b) => { x.lineCap = 'round'; x.lineJoin = 'round'; for (const [w, al] of [[34, .30], [26, .5], [18, 1]]) { x.globalAlpha = al; x.strokeStyle = '#fff'; x.lineWidth = w; x.beginPath(); x.moveTo(a[0] / 5, a[1] / 5); x.lineTo(b[0] / 5 + .01, b[1] / 5); x.stroke(); } x.globalAlpha = 1; sujo = true; };
    const api = {perto: false, v: null, quadro(dt) {
      if (auto) { auto.t += dt / 2200; const n = 5, q = Math.min(1, auto.t) * n, i = Math.min(n - 1, Math.floor(q)), f = q - i, X = (i % 2 ? 1 - f : f) * 1700 - 50, Y = 100 + i * 200, pt = [X, Y]; if (auto.a) { if (auto.i !== i) pinta([auto.a[0], auto.a[1]], [auto.a[0], Y]); pinta(auto.i !== i ? [auto.a[0], Y] : auto.a, pt); } auto.a = pt; auto.i = i; if (auto.t >= 1) { x.fillStyle = '#fff'; x.fillRect(0, 0, 320, 200); auto = null; sujo = true; } }
      if (!v) return false; if (sujo) { v.mascara(m); v.desenhar({luzes: LUZ, ex: 1}); sujo = false; conta(); tela.classList.add('on'); } return !!auto;
    }, chama() { foto('noite').then(fora => { v = api.v = Vidro.criar(tela, {palco: [W, H], img: {fora}, mascara: m, vidro: [0, 0, W, H], riscos: innerWidth < 820 ? 9000 : 15000, arcos: [[420, 1300, 400, 1250, 70], [1250, 1300, 400, 1150, 60]], ax: innerWidth < 820 ? .70 : .5, ay: .55, ganho: 1.9, dpr: 1.5}); if (!v) return; sujo = true; acorda(); }).catch(() => {}); }};
    cenas.push(api); vigia(sec, api, '300px');
    const pos = e => { const r = tela.getBoundingClientRect(); return v.paraPalco(e.clientX - r.left, e.clientY - r.top); };
    tela.addEventListener('pointerdown', e => { if (!v) return; ult = pos(e); pinta(ult, ult); acorda(); try { tela.setPointerCapture(e.pointerId); } catch (_) {} });
    tela.addEventListener('pointermove', e => { if (!v || (!ult && e.pointerType !== 'mouse')) return; const q = pos(e); if (ult) pinta(ult, q); else pinta(q, q); ult = q; acorda(); });
    ['pointerup', 'pointercancel', 'pointerleave'].forEach(n => tela.addEventListener(n, () => { ult = null; }));
    $('polir').addEventListener('click', () => { if (move) auto = {t: 0}; else { x.fillStyle = '#fff'; x.fillRect(0, 0, 320, 200); sujo = true; } acorda(); });
    $('riscar').addEventListener('click', () => { auto = null; x.fillStyle = '#000'; x.fillRect(0, 0, 320, 200); sujo = true; acorda(); });
    addEventListener('resize', () => { if (v) { v.medir(); sujo = true; acorda(); } });
  })();
})();
