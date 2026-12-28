// Link da bio: um objeto de cubos para cada botão. Ele troca sozinho uma vez, gira com o dedo e muda com um toque.
const G = '#23252F', B = '#FFFFFF', P = '#F3F0EA', CEU = '#8FB4FF', LAR = '#FF4D00';
const dentro = (px, py, pts) => { let d = false; for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) { const [a, b] = pts[i], [c, e] = pts[j]; if ((b > py) !== (e > py) && px < ((c - a) * (py - b)) / (e - b) + a) d = !d; } return d; };
const LETRA_A = [[45, 40], [24, 88], [36, 88], [45, 66], [55, 88], [78, 88], [78, 76], [62, 76]], LETRA_S = [[62, 40], [88, 40], [88, 51], [71, 51], [86, 76], [75, 76], [57, 46]];
const DESENHOS = {
  lupa(x, y, z) {
    const d = Math.hypot(x + 3, y - 17), k = x + 3 - (17 - y);
    if (Math.abs(z) <= 2 && d < 10.6 && d > 7.8) return G;
    if (z === 0 && d <= 7.8) return x + 3 + (y - 17) > 5 && x + 3 + (y - 17) < 9 ? B : CEU;
    return Math.abs(z) <= 2 && x > 3 && y < 11 && y >= 0 && Math.abs(k) <= 2.4 && d > 10 ? P : null;
  },
  // O logotipo, ponto a ponto, a partir das medidas do desenho original (128 x 128)
  marca(x, y, z) {
    const N = 32, px = ((x + N / 2 + 0.5) * 128) / N, py = 128 - ((y + 0.5) * 128) / N;
    if (z < 0 || z > 5 || y < 0) return null;
    if (px > 92 && px < 118 && py > 6 && py < 32) return LAR;
    const cx = Math.max(Math.abs(px - 58) - 28, 0), cy = Math.max(Math.abs(py - 66) - 28, 0);
    if (Math.hypot(cx, cy) > 22) return null;
    const azul = px > 78 && px < 90 && py > 76 && py < 88, letra = dentro(px, py, LETRA_A) || dentro(px, py, LETRA_S);
    return z === 4 ? (azul ? '#3B82F6' : letra ? B : null) : z < 4 ? G : null;
  },
};
const VEZ = [
  { figura: 'lupa', giro: -0.34, fundo: LAR, quad: '#FFFFFF' },
  { figura: 'conversa', giro: -0.4, fundo: '#FFC533', quad: LAR },
  { figura: 'celular:cachorro', giro: -0.42, fundo: CEU, quad: LAR },
  { figura: 'marca', giro: -0.45, fundo: P, quad: LAR },
];
const raiz = document.documentElement, tela = document.getElementById('tela'), palco = document.getElementById('palco'), itens = [...document.querySelectorAll('#lista li')], quadrado = document.getElementById('quadrado'), tema = document.querySelector('meta[name="theme-color"]');
const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)), hex = (c) => '#' + c.map((v) => Math.round(v).toString(16).padStart(2, '0')).join('');
const suave = (t) => t * t * (3 - 2 * t), limitar = (v) => Math.min(1, Math.max(0, v));
const DUR = 1250, PAUSA = 3300, parado = matchMedia('(prefers-reduced-motion: reduce)').matches;
let de = 0, para = 0, t0 = -1e9, mexeu = false, passeio = 0, proximo = 0, corDe = rgb(VEZ[0].fundo), corJa = corDe;

const marcar = () => { quadrado.style.setProperty('--y', `${itens[para].offsetTop}px`); raiz.style.setProperty('--quad', VEZ[para].quad); };
function escolher(i, pessoa) {
  if (pessoa) mexeu = true;
  if (i === para) return;
  corDe = corJa; de = para; para = i; t0 = performance.now(); marcar();
  if (!raiz.classList.contains('viva')) pintar(1);
}
function pintar(q) { corJa = corDe.map((v, k) => v + (rgb(VEZ[para].fundo)[k] - v) * q); const h = hex(corJa); document.body.style.setProperty('--fundo', h); raiz.style.background = h; tema.content = h; return h; }
itens.forEach((li, i) => { const a = li.firstElementChild; a.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') escolher(i, true); }); a.addEventListener('pointerdown', () => escolher(i, true)); a.addEventListener('focus', () => { if (a.matches(':focus-visible')) escolher(i, true); }); });
addEventListener('resize', marcar); document.fonts?.ready.then(marcar); marcar();

async function ligar() {
  const { criarMotor, guardar, linear } = await import('./cena/motor.js');
  let motor; try { motor = criarMotor(tela, { nitidez: 2, sombra: 1024, max: 3100 }); } catch (e) { console.warn(e); }
  if (!motor) return;
  Object.entries(DESENHOS).forEach(([n, f]) => guardar(n, f));
  raiz.classList.add('viva');
  let viva = true, rodando = false, antes = 0, contados = 0, lentos = 0, caixa, giro = 0, vel = 0, x0 = null, andou = 0;
  tela.addEventListener('webglcontextlost', (e) => { e.preventDefault(); viva = false; raiz.classList.remove('viva'); tela.classList.remove('pronta'); });
  const medir = () => { const r = tela.getBoundingClientRect(), b = palco.getBoundingClientRect(), f = 0.05; caixa = { x: (b.left - r.left) / r.width, y: (b.top - r.top + b.height * f) / r.height, w: b.width / r.width, h: (b.height * (1 - 2 * f)) / r.height }; };
  medir(); new ResizeObserver(medir).observe(palco); new ResizeObserver(medir).observe(document.body);
  palco.addEventListener('pointerdown', (e) => { x0 = e.clientX; andou = 0; vel = 0; mexeu = true; try { palco.setPointerCapture(e.pointerId); } catch { /* sem captura, o giro continua dentro do palco */ } });
  palco.addEventListener('pointermove', (e) => { if (x0 === null) return; const dx = e.clientX - x0; x0 = e.clientX; andou += Math.abs(dx); giro += dx * 0.011; vel = dx * 0.011; });
  palco.addEventListener('pointerup', () => { if (x0 !== null && andou < 8) escolher((para + 1) % VEZ.length, true); x0 = null; });
  palco.addEventListener('pointercancel', () => { x0 = null; });

  function quadro(agora) {
    rodando = false; if (!viva || document.hidden) return;
    const dt = Math.min(50, agora - antes || 16); antes = agora;
    if (++contados > 20 && contados < 140) { if (dt > 30) lentos++; if (contados === 139 && lentos > 55) { motor.reduzir(); contados = 20; lentos = 0; } }
    if (!proximo) proximo = agora + PAUSA;
    // Passa pelos quatro uma vez e volta ao primeiro, se ninguém tocar
    if (!mexeu && !parado && passeio < VEZ.length && agora > proximo) { proximo = agora + PAUSA; passeio++; escolher(passeio % VEZ.length); }
    if (x0 === null) { giro += vel; vel *= Math.exp(-dt / 260); giro -= Math.sin(giro) * (1 - Math.exp(-dt / 900)); }
    const t = parado ? 1 : limitar((agora - t0) / DUR), h = pintar(suave(limitar(t * 2.6 - 0.7))), f = linear(h), a = VEZ[t < 1 ? de : para], b = VEZ[para], g = giro + (parado ? 0 : Math.sin(agora / 1700) * 0.13);
    motor.desenhar({ a: a.figura, b: b.figura, t, espalha: 0.45, giroA: a.giro + g, giroB: b.giro + g, alto: 0.25, caixa, fundo: f.map((v) => Math.max(v, 0.05)), tinta: f.map((v) => v * 0.09), sombra: 0.9 });
    tela.classList.add('pronta'); acordar();
  }
  function acordar() { if (!rodando && viva) { rodando = true; requestAnimationFrame(quadro); } }
  document.addEventListener('visibilitychange', acordar); acordar();
}
if ('WebGL2RenderingContext' in window) ligar();
