(function () {
  'use strict';
  const $ = id => document.getElementById(id), html = document.documentElement, move = html.classList.contains('move');
  const lim = v => Math.max(0, Math.min(1, v)), tr = (v, a, b) => lim((v - a) / (b - a)), mix = (a, b, t) => a + (b - a) * t, sua = t => t * t * (3 - 2 * t), cor = (a, b, t) => a.map((v, i) => mix(v, b[i], t));
  const FONE = '5511945884993', foto = n => { const i = new Image(); i.src = './assets/' + n + '.webp'; return i.decode().then(() => i); };
  const VERM = [.70, .025, .055], AMAR = [.93, .58, .03], VERDE = [.02, .44, .40], ROXO = [.33, .07, .50], XV = [.03, .42, .46], XR = [.50, .06, .40], XL = [.72, .20, .05];

  (function () {
    const t = $('topo-fixo'), b = $('menu'), g = $('gaveta'), cena = $('cena'), fixo = $('fixo');
    const abre = v => { g.hidden = !v; b.setAttribute('aria-expanded', v); b.setAttribute('aria-label', v ? 'Fechar menu' : 'Abrir menu'); };
    b.addEventListener('click', () => abre(g.hidden)); g.querySelectorAll('a').forEach(a => a.addEventListener('click', () => abre(false)));
    addEventListener('keydown', e => { if (e.key === 'Escape' && !g.hidden) { abre(false); b.focus(); } });
    const ve = () => fixo.classList.toggle('on', cena.getBoundingClientRect().bottom < innerHeight * .4); addEventListener('scroll', ve, {passive: true}); addEventListener('resize', ve); ve();
  })();
  $('ano').textContent = new Date().getFullYear();

  /* primeira aula: escolhas viram mensagem */
  (function () {
    const e = {e: 'dança cigana', x: 'Nunca dancei.', d: 'segunda'}, nome = $('nome'), cx = [...document.querySelectorAll('fieldset input')];
    const escreve = () => {
      const n = nome.value.trim(), q = cx.filter(c => c.checked).map(c => c.value).join(' '), dia = (e.d === 'sábado' ? 'no ' : 'na ') + e.d;
      const t = 'Olá! Vi o site do Espaço Alegria Cigana. ' + (e.e === 'as duas' ? 'Quero conhecer a dança cigana e a dança do ventre numa aula experimental' : 'Quero fazer uma aula experimental de ' + e.e) + ', de preferência ' + dia + '. ' + e.x + (q ? ' ' + q : '') + (n ? ' Meu nome é ' + n + '.' : '');
      $('recado').textContent = t; $('enviar').href = 'https://wa.me/' + FONE + '?text=' + encodeURIComponent(t); $('hora').textContent = e.d === 'sábado' ? 'No sábado, a escola abre das 9h às 15h.' : 'Na ' + e.d + ', a escola abre das 14h às 21h30.';
    };
    const grupo = (sel, k) => { const bs = [...document.querySelectorAll('[data-' + k + ']')]; bs.forEach((b, i) => { b.setAttribute('tabindex', b.getAttribute('aria-checked') === 'true' ? 0 : -1); const vai = x => { bs.forEach(y => { y.setAttribute('aria-checked', y === x); y.setAttribute('tabindex', y === x ? 0 : -1); }); e[k] = x.dataset[k]; escreve(); }; b.addEventListener('click', () => vai(b)); b.addEventListener('keydown', ev => { if (ev.key === ' ' || ev.key === 'Enter') { ev.preventDefault(); vai(b); return; } const s = /Right|Down/.test(ev.key) ? 1 : /Left|Up/.test(ev.key) ? -1 : 0; if (!s) return; ev.preventDefault(); const x = bs[(i + s + bs.length) % bs.length]; x.focus(); vai(x); }); }); };
    grupo(0, 'e'); grupo(0, 'x'); grupo(0, 'd'); cx.forEach(c => c.addEventListener('change', escreve)); nome.addEventListener('input', escreve); escreve();
  })();

  /* um laço só: cada cena diz se ainda precisa de quadro */
  const cenas = []; let rodando = false, ant = 0, lentos = 0;
  const laco = t => { const dt = Math.min(50, t - ant || 16); if (ant && t - ant > 30 && t - ant < 220) { if (++lentos > 12) { lentos = 0; cenas.forEach(c => c.perto && c.v && c.v.menos()); } } else lentos = Math.max(0, lentos - .25); ant = t; let vivo = false; for (const c of cenas) if (c.perto && c.quadro(dt)) vivo = true; if (vivo) requestAnimationFrame(laco); else { rodando = false; ant = 0; } };
  const acorda = () => { if (!rodando) { rodando = true; requestAnimationFrame(laco); } };
  const vigia = (el, c, m) => new IntersectionObserver(e => { c.perto = e[0].isIntersecting; if (c.perto) { if (c.chama) { c.chama(); c.chama = null; } acorda(); } }, {rootMargin: m}).observe(el);

  const unid = (W, H) => Math.min(H / 2, W / 2 * 1.95), pequeno = innerWidth < 700;
  /* estado da cena para cada ponto da rolagem */
  function estado(p, W, H, un, ent, vel) {
    const ret = W / H < .85, boca = (ret ? Math.min(W * .53, H * .31) : Math.min(H * .355, W * .22)) / un, larga = ret ? Math.min(1.02, H * .43 / un) : .90;
    const a1 = sua(tr(p, .07, .24)), a2 = sua(tr(p, .60, .82)), f = sua(tr(p, .62, .84)), beijo = Math.sin(tr(p, .30, .50) * Math.PI) * .20;
    const rin = mix(mix(boca, larga, a1) - beijo * larga, 0, a2), rout = mix(mix(ret ? 1.36 : 1.46, 2.15, a1), (ret ? 47 : 62) / un, sua(tr(p, .58, .81)));
    const y = tr(p, .16, .26), z = tr(p, .34, .46), r = tr(p, .60, .72); let c = cor(VERM, AMAR, sua(y)); c = cor(c, VERDE, sua(z)); c = cor(c, [.66, .02, .05], sua(r)); let x = cor(XV, XR, sua(y)); x = cor(x, XL, sua(z));
    // o leque fecha em estalos
    const e = tr(p, .015, .135) * 5, es = Math.min(5, Math.floor(e) + sua(lim((e % 1) * 2.2))), L = 2.45 * (1 - es / 5) + .10, sai = sua(tr(p, .12, .20)), hx = W / 2 / un, hy = H / 2 / un, lr = ret ? .56 : .74;
    const lx = ret ? hx - .06 : Math.min(hx - .20, 1.42), ly = (ret ? -hy + .06 : -hy + .10) - (1 - ent) * .5 - sai * 1.1;
    const v = tr(p, .30, .62), cy = -.26 * a2;
    return {rin, rout: mix(rout * .72, rout, ent), giro: p * 15 - (1 - ent) * 2.2, tw: .22 + a1 * .45 + Math.max(-.5, Math.min(1.1, vel)) + (1 - ent) * .8, ab: mix(.10, .62, a1) * (1 - a2) + Math.min(.25, Math.abs(vel) * .3), rosa: f, bal: Math.min(1, .3 + Math.abs(vel)), fase: p * 9, cor: c, xale: x, foto: [sua(tr(p, .09, .19)) * (1 - tr(p, .60, .68)), sua(tr(p, .36, .46)) * (1 - tr(p, .60, .68))], cal: sua(tr(p, .62, .80)), som: 1 - .6 * a2, zoom: mix(1.16, 1.03, sua(tr(p, .08, .5))), vao: larga, luz: 1 - tr(p, .03, .12),
      leque: [lx, ly, L, lr, ret ? 2.05 : 2.10, p < .21 ? 1 : 0], veu: p > .30 && p < .63 ? [mix(hx + 1.3, -hx - 1.4, v), 1.7, 2.8, 1 + v * 5] : null, cy, sumiu: tr(p, .85, .90)};
  }
  window.__cena = {estado, unid, foto, VERDE, XL, ROXO};
  if (location.search.includes('quadro')) return; // só para gerar as imagens paradas

  let estampa = null; const pano = () => estampa || (estampa = Saia.estampa());
  if (move && window.Saia) (function () {
    const cena = $('cena'), pin = $('pin'), tela = $('tela'), abre = $('abre'), fim = $('fim'), falas = [$('f1'), $('f2')], sombra = $('sombra'), m = fim.querySelector('svg'), fer = m.querySelector('.fer'), ros = m.querySelector('.ros'), tracos = [...m.querySelectorAll('.f1,.f3')], pontos = [...m.querySelectorAll('.f2')]; tracos.forEach(t => { t.style.strokeDasharray = 1; });
    let alvo = 0, p = 0, vel = 0, ent = 0, v = null, sujo = true, W = 1, H = 1, un = 1;
    const mostra = (el, a, y) => { el.style.opacity = a.toFixed(3); el.style.visibility = a < .01 ? 'hidden' : 'visible'; if (y != null) el.style.transform = 'translate3d(0,' + y.toFixed(1) + 'px,0)'; };
    const mede = () => { const r = pin.getBoundingClientRect(); W = r.width; H = r.height; un = unid(W, H); const ret = W / H < .85, raio = Math.round((ret ? Math.min(1.02, H * .43 / un) : .90) * un); pin.style.setProperty('--raio', raio + 'px'); const y = H / 2 - .26 * un; pin.style.setProperty('--cy', y.toFixed(0) + 'px'); pin.style.setProperty('--cyn', y.toFixed(0) + 'px'); };
    const textos = () => {
      mostra(abre, 1 - tr(p, .025, .075), -tr(p, .025, .075) * 26); [[.17, .325], [.42, .585]].forEach(([a, b], i) => mostra(falas[i], sua(tr(p, a, a + .04)) * (1 - tr(p, b - .035, b)), (1 - sua(tr(p, a, a + .05))) * 26));
      sombra.style.transform = 'scale(' + (1 - Math.sin(tr(p, .30, .50) * Math.PI) * .20).toFixed(3) + ')'; mostra(sombra, Math.max(sua(tr(p, .16, .20)) * (1 - tr(p, .29, .325)), sua(tr(p, .41, .45)) * (1 - tr(p, .55, .585)))); const f = sua(tr(p, .84, .93)); mostra(fim, p > .775 ? 1 : 0); fer.style.opacity = tr(p, .78, .81); tracos.forEach(t => { t.style.strokeDashoffset = 1 - sua(tr(p, .78, .88)); }); pontos.forEach(t => { t.style.opacity = tr(p, .84, .89); }); ros.style.opacity = tr(p, .85, .89); m.style.transform = 'scale(' + (.92 + .08 * f).toFixed(3) + ')'; [...fim.children].slice(1).forEach(e => { e.style.opacity = f; e.style.transform = 'translate3d(0,' + ((1 - f) * 22).toFixed(1) + 'px,0)'; });
    };
    const api = {perto: false, v: null, quadro(dt) {
      const r = cena.getBoundingClientRect(), topo = parseFloat(getComputedStyle(pin).top) || 0; alvo = lim((topo - r.top) / Math.max(1, r.height - H)); const k = 1 - Math.pow(.82, dt / 16.7), a0 = p; p += (alvo - p) * k; if (Math.abs(alvo - p) < .0004) p = alvo; const dv = (p - a0) / dt * 1000 * 1.6; vel += (dv - vel) * (1 - Math.pow(.88, dt / 16.7)); if (Math.abs(vel) < .003 && p === alvo) vel = 0;
      const entra = v && ent < 1; if (entra) ent = Math.min(1, ent + dt / 1500); if (a0 !== p || sujo) textos();
      if (v && (a0 !== p || sujo || entra || vel)) { const e = estado(p, W, H, un, 1 - Math.pow(1 - ent, 3), vel); e.semSaia = e.sumiu >= 1; v.desenhar(e); if (!tela.classList.contains('on')) tela.classList.add('on'); }
      sujo = false; return p !== alvo || entra || vel !== 0;
    }};
    cenas.push(api); mede(); textos(); vigia(cena, api, '0px');
    const monta = async () => { try { const [piso, a, b] = await Promise.all([foto('piso'), foto('amarela'), foto('verde')]); v = api.v = Saia.criar(tela, {piso, fotos: [a, b], estampa: pano(), leve: pequeno, dpr: pequeno ? 1.7 : 1.5, unidade: unid}); if (!v) return; if (scrollY > 40) ent = 1; sujo = true; acorda(); } catch (e) { console.warn(e.message); } };
    if (document.readyState === 'complete') monta(); else addEventListener('load', monta);
    addEventListener('scroll', () => { if (api.perto) acorda(); }, {passive: true}); addEventListener('resize', () => { mede(); if (v) v.medir(); sujo = true; acorda(); });
  })();

  /* rode a saia: arrastar em círculo, com peso e embalo */
  if (window.Saia) (function () {
    const sec = $('rode'), tela = $('tela2'), frase = $('rode-p'), CORES = {verde: [VERDE, XL], vermelha: [VERM, XV], amarela: [AMAR, XR], roxa: [ROXO, [.85, .55, .10]]};
    let v = null, giro = .4, vel = 0, mola = 0, ab = 0, c = VERDE.slice(), x = XL.slice(), alvo = CORES.verde, sujo = false, ang = null, tt = 0, voltas = 0, W = 1, H = 1, un = 1, fase = 0, dito = -1;
    const centro = () => W < 700 ? [0, .30] : [-Math.min(.62, W / un * .18), 0];
    const diz = () => { const n = Math.floor(voltas), i = n < 1 ? 0 : n < 4 ? 1 : 2; if (i === dito) return; dito = i; if (i) frase.textContent = i === 1 ? 'Isso. O pano demora um pouco para obedecer, e é daí que vem o desenho.' : 'Agora imagine com música e o salão inteiro girando junto.'; };
    const api = {perto: false, v: null, quadro(dt) {
      if (!v) return false; const s = dt / 1000; giro += vel * s; voltas += Math.abs(vel * s) / 6.283; if (ang == null) vel *= Math.pow(.40, s); if (Math.abs(vel) < .02) vel = 0; const f = Math.min(1, Math.abs(vel) / 7); ab += (f - ab) * (1 - Math.pow(.10, s)); mola += (vel * .13 - mola) * (1 - Math.pow(.05, s)); if (Math.abs(ab) < .002 && !vel) { ab = 0; mola = 0; } fase += s * Math.abs(vel) * .5;
      const k = 1 - Math.pow(.02, s), dif = Math.abs(c[0] - alvo[0][0]) + Math.abs(c[1] - alvo[0][1]) + Math.abs(c[2] - alvo[0][2]); if (dif > .004) { c = cor(c, alvo[0], k); x = cor(x, alvo[1], k); } else { c = alvo[0].slice(); x = alvo[1].slice(); }
      const C = centro(), g = W < 700 ? .80 : 1; v.desenhar({rin: mix(.20, .46, ab) * g, rout: mix(.80, 1.16, ab) * g, giro, tw: .15 + mola, ab: .02 + ab * .95, bal: ab, fase, cor: c, xale: x, cx: C[0], cy: C[1] * -1}); if (!tela.classList.contains('on')) tela.classList.add('on'); diz(); const vivo = vel !== 0 || ab > 0 || dif > .004 || ang != null || sujo; sujo = false; return vivo;
    }, chama() { foto('piso').then(piso => { const r = sec.getBoundingClientRect(); W = r.width; H = r.height; un = unid(W, H); v = api.v = Saia.criar(tela, {piso, estampa: pano(), leve: pequeno, dpr: pequeno ? 1.6 : 1.5, unidade: unid}); sujo = true; acorda(); }).catch(() => {}); }};
    cenas.push(api); vigia(sec, api, '250px');
    const aonde = e => { const r = tela.getBoundingClientRect(), C = centro(); return Math.atan2(-(e.clientY - r.top - H / 2 - C[1] * -un), e.clientX - r.left - W / 2 + C[0] * un); };
    tela.addEventListener('pointerdown', e => { if (!v) return; ang = aonde(e); tt = performance.now(); try { tela.setPointerCapture(e.pointerId); } catch (_) {} acorda(); });
    tela.addEventListener('pointermove', e => { if (ang == null) return; const a = aonde(e), t = performance.now(); let d = a - ang; d = Math.atan2(Math.sin(d), Math.cos(d)); const s = Math.max(.008, (t - tt) / 1000); vel += (Math.max(-13, Math.min(13, d / s)) - vel) * .28; ang = a; tt = t; acorda(); });
    ['pointerup', 'pointercancel'].forEach(n => tela.addEventListener(n, () => { ang = null; }));
    $('girar').addEventListener('click', () => { vel = (vel < 0 ? -1 : 1) * (move ? 9 : 0); if (!move) giro += .8; sujo = true; acorda(); });
    document.querySelectorAll('[data-c]').forEach(b => b.addEventListener('click', () => { alvo = CORES[b.dataset.c]; document.querySelectorAll('[data-c]').forEach(y => y.setAttribute('aria-pressed', y === b)); sujo = true; acorda(); }));
    addEventListener('resize', () => { if (!v) return; const r = sec.getBoundingClientRect(); W = r.width; H = r.height; un = unid(W, H); v.medir(); sujo = true; acorda(); });
  })();
})();
