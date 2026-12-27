(() => {
'use strict';
const $ = s => document.querySelector(s), raiz = document.documentElement;
const parado = matchMedia('(prefers-reduced-motion: reduce)').matches;
const lim = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const faixa = (v, a, b) => lim((v - a) / (b - a));
const lerp = (a, b, t) => a + (b - a) * t;
const suave = t => t * t * (3 - 2 * t);
const sai = t => 1 - Math.pow(1 - t, 3);

/* menu */
const menu = $('#menu'), gaveta = $('#gaveta'), cabeca = $('#cabeca');
const abreMenu = v => { menu.setAttribute('aria-expanded', v); menu.setAttribute('aria-label', v ? 'Fechar menu' : 'Abrir menu'); gaveta.hidden = !v; if (v) cabeca.classList.remove('livre', 'claro'); else acorda(); };
menu.addEventListener('click', () => abreMenu(gaveta.hidden));
gaveta.addEventListener('click', e => { if (e.target.closest('a')) abreMenu(false); });
addEventListener('keydown', e => { if (e.key === 'Escape' && !gaveta.hidden) { abreMenu(false); menu.focus(); } });
document.addEventListener('click', e => { if (!gaveta.hidden && !cabeca.contains(e.target)) abreMenu(false); });

/* cena: quadros prontos, guardados como remendos do que mudou */
const MAPA = { d: [[2670,53,524,448,181,0],[3078,0,524,547,185,0],[7728,3,400,1286,309,0],[6360,0,399,1292,310,0],[5700,0,398,1293,311,0],[6688,0,347,1363,362,0],[8350,0,184,1439,525,0],[7044,0,354,1369,355,1],[10648,0,350,1440,532,0],[11318,0,335,1440,565,0],[-1],[14532,0,0,1440,900,0],[16726,0,0,1440,900,1],[-1],[16684,0,0,1440,900,0],[15670,0,0,1440,900,0],[-1],[18970,0,0,1440,900,1],[19186,0,34,1440,866,0],[-1],[17746,0,0,1440,900,0],[21574,0,0,1440,900,1],[-1],[19304,0,0,1440,900,0],[20516,0,0,1440,900,0],[-1],[21826,0,0,1440,900,1],[16636,189,0,1251,900,0],[-1],[17106,189,56,1251,844,0],[19072,189,67,1251,833,1],[-1],[7960,324,438,1116,462,0],[6790,349,439,854,461,0],[-1],[13228,349,205,1091,695,1],[14582,301,17,1139,883,0],[-1],[18854,178,0,1262,900,1],[16312,178,21,1262,879,0],[-1],[19054,177,0,1263,900,0],[18760,176,0,1264,900,0],[26384,176,0,1264,900,1],[1680,1195,265,222,125,0],[6238,1041,266,375,377,0],[6194,1089,0,351,900,0],[5246,1129,0,311,900,0],[4880,1136,0,304,900,0],[3720,1195,23,245,877,0],[5012,1195,76,241,730,0],[5012,1195,76,241,730,0]], m: [[2946,0,956,439,247,0],[3058,0,956,470,248,0],[6708,0,697,555,507,0],[5972,0,688,585,517,0],[5006,0,687,585,518,0],[5366,0,633,585,572,0],[6378,0,471,585,734,0],[5740,0,642,585,563,1],[5996,0,702,585,553,0],[5410,0,762,585,496,0],[-1],[6774,0,683,585,583,0],[9662,0,442,585,824,1],[-1],[9806,0,261,585,1005,0],[9864,0,232,585,1012,0],[-1],[11464,0,235,585,1031,1],[10592,0,303,585,963,0],[-1],[9916,0,309,585,957,0],[11034,0,310,585,956,1],[-1],[11026,0,219,585,1047,0],[10754,0,277,585,928,0],[-1],[10684,0,341,585,864,1],[9186,0,374,585,830,0],[-1],[10664,0,371,585,895,0],[11786,0,373,585,893,1],[-1],[6022,0,730,585,531,0],[6282,0,731,585,535,0],[-1],[8202,0,515,585,751,1],[8836,0,360,585,906,0],[-1],[11392,0,260,585,1006,1],[10352,0,275,585,928,0],[-1],[12914,0,275,585,991,0],[13038,0,255,585,1011,0],[17588,0,246,585,1020,1],[1058,481,562,101,101,0],[4596,390,550,195,716,0],[6200,270,267,315,999,0],[4334,342,306,243,915,0],[3556,358,313,227,898,0],[2950,392,328,193,873,0],[2898,481,352,104,783,0],[2898,481,352,104,783,0]] };
const TAM = { d: [1440, 900], m: [585, 1266] };
const VAO = { d: [1365, 300], m: [529, 560] };
let acorda = () => {};
if (!parado) {
  raiz.classList.add('motion');
  const cena = $('#cena'), palco = $('#palco'), quadro = $('#quadro'), tela = $('#tela'), g = tela.getContext('2d');
  const abre = $('#abre'), acesa = $('#acesa'), falas = [...document.querySelectorAll('#falas p')], vao = $('#vao'), fim = $('#fim'), real = $('#real'), fotoReal = real.querySelector('img'), legenda = real.querySelector('figcaption'), porta = $('#porta'), disco = $('#disco'), letras = $('#letras'), placatxt = $('#placatxt');
  const emPe = matchMedia('(max-aspect-ratio:4/5)'), estreito = matchMedia('(max-width:819px)');
  let jogo = '', partes = [], vivos = new Map(), ultimo = -1, base = quadro.querySelector('img');
  const pega = i => {
    const p = partes[i]; if (!p) return null;
    const v = vivos.get(i); if (v) { vivos.delete(i); vivos.set(i, v); return v.close ? v : null; }
    vivos.set(i, {});
    const j = jogo; createImageBitmap(p.b).then(m => { if (j !== jogo) return m.close(); vivos.set(i, m); if (vivos.size > 30) for (const [k, x] of vivos) if (!partes[k].k && x.close && k !== i) { x.close(); vivos.delete(k); break; } ultimo = -1; acorda(); }).catch(() => {});
    return null;
  };
  const carrega = async () => {
    const t = emPe.matches ? 'm' : 'd'; if (t === jogo) return;
    jogo = t; partes = []; for (const v of vivos.values()) v.close && v.close(); vivos.clear(); ultimo = -1; tela.classList.remove('pronta');
    try {
      const r = await fetch(`./assets/pecas-${t}.bin`), buf = await r.arrayBuffer(); if (t !== jogo || !r.ok) return;
      let o = 0; partes = [null, ...MAPA[t].map(m => { if (m[0] < 1) return null; const p = { b: new Blob([buf.slice(o, o + m[0])], { type: 'image/webp' }), x: m[1], y: m[2], k: m[5] }; o += m[0]; return p; })];
      partes.forEach((p, i) => p && p.k && pega(i)); for (let i = 1; i < 9; i++) pega(i); acorda();
    } catch (e) { jogo = ''; }
  };
  const pinta = f => {
    while (f > 0 && MAPA[jogo] && MAPA[jogo][f - 1] && MAPA[jogo][f - 1][0] < 0) f--;
    if (!partes.length || !base.complete || !base.naturalWidth) return;
    const usa = []; for (let i = 1; i <= f; i++) if (partes[i] && (partes[i].k || i === f)) usa.push(i);
    for (let i = f + 1; i < Math.min(53, f + 5); i++) pega(i);
    const m = usa.map(pega); if (m.some(x => !x)) return; if (f === ultimo) return; ultimo = f;
    const [w, h] = TAM[jogo]; if (tela.width !== w || tela.height !== h) { tela.width = w; tela.height = h; }
    g.drawImage(base, 0, 0, w, h); m.forEach((x, k) => g.drawImage(x, partes[usa[k]].x, partes[usa[k]].y)); tela.classList.add('pronta');
  };
  /* rolagem -> quadro */
  const TEMPO = [[0, 0], [.10, 8], [.23, 24], [.385, 43], [.42, 44.5], [.49, 46], [.535, 52], [1, 52]];
  const quadroDe = p => { for (let i = 1; i < TEMPO.length; i++) if (p <= TEMPO[i][0]) { const [a, x] = TEMPO[i - 1], [b, y] = TEMPO[i]; return lerp(x, y, (p - a) / (b - a)); } return 52; };
  const HORA = [[.075, .145], [.165, .245], [.275, .385], [.405, .495], [.525, .595], [.615, .69]];
  let visto = -1, laco = 0, W = 0, H = 0, vx = 0, vy = 0;
  const mede = () => {
    W = palco.clientWidth; H = palco.clientHeight; const t = emPe.matches ? 'm' : 'd', [w, h] = TAM[t], s = Math.max(W / w, H / h), [px, py] = getComputedStyle(base).objectPosition.split(' ').map(x => parseFloat(x) / 100);
    vx = (W - w * s) * px + VAO[t][0] * s - vao.offsetWidth - 14 * Math.max(1, s); vy = (H - h * s) * py + VAO[t][1] * s;
  };
  const alvo = () => { const r = cena.getBoundingClientRect(); return lim(-r.top / Math.max(1, r.height - innerHeight)); };
  const mostra = p => {
    pinta(Math.round(quadroDe(p)));
    const a = 1 - faixa(p, .025, .07); abre.style.opacity = a; abre.style.transform = `translate3d(0,${(1 - a) * -26}px,0)`; abre.style.visibility = a ? 'visible' : 'hidden';
    falas.forEach((el, i) => { const [x, y] = HORA[i], o = Math.min(faixa(p, x, x + .014), 1 - faixa(p, y - .014, y)); el.style.opacity = o; el.style.visibility = o ? 'visible' : 'hidden'; el.style.transform = i === 4 ? `scale(${lerp(1.16, 1, sai(faixa(p, x, x + .018)))})` : `translate3d(0,${(1 - faixa(p, x, x + .02)) * 20}px,0)`; });
    const v = Math.min(faixa(p, .415, .43), 1 - faixa(p, .487, .497)); vao.style.opacity = v; vao.style.transform = `translate3d(${vx - (1 - v) * 20}px,${vy}px,0) translateY(-50%)`;
    /* o tranco do encaixe */
    const e = faixa(p, .53, .565), tr = e > 0 && e < 1 ? Math.sin(e * 25) * (1 - e) * 5 : 0; quadro.style.transform = tr ? `translate3d(${tr}px,0,0) scale(1.012)` : '';
    acesa.style.opacity = suave(faixa(p, .59, .63));
    /* porta de correr: cobre a cozinha 3D e, ao abrir, a cozinha é a de verdade */
    const c = suave(faixa(p, .69, .785)), d = suave(faixa(p, .80, .92)), cel = estreito.matches;
    fim.style.visibility = c > 0 ? 'visible' : 'hidden'; real.style.visibility = c === 1 ? 'visible' : 'hidden';
    porta.style.transform = cel ? `translate3d(0,${lerp(lerp(102, 0, c), 51.3, d)}%,0)` : `translate3d(${lerp(lerp(102, 0, c), -61.8, d)}%,0,0)`;
    fotoReal.style.transform = cel ? `translate3d(0,${(1 - d) * -8}%,0) scale(1.02)` : `translate3d(${(1 - d) * 9}%,0,0) scale(1.02)`;
    legenda.style.opacity = faixa(p, .90, .94);
    const s = sai(faixa(p, .80, .95)); disco.style.transform = `translate3d(${(1 - s) * (cel ? -150 : -190)}%,0,0) rotate(${(1 - s) * -560}deg)`;
    const l = faixa(p, .925, .965); letras.style.opacity = faixa(l, 0, .3); letras.style.transform = `translate3d(0,${(1 - sai(l)) * -34}%,0) scale(${lerp(1.22, 1, sai(l))})`;
    placatxt.style.opacity = faixa(p, .945, .975); placatxt.style.transform = `translate3d(0,${(1 - faixa(p, .945, .98)) * 16}px,0)`;
  };
  const topo = p => { if (!gaveta.hidden) return; const livre = cena.getBoundingClientRect().bottom > innerHeight * .97 && p < .69; cabeca.classList.toggle('livre', livre); cabeca.classList.toggle('claro', livre && p > .61); };
  const passo = () => {
    laco = 0; const t = alvo(); if (visto < 0) visto = t; visto += (t - visto) * .2; if (Math.abs(t - visto) < .0004) visto = t;
    mostra(visto); topo(visto); if (visto !== t) laco = requestAnimationFrame(passo);
  };
  acorda = () => { if (!laco) laco = requestAnimationFrame(passo); };
  addEventListener('scroll', acorda, { passive: true });
  addEventListener('resize', () => { mede(); if (raiz.dataset.pronta) carrega(); acorda(); });
  mede(); acorda(); if (document.fonts) document.fonts.ready.then(() => { mede(); acorda(); });
  const inicia = () => { raiz.dataset.pronta = 1; carrega(); };
  if (document.readyState === 'complete') inicia(); else addEventListener('load', inicia);
}

/* trena */
const L = {"k1":0.65,"k2":0.6,"k3":0.9,"k4":0.5,"k5":0.9,"g1":0.9,"g2":0.6,"g3":0.55,"c1":0.95,"c2":0.6,"c3":0.45,"b1":0.95,"b2":0.4,"e1":1.25,"e2":0.5,"s1":1.75,"s2":0.6,"s3":0.45};
const AMB = {
  cozinha: { nome: 'cozinha', max: 5, min: 1.2, l: ['k3,k4', 'k3,k1', 'k2,k3,k4', 'k2,k3,k1', 'k2,k3,k4,k1', 'k2,k3,k5,k1', 'k2,k3,k4,k5,k1', 'k2,k5,k3,k5,k1', 'k2,k5,k3,k4,k5,k1', 'k2,k5,k3,k4,k5,k2,k1'], luz: [[1.505, 'k2,k3,k4,k5']] },
  guarda: { nome: 'guarda-roupa', max: 5, min: 1.2, l: ['g2,g3', 'g1,g3', 'g1,g1', 'g1,g3,g1', 'g1,g2,g3,g1', 'g1,g1,g2,g1', 'g1,g1,g2,g3,g1', 'g1,g1,g2,g1,g1', 'g1,g1,g2,g3,g1,g1'], luz: [[2.5, 'g1,g2,g3', 1]] },
  closet: { nome: 'closet', max: 5, min: 1.2, l: ['c2,c3', 'c1,c3', 'c1,c2', 'c1,c2,c3', 'c1,c2,c1', 'c1,c2,c1,c3', 'c1,c1,c2,c1', 'c1,c2,c1,c3,c1', 'c1,c2,c1,c3,c2,c1', 'c1,c2,c1,c1,c2,c1'], luz: [[2.07, 'c1,c2']] },
  banheiro: { nome: 'banheiro', max: 3, min: 1.2, l: ['b1,b2', 'b2,b1,b2', 'b1,b1', 'b2,b1,b1', 'b2,b1,b1,b2'], luz: [[1.235, 'b1'], [.475, 'b1']] },
  escritorio: { nome: 'escritório', max: 5, min: 1.2, l: ['e1', 'e1,e2', 'e2,e1,e2', 'e1,e1', 'e1,e2,e1', 'e2,e1,e1,e2', 'e1,e2,e1,e1', 'e1,e1,e2,e1,e2'], luz: [[1.61, 'e1'], [1.395, 'e2']] },
  sala: { nome: 'sala', max: 5, min: 1.6, l: ['s1', 's1,s3', 's1,s2', 's3,s1,s3', 's3,s1,s2', 's3,s2,s1,s2', 's3,s2,s1,s2,s3', 's3,s2,s2,s1,s2,s3', 's3,s2,s2,s1,s2,s2,s3'], luz: [[.545, 's1,s2'], [2.2, 's1,s2', 1]] }
};
const pedido = $('#pedido'), medida = $('#medida'), cenaP = $('#paredecena'), movel = $('#movel'), fita = $('#fita'), caixa = $('#caixa'), conta = $('#conta'), placar = $('#placar'), recado = $('#recado'), mandar = $('#mandar'), luz = $('#luz'), nome = $('#nome');
const metros = v => v.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
let ppm = 160, antes = '', brilhos = [];
const escolhe = (a, w) => { let m = null, e = 9; for (const s of a.l) { const c = s.split(','), t = c.reduce((x, k) => x + L[k], 0), d = Math.abs(Math.log(w / t)); if (d < e) { e = d; m = { c, t }; } } return m; };
function mede2() { const teto = innerWidth < 820 ? 4 : 5; ppm = (cenaP.clientWidth - 84) / teto; cenaP.style.setProperty('--ppm', ppm); return teto; }
function monta() {
  const teto = mede2(), k = pedido.amb.value, a = AMB[k], max = Math.min(a.max, teto);
  medida.min = a.min; medida.max = max; medida.style.left = a.min * ppm + 'px'; medida.style.width = (max - a.min) * ppm + 78 + 'px';
  const w = +medida.value, { c, t } = escolhe(a, w), e = w / t, chave = k + c;
  fita.style.width = w * ppm + 4 + 'px'; caixa.style.transform = `translate3d(${w * ppm}px,0,0)`; const dc = cenaP.querySelector('.dica'); if (dc) dc.style.left = w * ppm + 82 + 'px';
  if (chave !== antes) {
    antes = chave;
    movel.innerHTML = c.map(m => `<span class="mod novo"><img src="./assets/m-${m}.webp" alt="" /><b></b></span>`).join('');
    brilhos.forEach(b => b.el.remove()); brilhos = [];
    let x = 0; const pos = c.map(m => { const r = [m, x, L[m]]; x += L[m]; return r; });
    a.luz.forEach(([y, quem, cima]) => pos.filter(p => quem.split(',').includes(p[0])).forEach(p => { const el = document.createElement('i'); el.className = 'brilho' + (cima ? ' cima' : ''); cenaP.append(el); brilhos.push({ el, y, x: p[1], w: p[2] }); }));
  }
  [...movel.children].forEach((el, i) => { const lm = L[c[i]] * e; el.style.width = lm * ppm + 'px'; el.lastElementChild.textContent = Math.round(lm * 100) + ' cm'; });
  brilhos.forEach(b => { b.el.style.left = b.x * e * ppm + 'px'; b.el.style.width = b.w * e * ppm + 'px'; b.el.style.bottom = (.27 + b.y) * ppm - 2 + 'px'; });
  const cheio = w >= max - .001, txt = (cheio ? max.toLocaleString('pt-BR') + ' m ou mais' : metros(w) + ' m');
  medida.setAttribute('aria-valuetext', txt + ' de parede');
  placar.textContent = txt; conta.innerHTML = `${c.length === 1 ? 'Uma peça' : c.length + ' módulos'}, de ponta a ponta. Nenhum vão sobrando.`;
  const tem = { foto: 'Já tenho foto do espaço.', projeto: 'Já tenho projeto pronto.', ideia: 'Por enquanto só tenho a ideia.' }[pedido.tem.value], n = nome.value.trim();
  const msg = `Olá! Vim pelo site da MC Planejados Santos. Quero um orçamento de ${a.nome}. A parede tem ${cheio ? txt : 'cerca de ' + txt}. ${tem}${luz.checked ? ' Quero com fita de luz.' : ''}${n ? ` Meu nome é ${n}.` : ''}`;
  recado.textContent = msg.replace(/(\d) m/g, '$1\u00a0m'); mandar.href = 'https://wa.me/5573988357975?text=' + encodeURIComponent(msg); raiz.classList.toggle('acesa-luz', luz.checked);
}
pedido.addEventListener('input', monta); medida.addEventListener('input', monta); pedido.addEventListener('submit', e => { e.preventDefault(); mandar.click(); });
addEventListener('resize', monta);
const dica = document.createElement('b'); dica.className = 'dica'; dica.textContent = 'puxe'; dica.setAttribute('aria-hidden', 'true'); caixa.after(dica); medida.addEventListener('input', () => dica.remove(), { once: true });
monta();

/* botão fixo do celular */
const flutua = $('#flutua');
if ('IntersectionObserver' in window) {
  const v = new Set(), o = new IntersectionObserver(es => { es.forEach(e => e.isIntersecting ? v.add(e.target) : v.delete(e.target)); flutua.classList.toggle('on', !v.size); });
  ['#cena', '#pedido', '.rodape', '.onde'].forEach(s => o.observe($(s)));
}
})();
