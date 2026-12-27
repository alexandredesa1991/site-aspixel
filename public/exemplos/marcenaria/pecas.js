import { M, bloco, mix, suave, limitar } from '../cena3d.js';
export const MADEIRAS = { freijo: ['Freijó', '#C58F57', '#94602F'], imbuia: ['Imbuia', '#7E5230', '#4E2F1A'], tauari: ['Tauari', '#E3BD87', '#C1935A'] };
const cache = new Map(); const bl = (w, h, d, b = 0.35) => { const k = [w, h, d, b].map((v) => v.toFixed(1)).join(); if (!cache.has(k)) cache.set(k, bloco(w, h, d, b)); if (cache.size > 260) cache.delete(cache.keys().next().value); return cache.get(k); };
const pc = (w, h, d, x, y, z, fio, veio, o = {}) => ({ w, h, d, pos: [x, y, z], rot: [0, 0, 0], fio, veio, ...o });

export function mesa(C = 180, L = 84, A = 76) {
  const n = 3, tl = L / n, l = [];
  for (let i = 0; i < n; i++) l.push(pc(C, 3.6, tl - 0.12, 0, A - 1.8, (i - 1) * tl, [1, 0, 0], i * 1.7, { tampo: true, i }));
  const px = C / 2 - 11, pz = L / 2 - 10, ap = A - 3.6;
  for (const s of [-1, 1]) l.push(pc(px * 2 - 6, 9, 2.4, 0, ap - 4.5, s * pz, [1, 0, 0], 5 + s, { saia: true, s }));
  for (const s of [-1, 1]) l.push(pc(2.4, 9, pz * 2 - 6, s * px, ap - 4.5, 0, [0, 0, 1], 8 + s, { lado: true, s }));
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) l.push(pc(7, ap, 7, sx * px, ap / 2, sz * pz, [0, 1, 0], 11 + sx * 2 + sz, { pe: true, sx, sz }));
  return l;
}
export function banco(C = 120, D = 34, A = 45) {
  return [pc(C, 4, D, 0, A - 2, 0, [1, 0, 0], 2), ...[-1, 1].map((s) => pc(4, A - 4, D - 4, s * (C / 2 - 16), (A - 4) / 2, 0, [0, 1, 0], 4 + s)), pc(C - 36, 7, 3, 0, 14, 0, [1, 0, 0], 7)];
}
export function estante(C = 110, D = 30, A = 178) {
  const l = [...[-1, 1].map((s) => pc(3, A, D, s * (C / 2 - 1.5), A / 2, 0, [0, 1, 0], 3 + s))];
  [10, 48, 84, 118, 150, A - 1.5].forEach((y, i) => l.push(pc(C - 6, 3, D - (i % 2 ? 2 : 0), 0, y, 0, [1, 0, 0], i * 1.3)));
  l.push(pc(3, 33, D - 3, -14, 66, 0, [0, 1, 0], 9), pc(3, 29, D - 3, 20, 134, 0, [0, 1, 0], 12));
  [['#D5301B', -44, 59, 18], ['#F4B73F', -39.5, 57, 15], ['#F1EDE2', -35, 60.5, 20], ['#2B3A67', 30, 95, 18], ['#D5301B', 34.6, 93.5, 15], ['#F1EDE2', -30, 128, 17], ['#F4B73F', -25.4, 129.5, 20], ['#2B3A67', -21, 127, 15]].forEach(([c, x, y, h]) => l.push({ ...pc(3.8, h, 17, x, (y < 70 ? 49.5 : y < 100 ? 85.5 : 119.5) + h / 2, 1, [0, 1, 0], 0), cor: c }));
  return l;
}
export function aparador(C = 150, D = 42, A = 76) {
  const l = [pc(C, 3.4, D, 0, A - 1.7, 0, [1, 0, 0], 1), pc(C, 3, D, 0, 22, 0, [1, 0, 0], 3), ...[-1, 1].map((s) => pc(3, A - 25, D, s * (C / 2 - 1.5), 23.5 + (A - 27) / 2, 0, [0, 1, 0], 6 + s)), pc(C - 6, A - 26, 1.4, 0, 23.5 + (A - 27) / 2, -D / 2 + 1, [1, 0, 0], 10)];
  for (let i = 0; i < 3; i++) { const w = (C - 8) / 3; l.push(pc(w - 0.8, A - 28.4, 2, (i - 1) * w, 23.7 + (A - 27) / 2, D / 2 - 1.6, [0, 1, 0], 14 + i * 3.3), { ...pc(1.4, 12, 1.6, (i - 1) * w + (i === 1 ? w / 2 - 6 : i ? -w / 2 + 6 : w / 2 - 6), 52, D / 2 + 0.2, [0, 1, 0], 0), cor: '#1D2A52' }); }
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) l.push(pc(4, 20.5, 4, sx * (C / 2 - 12), 10.2, sz * (D / 2 - 7), [0, 1, 0], 20 + sx + sz));
  return l;
}
export const peca = (q, mad, pos = q.pos, rot = q.rot) => { const [, c1, c2] = MADEIRAS[mad]; return { malha: bl(q.w, q.h, q.d), cor: q.cor ?? c1, cor2: c2, tipo: q.cor ? 0 : 1, veio: q.veio, fio: q.fio, m: M.tudo(M.em(...pos), M.gy(rot[1]), M.gz(rot[2]), M.gx(rot[0])) }; };

// Da pilha de tábuas à mesa. p de 0 a 1.
export function montagem(p, mad = 'freijo') {
  const l = mesa(), q90 = Math.PI / 2;
  const pecas = l.map((q, k) => {
    let a, r = [0, 0, 0], e = [...q.pos];
    if (q.tampo) { a = [q.i * 3 - 4, 7.2 + q.i * 4, (q.i - 1) * 2]; r = [0, [0.02, -0.035, 0.05][q.i], 0]; e = [q.pos[0], q.pos[1] + 44, q.pos[2] * 1.75]; }
    if (q.saia) { a = [q.s * 5 - 6, 18.6, 7 * q.s - 6]; r = [q90, 0.03 * q.s - 0.04, 0]; e = [q.pos[0], q.pos[1] + 6, q.pos[2] + q.s * 34]; }
    if (q.lado) { a = [q.s * 36, 21.4, 3 * q.s - 2]; r = [0, q90 + 0.09 * q.s, q90]; e = [q.pos[0] + q.s * 46, q.pos[1] + 6, q.pos[2]]; }
    if (q.pe) { a = [q.sx * 6 + 22 * q.sx, 26.4 + (q.sz + 1) * 1, q.sz * 5 - 2]; r = [0, 0.07 * q.sx * q.sz, q90]; e = [q.pos[0] + q.sx * 26, q.pos[1], q.pos[2] + q.sz * 18]; }
    const t1 = suave(limitar((p - 0.08 - (l.length - k) * 0.012) / 0.26)), ordem = q.pe ? 0 : q.lado ? 1 : q.saia ? 2 : 3, t2 = suave(limitar((p - 0.52 - ordem * 0.075) / 0.16));
    const arco = Math.sin(Math.PI * t1) * 26;
    return peca(q, mad, [0, 1, 2].map((i) => mix(mix(a[i], e[i], t1), q.pos[i], t2) + (i === 1 ? arco : 0)), r.map((v) => v * (1 - t1)));
  });
  const ap = suave(limitar(p / 0.2)); const calco = [-50, 50].map((x) => ({ malha: bl(8, 5.2, 40), cor: '#8E6A45', cor2: '#6B4B2E', tipo: 1, veio: 30, fio: [0, 0, 1], m: M.em(x * (1 + ap * 2.6), 2.6, -2), alfa: 1 - ap, some: ap > 0.99 }));
  return [...pecas, ...calco];
}
