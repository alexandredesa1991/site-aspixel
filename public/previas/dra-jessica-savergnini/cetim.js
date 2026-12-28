/* Cetim: movimento simulado antes e guardado em assets/cetim.bin; dobras, brilho e trama calculados ao vivo */
window.Cetim = function (tela, dados, op) {
  'use strict';
  const nx = 75, ny = 94, fr = 48, S = 2, NX = (nx - 1) * S + 1, NY = (ny - 1) * S + 1, n = nx * ny, N = NX * NY;
  const gl = tela.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: true, powerPreference: 'high-performance' }); if (!gl) return null;
  const T = n * fr * 3, D = new Float32Array(T); { const v = new Int32Array(T); for (let i = 0; i < T; i++) { const z = (dados[i] << 8) | dados[T + i]; v[i] = (z >>> 1) ^ -(z & 1); } for (let c = 0; c < 3; c++) { let o = c * fr * n; for (let q = 1; q < n; q++) v[o + q] += v[o + q - 1]; for (let q = n; q < fr * n; q++) v[o + q] += v[o + q - n]; } for (let i = 0; i < T; i++) D[i] = v[i] / 2000; }
  const VS = `#version 300 es
  in vec3 p; in vec3 nn; in vec3 tt; in vec2 uv; in float ao; uniform vec2 esc; uniform vec2 des; out vec3 vN, vT, vP; out vec2 vU; out float vA;
  void main(){ vN=nn; vT=tt; vU=uv; vA=ao; vP=p; float w=1.-p.z*.14; gl_Position=vec4((p.x*esc.x+des.x)/w,(p.y*esc.y+des.y)/w,-p.z*.3,1.); }`;
  const FS = `#version 300 es
  precision highp float; in vec3 vN, vT, vP; in vec2 vU; in float vA; uniform vec2 luz; uniform float som; out vec4 c;
  float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
  float no(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
  float faixa(vec3 N,vec3 T,vec3 B,vec3 L,float a,float b){vec3 H=normalize(L+vec3(0,0,1));float n=max(dot(N,H),.02),x=dot(H,T)/a,y=dot(H,B)/b;return exp(-(x*x+y*y)/(n*n));}
  void main(){
    if(som>.5){ float e=min(min(vU.x,1.-vU.x),vU.y); c=vec4(0,0,0,.30*smoothstep(0.,.05,e)); return; }
    vec3 N=normalize(vN); if(N.z<0.)N=-N; vec3 T=normalize(vT-N*dot(vT,N)),B=cross(N,T);
    float fio=no(vU*vec2(900.,70.))*.6+no(vU*vec2(1900.,160.))*.4-.5; N=normalize(N+T*fio*.045);
    vec3 L1=normalize(vec3(-.55+luz.x*.5,.62+luz.y*.4,.62)),L2=normalize(vec3(.86+luz.x*.3,.10,.42)),L3=normalize(vec3(-.9,-.35,.35));
    float d1=max(dot(N,L1),0.),d2=max(dot(N,L2),0.),ao=clamp(vA,0.,1.);
    vec3 base=vec3(.004,.050,.44); vec3 k=base*(.10+1.05*pow(d1,1.5)+.28*d2)*mix(.25,1.,ao);
    float s1=faixa(N,T,B,L1,.42,.20),s2=faixa(N,T,B,L2,.34,.16),s3=faixa(N,T,B,L3,.30,.16),fin=faixa(N,T,B,L1,.17,.075);
    vec3 br=vec3(.035,.20,1.)*.62*s1+vec3(.04,.19,.90)*.40*s2+vec3(.02,.10,.62)*.35*s3+vec3(.50,.70,1.)*.36*fin; br*=(1.+fio*.5)*mix(.15,1.,ao);
    float fr=pow(1.-N.z,3.); k+=br+vec3(.03,.08,.30)*fr*ao;
    k=k/(1.+k*.35); k=pow(k,vec3(1./2.2)); k+=(h(gl_FragCoord.xy*.71)-.5)*.012; c=vec4(k,1.); }`;
  const sh = function (t, s) { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(x)); return x; };
  const pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); ['p', 'nn', 'tt', 'uv', 'ao'].forEach(function (a, i) { gl.bindAttribLocation(pr, i, a); }); gl.linkProgram(pr); gl.useProgram(pr);
  const U = {}; ['esc', 'des', 'luz', 'som'].forEach(function (u) { U[u] = gl.getUniformLocation(pr, u); });
  const G = new Float32Array(n * 3), M = new Float32Array(N * 10), uv = new Float32Array(N * 2), zb = new Float32Array(n), za = new Float32Array(n), C = new Float32Array(n);
  for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) { uv[(j * NX + i) * 2] = i / (NX - 1); uv[(j * NX + i) * 2 + 1] = j / (NY - 1); }
  const I = new Uint32Array((NX - 1) * (NY - 1) * 6); { let k = 0; for (let j = 0; j < NY - 1; j++) for (let i = 0; i < NX - 1; i++) { const a = j * NX + i; I.set([a, a + 1, a + NX, a + 1, a + NX + 1, a + NX], k); k += 6; } }
  const vb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferData(gl.ARRAY_BUFFER, M.byteLength, gl.DYNAMIC_DRAW);
  [[0, 3, 0], [1, 3, 12], [2, 3, 24], [4, 1, 36]].forEach(function (a) { gl.enableVertexAttribArray(a[0]); gl.vertexAttribPointer(a[0], a[1], gl.FLOAT, false, 40, a[2]); });
  const ub = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, ub); gl.bufferData(gl.ARRAY_BUFFER, uv, gl.STATIC_DRAW); gl.enableVertexAttribArray(3); gl.vertexAttribPointer(3, 2, gl.FLOAT, false, 0, 0);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, I, gl.STATIC_DRAW); gl.enable(gl.DEPTH_TEST); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.clearColor(0, 0, 0, 0);
  // curva suave que passa pelos pontos (tempo e malha)
  const h4 = function (a, b, c, d, t) { return b + .5 * t * (c - a + t * (2 * a - 5 * b + 4 * c - d + t * (3 * (b - c) + d - a))); };
  function malha(q, seg) {
    const f = Math.max(0, Math.min(fr - 1.001, q * (fr - 1))), a = f | 0, w = f - a, a0 = Math.max(0, a - 1), a2 = Math.min(fr - 1, a + 1), a3 = Math.min(fr - 1, a + 2);
    for (let c = 0; c < 3; c++) { const o = c * fr * n; for (let i = 0; i < n; i++) G[i * 3 + c] = h4(D[o + a0 * n + i], D[o + a * n + i], D[o + a2 * n + i], D[o + a3 * n + i], w); }
    // respiro leve, para o pano nunca parar de todo
    for (let i = 0; i < n; i++) { const x = G[i * 3], y = G[i * 3 + 1]; G[i * 3 + 2] += .016 * Math.sin(seg * .8 + x * 2.1 + y * 1.4) + .010 * Math.sin(seg * 1.27 - x * 3.4 + y * 2.2); za[i] = G[i * 3 + 2]; }
    // vale mais fundo que a vizinhança fica mais escuro
    const R = 5; for (let j = 0; j < ny; j++) { let s = 0, m = 0; const o = j * nx; for (let i = 0; i < R; i++) { s += za[o + i]; m++; } for (let i = 0; i < nx; i++) { if (i + R < nx) { s += za[o + i + R]; m++; } if (i - R - 1 >= 0) { s -= za[o + i - R - 1]; m--; } zb[o + i] = s / m; } }
    for (let i = 0; i < n; i++) C[i] = Math.max(0, Math.min(1, .74 + (za[i] - zb[i]) * 5.2));
    for (let j = 0; j < NY; j += S) for (let i = 0; i < NX; i++) { const o = (j * NX + i) * 10, J = (j / S) * nx, ii = i / S | 0; if (!(i % S)) { const g = (J + ii) * 3; M[o] = G[g]; M[o + 1] = G[g + 1]; M[o + 2] = G[g + 2]; M[o + 9] = C[J + ii]; } else { const g0 = (J + Math.max(0, ii - 1)) * 3, g1 = (J + ii) * 3, g2 = g1 + 3, g3 = (J + Math.min(nx - 1, ii + 2)) * 3; for (let c = 0; c < 3; c++) M[o + c] = (9 * (G[g1 + c] + G[g2 + c]) - G[g0 + c] - G[g3 + c]) / 16; M[o + 9] = (C[J + ii] + C[J + ii + 1]) / 2; } }
    const L = NX * 10; for (let j = 1; j < NY; j += S) { const o = j * L, b0 = Math.max(0, j - 3) * L, b1 = (j - 1) * L, b2 = (j + 1) * L, b3 = Math.min(NY - 1, j + 3) * L; for (let i = 0; i < NX; i++) { const z = i * 10; for (let c = 0; c < 3; c++) M[o + z + c] = (9 * (M[b1 + z + c] + M[b2 + z + c]) - M[b0 + z + c] - M[b3 + z + c]) / 16; M[o + z + 9] = (M[b1 + z + 9] + M[b2 + z + 9]) / 2; } }
    for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) { const o = (j * NX + i) * 10, l = i ? o - 10 : o, r = i < NX - 1 ? o + 10 : o, t = j ? o - L : o, b = j < NY - 1 ? o + L : o; const ax = M[r] - M[l], ay = M[r + 1] - M[l + 1], az = M[r + 2] - M[l + 2], bx = M[t] - M[b], by = M[t + 1] - M[b + 1], bz = M[t + 2] - M[b + 2]; let x = ay * bz - az * by, y = az * bx - ax * bz, z = ax * by - ay * bx; const m = 1 / (Math.sqrt(x * x + y * y + z * z) || 1); M[o + 3] = x * m; M[o + 4] = y * m; M[o + 5] = z * m; M[o + 6] = bx; M[o + 7] = by; M[o + 8] = bz; }
  }
  return {
    gl: gl,
    pinta: function (q, seg, lx, ly) {
      const W = tela.width, H = tela.height; gl.viewport(0, 0, W, H); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); if (q <= 0 || q >= 1) return; malha(q, seg);
      gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferSubData(gl.ARRAY_BUFFER, 0, M); const z = Math.max(1, (W / H) / 1.72), ex = H / W * z, ey = z;
      gl.uniform2f(U.luz, lx || 0, ly || 0);
      gl.uniform1f(U.som, 1); gl.uniform2f(U.esc, ex, ey); gl.depthMask(false); for (let i = 0; i < 3; i++) { gl.uniform2f(U.des, .012 * (i + 1) * H / W, -.018 * (i + 1) + (.0)); gl.uniform1f(U.som, 1); gl.disable(gl.DEPTH_TEST); gl.drawElements(gl.TRIANGLES, I.length, gl.UNSIGNED_INT, 0); } gl.enable(gl.DEPTH_TEST); gl.depthMask(true);
      gl.uniform1f(U.som, 0); gl.uniform2f(U.des, 0, 0); gl.drawElements(gl.TRIANGLES, I.length, gl.UNSIGNED_INT, 0);
    }
  };
};
