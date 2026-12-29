/* Novelo: um único fio, desenhado em WebGL2. Cada ponto do fio conhece dois lugares: a volta que ele dá
   no novelo (3D) e o trecho da estrada onde vai parar. "frente" diz até onde o fio já se soltou. */
(function () {
  'use strict';
  const VS = `#version 300 es
  precision highp float;
  layout(location=0) in vec3 kA; layout(location=1) in vec3 kB; layout(location=2) in vec2 pA; layout(location=3) in vec2 pB; layout(location=4) in vec4 m;
  uniform vec2 tela,C; uniform vec3 cam; uniform float R,frente,larg,som,comp,fio; uniform mat3 rot;
  out float v,L,k0,rr; out vec3 nb; out vec2 lado;
  const float J=.030;
  float solto(float s){ float x=clamp((frente-s)/J,0.,1.); return x*x*(3.-2.*x); }
  vec3 onde(vec3 K,vec2 P,float k){ vec3 b=rot*K*R; return mix(vec3(C+b.xy,b.z),vec3(P,-R*1.05-4.),k); }
  void main(){
    float k=solto(m.x); vec3 a=onde(kA,pA,k), b=onde(kB,pB,solto(m.x+m.w)); vec2 t=b.xy-a.xy; float n=length(t); t=n>1e-5?t/n:vec2(1.,0.);
    lado=vec2(-t.y,t.x); v=m.y; k0=k; rr=length(kA); nb=rot*normalize(kA); L=mix(m.z*R,m.x*comp,step(.5,k));
    float w=larg*mix(1.+.16*a.z/max(R,1.),fio,k)*(.30+.70*smoothstep(0.,.007,m.x)*smoothstep(1.,.993,m.x)); vec2 q=a.xy;
    if(som>0.){ q+=vec2(.6,1.8); w=w*1.5+2.2; }
    if(som<0.) w=w*1.95+1.1;
    q+=lado*m.y*w; q=q*cam.x+cam.yz; gl_Position=vec4(q.x/tela.x*2.-1.,1.-q.y/tela.y*2.,-a.z/3000.,1.);
  }`;
  const FS = `#version 300 es
  precision highp float; in float v,L,k0,rr; in vec3 nb; in vec2 lado; out vec4 o; uniform float som,fora,passo,larg2;
  float h(vec2 p){ return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5453); }
  float ruido(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }
  void main(){
    if(som>0.){ float a=1.-v*v; a=a*a*.22*k0; o=vec4(vec3(.10,.17,.27)*a,a); return; }
    vec3 l=normalize(vec3(-.50,-.66,.56));
    if(som<0.){ // penugem: pelinhos soltos dos dois lados, é o que faz o fio parecer lã
      float av=abs(v), on=ruido(vec2(L/passo*1.7,v*.8+9.)), pe=ruido(vec2(L/passo*19.+av*(11.+on*7.),v*1.5+3.))*.60+ruido(vec2(L/passo*31.-av*(9.+on*12.),v*1.9))*.40;
      float a=smoothstep(.46,.80,pe)*smoothstep(.62+.38*on,.48,av)*.42+smoothstep(.72,.46,av)*.20; float b=mix(smoothstep(-.75,.85,dot(nb,l)),.86,k0), fu=mix(smoothstep(.80,1.,rr/fora),1.,k0);
      a*=fu*mix(.55,1.,k0); o=vec4(vec3(.955,.80,.45)*mix(.66,1.03,b)*a,a); return; }
    // lã fosca: fibras compridas e uma torção bem leve, sem sulco de corda e sem brilho
    float torce=L/passo+v*.62, onda=.5+.5*sin(torce*6.2832), fibra=ruido(vec2(L/larg2*.30+v*.8,v*3.4))*.5+ruido(vec2(L/larg2*.8-v*1.2,v*5.+7.))*.5;
    vec3 n=normalize(vec3(lado*v*.80,.74)); float dif=max(dot(n,l),0.);
    float bola=mix(smoothstep(-.95,.95,dot(nb,l)),.90,k0), funda=mix(smoothstep(.60,.97,rr/fora),1.,k0);
    vec3 escuro=vec3(.74,.545,.20), meio=vec3(.925,.745,.36), claro=vec3(.985,.875,.57);
    vec3 cor=mix(escuro,meio,smoothstep(.05,.62,dif)); cor=mix(cor,claro,smoothstep(.50,1.,dif)*.62);
    cor*=.90+.20*fibra; cor*=.985+.018*onda; cor*=mix(.66,1.05,bola); cor=mix(cor*vec3(.52,.44,.38),cor,funda);
    cor*=mix(mix(.62,1.,smoothstep(1.,.45,abs(v))),mix(.90,1.,smoothstep(1.,.6,abs(v))),k0);
    o=vec4(cor,1.);
  }`;
  // inicio: parte do fio que já nasce solta (na abertura ele passa por trás do Dr. Delter)
  window.criarNovelo = function (canvas, inicio) {
    inicio = inicio || 0;
    const gl = canvas.getContext('webgl2', { alpha: true, antialias: true, premultipliedAlpha: true, powerPreference: 'low-power' });
    if (!gl) return null;
    const P = gl.createProgram();
    try { [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, FS]].forEach(function (x) { const s = gl.createShader(x[0]); gl.shaderSource(s, x[1]); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); gl.attachShader(P, s); }); gl.linkProgram(P); } catch (e) { console.warn(e.message); return null; }
    const PS = gl.createProgram();
    [[gl.VERTEX_SHADER, `#version 300 es
  uniform vec2 tela,c; uniform float r; out vec2 u; void main(){ u=vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.; vec2 q=c+u*r; gl_Position=vec4(q.x/tela.x*2.-1.,1.-q.y/tela.y*2.,0.,1.); }`], [gl.FRAGMENT_SHADER, `#version 300 es
  precision highp float; in vec2 u; uniform float f; out vec4 o; void main(){ float a=1.-smoothstep(.52,1.,length(u)); a=a*a*.30*f; o=vec4(vec3(.16,.23,.31)*a,a); }`]].forEach(function (x) { const s = gl.createShader(x[0]); gl.shaderSource(s, x[1]); gl.compileShader(s); gl.attachShader(PS, s); }); gl.linkProgram(PS);
    const S = { tela: gl.getUniformLocation(PS, 'tela'), c: gl.getUniformLocation(PS, 'c'), r: gl.getUniformLocation(PS, 'r'), f: gl.getUniformLocation(PS, 'f') };
    const U = {}; ['tela', 'C', 'R', 'frente', 'larg', 'som', 'comp', 'fio', 'rot', 'fora', 'passo', 'cam', 'larg2'].forEach(function (n) { U[n] = gl.getUniformLocation(P, n); });

    // o novelo: feixes de voltas quase paralelas, trocando de eixo, como quem enrola à mão
    const VOLTAS = inicio ? 430 : 400, N = VOLTAS * 54;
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
      const th = s * VOLTAS * Math.PI * 2, baguncado = 1 - Math.min(1, Math.max(0, s - inicio) / 0.16);
      const r = raio(s) * (0.965 + 0.035 * Math.sin(th * 0.37 + 1) + 0.03 * Math.sin(th * 1.13)) * (1 + baguncado * (0.012 * Math.sin(th * 0.21) + 0.012 * Math.sin(th * 0.5)));
      const d = 0.20 * Math.sin(th * 0.083) + baguncado * 0.16 * Math.sin(th * 0.31 + 2), c = Math.cos(th), g = Math.sin(th), n = Math.sqrt(1 + d * d);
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
    function desenhar(frente, cx, cy, R, giro, incl, cam) {
      const cy1 = Math.cos(giro), sy = Math.sin(giro), cx1 = Math.cos(incl), sx = Math.sin(incl);
      gl.viewport(0, 0, canvas.width, canvas.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      const rb = R * raio(Math.min(0.999, Math.max(0, frente))), mostraSombra = frente < 0.985 && R > 11;
      gl.useProgram(P);
      gl.uniform2f(U.tela, W, H); gl.uniform2f(U.C, cx, cy); if (cam) gl.uniform3f(U.cam, cam[0], cam[1], cam[2]); else gl.uniform3f(U.cam, 1, 0, 0); gl.uniform1f(U.R, R); gl.uniform1f(U.frente, frente * 1.031); gl.uniform1f(U.larg, larg); gl.uniform1f(U.comp, comp); gl.uniform1f(U.fio, 1.12); gl.uniform1f(U.fora, Math.max(0.05, raio(Math.min(0.999, frente)) * (1 - 0.1 * frente) * (1 - 0.55 * Math.max(0, Math.min(1, (frente - 0.86) / 0.12))))); gl.uniform1f(U.passo, larg * 7.0); gl.uniform1f(U.larg2, larg);
      gl.uniformMatrix3fv(U.rot, false, [cy1, sx * sy, -cx1 * sy, 0, cx1, sx, sy, -sx * cy1, cx1 * cy1]);
      const n = (N + 1) * 2;
      gl.disable(gl.DEPTH_TEST); gl.enable(gl.BLEND); gl.blendEquation(gl.MAX); gl.blendFunc(gl.ONE, gl.ONE); gl.uniform1f(U.som, 1); gl.drawArrays(gl.TRIANGLE_STRIP, 0, n);
      if (mostraSombra) { const z = cam ? cam[0] : 1; gl.blendEquation(gl.FUNC_ADD); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.useProgram(PS); gl.uniform2f(S.tela, W, H); gl.uniform2f(S.c, (cx + rb * 0.05) * z + (cam ? cam[1] : 0), (cy + rb * 0.17) * z + (cam ? cam[2] : 0)); gl.uniform1f(S.r, rb * 1.36 * z); gl.uniform1f(S.f, Math.min(1, Math.max(0, (rb - 9) / 36))); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); gl.useProgram(P); }
      gl.disable(gl.BLEND); gl.enable(gl.DEPTH_TEST); gl.uniform1f(U.som, 0); gl.drawArrays(gl.TRIANGLE_STRIP, 0, n);
      gl.enable(gl.BLEND); gl.blendEquation(gl.FUNC_ADD); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false); gl.uniform1f(U.som, -1); gl.drawArrays(gl.TRIANGLE_STRIP, 0, n); gl.depthMask(true); gl.disable(gl.BLEND);
    }
    return { medir: medir, desenhar: desenhar, ponto: ponto, raio: raio };
  };
})();
