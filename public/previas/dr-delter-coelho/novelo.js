/* Novelo: um único fio, desenhado em WebGL2. Cada ponto do fio conhece dois lugares: a volta que ele dá
   no novelo (3D) e o trecho da estrada onde vai parar. "frente" diz até onde o fio já se soltou. */
(function () {
  'use strict';
  const VS = `#version 300 es
  precision highp float;
  layout(location=0) in vec3 kA; layout(location=1) in vec3 kB; layout(location=2) in vec2 pA; layout(location=3) in vec2 pB; layout(location=4) in vec4 m;
  uniform vec2 tela,C; uniform float R,frente,larg,som,comp,fio; uniform mat3 rot;
  out float v,L,k0,rr; out vec3 nb; out vec2 lado;
  const float J=.030;
  float solto(float s){ float x=clamp((frente-s)/J,0.,1.); return x*x*(3.-2.*x); }
  vec3 onde(vec3 K,vec2 P,float k){ vec3 b=rot*K*R; return mix(vec3(C+b.xy,b.z),vec3(P,-R*1.05-4.),k); }
  void main(){
    float k=solto(m.x); vec3 a=onde(kA,pA,k), b=onde(kB,pB,solto(m.x+m.w)); vec2 t=b.xy-a.xy; float n=length(t); t=n>1e-5?t/n:vec2(1.,0.);
    lado=vec2(-t.y,t.x); v=m.y; k0=k; rr=length(kA); nb=rot*normalize(kA); L=mix(m.z*R,m.x*comp,step(.5,k));
    float w=larg*mix(1.+.16*a.z/max(R,1.),fio,k)*(.30+.70*smoothstep(0.,.007,m.x)*smoothstep(1.,.993,m.x)); vec2 q=a.xy;
    if(som>0.){ float alt=mix((a.z+R)*.5+6.,5.,k); q+=vec2(.42,.62)*alt*.72+vec2(2.,4.); w=w*1.4+4.+alt*.16; }
    q+=lado*m.y*w; gl_Position=vec4(q.x/tela.x*2.-1.,1.-q.y/tela.y*2.,-a.z/3000.,1.);
  }`;
  const FS = `#version 300 es
  precision highp float; in float v,L,k0,rr; in vec3 nb; in vec2 lado; out vec4 o; uniform float som,fora,passo;
  float h(vec2 p){ return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5453); }
  float ruido(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }
  void main(){
    if(som>0.){ float a=1.-v*v; a=a*a*mix(.40,.36,k0); o=vec4(vec3(.10,.17,.27)*a,a); return; }
    vec3 l=normalize(vec3(-.50,-.66,.56));
    float torce=L/passo+v*.78, c=(fract(torce)-.5)*2., cabo=floor(torce);                 // três cabos torcidos
    float fibra=ruido(vec2(torce*9.,(L/passo-v*1.6)*1.4+cabo*7.))*.6+ruido(vec2(torce*23.,L/passo*2.+v*3.))*.4;
    vec2 ao2=lado*(v*.86)+vec2(-lado.y,lado.x)*c*.42; vec3 n=normalize(vec3(ao2+(fibra-.5)*.34*lado,.62));
    float dif=max(dot(n,l),0.), sulco=smoothstep(1.,.45,abs(c));
    float bola=mix(smoothstep(-.75,.85,dot(nb,l)),.80,k0);
    float funda=mix(smoothstep(.62,.99,rr/fora),1.,k0);
    vec3 som1=vec3(.44,.255,.05), meio=vec3(.86,.605,.13), claro=vec3(1.,.86,.50);
    vec3 cor=mix(som1,meio,smoothstep(.0,.60,dif*mix(.55,1.,sulco)+.12)); cor=mix(cor,claro,smoothstep(.55,1.05,dif)*sulco*.66);
    cor*=.80+.40*fibra; cor*=mix(.50,1.12,bola)*mix(vec3(.93,.95,1.08),vec3(1.),bola); cor=mix(cor*vec3(.34,.27,.27),cor,funda);
    cor*=mix(1.,.70,smoothstep(.66,1.,abs(v)));
    o=vec4(pow(cor,vec3(.92)),1.);
  }`;
  window.criarNovelo = function (canvas) {
    const gl = canvas.getContext('webgl2', { alpha: true, antialias: true, premultipliedAlpha: true, powerPreference: 'low-power' });
    if (!gl) return null;
    const P = gl.createProgram();
    try { [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, FS]].forEach(function (x) { const s = gl.createShader(x[0]); gl.shaderSource(s, x[1]); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); gl.attachShader(P, s); }); gl.linkProgram(P); } catch (e) { console.warn(e.message); return null; }
    const U = {}; ['tela', 'C', 'R', 'frente', 'larg', 'som', 'comp', 'fio', 'rot', 'fora', 'passo'].forEach(function (n) { U[n] = gl.getUniformLocation(P, n); });

    // o novelo: feixes de voltas quase paralelas, trocando de eixo, como quem enrola à mão
    const VOLTAS = 150, N = VOLTAS * 62;
    let sem = 23; const rnd = function () { sem = (sem * 16807) % 2147483647; return sem / 2147483647; };
    const un = function (a) { const n = Math.hypot(a[0], a[1], a[2]); return [a[0] / n, a[1] / n, a[2] / n]; };
    const vet = function (a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; };
    const eixos = []; for (let i = 0; i < 17; i++) { const z = rnd() * 1.5 - 0.75, f = i * 2.4 + rnd() * 0.8, r = Math.sqrt(1 - z * z); eixos.push([r * Math.cos(f), z, r * Math.sin(f) * 0.8]); }
    const raio = function (s) { return Math.pow(Math.max(0.0, 1 - s * 0.996), 0.40); };
    const K = new Float32Array((N + 2) * 3), Lk = new Float32Array(N + 2);
    let ref = [0, 1, 0];
    for (let i = 0; i < N + 2; i++) {
      const s = i / N, t = s * (eixos.length - 1.001), j = Math.min(eixos.length - 2, Math.floor(t)), f = t - j;
      const e = un([0, 1, 2].map(function (q) { return eixos[j][q] * (1 - f) + eixos[j + 1][q] * f; }));
      let u = vet(ref, e); if (Math.hypot(u[0], u[1], u[2]) < 0.05) u = vet([1, 0, 0], e); u = un(u); const w = vet(e, u); ref = un(vet(e, u));
      const th = s * VOLTAS * Math.PI * 2, baguncado = 1 - Math.min(1, s / 0.16);
      const r = raio(s) * (0.965 + 0.035 * Math.sin(th * 0.37 + 1) + 0.03 * Math.sin(th * 1.13)) * (1 + baguncado * (0.10 * Math.max(0, Math.sin(th * 0.21)) + 0.05 * Math.sin(th * 0.5)));
      const d = 0.20 * Math.sin(th * 0.083) + baguncado * 0.30 * Math.sin(th * 0.31 + 2), c = Math.cos(th), g = Math.sin(th), n = Math.sqrt(1 + d * d);
      for (let q = 0; q < 3; q++) K[i * 3 + q] = r * (u[q] * c + w[q] * g + e[q] * d) / n;
      if (i) Lk[i] = Lk[i - 1] + Math.hypot(K[i * 3] - K[i * 3 - 3], K[i * 3 + 1] - K[i * 3 - 2], K[i * 3 + 2] - K[i * 3 - 1]);
    }
    const F = 14, dados = new Float32Array((N + 1) * 2 * F), buf = gl.createBuffer();
    let W = 1, H = 1, esc = 1, comp = 1, pts = null, larg = 6;
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    [[0, 3, 0], [1, 3, 3], [2, 2, 6], [3, 2, 8], [4, 4, 10]].forEach(function (a) { gl.enableVertexAttribArray(a[0]); gl.vertexAttribPointer(a[0], a[1], gl.FLOAT, false, F * 4, a[2] * 4); });

    // caminho(s) devolve o ponto da estrada para s de 0 a 1
    function medir(w, h, linha, largura) {
      W = w; H = h; larg = largura; esc = Math.min(2, window.devicePixelRatio || 1, Math.sqrt(3.2e6 / (w * h))); esc = Math.max(1, esc);
      canvas.width = Math.round(w * esc); canvas.height = Math.round(h * esc);
      const ac = [0]; for (let i = 1; i < linha.length; i++) ac.push(ac[i - 1] + Math.hypot(linha[i][0] - linha[i - 1][0], linha[i][1] - linha[i - 1][1]));
      comp = ac[ac.length - 1]; let j = 0; pts = new Float32Array((N + 2) * 2);
      for (let i = 0; i < N + 2; i++) { const a = Math.min(1, i / N) * comp; while (j < ac.length - 2 && ac[j + 1] < a) j++; const f = (a - ac[j]) / Math.max(1e-6, ac[j + 1] - ac[j]) + (i > N ? 0.01 : 0); pts[i * 2] = linha[j][0] + (linha[j + 1][0] - linha[j][0]) * f; pts[i * 2 + 1] = linha[j][1] + (linha[j + 1][1] - linha[j][1]) * f; }
      for (let i = 0; i <= N; i++) for (let l = 0; l < 2; l++) { const o = (i * 2 + l) * F; for (let q = 0; q < 6; q++) dados[o + q] = K[i * 3 + q]; for (let q = 0; q < 4; q++) dados[o + 6 + q] = pts[i * 2 + q]; dados[o + 10] = i / N; dados[o + 11] = l ? 1 : -1; dados[o + 12] = Lk[i]; dados[o + 13] = 1 / N; }
      gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, dados, gl.STATIC_DRAW);
    }
    function ponto(s) { const i = Math.max(0, Math.min(N, Math.round(s * N))); return [pts[i * 2], pts[i * 2 + 1]]; }
    // frente: 0 = tudo enrolado, 1 = tudo solto
    function desenhar(frente, cx, cy, R, giro, incl) {
      const cy1 = Math.cos(giro), sy = Math.sin(giro), cx1 = Math.cos(incl), sx = Math.sin(incl);
      gl.viewport(0, 0, canvas.width, canvas.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.useProgram(P);
      gl.uniform2f(U.tela, W, H); gl.uniform2f(U.C, cx, cy); gl.uniform1f(U.R, R); gl.uniform1f(U.frente, frente * 1.031); gl.uniform1f(U.larg, larg); gl.uniform1f(U.comp, comp); gl.uniform1f(U.fio, 1.12); gl.uniform1f(U.fora, Math.max(0.05, raio(Math.min(0.999, frente)) * (1 - 0.1 * frente))); gl.uniform1f(U.passo, larg * 1.75);
      gl.uniformMatrix3fv(U.rot, false, [cy1, sx * sy, -cx1 * sy, 0, cx1, sx, sy, -sx * cy1, cx1 * cy1]);
      const n = (N + 1) * 2;
      gl.disable(gl.DEPTH_TEST); gl.enable(gl.BLEND); gl.blendEquation(gl.MAX); gl.blendFunc(gl.ONE, gl.ONE); gl.uniform1f(U.som, 1); gl.drawArrays(gl.TRIANGLE_STRIP, 0, n);
      gl.disable(gl.BLEND); gl.enable(gl.DEPTH_TEST); gl.uniform1f(U.som, 0); gl.drawArrays(gl.TRIANGLE_STRIP, 0, n);
    }
    return { medir: medir, desenhar: desenhar, ponto: ponto, raio: raio };
  };
})();
