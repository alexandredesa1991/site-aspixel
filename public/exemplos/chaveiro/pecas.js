import { M, bloco, recorte, torno, tubo, trecho, suave, mix } from '../cena3d.js';
const LATAO = '#D9A441', PORTA = '#D5301B', PAREDE = '#22304A', LUZ = '#FFD04F';
const cil = (r, h, b = 0.2) => torno([[0.001, 0], [r - b, 0], [r, b], [r, h - b], [r - b, h], [0.001, h]], 40);
const mol = bloco(33, 62, 2.4, 1.1), mold2 = bloco(26, 55, 2, 0.9), esp = bloco(9, 30, 1.2, 0.5), tamb = cil(3.1, 2.2, 0.35), fenda = bloco(0.7, 3.6, 0.3, 0.1);
const macaneta = tubo([[0, 0, 0], [0, 0, 4], [-0.4, 0, 5.6], [-2, 0, 6.6], [-7, 0, 6.8], [-13, 0, 6.6]], (t) => 1.25 - 0.25 * t), roseta = cil(3.2, 1.2, 0.4);
const folha = bloco(88, 206, 4, 0.5), dobr = cil(1, 13, 0.2);
// Chave: dentes de verdade, cortados no contorno
const dentes = [[0, -1.5], [1.2, -1.5], [1.9, -0.5], [2.6, -0.5], [3.5, -1.4], [4.2, -1.4], [5, -0.1], [5.7, -0.1], [6.6, -1.2], [7.3, -1.2], [8.1, -0.6], [8.8, -0.6], [9.8, 0.5]];
const lam = recorte([...dentes, [9.4, 1.1], [8.9, 1.4], [0, 1.4]], 0.7, 0.12), ombro = bloco(1.8, 4.6, 1.3, 0.25);
const anel = tubo(Array.from({ length: 49 }, (_, i) => { const a = (i / 48) * Math.PI * 2; return [-4.6 + Math.cos(a) * 3.6, Math.sin(a) * 3.6 - 0.05, 0]; }), 0.95, 16);
const argola = tubo(Array.from({ length: 41 }, (_, i) => { const a = (i / 40) * Math.PI * 2; return [-8.8 + Math.cos(a) * 2.2, Math.sin(a) * 0.6 - 1.2, Math.sin(a) * 2.2]; }), 0.28, 10), placa = recorte([[-11.6, -13.5], [-7.6, -13.5], [-7, -12.8], [-7, -5], [-9.6, -3], [-12.2, -5], [-12.2, -12.8]], 0.6, 0.12);
const paredeE = bloco(500, 700, 20, 0.2), paredeC = bloco(97, 494, 20, 0.2), batV = bloco(5, 211, 24, 0.6), batH = bloco(100, 5, 24, 0.6), piso = bloco(1100, 4, 400, 0.2), claro = bloco(1400, 900, 1, 0.1), cap = bloco(80, 1.4, 34, 0.6);

export const CORES = { PAREDE, LUZ };
// p de 0 a 1: chave entra, gira, porta abre e a luz toma a tela
export function cena(p, t = 0, deitado = true) {
  const entra = suave(trecho(p, 0.14, 0.36)), gira = suave(trecho(p, 0.4, 0.52)), abre = suave(trecho(p, 0.56, 0.86)), passa = suave(trecho(p, 0.7, 1));
  const dobra = M.tudo(M.em(-44, 0, 0), M.gy(-abre * 1.75), M.em(44, 0, 0)), n = (m) => M.mul(dobra, m);
  const bal = (1 - entra) * Math.sin(t / 900) * 0.05;
  const ch = n(M.tudo(M.em(35, 100, mix(31, 13.2, entra)), M.gz(gira * Math.PI / 2 + bal * 2), M.gy(Math.PI / 2 + (1 - entra) * 0.62 + bal), M.gx((1 - entra) * -0.25), M.em(0, 0, 0), M.esc(1.15)));
  const po = (x, y, h) => [{ malha: h, cor: '#B92613', m: n(M.em(x, y, 1.6)) }];
  const porta = [
    { malha: folha, cor: PORTA, m: n(M.em(0, 103, 0)) }, ...po(-20, 156, mol), ...po(20, 156, mol), ...po(-20, 50, mol), ...po(20, 50, mol),
    ...[[-20, 156], [20, 156], [-20, 50], [20, 50]].map(([x, y]) => ({ malha: mold2, cor: PORTA, m: n(M.em(x, y, 2.3)) })),
    { malha: esp, cor: LATAO, tipo: 2, m: n(M.em(35, 106, 2.6)) }, { malha: roseta, cor: LATAO, tipo: 2, m: n(M.tudo(M.em(35, 114, 3), M.gx(Math.PI / 2))) }, { malha: macaneta, cor: LATAO, tipo: 2, m: n(M.tudo(M.em(35, 114, 3), M.gz(suave(trecho(p, 0.5, 0.58)) * (1 - suave(trecho(p, 0.66, 0.74))) * 0.55))) },
    { malha: tamb, cor: '#E9C067', tipo: 2, m: n(M.tudo(M.em(35, 100, 2.6), M.gz(gira * Math.PI / 2), M.gx(Math.PI / 2))) }, { malha: fenda, cor: '#1b1408', m: n(M.tudo(M.em(35, 100, 4.75), M.gz(gira * Math.PI / 2))) },
  ];
  const chave = [lam, ombro, anel].map((malha) => ({ malha, cor: '#E8B64C', tipo: 2, m: ch })).concat([{ malha: argola, cor: '#C9CFD8', tipo: 2, m: ch }, { malha: placa, cor: '#F4EFE2', m: ch }]);
  const casa = [
    { malha: paredeE, cor: PAREDE, m: M.em(-297, 350, 0) }, { malha: paredeE, cor: PAREDE, m: M.em(297, 350, 0) }, { malha: paredeC, cor: PAREDE, m: M.em(0, 456, 0) },
    { malha: batV, cor: '#F0E4CC', m: M.em(-47.2, 105, 0) }, { malha: batV, cor: '#F0E4CC', m: M.em(47.2, 105, 0) }, { malha: batH, cor: '#F0E4CC', m: M.em(0, 211.5, 0) },
    { malha: piso, cor: '#5C5A66', m: M.em(0, -2, 100) }, { malha: cap, cor: '#A2703C', m: M.em(0, 0.7, 34) }, { malha: claro, cor: LUZ, tipo: 4, forte: 1, semSombra: true, m: M.em(0, 300, -60) },
    { malha: dobr, cor: LATAO, tipo: 2, m: M.em(-45, 30, 3) }, { malha: dobr, cor: LATAO, tipo: 2, m: M.em(-45, 165, 3) },
  ];
  // Da porta inteira para a fechadura, e da fechadura para dentro
  const perto = suave(trecho(p, 0.06, 0.34)) * (1 - suave(trecho(p, 0.5, 0.66)));
  const alt = mix(mix(deitado ? 232 : 300, deitado ? 46 : 62, perto), 24, passa), larg = mix(mix(deitado ? 150 : 128, deitado ? 60 : 46, perto), 24, passa);
  return { pecas: [...casa, ...porta, ...chave], centro: [mix(0, 32, perto), mix(mix(deitado ? 106 : 116, 103, perto), 108, passa), mix(mix(0, 6, perto), -40, passa)], raio: mix(mix(170, 60, perto), 170, passa), alt, larg, giro: mix(mix(0.16, -0.42, perto), 0, passa) + Math.sin(t / 2600) * 0.02 * (1 - passa), alto: mix(mix(0.05, 0.12, perto), 0.02, passa), fundo: PAREDE, amb: [0.2, 0.26, 0.42], chao: null, luz: [0.45, 0.8, 0.9] };
}
