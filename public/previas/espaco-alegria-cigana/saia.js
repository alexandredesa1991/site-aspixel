/* Saia cigana vista de cima, calculada ao vivo: pano, babados, estampa, xale de franja, leque e véu */
(function () {
  'use strict';
  const COM = `#version 300 es
  precision highp float;precision highp int;
  uniform vec4 cam;      // centro x,y do palco, escala x,y (unidades -> tela)
  uniform vec4 ro;       // raio da cintura, raio da barra, giro, atraso da barra
  uniform vec4 es;       // abertura do pano 0..1, recolhe em rosa 0..1, balanço, fase
  uniform vec4 lq;       // leque: x, y, abertura (rad), raio
  uniform vec2 lr;       // leque: direção, presença
  uniform vec3 cor,cor2; // cor do pano, cor do véu
  const float PI=3.14159265;const vec3 Lz=normalize(vec3(-.58,.62,.60));
  float h1(float n){return fract(sin(n*127.1)*43758.5453);}
  float h2(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
  float ru(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
  float fbm(vec2 p){return ru(p)*.55+ru(p*2.1+7.)*.28+ru(p*4.3+3.)*.17;}
  `;
  const PANO = `
  const vec4 TI=vec4(0.,.34,.67,1.);
  float fase(float th,float t){return 11.*th+1.25*sin(2.*th+.8)+.75*sin(3.*th+2.1+es.w*.25)+t*(1.2+2.6*es.y);}
  // altura e desvio do pano num ponto do molde
  void dobra(float th,float t,float q,float k,out float z,out float d,out float dr){
    float ab=es.x,p1=fase(th,t),a1=(.098-.062*ab)*smoothstep(-.12,.75,t)+.012,p2=23.*th+2.*sin(3.*th+.4)-t*2.2+es.w*.5,a2=(.046-.016*ab)*(.25+.75*t);
    float n3=47.+k*10.,p3=n3*th+1.6*sin(5.*th+k)+k*2.,g=(1.-.35*ab);float beb=q*q*(k<1.5?.040:.050)*g,fr=exp(-q*4.)*.013*g;
    float p4=n3*2.*th+k,p5=61.*th+2.4*sin(4.*th+1.)+1.7*sin(7.*th)-t*3.,a5=(.0125-.004*ab)*smoothstep(.0,.35,t)*(.55+.45*sin(3.*th+t*4.));
    z=a1*cos(p1)+a2*cos(p2)+beb*cos(p3)+fr*cos(p4)+a5*cos(p5)+es.z*.05*sin(3.*th+es.w*2.)*t+.10*(1.-t)-k*.012;
    d=(1.05-.45*ab)*sin(p1)/11.+.80*sin(p2)/23.*t+.55*sin(p5)/61.*t+(.9*q*q)*sin(p3)/n3*g+.5*fr/.011*sin(p4)/(n3*2.);
    dr=.030*q*q*sin(p3*.5+1.)*g+.016*t*sin(p1+1.);
    z+=es.y*(.35*t*(1.-.2*k));
  }
  vec3 ponto(float th,float t,float q,float k){float z,d,dr;dobra(th,t,q,k,z,d,dr);float r=mix(ro.x,ro.y,t)+dr*(ro.y-ro.x);r=max(r,.0);float esc=min(1.,(ro.y-ro.x)*1.25);
    float a=th+d+ro.z-ro.w*t*t-es.y*3.2*t;return vec3(cos(a)*r,sin(a)*r,z*esc);}
  float alt(float th,float t){float k=t<TI.y?0.:t<TI.z?1.:2.,a=TI[int(k)],b=TI[int(k)+1],z,d,dr;dobra(th,t,clamp((t-a)/(b-a),0.,1.),k,z,d,dr);return z*min(1.,(ro.y-ro.x)*1.25);}
  `;
  const VS = COM + PANO + `
  in vec2 a;uniform float ca;uniform vec2 dim;out vec3 P,N;out vec4 u;out float sb,ao;
  void main(){float th=a.x*2.*PI,q=a.y,t,k=ca,s=0.;
    if(ca<2.5){float t0=TI[int(ca)],t1=TI[int(ca)+1]+(ca<1.5?.045:0.);t=mix(t0,t1,q);}else{t=q;k=0.;} // 3 = xale
    float e=1./dim.x*2.*PI,f=.006;vec3 p,px,py;
    if(ca<2.5){p=ponto(th,t,q,k);px=ponto(th+e,t,q,k);py=ponto(th,t+f,q+f*3.,k);}
    else{float w=.285/max(.2,ro.y-ro.x)*(1.-smoothstep(.0,.26,es.y));t=q*w;p=ponto(th,t,.0,0.);px=ponto(th+e,t,.0,0.);py=ponto(th,t+f,.0,0.);float up=.030+.02*q;p.z+=up;px.z+=up;py.z+=up;s=w;}
    N=normalize(cross(px-p,py-p));if(N.z<0.)N=-N;
    // sombra que uma dobra joga na outra
    float r=max(.05,length(p.xy)),oc=0.;vec2 rd=p.xy/r,tg=vec2(-rd.y,rd.x),l=normalize(Lz.xy);float sl=Lz.z/length(Lz.xy);
    for(int i=1;i<=4;i++){float d=float(i)*.034;float hz=alt(th+dot(l,tg)*d/r,clamp(t+dot(l,rd)*d/max(.15,ro.y-ro.x),0.,1.));oc=max(oc,smoothstep(.0,.045,hz-(p.z+d*sl*.92)));}
    sb=1.-oc;float zz=alt(th,t);float me=.25*(alt(th+.09,t)+alt(th-.09,t)+alt(th,min(1.,t+.09))+alt(th,max(0.,t-.09)));ao=smoothstep(-.085,.06,zz-me);
    P=p;u=vec4(a.x,q,t,s);gl_Position=vec4((p.xy*(1.+p.z*.16)-cam.xy)*cam.zw,-p.z*.4,1.);}`;
  const LUZ = `
  uniform sampler2D T;in vec3 P,N;in vec4 u;in float sb,ao;out vec4 o;uniform float ca;
  // sombra do leque aberto sobre o que está embaixo
  float somL(vec2 p,float s){if(lr.y<.01)return 0.;vec2 d=p-lq.xy-vec2(.05,-.055);float r=length(d),a=atan(d.y,d.x)-lr.x;a=mod(a+PI,2.*PI)-PI;float m=smoothstep(s,-s,r-lq.w)*smoothstep(s,-s,(abs(a)-lq.z*.5)*max(r,.05));return m*lr.y;}
  // desenho da franja: devolve a cobertura do fio
  vec2 fio(vec2 q,float g){float y=q.y,X=q.x*96.+(.55*sin(q.x*31.+g)+.30*sin(q.x*113.+g*1.6))*y*y*1.5;float id=floor(X),l=fract(X)-.5;
    float w=fwidth(X)*.7+.004;float tr=abs(fract(y/.36+.5)*2.-1.);float d=abs(abs(l)-.5*tr);float re=smoothstep(.055+w,.055,d);re=max(re,smoothstep(.13+w,.10,length(vec2(min(abs(l),.5-abs(l)),(min(y,abs(y-.18)))*2.2))));if(y>.36)re=0.;
    float ab=.07+.40*smoothstep(.36,.75,y);float s2=l/ab;float k=(s2*.5+.5)*6.;float wk=fwidth(k)*.8+.02;float f=abs(fract(k)-.5);float c=.86+.14*h1(id*7.+floor(k));float st=step(.36,y)*step(y,c)*smoothstep(1.04,.98,abs(s2))*smoothstep(.40+wk,.40-wk,f*mix(.85,1.12,smoothstep(.4,.9,y)));float no=smoothstep(.17+w,.13,length(vec2(l,(y-.38)*2.4)));
    return vec2(max(max(re,st),no),id*7.+floor(k)*step(.36,y));}
  vec3 ouro(vec3 n,vec2 q){float lo=1./(1.+fwidth(q.x)*1.2);float b=sin(q.x+q.y*2.2)*sin(q.x-q.y*2.2);vec3 m=normalize(n*vec3(.7,.7,1.)+vec3(.50*cos(q.x)*lo,.50*b*lo,0.));float s=pow(max(0.,dot(reflect(-Lz,m),vec3(0,0,1))),9.);float d=max(0.,dot(m,Lz));return vec3(.80,.52,.15)*(.66+.55*d)+vec3(1.,.84,.45)*s*.80;}
  vec3 pano(vec3 al,vec3 n,float s,float a,float br){float d=dot(n,Lz);float w=max(0.,(d+.28)/1.28);float f=pow(1.-max(0.,n.z),2.2);vec3 h=normalize(Lz+vec3(0,0,1));float sp=pow(max(0.,dot(n,h)),26.)*.6+pow(max(0.,dot(n,h)),7.)*.22;
    vec3 fundo=al*al*1.15;vec3 c=mix(fundo*.55,al,a)*(vec3(.46,.43,.46)*(.55+.45*a)+vec3(1.12,1.05,.95)*w*mix(.20,1.,s));return c+(al*.65+.35)*sp*br*mix(.25,1.,s)+al*f*.22*(.4+.6*s);}
  `;
  const FS = COM + LUZ + `void main(){vec3 n=normalize(N);float s=mix(.0,1.,sb);s*=1.-.62*somL(P.xy,.05);vec3 c;
    vec2 m=vec2(u.x*7.,u.z*1.36+.12);float tr=ru(m*vec2(420.,420.));n=normalize(n+vec3((ru(m*38.)-.5)*.10,(ru(m*38.+9.)-.5)*.10,0.));
    if(ca<2.5){vec4 x=texture(T,m+vec2(ca*.37,0.));x.a*=1.-smoothstep(.15,.75,es.y);vec3 base=cor*(.93+.12*fbm(m*3.));base=mix(base,base*vec3(1.05,.86,.92),smoothstep(.0,1.,u.z)*.35);vec3 al=mix(base,x.rgb*mix(vec3(1.),cor*.5+.5,.25),x.a);al*=.94+.10*tr;
      // costura e franzido no começo de cada babado
      float so=ca>.5?smoothstep(.16,.02,u.y):0.;float a=ao*(1.-.70*so);s*=1.-.80*so;
      float f=smoothstep(.0,.4,u.w);c=pano(al,n,s,a,.20);
      // sombra dos fios do xale
      float wx=.285/max(.2,ro.y-ro.x)*(1.001-smoothstep(.0,.26,es.y));vec2 fr=vec2(u.x+.0022,(u.z/wx-.42-.03)/.58);if(ca<.5&&fr.y>-.7&&fr.y<1.)c*=1.-.45*(fr.y<0.?1.:fio(fr,es.w).x);
      // galão dourado
      float g0=1.-(ca>1.5?.085:.105),bd=smoothstep(g0,g0+.012,u.y)*(1.-.75*smoothstep(.5,1.,es.y));if(bd>0.){float y=(u.y-g0)/(1.-g0);vec2 q=vec2(u.x*(900.+ca*220.),y*9.);vec3 g=ouro(n,q);float li=smoothstep(.10,.04,abs(y-.10))+smoothstep(.10,.04,abs(y-.90));g*=.80+.35*li;g*=mix(.62,1.,s)*mix(.70,1.,a);c=mix(c,g,bd);}
      o=vec4(c,1.);}
    else{ // xale de crochê com franja na cintura
      vec3 al=cor2;float y=u.y;if(y<.42){float q=y/.42;vec2 g=vec2(u.x*92.,q*5.);vec2 f=abs(fract(g+vec2(.5*mod(floor(g.y),2.),0.))-.5);float lo=smoothstep(.50,.30,abs(length(f*vec2(1.,1.))-.34)*3.);vec4 x=texture(T,vec2(u.x*8.+.3,q*.30+.12));al=mix(al*(.62+.5*lo),x.rgb,x.a*.85);c=pano(al,normalize(n+vec3((lo-.5)*.25,0.,0.)),s,min(1.,ao+.25)*(.75+.25*lo),.12);float bo=smoothstep(.06,.02,abs(q-.97));c=mix(c,ouro(n,vec2(u.x*900.,q*50.)),bo*.8);if(q<.05)c*=.6;o=vec4(c,1.);}
      else{vec2 q=vec2(u.x,(y-.42)/.58);vec2 k=fio(q,es.w);if(k.x<.02)discard;float v=h1(k.y*3.1);c=pano(mix(al*(.75+.5*v),vec3(.95,.76,.36),step(.80,v)*.75),n,s,min(1.,ao*.5+.5),.22);o=vec4(c,1.);o.rgb*=k.x;o.a=k.x;}}
    o.rgb=mix(o.rgb,o.rgb*o.rgb*(3.-2.*o.rgb),.25);}`;
  const VC = `#version 300 es
  in vec2 a;out vec2 v;void main(){v=a;gl_Position=vec4(a*2.-1.,.99,1.);}`;
  const FC = COM + PANO + `in vec2 v;out vec4 o;uniform sampler2D F,A,B;uniform vec4 fo,ga,gb;uniform float lz;uniform vec3 cal;
  vec4 cap(sampler2D s,vec4 g,vec2 q){vec2 k=(q-g.xy)/g.zw;return vec4(texture(s,vec2(k.x+.5,.5-k.y)).rgb,1.);}
  void main(){vec2 q=(v*2.-1.)/cam.zw+cam.xy;float r=length(q);
    vec2 g=mat2(.940,.342,-.342,.940)*q/.335+vec2(.5,.38),c=floor(g),f=fract(g);float h=h2(c+17.);vec2 e=h>.5?f:f.yx;if(h2(c+3.)>.5)e=1.-e;vec2 at=vec2(mod(floor(h*37.),2.),mod(floor(h*91.),2.));
    vec2 dx=dFdx(g)*.5,dy=dFdy(g)*.5;vec3 p=textureGrad(F,(at+.012+e*.976)*.5,dx,dy).rgb;p*=.90+.20*h2(c+5.);vec2 b=min(f,1.-f);float ju=smoothstep(.016,.004,min(b.x,b.y));p=mix(p,vec3(.36,.22,.12),ju*.85);
    float bri=exp(-pow(length((q-vec2(-.30,.34))*vec2(1.,1.5))/.62,2.));p+=vec3(1.,.93,.80)*bri*.24*(1.-ju)*(.8+.4*ru(q*30.));
    p=mix(p,vec3(.965,.80,.575),lz*.76*smoothstep(ro.x*.98,ro.x*.62,r));float den=smoothstep(.16,.10,r-ro.x);if(fo.x>0.)p=mix(p,cap(A,ga,q).rgb,fo.x*den);if(fo.y>0.)p=mix(p,cap(B,gb,q).rgb,fo.y*den);
    // o pano apoiado no chão escurece a beirada
    vec2 k=q-vec2(.05,-.055);float rk=length(k);float d=min(r-ro.x,rk-ro.x),sh=smoothstep(-.17,.02,d)*.62+smoothstep(-.045,.01,r-ro.x)*.3;float fora=smoothstep(.13,-.03,rk-ro.y);p*=1.-clamp(sh,0.,.8)*fora*step(.02,ro.y-ro.x)*fo.w;p*=1.-.5*fora*smoothstep(-.05,.05,r-ro.y)*fo.w;
    p=mix(p,cal,fo.z);o=vec4(p,1.);}`;
  /* leque: varetas de madeira e folha de tecido pregueada */
  const VL = COM + `in vec2 a;out vec3 P,N;out vec4 u;out float sb,ao;const float NV=22.;
  vec3 pt(float x,float y){float k=x*NV,tri=abs(fract(k*.5)*2.-1.),fe=1.-lq.z/2.75;float r=lq.w*(.10+.90*y);float w=smoothstep(.42,.47,y);float an=lr.x+(x-.5)*lq.z;float z=.17+w*(tri-.5)*.045*(1.+fe*1.6)*y+.03*y;return vec3(lq.xy+vec2(cos(an),sin(an))*r,z);}
  void main(){vec3 p=pt(a.x,a.y),px=pt(a.x+.0016,a.y),py=pt(a.x,a.y+.004);N=normalize(cross(px-p,py-p));if(N.z<0.)N=-N;P=p;sb=1.;ao=1.;u=vec4(a,0.,0.);gl_Position=vec4((p.xy-cam.xy)*cam.zw,-p.z*.4-.1,1.);}`;
  const FL = COM + LUZ + `const float NV=22.;void main(){vec3 n=normalize(N);float k=u.x*NV,y=u.y;vec3 c;float tri=abs(fract(k*.5)*2.-1.);
    if(y>.45){float q=(y-.45)/.55;float re=.018*abs(sin(k*PI));if(q>1.-re)discard;vec4 x=texture(T,vec2(u.x*2.6+.1,q*.55+.3));vec3 al=mix(cor2,vec3(.98,.78,.86),0.);al=mix(cor2*(.9+.2*tri),x.rgb,x.a*step(.10,q)*step(q,.86));c=pano(al,n,1.,.45+.55*tri,.22);float g=smoothstep(.93,.945,q)+smoothstep(.035,.02,q);c=mix(c,ouro(n,vec2(u.x*600.,q*60.)),clamp(g,0.,1.));float rd=smoothstep(.86,.87,q)*smoothstep(.93,.92,q);c=mix(c,c*.6+vec3(.95,.72,.25)*.4*step(.5,fract(k*3.)),rd*.7);}
    else{float f=abs(fract(k*.5)-.5)*2.,lar=mix(.98,.56,smoothstep(.05,.45,y));if(f>lar)discard;vec2 v=vec2(f/lar,y*30.);float fu=smoothstep(.34,.28,length((fract(v*vec2(1.,1.))-vec2(.35,.5))*vec2(1.,1.)));if(y>.10&&y<.40&&fu>.5)discard;float m=.8+.3*ru(vec2(k*9.,y*18.));vec3 al=vec3(.36,.15,.09)*m;c=al*(.55+.75*(1.-v.x*v.x))+vec3(1.,.85,.6)*pow(1.-abs(v.x-.25),14.)*.30;if(v.x>.90)c*=.55;float pi=smoothstep(.075,.065,y);c=mix(c,vec3(.93,.72,.28),pi);}
    o=vec4(c*lr.y,lr.y);}`;
  /* véu: seda fina que atravessa a tela */
  const VV = COM + `in vec2 a;out vec3 P,N;out vec4 u;out float sb,ao;uniform vec4 ve;
  vec3 pt(vec2 b){float x=(b.x-.5)*ve.y,y=(b.y-.5)*ve.z;float f=ve.w;float bar=.16*sin(b.y*5.+f)+.07*sin(b.y*11.-f*1.7);float g=b.x*24.+2.6*sin(b.y*3.2+f*.8)+1.3*sin(b.x*5.+b.y*4.);float am=.05+.05*sin(b.y*4.+f);float z=am*sin(g)+.03*sin(g*2.3+b.y*6.)+.10*sin(b.y*3.+b.x*4.+f);return vec3(ve.x+x+bar+.020*cos(g),y+.10*sin(b.x*6.+f)+.05*sin(b.x*17.),.4+z);}
  void main(){vec3 p=pt(a),px=pt(a+vec2(.003,0)),py=pt(a+vec2(0,.004));N=normalize(cross(px-p,py-p));if(N.z<0.)N=-N;P=p;u=vec4(a,0.,0.);sb=1.;ao=1.;gl_Position=vec4((p.xy-cam.xy)*cam.zw,-.5,1.);}`;
  const FV = COM + LUZ + `uniform vec3 cv,cw;void main(){vec3 n=normalize(N);float g=1.-pow(.52,1./max(.16,n.z));vec3 al=mix(cv,cw,smoothstep(.1,.9,u.x+.25*sin(u.y*4.)));float h=pow(max(0.,dot(n,normalize(Lz+vec3(0,0,1)))),18.);vec3 c=al*(.62+.55*max(0.,dot(n,Lz)))+vec3(1.,.95,.98)*h*.30;
    float bo=min(min(u.x,1.-u.x)*3.,min(u.y,1.-u.y)*2.);vec2 q=vec2(u.x*90.,u.y*70.);vec2 i=floor(q);float len=smoothstep(.13,.08,length(fract(q)-.5-.25*(vec2(h2(i),h2(i+7.))-.5)))*step(.72,h2(i+2.));float br=pow(abs(sin(h2(i+9.)*40.+u.x*30.+u.y*22.)),6.);c=mix(c,vec3(1.,.82,.40)*(.7+.9*br),len*.9);g=max(g,len*.8);
    float ba=smoothstep(.055,.045,bo);c=mix(c,ouro(n,u.xy*vec2(300.,500.)),ba);g=mix(g,.95,ba);g*=smoothstep(.0,.004,bo);o=vec4(c*g,g);}`;

  /* estampa: rosas, folhas e botões pintados em camadas, como tecido impresso */
  function estampa() {
    const S = 1024, c = document.createElement('canvas'); c.width = c.height = S; const x = c.getContext('2d'); let q = 11; const rn = () => (q = (q * 16807) % 2147483647) / 2147483647;
    const petala = (r, w, cs, cb) => { const g = x.createRadialGradient(0, -r * .15, r * .05, 0, -r * .55, r * .75); g.addColorStop(0, cs); g.addColorStop(.55, cb[0]); g.addColorStop(1, cb[1]); x.fillStyle = g; x.beginPath(); x.moveTo(0, 0); x.bezierCurveTo(-w, -r * .25, -w * 1.15, -r * .95, -w * .18, -r); x.bezierCurveTo(0, -r * .93, w * .1, -r * .95, w * .25, -r * 1.02); x.bezierCurveTo(w * 1.2, -r * .9, w, -r * .2, 0, 0); x.fill(); x.strokeStyle = cs; x.globalAlpha = .55; x.lineWidth = Math.max(1, r * .022); x.stroke(); x.globalAlpha = .28; for (let i = -2; i < 3; i++) { x.beginPath(); x.moveTo(i * w * .06, -r * .2); x.quadraticCurveTo(i * w * .3, -r * .6, i * w * .26, -r * .9); x.stroke(); } x.globalAlpha = 1; };
    const rosa = (R, p) => { for (const [k, n, rr] of [[0, 7, 1], [1, 6, .80], [2, 5, .60], [3, 4, .42], [4, 3, .27]]) for (let i = 0; i < n; i++) { x.save(); x.rotate((i + k * .43 + rn() * .16) / n * 6.283); x.translate(0, -R * .03); petala(R * rr * (.93 + rn() * .12), R * rr * (.47 + .05 * k), p[2], k % 2 ? [p[0], p[1]] : [p[1], p[3]]); x.restore(); } x.strokeStyle = p[2]; x.lineWidth = R * .035; x.beginPath(); for (let a = 0; a < 11; a += .2) x.lineTo(Math.cos(a) * a * R * .013, Math.sin(a) * a * R * .013); x.stroke(); };
    const folha = (L, a, b) => { const g = x.createLinearGradient(0, 0, L, 0); g.addColorStop(0, a); g.addColorStop(1, b); x.fillStyle = g; x.beginPath(); x.moveTo(0, 0); x.bezierCurveTo(L * .3, -L * .30, L * .75, -L * .26, L, 0); x.bezierCurveTo(L * .7, L * .22, L * .28, L * .26, 0, 0); x.fill(); x.strokeStyle = 'rgba(255,240,190,.55)'; x.lineWidth = L * .018; x.beginPath(); x.moveTo(0, 0); x.quadraticCurveTo(L * .5, -L * .05, L * .94, 0); for (let i = 1; i < 6; i++) { x.moveTo(L * i * .15, -L * .02); x.lineTo(L * (i * .15 + .11), -L * .13 * Math.sin(i * .55)); x.moveTo(L * i * .15, 0); x.lineTo(L * (i * .15 + .11), L * .12 * Math.sin(i * .55)); } x.stroke(); };
    const PAL = {rosa: ['#f0568c', '#fb9dbd', '#a3154c', '#ffd9e3'], laranja: ['#f58220', '#ffb857', '#b23a08', '#ffe2a0'], branco: ['#f7dfcf', '#fff7ea', '#c9677a', '#ffffff'], roxo: ['#9c4fc4', '#cf9be6', '#57207f', '#efd6fa'], amarelo: ['#fdc02f', '#ffe27a', '#c96a0b', '#fff3bd'], vinho: ['#b3123c', '#e23a5e', '#5c0420', '#f7809a']};
    const em = (X, Y, f) => { for (const dx of [-S, 0, S]) for (const dy of [-S, 0, S]) { if (X + dx < -260 || X + dx > S + 260 || Y + dy < -260 || Y + dy > S + 260) continue; const g = q; x.save(); x.translate(X + dx, Y + dy); f(); x.restore(); if (dx !== S || dy !== S) q = g; } };
    const G = [[230, 250, 172, 'rosa'], [735, 170, 138, 'laranja'], [520, 560, 160, 'branco'], [900, 600, 150, 'roxo'], [180, 760, 146, 'amarelo'], [650, 890, 150, 'vinho']];
    for (const [X, Y, R] of G) for (let i = 0; i < 6; i++) { const a = i * 1.05 + X; em(X, Y, () => { x.rotate(a); x.translate(R * .68, 0); folha(R * (.78 + .2 * Math.sin(i * 3)), i % 2 ? '#0c5f4b' : '#1c7a3c', i % 3 ? '#4fb06a' : '#a7c94c'); }); }
    for (const [X, Y, R, k] of G) em(X, Y, () => rosa(R, PAL[k]));
    [[480, 160, 46, 'amarelo'], [960, 370, 50, 'branco'], [360, 520, 44, 'vinho'], [390, 940, 52, 'roxo'], [905, 880, 46, 'rosa'], [60, 480, 50, 'laranja'], [700, 390, 40, 'rosa'], [20, 960, 38, 'branco']].forEach(([X, Y, R, k]) => em(X, Y, () => { folha(R * 1.5, '#1c7a3c', '#7fbf58'); x.rotate(2.4); folha(R * 1.4, '#0c5f4b', '#4fb06a'); rosa(R, PAL[k]); }));
    return c;
  }

  function criar(cv, cfg) {
    const g = cv.getContext('webgl2', {antialias: true, alpha: false, premultipliedAlpha: true, powerPreference: 'high-performance'}); if (!g) return null;
    const prog = (v, f) => { const p = g.createProgram(); for (const [t, s] of [[g.VERTEX_SHADER, v], [g.FRAGMENT_SHADER, f]]) { const h = g.createShader(t); g.shaderSource(h, s); g.compileShader(h); if (!g.getShaderParameter(h, g.COMPILE_STATUS)) throw Error(g.getShaderInfoLog(h)); g.attachShader(p, h); } g.bindAttribLocation(p, 0, 'a'); g.linkProgram(p); if (!g.getProgramParameter(p, g.LINK_STATUS)) throw Error(g.getProgramInfoLog(p)); const c = {}; return {p, u: n => n in c ? c[n] : (c[n] = g.getUniformLocation(p, n))}; };
    const S = prog(VS, FS), C = prog(VC, FC), Q = prog(VL, FL), Y = prog(VV, FV);
    const tex = (i, s, rep) => { const t = g.createTexture(); g.activeTexture(g.TEXTURE0 + i); g.bindTexture(g.TEXTURE_2D, t); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, s); g.generateMipmap(g.TEXTURE_2D); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.LINEAR_MIPMAP_LINEAR); const w = rep ? g.REPEAT : g.CLAMP_TO_EDGE; g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_S, w); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_T, w); const e = g.getExtension('EXT_texture_filter_anisotropic'); if (e) g.texParameterf(g.TEXTURE_2D, e.TEXTURE_MAX_ANISOTROPY_EXT, 6); };
    tex(0, cfg.estampa || estampa(), true); tex(1, cfg.piso, true); const nada = document.createElement('canvas'); nada.width = nada.height = 2; const A = cfg.fotos && cfg.fotos[0] || nada, B = cfg.fotos && cfg.fotos[1] || nada; tex(2, A); tex(3, B);
    const malha = (nx, ny) => { const v = new Float32Array((nx + 1) * (ny + 1) * 2); let k = 0; for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) { v[k++] = i / nx; v[k++] = j / ny; } const ix = new Uint32Array(nx * ny * 6); k = 0; for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const a = j * (nx + 1) + i, b = a + nx + 1; ix[k++] = a; ix[k++] = a + 1; ix[k++] = b; ix[k++] = b; ix[k++] = a + 1; ix[k++] = b + 1; } const o = g.createVertexArray(); g.bindVertexArray(o); g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, v, g.STATIC_DRAW); g.enableVertexAttribArray(0); g.vertexAttribPointer(0, 2, g.FLOAT, false, 0, 0); g.bindBuffer(g.ELEMENT_ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ELEMENT_ARRAY_BUFFER, ix, g.STATIC_DRAW); return {o, n: ix.length}; };
    const D = cfg.leve ? [720, 34] : [1300, 52], mS = malha(...D), mC = malha(1, 1), mL = malha(264, 40), mV = malha(240, 90); let W = 1, H = 1, dpr = Math.min(cfg.dpr || 1.5, window.devicePixelRatio || 1), cam = [0, 0, 1, 1], esc = 1;
    const api = {
      dpr, medir() { const r = cv.getBoundingClientRect(); W = r.width || 2; H = r.height || 2; cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); const u = cfg.unidade ? cfg.unidade(W, H) : Math.min(W, H) / 2; esc = u; api.un = u; cam = [0, 0, 2 * u / W, 2 * u / H]; },
      menos() { if (dpr > .8) { dpr = Math.max(.8, dpr * .8); api.dpr = dpr; api.medir(); } },
      // e: {rin, rout, giro, tw, ab, rosa, bal, fase, cor, xale, foto:[a,b], cal, som, leque:[x,y,abre,raio,dir,pres], veu:[x,larg,alt,fase], cx, cy}
      desenhar(e) {
        g.viewport(0, 0, cv.width, cv.height); g.clearColor(1, 1, 1, 1); g.clear(g.COLOR_BUFFER_BIT | g.DEPTH_BUFFER_BIT); const cx = e.cx || 0, cy = e.cy || 0, L = e.leque || [9, 9, .1, .1, 0, 0];
        const com = (p, xale) => { g.useProgram(p.p); g.uniform4f(p.u('cam'), cx, cy, cam[2], cam[3]); g.uniform4f(p.u('ro'), e.rin, e.rout, e.giro, e.tw); g.uniform4f(p.u('es'), e.ab, e.rosa || 0, e.bal || 0, e.fase || 0); g.uniform4f(p.u('lq'), L[0], L[1], L[2], L[3]); g.uniform2f(p.u('lr'), L[4], L[5]); g.uniform3fv(p.u('cor'), e.cor); g.uniform3fv(p.u('cor2'), xale); g.uniform1i(p.u('T'), 0); };
        g.disable(g.BLEND); g.disable(g.DEPTH_TEST); com(C, e.xale); g.uniform1i(C.u('F'), 1); g.uniform1i(C.u('A'), 2); g.uniform1i(C.u('B'), 3); const f = e.foto || [0, 0]; g.uniform4f(C.u('fo'), f[0], f[1], e.cal || 0, e.som == null ? 1 : e.som); g.uniform1f(C.u('lz'), e.luz || 0); g.uniform3fv(C.u('cal'), cfg.fundo || [.984, .965, .925]);
        const cap = (im, z) => { const a = im.width / im.height, d = 2 * (e.vao || 1), k = Math.max(d / a, d) * (z || 1); return [cx, cy, k * a, k]; }; g.uniform4fv(C.u('ga'), cap(A, e.zoom)); g.uniform4fv(C.u('gb'), cap(B, e.zoom)); g.bindVertexArray(mC.o); g.drawElements(g.TRIANGLES, mC.n, g.UNSIGNED_INT, 0);
        g.enable(g.DEPTH_TEST);
        if (e.rout - e.rin > .01 && !e.semSaia) { com(S, e.xale); g.uniform2f(S.u('dim'), D[0], D[1]); g.bindVertexArray(mS.o); for (const k of e.rosa > .26 ? [2, 1, 0] : [2, 1, 0, 3]) { if (k === 3) { g.enable(g.BLEND); g.blendFunc(g.ONE, g.ONE_MINUS_SRC_ALPHA); } g.uniform1f(S.u('ca'), k); g.drawElements(g.TRIANGLES, mS.n, g.UNSIGNED_INT, 0); } }
        g.enable(g.BLEND); g.blendFunc(g.ONE, g.ONE_MINUS_SRC_ALPHA);
        if (L[5] > .01) { com(Q, e.corLeque || [.56, .10, .42]); g.uniform1f(Q.u('ca'), 5); g.bindVertexArray(mL.o); g.drawElements(g.TRIANGLES, mL.n, g.UNSIGNED_INT, 0); }
        if (e.veu) { g.disable(g.DEPTH_TEST); com(Y, e.xale); g.uniform4fv(Y.u('ve'), e.veu); g.uniform3fv(Y.u('cv'), e.veuA || [.50, .16, .62]); g.uniform3fv(Y.u('cw'), e.veuB || [.05, .52, .56]); g.bindVertexArray(mV.o); g.drawElements(g.TRIANGLES, mV.n, g.UNSIGNED_INT, 0); }
      }
    }; api.medir(); return api;
  }
  window.Saia = {criar, estampa};
})();
