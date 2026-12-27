/* O rio: a mesma geometria desenhou as margens (antes) e guia a água e o barco (agora).
   Medidas em "passos" do mundo; y cresce rio acima. */
(function (alvo) {
  'use strict';
  const RIOS = {
    pc: { W: 16, H: 46.6, barco: .5,
      rota: [[10.9, -5], [10.95, 1], [11, 5.2], [10.5, 9.4], [7.6, 13.2], [5.2, 17], [6.3, 21.6], [9.9, 25.6], [11.3, 29.5], [11.6, 33.5], [11.5, 36.8], [10.9, 39.2], [9.7, 40.7], [8, 41]],
      esq: [[-3, -.6], [3, -.5], [8, .1], [13, 1.7], [17, 1.1], [21, .5], [26, .7], [31, .5], [35.5, .9], [38, 2.4], [50, 3]], dir: [[-3, 14.6], [3, 14.9], [8, 14.2], [12, 13.2], [16, 14.7], [20, 14.4], [23, 13.2], [27, 14.3], [32, 14.9], [37, 14.5], [50, 13]],
      ilhas: [[3.5, 26.9, 1.75, 1.15]], lago: [8, 41, 5.5, 2.75], areia: [[14.6, 1.5, 2.4, 2.6]], laje: [-.3, 36.6, 2.6, 2.3] },
    cel: { W: 7, H: 56.5, barco: .44,
      rota: [[3.5, -5], [3.5, 1], [3.6, 5.5], [4.4, 10.5], [5, 15], [4.7, 19.5], [2.8, 23], [1.95, 27], [2.3, 31], [4.3, 34.6], [5.05, 38.5], [5.1, 43], [5, 46.8], [4.5, 49.6], [3.5, 50.4]],
      esq: [[-3, -.1], [4, .15], [10, .5], [16, .1], [21, .75], [27, .15], [32, .5], [37, .1], [44, .2], [46.5, .8], [60, 1]], dir: [[-3, 6.9], [4, 6.75], [9, 6.3], [15, 6.8], [22, 6.3], [27, 6.9], [33, 6.5], [38, 6.85], [44, 6.7], [47, 6.4], [60, 6]],
      ilhas: [[5.35, 30.3, .92, 1.0]], lago: [3.5, 50.4, 3.02, 1.52], areia: [[6.8, 1.5, 1.2, 2]], laje: [-.3, 43.2, 1.3, 2] }
  };
  const fr = v => v - Math.floor(v), h = (x, y) => fr(Math.sin(x * 127.1 + y * 311.7) * 43758.5453);
  const rv = (x, y) => { const i = Math.floor(x), j = Math.floor(y); let f = x - i, g = y - j; f = f * f * (3 - 2 * f); g = g * g * (3 - 2 * g); return (h(i, j) * (1 - f) + h(i + 1, j) * f) * (1 - g) + (h(i, j + 1) * (1 - f) + h(i + 1, j + 1) * f) * g; };
  const linha = (l, y) => { let i = 0; while (i < l.length - 2 && l[i + 1][0] < y) i++; const t = Math.max(0, Math.min(1, (y - l[i][0]) / (l[i + 1][0] - l[i][0]))), s = t * t * (3 - 2 * t); return l[i][1] + (l[i + 1][1] - l[i][1]) * s; };
  // quanto falta até a margem: positivo na água, negativo em terra
  function agua(r, x, y) {
    const n = (rv(x * .9 + 3, y * .9) - .5) * .9 + (rv(x * 2.3, y * 2.3 + 9) - .5) * .4;
    let d = Math.min(x - linha(r.esq, y), linha(r.dir, y) - x) + n; const [a, b, c, e] = r.lago, q = Math.max(Math.abs(x - a) - (c - e), 0), l = e - Math.hypot(q, y - b);
    d = Math.min(d, b - e * .35 - y + n); d = Math.max(d, l);
    for (const i of r.ilhas) d = Math.min(d, (Math.hypot((x - i[0]) / i[2], (y - i[1]) / i[3]) - 1) * Math.min(i[2], i[3]) + n * .5); return d;
  }
  function rota(r) {
    const P = r.rota, o = []; for (let i = 0; i < P.length - 1; i++) { const a = P[Math.max(0, i - 1)], b = P[i], c = P[i + 1], d = P[Math.min(P.length - 1, i + 2)]; for (let k = 0; k < 16; k++) { const t = k / 16, u = t * t, v = u * t; o.push([0, 1].map(j => .5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * u + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * v))); } } o.push(P[P.length - 1]);
    let s = [0]; for (let i = 1; i < o.length; i++) s.push(s[i - 1] + Math.hypot(o[i][0] - o[i - 1][0], o[i][1] - o[i - 1][1])); const T = s[s.length - 1], N = Math.round(T / .1), q = []; let j = 0; for (let i = 0; i <= N; i++) { const a = i / N * T; while (j < s.length - 2 && s[j + 1] < a) j++; const f = (a - s[j]) / Math.max(1e-6, s[j + 1] - s[j]); q.push([o[j][0] + (o[j + 1][0] - o[j][0]) * f, o[j][1] + (o[j + 1][1] - o[j][1]) * f]); } return { P: q, passo: T / N, T };
  }
  alvo.RIO = { RIOS, agua, rota };
})(typeof window === 'undefined' ? globalThis : window);
