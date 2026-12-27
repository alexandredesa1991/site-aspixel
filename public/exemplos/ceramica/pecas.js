import { M, torno, tubo, bloco, mix } from '../cena3d.js';
export const ESMALTES = { leite: ['Leite', '#F2ECDF'], azul: ['Azul', '#2B66B5'], musgo: ['Musgo', '#66803A'] };
const BARRO = '#B4633D';
export function curva(P, n = 5) { // passa suave por todos os pontos
  const o = []; const g = (i) => P[Math.max(0, Math.min(P.length - 1, i))];
  for (let i = 0; i < P.length - 1; i++) for (let k = 0; k < n; k++) { const t = k / n, [a, b, c, d] = [g(i - 1), g(i), g(i + 1), g(i + 2)]; o.push([0, 1].map((j) => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t * t * t))); }
  o.push(P[P.length - 1]); o.forEach((q) => { q[0] = Math.max(0.001, q[0]); }); return o;
}
const fora = (P, e = 0.42) => { const c = curva([[0, 0], ...P], 7), top = c[c.length - 1], n = c.length; const d = []; for (let i = n - 1; i > 0; i--) { const a = c[Math.max(0, i - 1)], b = c[Math.min(n - 1, i + 1)], t = [b[0] - a[0], b[1] - a[1]], l = Math.hypot(...t) || 1, q = [c[i][0] - (t[1] / l) * e, c[i][1] + (t[0] / l) * e]; if (q[1] > e * 1.4 && q[0] > 0) d.push(q); } return [...c, [top[0] - e * 0.5, top[1] + e * 0.35], ...d, [0.001, e * 1.4]]; };
const arcoAlca = (x, y0, y1, s) => Array.from({ length: 22 }, (_, i) => { const t = i / 21, a = -Math.PI / 2 + Math.PI * t; return [x + Math.cos(a) * s - (t < 0.05 || t > 0.95 ? 0.35 : 0), mix(y0, y1, t) + Math.sin(a) * 0.3, 0]; });

export const PRODUTOS = [
  { id: 'caneca', nome: 'Caneca de coador', preco: 64, tipo: 'mesa', medida: '300 ml', alt: 9.4, larg: 13, corte: 1.7, faz: () => ({ p: fora([[3.7, 0], [4.1, 0.4], [4.25, 3], [4.2, 6], [4.2, 9]]), alca: [arcoAlca(4.1, 2, 7.4, 2.7), 0.52] }) },
  { id: 'cumbuca', nome: 'Cumbuca de caldo', preco: 72, tipo: 'mesa', medida: '500 ml', alt: 7.4, larg: 16, corte: 2.1, faz: () => ({ p: fora([[3.2, 0], [3.4, 0.9], [5.6, 2.4], [7.2, 4.6], [7.6, 7]]) }) },
  { id: 'jarra', nome: 'Jarra de suco', preco: 168, tipo: 'mesa', medida: '1,2 litro', alt: 20, larg: 19, corte: 4.5, faz: () => ({ p: fora([[4.6, 0], [5.2, 0.6], [6.8, 5], [6.2, 10.5], [4.3, 15], [4.7, 19.4]]), bico: true, alca: [arcoAlca(5.1, 6.5, 17, 4.1), 0.72] }) },
  { id: 'prato', nome: 'Prato fundo', preco: 58, tipo: 'mesa', medida: '23 cm', alt: 4.6, larg: 24, corte: 1.1, faz: () => ({ p: fora([[5.6, 0], [6, 0.6], [8.6, 1.5], [10, 3.2], [11.6, 4]], 0.5) }) },
  { id: 'moringa', nome: 'Moringa de quarto', preco: 142, tipo: 'mesa', medida: '900 ml, com copo', alt: 21, larg: 17, corte: 4, faz: () => ({ p: fora([[4.4, 0], [5, 0.5], [7.6, 5], [6.8, 10], [3, 13.4], [2.4, 16], [2.7, 17]]), copo: curva([[0, 20.6], [2.6, 20.6], [3.3, 20.1], [3.6, 16.5], [3.7, 14.4], [3.4, 14.4], [3.2, 17], [0.001, 19.9]], 6) }) },
  { id: 'vaso', nome: 'Vaso de galho', preco: 189, tipo: 'flores', medida: '26 cm', alt: 26, larg: 16, corte: 7, faz: () => ({ p: fora([[4, 0], [4.6, 0.6], [7.4, 6], [7.2, 11], [3.4, 17], [2.3, 22], [3.2, 26]]) }) },
  { id: 'cachepo', nome: 'Cachepô de samambaia', preco: 118, tipo: 'flores', medida: '18 cm', alt: 15, larg: 19, corte: 5.6, faz: () => ({ p: fora([[6, 0], [6.6, 0.6], [8.2, 5], [8.9, 10], [9, 14], [9.4, 15]], 0.7) }) },
  { id: 'bolinha', nome: 'Vaso de uma flor', preco: 46, tipo: 'flores', medida: '9 cm', alt: 9, larg: 11, corte: 2.6, faz: () => ({ p: fora([[2.6, 0], [3.2, 0.4], [5, 3.6], [3.8, 6.8], [1.2, 8], [1.4, 9]], 0.3) }) },
];
const prontas = new Map();
export function pecasDe(p, esm) {
  if (!prontas.has(p.id)) { const f = p.faz(); prontas.set(p.id, { corpo: torno(f.p, 88, f.bico ? (a, y) => 1 + Math.max(0, (y - 15) / 4.4) ** 1.5 * 0.42 * Math.exp(-((a - Math.PI) ** 2) * 7) : null), alca: f.alca && tubo(f.alca[0], f.alca[1]), copo: f.copo && torno(f.copo, 72) }); }
  const g = prontas.get(p.id), c = { cor: ESMALTES[esm][1], cor2: BARRO, tipo: 3, corte: p.corte, veio: p.preco, m: M.id() };
  return [{ malha: g.corpo, ...c }, g.alca && { malha: g.alca, ...c, corte: -1 }, g.copo && { malha: g.copo, ...c, corte: 13 }].filter(Boolean);
}
const porte = (p) => 0.62 + 0.42 * Math.max(p.alt / 26, p.larg / 30);
export const cenaProduto = (p, esm, giro) => ({ pecas: pecasDe(p, esm), centro: [0, 11.6 * porte(p), 0], raio: 24, alt: 26 * porte(p), larg: 24 * porte(p), giro, alto: 0.2, chao: 0, fundo: '#EFE9FB', caixa: { x: 0.02, y: 0.02, w: 0.96, h: 0.94 }, lente: 0.3 });

/* ---------- O torno: da bola de barro ao vaso ---------- */
const FASES = [
  [[0, 0], [5.5, 0], [7, 1], [7.2, 3], [6.6, 5.5], [5, 8], [3, 9.4], [1.6, 9.9], [0.9, 9.95], [0.6, 9.9], [0.4, 9.85], [0.25, 9.8], [0.1, 9.8], [0, 9.8]],
  [[0, 0], [6.4, 0], [7.9, 0.6], [8.3, 2], [8.4, 3.6], [8.2, 5], [7.8, 6], [7.2, 6.3], [6.6, 6], [6, 5], [5.3, 3], [4, 1.6], [2, 1.2], [0, 1.2]],
  [[0, 0], [5.2, 0], [6, 0.5], [6.2, 3.4], [6.1, 7.6], [6, 11.6], [5.9, 15.2], [5.6, 15.7], [5.2, 15.2], [5.2, 11.6], [5.1, 7], [5, 3], [3, 1.1], [0, 1]],
  [[0, 0], [4.2, 0], [5, 0.6], [7.8, 4.4], [8.6, 9], [6.4, 13.6], [3.7, 16.4], [4.7, 19], [4.2, 19], [3.1, 16.4], [5.7, 13.6], [7.8, 9], [4.6, 1.5], [0, 1]],
];
const disco = torno([[0.001, -1.8], [14.6, -1.8], [15, -1.5], [15, -0.3], [14.7, 0], [0.001, 0]], 80), eixo = torno([[3.4, -9], [3.4, -1.8]], 40), bacia = torno([[0.001, -9.4], [21, -9.4], [22.4, -8.8], [23, -4.4], [22.4, -4.2], [21.7, -8.2], [0.001, -8.6]], 80);
export const barro = { p: null, n: null, sujo: true };
export function moldar(f) { const i = Math.min(2, Math.floor(f)), t = f - i, P = FASES[i].map((a, k) => [0, 1].map((j) => mix(a[j], FASES[i + 1][k][j], t))); const crua = 1 - Math.max(0, f - 2); const m = torno(curva(P, 5), 60, (a, y) => 1 + Math.sin(y * 5.4 + a * 0.5) * 0.007 * crua); barro.p = m.p; barro.n = m.n; barro.sujo = true; }
export const torneado = (giro, desvio, corte, esm, calor) => [
  { malha: barro, cor: esm, cor2: calor > 0.02 ? '#D9713C' : BARRO, tipo: 3, corte, veio: 1.3, m: M.tudo(M.gy(giro), M.em(desvio, 0, 0)) },
  { malha: disco, cor: '#C9C3DA', m: M.gy(giro) }, { malha: eixo, cor: '#8D86A6', m: M.id() }, { malha: bacia, cor: '#4B3F73', m: M.id() },
];
