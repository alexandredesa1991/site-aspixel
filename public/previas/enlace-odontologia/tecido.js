/* Tecido: cada pedaço da fita é calculado ponto a ponto (fio, relevo, luz e sombra) no tamanho exato da tela. */
window.Tecido = (function () {
  'use strict';
  const COR = { h: [38, 52, 138], v: [238, 104, 84], l: [250, 240, 222] }, FIO = { h: [222, 206, 180], v: [255, 218, 196], l: [238, 104, 84] };
  const suave = function (a, b, x) { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
  const rnd = function (n) { const s = Math.sin(n * 127.1 + 11.7) * 43758.5453; return s - Math.floor(s); };
  const F = 0.955; // largura da fita dentro da casa

  // Devolve a cor de um ponto da fita. s: ao longo (0 a 1 na casa), t: atravessado (-1 a 1), onda: 1 passa por cima, -1 por baixo, 0 reta
  function ponto(d, s, t, onda, px, py, semente, fio) {
    const cor = COR[d], at = Math.abs(t);
    const i = Math.floor(px / fio), j = Math.floor(py / fio);
    const fx = px / fio - i - 0.5, fy = py / fio - j - 0.5, cima = (i + j) & 1;
    // fio de linho: cada fio tem espessura e tom próprios
    const tom = (cima ? rnd(i + semente * 7) : rnd(j * 3 + 91 + semente * 13)) - 0.5;
    const rolo = cima ? 1 - fx * fx * 2.6 : 1 - fy * fy * 2.6;
    let l = 0.8 + rolo * 0.2 + tom * 0.13;
    // relevo: borda arredondada e a onda de passar por cima e por baixo
    const borda = Math.pow(at, 9), ladoLuz = t < 0 ? 1 : -1;
    l *= 1 + ladoLuz * borda * 0.3 - Math.pow(at, 22) * 0.35;
    if (onda > 0) {
      const inc = Math.cos(s * Math.PI);                 // sobe de um lado, desce do outro
      l *= 0.93 + 0.17 * Math.sin(s * Math.PI) + 0.1 * inc;
      l *= 1 - 0.42 * (1 - suave(0, 0.17, s)) - 0.5 * (1 - suave(0, 0.2, 1 - s));
      l += 0.1 * Math.exp(-Math.pow((s - 0.36) / 0.16, 2)) * (1 - at * at * 0.5);
    }
    // vivo claro perto das duas bordas
    const vivo = at > 0.8 && at < 0.845 ? 0.72 : 0;
    const c = FIO[d];
    return [(cor[0] * (1 - vivo) + c[0] * vivo) * l, (cor[1] * (1 - vivo) + c[1] * vivo) * l, (cor[2] * (1 - vivo) + c[2] * vivo) * l];
  }

  function folha(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }

  // Casa cruzada: a fita "d" por cima, a outra aparece só nas frestas, na sombra.
  function casa(P, d, semente, fio, outra) {
    const c = folha(P, P), x = c.getContext('2d'), im = x.createImageData(P, P), a = im.data;
    const o = d === 'h' ? (outra || 'v') : 'h', hz = d === 'h';
    for (let y = 0; y < P; y++) for (let q = 0; q < P; q++) {
      const u = (q + 0.5) / P, v = (y + 0.5) / P, k = (y * P + q) * 4;
      const s = hz ? u : v, t = ((hz ? v : u) * 2 - 1) / F;
      let r, al = 255;
      if (Math.abs(t) <= 1) r = ponto(d, s, t, 1, q, y, semente, fio);
      else {
        const s2 = hz ? v : u, t2 = ((hz ? u : v) * 2 - 1) / F;
        if (Math.abs(t2) > 1) { r = [20, 18, 40]; al = 150; }
        else { r = ponto(o, s2, t2, 0, q, y, semente + 3, fio); const e = 0.34; r = [r[0] * e, r[1] * e, r[2] * e]; }
      }
      a[k] = r[0]; a[k + 1] = r[1]; a[k + 2] = r[2]; a[k + 3] = al;
    }
    x.putImageData(im, 0, 0); return c;
  }

  // Fita solta, com sombra própria no pano de fundo (folga "g" dos dois lados)
  function solta(P, d, semente, fio) {
    const g = Math.round(P * 0.16), W = d === 'h' ? P : P + 2 * g, H = d === 'h' ? P + 2 * g : P;
    const c = folha(W, H), x = c.getContext('2d'), im = x.createImageData(W, H), a = im.data;
    for (let y = 0; y < H; y++) for (let q = 0; q < W; q++) {
      const k = (y * W + q) * 4, s = d === 'h' ? q / P : y / P, t = (((d === 'h' ? y : q) - g + 0.5) / P * 2 - 1) / F;
      if (Math.abs(t) <= 1) { const r = ponto(d, s, t, 0, q, y, semente, fio); a[k] = r[0]; a[k + 1] = r[1]; a[k + 2] = r[2]; a[k + 3] = 255; }
      else {
        const lon = (Math.abs(t) - 1) * P / 2 / g, forte = t > 0 ? 0.44 : 0.16;
        a[k] = 38; a[k + 1] = 26; a[k + 2] = 40; a[k + 3] = 255 * forte * Math.pow(Math.max(0, 1 - lon), 2);
      }
    }
    x.putImageData(im, 0, 0); c.folga = g; return c;
  }

  function montar(P, fio) {
    P = Math.round(P);
    // cruz[qual por cima][tipo da vertical][variação]
    const j = { P: P, cruz: { h: { v: [], l: [] }, v: { v: [], l: [] } }, solta: { h: [], v: [], l: [] } };
    for (let n = 0; n < 2; n++) {
      ['v', 'l'].forEach(function (c, i) { j.cruz.h[c].push(casa(P, 'h', n + 1, fio, c)); j.cruz.v[c].push(casa(P, c, n + 5 + i * 9, fio)); });
      j.solta.h.push(solta(P, 'h', n + 1, fio)); j.solta.v.push(solta(P, 'v', n + 5, fio)); j.solta.l.push(solta(P, 'l', n + 14, fio));
    }
    return j;
  }
  return { montar: montar, solta: solta, casa: casa };
})();
