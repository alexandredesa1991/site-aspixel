(function () {
  'use strict';
  const $ = (id) => document.getElementById(id), ZAP = '5511979697776', raiz = document.documentElement;
  const lim = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), tr = (v, a, b) => lim((v - a) / (b - a)), mix = (a, b, t) => a + (b - a) * t, suave = (t) => t * t * (3 - 2 * t);
  const zap = (t) => 'https://wa.me/' + ZAP + '?text=' + encodeURIComponent(t);

  /* ---------- Menu e topo ---------- */
  function menu() {
    const b = $('menu-bt'), m = $('menu'), topo = $('topo-site'), cena = $('dia');
    const abre = (v) => { b.setAttribute('aria-expanded', v); b.setAttribute('aria-label', v ? 'Fechar menu' : 'Abrir menu'); m.hidden = !v; topo.classList.toggle('aberto', v); };
    b.addEventListener('click', () => abre(m.hidden)); m.addEventListener('click', (e) => { if (e.target.closest('a')) abre(false); });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !m.hidden) { abre(false); b.focus(); } });
    const ve = () => { const f = cena.getBoundingClientRect().bottom; topo.classList.toggle('solido', raiz.classList.contains('motion') ? f < innerHeight * 1.02 : scrollY > 40); $('barra').classList.toggle('vista', f < innerHeight * 0.4); };
    addEventListener('scroll', ve, { passive: true }); addEventListener('resize', ve); ve();
  }

  /* ---------- Cena: ambiente calculado antes, sol e sombras calculados ao vivo ---------- */
  const FS = `#version 300 es
precision highp float;precision highp int;precision highp sampler2DArray;
#define SOMBRA
in vec2 q;out vec4 O;
uniform vec4 J;uniform sampler2DArray A,K,N;uniform sampler2D LD,SI,RB;uniform vec3 sol,cor;uniform vec4 al;uniform vec3 amb;uniform float ouro,junta,E,dpr;uniform vec3 veu;uniform float rb[6];uniform vec4 sil[4];uniform float esc;uniform vec3 vao;uniform float vago;
float bx(vec2 p,vec2 b){vec2 d=abs(p)-b;return length(max(d,0.))+min(max(d.x,d.y),0.);}
float bx3(vec3 p,vec3 b){vec3 d=abs(p)-b;return length(max(d,0.))+min(max(d.x,max(d.y,d.z)),0.);}
float smi(float a,float b,float k){float h=max(k-abs(a-b),0.)/k;return min(a,b)-h*h*k*.25;}
float cap(vec3 p,vec3 a,vec3 b,float r){vec3 q=p-a,c=b-a;return length(q-c*clamp(dot(q,c)/dot(c,c),0.,1.))-r;}
float eli(vec3 p,vec3 r){float k=length(p/r);return k*(k-1.)/max(length(p/(r*r)),1e-4);}
mat2 ro(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
vec2 U(vec2 a,vec2 b){return a.x<b.x?a:b;}
#ifdef SOMBRA
#define CF 1
#else
#define CF 0
#endif
vec3 dq(vec3 p){vec3 q=p-vec3(.46,.50,.55);q.xz=ro(-.50)*q.xz;q.yz=ro(.10)*q.yz;return q;} 
vec3 gq(vec3 p){vec3 q=(p-vec3(0,.262,.66));q.xz=ro(.34)*q.xz;return q;} 
float el2(vec2 p,vec2 r){float k=length(p/r);return k*(k-1.)/max(length(p/(r*r)),1e-4);}
float gl2(vec3 q,out float s){s=sign(q.x);vec2 e=vec2(abs(q.x)-.150,q.y-.118);e.y+=.10*e.x;vec2 r=vec2(.128,.108);return el2(e,r);}
void livro(inout vec2 d,vec3 q,vec3 h,float m){ float t=.0085; float o=bx3(q,h); if(o>.10){ d=U(d,vec2(o,m)); return; }
float c=min(bx3(vec3(q.x,abs(q.y)-h.y+t,q.z),vec3(h.x,t,h.z)-.003)-.003,bx3(q-vec3(0,0,-h.z+t),vec3(h.x,h.y,t)-.003)-.003); d=U(d,vec2(c,m)); d=U(d,vec2(bx3(q-vec3(0,0,-.004),vec3(h.x-.014,h.y-t*2.+.001,h.z-.012)),44.)); }
vec2 obj(int c,vec3 p){ vec2 d=vec2(1e3,0.);
if(c==0){ vec3 q=dq(p); float r=length(q.xy);
d=U(d,vec2(bx(vec2(r-.150,q.z),vec2(.016,.048))-.009,10.));
d=U(d,vec2(bx(vec2(r-.150,q.z-.066),vec2(.015,.007))-.005,11.));
d=U(d,vec2(bx(vec2(r-.134,q.z+.074),vec2(.012,.030))-.007,12.));
if(CF==0){ d=U(d,vec2(max(abs(q.z-.012)-.004,r-.142),13.)); float a=atan(q.y,q.x),s=6.2831853/16.; a-=s*floor(a/s+.5); d=U(d,vec2(length(vec3(r*cos(a)-.124,r*sin(a),q.z-.046))-.0072,14.)); }
float h=clamp((-.17-q.y)/.28,0.,1.); float rr=mix(.034,.047,smoothstep(0.,1.,h)); vec3 k=q-vec3(0,-.31,-.004); float hd=(bx(vec2(length(k.xz*vec2(1.,1.15))-rr,k.y),vec2(.0,.14))-.0)*.8; hd=max(hd-.010,-.02); d=U(d,vec2(smi(hd,length(q-vec3(0,-.165,-.004))-.036,.03),10.));
d=U(d,vec2(bx(vec2(length(q.xz+vec2(0,.004)),q.y+.196),vec2(.041,.009))-.003,11.));
if(CF==0) d=U(d,vec2(eli(q-vec3(0,-.262,.040),vec3(.018,.030,.012)),15.));
vec3 b=p-vec3(.46,.026,.55); b.xz-=vec2(-.018,-.028)*.0; d=U(d,vec2(bx(vec2(length(b.xz),b.y),vec2(.125,.014))-.012,16.)); d=U(d,vec2(bx(vec2(length(b.xz-vec2(.022,-.036)),b.y-.035),vec2(.056,.018))-.008,16.)); }
else if(c==1){ vec3 q=p-vec3(.06,0,.50); q.xz=ro(.16)*q.xz; float r=length(q.xz);
d=U(d,vec2(bx(vec2(r,q.y-.056),vec2(.112,.044))-.012,21.));
float h=clamp((q.y-.112)/.50,0.,1.); vec2 w=vec2(mix(.118,.158,h),mix(.112,.011,pow(h,1.25))); float e=el2(q.xz,w); d=U(d,vec2(max(max(e,q.y-.624),.112-q.y)*.62-.004,20.));
vec3 t=p-vec3(-.315,0,.74); t.xz=ro(-.22)*t.xz; vec3 u=t-vec3(.012,0,-.008); u.xz=ro(.10)*u.xz; float te=CF==0?.0009*(sin(t.x*430.)*sin(t.z*430.+t.y*430.)):0.;
float t1=smi(bx3(t-vec3(0,.0265,0),vec3(.190,.0265,.128)-.0255)-.0255,bx3(t-vec3(-.003,.0775,0),vec3(.187,.0265,.126)-.0255)-.0255,.010); float t2=smi(bx3(u-vec3(0,.129,0),vec3(.170,.0255,.112)-.0245)-.0245,bx3(u-vec3(.003,.178,0),vec3(.168,.0255,.110)-.0245)-.0245,.010);
d=U(d,vec2((t1+te)*.9,25.)); d=U(d,vec2((t2+te)*.9,26.)); }
else if(c==2){ vec3 q=p-vec3(.10,0,.50); q.xz=ro(.30)*q.xz; float r=length(q.xz);
d=U(d,vec2(smi(bx(vec2(r,q.y-.19),vec2(.092,.150))-.036,bx(vec2(r,q.y-.40),vec2(.040,.03))-.01,.06),30.));
d=U(d,vec2(bx(vec2(r,q.y-.445),vec2(.056,.026))-.006,36.)); d=U(d,vec2(bx(vec2(r,q.y-.51),vec2(.016,.05))-.002,36.));
vec3 k=q-vec3(-.03,.578,0); float n=bx3(k,vec3(.066,.016,.032)-.013)-.013; n=smi(n,cap(k,vec3(-.05,.004,0),vec3(-.150,.000,0),.0105),.022); n=smi(n,cap(k,vec3(-.150,.000,0),vec3(-.158,-.022,0),.0095),.01); d=U(d,vec2(n,36.));
vec3 s=p-vec3(-.30,.0,.78); d=U(d,vec2((el2(s.xz,vec2(.215,.150))<.5?max(el2(s.xz,vec2(.215,.150)),abs(s.y-.018)-.010)*.8-.008:1e3),34.));
vec3 g=s-vec3(.005,.070,0); g.xz=ro(.2)*g.xz; float sb=bx3(g,vec3(.128,.040,.084)-.034)-.034; if(CF==0&&g.y>0.) sb+=.0045*smoothstep(.004,-.004,abs(el2(g.xz,vec2(.082,.046)))-.004); d=U(d,vec2(sb*.9,33.)); }
else if(c==3){ vec3 b=p-vec3(0,0,.62),f=b; b.xz=ro(.34)*b.xz; f.xz=ro(.20)*f.xz; livro(d,f-vec3(-.015,.0675,.0),vec3(.405,.0665,.250),45.); livro(d,b-vec3(.0,.1935,.0),vec3(.350,.0575,.222),42.);
vec3 q=gq(p); float s; float e=gl2(q,s); d=U(d,vec2(length(vec2(e,q.z+.12*q.x*q.x))-.0105,40.)); if(CF==0) d=U(d,vec2(max(e,abs(q.z+.12*q.x*q.x)-.003),41.));
vec3 a=vec3(abs(q.x),q.yz); d=U(d,vec2(cap(a,vec3(0.,.150,0.),vec3(.034,.140,0.),.009),40.)); d=U(d,vec2(min(cap(a,vec3(.272,.150,-.008),vec3(.282,.150,-.022),.013),min(cap(a,vec3(.282,.150,-.02),vec3(.270,.140,-.30),.0085),cap(a,vec3(.270,.140,-.30),vec3(.262,.045,-.385),.0095))),40.)); }
else if(c==4){ vec3 q=p-vec3(-.10,0,.58); float r=length(q.xz);
d=U(d,vec2(bx(vec2(r,q.y-.100),vec2(.178,.070))-.030,50.)); d=U(d,vec2(bx(vec2(r,q.y-.196),vec2(.172,.010))-.004,53.));
float a=atan(q.z,q.x); float h=.212+.115*pow(max(0.,1.-r/.165),1.25)+.018*sin(a+r*62.)*smoothstep(.0,.05,r)*smoothstep(.165,.12,r); float cr=max(q.y-h,r-.158)*.50; if(r<.24) d=U(d,vec2(cr-.004,51.));
vec3 k=p-vec3(.288,.198,.60); k.xy=ro(1.02)*k.xy; k.xz=ro(.1)*k.xz; float kr=length(k.xz); d=U(d,vec2(bx(vec2(kr,k.y),vec2(.186,.028))-.010,52.)); }
return d; }
const vec3 LA=vec3(-.02,.375,.60),LB=vec3(10.4,.44,.98),OUR=vec3(.93,.70,.36);
float ld(vec2 p){return (texture(LD,p+.5).r-.5)*.5;}
vec3 dec(vec3 s){s=pow(s,vec3(2.2));return s/max(vec3(.012),1.-s);}
vec3 ac(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
vec4 nz(vec2 t,float c){t=clamp(t,.002,.998)*.5;return vec4(texture(N,vec3(t,c)).r,texture(N,vec3(t+vec2(.5,0),c)).r,texture(N,vec3(t+vec2(0,.5),c)).r,texture(N,vec3(t+.5,c)).r);}
float caixa(vec3 o,vec3 d,out float a){vec3 i=1./d,m=(vec3(-.57,-.02,.10)-o)*i,n=(vec3(.67,.72,1.02)-o)*i;vec3 l=min(m,n),h=max(m,n);a=max(max(l.x,l.y),max(l.z,.0));return min(h.x,min(h.y,h.z));}
float marcha(int c,vec3 p,vec3 s){float a,b=caixa(p,s,a);if(b<=a)return 1.;float t=max(a,.012)+.022*fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))),r=1.;for(int i=0;i<52;i++){float h=obj(c,p+s*t).x;r=min(r,.5+h*17./t);if(r<0.||t>b)break;t+=clamp(h*.6,.006,.045);}r=clamp(r,0.,1.);return r*r*(3.-2.*r);}
vec3 vidro(int c,vec3 p,vec3 s){vec3 v=vec3(1.);if(c==0){vec3 a=dq(p),b=dq(p+s)-a;float t=(.012-a.z)/b.z;vec2 h=a.xy+b.xy*t;float r=length(h);if(t>.02)v=mix(v,vec3(.88)+vec3(1.,.93,.8)*1.5*pow(max(0.,1.-r/.10),2.),smoothstep(.146,.138,r));}
 else if(c==3){vec3 a=gq(p),b=gq(p+s)-a;float t=-a.z/b.z;vec3 h=a+b*t;float u;float e=gl2(h,u);if(t>.02)v=mix(v,vec3(.50,.17,.27),smoothstep(.006,-.006,e));}return v;}
float relevo(vec3 p,vec3 s,vec3 L){vec2 u=(p.xy-L.xy)/L.z;if(bx(u,vec2(.85))>0.||p.z>.045)return 1.;float r=1.;for(int i=0;i<5;i++){float h=.008+.0105*float(i);if(h<p.z)continue;float e=ld(u+s.xy/s.z*(h-p.z)/L.z);r=min(r,smoothstep(-.006,.006,e));}return r;}
void main(){
 vec2 P=mix(J.xy,J.zw,q);float c=floor((P.x+3.)/2.);c=clamp(c,0.,7.);float ay=P.y;if(ay>1.10){ay=mod(ay-1.10,.60);ay=1.10-min(ay,.60-ay);} // acima do que foi calculado, a parede se espelha
 vec2 t=vec2((P.x+3.-2.*c+.0071428)/2.0142857,1.-(ay+.75+.0071428)/1.9142857);
 vec2 t0=vec2((P.x-2.6+.0071428)/2.0142857,t.y);if(vago>0.&&c>2.){c=0.;t=t0;} // na abertura a parede segue lisa depois do protetor
 // a parede acaba numa aresta só; além dela fica a foto (transparente). Aqui saem o filete de luz da espessura e a sombra macia que a parede deixa na foto
 float px=max(fwidth(P.x),1e-5),den=(vao.x<.5?P.x:P.y)-vao.y,cob=smoothstep(-px*.6,px*.6,den);vec4 VO=vec4(0.);
 if(cob>0.){float g0=vao.z;float m=.30*exp(-den/(g0*7.))+.26*exp(-den/(g0*1.6));VO=vec4(vec3(.17,.09,.13)*m,m);float f=smoothstep(g0+px*.6,g0-px*.6,den);VO=mix(VO,vec4(mix(vec3(.80,.66,.70),vec3(.95,.85,.82),clamp(den/g0,0.,1.)),1.),f);if(cob>=1.){O=VO;return;}}
 vec4 g=nz(t,c);vec3 a=dec(texture(A,vec3(t,c)).rgb),k=pow(texture(K,vec3(t,c)).rgb,vec3(2.2));if(vago>0.&&c==2.&&P.x>2.6){float w=smoothstep(2.6,2.97,P.x)*vago;a=mix(a,dec(texture(A,vec3(t0,0.)).rgb),w);k=mix(k,pow(texture(K,vec3(t0,0.)).rgb,vec3(2.2)),w);}
 float eo=0.;if(ouro>0.&&c==6.){vec2 u=(P-LB.xy);eo=smoothstep(-.10,.10,ouro*1.75-.80-(u.x*.8-u.y*.5));if(eo>0.){vec4 g2=nz(t,8.);a=mix(a,dec(texture(A,vec3(t,8.)).rgb),eo);k=mix(k,pow(texture(K,vec3(t,8.)).rgb,vec3(2.2)),eo);g=mix(g,g2,step(.5,eo));}}
 vec3 rd=normalize(vec3(0.,P.y-.95,-4.2));float zp,yp;vec3 np=vec3(0,0,1);
 if(P.y>0.){zp=0.;yp=P.y;}else{float tt=.95/(.95-P.y);zp=4.2-4.2*tt;yp=0.;np=vec3(0,1,0);if(zp>1.292){zp=1.30;np=vec3(0,0,1);yp=.95+(P.y-.95)*(2.9/4.2);if(yp<-.145){zp=1.18;yp=.95+(P.y-.95)*(3.02/4.2);}}}
 float gr=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
 // contorno: separa o que está na frente do que está atrás, em vez de misturar os dois
 vec4 gA=g,gB=g;vec3 aA=a,aB=a,kA=k,kB=k;float wA=1.;
 if(eo<=0.||eo>=1.){int ly=eo>=1.?8:int(c);float lc=float(ly);vec2 T=vec2(textureSize(N,0).xy)*.5,st=clamp(t,.003,.997)*T-.5,f=fract(st),o=floor(st);ivec2 oi=ivec2(o),qz=ivec2(0,int(T.y)),qn=ivec2(int(T.x),0),lm=ivec2(T)-1;float zz[4],ny[4];vec4 bw=vec4((1.-f.x)*(1.-f.y),f.x*(1.-f.y),(1.-f.x)*f.y,f.x*f.y);float lo=9.,hi=-1.,nl0=9.,nh0=-1.;
  for(int i=0;i<4;i++){ivec2 e=oi+ivec2(i&1,i>>1);zz[i]=texelFetch(N,ivec3(e+qz,ly),0).r;ny[i]=texelFetch(N,ivec3(e+qn,ly),0).r;lo=min(lo,zz[i]);hi=max(hi,zz[i]);nl0=min(nl0,ny[i]);nh0=max(nh0,ny[i]);}
  bool ez=hi-lo>.012&&hi>.055,en=nh0-nl0>.42&&hi>.055;
  if(ez||en){if(ez)for(int i=0;i<16;i++){float v=texelFetch(N,ivec3(clamp(oi+ivec2((i&3)-1,(i>>2)-1),ivec2(0),lm)+qz,ly),0).r;lo=min(lo,v);hi=max(hi,v);}else{zz=ny;lo=nl0;hi=nh0;}
   float mi=(lo+hi)*.5,zl=0.;for(int i=0;i<4;i++)zl+=bw[i]*zz[i];float gx=mix(zz[1]-zz[0],zz[3]-zz[2],f.y),gy=mix(zz[2]-zz[0],zz[3]-zz[1],f.x);wA=clamp((zl-mi)/max(length(vec2(gx,gy))*esc,.002)+.5,0.,1.);
   gA=gB=vec4(0);aA=aB=kA=kB=vec3(0);float sA=0.,sB=0.;for(int i=0;i<4;i++){vec2 e=(o+vec2(i&1,i>>1)+.5)/T;vec4 gg=nz(e,lc);vec3 aa=dec(texture(A,vec3(e,lc)).rgb),kk=pow(texture(K,vec3(e,lc)).rgb,vec3(2.2));float w=bw[i]+.02;if(zz[i]>mi){gA+=gg*w;aA+=aa*w;kA+=kk*w;sA+=w;}else{gB+=gg*w;aB+=aa*w;kB+=kk*w;sB+=w;}}
   if(sA==0.){gA=g;aA=a;kA=k;wA=0.;}else{gA/=sA;aA/=sA;kA/=sA;}if(sB==0.){gB=g;aB=a;kB=k;wA=1.;}else{gB/=sB;aB/=sB;kB/=sB;}if(ez){gA.z=hi;gB.z=lo;}}}
 vec3 soma=vec3(0.);
 for(int lado=0;lado<2;lado++){float peso=lado==0?wA:1.-wA;if(peso<=.01)continue;if(lado==0){g=gA;a=aA;k=kA;}else{g=gB;a=aB;k=kB;}
 float z=g.z*1.4+(gr-.5)*.0055;vec2 nn=(g.xy-.5)*2.;nn*=smoothstep(.0,.04,length(nn));vec3 n=vec3(nn,sqrt(max(0.,1.-dot(nn,nn))));float me=smoothstep(.80,.94,g.w);
 vec3 p;if(abs(z-zp)<.035&&dot(n,np)>.86&&me<.5){p=vec3(P.x,yp,zp);n=np;}else{p=vec3(P.x,.95+(P.y-.95)*(4.2-z)/4.2,z);n=normalize(n);}
 vec3 s=normalize(sol);vec3 x=a*amb;
 {vec2 w=vec2((P.x-al.x+1.6)/3.2,1.-(P.y+.75)/1.9);if(w.x>0.&&w.x<1.){float f=smoothstep(0.,.18,w.x)*smoothstep(1.,.82,w.x);vec3 b=vec3(0.);for(int i=0;i<6;i++)if(rb[i]>0.)b+=rb[i]*dec(texture(RB,vec2((w.x+float(i%3))/3.,(w.y+float(i/3))/2.)).rgb);x+=b*f*cor*E*.1666;}}
 float nl=dot(n,s);vec2 go=p.xy-s.xy*(p.z/s.z)-al.xy;go.x+=.22*go.y;
 float ja=smoothstep(.05,-.05,bx(go,al.zw))*mix(1.,smoothstep(0.,.05,abs(go.x-.02)-.012)*smoothstep(0.,.05,abs(go.y-.26)-.012),1.-junta);
 if(p.y<-.148&&p.z<1.27)ja=0.;
 if(ja>0.&&nl>0.){int o=int(floor(p.x*.5+.5));vec3 v=vec3(1.);vec3 pp=p+n*.013;for(int i=0;i<2;i++){int oc=i==0?o:(sol.x<0.?o-1:o+1);if(oc>=0&&oc<(vago>0.?2:5)){vec3 l=pp-vec3(2.*float(oc),0,0);v*=marcha(oc,l,s);if(v.x>0.)v*=vidro(oc,l,s);}}
  v*=relevo(p,s,LA);if(eo>0.)v*=mix(1.,relevo(p,s,LB),eo);
  if(junta>0.&&eo<1.){ // as sombras dos objetos se juntam e viram o monograma
   vec2 w=p.xy-s.xy*(p.z/s.z);float m=smoothstep(.35,.95,junta),d=9.;for(int i=0;i<4;i++){vec2 u=(w-sil[i].xy)/sil[i].z;float e=(texture(SI,vec2((clamp(u.x,-.5,.5)+.5+float(i))/4.,.5+clamp(u.y,-.5,.5))).r-.5)*.5+max(0.,max(abs(u.x),abs(u.y))-.5);d=smi(d,e*sil[i].z,.05);}
   float l=ld((w-LB.xy)/LB.z)*LB.z+max(0.,bx((w-LB.xy)/LB.z,vec2(.5)));d=mix(d,l,m);float f=mix(.030,.006,m)+.20*m*(1.-m);v*=mix(1.,smoothstep(-f,f,d),smoothstep(.02,.14,junta)*(1.-eo));}
  vec3 L=cor*E*ja*v;x+=k/3.14159*L*nl;
  if(g.w>.06){float r=mix(mix(.50,.20,smoothstep(.1,.55,g.w)),.30,me);vec3 h=normalize(s-rd);float nh=max(0.,dot(n,h)),r2=r*r*r*r,D=r2/(3.14159*pow(nh*nh*(r2-1.)+1.,2.));vec3 F=mix(vec3(.045+.955*pow(1.-max(0.,dot(h,s)),5.)),OUR,me);x+=min(F*D*.25/max(.12,-dot(n,rd))*L,vec3(5.));}}
 soma+=peso*min(x,vec3(6.));}
 vec3 x=soma;
 x=ac(x);x=mix(x,vec3(.105,.052,.082),veu.x*smoothstep(veu.y,veu.z,q.x)*mix(.30,1.,smoothstep(.36,.56,q.y))*.82);x=pow(x,vec3(1./2.2));
 x+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5)/255.;O=mix(vec4(x,1.),VO,cob);
}`;
  // segunda passada: alisa o serrilhado das bordas (FXAA curto)
  const FX = `#version 300 es
precision highp float;in vec2 q;out vec4 O;uniform sampler2D T;uniform vec2 d;
void main(){vec3 L=vec3(.299,.587,.114);vec4 m=texture(T,q);float a=dot(texture(T,q+vec2(-d.x,-d.y)).rgb,L),b=dot(texture(T,q+vec2(d.x,-d.y)).rgb,L),c=dot(texture(T,q+vec2(-d.x,d.y)).rgb,L),e=dot(texture(T,q+d).rgb,L),f=dot(m.rgb,L),lo=min(f,min(min(a,b),min(c,e))),hi=max(f,max(max(a,b),max(c,e)));
 if(hi-lo<max(.03,hi*.07)){O=m;return;}vec2 v=vec2(-((a+b)-(c+e)),(a+c)-(b+e));float k=max((a+b+c+e)*.03125,.0078125);v=clamp(v/(min(abs(v.x),abs(v.y))+k),-8.,8.)*d;
 vec4 A=.5*(texture(T,q+v*(1./3.-.5))+texture(T,q+v*(2./3.-.5))),B=A*.5+.25*(texture(T,q-v*.5)+texture(T,q+v*.5));float l=dot(B.rgb,L);O=l<lo||l>hi?A:B;}`;
  // cada parada do dia: direção do sol, centro do facho, cor, força, ambiente, enquadramento (borda direita no computador, centro no celular)
  const DIA = [
    { s: [-0.75, 0.42], a: [0, 0.45], h: 0.80, c: [1.0, 0.87, 0.74], e: 1.75, m: [0.80, 0.78, 0.88], r: 0, x: 0, w: 1, y: 0, f: 0 }, // abertura: o enquadramento sai de abertura()
    { s: [-1.05, 0.55], a: [2.25, 0.38], h: 0.84, c: [1.0, 0.88, 0.70], e: 6.5, m: [0.80, 0.80, 0.86], r: 3.10, x: 2.02, w: 0.92, y: 0.75, f: 226 },
    { s: [-0.25, 1.35], a: [4.02, -0.16], h: 1.12, c: [1.0, 0.95, 0.87], e: 6.6, m: [0.95, 0.95, 0.98], r: 4.92, x: 3.99, w: 0.94, y: 0.76, f: 214 },
    { s: [0.95, 0.46], a: [5.72, 0.30], h: 0.90, c: [1.0, 0.84, 0.62], e: 6.6, m: [0.84, 0.80, 0.82], r: 6.74, x: 5.97, w: 1.0, y: 0.62, f: 206 },
    { s: [1.22, 0.66], a: [7.66, 0.26], h: 0.92, c: [1.0, 0.64, 0.36], e: 7.4, m: [0.70, 0.60, 0.68], r: 8.90, x: 8.05, w: 0.96, y: 0.56, f: 206 },
    { s: [0.20, 0.35], a: [10.4, 0.20], h: 1.00, c: [1.0, 0.70, 0.43], e: 6.4, m: [0.62, 0.52, 0.62], r: 11.74, x: 10.4, w: 0.92, y: 0.86, f: 96 }];
  const PAR = [0, 0.30, 0.445, 0.59, 0.735, 0.87], PAUSA = 0.045, OLHO = 0.2, OLHOC = 0.05; // OLHO: a sala fica mais longe e anda menos que a parede

  function cena() {
    const sec = $('dia'), palco = $('palco'), cv = $('tela'), horas = Array.from($('horas').children), abre = $('abre'), pont = $('ponteiro'), vaoEl = $('vao'), foto = $('foto');
    const parada = () => { raiz.classList.remove('motion'); const n = $('fundo'); if (!n.querySelector('img')) { const i = new Image(); i.alt = 'Dra. Luciana Duran sorrindo, de jaleco branco com mangas de renda, no consultório'; i.src = './assets/' + (innerWidth < 960 ? 'p' : 'g') + '/parado.webp'; n.appendChild(i); } };
    if (!raiz.classList.contains('motion')) return parada();
    const g = cv.getContext('webgl2', { alpha: true, antialias: false, powerPreference: 'high-performance', preserveDrawingBuffer: !!window.__guarda });
    if (!g) return parada();
    const P = g.createProgram(), par = g.getExtension('KHR_parallel_shader_compile'), quadroF = g.createFramebuffer(); let telaT = null; const F2 = g.createProgram(), VS = '#version 300 es\nout vec2 q;void main(){vec2 v=vec2((gl_VertexID<<1)&2,gl_VertexID&2);q=v;gl_Position=vec4(v*2.-1.,0,1);}'; [[P, FS], [F2, FX]].forEach(([pr, fs]) => { [[g.VERTEX_SHADER, VS], [g.FRAGMENT_SHADER, fs]].forEach(([t, s]) => { const o = g.createShader(t); g.shaderSource(o, s); g.compileShader(o); g.attachShader(pr, o); }); g.linkProgram(pr); });
    const compilou = () => new Promise((ok, nao) => { const v = () => { if (par && !g.getProgramParameter(P, par.COMPLETION_STATUS_KHR)) return setTimeout(v, 30); if (g.getProgramParameter(P, g.LINK_STATUS)) ok(); else { if (window.__guarda) console.warn(g.getProgramInfoLog(P), g.getAttachedShaders(P).map((x) => g.getShaderInfoLog(x)).join()); nao(); } }; v(); });
    let hora = 0, par2 = false, W = 0, H = 0, ar = 1, pasta = '', pronto = false, tiles = new Set(), dpr = 1, lento = 0, rodando = false, antes = 0, sujo = true, texto = -2, pv = -1, lado = 750;
    const u = {}, vao = g.createVertexArray();
    const tex = (un, alvo) => { const t = g.createTexture(); g.activeTexture(g.TEXTURE0 + un); g.bindTexture(alvo, t); [g.TEXTURE_MIN_FILTER, g.TEXTURE_MAG_FILTER].forEach((k) => g.texParameteri(alvo, k, g.LINEAR)); [g.TEXTURE_WRAP_S, g.TEXTURE_WRAP_T].forEach((k) => g.texParameteri(alvo, k, g.CLAMP_TO_EDGE)); };
    const pega = async (f) => createImageBitmap(await (await fetch('./assets/' + f)).blob(), { premultiplyAlpha: 'none', colorSpaceConversion: 'none' });
    const img = (un, b) => { tex(un, g.TEXTURE_2D); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, b); };
    async function carrega(p) {
      pasta = p; pronto = false; tiles = new Set(); let feito = false;
      const um = async (i) => { const [a, k, n] = await Promise.all([pega(p + '/a' + i + '.webp'), pega('k' + i + '.webp'), pega('n' + i + '.webp')]); if (pasta !== p) return; if (!feito) { feito = true; lado = n.width / 2; [a, k, n].forEach((b, j) => { tex(j, g.TEXTURE_2D_ARRAY); g.texStorage3D(g.TEXTURE_2D_ARRAY, 1, j === 2 ? g.R8 : g.RGBA8, b.width, b.height, 9); }); } [a, k, n].forEach((b, j) => { g.activeTexture(g.TEXTURE0 + j); g.texSubImage3D(g.TEXTURE_2D_ARRAY, 0, 0, 0, i, b.width, b.height, 1, j === 2 ? g.RED : g.RGBA, g.UNSIGNED_BYTE, b); }); tiles.add(i); sujo = true; };
      await Promise.all([um(2), um(0), Promise.all([pega('ld.webp'), pega('silhuetas.webp'), pega('rebote.webp')]).then((b) => b.forEach((x, i) => img(3 + i, x))), compilou()]); if (pasta !== p) return;
      const nu = g.getProgramParameter(P, g.ACTIVE_UNIFORMS); for (let i = 0; i < nu; i++) { const k = g.getActiveUniform(P, i).name.replace('[0]', ''); u[k] = g.getUniformLocation(P, k); }
      g.useProgram(P); ['A', 'K', 'N', 'LD', 'SI', 'RB'].forEach((k, i) => g.uniform1i(u[k], i));
      pronto = sujo = true; acorda(); requestAnimationFrame(() => { raiz.classList.add('viva'); setTimeout(() => { vaoEl.style.clipPath = 'none'; }, 700); });
      const resto = async () => { for (const i of [1, 3, 4, 5, 6, 8, 7]) { if (pasta !== p) return; await um(i); acorda(); } };
      if (document.readyState === 'complete') resto(); else addEventListener('load', resto, { once: true });
    }
    function mede() {
      W = palco.clientWidth; H = palco.clientHeight; ar = W / H; const area = W < 960 ? 0.95e6 : 2.1e6; dpr = Math.min(devicePixelRatio || 1, 2, Math.sqrt(area / (W * H))) * (lento >= 40 ? 0.66 : 1);
      const p = W < 960 ? 'p' : 'g'; if (p !== pasta) carrega(p).catch(parada); abertura(); poe(AB.J); if (!raiz.classList.contains('viva')) vaoEl.style.clipPath = AB.cel ? `inset(0 0 ${H - AB.a}px 0)` : `inset(0 0 0 ${AB.a}px)`; sujo = true;
    }
    // abertura: a parede cobre a foto até uma aresta só (em pé no computador, deitada no celular). Ao rolar, a parede corre por cima da foto e traz a primeira cena
    const AB = {}, topoEls = ['.marca', '.menu-bt', ...Array.from(document.querySelectorAll('.topo__nav a'), (e) => e)].map((e) => typeof e === 'string' ? document.querySelector(e) : e).map((e) => ({ e }));
    function abertura() {
      const cel = AB.cel = W < 960, util = H - 36, J1 = quadro({ ...DIA[1], i: 1, t: 0 }, ar < 0.95), w = J1[2] - J1[0], s = AB.s = W / w; let a, y0;
      topoEls.forEach((o) => { const r = o.e.getBoundingClientRect(); const f = r.width && o.e.matches('nav a') ? 11 : 0; o.l = r.left + f; o.r = r.right - f; });
      if (cel) {
        a = Math.max(250, util - (H < 700 ? 18 : 30) - abre.offsetHeight - (H < 700 ? 20 : 28)); abre.style.top = a + (H < 700 ? 20 : 28) + 'px'; palco.style.setProperty('--at', a + 'px');
        y0 = Math.max(0.76, J1[3] - (H - a) / s + 0.10); AB.J = [J1[0], y0, J1[2], y0 + H / s]; AB.v = [1, y0 + (H - a) / s, 2.2 / s];
        AB.f = Math.max(W / 1300, W < 600 ? mix(0.42, 0.54, tr(a, 330, 520)) : Math.min(W / 965, (a - 80) / 620)); AB.y = Math.min(0, (H < 700 ? 66 : 74) - 258 * AB.f); AB.sol = [(J1[0] + J1[2]) / 2 - 0.02, AB.v[1] - 0.42];
      } else {
        abre.style.top = ''; a = Math.round(W * 0.5); topoEls.forEach((o) => { if (o.r > o.l && a > o.l - 10 && a < o.r + 10 && o.l > W * 0.4) a = Math.round(o.l - 12 < W * 0.475 ? o.r + 12 : o.l - 12); });
        const x0 = 2.74; y0 = 0.02; AB.J = [x0, y0, x0 + w, y0 + H / s]; AB.v = [0, x0 + a / s, 2.6 / s]; AB.f = Math.max((W - a) / 1270, H / (H < 860 ? 1080 : 1215)); AB.y = Math.min(0, 86 - 258 * AB.f); AB.sol = [x0 + a / s * 0.52, 0.62];
      }
      AB.a = a;
    }
    function poe(J) { // foto, texto e topo para este enquadramento
      const s = W / (J[2] - J[0]), a = J === poe.no ? (AB.cel ? -99 : W + 99) : AB.cel ? (J[3] - AB.v[1]) * s : (AB.v[1] - J[0]) * s, fora = AB.cel ? a < -40 : a > W + 60, d = a - AB.a;
      if (a !== poe.a) { poe.a = a; topoEls.forEach((o) => { const v = AB.cel ? a > 34 : (o.l + o.r) / 2 > a; if (v !== o.v) { o.v = v; o.e.classList.toggle('sobre', v); } const m = !AB.cel && a > o.l && a < o.r; if (m || o.m) o.e.style.setProperty('--e', (a - o.l).toFixed(1) + 'px'); if (m !== o.m) { o.m = m; o.e.classList.toggle('meio', m); } }); palco.style.setProperty('--ax', (AB.cel ? W : a).toFixed(1) + 'px'); palco.style.setProperty('--av', (AB.cel ? 1 - tr(a, -10, 90) : 1).toFixed(3)); abre.style.transform = `translate(${AB.cel ? 0 : d.toFixed(1)}px,${(AB.cel ? d : (J[3] - AB.J[3]) * s).toFixed(1)}px)`; }
      if (fora !== poe.f) { poe.f = fora; vaoEl.style.visibility = fora ? 'hidden' : ''; } if (fora) return;
      foto.style.transform = `translate(${(W - 1327 * AB.f + 1 + (AB.cel ? 0 : d * OLHO)).toFixed(2)}px,${(AB.y + (AB.cel ? d * OLHOC : 0)).toFixed(2)}px) scale(${AB.f.toFixed(5)})`;
    }
    function dia(p) { // interpola a hora
      let i = 0; while (i < 4 && p > PAR[i + 1]) i++; const a = PAR[i] + (i ? PAUSA : 0.012), b = PAR[i + 1] - PAUSA, t = suave(tr(p, a, b)), A = DIA[i], B = DIA[i + 1], v = (k) => A[k].map((x, j) => mix(x, B[k][j], t)), n = (k) => mix(A[k], B[k], t);
      return { i, t, s: v('s'), a: v('a'), c: v('c'), e: n('e'), h: n('h'), m: v('m'), r: n('r'), x: n('x'), w: n('w'), y: n('y'), f: n('f') };
    }
    function quadro(d, cel) {
      let h = mix(1.5, 1.72, d.i === 4 ? d.t : 0), w = h * ar, J; const q = d.i === 4 ? d.t : 0;
      if (!cel) { const pa = 1 - q, m = mix(mix(3.1, 3.4, q), Math.max(2.44, 1.05 * ar), pa); if (w > m) { w = m; h = w / ar; } if (ar < 1.45) { w = Math.max(w, 2.05); h = Math.min(1.9, w / ar); w = h * ar; } const xr = mix(d.r, 10.4 + w / 2, q), y1 = mix(0.92, 1.09, q) - Math.max(0, 1.5 - h) * 0.42 * pa + Math.max(0, h - 1.72) * 0.3; J = [xr - w, y1 - h, xr, y1]; }
      else { w = Math.max(d.w, mix(H < 720 ? 1.92 : 1.72, 1.85, q) * ar); h = w / ar; const y1 = d.y + (d.f + (W > 600 ? 80 * (1 - q) : 0)) / H * h; J = [d.x - w / 2, y1 - h, d.x + w / 2, y1]; } return J;
    }
    function pinta(p, tempo) {
      const w0 = Math.round(W * dpr), h0 = Math.round(H * dpr); if (cv.width !== w0 || cv.height !== h0) { cv.width = w0; cv.height = h0; telaT = null; }
      if (!telaT) { if (pinta.t) g.deleteTexture(pinta.t); tex(6, g.TEXTURE_2D); telaT = pinta.t = g.getParameter(g.TEXTURE_BINDING_2D); g.texStorage2D(g.TEXTURE_2D, 1, g.RGBA8, w0, h0); g.bindFramebuffer(g.FRAMEBUFFER, quadroF); g.framebufferTexture2D(g.FRAMEBUFFER, g.COLOR_ATTACHMENT0, g.TEXTURE_2D, telaT, 0); }
      const d = dia(p), cel = ar < 0.95, fim = tr(p, PAR[5] - PAUSA - 0.02, PAR[5] - PAUSA + 0.02); const q = d.i === 4 ? d.t : 0; let J = quadro(d.i ? d : { ...DIA[1], i: 1, t: 0 }, cel); if (!d.i) { J = J.map((v, k) => mix(AB.J[k], v, d.t)); d.a = [mix(AB.sol[0], DIA[1].a[0], d.t) + (1 - d.t) * tempo, mix(AB.sol[1], DIA[1].a[1], d.t)]; } if (d.i) poe.no = J; poe(J); const h = J[3] - J[1];
      if (q > 0) { const fy = Math.round((J[3] + 0.05) / h * H + (cel ? 14 : 34)); if (fy !== pinta.fy) { pinta.fy = fy; palco.style.setProperty('--fy', fy + 'px'); } }
      const k = cel ? 0.55 : 1, s = [d.s[0] * k, d.s[1], 1]; const jt = tr(p, 0.785, 0.905), ou = suave(tr(p, 0.905, 0.975));
      g.bindFramebuffer(g.FRAMEBUFFER, quadroF); g.viewport(0, 0, w0, h0); g.useProgram(P); g.bindVertexArray(vao); g.uniform4fv(u.J, J); g.uniform1f(u.esc, 1.25 * (J[2] - J[0]) / 2.0143 * lado / w0); g.uniform3fv(u.sol, s); g.uniform4f(u.al, d.a[0] + (cel ? 0 : 0.08 * (1 - q) * (d.i ? 1 : d.t)), d.a[1], mix(cel ? 0.62 : 0.86, 0.70, d.i ? 0 : 1 - d.t), d.h); g.uniform3fv(u.vao, d.i ? [1, 99, 1] : AB.v); g.uniform1f(u.vago, d.i ? 0 : 1 - tr(d.t, 0.9, 1)); g.uniform3fv(u.cor, d.c); g.uniform1f(u.E, d.e); g.uniform3fv(u.amb, d.m.map((x) => x * 0.88));
      g.uniform1f(u.ouro, tiles.has(8) ? ou : 0); g.uniform1f(u.junta, jt); const he = d.i === 0 ? 1 - d.t : 0, es = ar < 1.45 ? 0.05 : 0; if (!cel) g.uniform3f(u.veu, (1 - q) * (1 - 0.72 * he), 0.54 + es, 0.37 + es); else g.uniform3f(u.veu, 0, 0.5, 0.2);
      const r = [0, 0, 0, 0, 0, 0]; r[d.i] = d.i ? 1 - d.t : 0; r[d.i + 1] = d.t; g.uniform1fv(u.rb, r);
      const j = suave(tr(jt, 0.05, 0.72)), amp = cel ? 0.36 : 1, S = [[-1.02, 0.42, 0.82], [-0.36, 0.40, 0.80], [0.36, 0.36, 0.66], [1.0, 0.33, 0.60]].flatMap((v, i) => [(cel ? d.x : 10.4) + mix(v[0] * amp, [-0.20, -0.06, 0.06, 0.18][i], j), mix(v[1], 0.44, j), v[2] * (cel ? 0.75 : 1) * mix(1, 0.9, j), 0]); g.uniform4fv(u.sil, S);
      g.drawArrays(g.TRIANGLES, 0, 3); g.bindFramebuffer(g.FRAMEBUFFER, null); g.useProgram(F2); if (!pinta.d) { pinta.d = g.getUniformLocation(F2, 'd'); g.uniform1i(g.getUniformLocation(F2, 'T'), 6); } g.uniform2f(pinta.d, 1 / w0, 1 / h0); g.drawArrays(g.TRIANGLES, 0, 3);
    }
    function passo(agora) {
      const dt = antes ? Math.min(0.05, (agora - antes) / 1000) : 1 / 60;
      if (antes) { const f = agora - antes; if (f > 30 && f < 200) { if (++lento === 40) mede(); } else if (lento < 40 && lento > 0) lento -= 0.5; } antes = agora;
      const r = sec.getBoundingClientRect(), vista = r.bottom > 0 && r.top < innerHeight, alvo = lim(-r.top / Math.max(1, r.height - H)); pv = pv < 0 ? alvo : pv + (alvo - pv) * (1 - Math.exp(-dt * 7.5)); if (Math.abs(alvo - pv) < 0.0004) pv = alvo;
      const p = pv, i = p < 0.10 ? -1 : [1, 2, 3, 4].findIndex((k) => Math.abs(p - PAR[k]) < PAUSA + 0.022), fim = p > 0.955, tx = fim ? 9 : i === -1 && p >= 0.10 ? -2 : i;
      if ((p > 0.225) !== passo.an) { passo.an = p > 0.225; palco.classList.toggle('anda', passo.an); }
      if (tx !== texto) { texto = tx; abre.classList.toggle('some', tx !== -1); horas.forEach((l, n) => l.classList.toggle('vez', n === tx)); palco.classList.toggle('fim', fim); }
      const so = 1 - tr(p, 0.012, 0.075); if (so !== passo.so) { passo.so = so; abre.style.opacity = so.toFixed(3); palco.style.setProperty('--vo', so.toFixed(3)); } palco.style.setProperty('--vt', (suave(tr(p, 0.05, 0.22)) * (1 - 0.4 * tr(p, 0.79, 0.84)) * (1 - tr(p, 0.92, 0.96))).toFixed(3));
      const viva = p < PAR[1] - PAUSA; if (viva) { hora += dt; sujo = sujo || (par2 = !par2); }
      if ((p > 0.80) !== passo.po) { passo.po = p > 0.80; palco.classList.toggle('poente', passo.po); }
      pont.style.transform = 'rotate(' + (-78 + 156 * tr(p, 0, 0.9)).toFixed(2) + 'deg)';
      if (pronto && vista && (sujo || pv !== passo.u)) { pinta(p, 0.13 * Math.sin(hora * 0.21)); passo.u = pv; sujo = false; }
      if (vista && !document.hidden && (pv !== alvo || viva)) requestAnimationFrame(passo); else { rodando = false; antes = 0; }
    }
    function acorda() { if (!rodando) { rodando = true; antes = 0; requestAnimationFrame(passo); } }
    addEventListener('scroll', acorda, { passive: true }); document.addEventListener('visibilitychange', acorda); new ResizeObserver(() => { mede(); acorda(); }).observe(palco);
    cv.addEventListener('webglcontextlost', (e) => { e.preventDefault(); parada(); }); mede(); if (document.fonts) document.fonts.ready.then(() => { mede(); acorda(); });
  }

  /* ---------- Quando foi a última vez? ---------- */
  const CASOS = [
    ['Uma pinta mudou', 'Marque logo.', 'Mudou de cor, de tamanho ou de formato, coça ou sangra? Não espere a data do retorno. Só o exame no consultório diz o que é.', 0],
    ['Espinha que não passa', 'Marque nas próximas semanas.', 'Se já dura meses, dói ou deixa marca, vale uma consulta em qualquer idade. Evite espremer e leve o que você já usou.', 1],
    ['Queda de cabelo', 'Marque nas próximas semanas.', 'Repare há quanto tempo começou. Leve exames recentes e a lista dos remédios que você toma.', 1],
    ['Mancha nova', 'Marque nas próximas semanas.', 'Use protetor solar e evite passar cremes por conta própria antes da consulta. Se ela muda rápido ou machuca, marque logo.', 1],
    ['Nada me incomoda', 'Escolha um mês do ano.', 'A consulta de prevenção olha a pele inteira. De quanto em quanto tempo voltar, a médica combina com você.', 2]];
  function ultima() {
    const e = { caso: 0, para: 0, turno: 0, vez: 0 }, G = { para: ['é para mim', 'é para uma criança', 'é para outra pessoa da família'], turno: ['de manhã', 'à tarde', 'no sábado'], vez: ['É a primeira consulta', 'É um retorno'] };
    const lista = Array.from($('casos').querySelectorAll('button')), marca = (bs, i) => bs.forEach((b, n) => { b.setAttribute('aria-checked', n === i); b.tabIndex = n === i ? 0 : -1; });
    const radio = (bs, faz) => bs.forEach((b, i) => { b.addEventListener('click', () => faz(i)); b.addEventListener('keydown', (ev) => { const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[ev.key]; if (!d) return; ev.preventDefault(); const j = (i + d + bs.length) % bs.length; faz(j); bs[j].focus(); }); });
    const caso = (i) => { e.caso = i; marca(lista, i); const c = CASOS[i]; $('resp-t').textContent = c[1]; $('resp-p').textContent = c[2]; $('relogio').dataset.vez = c[3]; $('relogio').style.setProperty('--h', i); };
    const recado = () => { const n = $('nome').value.trim(); const t = 'Olá! Vim pelo site e quero marcar uma consulta com a Dra. Luciana Duran. A consulta ' + G.para[e.para] + '. ' + G.vez[e.vez] + '. Prefiro ' + G.turno[e.turno] + '. Quais horários vocês têm?' + (n ? ' Meu nome é ' + n + '.' : ''); $('recado').textContent = t; $('enviar').href = zap(t); };
    radio(lista, caso); caso(0);
    ['para', 'turno', 'vez'].forEach((k) => { const bs = Array.from($(k).querySelectorAll('button')); const faz = (i) => { e[k] = i; marca(bs, i); recado(); }; radio(bs, faz); marca(bs, 0); }); $('nome').addEventListener('input', recado); recado();
  }

  /* ---------- Aberto agora ---------- */
  function agenda() {
    const f = new Intl.DateTimeFormat('en-US', { timeZone: 'America/Sao_Paulo', weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(new Date()), v = (t) => f.find((x) => x.type === t).value, d = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].indexOf(v('weekday')), h = +v('hour') + +v('minute') / 60, l = $('semana').querySelectorAll('li')[d];
    if (l) { l.classList.add('hoje'); if (h >= 7 && h <= 20) l.style.setProperty('--agora', ((h - 7) / 13 * 100).toFixed(1) + '%'); }
  }
  menu(); ultima(); agenda(); cena();
})();
