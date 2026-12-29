(function () {
  'use strict';
  const FONE = '5511961737395', $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
  const motion = document.documentElement.classList.contains('motion');
  const lim = v => Math.max(0, Math.min(1, v)), tre = (v, a, b) => lim((v - a) / (b - a)), mix = (a, b, t) => a + (b - a) * t, sua = t => t * t * (3 - 2 * t);

  const abre = $('#abre'), gav = $('#gaveta'), topo = $('#cabecalho');
  const menu = v => { abre.setAttribute('aria-expanded', v); abre.setAttribute('aria-label', v ? 'Fechar menu' : 'Abrir menu'); gav.hidden = !v; if (v) topo.classList.add('solido'); else sync(); };
  abre.addEventListener('click', () => menu(gav.hidden));
  gav.addEventListener('click', e => e.target.closest('a') && menu(false));
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && !gav.hidden) { menu(false); abre.focus(); } });

  /* o que passa pela sua cabeça? */
  const MEDO = {
    dor: ['vai doer?', 'Cada pessoa sente de um jeito, e isso não se promete por mensagem. Dá para contar seu receio antes, saber como a anestesia funciona e avisar se algo incomodar.'],
    vezes: ['quantas consultas são?', 'Depende do dente e do que o exame mostrar. Às vezes uma resolve, às vezes são mais. Você pode pedir o plano inteiro antes de começar.'],
    parar: ['posso parar no meio?', 'Durante a consulta, você pode pedir uma pausa. Já o tratamento precisa ir até o fim: um canal aberto e esquecido pode dar problema.'],
    sinal: ['dá para combinar um sinal?', 'Dá, sim. Levantar a mão é o mais comum. Combine o seu antes de deitar na cadeira.'],
    tempo: ['faz tempo que não vou ao dentista. E agora?', 'Agora é recomeçar. A primeira consulta serve para olhar, conversar e decidir por onde ir. Ninguém precisa resolver tudo no mesmo dia.']
  };
  let medo = 'dor'; const bs = $$('.medos button');
  function recado() { const n = $('#nome').value.trim(), t = `Olá, Dra. Rose! ${n ? `Aqui é ${n}. ` : ''}Vi o site e queria conversar antes de marcar. Minha dúvida é: ${MEDO[medo][0]}`; $('#recado').textContent = t; $('#enviar').href = `https://wa.me/${FONE}?text=${encodeURIComponent(t)}`; }
  bs.forEach(b => b.addEventListener('click', () => { medo = b.dataset.m; bs.forEach(o => o.setAttribute('aria-pressed', o === b)); $('#resposta').textContent = MEDO[medo][1]; recado(); }));
  $('#nome').addEventListener('input', recado); recado();

  /* a cena */
  const cena = $('#cena'), palco = $('#palco'), tela = $('#tela'), g = tela.getContext('2d');
  function sync() { topo.classList.toggle('solido', !motion || !gav.hidden || cena.getBoundingClientRect().bottom < innerHeight * .97); }
  sync(); addEventListener('scroll', sync, { passive: true });
  if (!motion) return;
  const parede = $('#parede'), nit = $('.parede__s'), nid = $('.parede__n'), fio = $('.fio'), traco = $('#fio'), rr = $('#rr'), lam = $('#lamina'), luz = $('#luz'), foto = $('#foto'), retrato = $('#foto img'), painel = $('#painel'), ripas = $('#ripas'), pen = $('#penumbra'), veu = $('.veu');
  const T = [$('#abertura'), $('.m1'), $('.m2'), $('.m3'), $('.m4')], A = 900 / 1210, F = {};
  const R = ['h', ...Array.from({ length: 13 }, (_, i) => 'r' + String(i + 1).padStart(2, '0'))], C = ['r13', 'c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7', 'c8', 'e0'], Z = ['e3', 'f1', 'f2', 'f3', 'f4', 'f5', 'f6', 'f7'];
  let W = 0, H = 0, pr = 1, pt = false, vao = 0, livre = 0, visto = 0, antes = 0, roda = false, novo = false, pedi = false;
  const abreImg = async (n, larg) => { const u = `./assets/${n}.webp`; try { const b = await (await fetch(u)).blob(); return await createImageBitmap(b, larg ? { resizeWidth: larg, resizeQuality: 'high' } : undefined); } catch (e) { const i = new Image(); i.src = u; await i.decode(); return i; } };
  const carga = n => abreImg(n, pt ? (n[0] === 'e' ? 820 : 440) : 0).then(i => { F[n] = i; acorda(); }).catch(() => { });
  async function carregar() { if (pedi) return; pedi = true; await Promise.all(['h', 'r04', 'r08', 'r13', 'c4', 'e0'].map(carga)); await Promise.all(['e1', 'e2', 'e3', 'f4', 'f7'].map(carga)); [...R, ...C, ...Z].filter(n => !F[n]).forEach(carga); }
  // [progresso, x na tela, y na tela, altura em telas, ponto do dente que fica ali, opacidade]
  const POS = { d: [[0, .71, .54, .8, .5, 1], [.16, .69, .53, .86, .5, 1], [.32, .67, .52, 1.02, .47, 1], [.44, .69, .5, 1.7, .42, 1], [.57, .69, .5, 1.7, .66, 1], [.62, .69, .5, 1.7, .42, 1], [.74, .69, .5, 1.7, .68, 1], [.82, .5, .52, .84, .5, 1], [.9, .165, .6, .46, .5, 1], [1, .165, .6, .46, .5, 1]],
    m: [[0, .5, .495, .41, .5, 1], [.13, .5, .4, .5, .5, 1], [.32, .5, .4, .56, .5, 1], [.44, .5, .36, .98, .42, 1], [.57, .5, .36, .98, .64, 1], [.62, .5, .36, .98, .42, 1], [.74, .5, .36, .98, .66, 1], [.82, .5, .42, .52, .5, 1], [.905, .5, 0, .1, .5, 0], [1, .5, 0, .1, .5, 0]] };
  const curva = (P, p) => { if (p <= P[0][0]) return P[0]; for (let i = 1; i < P.length; i++) if (p <= P[i][0]) { const t = sua(tre(p, P[i - 1][0], P[i][0])); return P[i].map((v, j) => mix(P[i - 1][j], v, t)); } return P[P.length - 1]; };
  // onde cada canal aparece na imagem (mesma câmera do cálculo)
  const th = Math.tan(.2425), dy = -4.15, dz = -27, L = Math.hypot(dy, dz), f = [0, dy / L, dz / L], up = [0, -f[2], f[1]];
  const uv = (x, y, z) => { const a = [x, y - 3.2, z - 27], k = a[1] * f[1] + a[2] * f[2]; return [.5 + a[0] / (k * th * A) / 2, .5 - (a[1] * up[1] + a[2] * up[2]) / (k * th) / 2]; };
  const quad = (a, b, c, t) => mix(mix(a, b, t), mix(b, c, t), t), CAN = [[[-1.2, .9], [-2.75, -2.5], [-1.35, -6.3]], [[1.2, .9], [1.95, -2.6], [2.35, -5.7]]];
  let ret = [0, 0, 0, 0];
  const poe = (n, a = 1) => { if (F[n] && a > 0) { g.globalAlpha = a; g.drawImage(F[n], ...ret); g.globalAlpha = 1; } };
  const perto = (S, i) => { while (i > 0 && !F[S[i]]) i--; return S[i]; };
  // passa de um quadro ao seguinte sem parada nem fantasma: soma exata dos dois, em ritmo contínuo
  const mesa = document.createElement('canvas'), mg = mesa.getContext('2d');
  function fila(S, u) {
    const x = u * (S.length - 1), i = Math.min(S.length - 1, Math.floor(x)), t = x - i, a = perto(S, i), b = S[i + 1], A1 = F[a], B1 = b && F[b];
    if (!A1 || !B1 || t < .004) return poe(a);
    const w = Math.min(A1.width, Math.ceil(ret[2] * pr)), h = Math.round(w / A); if (mesa.width !== w || mesa.height !== h) { mesa.width = w; mesa.height = h; }
    mg.globalCompositeOperation = 'copy'; mg.globalAlpha = 1 - t; mg.drawImage(A1, 0, 0, w, h); mg.globalCompositeOperation = 'lighter'; mg.globalAlpha = t; mg.drawImage(B1, 0, 0, w, h);
    g.drawImage(mesa, ...ret);
  }
  function desce(a, b, u) { // a luz revela o estado seguinte de cima para baixo
    poe(a); if (u <= 0) return; if (u >= 1) return poe(b);
    const y = mix(.2, 1.0, u); const B = F[b]; if (B) { const faixa = (v0, v1, a) => { g.globalAlpha = a; g.drawImage(B, 0, v0 * B.height, B.width, (v1 - v0) * B.height, ret[0], ret[1] + v0 * ret[3], ret[2], (v1 - v0) * ret[3]); }; const f0 = y - .084; faixa(0, f0, 1); for (let i = 0; i < 12; i++) if (f0 + i * .007 < 1) faixa(f0 + i * .007, Math.min(1, f0 + (i + 1) * .007), 1 - (i + .5) / 12); g.globalAlpha = 1; }
    
    for (const c of CAN) { const t = lim((y - .36) / .59), q = uv(quad(c[0][0], c[1][0], c[2][0], t), quad(c[0][1], c[1][1], c[2][1], t), .5), x = ret[0] + q[0] * ret[2], yy = ret[1] + q[1] * ret[3], r = ret[3] * .05, s = g.createRadialGradient(x, yy, 0, x, yy, r), al = Math.min(1, u * 8, (1 - u) * 8); s.addColorStop(0, `rgba(255,236,190,${.95 * al})`); s.addColorStop(.16, `rgba(255,214,150,${.62 * al})`); s.addColorStop(1, 'rgba(255,170,90,0)'); g.fillStyle = s; g.fillRect(x - r, yy - r, 2 * r, 2 * r); }
    g.globalCompositeOperation = 'source-over';
  }
  const ver = (e, a, y = 0) => { e.style.opacity = a.toFixed(3); e.style.visibility = a < .01 ? 'hidden' : 'visible'; e.style.transform = `translate3d(0,${y.toFixed(1)}px,0)`; };
  const jan = (p, a, b, c, d) => { const e = sua(tre(p, a, b)), s = tre(p, c, d); return [e * (1 - s), (1 - e) * 26 - s * 20]; };
  let fim = [1, 0, 0];
  function desenha(q) {
    // abertura: a parede de nogueira corre como um painel, cobre a foto, sai de foco e o dente acende diante dela
    const k = sua(tre(q, .015, .235)), acende = sua(tre(q, .07, .24)), p = q < .2 ? .03 : mix(.03, 1, tre(q, .2, 1)), v = -vao * (1 - k);
    painel.style.transform = pt ? `translate3d(0,${(-v).toFixed(2)}px,0)` : `translate3d(${v.toFixed(2)}px,0,0)`;
    foto.style.visibility = k >= 1 ? 'hidden' : 'visible'; foto.style.transform = pt ? `translate3d(0,${(-k * vao * .3).toFixed(2)}px,0)` : `translate3d(${(k * vao * .42).toFixed(2)}px,0,0)`; retrato.style.opacity = (1 - .94 * sua(tre(q, .05, .15))).toFixed(3);
    pen.style.opacity = (mix(1, .8, acende) * (1 - tre(p, .78, .88))).toFixed(3); ripas.style.opacity = (1 - acende).toFixed(3); ripas.style.visibility = acende >= 1 ? 'hidden' : 'visible';
    if (novo) { novo = false; tela.width = Math.round(W * pr); tela.height = Math.round(H * pr); }
    // parede: começa rente às ripas e recua até mostrar o letreiro
    const z = sua(tre(p, .76, .9)), s0 = Math.max(W / 440, H / 281), s = s0 * Math.pow(fim[0] / s0, z), cx = mix(235, (W / 2 - fim[1]) / fim[0], z), cy = mix(218, (H / 2 - fim[2]) / fim[0], z);
    parede.style.transform = `translate3d(${(W / 2 - cx * s).toFixed(2)}px,${(H / 2 - cy * s).toFixed(2)}px,0) scale(${s.toFixed(4)})`; nit.style.opacity = (1 - tre(p, .78, .88)).toFixed(3); nid.style.visibility = p < .77 ? 'hidden' : 'visible'; nit.style.visibility = p > .89 ? 'hidden' : 'visible';
    let [, x, y, h, fy, al] = curva(POS[pt ? 'm' : 'd'], p); if (pt && H < 740) { const k = 1 - tre(p, 0, .13); y += .035 * k; h -= .08 * k; const c = tre(p, .1, .16) * (1 - tre(p, .76, .82)); y -= .05 * c; h *= 1 - .16 * c; } if (pt && p > .82) { const t = sua(tre(p, .82, .905)); y = mix(.42, (fim[2] + 403 * fim[0]) / H, t); }
    // com o texto embaixo, no celular, o dente inteiro cabe acima dele
    if (pt) { const c = sua(tre(p, .3, .38)) * (1 - sua(tre(p, .765, .83))), a0 = 98 / H, b0 = livre / H; if (c > 0) { const h1 = Math.min((b0 - a0) / .86, 1.5 * W / A / H); h = mix(h, h1, c); y = mix(y, (a0 + b0) / 2, c); fy = mix(fy, .5, c); } }
    al *= Math.min(1, acende * 5); const hh = h * H; ret = [x * W - hh * A / 2, y * H - hh * fy, hh * A, hh];
    luz.style.transform = `translate3d(${(x * W - W * (pt ? .5 : .68)).toFixed(1)}px,${(y * H - H * .5 - hh * (fy - .42)).toFixed(1)}px,0) scale(${mix(.5, 1.25, lim(h / 1.4)).toFixed(3)})`; luz.style.opacity = mix(.75, 1, tre(p, .4, .6)) * mix(1, pt ? 0 : .8, tre(p, .84, .92)) * sua(tre(q, .08, .2));
    g.setTransform(pr, 0, 0, pr, 0, 0); g.clearRect(0, 0, W, H); g.imageSmoothingQuality = 'high';
    if (al > .01) {
      if (p < .24) fila(R, tre(p, .03, .24)); else if (p < .43) fila(C, tre(p, .25, .4)); else if (p < .545) desce(perto(['r13', 'e0'], 1), 'e1', tre(p, .44, .54)); else if (p < .62) desce(F.e1 ? 'e1' : 'e0', 'e2', tre(p, .55, .61)); else if (p < .755) desce(F.e2 ? 'e2' : 'e0', 'e3', tre(p, .625, .745)); else fila(Z, tre(p, .755, .84));
      if (al < 1) { g.globalCompositeOperation = 'destination-in'; g.fillStyle = `rgba(0,0,0,${al})`; g.fillRect(0, 0, W, H); g.globalCompositeOperation = 'source-over'; }
      if (acende < 1) { // a luz passa primeiro pelas frestas das ripas e depois abre
        const n = 9, w = ret[2] / n, ab = .16 + .84 * acende, f = sua(tre(acende, .3, 1)), l = g.createLinearGradient(ret[0], 0, ret[0] + ret[2], 0), cor = v => `rgba(0,0,0,${v.toFixed(3)})`, claro = Math.sqrt(sua(tre(acende, 0, .4))), esc = claro * f;
        for (let i = 0; i < n; i++) { const m = (i + .5) / n, r = ab / n / 2; l.addColorStop(i / n, cor(esc)); l.addColorStop(m - r, cor(esc)); l.addColorStop(m - r * .55, cor(claro)); l.addColorStop(m + r * .55, cor(claro)); l.addColorStop(Math.min(1, m + r), cor(esc)); }
        g.globalCompositeOperation = 'destination-in'; g.fillStyle = l; g.fillRect(0, 0, W, H); g.globalCompositeOperation = 'source-over';
        const falta = vao * (1 - k); if (falta > 0) { if (pt) g.clearRect(0, 0, W, falta); else g.clearRect(W - falta, 0, falta, H); } // só acende onde já tem madeira
      }
    }
    veu.style.opacity = (mix(1, 0, tre(p, .8, .88)) * sua(tre(q, .13, .26))).toFixed(3);
    const w = tre(p, .885, .955); fio.style.opacity = w > 0 ? 1 : 0; traco.style.strokeDashoffset = (1 - sua(w)).toFixed(4); rr.style.opacity = tre(p, .945, .965); lam.setAttribute('width', (tre(p, .94, .985) * 600).toFixed(1));
    const o = sua(tre(q, .015, .1)); ver(T[0], 1 - o, pt ? -o * 60 : -o * 14); ver(T[1], ...jan(p, .075, .14, .36, .4)); ver(T[2], ...jan(p, .43, .47, .57, .6)); ver(T[3], ...jan(p, .62, .66, .745, .775)); const u = sua(tre(p, .9, .95)); ver(T[4], u, (1 - u) * 24);
  }
  function mede() {
    W = palco.clientWidth; H = palco.clientHeight; pt = W / H < .85; pr = Math.min(pt ? 1.5 : 2, devicePixelRatio || 1); novo = true;
    if (pt) { const k = W * .00166; fim = [k, W / 2 - 740 * k, Math.max(0, 0)]; } else { const k = Math.max(W / 1600, H / 900); fim = [k, W / 2 - 740 * k > 0 ? 0 : Math.max(W - 1600 * k, W / 2 - 740 * k), (H - 900 * k) / 2]; }
    if (pt) traco.setAttribute('d', 'M480 330 C 560 205 880 200 807 403 C 807 434 812 449 762 449 C 712 449 717 434 717 403 C 717 372 712 357 762 357 C 812 357 807 372 807 403');
    else { const hh = .46 * H, tx = (.165 * W - hh * A * .12 - fim[1]) / fim[0], ty = (.6 * H + hh * .455 - fim[2]) / fim[0]; traco.setAttribute('d', `M${tx.toFixed(0)} ${ty.toFixed(0)} C ${(tx + 30).toFixed(0)} ${(ty + 70).toFixed(0)} 420 612 640 616 S 1080 640 1068 520 C 1058 420 900 372 807 403 C 807 434 812 449 762 449 C 712 449 717 434 717 403 C 717 372 712 357 762 357 C 812 357 807 372 807 403`); }
    vao = pt ? foto.offsetHeight - 40 : foto.offsetWidth; livre = Math.min(T[1].offsetTop, T[2].offsetTop, T[3].offsetTop) - 14;
    if (document.readyState === 'complete') carregar();
  }
  const alvo = () => lim(-cena.getBoundingClientRect().top / Math.max(1, cena.offsetHeight - H));
  function passo(a) { const r = cena.getBoundingClientRect(), t = alvo(), dt = antes ? Math.min(.05, (a - antes) / 1000) : .016; antes = a; visto += (t - visto) * (1 - Math.exp(-dt * 6.5)); if (Math.abs(t - visto) < .0003 || r.bottom < -50) visto = t; if (r.bottom > -50) desenha(visto); if (visto !== t) requestAnimationFrame(passo); else { roda = false; antes = 0; } }
  function acorda() { if (!roda) { roda = true; requestAnimationFrame(passo); } }
  mede(); visto = alvo(); acorda(); addEventListener('scroll', acorda, { passive: true }); addEventListener('resize', () => { mede(); acorda(); });
  if (document.readyState === 'complete') carregar(); else addEventListener('load', carregar);
  new IntersectionObserver(e => { luz.firstElementChild.style.animationPlayState = e[0].isIntersecting ? 'running' : 'paused'; }).observe(cena);
})();
