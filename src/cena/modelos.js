// Modelos feitos de cubos. Cada função "pinta" o espaço: recebe x, y, z inteiros e devolve uma cor ou nada.
// Nada aqui é arquivo baixado: os objetos nascem do código, no aparelho de quem visita.

export const C = {
  papel: '#F7F3EA', branco: '#FFFFFF', grafite: '#15161D', chumbo: '#2B2D38', cinza: '#9A9CA8', gelo: '#DDE3EC',
  laranja: '#FF4D00', azul: '#2F6BFF', azulClaro: '#8FC0FF', amarelo: '#FFC21A', vermelho: '#E5262B',
  verde: '#28B35A', folha: '#5CCB3F', mata: '#1F7A3F', pao: '#F0A848', paoEscuro: '#D98A2B', carne: '#5B2A17',
  caramelo: '#C9812F', carameloEscuro: '#A5641F', telha: '#B8391B', madeira: '#8A5230', whats: '#20C45A',
};

export const ruido = (x, y, z = 0) => {
  const s = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453;
  return s - Math.floor(s);
};
export const caixa = (x, y, z, cx, cy, cz, a, b, c, r = 0) => {
  const qx = Math.abs(x - cx) - a + r, qy = Math.abs(y - cy) - b + r, qz = Math.abs(z - cz) - c + r;
  return Math.hypot(Math.max(qx, 0), Math.max(qy, 0), Math.max(qz, 0)) + Math.min(Math.max(qx, qy, qz), 0) - r;
};
export const elipse = (x, y, z, cx, cy, cz, a, b, c) => Math.hypot((x - cx) / a, (y - cy) / b, (z - cz) / c) - 1;
export const capsula = (x, y, z, a, b, r1, r2 = r1) => {
  const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], p = [x - a[0], y - a[1], z - a[2]];
  const t = Math.min(1, Math.max(0, (p[0] * d[0] + p[1] * d[1] + p[2] * d[2]) / (d[0] ** 2 + d[1] ** 2 + d[2] ** 2)));
  return Math.hypot(p[0] - d[0] * t, p[1] - d[1] * t, p[2] - d[2] * t) - (r1 + (r2 - r1) * t);
};

/* ---------- Os seis ofícios ---------- */
function hamburguer(x, y, z) {
  const r = Math.hypot(x, z), a = Math.atan2(z, x);
  if (y >= 0 && y <= 3) return r < (y === 0 ? 10.4 : 11.4) ? C.pao : null;
  if (y >= 4 && y <= 6) return r < 11.9 + ruido(x, y, z) * 0.7 ? C.carne : null;
  if (y === 7 && Math.abs(x) + Math.abs(z) < 15.6 && r < 13) return C.amarelo;
  if ((y === 6 || y === 5) && Math.abs(x) + Math.abs(z) < 15.6 && r > 11.9 && r < (y === 6 ? 13 : 12.7) && (Math.abs(x) < 4 - (6 - y) * 2 || Math.abs(z) < 4 - (6 - y) * 2)) return C.amarelo;
  if (y === 8) return r < 11 ? C.vermelho : null;
  if (y === 9 || y === 10) return r < 12 + Math.sin(a * 9 + y * 2) * 1.1 ? (ruido(x, y, z) > 0.5 ? C.folha : C.verde) : null;
  if (y >= 11 && y <= 19) {
    const d = elipse(x, y, z, 0, 10.5, 0, 12.2, 8.6, 12.2);
    if (d < 0) return y > 13 && d > -0.16 && ruido(x * 1.7, y, z * 2.3) > 0.9 ? C.papel : y > 15 ? C.paoEscuro : C.pao;
  }
  return null;
}

function dente(x, y, z) {
  const r = Math.hypot(x / 9.6, z / 7.4), cintura = 1 - Math.max(0, 13 - y) * 0.03;
  let ok = false;
  if (y >= 8 && y <= 22) {
    // Quatro pontas arredondadas e um sulco no meio
    const cusp = Math.max(...[[-4.6, 3.2], [4.6, 3.2], [-4.6, -3.2], [4.6, -3.2]].map(([a, b]) => 21.6 - ((x - a) ** 2 + (z - b) ** 2) * 0.16));
    ok = Math.abs(x / 9.6 / cintura) ** 2.7 + Math.abs(z / 7.6 / cintura) ** 2.7 < 1 && y <= cusp && y - 8 > (r - 0.7) * 6;
  }
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) ok ||= capsula(x, y, z, [sx * 4.4, 11, sz * 2.6], [sx * 5.6, 0.8, sz * 2.8], 3.7, 1.5) < 0;
  if (!ok) return null;
  return y < 7 ? '#F1E3C6' : C.branco;
}

function carro(x, y, z) {
  // x = comprimento, z = largura
  for (const cx of [-8, 8]) {
    const r = Math.hypot(x - cx, y - 3), az = Math.abs(z);
    if (az >= 5 && az <= 7 && r < 3.6) return r < 1.5 ? C.gelo : C.grafite;
    if (az > 4 && r < 4.5 && y < 8) return null;
  }
  if (Math.abs(z) > 6) return null;
  const corpo = caixa(x, y, z, 0, 5.5, 0, 14.2, 3.6, 6.6, 2.4) < 0;
  if (corpo && y >= 2) {
    if (x >= 13 && Math.abs(Math.abs(z) - 4) < 1.2 && y > 5) return C.amarelo;
    if (x <= -13 && Math.abs(Math.abs(z) - 4) < 1.2 && y > 5) return C.vermelho;
    if (Math.abs(x) >= 13 && y <= 3) return C.cinza;
    if (y === 6 && Math.abs(z) >= 6 && (x === 0 || x === -1)) return C.gelo;
    return C.azul;
  }
  const inc = (y - 8) * 0.55;
  if (y > 8 && y <= 14 && x > -10.5 + inc * 0.7 && x < 6.5 - inc && Math.abs(z) < 6.1 - inc * 0.25) {
    if (y >= 14) return C.azul;
    const lado = Math.abs(z) >= 5 - inc * 0.25, frente = x > 5.2 - inc || x < -9.4 + inc * 0.7;
    if (lado && (x === -2 || x === -1)) return C.azul;
    if ((lado || frente) && y < 13) return Math.abs(z) >= 5 && frente ? C.azul : C.chumbo;
    return C.azul;
  }
  return null;
}

function camiseta(x, y, z) {
  if (Math.abs(z) > 2.6 - Math.max(0, Math.abs(x) - 7) * 0.12) return null;
  const ax = Math.abs(x);
  if (y > 20 && Math.hypot(ax, y - 24.5) < 4.4) return null;
  const tronco = ax <= 7.6 && y >= 0 && y <= 22 - Math.max(0, ax - 3) * 0.42;
  const manga = ax > 7 && ax <= 14 && y <= 21.6 - (ax - 5) * 0.72 && y >= 14.6 - (ax - 7) * 0.62;
  if (!tronco && !manga) return null;
  if (y > 19 && Math.hypot(ax, y - 24.5) < 5.7) return C.azul;
  if (manga && ax > 7.6 && y - (14.6 - (ax - 7) * 0.62) < 1.6 && ax > 9) return C.azul;
  if (z > 0 && tronco) {
    if (y >= 10 && y <= 14 && ax <= 2) return C.laranja;
  }
  return y <= 1 ? C.azul : C.papel;
}

function casa(x, y, z) {
  if (y === 0) return Math.abs(x) <= 13 && Math.abs(z) <= 10 ? (Math.abs(x - 1) <= 1 && z > 5 ? C.gelo : ruido(x, z) > 0.55 ? C.folha : C.verde) : null;
  if (Math.hypot(x + 11, z - 5) < 0.8 && y < 5) return C.madeira;
  if (elipse(x, y, z, -11, 7.4, 5, 3.4, 3.8, 3.4) < 0) return ruido(x, y, z) > 0.5 ? C.mata : C.verde;
  const parede = x >= -8 && x <= 11 && Math.abs(z) <= 6;
  if (parede && y <= 9) {
    const dentro = x > -8 && x < 11 && Math.abs(z) < 6;
    if (dentro) return y > 8 ? C.papel : null;
    if (z === 6) {
      if (x >= 0 && x <= 2 && y <= 6) return x === 2 && y === 3 ? C.amarelo : C.azul;
      if (((x >= -6 && x <= -3) || (x >= 5 && x <= 8)) && y >= 4 && y <= 7) return C.amarelo;
    }
    if (Math.abs(x - 1.5) > 9 && Math.abs(z) <= 2 && y >= 4 && y <= 7) return C.amarelo;
    return C.papel;
  }
  const h = 17 - Math.abs(z) * 1.0;
  if (x >= 6 && x <= 8 && z >= -4 && z <= -2 && y > 9 && y <= 19) return y === 19 ? C.chumbo : C.papel;
  if (y > 9 && y <= h && Math.abs(z) <= 8 && x >= -10 && x <= 13) {
    if (y > h - 2) return C.telha;
    return x >= -8 && x <= 11 ? C.papel : null;
  }
  return null;
}

function cachorro(x, y, z) {
  // Vira-lata caramelo, sentado, olhando para a frente (z positivo)
  const ax = Math.abs(x);
  if (caixa(x, y, z, 0, 18.5, 3, 6.4, 5.4, 5.4, 2.6) < 0) {
    if (z >= 7 && ax >= 2.6 && ax <= 4.4 && y >= 18 && y <= 20) return y === 20 && x > 0 ? C.branco : C.grafite;
    if (z >= 7 && ax <= 1) return C.papel;
    return C.caramelo;
  }
  if (caixa(x, y, z, 0, 16, 9, 3.2, 2.4, 3.2, 1.2) < 0) return z >= 11 && y >= 17 && ax <= 1 ? C.grafite : C.papel;
  if (Math.abs(z - 9.5) < 1.2 && ax <= 1 && y >= 12 && y < 14) return C.vermelho;
  if (ax >= 5.6 && ax <= 8.2 && y >= 16 && y <= 23 && z >= 1 && z <= 4 && !(y > 22 && ax > 7)) return C.carameloEscuro;
  if (y >= 11 && y <= 12 && elipse(x, 0, z, 0, 0, 1, 5.6, 1, 5.2) < 0) return x === 0 && z > 5 ? C.amarelo : C.azul;
  if (elipse(x, y, z, 0, 6, -1, 6.6, 8.2, 6.6) < 0 && y >= 0) return z > 3 && ax < 3.4 ? C.papel : C.caramelo;
  if (capsula(x, y, z, [ax > 0 ? Math.sign(x || 1) * 3.6 : 3.6, 9, 4], [Math.sign(x || 1) * 3.6, 0.8, 5.4], 2, 2) < 0 && y >= 0) return y < 2 ? C.papel : C.caramelo;
  if (elipse(x, y, z, Math.sign(x || 1) * 6, 2.4, -1, 3, 3.2, 5.4) < 0 && y >= 0) return z > 2.5 ? C.papel : C.carameloEscuro;
  if (capsula(x, y, z, [6, 2, -7], [11, 9, -8], 1.6, 1.4) < 0) return y > 8 ? C.papel : C.caramelo;
  return null;
}

export const OFICIOS = {
  dente: { pinta: dente, giro: -0.42 },
  hamburguer: { pinta: hamburguer, giro: 0.5 },
  carro: { pinta: carro, giro: -0.62 },
  camiseta: { pinta: camiseta, giro: -0.42 },
  casa: { pinta: casa, giro: -0.5 },
  cachorro: { pinta: cachorro, giro: -0.42 },
};

/* ---------- Os três passos seguintes ---------- */
const LETRAS = { O: ['01110', '10001', '10001', '10001', '10001', '10001', '01110'], i: ['1', '0', '1', '1', '1', '1', '1'], '!': ['1', '1', '1', '1', '1', '0', '1'] };

function celular(figura) {
  // Tela de 17 x 33 pontos; a figura do ofício aparece em pontos, como foto de abertura
  const L = 19, A = 38;
  return (x, y, z) => {
    const cx = x + 9, cy = A - 1 - y;
    if (cx < 0 || cx >= L || cy < 0 || cy >= A || z < 0 || z > 2) return null;
    const canto = (cx === 0 || cx === L - 1) && (cy === 0 || cy === A - 1);
    if (canto) return null;
    if (z < 2 || cx === 0 || cx === L - 1 || cy <= 1 || cy >= A - 2) return cy === 1 && z === 2 && Math.abs(x) <= 1 ? C.cinza : C.grafite;
    const px = cx - 1, py = cy - 2; // 17 x 34
    if (py <= 2) return py === 1 && px >= 1 && px <= 5 ? C.grafite : py === 1 && px >= 13 && px <= 15 ? C.laranja : C.papel;
    if (py <= 20) { const f = figura[py - 3]?.[px]; return f || '#FFB48F'; }
    if (py === 22) return px >= 1 && px <= 14 ? C.grafite : C.papel;
    if (py === 24) return px >= 1 && px <= 10 ? C.grafite : C.papel;
    if (py === 26) return px >= 1 && px <= 13 ? C.cinza : C.papel;
    if (py >= 29 && py <= 31) return px >= 1 && px <= 15 ? (py === 30 && px >= 5 && px <= 11 ? C.branco : C.whats) : C.papel;
    return C.papel;
  };
}

function mapa(x, y, z) {
  const ax = x + 14, az = z + 14;
  const rua = ax % 9 === 4 || az % 9 === 4 || ax % 9 === 5 || az % 9 === 5;
  const rio = Math.abs(z - x * 0.45 + 13 - Math.sin(x * 0.35) * 1.4) < 2;
  if (Math.abs(x) <= 14 && Math.abs(z) <= 14) {
    if (y === 0) return rio ? C.azul : rua ? C.branco : ruido(Math.floor(ax / 9), Math.floor(az / 9)) > 0.66 ? C.folha : '#E6DDCB';
    if (y === -1) return C.chumbo;
    const q = ruido(Math.floor(ax / 3) + 3, Math.floor(az / 3) + 7);
    if (!rua && !rio && y > 0 && y <= Math.floor(q * 4.4) && Math.hypot(x, z) > 5.5 && ax % 3 !== 2 && az % 3 !== 2 && ruido(Math.floor(ax / 9), Math.floor(az / 9)) <= 0.66) return q > 0.8 ? C.azulClaro : q > 0.5 ? C.papel : C.gelo;
  }
  if (y >= 1) {
    const cy = 17, d = Math.hypot(x, y - cy), grossura = Math.min(2.5, 0.6 + (y - 1) * 0.22);
    const forma = d < 7.5 || (y < 14 && y >= 1 && Math.abs(x) < (y - 0.4) * 0.5);
    if (forma && Math.abs(z) <= grossura) return d < 3.3 ? (Math.abs(z) > 1.5 ? null : C.branco) : C.laranja;
  }
  return null;
}

function conversa(x, y, z) {
  if (z < 0 || z > 3) return null;
  const balao = caixa(x, y, 0, 0, 13, 0, 15.4, 8.4, 9, 4) < 0;
  const rabo = y >= 0 && y <= 6 && x >= -13 && x <= -13 + y * 1.35;
  if (!balao && !rabo) return null;
  if (z === 3) {
    let px = x + 8; const py = 17 - y;
    for (const l of ['O', 'i', '!']) {
      const g = LETRAS[l], w = g[0].length;
      if (px >= 0 && px < w && py >= 0 && py < 7 && g[py][px] === '1') return C.branco;
      px -= w + 2;
    }
    const tick = (ox) => { const a = x - ox, b = y - 7; return (a === 0 && b === 1) || (a === 1 && b === 0) || (a === 2 && b === 1) || (a === 3 && b === 2); };
    if (tick(6) || tick(9)) return C.azulClaro;
  }
  return C.whats;
}

/* ---------- Do desenho para a lista de cubos ---------- */
export const cor = (h) => [1, 3, 5].map((i) => ((parseInt(h.slice(i, i + 2), 16) / 255) ** 2.2));

export function montar(pinta, lim = 20, fixo = null) {
  const m = new Map(), k = (x, y, z) => (x + 64) * 16384 + (y + 64) * 128 + (z + 64);
  for (let x = -lim; x <= lim; x++) for (let y = -2; y <= 40; y++) for (let z = -lim; z <= lim; z++) {
    const c = pinta(x, y, z); if (c) m.set(k(x, y, z), c);
  }
  const lados = [[1, 0, 0], [0, 1, 0], [0, 0, 1], [-1, 0, 0], [0, -1, 0], [0, 0, -1]];
  const v = [];
  let min = [99, 99, 99], max = [-99, -99, -99];
  for (let x = -lim; x <= lim; x++) for (let y = -2; y <= 40; y++) for (let z = -lim; z <= lim; z++) {
    const c = m.get(k(x, y, z)); if (!c) continue;
    if (lados.every(([a, b, d]) => m.has(k(x + a, y + b, z + d)))) continue;
    // Quanto cada face está "apertada" pelos vizinhos: é o que escurece os cantos
    const ao = lados.map(([a, b, d]) => {
      let n = 0, t = 0;
      for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) {
        const p = a ? [a, i, j] : b ? [i, b, j] : [i, j, d];
        t++; if (m.has(k(x + p[0], y + p[1], z + p[2]))) n++;
        const q = a ? [2 * a, i, j] : b ? [i, 2 * b, j] : [i, j, 2 * d];
        if (m.has(k(x + q[0], y + q[1], z + q[2]))) n += 0.5;
      }
      return 1 - Math.min(1, (n / t) * 1.05);
    });
    const p = [x, y, z]; if (!fixo) p.forEach((q, i) => { min[i] = Math.min(min[i], q); max[i] = Math.max(max[i], q); });
    v.push({ p, id: k(x, y, z), c: typeof c === 'string' ? cor(c) : c, ao });
  }
  if (fixo) { min = fixo[0]; max = fixo[1]; }
  const meio = [(min[0] + max[0]) / 2, 0, (min[2] + max[2]) / 2];
  v.forEach((q) => { q.p = [q.p[0] - meio[0], q.p[1] - min[1] + 0.5, q.p[2] - meio[2]]; });
  v.sort((a, b) => a.p[1] - b.p[1] || Math.atan2(a.p[2], a.p[0]) - Math.atan2(b.p[2], b.p[0]));
  return { v, alt: max[1] - min[1] + 1, larg: max[0] - min[0] + 1, prof: max[2] - min[2] + 1 };
}

// Retrato do objeto em pontos, para aparecer na tela do celular
function retrato(pinta, w = 17, h = 18) {
  const pts = []; let x0 = 99, x1 = -99, y0 = 99, y1 = -99;
  const lado = pinta === carro;
  for (let x = -16; x <= 16; x++) for (let y = 0; y <= 26; y++) for (let z = 16; z >= -16; z--) {
    const c = pinta(x, y, z); if (!c) continue;
    pts.push([x, y, c]); x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); break;
  }
  const e = Math.max((x1 - x0 + 1) / (w - 2), (y1 - y0 + 1) / (h - 3), 1);
  const g = Array.from({ length: h }, () => Array(w).fill(null));
  const mp = new Map(pts.map(([x, y, c]) => [x + ',' + y, c]));
  const cw = Math.round((x1 - x0 + 1) / e), ch = Math.round((y1 - y0 + 1) / e), ox = Math.floor((w - cw) / 2), oy = h - 1 - ch - (lado ? 3 : 0);
  for (let i = 0; i < cw; i++) for (let j = 0; j < ch; j++) {
    const c = mp.get(Math.round(x0 + (i + 0.5) * e - 0.5) + ',' + Math.round(y1 - (j + 0.5) * e + 0.5));
    if (c) g[oy + j][ox + i] = c;
  }
  return g;
}

const guardado = new Map();
export const guardar = (nome, pinta) => guardado.set(nome, montar(pinta));
export function modelo(nome) {
  if (guardado.has(nome)) return guardado.get(nome);
  let m;
  if (nome === 'mapa') m = montar(mapa);
  else if (nome === 'conversa') m = montar(conversa);
  else if (nome.startsWith('celular:')) m = montar(celular(retrato(OFICIOS[nome.slice(8)].pinta)));
  else m = montar(OFICIOS[nome].pinta);
  guardado.set(nome, m);
  return m;
}
