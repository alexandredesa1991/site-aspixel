(function () {
  'use strict';
  const $ = id => document.getElementById(id), raiz = document.documentElement;
  const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches, ZAP = 'https://wa.me/5527997808364?text=';
  const lim = v => Math.max(0, Math.min(1, v)), tr = (v, a, b) => lim((v - a) / (b - a)), mix = (a, b, t) => a + (b - a) * t, suave = t => t * t * (3 - 2 * t), sai = t => 1 - Math.pow(1 - t, 3);

  /* ---------- quadros do corpo: 0 a 13 = respiração (0 soltou, 13 encheu); 14 a 19 = a bacia vira de frente ---------- */
  const pequeno = innerWidth < 820, PASTA = 'assets/corpo/' + (pequeno ? 'p' : 'g') + '/', LW = pequeno ? 640 : 1040, LH = pequeno ? 800 : 1300, RESP = 13;
  const quadros = [];
  const carrega = i => { const im = new Image(); im.decoding = 'async'; im.src = PASTA + String(i).padStart(2, '0') + '.webp'; return im.decode().then(() => { quadros[i] = im; acorda(); }).catch(() => {}); };
  let pediu = false;
  function carregaTudo() { if (pediu) return; pediu = true; const a = [0, 13, 4, 9], b = []; for (let i = 0; i < 20; i++) if (!a.includes(i)) b.push(i); Promise.all(a.map(carrega)).then(() => b.forEach(carrega)); }
  function perto(i, lo, hi) { for (let d = 0; d < 20; d++) { if (i - d >= lo && quadros[i - d]) return i - d; if (i + d <= hi && quadros[i + d]) return i + d; } return -1; }
  // soma dois quadros vizinhos com pesos: o movimento fica contínuo com poucas imagens
  function pintor(tela, casa) {
    const c = tela.getContext('2d'); tela.width = LW; tela.height = LH; let ult = '';
    const soma = (i, a) => { if (i < 0 || a <= .004) return; c.globalAlpha = a; c.drawImage(quadros[i], 0, 0, LW, LH); };
    return function (b, vira, some) { // b 0..1 respiração; vira 0..1 giro; some 0..1 troca do tronco pela bacia
      const x = b * RESP, i = Math.floor(x), f = x - i, k = b.toFixed(3) + '|' + vira.toFixed(3) + '|' + some.toFixed(2);
      const a0 = perto(i, 0, RESP), a1 = perto(Math.min(RESP, i + 1), 0, RESP); if (a0 < 0) return;
      if (k === ult) return; ult = quadros.filter(Boolean).length === 20 ? k : '';
      c.globalCompositeOperation = 'copy'; c.globalAlpha = 0; c.fillRect(0, 0, 1, 1); c.globalCompositeOperation = 'lighter';
      const y = vira * 5, j = Math.floor(y), g = y - j, t0 = some > 0 ? perto(14 + j, 14, 19) : -1, t1 = some > 0 ? perto(Math.min(19, 15 + j), 14, 19) : -1, s = t0 < 0 ? 0 : some;
      if (s < 1) { soma(a0, (1 - f) * (1 - s)); soma(a1, f * (1 - s)); } if (s > 0) { soma(t0, (1 - g) * s); soma(t1, g * s); }
      c.globalAlpha = 1; casa.classList.add('viva');
    };
  }

  /* ---------- cena ---------- */
  const cena = $('cena'), palco = $('palco'), corpo = $('corpo'), abre = $('abre'), pausa = $('pausa'), linha = $('linha'), tracoL = linha.querySelector('path'), marcaL = $('assina-m').querySelector('.assina__l'), dias = [...$('f4').querySelectorAll('li')], redes = [...document.querySelectorAll('.rede')], mola = document.querySelector('.mola'), topo = $('topo');
  let W = 0, H = 0, CH = 0, largo = true, visto = 0, rodando = false, cam = [], alvoC = null, t0 = 0, parado = false, tempo = 0;
  const pinta1 = pintor($('tela'), corpo), sopro = $('sopro'), pinta2 = pintor($('tela2'), sopro);

  function mede() {
    W = palco.clientWidth; H = palco.clientHeight; largo = W >= 1000; if (calmo) return;
    CH = largo ? Math.min(H * 1.06, W * .82) : Math.min(H * .74, W * 1.22); raiz.style.setProperty('--ch', CH.toFixed(1) + 'px'); const cw = CH * .8;
    // cada parada: ponto do desenho (ax, ay) que fica no ponto da tela (x, y), com escala s
    const lado = W < 1240 ? .75 : .705;
    const P = (p, ax, ay, x, y, s) => ({p, x: x - ax * cw * s, y: y - ay * CH * s, s});
    if (largo) cam = [P(0, .5, .46, W * lado, H * .53, 1), P(.05, .5, .46, W * lado, H * .53, 1), P(.13, .5, .46, W * lado, H * .53, 1), P(.29, .5, .46, W * lado, H * .53, 1), P(.38, .49, .71, W * (lado + .03), H * .55, 1.78), P(.47, .49, .71, W * (lado + .025), H * .54, 1.88), P(.55, .5, .46, W * .5, H * .53, .98), P(.72, .5, .46, W * .5, H * .53, .98), P(.84, .5, .605, W * .5, H * .52, .96), P(1, .5, .605, W * .5, H * .52, .96)];
    else { const yT = abre.offsetTop + abre.offsetHeight + 10, livre = H - yT - 84, s0 = Math.min(1.08, livre / (CH * .87)); const m = Math.min(1, (H * .70 - 72) / (CH * .86)), n = Math.min(1, (H - 72 - (H < 700 ? 258 : 300)) / (CH * .86));
      cam = [P(0, .5, .03, W * .5, yT, s0), P(.05, .5, .03, W * .5, yT, s0), P(.13, .5, .03, W * .5, H > 720 ? 104 : 76, m), P(.29, .5, .03, W * .5, H > 720 ? 104 : 76, m), P(.38, .485, .71, W * .5, H * .40, 1.95), P(.47, .485, .71, W * .5, H * .39, 2.05), P(.55, .5, .03, W * .5, 72, n), P(.72, .5, .03, W * .5, 72, n), P(.84, .5, .605, W * .5, H * .40, 1.02), P(1, .5, .605, W * .5, H * .40, 1.02)]; }
    const q = $('assina-c').getBoundingClientRect(), o = palco.getBoundingClientRect(); alvoC = {x: q.left - o.left, y: q.top - o.top, w: q.width};
  }
  function mostra(e, a, x, y) { e.style.opacity = a.toFixed(3); e.style.visibility = a < .01 ? 'hidden' : 'visible'; e.style.transform = 'translate3d(' + (x || 0).toFixed(1) + 'px,' + (y || 0).toFixed(1) + 'px,0)'; }
  const janela = (p, a, b, c, d) => sai(tr(p, a, b)) * (1 - tr(p, c, d));
  // um ciclo: 0 a 1 puxa e solta
  const ciclo = t => .5 - .5 * Math.cos(6.28318 * t);

  function respiro(p) {
    if (p < .10) return ciclo(tempo / 7.5) * (1 - tr(p, .035, .095));
    if (p < .31) return p < .2 ? suave(tr(p, .115, .19)) : 1 - suave(tr(p, .21, .295));
    if (p < .5) return ciclo(tr(p, .35, .5));
    if (p < .74) return ciclo(tr(p, .52, .73) * 3);
    return 0;
  }
  function desenha(p) {
    let i = 1; while (i < cam.length - 1 && p > cam[i].p) i++;
    const a = cam[i - 1], b = cam[i], t = suave(tr(p, a.p, b.p)), s = mix(a.s, b.s, t), cx = mix(a.x, b.x, t), cy = mix(a.y, b.y, t), cw = CH * .8;
    corpo.style.transform = 'translate3d(' + cx.toFixed(1) + 'px,' + cy.toFixed(1) + 'px,0) scale(' + s.toFixed(4) + ')';
    const r = respiro(p), some = suave(tr(p, .745, .80)), vira = suave(tr(p, .775, .87)), apaga = tr(p, .905, .945);
    pinta1(r, vira, some); corpo.style.opacity = (1 - apaga).toFixed(3); corpo.firstElementChild.style.opacity = (1 - some).toFixed(3);
    corpo.firstElementChild.style.transform = 'scale(' + (1 + .012 * r).toFixed(4) + ')';
    const rot = 1 - tr(p, .30, .325), inv = 1 / s;
    const larg = (e, fx) => { e.style.width = Math.min(largo ? cw * s * .40 : Math.max(cw * s * .36, 210), W - 14 - cx - fx * cw * s).toFixed(0) + 'px'; }; larg($('r-dia'), .6637); larg($('r-piso'), .585);
    $('r-dia').style.transform = 'translate3d(' + (.6637 * cw).toFixed(1) + 'px,' + (mix(.0968, .1812, r) * CH).toFixed(1) + 'px,0) scale(' + inv.toFixed(3) + ')';
    $('r-piso').style.transform = 'translate3d(' + (.585 * cw).toFixed(1) + 'px,' + (mix(.686, .720, r) * CH).toFixed(1) + 'px,0) scale(' + inv.toFixed(3) + ')';
    $('r-dia').style.opacity = $('r-piso').style.opacity = rot.toFixed(3);

    const k = tr(p, .045, .10); abre.style.opacity = (1 - k).toFixed(3); abre.style.visibility = k > .99 ? 'hidden' : 'visible'; abre.style.transform = 'translate3d(0,' + (largo ? 'calc(-50% - ' + (k * 50).toFixed(1) + 'px)' : (-k * 40).toFixed(1) + 'px') + ',0)';
    pausa.style.opacity = (1 - k).toFixed(3); pausa.style.visibility = k > .99 ? 'hidden' : 'visible';
    const desce = -Math.max(0, cena.getBoundingClientRect().top); pausa.style.transform = $('nota').style.transform = 'translate3d(0,' + desce.toFixed(1) + 'px,0)';
    const meio = largo ? -.5 : 0, alt = e => e.offsetHeight * meio;
    const f1 = $('f1'), f2 = $('f2'), f3 = $('f3'), f4 = $('f4'), v1 = janela(p, .10, .14, .19, .212), v2 = janela(p, .205, .24, .295, .318), v3 = janela(p, .318, .36, .488, .512), v4 = janela(p, .51, .54, .735, .765);
    mostra(f1, v1, 0, alt(f1) + mix(-16, 26, r)); mostra(f2, v2, 0, alt(f2) + mix(-16, 26, r)); mostra(f3, v3, 0, alt(f3) + (1 - v3) * 24); mostra(f4, v4, 0, 0);
    dias.forEach((e, n) => { const q = sai(tr(p, .54 + n * .027, .565 + n * .027)); e.style.opacity = q.toFixed(3); e.style.transform = 'translate3d(0,' + ((1 - q) * 22).toFixed(1) + 'px,0)'; });
    mostra($('pista'), janela(p, .805, .84, .905, .935), 0, 0);
    $('veu').style.opacity = (largo ? Math.max(1 - k, v1, v2, v3) : Math.max(v1, v2, v3, v4)).toFixed(3);
    $('rose').style.opacity = suave(tr(p, .76, .85)).toFixed(3); $('conteudo').classList.toggle('claro', p > .8);

    // a linha da marca se desenha em volta da bacia e depois vai para o lugar dela no nome
    const tr1 = suave(tr(p, .84, .915)), vai = suave(tr(p, .925, .97)), cwb = cw * (largo ? .96 : 1.02), L = Math.min(cwb * 1.02, W * .86), lx = W * .5 - L / 2, ly = H * (largo ? .52 : .40) - L * .43;
    linha.style.opacity = p > .838 ? 1 : 0; tracoL.style.strokeDashoffset = (1 - tr1).toFixed(4); tracoL.style.strokeWidth = mix(3.8, 6, vai).toFixed(2); $('nota').style.opacity = (1 - tr(p, .74, .78)).toFixed(3);
    linha.style.transform = 'translate3d(' + mix(lx, alvoC.x, vai).toFixed(1) + 'px,' + mix(ly, alvoC.y, vai).toFixed(1) + 'px,0) scale(' + (mix(L, alvoC.w, vai) / 200).toFixed(4) + ')';
    const as = $('f5'), e = sai(tr(p, .95, .985)); as.style.opacity = 1; as.style.visibility = p > .935 ? 'visible' : 'hidden'; marcaL.style.opacity = tr(p, .94, .975).toFixed(3);
    [...as.children].slice(1).forEach(x => { x.style.opacity = e.toFixed(3); x.style.transform = 'translate3d(0,' + ((1 - e) * 18).toFixed(1) + 'px,0)'; });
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
    const dt = Math.min(50, agora - (t0 || agora)); t0 = agora; let vivo = false;
    if (!calmo) {
      const t = alvo(); visto += (t - visto) * (1 - Math.pow(.82, dt / 16.7 || 1)); if (Math.abs(t - visto) < .0004) visto = t;
      const ocioso = !parado && visto < .095 && tempo < 60 && !document.hidden && !sessao; if (ocioso) tempo += dt / 1000;
      if (cena.getBoundingClientRect().bottom > -50) desenha(visto); bordas(); vivo = visto !== t || (ocioso && quadros.length > 0);
    }
    if (sessao) { sessao(dt); vivo = true; }
    if (vivo) requestAnimationFrame(passo); else { rodando = false; t0 = 0; }
  }
  function acorda() { if (!rodando) { rodando = true; requestAnimationFrame(passo); } }

  /* ---------- respire com a tela ---------- */
  function respire() {
    const bt = $('b-resp'), fase = $('fase'), conta = $('conta'), bolas = [...conta.children]; let s = 0, f = '', n = -1;
    const fim = () => { sessao = null; bt.textContent = 'Respirar junto'; fase.textContent = s > 39 ? 'Pronto.' : ''; conta.classList.remove('on'); f = ''; n = -1; pinta2(0, 0, 0); };
    const anda = dt => {
      s += dt / 1000; if (s >= 40) return fim(); // cinco respirações
      const u = s % 8, puxa = u < 4, k = Math.floor(u % 4), nome = puxa ? 'Puxe o ar' : 'Solte';
      if (nome !== f) { f = nome; fase.textContent = nome; } if (k !== n) { n = k; bolas.forEach((b, i) => b.classList.toggle('on', i <= k)); }
      pinta2(calmo ? (puxa ? 1 : 0) : puxa ? suave(u / 4) : 1 - suave((u - 4) / 4), 0, 0);
    };
    bt.addEventListener('click', () => { if (sessao) return fim(); carregaTudo(); s = 0; sessao = anda; conta.classList.add('on'); bt.textContent = 'Parar'; if (innerWidth < 1000) sopro.scrollIntoView({block: 'center', behavior: calmo ? 'auto' : 'smooth'}); acorda(); });
    if ('IntersectionObserver' in window) new IntersectionObserver(e => { if (!e[0].isIntersecting && sessao && s > 2) fim(); }).observe($('respire'));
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
  function cabeca() { topo.classList.toggle('cheio', scrollY > 60 || !$('gaveta').hidden); $('barra').classList.toggle('on', cena.getBoundingClientRect().bottom < innerHeight * .4 && $('conversa').getBoundingClientRect().top > innerHeight * .8 || $('conversa').getBoundingClientRect().bottom < innerHeight * .3); }

  menu(); bilhete(); respire(); cabeca();
  if (!calmo) {
    raiz.classList.add('motion'); mede(); visto = alvo(); pausa.hidden = false; desenha(visto); bordas();
    pausa.addEventListener('click', () => { parado = !parado; if (!parado && tempo >= 60) tempo = 0; pausa.setAttribute('aria-pressed', parado); pausa.lastElementChild.textContent = parado ? 'Respirar' : 'Pausar'; acorda(); });
    const vai = () => carregaTudo(); document.readyState === 'complete' ? vai() : addEventListener('load', vai);
    const refaz = () => { mede(); desenha(visto); bordas(); acorda(); }; addEventListener('resize', refaz); document.fonts && document.fonts.ready.then(refaz); document.addEventListener('visibilitychange', acorda);
  }
  addEventListener('scroll', () => { cabeca(); acorda(); }, {passive: true});
})();
