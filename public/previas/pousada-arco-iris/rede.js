/* Rede de fio em WebGL 2, sem biblioteca: pano, punhos, franja e as cores que viram a marca. */
(function () {
  'use strict';
  const COMUM = `#version 300 es
precision highp float;precision highp int;
uniform vec2 uRes;uniform float uT;uniform vec4 uForma;uniform vec4 uLugar;uniform vec4 uBal;uniform float uFoco;
#define PI 3.14159265
float hs(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*ns(p);p=p*2.03+17.;a*=.5;}return s;}
// sol que passa pelas folhas
float folha(vec2 p){vec2 q=p*.0062+vec2(sin(uT*.31)*.12,cos(uT*.23)*.08);float n=ns(q*1.7+3.)*.6+ns(q*3.9+9.)*.4;return smoothstep(.43,.62,n);}
const vec3 COR[7]=vec3[7](vec3(.23,.56,.14),vec3(.96,.76,.03),vec3(.80,.045,.04),vec3(.95,.33,.02),vec3(.50,.23,.62),vec3(.21,.09,.46),vec3(.06,.45,.80));
`;
  // uForma: meia largura, altura do gancho, barriga, largura do pano | uLugar: dy, z, giro, onda | uBal: embalo, atraso, peso, abertura
  const GEO = COMUM + `
const float AB=.80;
vec3 giro(vec3 p,float g){float y=p.y-uForma.y;return vec3(p.x,uForma.y+y*cos(g)-p.z*sin(g),y*sin(g)+p.z*cos(g));}
float fecha(float a){float e=clamp(1.-pow(abs(a)/AB,2.4),0.,1.);return e;}
vec3 rede(float u,float v,float d){ // d: descida da franja, em pontos
  float a=2.*u-1.,k=min(abs(a),AB);
  float y=uForma.z*(1.-k*k)/(1.);
  if(abs(a)>AB)y=mix(uForma.z*(1.-AB*AB),0.,(abs(a)-AB)/(1.-AB));
  y+=uLugar.w*sin(a*4.2+uT*2.6)*(1.-a*a);
  float e=fecha(a),L=mix(uForma.w*.20,uForma.w,pow(e,.5));
  float F=mix(.75,1.62,pow(e,.6))*uBal.w,R=L/F,f=v*F;
  vec3 p=vec3(a*uForma.x,uForma.y+y-R*(1.-cos(f))*1.0,R*sin(f));
  if(abs(a)>AB){float t=(abs(a)-AB)/(1.-AB);float R0=uForma.w*.20/.75;p.y=uForma.y+y-R0*(1.-cos(v*.75))*(1.-t);p.z=R0*sin(v*.75)*(1.-t);}
  p.y+=d;p.z+=sign(v)*d*.05+d*uBal.y;
  return p;
}
vec2 tela(vec3 p){
  p=giro(p,uLugar.z+uBal.x);
  p.y+=uLugar.x+p.z*.50;p.z+=uLugar.y;
  float s=uFoco/max(uFoco-p.z,60.);
  return vec2(uRes.x*.5+p.x*s,uRes.y*.5+(p.y-uRes.y*.5)*s);
}
vec4 clip(vec2 s){return vec4(s.x/uRes.x*2.-1.,1.-s.y/uRes.y*2.,0,1);}
`;
  const PANO_V = GEO + `
layout(location=0)in vec2 a;uniform float uLado;out vec2 vUV;out vec3 vN;out vec3 vP;out vec2 vS;out float vA;
void main(){
  float u=mix((1.-AB)*.5,1.-(1.-AB)*.5,a.x),v=a.y*uLado;
  vec3 p=rede(u,v,0.),pu=rede(u+.003,v,0.),pv=rede(u,v+.02*uLado,0.);
  float g=uLugar.z+uBal.x;vec3 q=giro(p,g);
  vN=normalize(cross(giro(pu,g)-q,giro(pv,g)-q))*uLado;vP=p;
  float e=fecha(2.*u-1.);vA=e;
  vUV=vec2(p.x,v*uForma.w);vS=tela(p);gl_Position=clip(vS);
}`;
  const PANO_F = COMUM + `
in vec2 vUV;in vec3 vN;in vec3 vP;in vec2 vS;in float vA;out vec4 o;uniform float uLado,uSol,uSome,uPasso;
void main(){
  float L=uForma.w,ac=vUV.y+L,al=vUV.x;            // ac: de uma borda à outra; al: ao longo
  float tw=uPasso,id=floor(ac/tw),f=fract(ac/tw)-.5,px=fwidth(ac)/tw,py=max(fwidth(al)/tw,1e-3);
  float faixa=2.*L/14.,fi=ac/faixa;int c=int(mod(floor(fi),7.));float ff=fract(fi);
  float rnd=hs(vec2(id,3.7));
  vec3 cor=COR[c];
  vec3 cru=vec3(.93,.86,.72);
  float risca=smoothstep(.10,.075,ff)+smoothstep(.90,.925,ff);
  float fina=step(abs(ff-.5),.035)+step(abs(ff-.30),.018)+step(abs(ff-.70),.018);
  cor=mix(cor,cru,clamp(risca,0.,1.)*.92);cor=mix(cor,cor*cor*.7+COR[(c+1)%7]*.25,fina*.75);
  cor*=.88+.24*rnd;cor*=.90+.2*ns(vec2(al*.035,id*.7));
  // tecido de verdade: o fio de cor passa por cima e por baixo do fio cru
  float bt=al/(tw*1.25),ib=floor(bt),fb2=fract(bt)-.5;float cima=mod(id+ib,2.);
  float det=1.-smoothstep(.34,.75,max(px,py*.8));
  float lombo=cos(f*PI)*mix(.55,1.,cima*cos(fb2*PI)+(1.-cima)*(1.-cos(fb2*PI)));
  vec3 malha=mix(cor,cru*.86,(1.-cima)*smoothstep(.12,.42,cos(fb2*PI)*.5)*.34);
  float torce=.5+.5*sin((al*.9+f*tw*2.6)*2.1/max(tw*.33,.6));
  malha*=mix(1.,.62+.52*lombo+.12*torce,det);
  // dobras que correm de punho a punho e se juntam nas pontas
  float junta=1.-vA,v=ac/L;
  float d1=v*9.+.8*sin(al*.004+1.)+rnd*.02,d2=v*21.+1.3*sin(al*.006);
  float dob=cos(d1)*(.10+.75*junta)+cos(d2)*(.05+.85*junta);
  vec3 N=normalize(vN);N=normalize(N+vec3(0.,.9,-.3)*dob*.55+vec3(0.,f*1.1*det,0.));
  if(uLado<0.)N=normalize(vec3(N.x,-abs(N.y)*.8-.1,abs(N.z)));
  vec3 S=normalize(vec3(-.42,-.74,.52));
  float dif=max(0.,dot(N,S)),ceu=.5-.5*N.y;
  float man=mix(.46,1.,folha(vS+vec2(0.,N.y*30.)));
  float oc=1.;
  if(uLado<0.)oc=mix(.34,1.,smoothstep(.12,.95,-vUV.y/L))*mix(.75,1.,vA);
  else oc=mix(.62,1.,smoothstep(.0,.6,vUV.y/L));
  vec3 luz=vec3(1.,.93,.78)*(dif*1.5+.10)*man*uSol+vec3(.62,.72,.70)*ceu*.55+vec3(.34,.26,.16)*(1.-ceu)*.5;
  vec3 r=malha*malha*(1.+.0)*luz*oc*1.75;
  r+=cor*cor*vec3(1.,.8,.5)*.13*man*uSol*step(0.,uLado);   // luz que atravessa
  float borda=smoothstep(L*.965,L*.985,abs(vUV.y));        // debrum
  float cd=.5+.5*sin(al*.75+vUV.y*1.2);r=mix(r,cru*cru*(.45+.75*cd)*luz*oc*1.2,borda*.94);
  r*=mix(.62,1.,smoothstep(-.1,.75,vUV.y/L*uLado))*(1.+dob*.35);r=1.-exp(-r*1.25);r=pow(r,vec3(.49));
  float a=1.-uSome;o=vec4(r*a,a);
}`;
  // Franja: rede de nós com borlas, presa na borda da frente (e na de trás)
  const FRANJA_V = GEO + `
layout(location=0)in vec2 a;uniform float uLado,uComp;out vec2 vQ;out vec2 vS;out float vA;
void main(){float u=mix(.5-AB*.5+.012,.5+AB*.5-.012,a.x),t=(a.y+1.)*.5;float e=fecha(2.*u-1.);vA=e;
  float c=uComp*mix(.45,1.,pow(e,.5));vec3 p=rede(u,uLado,t*c);p.x+=sin(uT*1.1+u*14.)*t*t*3.;p.x-=uBal.z*t*t*0.;
  vQ=vec2(u,t);vS=tela(p);gl_Position=clip(vS);}`;
  const FRANJA_F = COMUM + `
in vec2 vQ;in vec2 vS;in float vA;out vec4 o;uniform float uNos,uSol,uSome,uComp,uSombra,uClaro;
float fio(float d,float w,float a){return smoothstep(w+a,w-a,abs(d));}
void main(){
  float s=vQ.x*uNos,t=vQ.y;float larg=uForma.x*1.6/uNos/.8; // largura de cada nó em pontos
  float a=fwidth(s)*1.1,w=.036+a*.35;
  float k=t/.66,c=0.,h=0.;float fs=fract(s+.5)-.5,topo=.66;
  float ponta=topo*(1.-.667*abs(fs))+.022;            // borda recortada
  if(t<ponta+.01){
    float n=3.;float r=k*n;                              // três fileiras de losangos
    float cur=r+.10*sin(r*PI);
    float d1=abs(fract(s+cur*.5)-.5),d2=abs(fract(s-cur*.5)-.5);
    float f1=fio(d1,w,a),f2=fio(d2,w,a);c=max(f1,f2);
    h=max(f1*(1.-d1/w*.7),f2*(1.-d2/w*.7));
    float no=1.-smoothstep(.05,.10,length(vec2(min(d1,d2)+abs(d1-d2),0.)));c=max(c,no*step(.06,k));h=max(h,no);
    c=max(c,smoothstep(.045,.03,t));
  }
  float bt=t-topo*.97;                         // borla
  if(bt>-.03){float ab=mix(.045,.105,smoothstep(0.,.3,bt));float m=smoothstep(ab+a,ab-a,abs(fs))*smoothstep(.30,.26,bt+.03*sin(s*61.));
    float fs2=.55+.45*sin(fs*190.);m*=mix(1.,fs2*.6+.5,smoothstep(.05,.12,bt));c=max(c,m);h=max(h,m*(.45+.55*fs2));if(bt<.05)h=max(h,m*.9);}
  if(uSombra>.5){float al=c*.34*(1.-uSome);o=vec4(vec3(.05,.03,.02)*al,al);return;}
  float man=mix(.55,1.,folha(vS));
  float tor=.78+.22*sin((vS.x+vS.y*1.3)*1.35);
  vec3 cr=vec3(.97,.93,.84)*(.42+.68*h)*tor*mix(.78,1.12,man)*mix(.92,1.,t);
  c*=(1.-uSome)*uClaro;o=vec4(min(cr,1.)*c,c);
}`;
  // Fios soltos: punhos e, no fim, as pétalas da marca
  const FIO_V = GEO + `
layout(location=0)in vec2 a;layout(location=1)in vec4 b;uniform float uModo,uEsp,uMorfa;uniform vec4 uMarca;out vec2 vQ;out vec3 vC;out float vL;out vec2 vS;
vec2 petala(int k,float j,float t){
  vec4 g[7]=vec4[7](vec4(380.,1385.,138.,1165.),vec4(388.,1360.,138.,985.),vec4(396.,1315.,245.,922.),vec4(418.,1318.,418.,738.),vec4(443.,1310.,595.,922.),vec4(452.,1362.,697.,985.),vec4(462.,1380.,697.,1168.));
  float wd[7]=float[7](64.,82.,70.,124.,66.,82.,62.);
  vec2 A=g[k].xy,B=g[k].zw,d=B-A,n=normalize(vec2(-d.y,d.x));float s=k<3?1.:(k>3?-1.:0.);
  vec2 p=A+d*t+n*s*sin(PI*t)*length(d)*-.045;
  float w=wd[k]*pow(sin(PI*pow(t,1.32)),1.12)*.5;
  return (p+n*w*j-vec2(418.,1062.))*uMarca.z+uMarca.xy;
}
vec2 pos(float t){
  if(uModo<.5){float l=b.x<0.?-1.:1.;float u=.5+l*(AB*.5+t*(1.-AB)*.5);vec3 p=rede(u,b.y,0.);p.y+=sin(t*PI)*4.*b.z;return tela(p);}
  int k=int(b.x);float v=b.y;
  vec2 A=tela(rede(mix(.5-AB*.5,.5+AB*.5,t),v,0.));
  float m=clamp(uMorfa*1.75-b.w*.75,0.,1.);m=m*m*(3.-2.*m);
  float t2=k<3?1.-t:t;vec2 P=petala(k,b.z,t2);
  vec2 q=mix(A,P,m);float s=sin(PI*m);
  q+=vec2(sin(t*5.+float(k)*1.7+b.w*4.),cos(t*4.+float(k)*2.3))*s*uRes.y*.085;
  return q;
}
void main(){float t=a.x;vec2 p=pos(t),q=pos(min(t+.02,1.)),r=pos(max(t-.02,0.));vec2 d=normalize(q-r+1e-4);vec2 n=vec2(-d.y,d.x);
  float w=uEsp;if(uModo>.5){float k=smoothstep(0.,.05,t)*smoothstep(1.,.95,t);w*=mix(1.,.55+.5*k,1.);}
  vS=p+n*a.y*w;vQ=vec2(t*600.,a.y);vL=uModo<.5?.8+.25*sin(b.y*9.):b.z;vC=uModo<.5?vec3(.95,.90,.80):COR[int(b.x)]*(.86+.28*b.w);gl_Position=clip(vS);}`;
  const FIO_F = COMUM + `
in vec2 vQ;in vec3 vC;in float vL;in vec2 vS;out vec4 o;uniform float uModo,uSome,uMorfa;
void main(){float h=sqrt(max(0.,1.-vQ.y*vQ.y));float tor=.5+.5*sin(vQ.x*(uModo<.5?.42:.85)+vQ.y*2.);
  float a=smoothstep(1.,.72,abs(vQ.y))*(1.-uSome);
  float man=uModo<.5?mix(.6,1.05,folha(vS)):mix(mix(.6,1.05,folha(vS)),1.,uMorfa);
  vec3 c=pow(vC,vec3(uModo<.5?1.:.62))*(.50+.42*h+.16*tor)*man;
  if(uModo>.5)c*=1.-.22*vL*vL*uMorfa+.10*vL*uMorfa;
  o=vec4(min(c,1.)*a,a);}`;
  // Letras deitadas na rede: a palavra acompanha a curva
  const LETRA_V = GEO + `
layout(location=0)in vec2 a;uniform vec4 uTex;uniform vec2 uDes;out vec2 vQ;out vec2 vS;
void main(){float t=(a.y+1.)*.5;float x=(a.x-.5)*uTex.x;float u=.5+x/uForma.x*.5;
  vec3 p=rede(u,0.,0.),p2=rede(u+.004,0.,0.);vec3 d=normalize(p2-p);vec3 n=vec3(d.y,-d.x,0.);n=normalize(mix(n,vec3(0.,-1.,0.),uTex.w));
  p+=n*(uTex.y*(1.-t)-uTex.z);p.xy+=uDes;vQ=vec2(a.x,t);vS=tela(p);gl_Position=clip(vS);}`;
  const LETRA_F = COMUM + `
in vec2 vQ;in vec2 vS;out vec4 o;uniform sampler2D uImg;uniform float uSome,uSombra;uniform vec4 uTex;uniform vec3 uTinta,uFeltro;
void main(){vec4 tx=texture(uImg,vQ);float k=tx.a,m=k>.01?tx.r/1.:0.;
  if(uSombra>.5){float s=0.;vec2 e=vec2(5./uTex.x,5./uTex.y);for(int i=-2;i<=2;i++)for(int j=-2;j<=2;j++)s+=texture(uImg,vQ+vec2(i,j)*e).a;s=s/25.*.62*(1.-uSome);o=vec4(vec3(.05,.03,.01)*s,s);return;}
  float g=ns(vS*.9)*.05+ns(vS*vec2(.05,.9))*.05;float b=texture(uImg,vQ+vec2(0.,2.5/uTex.y)).r;
  vec3 c=uTinta*(1.-g)*mix(.95,1.,folha(vS));c=mix(c*.72,c,clamp(b,0.,1.));vec3 fel=uFeltro*(.9+.25*ns(vS*.8));c=mix(fel,c,m);
  float a=k*(1.-uSome);o=vec4(c*a,a);}`;
  const FUNDO_V = COMUM + `layout(location=0)in vec2 a;out vec2 t;void main(){t=vec2(a.x,1.-a.y);gl_Position=vec4(a*2.-1.,0,1);}`;
  // Fundo: foto parada; quando a rede passa, o que fica embaixo dela já é o próximo lugar
  const FUNDO_F = COMUM + `
in vec2 t;out vec4 o;uniform sampler2D uA,uB,uLinha;uniform vec4 uCA,uCB;uniform float uTroca,uEscA,uEscB,uMuro,uChao;uniform vec4 uSomb;
vec3 foto(sampler2D q,vec4 c,vec2 s,float e){vec2 k=(s-c.xy)/c.zw;vec3 r=texture(q,clamp(k,.001,.999)).rgb;
  float z=s.y/uRes.y;float topo=smoothstep(.0,.30,z),meio=1.-smoothstep(.16,.42,abs(z-.46));
  r=pow(r,vec3(.90))*vec3(1.07,1.03,.95);float pe=smoothstep(.66,.93,z);r*=1.-e*(.60*pe+.34*(1.-smoothstep(.0,.16,z)));r*=1.-.22*e*meio;return r;}
vec3 muro(vec2 s){float g=fb(s*.004)*.5+fb(s*.021)*.35+ns(s*.5)*.07;vec3 c=mix(vec3(.93,.72,.13),vec3(.98,.80,.24),smoothstep(.2,.75,g));
  float l=smoothstep(.25,.72,ns(s*.0026+vec2(uT*.02,4.))*.6+ns(s*.0065+vec2(uT*.03,9.))*.4);c*=mix(vec3(.93,.90,.82),vec3(1.03),l);c*=1.-.14*smoothstep(.4,1.,length(t-.5));return c;}
void main(){
  vec2 s=t*uRes;vec3 c=foto(uA,uCA,s,uEscA);
  if(uTroca>.001){float y=texture(uLinha,vec2(t.x,.5)).r*3.-1.;float k=smoothstep(-1.5,1.5,s.y-y*uRes.y);if(uTroca>.999)k=1.;if(k>0.)c=mix(c,foto(uB,uCB,s,uEscB),k);}
  if(uMuro>0.)c=mix(c,muro(s),uMuro);
  vec2 d=(s-uSomb.xy)/uSomb.zw;c*=1.-uChao*exp(-dot(d,d)*1.6);
  c+=(hs(gl_FragCoord.xy)-.5)*.014;o=vec4(c,1);}`;

  function programa(gl, vs, fs) {
    const p = gl.createProgram();
    [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]].forEach(function (x) {
      const s = gl.createShader(x[0]); gl.shaderSource(s, x[1]); gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
      gl.attachShader(p, s);
    });
    gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
    const u = {}, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
    for (let i = 0; i < n; i++) { const a = gl.getActiveUniform(p, i); u[a.name] = {l: gl.getUniformLocation(p, a.name), t: a.type}; }
    return {p: p, u: u};
  }

  window.Rede = function (canvas) {
    const gl = canvas.getContext('webgl2', {alpha: true, premultipliedAlpha: true, antialias: true, powerPreference: 'high-performance'});
    if (!gl) return null;
    const P = {pano: programa(gl, PANO_V, PANO_F), franja: programa(gl, FRANJA_V, FRANJA_F), fio: programa(gl, FIO_V, FIO_F), letra: programa(gl, LETRA_V, LETRA_F), fundo: programa(gl, FUNDO_V, FUNDO_F)};
    function malha(nx, ny, y0, y1) {
      const v = [], ix = [];
      for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) v.push(i / nx, y0 + (y1 - y0) * j / ny);
      for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const k = j * (nx + 1) + i; ix.push(k, k + 1, k + nx + 1, k + 1, k + nx + 2, k + nx + 1); }
      const o = {vao: gl.createVertexArray(), n: ix.length}; gl.bindVertexArray(o.vao);
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(v), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(ix), gl.STATIC_DRAW); gl.bindVertexArray(null); return o;
    }
    function fios(lista, seg) { // cada fio é uma fita; b guarda os dados do fio
      const v = [], ix = []; let k = 0;
      lista.forEach(function (b) { for (let i = 0; i <= seg; i++) for (let l = -1; l < 2; l += 2) v.push(i / seg, l, b[0], b[1], b[2], b[3]); for (let i = 0; i < seg; i++) { const a = k + i * 2; ix.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } k += (seg + 1) * 2; });
      const o = {vao: gl.createVertexArray(), n: ix.length}; gl.bindVertexArray(o.vao);
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(v), gl.STATIC_DRAW);
      gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 24, 0); gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 4, gl.FLOAT, false, 24, 8);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(ix), gl.STATIC_DRAW); gl.bindVertexArray(null); return o;
    }
    const mPano = malha(120, 22, 0, 1), mTira = malha(120, 8, -1, 1), mTela = malha(1, 1, 0, 1);
    const punho = []; for (let l = -1; l < 2; l += 2) for (let i = 0; i < 26; i++) punho.push([l, -1 + 2 * i / 25, Math.sin(i * 12.9) * 0.9, 0]);
    const petalas = []; for (let k = 0; k < 7; k++) for (let j = 0; j < 23; j++) { const q = j / 22; petalas.push([k, -1 + 2 * (7 + k + 0.1 + q * 0.8) / 14, q * 2 - 1, ((j * 7) % 23) / 23]); }
    const fPunho = fios(punho, 10), fPet = fios(petalas, 34);
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

    function textura(f, linear) {
      const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, f);
      [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, linear ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]].forEach(function (x) { gl.texParameteri(gl.TEXTURE_2D, x[0], x[1]); });
      if (linear) gl.generateMipmap(gl.TEXTURE_2D); return t;
    }
    const vazio = textura(new ImageData(1, 1)); const linha = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, linha);
    [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]].forEach(function (x) { gl.texParameteri(gl.TEXTURE_2D, x[0], x[1]); });
    gl.getExtension('OES_texture_float_linear');
    function por(nome, m, g, v) {
      const q = P[nome]; gl.useProgram(q.p); let un = 0;
      for (const k in q.u) {
        const x = v && v[k] !== undefined ? v[k] : g[k], i = q.u[k];
        if (i.t === gl.SAMPLER_2D) { gl.activeTexture(gl.TEXTURE0 + un); gl.bindTexture(gl.TEXTURE_2D, x || vazio); gl.uniform1i(i.l, un++); }
        else if (x === undefined) continue; else if (i.t === gl.FLOAT) gl.uniform1f(i.l, x); else if (i.t === gl.FLOAT_VEC2) gl.uniform2fv(i.l, x); else if (i.t === gl.FLOAT_VEC3) gl.uniform3fv(i.l, x); else if (i.t === gl.FLOAT_VEC4) gl.uniform4fv(i.l, x);
      }
      gl.bindVertexArray(m.vao); gl.drawElements(gl.TRIANGLES, m.n, gl.UNSIGNED_SHORT, 0);
    }
    return {
      gl: gl, textura: textura, apagar: function (t) { if (t) gl.deleteTexture(t); },
      tamanho: function (w, h, d) { const W = Math.round(w * d), H = Math.round(h * d); if (canvas.width !== W || canvas.height !== H) { canvas.width = W; canvas.height = H; } gl.viewport(0, 0, W, H); },
      limpar: function () { gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); },
      linha: function (arr) { gl.bindTexture(gl.TEXTURE_2D, linha); gl.texImage2D(gl.TEXTURE_2D, 0, gl.R32F, arr.length, 1, 0, gl.RED, gl.FLOAT, arr); return linha; },
      fundo: function (g, v) { por('fundo', mTela, g, v); },
      // ordem: punhos, franja de trás, lado de trás, letras, lado da frente, franja da frente
      rede: function (g, letras) {
        por('fio', fPunho, g, {uModo: 0});
        por('franja', mTira, g, {uLado: -1, uSombra: 0, uClaro: 0.55});
        por('pano', mPano, g, {uLado: -1});
        (letras || []).forEach(function (l) { por('letra', mTira, g, Object.assign({uSombra: 1, uDes: [3, 9]}, l)); por('letra', mTira, g, Object.assign({uSombra: 0, uDes: [0, 0]}, l)); });
        por('pano', mPano, g, {uLado: 1});
        por('franja', mTira, g, {uLado: 1, uSombra: 1, uClaro: 1, uLugar: [g.uLugar[0] + 9, g.uLugar[1], g.uLugar[2], g.uLugar[3]]});
        por('franja', mTira, g, {uLado: 1, uSombra: 0, uClaro: 1});
      },
      marca: function (g, v) { por('fio', fPet, g, Object.assign({uModo: 1}, v)); }
    };
  };
})();
