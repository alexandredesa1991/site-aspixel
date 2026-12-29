/* A rede de fios: malha desenhada ao vivo (WebGL, sem biblioteca). Uma rede de deitar embaixo, uma cúpula em cima, e os fios que viram o coração da marca. */
window.Rede = function (tela, coracao, op) {
  'use strict';
  op = op || {};
  const gl = tela.getContext('webgl', {alpha: true, antialias: false, premultipliedAlpha: true, powerPreference: 'low-power', preserveDrawingBuffer: !!op.guarda});
  if (!gl) return null;
  const VS = `precision highp float;
attribute vec4 a; attribute vec4 h; attribute vec2 g; // a: t (-1..1 no fio), i (-1..1 qual fio), lado, tipo (0 fio longo, 1 fio atravessado, 2 raio da cúpula, 3 anel da cúpula,)  h: ponto e normal do coração   g: o mesmo coração sem os caracóis, para o caminho ser macio
uniform vec2 T; uniform vec4 C; uniform vec4 G; // T tela em px  C: centro x,y, escala, distância   G: inclinação, giro, respiro, tempo
uniform vec4 K; // coração: mistura, x, y, largura
uniform vec4 F; // força do piso, força da cúpula, grossura, abertura das cordas
uniform vec4 Z[3]; // ondas: u, v, idade, força
uniform float A; // rede aberta: sem punho nem corda, os fios seguem soltos e saem da tela
uniform float E; // distância entre a rede e a cúpula
varying float vL, vA, vB; varying vec2 vS;
float hash(float n){return fract(sin(n*127.1+3.7)*43758.5453);}
vec3 piso(float u,float v){
  // no fim de cada lado os fios se juntam no punho e seguem como corda
  float fora=max(abs(u)-1.,0.);float U0=u;u=clamp(u,-1.,1.);
  float q=1.-u*u, b=pow(max(1.-pow(abs(u),2.3),0.),.62), w=.80*b+.055*smoothstep(1.,.86,abs(u))+.012*exp(-fora*14.);
  float s=mix(.40,.74,G.z), cup=mix(.17,.30,G.z);
  vec3 p=vec3(1.62*u,0.,v*w);
  p.y=-s*q-cup*(1.-v*v)*b+.02*sin(v*15.+u*2.)*(1.-b)+.012*sin(u*2.6+v*2.2-G.w*.55)*q;
  for(int k=0;k<3;k++){vec4 z=Z[k];if(z.w>.001){float d=length(vec2((u-z.x)*1.5,(v-z.y)*.8));p.y+=z.w*exp(-z.z*1.25)*(1.-exp(-z.z*5.))*sin(d*6.5-z.z*5.2)*exp(-d*1.1)*q;}}
  if(A>.001){vec3 o=vec3(1.62*U0,0.,v*.86);o.y=-s*(.98-.20*U0*U0)-cup*(1.-v*v)*.9+.030*sin(U0*2.1+v*1.7-G.w*.35)+.018*sin(v*7.+U0*1.3);if(fora>0.){float g=fora;p.x+=sign(U0)*g*mix(.62,1.5,F.w);p.y+=g*mix(1.75,1.05,F.w)+g*g*.5;}return mix(p,o,A);}
  if(fora>0.){float g=fora;p.x+=sign(U0)*g*mix(.62,1.5,F.w);p.y+=g*mix(1.75,1.05,F.w)+g*g*.5;float tr=g*34.+v*9.;p.y+=.011*sin(tr);p.z+=.011*cos(tr);}
  return p;}
vec3 cupula(float r,float o){
  float alto=mix(.60,.30,G.z), x=1.16*r*cos(o), z=.80*r*sin(o);
  float y=E+mix(.10,-.14,G.z)+alto*(1.-pow(r,2.4))-.05*exp(-r*r*14.)+.022*sin(o*3.+.6+G.w*.3)*r*r;
  return vec3(x,y,z);}
vec3 onde(float t,float i,float k){
  if(k<.5)return piso(t*1.42,i);
  if(k<1.5)return piso(i,t);
  if(k<2.5)return cupula(mix(.13,1.,t*.5+.5),i*3.14159265);
  if(k<3.5)return cupula(mix(.13,1.,i*.5+.5),t*3.14159265);
  return vec3(0.);}
vec3 cam(vec3 p){float c=cos(G.y),s=sin(G.y);p=vec3(c*p.x+s*p.z,p.y,-s*p.x+c*p.z);c=cos(G.x);s=sin(G.x);return vec3(p.x,c*p.y-s*p.z,s*p.y+c*p.z);}
vec2 px(vec3 p){float d=C.w/(C.w-p.z);return C.xy+vec2(p.x,-p.y)*C.z*d;}
void main(){
  float t=a.x,i=a.y,k=a.w,e=.012;
  vec3 P=onde(t,i,k),Q=onde(t+e,i,k),R=onde(t-e,i,k);
  vec3 p=cam(P),q=cam(Q),r=cam(R);vec2 s=px(p),d=px(q)-px(r);
  float m=0.;
  if(k<.5&&K.x>0.){ // cada fio longo procura o seu lugar no desenho do coração
    float atraso=.30*abs(i)+.10*(1.-abs(t));m=clamp((K.x*1.42-atraso)/1.02,0.,1.);m=m*m*m*(m*(m*6.-15.)+10.);
    float abre=mix(.055,.0125,smoothstep(.55,1.,K.x))*K.w*i;
    vec2 alvo=K.yz+mix(g,h.xy,smoothstep(.15,.92,m))*K.w+h.zw*abre;vec2 dh=vec2(-h.w,h.z);
    s=mix(s,alvo,m);d=mix(normalize(d+1e-5),dh,m);}
  d=normalize(d+vec2(1e-5));
  float fundo=C.w/(C.w-p.z); // perto > 1, longe < 1
  float desf=abs(p.z)*.55;
  float f=k<1.5?F.x:F.y;
  float gr=F.z*(k<.5?1.:k<1.5?.72:k<2.5?.9:.7)*mix(fundo,1.,m)*(1.+1.4*desf*(1.-m))*(.8+.45*hash(i*91.+k));
  float real=gr;gr=max(gr,1.05);
  s+=vec2(-d.y,d.x)*a.z*(gr*.5+.75);vS=vec2(a.z*(gr*.5+.75),gr*.5);
  // brilho de fio: máximo quando o fio está de través para a luz
  vec3 tg=normalize(Q-R),lz=normalize(vec3(.35+.55*sin(G.w*.16),.9,.45)),vz=normalize(vec3(0.,sin(G.x)+.15,1.)),hf=normalize(lz+vz);
  float th=dot(tg,hf),sp=pow(sqrt(max(1.-th*th,0.)),42.),df=sqrt(max(1.-pow(dot(tg,lz),2.),0.));
  vB=mix(sp,.15+.25*smoothstep(.7,1.,K.x),m);
  float al=mix(.20,.52,df)*(.55+.55*hash(i*53.+k*7.))*smoothstep(.55,1.18,fundo)/(1.+2.2*desf);
  float corda=smoothstep(.70,.735,abs(t))*(1.-m)*(1.-A);if(k<.5&&corda>0.&&fract(abs(i)*7.31)>.12)al*=1.-corda;if(k<.5)al*=1.+.5*corda;
  float ponta=k<.5?mix(1.-smoothstep(mix(.72,.90,F.w),mix(.83,1.,F.w),abs(t)),1.,max(m,A)):k<1.5?mix(smoothstep(1.,.93,abs(i)),1.,A)*.80:k<2.5?smoothstep(-1.,-.6,t)*mix(1.,.35,smoothstep(.2,1.,t)):.34*smoothstep(-1.,-.3,i);
  if(k<.5){float fx=.62+.55*smoothstep(-.2,.8,sin(i*17.))+.25*smoothstep(.86,1.,sin(i*61.));al*=mix(fx,1.,m);}
  if(k<.5&&abs(i)>.985)al*=2.1;if(k>2.5&&k<3.5&&i>.985)al*=2.6;
  if(k<1.5)al*=mix(1.,smoothstep(-1.45,.35,k<.5?t*1.42:i)*.92+.08,A);if(k<1.5&&A>0.)al*=mix(1.,smoothstep(1.,.55,abs(k<.5?i:t)),A);
  if(k<1.5)al*=1.-smoothstep(.50,.70,abs(k<.5?t:i*.70))*clamp(A*(1.-A)*9.,0.,1.);
  if(k>.5)al*=1.-smoothstep(0.,.34,K.x);
  al=mix(al,mix(.16,.42,smoothstep(.6,1.,K.x)),m);
  vA=al*f*min(real,1.05)/1.05*ponta;vL=i;
  gl_Position=vec4(s.x/T.x*2.-1.,1.-s.y/T.y*2.,0.,1.);}`;
  const FS = `precision mediump float;varying float vL,vA,vB;varying vec2 vS;uniform vec3 c0,c1;uniform float so;
void main(){float x=abs(vS.x),a=clamp(vS.y+.5-x,0.,1.);a*=vA;a=a+a*vB*1.5;vec3 c=mix(c0,c1,clamp(vB*1.15,0.,1.));a=clamp(a,0.,1.);gl_FragColor=vec4(c*a,a*so);}`;
  const faz = function (t, s) { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error(gl.getShaderInfoLog(x)); return x; };
  const pr = gl.createProgram(); gl.attachShader(pr, faz(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, faz(gl.FRAGMENT_SHADER, FS)); gl.bindAttribLocation(pr, 0, 'a'); gl.bindAttribLocation(pr, 1, 'h'); gl.bindAttribLocation(pr, 2, 'g'); gl.linkProgram(pr); if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return null; gl.useProgram(pr);
  const U = {}; 'T C G K F Z E A c0 c1 so'.split(' ').forEach(function (n) { U[n] = gl.getUniformLocation(pr, n); });
  // fios em tiras, com triângulos vazios entre um e outro
  const leve = !!op.leve, D = [], hc = coracao; // hc(t) devolve [x, y, nx, ny] do coração, t de 0 a 1
  const fio = function (i, k, n) { for (let j = 0; j <= n; j++) { const t = j / n * 2 - 1, q = k < .5 && hc ? hc(j / n) : [0, 0, 0, 0, 0, 0]; for (let l = -1; l < 2; l += 2) { const v = [t, i, l, k, q[0], q[1], q[2], q[3], q[4], q[5]]; if (j === 0 && l < 0 && D.length) { D.push.apply(D, D.slice(-10)); D.push.apply(D, v); } D.push.apply(D, v); } } };
  const nL = leve ? 92 : 132, nA = leve ? 84 : 126, nR = leve ? 92 : 132, nO = leve ? 26 : 38;
  for (let i = 0; i < nR; i++) fio(i / nR * 2 - 1, 2, 22);
  for (let i = 0; i < nO; i++) fio(Math.pow((i + 1) / nO, .8) * 2 - 1, 3, 84);
  for (let i = 0; i < nA; i++) fio((i + .5) / nA * 2 - 1, 1, 30);
  for (let i = 0; i < nL; i++) fio(i / (nL - 1) * 2 - 1, 0, leve ? 150 : 200);
  const N = D.length / 10; gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(D), gl.STATIC_DRAW); D.length = 0;
  gl.enableVertexAttribArray(0); gl.enableVertexAttribArray(1); gl.enableVertexAttribArray(2); gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 40, 0); gl.vertexAttribPointer(1, 4, gl.FLOAT, false, 40, 16); gl.vertexAttribPointer(2, 2, gl.FLOAT, false, 40, 32);
  gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.clearColor(0, 0, 0, 0);
  const Z = new Float32Array(12);
  return {vertices: N, gl: gl, pinta: function (e) {
    const w = tela.width, h = tela.height, d = e.d || 1; gl.viewport(0, 0, w, h); gl.clear(gl.COLOR_BUFFER_BIT);
    gl.uniform2f(U.T, w, h); gl.uniform4f(U.C, e.x * d, e.y * d, e.s * d, e.dist || 4.2); gl.uniform4f(U.G, e.incl, e.giro, e.r, e.t); const k = e.k || [0, 0, 0, 1]; gl.uniform4f(U.K, k[0], k[1] * d, k[2] * d, k[3] * d);
    gl.uniform4f(U.F, e.piso, e.cupula, e.gros * d, e.corda || 0); gl.uniform1f(U.A, e.aberta || 0); gl.uniform1f(U.E, e.alto === undefined ? .78 : e.alto); Z.fill(0); (e.z || []).forEach(function (o, i) { Z.set(o, i * 4); }); gl.uniform4fv(U.Z, Z);
    gl.uniform3fv(U.c0, e.c0); gl.uniform3fv(U.c1, e.c1); gl.uniform1f(U.so, e.so); gl.drawArrays(gl.TRIANGLE_STRIP, 0, N);
  }};
};
/* o desenho do coração em pontos, com a normal: largura 1, centro no meio */
window.RedeCoracao = function (d) {
  const p = document.createElementNS('http://www.w3.org/2000/svg', 'path'); p.setAttribute('d', d); const L = p.getTotalLength(), M = {};
  return function (t) { const c = t.toFixed(5); if (M[c]) return M[c]; const a = p.getPointAtLength(t * L), b = p.getPointAtLength(Math.min(1, t + .002) * L), e = p.getPointAtLength(Math.max(0, t - .002) * L), n = Math.hypot(b.x - e.x, b.y - e.y) || 1; const s = [0, 0]; for (let i = -12; i <= 12; i++) { const o = p.getPointAtLength(Math.max(0, Math.min(1, t + i * .014)) * L); s[0] += (o.x - 380) / 5300; s[1] += (o.y - 24) / 5300; }
    return M[c] = [(a.x - 380) / 212, (a.y - 24) / 212, -(b.y - e.y) / n, (b.x - e.x) / n, s[0], s[1]]; };
};
