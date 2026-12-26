// A abertura: um objeto do ofício vira site, mapa e conversa conforme a página rola.
import { criarMotor, linear } from './motor.js';
import { OFICIOS } from './modelos.js';

const limitar = (v) => Math.min(1, Math.max(0, v)), trecho = (p, a, b) => limitar((p - a) / (b - a)), suave = (t) => t * t * (3 - 2 * t), mix = (a, b, t) => a + (b - a) * t;
const CORES = ['#FF4D00', '#14151C', '#8FB4FF', '#F3F0EA'].map((h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)));
const hex = (c) => '#' + c.map((v) => Math.round(v).toString(16).padStart(2, '0')).join('');
const GIRO = { mapa: -0.62, conversa: -0.4, celular: -0.42 };
const giroDe = (n) => OFICIOS[n]?.giro ?? GIRO[n.split(':')[0]];
// Troca entre os passos: [começo, fim] no progresso da cena
const TROCAS = [[0.07, 0.27], [0.38, 0.58], [0.69, 0.88]];

export function iniciar({ inicial, ramos, parar }) {
  const tela = document.getElementById('tela'), cena = tela.closest('.cena'), palco = tela.parentElement, topo = document.getElementById('topo');
  const pequeno = innerWidth < 900;
  let motor; try { motor = criarMotor(tela, { nitidez: pequeno ? 2 : 1.75, sombra: pequeno ? 1024 : 1536 }); } catch (e) { console.warn(e); }
  if (!motor) return null;
  tela.addEventListener('webglcontextlost', (e) => { e.preventDefault(); viva = false; parar(); });
  const passos = [...palco.querySelectorAll('.passo')], alvos = passos.map((p) => p.querySelector('[data-alvo]'));
  let caixas = [], viva = true;
  const medir = () => {
    passos.forEach((x) => { x.style.transform = 'none'; });
    const r = palco.getBoundingClientRect();
    caixas = alvos.map((a) => { const b = a.getBoundingClientRect(); return { x: (b.left - r.left) / r.width, y: (b.top - r.top) / r.height, w: b.width / r.width, h: b.height / r.height }; });
  };
  medir(); new ResizeObserver(medir).observe(palco); document.fonts?.ready.then(medir);

  let de = inicial, para = inicial, t0 = -1e9, dur = 1500, tocou = false, volta = 0, ultimoAuto = performance.now() + 1200;
  const trocar = (nome, pessoa) => {
    if (pessoa) tocou = true;
    if (nome === para) return;
    const agora = performance.now(); if (agora - t0 < dur * 0.5) de = para; else de = para;
    para = nome; t0 = agora; acordar();
  };
  const ponteiro = { x: 0.5, y: 0.5, f: 0, alvo: 0 };
  palco.addEventListener('pointermove', (e) => { const r = palco.getBoundingClientRect(); ponteiro.x = (e.clientX - r.left) / r.width; ponteiro.y = (e.clientY - r.top) / r.height; ponteiro.alvo = 1; acordar(); }, { passive: true });
  palco.addEventListener('pointerleave', () => { ponteiro.alvo = 0; });
  addEventListener('pointerup', (e) => { if (e.pointerType !== 'mouse') ponteiro.alvo = 0; }); addEventListener('pointercancel', () => { ponteiro.alvo = 0; });

  const progresso = () => limitar(-cena.getBoundingClientRect().top / (cena.offsetHeight - palco.clientHeight));
  let p = progresso(), rodando = false, antes = 0, lentos = 0, contados = 0, ligada = false;

  function quadro(agora) {
    rodando = false; if (!viva) return;
    const r = cena.getBoundingClientRect(); if (r.bottom < 0 || document.hidden) return;
    const dt = Math.min(50, agora - antes || 16); antes = agora;
    if (ligada && ++contados > 20 && contados < 140) { if (dt > 30) lentos++; if (contados === 139 && lentos > 55) { motor.reduzir(); contados = 20; lentos = 0; } }
    p += (progresso() - p) * (1 - Math.exp(-dt / 85));
    ponteiro.f += (ponteiro.alvo - ponteiro.f) * (1 - Math.exp(-dt / 160));
    // Passeia sozinha pelos ramos uma vez, até a pessoa tocar ou rolar
    if (!tocou && p < 0.02 && volta < ramos.length && agora - ultimoAuto > 3600) {
      ultimoAuto = agora; volta++; const n = ramos[volta % ramos.length]; trocar(n); const i = document.querySelector(`input[name="ramo"][value="${n}"]`); if (i) i.checked = true;
    }
    let i = 0; TROCAS.forEach(([a], k) => { if (p >= a) i = k; });
    const [a0, b0] = TROCAS[i], bruto = trecho(p, a0, b0), t = suave(bruto);
    const formas = [para, `celular:${para}`, 'mapa', 'conversa'];
    const tr = limitar((agora - t0) / dur);
    let e;
    const balanco = Math.sin(agora / 1900) * 0.1, vira = (ponteiro.x - 0.5) * 0.34 * ponteiro.f;
    if (bruto <= 0 && i === 0 && tr < 1) e = { a: de, b: para, t: tr, q: 0, espalha: 0.62 };
    else e = { a: formas[i], b: formas[i + 1], t: bruto, q: t, espalha: 1 };
    const c0 = caixas[i], c1 = caixas[i + 1], q = e.q, caixa = { x: mix(c0.x, c1.x, q), y: mix(c0.y, c1.y, q), w: mix(c0.w, c1.w, q), h: mix(c0.h, c1.h, q) };
    const cor = CORES[i].map((v, k) => mix(v, CORES[i + 1][k], suave(limitar(bruto * 1.6 - 0.3)))), h = hex(cor);
    palco.style.backgroundColor = h;
    const fundo = linear(h), claro = (fundo[0] + fundo[1] + fundo[2]) / 3;
    motor.desenhar({ a: e.a, b: e.b, t: e.t, espalha: e.espalha, giroA: giroDe(e.a) + balanco + vira, giroB: giroDe(e.b) + balanco + vira, alto: 0.27, caixa, ponteiro, fundo: fundo.map((v) => Math.max(v, 0.05)), tinta: fundo.map((v) => v * 0.09), sombra: mix(0.8, 1, limitar(claro * 3)) });
    // Uma frase sai antes de a outra entrar
    passos.forEach((el, k) => {
      const entra = k === 0 ? 1 : trecho(p, TROCAS[k - 1][0] + 0.115, TROCAS[k - 1][1] - 0.02), sai = k === passos.length - 1 ? 0 : trecho(p, TROCAS[k][0], TROCAS[k][0] + 0.07);
      const o = suave(entra) * (1 - suave(sai));
      el.style.opacity = o; el.style.visibility = o < 0.01 ? 'hidden' : 'visible'; el.style.transform = `translate3d(0,${((1 - suave(entra)) * 34 - suave(sai) * 34).toFixed(1)}px,0)`; el.classList.toggle('na-vez', o > 0.5);
    });
    const escuro = claro < 0.2 && i < 2; topo.classList.toggle('no-escuro', escuro); topo.style.setProperty('--cor-topo', escuro ? '#F3F0EA' : '#14151C');
    if (!ligada) { ligada = true; tela.classList.add('pronta'); }
    acordar();
  }
  function acordar() { if (!rodando && viva) { rodando = true; requestAnimationFrame(quadro); } }
  addEventListener('scroll', acordar, { passive: true }); document.addEventListener('visibilitychange', acordar); acordar();
  return { trocar };
}
