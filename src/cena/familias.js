// Famílias: a mesma cena em várias etapas. Cada lugar do espaço tem sempre o mesmo cubo,
// então entre uma etapa e outra só se mexe o que entra, sai ou muda de cor.
import { C, caixa, capsula, cor, montar, ruido } from './modelos.js';

const luz = (h, f = 4) => { const c = cor(h), m = Math.max(...c); return c.map((v) => (v / m) * f); };
const TRES = { L: ['100', '100', '100', '100', '111'], O: ['111', '101', '101', '101', '111'], J: ['011', '001', '001', '101', '111'], A: ['111', '101', '111', '101', '101'] };
const letreiro = (txt, x, y) => { const i = Math.floor(x / 4), px = x - i * 4; return i >= 0 && i < txt.length && px < 3 && y >= 0 && y < 5 && TRES[txt[i]][4 - y][px] === '1'; };

/* ---------- Pagamento: a janela do site nasce enquanto a moeda espera a outra metade ---------- */
export const CORES_AJUSTE = { azul: '#2F6BFF', verde: '#28B35A', vinho: '#A31F45' };
const CIFRA = ['0011100', '0100010', '0100000', '0011100', '0000010', '0100010', '0011100'];
function moeda(x, y, z, etapa) {
  const cx = x - 10, cy = y - 7, r = Math.hypot(cx, cy);
  if (z < 7 || z > 9 || r > 7.3 || y < 0) return null;
  const minha = cx <= 0; // a metade paga no começo
  if (!minha && etapa < 3) return r > 6.2 && z === 8 ? C.branco : null;
  if (r > 5.9) return '#E39A00';
  if (z === 8) return '#E39A00';
  if (z === 9) { const a = cx + 3, b = 3 - cy; if (CIFRA[b]?.[a] === '1' || (cx === 0 && Math.abs(cy) === 4)) return '#B86F00'; }
  return C.amarelo;
}
function janela(tinta) {
  return (etapa) => (x, y, z) => {
    const m = moeda(x, y, z, etapa); if (m) return m;
    const dentro = Math.abs(x) <= 15 && y >= 0 && y <= 21, canto = Math.abs(x) === 15 && (y === 0 || y === 21);
    if (etapa === 0) {
      // Só o risco do site no papel e a conversa dentro dele
      if (dentro && !canto && z === 0 && (Math.abs(x) === 15 || y === 0 || y === 21 || y === 18)) return (x + y) % 4 < 2 ? C.branco : null;
      const b = (cx, cy, w, h, c) => { if (z >= 0 && z <= 2 && Math.abs(x - cx) <= w && Math.abs(y - cy) <= h && !(Math.abs(x - cx) === w && Math.abs(y - cy) === h)) return z === 2 && y === cy && Math.abs(x - cx) < w - 1 && (x - cx) % 2 === 0 ? C.branco : c; return null; };
      return b(-6, 14, 6, 2, C.whats) || b(-4, 8, 6, 2, C.grafite) || null;
    }
    if (etapa === 1) {
      // Guindaste pondo a foto no lugar
      if (z >= -6 && z <= -4 && Math.abs(x + 9) <= 1 && y >= 0 && y <= 30) return (y + z + x + 64) % 3 === 0 ? '#C98F00' : C.amarelo;
      if (z >= -6 && z <= -4 && y >= 30 && y <= 32 && x >= -14 && x <= 7) return x < -11 ? C.chumbo : (x + y + 64) % 3 === 0 ? '#C98F00' : C.amarelo;
      if (z >= -3 && z <= 0 && y === 31 && x === 6) return C.amarelo;
      if (z === 0 && x === 6 && y >= 27 && y < 31) return C.chumbo;
      if (z >= -1 && z <= 1 && x >= 2 && x <= 10 && y >= 23 && y <= 26) return tinta;
    }
    if (etapa === 2) {
      // Pincel repintando a foto
      if (capsula(x, y, z, [-3, 17, 4], [6, 27, 6], 1.5) < 0) return C.laranja;
      if (capsula(x, y, z, [-4.6, 15.2, 3.6], [-3.4, 16.6, 4], 2) < 0) return C.gelo;
      if (capsula(x, y, z, [-6.4, 13, 3], [-5, 14.8, 3.4], 1.5, 2) < 0) return tinta;
    }
    if (etapa === 3) {
      const r = Math.hypot(x - 13, y - 20);
      if (z >= 1 && z <= 4 && r < 5.4) { const a = x - 13, b = y - 20; const v = (a <= -1 && a >= -3 && Math.abs(b + 2 + a + 0) <= 0.6) || (a >= -1 && a <= 3 && Math.abs(b - a) <= 0.6); return z === 4 && ((a >= -3 && a <= -1 && (b === -a - 3 || b === -a - 2)) || (a > -1 && a <= 3 && (b === a - 1 || b === a))) ? C.branco : z === 4 && v ? C.branco : C.whats; }
    }
    if (!dentro || canto || z < -1 || z > 1) return null;
    if (z < 1) return C.grafite;
    if (y >= 19) return y === 20 && x >= -13 && x <= -9 && x % 2 !== 0 ? [C.vermelho, C.amarelo, C.whats][(x + 13) / 2] : C.grafite;
    if (Math.abs(x) === 15) return C.grafite;
    const obra = etapa === 1;
    if (y >= 9 && y <= 17 && x >= -13 && x <= 13) { // a foto
      if (obra) return x > -4 || y > 13 ? '#D6DAE4' : tinta;
      const sol = Math.hypot(x - 7, y - 14) < 2.3, morro = y < 11 + Math.max(0, 5 - Math.abs(x + 5) * 0.8) || y < 10 + Math.max(0, 3 - Math.abs(x - 6) * 0.6);
      return sol ? C.amarelo : morro ? C.papel : tinta;
    }
    if (y === 7 && x >= -13 && x <= (obra ? -5 : 1)) return C.grafite;
    if (y === 5 && x >= -13 && x <= -2) return obra ? '#D6DAE4' : C.cinza;
    if (y >= 1 && y <= 3 && x >= -13 && x <= -5) return obra ? '#D6DAE4' : etapa === 3 ? C.whats : tinta;
    return C.papel;
  };
}

/* ---------- Google: a loja apagada vai acendendo ---------- */
const PESSOA = (x, y, z, px, pz, roupa, pele) => { if (Math.abs(x - px) > 1 || Math.abs(z - pz) > 0.5 || y < 1) return null; if (y <= 2) return Math.abs(x - px) === 1 ? C.grafite : null; if (y <= 5) return roupa; return y <= 7 && Math.abs(x - px) <= 1 ? (y === 7 ? C.grafite : pele) : null; };
const vitrine = (e) => (x, y, z) => {
  const horario = e >= 1, fotos = e >= 2, servicos = e >= 3, respostas = e >= 4, site = e >= 5;
  if (y === 0) { if (Math.abs(x) > 16 || z < -9 || z > 13) return null; if (z > 10) return (x + 64) % 6 < 3 && z === 12 ? C.papel : '#3A3D4A'; if (Math.abs(x) >= 13 && z < 2) return site ? C.folha : '#6E7A6A'; return (Math.floor((x + 64) / 4) + Math.floor((z + 64) / 4)) % 2 ? '#C9CCD6' : '#B7BAC6'; }
  // Endereço: o marcador na calçada
  if (horario && x <= -9 && z >= 6) {
    const cx = x + 13, cy = y - 9, d = Math.hypot(cx, cy);
    if (z >= 7 && z <= 9 && (d < 3.6 || (y < 8 && Math.abs(cx) < (y - 0.4) * 0.42))) return d < 1.6 ? C.branco : luz('#FF4D00', 1.9);
  }
  // Serviços: o cavalete
  if (servicos && x >= -5 && x <= 0 && z >= 7 && z <= 9 && y <= 7) { const f = 9 - Math.floor((y - 1) / 3); if (z === f) return y > 1 && y < 7 && x > -5 && x < 0 ? (y % 2 === 0 ? C.papel : C.chumbo) : C.madeira; }
  if (site) { const p = PESSOA(x, y, z, 11, 9, C.azul, '#C98A5E') || PESSOA(x, y, z, 14, 6, C.vermelho, '#7A4B30'); if (p) return p; }
  if (fotos && !site) { const p = PESSOA(x, y, z, 11, 9, C.azul, '#C98A5E'); if (p) return p; }
  // Árvore: seca, depois verde
  if (Math.abs(x - 14) <= 0 && Math.abs(z + 2) <= 0 && y <= 7) return C.madeira;
  if (respostas && Math.hypot((x - 14) / 2.8, (y - 10) / 4, (z + 2) / 3) < 1) return ruido(x, y, z) > 0.5 ? C.mata : C.verde;
  if (!respostas && y >= 6 && y <= 10 && z === -2 && (x - 14 === y - 7 || 14 - x === y - 7) && Math.abs(x - 14) <= 2) return C.madeira;
  // Respostas: a pergunta e a resposta, em balões
  if (respostas && z >= -2 && z <= 0) {
    if (Math.abs(x - 6) <= 5 && Math.abs(y - 24) <= 2 && !(Math.abs(x - 6) === 5 && Math.abs(y - 24) === 2)) return z === 0 && y === 24 && (x - 6) % 2 === 0 && Math.abs(x - 6) <= 2 ? C.cinza : C.branco;
    if (y === 21 && x === 2) return C.branco;
    if (Math.abs(x - 10) <= 5 && Math.abs(y - 18.5) <= 1.5) return z === 0 && x === 13 && y === 18 ? C.branco : luz('#20C45A', 1.4);
  }
  // Letreiro: o site ligado à ficha
  if (z >= 0 && z <= 1 && x >= -12 && x <= 4 && y >= 17 && y <= 23) {
    if (site) return z === 1 && letreiro('LOJA', x + 11, y - 18) ? luz('#FFE9B0', 4.5) : z === 1 ? C.laranja : C.grafite;
    if (z === 0 && (x === -9 || x === 1) && y <= 20) return C.cinza;
    if (z === 0 && y === 19 && x > -9 && x < 1) return C.cinza;
  }
  // Toldo
  if (z >= 4 && z <= 7 && Math.abs(x) <= 11 && y === 12 - Math.floor((z - 4) / 2)) return servicos ? (Math.floor((x + 66) / 3) % 2 ? C.laranja : C.branco) : (Math.floor((x + 66) / 3) % 2 ? '#7B8090' : '#8E93A3');
  if (z === 7 && Math.abs(x) <= 11 && y === 10) return servicos ? (Math.floor((x + 66) / 3) % 2 ? C.laranja : C.branco) : (Math.floor((x + 66) / 3) % 2 ? '#7B8090' : null);
  // Corpo da loja
  if (Math.abs(x) <= 11 && z >= -7 && z <= 3 && y <= 16) {
    if (y >= 15) return Math.abs(x) === 11 || z === 3 || z === -7 ? (servicos ? C.azul : '#6A6F80') : y === 15 ? '#8D91A0' : null;
    if (z === 3) {
      if (x >= 4 && x <= 9 && y <= 8) { // porta
        if (!horario) return y % 2 ? '#555A69' : '#6A6F80';
        if (x === 4 || x === 9 || y === 8) return C.chumbo;
        return y >= 5 && y <= 6 && x >= 6 && x <= 7 ? luz('#7DFF9B', 3) : luz('#FFB84D', 2.2);
      }
      if (x >= -9 && x <= 1 && y >= 3 && y <= 8) { // janela
        if (x === -9 || x === 1 || y === 3 || y === 8) return servicos ? C.papel : '#5A5F6E';
        if (!fotos) return '#23262F';
        const k = Math.floor((x + 8) / 3), dx = (x + 8) % 3; return dx < 2 && y <= 6 - (k % 2) ? [luz('#FF6A3D', 1.8), luz('#5AA0FF', 1.8), luz('#7BE07F', 1.8)][k] : luz('#FFC765', 2.6);
      }
    }
    if (y <= 2) return servicos ? C.azul : '#666B7B';
    return servicos ? C.papel : ruido(x, y, z) > 0.86 ? '#7F8493' : '#959AA9';
  }
  return null;
};

const FAMILIAS = {
  pagar: (v) => [0, 1, 2, 3].map(janela(CORES_AJUSTE[v] ?? CORES_AJUSTE.azul)),
  vitrine: () => [0, 1, 2, 3, 4, 5].map(vitrine),
};

// nome = "familia" ou "familia:variação". Devolve a lista de etapas já no formato do motor.
export function familia(nome, MAX) {
  const [f, v] = nome.split(':'), pintas = FAMILIAS[f](v), LIM = 18;
  const min = [99, 0, 99], max = [-99, -99, -99];
  for (const p of pintas) for (let x = -LIM; x <= LIM; x++) for (let y = 0; y <= 40; y++) for (let z = -LIM; z <= LIM; z++) if (p(x, y, z)) [x, y, z].forEach((q, i) => { min[i] = Math.min(min[i], q); max[i] = Math.max(max[i], q); });
  const ms = pintas.map((p) => montar(p, LIM, [min, max])), lugares = new Map();
  ms.forEach((m) => m.v.forEach((q) => { if (!lugares.has(q.id)) lugares.set(q.id, q); }));
  const ordem = [...lugares.values()].sort((a, b) => a.p[1] - b.p[1]);
  if (ordem.length > MAX) console.warn('Cubos demais em', nome, ordem.length);
  return ms.map((m) => {
    const d = new Float32Array(MAX * 13), tem = new Map(m.v.map((q) => [q.id, q]));
    for (let i = 0; i < MAX; i++) {
      const l = ordem[i % ordem.length], q = i < ordem.length ? tem.get(l.id) : null, r = q ?? l;
      d.set([r.p[0], r.p[1] + (q || i >= ordem.length ? 0 : 7), r.p[2], q ? 1 : 0, ...r.c, ...r.ao], i * 13);
    }
    return { d, n: ordem.length, alt: m.alt, larg: m.larg, prof: m.prof };
  });
}
