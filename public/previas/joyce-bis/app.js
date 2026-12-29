(function () {
  'use strict';
  const $ = id => document.getElementById(id), raiz = document.documentElement;
  const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches, ZAP = 'https://wa.me/5527997808364?text=';
  const lim = v => Math.max(0, Math.min(1, v)), tr = (v, a, b) => lim((v - a) / (b - a)), mix = (a, b, t) => a + (b - a) * t, suave = t => t * t * (3 - 2 * t), sai = t => 1 - Math.pow(1 - t, 3);

  /* ---------- a malha de fios (rede.js) ---------- */
  const CREME = [.984, .949, .906], ROSA = [.86, .66, .64], CLARO = [1, .95, .90], PRATA = [.93, .95, .95];
  const leve = innerWidth < 1000, desenhoC = $('m-coracao').querySelector('path').getAttribute('d');
  function liga(tela) { // liga o canvas; se o aparelho não tiver WebGL, devolve nulo e fica a imagem
    if (!window.Rede) return null; let m = null; try { m = window.Rede(tela, window.RedeCoracao(desenhoC), {leve}); } catch (e) { m = null; } return m;
  }
  const nitidez = (w, h) => Math.min(devicePixelRatio || 1, 2, Math.sqrt((leve ? 1.5e6 : 3.2e6) / (w * h)));

  /* ---------- cena ---------- */
  const cena = $('cena'), palco = $('palco'), abre = $('abre'), pausa = $('pausa'), nota = $('nota'), tela = $('tela'), noite = $('noite'), frente = $('frente'), chao = $('chao'), marcaL = $('assina-m').querySelector('.assina__l'), marcaC = $('assina-c'), dias = [...$('f4').querySelectorAll('li')], redes = [...document.querySelectorAll('.rede')], mola = document.querySelector('.mola'), topo = $('topo'), quadros = [...document.querySelectorAll('.quadro')], rDia = $('r-dia'), rPiso = $('r-piso');
  let W = 0, H = 0, largo = true, visto = 0, rodando = false, cam = [], alvoC = null, t0 = 0, parado = false, tempo = 1.2, ar = .3, malha = null, D = 1, ondas = [], antes = 0, mx = 0, lx = 0, sujo = true;

  function mede() {
    W = palco.clientWidth; H = palco.clientHeight; largo = W >= 1000; if (calmo) return; const baixo = H < 700;
    // paradas da câmera: centro x e y, escala, inclinação, giro, força da cúpula
    const P = (p, x, y, s, i, g, c, f, k) => ({p, x, y, s, i, g, c, f: f || 1, k: k || 0});
    if (largo) { const s = Math.min(H * .27, W * .155), g = Math.min(H * .38, W * .178);
      cam = [P(0, W * .62, H * .53, W * .40, .26, -.24, 0, .8), P(.045, W * .62, H * .53, W * .40, .26, -.24, 0, .8), P(.225, W * .662, H * .55 + s * .27, s, .46, -.36, 1), P(.44, W * .662, H * .55 + s * .27, s, .46, -.20, 1), P(.55, W * .82, H * .33, H * .66, .74, -.46, 0), P(.63, W * .805, H * .32, H * .68, .78, -.36, 0), P(.72, W * .5, H * .44, g, .56, -.08, 0), P(.86, W * .5, H * .44, g, .56, .06, 0), P(1, W * .5, H * .44, g, .56, .06, 0)];
    } else { const s = Math.min(W * .27, (H - 72 - 250) / 2.45), g = Math.min(W * .34, H * .2), c = 72 + (H - 72 - (baixo ? 235 : 265)) / 2;
      cam = [P(0, W * .52, H * .36, W * .60, .30, -.28, 0, .85, 1), P(.045, W * .52, H * .36, W * .60, .30, -.28, 0, .85, 1), P(.225, W * .475, c + s * .30, s, .42, -.34, 1), P(.44, W * .475, c + s * .30, s, .42, -.2, 1), P(.55, W * .56, H * .17, Math.min(W * .86, H * .46), .74, -.46, 0), P(.63, W * .54, H * .17, Math.min(W * .88, H * .47), .78, -.36, 0), P(.72, W * .5, H * .27, g, .56, -.08, 0), P(.86, W * .5, H * .27, g, .56, .06, 0), P(1, W * .5, H * .27, g, .56, .06, 0)]; }
    const q = marcaC.getBoundingClientRect(), o = palco.getBoundingClientRect(); alvoC = {x: q.left - o.left + q.width / 2, y: q.top - o.top + q.height / 2, w: q.width};
    D = nitidez(W, H); const w = Math.round(W * D), h = Math.round(H * D); if (tela.width !== w || tela.height !== h) { tela.width = w; tela.height = h; } sujo = true;
  }
  function mostra(e, a, x, y) { e.style.opacity = a.toFixed(3); e.style.visibility = a < .01 ? 'hidden' : 'visible'; e.style.transform = 'translate3d(' + (x || 0).toFixed(1) + 'px,' + (y || 0).toFixed(1) + 'px,0)'; }
  const janela = (p, a, b, c, d) => suave(tr(p, a, b)) * (1 - suave(tr(p, c, d)));
  const ciclo = t => .5 - .5 * Math.cos(6.28318 * t);
  // a respiração é contínua; em "puxe" e "solte" ela segue o dedo e continua viva por baixo
  function respiro(p) {
    const livre = ciclo(tempo / 7.5), guia = p < .33 ? suave(tr(p, .19, .29)) : 1 - suave(tr(p, .335, .43)), m = suave(tr(p, .13, .20)) * (1 - suave(tr(p, .45, .52)));
    return mix(livre, .09 + .82 * guia + .09 * (livre * 2 - 1), m);
  }
  // mesmo cálculo da malha, só para prender os nomes nos lugares certos
  function ponto(x, y, z, c) { const a = Math.cos(c.g), b = Math.sin(c.g), X = a * x + b * z, Z = -b * x + a * z, e = Math.cos(c.i), f = Math.sin(c.i), Y = e * y - f * Z, d = 4.2 / (4.2 - (f * y + e * Z)); return [c.x + X * c.s * d, c.y - Y * c.s * d]; }
  function nome(e, q, a) { const w = e.offsetWidth; q[0] -= largo ? w : w / 2; e.style.opacity = a.toFixed(3); e.style.visibility = a < .01 ? 'hidden' : 'visible'; e.style.transform = 'translate3d(' + Math.min(q[0], W - w - 14).toFixed(1) + 'px,' + (q[1] + (largo ? -9 : e === rPiso ? 24 : 12)).toFixed(1) + 'px,0)'; }

  function desenha(p, dt) {
    let i = 1; while (i < cam.length - 1 && p > cam[i].p) i++;
    const a = cam[i - 1], b = cam[i], t = suave(tr(p, a.p, b.p)), c = {}; for (const k in a) c[k] = mix(a[k], b[k], t);
    c.g += lx * .05; ar += (respiro(p) - ar) * (1 - Math.exp(-dt * 6));
    const n = suave(tr(p, .05, .185)), vai = suave(tr(p, .115, .185)), k = tr(p, .025, .085), junta = tr(p, .80, .945), desce = -Math.max(0, cena.getBoundingClientRect().top);
    // a luz da sala baixa, a parede vira vinho e os fios que já passavam atrás dela acendem
    noite.style.opacity = n.toFixed(3); frente.style.opacity = (1 - vai).toFixed(3); frente.style.filter = n > 0 && vai < 1 ? 'brightness(' + (1 - .5 * suave(tr(p, .06, .17))).toFixed(3) + ')' : ''; frente.style.visibility = vai > .99 ? 'hidden' : 'visible'; chao.style.opacity = (1 - suave(tr(p, .165, .225))).toFixed(3); $('foto').style.visibility = n > .995 ? 'hidden' : 'visible';
    quadros.forEach(e => { e.style.transform = 'translate3d(0,' + (-tr(p, 0, .22) * H * .035).toFixed(1) + 'px,0)'; });
    if (malha) {
      ondas = ondas.filter(o => (o[2] += dt) < 5);
      malha.pinta({x: c.x, y: c.y, s: c.s, d: D, incl: c.i, giro: c.g, r: ar, t: tempo, corda: c.k, aberta: largo ? 1 - suave(tr(p, .158, .235)) : 0, piso: c.f, cupula: suave(tr(c.c, largo ? .4 : .8, 1)) * .8, gros: largo ? 1.05 : .95, z: ondas, k: [junta, alvoC.x, alvoC.y, alvoC.w],
        c0: PRATA.map((v, j) => mix(mix(v, ROSA[j], n), CREME[j], suave(junta))), c1: CLARO.map((v, j) => mix(mix(1, v, n), CREME[j], suave(junta))), so: mix(mix(.75, .35, n), 1, suave(junta))});
      tela.style.opacity = (1 - suave(tr(p, .985, 1))).toFixed(3);
    }
    abre.style.opacity = (1 - suave(k)).toFixed(3); abre.style.visibility = k > .99 ? 'hidden' : 'visible'; abre.style.transform = 'translate3d(0,' + (largo ? 'calc(-50% - ' + (k * 46).toFixed(1) + 'px)' : (-k * 34).toFixed(1) + 'px') + ',0)';
    pausa.style.transform = nota.style.transform = 'translate3d(0,' + desce.toFixed(1) + 'px,0)'; pausa.style.opacity = (1 - tr(p, .90, .94)).toFixed(3); pausa.style.visibility = p > .94 ? 'hidden' : 'visible'; nota.style.opacity = janela(p, .20, .24, .84, .88).toFixed(3);
    const meio = largo ? -.5 : 0, alt = e => e.offsetHeight * meio, f1 = $('f1'), f2 = $('f2'), f3 = $('f3'), f4 = $('f4');
    const v1 = janela(p, .205, .24, .298, .326), v2 = janela(p, .322, .36, .435, .465), v3 = janela(p, .475, .525, .62, .652), v4 = janela(p, .65, .69, .815, .85);
    mostra(f1, v1, 0, alt(f1) + mix(-14, 22, ar)); mostra(f2, v2, 0, alt(f2) + mix(-14, 22, ar)); mostra(f3, v3, 0, alt(f3) + (1 - v3) * 22); mostra(f4, v4, 0, 0);
    // cada palavra encosta na rede e a rede cede
    dias.forEach((e, m) => { const em = .672 + m * .021, q = suave(tr(p, em, em + .024)); e.style.opacity = q.toFixed(3); e.style.transform = 'translate3d(0,' + ((1 - q) * 18).toFixed(1) + 'px,0)'; if (antes < em && p >= em) { ondas.push([[-.55, -.5, -.45, .45, .5, .55][m], [-.3, .1, .4, -.3, .1, .4][m], 0, [.05, .075, .06, .085, .06, .06][m]]); if (ondas.length > 3) ondas.shift(); } });
    antes = p;
    const vr = janela(p, .215, .25, .43, .46); if (vr > 0 || rDia.style.opacity !== '0.000') {
      const y = .78 + mix(.10, -.14, ar), o = largo ? 3.0 : 1.35, e = largo ? -.72 : 0, q = 1 - e * e; nome(rDia, ponto(1.16 * Math.cos(o), y, .8 * Math.sin(o), c), vr); nome(rPiso, ponto(1.62 * e, -mix(.40, .74, ar) * q, .80 * Math.pow(1 - Math.pow(Math.abs(e), 2.3), .62), c), vr);
    }
    const as = $('f5'), e = suave(tr(p, .95, .99)); as.style.opacity = 1; as.style.visibility = p > .925 ? 'visible' : 'hidden'; marcaL.style.opacity = suave(tr(p, .925, .97)).toFixed(3); marcaC.style.opacity = malha ? suave(tr(p, .965, .985)).toFixed(3) : marcaL.style.opacity;
    [...as.children].slice(1).forEach(x => { x.style.opacity = e.toFixed(3); x.style.transform = 'translate3d(0,' + ((1 - e) * 16).toFixed(1) + 'px,0)'; });
    topo.classList.toggle('dia', n < .42);
  }
  const alvo = () => lim(-cena.getBoundingClientRect().top / Math.max(1, cena.offsetHeight - H));

  // as curvas entre as partes cedem enquanto passam, como a rede; a mola do pilates estica
  function bordas() {
    const h = innerHeight;
    redes.forEach(e => { const y = e.parentElement.getBoundingClientRect().bottom; if (y > -200 && y < h + 200) e.style.setProperty('--s', mix(1.12, .55, suave(lim(y / h))).toFixed(3)); });
    const m = mola.getBoundingClientRect(); if (m.top < h && m.bottom > 0) mola.style.setProperty('--mola', (1 - suave(tr(h - m.top, h * .1, h * .62))).toFixed(3));
  }

  /* ---------- um laço só, que dorme quando não há o que mover ---------- */
  let sessao = null;
  function passo(agora) {
    const dt = Math.min(.05, (agora - (t0 || agora)) / 1000); t0 = agora; let vivo = false;
    if (!calmo) {
      const t = alvo(); visto += (t - visto) * (1 - Math.exp(-dt * 7)); if (Math.abs(t - visto) < .0002) visto = t; lx += (mx - lx) * (1 - Math.exp(-dt * 2.2));
      const naTela = cena.getBoundingClientRect().bottom > 0 && !document.hidden, respira = naTela && malha && !parado && visto < .96; if (respira) tempo += dt;
      if (naTela && (respira || visto !== t || sujo || Math.abs(mx - lx) > .002)) { desenha(visto, dt); sujo = false; } bordas(); vivo = visto !== t || respira;
    }
    if (sessao) { sessao(dt * 1000); vivo = true; }
    if (vivo) requestAnimationFrame(passo); else { rodando = false; t0 = 0; }
  }
  function acorda() { sujo = true; if (!rodando) { rodando = true; t0 = 0; requestAnimationFrame(passo); } }

  /* ---------- respire com a tela ---------- */
  function respire() {
    const bt = $('b-resp'), fase = $('fase'), conta = $('conta'), bolas = [...conta.children], sopro = $('sopro'), tela2 = $('tela2'); let s = 0, f = '', n = -1, m2 = null, tentou = false, rel = 0;
    const VINHO = [.42, .12, .17], VIVO = [.62, .22, .27];
    const pinta2 = r => { if (!m2) return; const w = tela2.clientWidth, h = tela2.clientHeight, d = nitidez(w, h), a = Math.round(w * d), b = Math.round(h * d); if (tela2.width !== a || tela2.height !== b) { tela2.width = a; tela2.height = b; } const e = Math.min(w * .262, h * .36); m2.pinta({x: w * .5, y: h * .50 + e * .26, s: e, d, incl: .44, giro: -.30, r, t: rel, piso: 1.5, cupula: 1.1, gros: 1.1, c0: VINHO, c1: VIVO, so: 1}); };
    const prepara = () => { if (tentou) return; tentou = true; m2 = liga(tela2); if (m2) { pinta2(0); sopro.classList.add('viva'); } };
    let ativo = false; const fim = () => { ativo = false; bt.textContent = 'Respirar junto'; fase.textContent = s > 39 ? 'Pronto.' : ''; conta.classList.remove('on'); f = ''; n = -1; volta(); };
    let ult = 0; const volta = () => { const v0 = ult; let q = 0; sessao = dt => { q += dt / 900; rel += dt / 1000; ult = v0 * (1 - suave(lim(q))); pinta2(ult); if (q >= 1) sessao = null; }; if (calmo) { ult = 0; sessao = null; pinta2(0); } };
    const anda = dt => {
      s += dt / 1000; if (s >= 40) return fim(); // cinco respirações
      const u = s % 8, puxa = u < 4, k = Math.floor(u % 4), nome = puxa ? 'Puxe o ar' : 'Solte';
      if (nome !== f) { f = nome; fase.textContent = nome; } if (k !== n) { n = k; bolas.forEach((b, i) => b.classList.toggle('on', i <= k)); }
      rel += dt / 1000; ult = calmo ? (puxa ? 1 : 0) : puxa ? suave(u / 4) : 1 - suave((u - 4) / 4); pinta2(ult);
    };
    bt.addEventListener('click', () => { if (ativo) return fim(); prepara(); ativo = true; s = 0; sessao = anda; conta.classList.add('on'); bt.textContent = 'Parar'; if (innerWidth < 1000) sopro.scrollIntoView({block: 'center', behavior: calmo ? 'auto' : 'smooth'}); acorda(); });
    if ('IntersectionObserver' in window) { new IntersectionObserver(e => { if (!e[0].isIntersecting && ativo && s > 2) fim(); }).observe($('respire')); new IntersectionObserver((e, o) => { if (e[0].isIntersecting) { o.disconnect(); prepara(); } }, {rootMargin: '900px'}).observe(sopro); } else prepara();
    addEventListener('resize', () => m2 && pinta2(ult));
  }

  /* ---------- bilhete ---------- */
  function bilhete() {
    const T = {pelvica: 'fisioterapia pélvica', pilates: 'pilates', laser: 'laser íntimo', duvida: 'só uma dúvida', pessoal: ''}, form = $('form');
    const nota = () => {
      const a = form.elements.assunto.value, nome = $('nome').value.replace(/\s+/g, ' ').trim(), h = $('hora').value;
      let m = 'Olá, Joyce! ' + (nome ? 'Meu nome é ' + nome + '. ' : '') + 'Vi o seu site e quero ' + (a === 'duvida' ? 'tirar uma dúvida.' : a === 'pessoal' ? 'marcar um horário. O assunto eu prefiro contar pessoalmente.' : 'marcar um horário para conversar sobre ' + T[a] + '.');
      if (h) m += ' Para mim é melhor ' + h + '.'; if ($('discreto').checked) m += ' Por favor, responda sem citar o assunto na mensagem.';
      $('msg').textContent = m; if (T[a]) $('msg-a').textContent = T[a]; $('bilhete').classList.toggle('dobrado', a === 'pessoal'); $('dobra').setAttribute('aria-hidden', a === 'pessoal'); $('enviar').href = ZAP + encodeURIComponent(m);
    };
    form.addEventListener('input', nota); form.addEventListener('change', nota); nota();
    document.querySelectorAll('[data-assunto]').forEach(l => l.addEventListener('click', () => { form.elements.assunto.value = l.dataset.assunto; nota(); }));
  }

  function menu() {
    const b = $('menu'), g = $('gaveta'); const abreM = v => { b.setAttribute('aria-expanded', v); b.setAttribute('aria-label', v ? 'Fechar o menu' : 'Abrir o menu'); g.hidden = !v; cabeca(); };
    b.addEventListener('click', () => abreM(g.hidden)); g.addEventListener('click', e => e.target.closest('a') && abreM(false)); addEventListener('keydown', e => { if (e.key === 'Escape' && !g.hidden) { abreM(false); b.focus(); } });
  }
  function cabeca() { if (calmo) topo.classList.toggle('dia', scrollY < 60); topo.classList.toggle('cheio', (!calmo && cena.getBoundingClientRect().bottom < innerHeight - 8) || (calmo && scrollY > 60) || !$('gaveta').hidden); $('barra').classList.toggle('on', cena.getBoundingClientRect().bottom < innerHeight * .4 && $('conversa').getBoundingClientRect().top > innerHeight * .8 || $('conversa').getBoundingClientRect().bottom < innerHeight * .3); }

  raiz.classList.add('js'); menu(); bilhete(); respire(); cabeca();
  if (!calmo) {
    raiz.classList.add('motion'); mede(); visto = antes = alvo(); malha = liga(tela); pausa.hidden = !malha; desenha(visto, 1); bordas(); acorda();
    pausa.addEventListener('click', () => { parado = !parado; pausa.setAttribute('aria-pressed', parado); pausa.lastElementChild.textContent = parado ? 'Respirar' : 'Pausar'; acorda(); });
    tela.addEventListener('webglcontextlost', e => { e.preventDefault(); malha = null; pausa.hidden = true; });
    const refaz = () => { mede(); acorda(); }; addEventListener('resize', refaz); document.fonts && document.fonts.ready.then(refaz); document.addEventListener('visibilitychange', acorda);
    if (matchMedia('(pointer: fine)').matches) addEventListener('pointermove', e => { mx = e.clientX / innerWidth * 2 - 1; }, {passive: true});
  }
  addEventListener('scroll', () => { cabeca(); acorda(); }, {passive: true});
})();
