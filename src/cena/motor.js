// Desenha milhares de cubos com luz, sombra e cantos escurecidos. WebGL 2 puro, sem biblioteca.
import { modelo } from './modelos.js';
import { familia } from './familias.js';

/* ---------- Contas de matriz (colunas) ---------- */
const mul = (a, b) => { const o = new Float32Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) o[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3]; return o; };
const persp = (f, asp, n, fr) => { const t = 1 / Math.tan(f / 2); return new Float32Array([t / asp, 0, 0, 0, 0, t, 0, 0, 0, 0, (fr + n) / (n - fr), -1, 0, 0, (2 * fr * n) / (n - fr), 0]); };
const orto = (s, n, f) => new Float32Array([1 / s, 0, 0, 0, 0, 1 / s, 0, 0, 0, 0, -2 / (f - n), 0, 0, 0, -(f + n) / (f - n), 1]);
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cruz = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const uni = (a) => { const l = Math.hypot(...a) || 1; return a.map((v) => v / l); };
const olhar = (e, c) => { const z = uni(sub(e, c)), x = uni(cruz([0, 1, 0], z)), y = cruz(z, x); return { m: new Float32Array([x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, -dot(x, e), -dot(y, e), -dot(z, e), 1]), x, y, z }; };
const linear = (h) => [1, 3, 5].map((i) => (parseInt(h.slice(i, i + 2), 16) / 255) ** 2.2);

/* ---------- Cubo com quinas chanfradas ---------- */
function cubo(b = 0.075) {
  const p = [], n = [], h = 0.5, i = h - b;
  const tri = (q, nn) => { const u = cruz(sub(q[1], q[0]), sub(q[2], q[0])); const k = dot(u, nn) < 0 ? [q[0], q[2], q[1]] : q; k.forEach((v) => { p.push(...v); n.push(...nn); }); };
  const quad = (a, c, d, e, nn) => { tri([a, c, d], nn); tri([a, d, e], nn); };
  const eixo = (e, v, o) => { const r = [0, 0, 0]; r[e] = v; r[(e + 1) % 3] = o[0]; r[(e + 2) % 3] = o[1]; return r; };
  for (let e = 0; e < 3; e++) for (const s of [-1, 1]) {
    const nn = [0, 0, 0]; nn[e] = s;
    quad(eixo(e, s * h, [-i, -i]), eixo(e, s * h, [i, -i]), eixo(e, s * h, [i, i]), eixo(e, s * h, [-i, i]), nn);
  }
  for (let e = 0; e < 3; e++) for (const s of [-1, 1]) for (const t of [-1, 1]) {
    const nn = [0, 0, 0]; nn[(e + 1) % 3] = s; nn[(e + 2) % 3] = t; const u = uni(nn);
    quad(eixo(e, -i, [s * h, t * i]), eixo(e, i, [s * h, t * i]), eixo(e, i, [s * i, t * h]), eixo(e, -i, [s * i, t * h]), u);
  }
  for (const a of [-1, 1]) for (const c of [-1, 1]) for (const d of [-1, 1]) tri([[a * h, c * i, d * i], [a * i, c * h, d * i], [a * i, c * i, d * h]], uni([a, c, d]));
  return { p: new Float32Array(p), n: new Float32Array(n), q: p.length / 3 };
}

const VERT = `#version 300 es
precision highp float;
layout(location=0) in vec3 aP; layout(location=1) in vec3 aN;
layout(location=2) in vec4 pA; layout(location=3) in vec3 cA; layout(location=4) in vec3 oA; layout(location=5) in vec3 uA;
layout(location=6) in vec4 pB; layout(location=7) in vec3 cB; layout(location=8) in vec3 oB; layout(location=9) in vec3 uB;
layout(location=10) in float rnd;
uniform mat4 uVP; uniform float uT, uSA, uSB, uYA, uYB, uEsp; uniform vec3 uRO, uRD; uniform float uDedo; uniform vec2 uNdc;
out vec3 vN, vC, vW, vL; out vec3 vO, vU; out float vM;
mat3 ry(float a){ float c=cos(a), s=sin(a); return mat3(c,0.,-s, 0.,1.,0., s,0.,c); }
void main(){
  float alvo = clamp(pB.y*uSB/24., 0., 1.);
  float atraso = mix(alvo, rnd, .42);
  float e = clamp(uT*1.75 - atraso*.75, 0., 1.);
  float s = e*e*(3.-2.*e);
  // Cubo que não muda de lugar fica quieto: só o que é novo se mexe
  float m = sin(3.14159*s)*smoothstep(.02, .2, distance(pA.xyz*uSA, pB.xyz*uSB)+abs(pA.w*uSA-pB.w*uSB));
  vec3 a = ry(uYA)*(pA.xyz*uSA), b = ry(uYB)*(pB.xyz*uSB);
  vec3 c = mix(a, b, s);
  float g = rnd*6.2831;
  c = ry(m*(.55+.5*rnd))*c;
  c += m*uEsp*(vec3(cos(g), .55+.7*fract(rnd*7.3), sin(g))*(3.+6.*fract(rnd*13.7)));
  float t = mix(pA.w*uSA, pB.w*uSB, s) * (1. - .22*m);
  // O dedo ou o mouse levanta os cubos por onde passa
  vec3 w = c - uRO; float d = length(cross(w, uRD)); float k = uDedo*exp(-d*d/9.)*(1.-m);
  vec3 fora = normalize(vec3(c.x, (c.y-10.)*.6, c.z)+vec3(.0001));
  c += fora*k*2.6*(.5+rnd); t *= 1.-.12*k;
  float gi = mix(uYA, uYB, s) + 6.2831*s*step(.02, m)*(rnd > .5 ? 1. : -1.);
  mat3 R = ry(gi);
  float tb = m*2.4*(rnd-.5); mat3 X = mat3(1.,0.,0., 0.,cos(tb),sin(tb), 0.,-sin(tb),cos(tb));
  vec3 q = R*X*(aP*t) + c;
  vN = R*X*aN; vL = aN; vC = mix(cA, cB, s); vW = q; vM = m;
  vO = mix(oA, oB, step(.5, s)); vU = mix(uA, uB, step(.5, s));
  gl_Position = uVP*vec4(q, 1.); gl_Position.xy += uNdc*gl_Position.w;
}`;

const SOMBRA = `
uniform highp sampler2DShadow uMapa; uniform mat4 uLuzVP;
float luz(vec3 w, float raio, int n, float vies){
  vec3 q = (uLuzVP*vec4(w,1.)).xyz*.5+.5; if(q.x<0.||q.x>1.||q.y<0.||q.y>1.) return 1.;
  float a = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898,78.233)))*43758.5453)*6.2831, s=0.;
  for(int i=0;i<n;i++){ float r=sqrt((float(i)+.5)/float(n)), t=float(i)*2.39996+a; s+=texture(uMapa, vec3(q.xy+vec2(cos(t),sin(t))*r*raio, q.z-vies)); }
  return s/float(n);
}`;

const FRAG = `#version 300 es
precision highp float; precision highp int;
in vec3 vN, vC, vW, vL, vO, vU; in float vM; out vec4 cor;
uniform vec3 uL, uOlho, uFundo; uniform float uDia; ${SOMBRA}
void main(){
  // Cor acima de 1 é luz acesa
  float forte = max(vC.r, max(vC.g, vC.b)), acesa = smoothstep(1., 3., forte); vec3 tinta = vC/max(1., forte);
  vec3 n = normalize(vN), v = normalize(uOlho-vW), l = normalize(vL);
  vec3 p = max(l,0.), q = max(-l,0.); p*=p; q*=q;
  float ao = mix(dot(p,vO)+dot(q,vU), 1., vM); ao = .28+.72*ao;
  float nl = max(dot(n,uL),0.);
  float s = nl>0. ? luz(vW+n*.35, .0035, 6, .0012) : 0.;
  float chao = smoothstep(0., 7., vW.y);
  vec3 ceu = mix(uFundo*.62*mix(.55,1.,chao), vec3(1.0,1.02,1.08), n.y*.5+.5);
  vec3 dif = mix(vec3(.30,.38,.66), vec3(1.0,.95,.88)*2.05, uDia)*nl*s + ceu*mix(vec3(.24,.28,.44), vec3(.86), uDia)*ao;
  vec3 h = normalize(uL+v); float sp = pow(max(dot(n,h),0.),42.)*.32*s*mix(.25,1.,uDia);
  float fr = pow(1.-max(dot(n,v),0.),4.)*.16*ao*mix(.35,1.,uDia);
  vec3 c = tinta*dif*.68 + sp + fr*ceu + tinta*acesa*1.15;
  c = c*(1.+c*.11)/(1.+c*.36);
  cor = vec4(pow(clamp(c,0.,1.), vec3(1./2.2)), 1.);
}`;

const CHAO_V = `#version 300 es
precision highp float; layout(location=0) in vec2 aP; uniform mat4 uVP; uniform vec2 uNdc; out vec3 vW;
void main(){ vW=vec3(aP.x*70.,0.,aP.y*70.); gl_Position=uVP*vec4(vW,1.); gl_Position.xy+=uNdc*gl_Position.w; }`;
const CHAO_F = `#version 300 es
precision highp float; precision highp int; in vec3 vW; out vec4 cor; uniform float uForca; uniform vec2 uPe; uniform vec3 uTinta; ${SOMBRA}
void main(){
  float s = 1.-luz(vW, .026, 20, .0005);
  float perto = 1.-luz(vW, .007, 8, .0005);
  float pe = exp(-dot(vW.xz/uPe, vW.xz/uPe)*1.1);
  float a = (s*.34+perto*.16)*uForca + pe*.2*uForca;
  a *= smoothstep(66., 24., length(vW.xz));
  cor = vec4(uTinta*a, a);
}`;

export function criarMotor(canvas, { nitidez = 2, sombra = 1536, max: MAX = 2600 } = {}) {
  const gl = canvas.getContext('webgl2', { alpha: true, antialias: true, premultipliedAlpha: true, powerPreference: 'high-performance', preserveDrawingBuffer: false });
  if (!gl) return null;
  const prog = (v, f) => {
    const p = gl.createProgram();
    for (const [t, s] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) {
      const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o);
      if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o));
      gl.attachShader(p, o);
    }
    gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
    const u = {}; for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) { const a = gl.getActiveUniform(p, i); u[a.name] = gl.getUniformLocation(p, a.name); }
    return { p, u };
  };
  const cubos = prog(VERT, FRAG), fundo = prog(VERT, '#version 300 es\nprecision mediump float; void main(){}'), chao = prog(CHAO_V, CHAO_F);

  const g = cubo(), CAMPOS = 13;
  const vao = gl.createVertexArray(); gl.bindVertexArray(vao);
  const buf = (d, uso = gl.STATIC_DRAW) => { const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, d, uso); return b; };
  const attr = (l, n, passo = 0, ini = 0, div = 0) => { gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, n, gl.FLOAT, false, passo, ini); gl.vertexAttribDivisor(l, div); };
  buf(g.p); attr(0, 3); buf(g.n); attr(1, 3);
  const lado = [0, 1].map((i) => { const b = buf(MAX * CAMPOS * 4, gl.DYNAMIC_DRAW); [[4, 0], [3, 16], [3, 28], [3, 40]].forEach(([n, o], j) => attr(2 + i * 4 + j, n, CAMPOS * 4, o, 1)); return b; });
  const sorte = new Float32Array(MAX).map((_, i) => { const s = Math.sin(i * 91.7) * 43758.5; return s - Math.floor(s); });
  buf(sorte); attr(10, 1, 0, 0, 1);
  const vaoChao = gl.createVertexArray(); gl.bindVertexArray(vaoChao); buf(new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1])); attr(0, 2); gl.bindVertexArray(null);

  const mapa = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, mapa);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.DEPTH_COMPONENT24, sombra, sombra, 0, gl.DEPTH_COMPONENT, gl.UNSIGNED_INT, null);
  for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE], [gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
  const quadro = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, quadro); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, mapa, 0); gl.drawBuffers([gl.NONE]); gl.readBuffer(gl.NONE); gl.bindFramebuffer(gl.FRAMEBUFFER, null);

  const formas = new Map();
  const receber = (fam, l) => l.forEach((m, i) => formas.set(`${fam}#${i}`, { ...m, esc: 24 / Math.max(m.alt, m.larg * 0.86) }));
  function forma(nome) {
    if (formas.has(nome)) return formas.get(nome);
    if (nome.includes('#')) {
      const [fam] = nome.split('#');
      receber(fam, familia(fam, MAX));
      return formas.get(nome);
    }
    const m = modelo(nome), d = new Float32Array(MAX * CAMPOS), n = m.v.length;
    for (let i = 0; i < MAX; i++) {
      // Sobram cubos: eles esperam escondidos dentro de outro, com tamanho zero
      const j = Math.floor((i * n) / MAX), extra = i > 0 && Math.floor(((i - 1) * n) / MAX) === j, q = m.v[Math.min(n - 1, j)];
      d.set([...q.p, extra ? 0 : 1, ...q.c, q.ao[0], q.ao[1], q.ao[2], q.ao[3], q.ao[4], q.ao[5]], i * CAMPOS);
    }
    const f = { d, n, alt: m.alt, larg: m.larg, prof: m.prof, esc: 24 / Math.max(m.alt, m.larg * 0.86) };
    formas.set(nome, f); return f;
  }
  const atual = [null, null];
  const usar = (i, nome) => { if (atual[i] === nome) return; atual[i] = nome; gl.bindBuffer(gl.ARRAY_BUFFER, lado[i]); gl.bufferSubData(gl.ARRAY_BUFFER, 0, forma(nome).d); };

  const L = uni([0.55, 1.0, 0.72]), vistaLuz = olhar([L[0] * 60 + 0, L[1] * 60 + 9, L[2] * 60], [0, 9, 0]), luzVP = mul(orto(31, 5, 130), vistaLuz.m);
  let W = 0, H = 0, dpr = 1, fator = 1;
  const medir = () => {
    dpr = Math.min(devicePixelRatio || 1, nitidez) * fator;
    const w = Math.round(canvas.clientWidth * dpr), h = Math.round(canvas.clientHeight * dpr);
    if (w !== W || h !== H) { W = canvas.width = w; H = canvas.height = h; }
  };

  // e = { a, b, t, giroA, giroB, caixa:{x,y,w,h} em fração da tela, alto, ponteiro, fundo, tinta, sombra }
  function desenhar(e) {
    medir(); if (!W || !H) return;
    usar(0, e.a); usar(1, e.b);
    const fa = forma(e.a), fb = forma(e.b), F = 0.36, asp = W / H;
    const mix = (p, q) => p + (q - p) * e.t;
    const alt = mix(fa.alt * fa.esc, fb.alt * fb.esc), larg = mix(Math.hypot(fa.larg, fa.prof * 0.55) * fa.esc, Math.hypot(fb.larg, fb.prof * 0.55) * fb.esc);
    const dist = Math.max((alt * 1.12) / e.caixa.h, larg / (e.caixa.w * asp)) / (2 * Math.tan(F / 2)) + 8;
    const el = e.alto, olho = [0, alt * 0.48 + Math.sin(el) * dist, Math.cos(el) * dist];
    const cam = olhar(olho, [0, alt * 0.48, 0]), P = persp(F, asp, 10, 600), VP = mul(P, cam.m);
    const ndc = [(e.caixa.x + e.caixa.w / 2) * 2 - 1, 1 - (e.caixa.y + e.caixa.h / 2) * 2];
    let ro = [0, 0, 0], rd = [0, 0, 1], dedo = 0;
    if (e.ponteiro && e.ponteiro.f > 0.002) {
      const px = e.ponteiro.x * 2 - 1 - ndc[0], py = 1 - e.ponteiro.y * 2 - ndc[1], t = Math.tan(F / 2);
      ro = olho; rd = uni([0, 1, 2].map((i) => cam.x[i] * px * t * asp + cam.y[i] * py * t - cam.z[i])); dedo = e.ponteiro.f;
    }
    const comuns = (p) => {
      const u = p.u; gl.useProgram(p.p);
      gl.uniform1f(u.uT, e.t); gl.uniform1f(u.uSA, fa.esc); gl.uniform1f(u.uSB, fb.esc); gl.uniform1f(u.uYA, e.giroA); gl.uniform1f(u.uYB, e.giroB); gl.uniform1f(u.uEsp, e.espalha ?? 1);
      gl.uniform3fv(u.uRO, ro); gl.uniform3fv(u.uRD, rd); gl.uniform1f(u.uDedo, dedo);
    };
    gl.enable(gl.DEPTH_TEST); gl.enable(gl.CULL_FACE); gl.bindVertexArray(vao); gl.disable(gl.BLEND);
    // 1. O que a luz enxerga
    gl.bindFramebuffer(gl.FRAMEBUFFER, quadro); gl.viewport(0, 0, sombra, sombra); gl.clear(gl.DEPTH_BUFFER_BIT);
    comuns(fundo); gl.uniformMatrix4fv(fundo.u.uVP, false, luzVP); gl.uniform2f(fundo.u.uNdc, 0, 0); gl.drawArraysInstanced(gl.TRIANGLES, 0, g.q, MAX);
    // 2. Os cubos
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, W, H); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, mapa);
    comuns(cubos); const u = cubos.u;
    gl.uniformMatrix4fv(u.uVP, false, VP); gl.uniform2fv(u.uNdc, ndc); gl.uniform1i(u.uMapa, 0); gl.uniformMatrix4fv(u.uLuzVP, false, luzVP);
    gl.uniform3fv(u.uL, L); gl.uniform3fv(u.uOlho, olho); gl.uniform3fv(u.uFundo, e.fundo); gl.uniform1f(u.uDia, e.dia ?? 1);
    gl.drawArraysInstanced(gl.TRIANGLES, 0, g.q, MAX);
    // 3. A sombra no chão, transparente, para cair sobre qualquer cor de página
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false); gl.disable(gl.CULL_FACE);
    gl.useProgram(chao.p); const c = chao.u; gl.uniformMatrix4fv(c.uVP, false, VP); gl.uniform2fv(c.uNdc, ndc); gl.uniform1i(c.uMapa, 0); gl.uniformMatrix4fv(c.uLuzVP, false, luzVP);
    gl.uniform1f(c.uForca, e.sombra ?? 1); gl.uniform3fv(c.uTinta, e.tinta ?? [0.1, 0.02, 0]);
    gl.uniform2f(c.uPe, mix(fa.larg * fa.esc, fb.larg * fb.esc) * 0.52, mix(fa.prof * fa.esc, fb.prof * fb.esc) * 0.62);
    gl.bindVertexArray(vaoChao); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); gl.depthMask(true); gl.bindVertexArray(null);
  }
  return { desenhar, forma, receber, tem: (nome) => formas.has(nome), linear, reduzir() { fator = Math.max(0.55, fator * 0.8); }, get fator() { return fator; }, gl };
}
export { linear };
export { OFICIOS, guardar } from "./modelos.js";
