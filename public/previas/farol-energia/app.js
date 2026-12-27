(function(){'use strict';
const $=i=>document.getElementById(i),todos=(s,e)=>[...(e||document).querySelectorAll(s)],ZAP='https://wa.me/5533998231778?text=';
const lim=v=>Math.max(0,Math.min(1,v)),tr=(v,a,b)=>lim((v-a)/(b-a)),mix=(a,b,t)=>a+(b-a)*t,sua=t=>t*t*(3-2*t),html=document.documentElement;

/* menu */
const menu=$('menu'),gav=$('gaveta');
function abreMenu(s){menu.setAttribute('aria-expanded',s);menu.setAttribute('aria-label',s?'Fechar menu':'Abrir menu');gav.hidden=!s;}
menu.addEventListener('click',()=>abreMenu(gav.hidden));gav.addEventListener('click',e=>{if(e.target.closest('a'))abreMenu(false);});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!gav.hidden){abreMenu(false);menu.focus();}});

/* ronda da usina: cada toque acende uma placa e escreve o recado */
const TXT={cuidar:['Faça a ronda da sua usina.','Toque no que está acontecendo. Cada toque acende uma placa e escreve o recado.'],instalar:['Comece a sua usina.','Duas escolhas já bastam para começar a conversa. As placas acendem com você.']};
let modo='cuidar';const col=todos('.ronda__v .c'),sinais=todos('.pg'),ops=todos('.op');
const lista=a=>a.length<2?a.join(''):a.slice(0,-1).join(', ')+' e '+a[a.length-1];
function recado(){let m='Olá! Vi o site da Farol Energia. ';const n=$('nome').value.trim(),lig=e=>e.getAttribute('aria-pressed')==='true';
 if(modo==='cuidar'){const s=sinais.filter(lig).map(e=>e.dataset.t);m+=s.length?'Já tenho usina solar e fiz a ronda: '+lista(s)+'. Podem dar uma olhada?':'Já tenho usina solar e quero combinar uma manutenção.';sinais.forEach((e,i)=>col[i].classList.toggle('on',lig(e)));}
 else{const g=k=>{const e=ops.find(o=>o.dataset.g===k&&lig(o));return e?e.dataset.t:'';},o=g('onde'),v=g('vao');m+='Quero instalar energia solar'+(o?' '+o:'')+(v==='?'?'. Ainda não sei se as placas vão no telhado ou no chão':v?', com as placas '+v:'')+'. Posso mandar uma foto da conta de luz?';col.forEach((c,i)=>c.classList.toggle('on',i<2?!!o:!!v));}
 if(n)m+=' Meu nome é '+n+'.';$('msg').textContent=m;$('enviar').href=ZAP+encodeURIComponent(m);}
function troca(k){modo=k;todos('.aba').forEach(b=>b.setAttribute('aria-pressed',b.dataset.modo===k));$('p-cuidar').hidden=k!=='cuidar';$('p-instalar').hidden=k==='cuidar';$('ronda-t').textContent=TXT[k][0];$('ronda-s').textContent=TXT[k][1];recado();}
sinais.forEach(b=>b.addEventListener('click',()=>{b.setAttribute('aria-pressed',b.getAttribute('aria-pressed')!=='true');recado();}));
ops.forEach(b=>b.addEventListener('click',()=>{const l=b.getAttribute('aria-pressed')==='true';ops.filter(o=>o.dataset.g===b.dataset.g).forEach(o=>o.setAttribute('aria-pressed',o===b&&!l));recado();}));
todos('[data-modo]').forEach(b=>b.addEventListener('click',()=>troca(b.dataset.modo)));$('nome').addEventListener('input',recado);

/* geometria: a mesma câmera que calculou as imagens */
const TIL=.33,PW=1.154,PH=2.3,ZP=9.8,TN=60,TT=80,Z0=12.4;
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
function camera(C,yaw,pit,foc,off,as){const c=Math.cos,s=Math.sin,FH=[c(yaw),0,s(yaw)],SR=[-s(yaw),0,c(yaw)],F=[FH[0]*c(pit),s(pit),FH[2]*c(pit)],U=[-FH[0]*s(pit),c(pit),-FH[2]*s(pit)];
 return{FH,SR,p(q){const v=[q[0]-C[0],q[1]-C[1],q[2]-C[2]],f=dot(v,F);return f<.4?null:[(dot(v,SR)/f*2*foc/as+1)/2,(1-dot(v,U)/f*2*foc+off)/2];}};}
const canto=(k,x,s)=>[x-k*2.3,1.62+s*Math.sin(TIL)+.021,Z0+k*ZP+s*Math.cos(TIL)-.007];
function peca(k,i,t,n,alt){const m=Math.floor(i/TN),x=m*TT+(i-m*TN)*PW,s=-PH+t*PH,w=PW*(n||1),h=PH*(alt||1);return[[x,s],[x+w,s],[x+w,s+h],[x,s+h]].map(([a,b])=>canto(k,a,b));}
/* colunas da mesa da ronda */
{const c=camera([2.308,2.35,5.75],Math.PI/2,-.14,1.16,0,1.6);col.forEach((e,j)=>{const q=peca(0,3-j,0,1,2).map(c.p),t=(a,b)=>(a[0]*100+b[0]).toFixed(2)+'% '+(a[1]*100+b[1]).toFixed(2)+'%';e.style.clipPath='polygon('+[t(q[0],[0,.3]),t(q[1],[0,.3]),t(q[2],[0,-.2]),t(q[3],[0,-.2])].join(',')+')';});}

/* a lista acende conforme a leitura desce */
if(html.classList.contains('motion')&&'IntersectionObserver'in window){const o=new IntersectionObserver(es=>es.forEach(e=>e.target.classList.toggle('acesa',e.isIntersecting||e.boundingClientRect.top<innerHeight*.5)),{rootMargin:'0px 0px -34% 0px'});todos('.luzes li').forEach(l=>o.observe(l));}else todos('.luzes li').forEach(l=>l.classList.add('acesa'));

/* fora da cena o topo fica sólido */
const cena=$('cena'),topo=()=>html.classList.toggle('fora',cena.getBoundingClientRect().bottom<innerHeight*.97);topo();addEventListener('scroll',topo,{passive:true});

/* cena */
if(!html.classList.contains('motion'))return;
const pin=cena.querySelector('.pin'),tela=$('tela'),g=tela.getContext('2d'),O=document.createElement('canvas'),o=O.getContext('2d'),M=document.createElement('canvas'),m=M.getContext('2d');
const abre=$('abre'),fala=[0,1,2,3,4,5].map(i=>$('f'+i)),fim=$('fim'),letras=todos('.ml',fim),selo=fim.querySelector('svg'),voo=$('voo'),pv=todos('path',voo);
const CFG={
 d:{as:1.6,w:camera([0,4.7,0],1.02,0,1.22,.17,1.6),c:camera([6.62,2.02,7.92],1.02,-.285,.84,0,1.6),pk:760,sol:-105,morta:[6,0],inv:[6.66,.535,10.02],con:[7.6,.47,10.16],rec:[.4,.24,.5,.76],campo:.607,bl:[[9,1],[8,0],[5,1]]},
 m:{as:.5,w:camera([-.6,5,-2.6],1.1,0,1.35,.03,.5),c:camera([5.72,2.2,7.25],1.1,-.265,1.02,0,.5),pk:130,sol:-88,morta:[5,1],inv:[6.98,.5,10.02],con:[7.74,.47,10.16],rec:[0,.28,1,.62],campo:.545,bl:[[7,1],[6,0],[4,0]]}};
let K,C,im={},pronto=0,W=0,H=0,dpr=1,novo=true,atual=0,anda=false,inicio=0,tudo=false,giro=3.1,mouse=null;
function prepara(k){K=k;C={...CFG[k]};const c=C,longe=(q,u,y)=>q.p([0,1,2].map(i=>i===1?y:q.SR[i]*u+q.FH[i]*3000));
 c.lz=longe(c.w,c.pk+4,592);c.lc=longe(c.c,c.pk+4,592);c.so=longe(c.w,c.pk+c.sol,592);const a=peca(0,...c.morta).map(c.w.p),meio=q=>[0,1].map(i=>(q[0][i]+q[1][i]+q[2][i]+q[3][i])/4);c.mw=meio(a);
 const b=peca(0,6,0);c.pol=b.map(c.c.p);c.alvo=[c.c.p(b[0].map((v,i)=>mix(mix(v,b[1][i],.5),mix(b[3][i],b[2][i],.5),.3))),c.c.p(c.con),c.c.p(c.inv)];c.blq=c.bl.map(([i,t])=>peca(0,i,t).map(c.w.p));
 c.P=[];for(let f=0;f<11;f++){const n=f<3?1:f<6?2:6;for(let i=-60;i<66;i+=n){if(Math.floor(i/TN)!==Math.floor((i+n-1)/TN))continue;for(let t=0;t<(f<5?2:1);t++){if(!f&&i===c.morta[0]&&t===c.morta[1])continue;const q=peca(f,i,t,n,f<5?1:2).map(c.w.p);if(q.some(v=>!v))continue;const x=q.map(v=>v[0]);if(Math.max(...x)<0||Math.min(...x)>1||Math.min(...q.map(v=>v[1]))>1)continue;const z=meio(q);c.P.push({q,a:Math.atan2((z[1]-c.lz[1])/c.as,z[0]-c.lz[0])});}}}
 pronto=0;im={};const abreImg=n=>{const i=new Image();i.src='./assets/'+k+'-'+n+'.webp';return i.decode().then(()=>{if(K===k)im[n]=i;});};
 Promise.all(['noite','acesa','facho'].map(abreImg)).then(()=>{if(K!==k)return;pronto=1;inicio=tudo?0:performance.now();acorda();return Promise.all(['perto','perto-luz','perto-boa','perto-acesa','dia'].map(abreImg));}).then(()=>{if(K===k&&pronto){pronto=2;acorda();}}).catch(()=>{});}
function mede(){const k=matchMedia('(max-width:819px)').matches?'m':'d';if(k!==K)prepara(k);W=pin.clientWidth;H=pin.clientHeight;dpr=Math.min(devicePixelRatio||1,k==='m'?1.6:Math.max(1,1700/W));novo=true;}
/* retângulo da imagem na tela: z = aproximação, f = ponto da imagem que vai para (x,y) */
function quadro(ay,z,f,x,y){const h0=Math.max(W/C.as,H),h=h0*z,w=h*C.as;let X=(W-w)/2,Y=(H-h)*ay;if(f){X=x-f[0]*w;Y=y-f[1]*h;X=Math.min(0,Math.max(W-w,X));Y=Math.min(0,Math.max(H-h,Y));}return{x:X,y:Y,w,h,p:q=>[X+q[0]*w,Y+q[1]*h]};}
function camada(img,r,pinta,alfa,modo,rec){m.setTransform(1,0,0,1,0,0);m.clearRect(0,0,M.width,M.height);m.setTransform(M.width/W,0,0,M.height/H,0,0);pinta(m);
 o.setTransform(1,0,0,1,0,0);o.globalCompositeOperation='copy';o.setTransform(dpr,0,0,dpr,0,0);const c=rec||[0,0,1,1];o.drawImage(img,r.x+c[0]*r.w,r.y+c[1]*r.h,c[2]*r.w,c[3]*r.h);o.globalCompositeOperation='destination-in';o.drawImage(M,0,0,W,H);
 g.globalAlpha=alfa;g.globalCompositeOperation=modo;g.drawImage(O,0,0,W,H);g.globalAlpha=1;g.globalCompositeOperation='source-over';}
function cone(x,L,a,compr,abert,cor,forca){const n=12;forca*=4/n;for(let i=1;i<=n;i++){const d=abert*(.12+.88*Math.pow(i/n,.8)),G=x.createRadialGradient(L[0],L[1],0,L[0],L[1],compr);G.addColorStop(0,cor+(forca*.55)+')');G.addColorStop(.18,cor+(forca*.34)+')');G.addColorStop(.6,cor+(forca*.17)+')');G.addColorStop(1,cor+'0)');x.fillStyle=G;x.beginPath();x.moveTo(L[0],L[1]);x.lineTo(L[0]+Math.cos(a-d)*compr,L[1]+Math.sin(a-d)*compr);x.lineTo(L[0]+Math.cos(a+d)*compr,L[1]+Math.sin(a+d)*compr);x.fill();}}
function bola(x,p,r,cs){const G=x.createRadialGradient(p[0],p[1],0,p[0],p[1],r);cs.forEach(([t,c])=>G.addColorStop(t,c));x.fillStyle=G;x.fillRect(p[0]-r,p[1]-r,2*r,2*r);}
function lampada(L,a,f){g.globalCompositeOperation='lighter';const olha=Math.max(0,Math.sin(a)),r=Math.min(W,H)*(.13+.16*olha)*(.6+.4*f);bola(g,L,r,[[0,'rgba(255,240,190,'+(.95*f)+')'],[.08,'rgba(255,214,90,'+(.62*f)+')'],[.35,'rgba(250,190,40,'+(.16*f)+')'],[1,'rgba(250,190,40,0)']]);g.globalCompositeOperation='source-over';}
function clarao(L,f){if(f<.004)return;const R=Math.hypot(W,H),G=g.createRadialGradient(L[0],L[1],0,L[0],L[1],R*(.25+.95*f));const a=lim(f*1.5),b=lim(f*1.9-.75);G.addColorStop(0,'rgba(255,250,225,'+a+')');G.addColorStop(.45,'rgba(255,226,120,'+Math.max(b,a*.7)+')');G.addColorStop(1,'rgba(250,205,60,'+b+')');g.fillStyle=G;g.fillRect(0,0,W,H);}
function veu(f){if(f<=0)return;const h=K==='m'?440:Math.min(H*.62,560),G=g.createLinearGradient(0,0,0,h);G.addColorStop(0,'rgba(5,32,48,.74)');G.addColorStop(.6,'rgba(5,32,48,.42)');G.addColorStop(1,'rgba(5,32,48,0)');g.globalAlpha=f;g.fillStyle=G;g.fillRect(0,0,W,h);g.globalAlpha=1;}
function mostra(e,a,y){e.style.opacity=a.toFixed(3);e.style.visibility=a<.01?'hidden':'visible';e.style.transform='translate3d(0,'+(y||0).toFixed(1)+'px,0)';}
const jan=(e,p,a,b,c,d)=>{const i=sua(tr(p,a,b)),s=tr(p,c,d);mostra(e,i*(1-s),(1-i)*30-s*24);};
const poli=(x,r,q)=>{x.beginPath();q.forEach((v,i)=>{const z=r.p(v);i?x.lineTo(z[0],z[1]):x.moveTo(z[0],z[1]);});x.closePath();};
const LOGO=[[[308,424],[42,424],[42,298],[308,298],[-18,0],0],[[317,277],[163,122],[252,33],[406,187],[-13.6,-13.6],0],[[552,180],[427,180],[427,85],[552,85],[0,-22],1]];

function desenha(p,agora){
 const cel=K==='m';
 if(novo){tela.width=O.width=Math.round(W*dpr);tela.height=O.height=Math.round(H*dpr);M.width=Math.ceil(W/3);M.height=Math.ceil(H/3);novo=false;}
 /* textos */
 const ab=1-tr(p,.03,.085);mostra(abre,ab,-(1-ab)*46);abre.style.pointerEvents=ab<.5?'none':'';
 jan(fala[0],p,.095,.125,.205,.235);jan(fala[1],p,.315,.34,.405,.425);jan(fala[2],p,.43,.455,.515,.535);jan(fala[3],p,.54,.565,.625,.642);jan(fala[4],p,.65,.67,.71,.728);jan(fala[5],p,.775,.80,1.2,1.3);
 g.setTransform(dpr,0,0,dpr,0,0);g.globalAlpha=1;g.globalCompositeOperation='source-over';
 const f1=1-Math.min(1,Math.abs(p-.283)/.035),f2=1-Math.min(1,Math.abs(p-.748)/.035);let L;
 if(!pronto){g.clearRect(0,0,W,H);voo.style.visibility=fim.style.visibility='hidden';return false;}
 let mexe=false;
 if(p<.283||pronto<2&&p<.748){
  const z=sua(tr(p,.10,.285)),base=quadro(1,1),q0=base.p(C.mw),r=quadro(1,1+1.15*z,C.mw,mix(q0[0],W*.5,z),mix(q0[1],H*(cel?.6:.55),z));L=r.p(C.lz);
  const aMorta=Math.atan2(r.p(C.mw)[1]-L[1],r.p(C.mw)[0]-L[0]);
  /* primeira volta do facho: acende o campo */
  let t=1;if(!tudo){t=inicio?lim((agora-inicio)/1750):0;if(p>.03||t>=1){tudo=true;t=1;}else mexe=true;}
  const repouso=cel?.62:.36;let a=mix(3.15,repouso,sua(t));if(tudo){let al=mix(repouso,aMorta,sua(tr(p,.02,.10)));if(mouse&&p<.02)al=mouse;giro+=(al-giro)*(mouse||p<.02?.10:.35);if(Math.abs(al-giro)<.002)giro=al;else mexe=true;a=giro;}else giro=a;
  if(tudo)g.drawImage(im.acesa,r.x,r.y,r.w,r.h);
  else{g.drawImage(im.noite,r.x,r.y,r.w,r.h);camada(im.acesa,r,x=>{x.fillStyle='#fff';for(const e of C.P){const d=(e.a-a)/.16;if(d<=0)continue;x.globalAlpha=d<.3?d*2:d<.5?.25:lim(d);poli(x,r,e.q);x.fill();}x.globalAlpha=1;},1,'source-over');}
  const R=Math.hypot(W,H)*1.05,ab2=.055+.075*Math.max(0,Math.sin(a));
  camada(im.facho,r,x=>{for(let i=0;i<2;i++)cone(x,L,a,R,ab2*1.25,'rgba(255,255,255,',1.5);},.62,'screen');
  g.globalCompositeOperation='screen';cone(g,L,a,R*.92,ab2,'rgba(255,208,84,',.40);lampada(L,a,1);veu(1-tr(p,.21,.27));clarao(L,sua(f1));
 }else if(p<.748){
  /* de perto: a luz para em três pontos, e cada um fica pronto quando ela sai */
  const A=C.alvo,e1=sua(tr(p,.405,.445)),e2=sua(tr(p,.515,.555)),e3=sua(tr(p,.632,.675));let f=[0,1].map(i=>mix(mix(A[0][i],A[1][i],e1),A[2][i],e2));
  const perto=sua(tr(p,.29,.36))*(1-e3),z=1+(cel?.10+.06*e1:.16+.16*e1)*perto,r0=quadro(.5,1),c0=r0.p(f),r=quadro(.5,z,f,mix(c0[0],W*(cel?.5:.64),perto),mix(c0[1],H*(cel?.62:.52),perto));L=r.p(C.lc);
  g.drawImage(im.perto,r.x,r.y,r.w,r.h);
  const limpa=tr(p,.385,.435),liga=tr(p,.50,.53),verde=tr(p,.612,.632),on=tr(p,.645,.672),u=r.h*(cel?.62:1);
  if(on<1&&limpa>0)camada(im['perto-boa'],r,x=>{x.fillStyle='#fff';const s=sua(limpa);const q=C.pol;poli(x,r,[q[0],q[1],[0,1].map(i=>mix(q[1][i],q[2][i],s)),[0,1].map(i=>mix(q[0][i],q[3][i],s))]);x.fill();
    if(liga>0)bola(x,r.p(A[1]),u*.17,[[0,'rgba(255,255,255,'+liga+')'],[.72,'rgba(255,255,255,'+liga+')'],[1,'rgba(255,255,255,0)']]);if(verde>0)bola(x,r.p(A[2]),u*.2,[[0,'rgba(255,255,255,'+verde+')'],[.6,'rgba(255,255,255,'+verde+')'],[1,'rgba(255,255,255,0)']]);},1,'source-over',C.rec);
  if(on>0){const c=C.rec;g.globalAlpha=on<.25?on*3:on<.45?.2:lim(on*1.15);g.drawImage(im['perto-acesa'],r.x+c[0]*r.w,r.y+c[1]*r.h,c[2]*r.w,c[3]*r.h);g.globalAlpha=1;}
  const luz=tr(p,.30,.33)*(1-tr(p,.622,.65))*(1-.8*Math.max(tr(p,.39,.41)*(1-tr(p,.425,.445)),tr(p,.50,.515)*(1-tr(p,.53,.55)))),alvo=r.p(f);
  if(luz>.01){const rai=u*mix(mix(.25,.17,e1),.24,e2);camada(im['perto-luz'],r,x=>bola(x,alvo,rai,[[0,'rgba(255,255,255,1)'],[.6,'rgba(255,255,255,.92)'],[.82,'rgba(255,255,255,.4)'],[1,'rgba(255,255,255,0)']]),luz*.86,'screen',C.rec);
   const an=Math.atan2(alvo[1]-L[1],alvo[0]-L[0]);g.globalCompositeOperation='lighter';const dist=Math.hypot(alvo[0]-L[0],alvo[1]-L[1]);cone(g,L,an,dist*1.12,Math.atan(rai*.62/dist),'rgba(255,214,100,',.26*luz);}
  g.globalCompositeOperation='source-over';lampada(L,.6,.8);clarao(L,Math.max(sua(f1),sua(f2)));
 }else{
  const v=1-sua(tr(p,.75,.86)),r=quadro(1,1+.16*v,C.so,W*C.so[0],H*C.so[1]);L=r.p(C.so);g.drawImage(im.dia,r.x,r.y,r.w,r.h);
  g.globalCompositeOperation='screen';const q=.5+.5*v,D=Math.min(W,H);bola(g,L,D*.5,[[0,'rgba(255,236,170,'+.8*q+')'],[.12,'rgba(255,206,96,'+.42*q+')'],[1,'rgba(255,180,60,0)']]);
  const cy=r.p([0,C.campo])[1];g.save();g.beginPath();g.rect(0,cy+4,W,H);g.clip();g.translate(L[0],cy);g.scale(.42,1);bola(g,[0,0],(H-cy)*1.25,[[0,'rgba(255,214,130,'+(.5*q+.12)+')'],[.4,'rgba(255,196,100,'+.2*q+')'],[1,'rgba(255,190,90,0)']]);g.restore();
  g.globalCompositeOperation='source-over';clarao(L,sua(f2));
 }
 /* a marca nasce de três placas */
 const e=tr(p,.845,.95);if(e<=0||pronto<2){voo.style.visibility=fim.style.visibility='hidden';}
 else{const r=quadro(1,1),LW=selo.clientWidth,s=LW/1450,x=(W-LW)/2,y=r.p([0,C.campo])[1]+(cel?34:Math.max(20,(H-r.p([0,C.campo])[1]-590*s)*.42));fim.style.visibility='visible';fim.style.transform='translate3d('+x.toFixed(1)+'px,'+y.toFixed(1)+'px,0)';
  const cheg=e>=.86;fim.classList.toggle('chegou',cheg);voo.style.visibility=cheg?'hidden':'visible';const le=sua(tr(e,.62,.9));letras.forEach(l=>l.style.opacity=le.toFixed(3));
  pv.forEach((c,i)=>{const t=sua(tr(e,.12+.08*i,.68+.09*i)),l=LOGO[i],b=C.blq[i].map(r.p),a=[0,1,2,3].map(j=>{const fx=x+(l[j][0]-30)*s,fy=y+(l[j][1]-20)*s;return[mix(b[j][0],fx,t),mix(b[j][1],fy,t)-Math.sin(t*Math.PI)*H*.10];}),k=[l[4][0]*s*t,l[4][1]*s*t],Q=(u,w)=>'Q'+((u[0]+w[0])/2+k[0]).toFixed(1)+' '+((u[1]+w[1])/2+k[1]).toFixed(1)+' '+w.map(n=>n.toFixed(1)).join(' '),P=n=>n.map(z=>z.toFixed(1)).join(' ');
   c.setAttribute('d',l[5]?'M'+P(a[0])+Q(a[0],a[1])+'L'+P(a[2])+'L'+P(a[3])+'Z':'M'+P(a[0])+'L'+P(a[1])+'L'+P(a[2])+'L'+P(a[3])+Q(a[3],a[0])+'Z');c.style.opacity=tr(e,.02+.05*i,.12+.05*i).toFixed(2);});}
 return mexe;
}
const alvo=()=>lim(-cena.getBoundingClientRect().top/Math.max(1,cena.offsetHeight-H));
function laco(n){const t=alvo();atual+=(t-atual)*.2;if(Math.abs(t-atual)<.0004)atual=t;const mais=desenha(atual,n);if(atual!==t||mais)requestAnimationFrame(laco);else anda=false;}
function acorda(){if(!anda&&cena.getBoundingClientRect().bottom>-200){anda=true;requestAnimationFrame(laco);}}
mede();atual=alvo();if(atual>.03)tudo=true;desenha(atual,0);
addEventListener('scroll',acorda,{passive:true});addEventListener('resize',()=>{mede();acorda();});
/* com o mouse, o facho acompanha o ponteiro */
if(matchMedia('(hover:hover) and (pointer:fine)').matches)pin.addEventListener('pointermove',e=>{if(!tudo||atual>.02||!pronto)return;const b=pin.getBoundingClientRect(),L=quadro(1,1).p(C.lz),x=e.clientX-b.left-L[0],y=e.clientY-b.top-L[1];mouse=Math.atan2(Math.max(y,30),x);acorda();});
pin.addEventListener('pointerleave',()=>{mouse=null;acorda();});
})();
