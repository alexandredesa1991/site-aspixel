// Cenas presas na rolagem que montam um objeto por etapas (pagamento e nota no Google).
import { criarMotor, linear } from './motor.js';

const MAX = 3100; let ajudante = null; const espera = new Map();
function pedir(nome) {
  if (!espera.has(nome)) espera.set(nome, new Promise((ok) => {
    const aqui = () => import('./familias.js').then(({ familia }) => ok(familia(nome, MAX)));
    try {
      ajudante ??= new Worker(new URL('./ajudante.js', import.meta.url), { type: 'module' });
      ajudante.addEventListener('message', ({ data: [n, l] }) => { if (n === nome) ok(l); }); ajudante.addEventListener('error', aqui, { once: true });
      ajudante.postMessage([nome, MAX]);
    } catch { aqui(); }
  }));
  return espera.get(nome);
}
const limitar = (v) => Math.min(1, Math.max(0, v)), suave = (t) => t * t * (3 - 2 * t), mix = (a, b, t) => a + (b - a) * t;
const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)), hex = (c) => '#' + c.map((v) => Math.round(v).toString(16).padStart(2, '0')).join('');

// n = última etapa; cores = fundo de cada etapa; dia = luz de cada etapa; mudar(posição, etapa) avisa a página
export function etapas(secao, { familia, n, giro, cores, dia, mudar, parar }) {
  const sec = secao.querySelector('.montagem__rolo'), palco = sec.querySelector('.montagem__palco'), tela = palco.querySelector('canvas'), alvo = palco.querySelector('[data-alvo]'), CORES = cores.map(rgb), pequeno = innerWidth < 900;
  let motor = null, caixa = null, p = 0, rodando = false, antes = 0, viva = true, variante = familia, anterior = null, tTroca = 0, ligada = false, contados = 0, lentos = 0;
  const ponteiro = { x: 0.5, y: 0.5, f: 0, alvo: 0 };
  const medir = () => { const r = palco.getBoundingClientRect(), b = alvo.getBoundingClientRect(); caixa = { x: (b.left - r.left) / r.width, y: (b.top - r.top) / r.height, w: b.width / r.width, h: b.height / r.height }; };
  const lido = () => limitar(-sec.getBoundingClientRect().top / (sec.offsetHeight - palco.clientHeight));
  // Cada etapa descansa antes da próxima; a última descansa no fim
  const onde = (q) => { const u = q * (n + 0.45), i = Math.min(n - 1, Math.floor(u)); return { i, t: limitar((u - i - 0.34) / 0.6) }; };

  function quadro(agora) {
    rodando = false; if (!viva) return;
    const r = sec.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight || document.hidden) return;
    const dt = Math.min(50, agora - antes || 16); antes = agora;
    if (ligada && ++contados > 20 && contados < 140) { if (dt > 30) lentos++; if (contados === 139 && lentos > 55) { motor.reduzir(); contados = 20; lentos = 0; } }
    p += (lido() - p) * (1 - Math.exp(-dt / 85)); ponteiro.f += (ponteiro.alvo - ponteiro.f) * (1 - Math.exp(-dt / 160));
    const { i, t } = onde(p), q = suave(t), fundoHex = hex(CORES[i].map((v, k) => mix(v, CORES[i + 1][k], q)));
    palco.style.backgroundColor = fundoHex;
    const fundo = linear(fundoHex), g = giro + Math.sin(agora / 1900) * 0.07 + (ponteiro.x - 0.5) * 0.4 * ponteiro.f;
    let a = `${variante}#${i}`, b = `${variante}#${i + 1}`, tt = t;
    if (anterior) { const k = i + Math.round(t), s = limitar((agora - tTroca) / 650); a = `${anterior}#${k}`; b = `${variante}#${k}`; tt = s; if (s >= 1) anterior = null; }
    motor.desenhar({ a, b, t: tt, espalha: 0.35, giroA: g, giroB: g, alto: 0.25, caixa, ponteiro, fundo: fundo.map((v) => Math.max(v, 0.05)), tinta: fundo.map((v) => v * 0.09), dia: mix(dia[i], dia[i + 1], q) });
    mudar(i + q, i + (t > 0.5 ? 1 : 0));
    if (!ligada) { ligada = true; tela.classList.add('pronta'); }
    acordar();
  }
  function acordar() { if (motor && viva && !rodando) { rodando = true; requestAnimationFrame(quadro); } }
  async function ligar() {
    const lista = await pedir(variante);
    try { motor = criarMotor(tela, { nitidez: pequeno ? 2 : 1.75, sombra: pequeno ? 1024 : 1536, max: MAX }); } catch (e) { console.warn(e); }
    if (!motor) { viva = false; parar(); return; }
    tela.addEventListener('webglcontextlost', (e) => { e.preventDefault(); viva = false; parar(); });
    motor.receber(variante, lista); medir(); new ResizeObserver(medir).observe(palco); document.fonts?.ready.then(medir); p = lido();
    palco.addEventListener('pointermove', (e) => { const r = palco.getBoundingClientRect(); ponteiro.x = (e.clientX - r.left) / r.width; ponteiro.y = (e.clientY - r.top) / r.height; ponteiro.alvo = 1; }, { passive: true });
    palco.addEventListener('pointerleave', () => { ponteiro.alvo = 0; });
    addEventListener('pointerup', (e) => { if (e.pointerType !== 'mouse') ponteiro.alvo = 0; }); addEventListener('pointercancel', () => { ponteiro.alvo = 0; });
    addEventListener('scroll', acordar, { passive: true }); document.addEventListener('visibilitychange', acordar); acordar();
  }
  // Só cria a cena quando ela está para aparecer
  new IntersectionObserver((e, o) => { if (e[0].isIntersecting) { o.disconnect(); ligar(); } }, { rootMargin: '140% 0px' }).observe(sec);
  return { async variar(v) { if (v === variante || !motor) return; if (!motor.tem(`${v}#0`)) motor.receber(v, await pedir(v)); anterior = variante; variante = v; tTroca = performance.now(); acordar(); } };
}
