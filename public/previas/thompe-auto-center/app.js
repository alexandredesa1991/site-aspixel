(function(){'use strict';
const $=i=>document.getElementById(i),todos=(s,e)=>[...(e||document).querySelectorAll(s)],ZAP='https://wa.me/5533999521684?text=';
const lim=v=>Math.max(0,Math.min(1,v)),tr=(v,a,b)=>lim((v-a)/(b-a)),mix=(a,b,t)=>a+(b-a)*t,sua=t=>t*t*(3-2*t),html=document.documentElement;

/* menu */
const menu=$('menu'),gav=$('gaveta');
function abreMenu(s){menu.setAttribute('aria-expanded',s);menu.setAttribute('aria-label',s?'Fechar menu':'Abrir menu');gav.hidden=!s;}
menu.addEventListener('click',()=>abreMenu(gav.hidden));gav.addEventListener('click',e=>{if(e.target.closest('a'))abreMenu(false);});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!gav.hidden){abreMenu(false);menu.focus();}});

/* sulco: arrastar gasta o pneu e escreve a mensagem */
const EST=[[0,'Pneu novo','Sulco fundo. A água da chuva tem por onde sair.','novo'],[14,'Já rodou','Ainda tem borracha. Veja se está gastando por igual.','com sulco bom'],[46,'Hora de planejar','Dá para rodar, mas já vale pensar na troca.','pela metade'],[72,'No limite','O sulco está chegando nas barrinhas de borracha que vêm dentro dele.','no limite'],[80,'Pneu careca','Abaixo do que a lei permite. Não espere a próxima chuva.','careca']];
const G=[7.8,5.6,3.5,1.6,.4],faixa=$('gasto'),bor=$('borracha'),fot=[bor.querySelector('img')],sint=todos('.st');let mexeu=false,est=EST[0];
let carregou=false;function carrega(){if(carregou)return;carregou=true;for(let i=1;i<5;i++){const m=new Image();m.alt='';m.src='./assets/g'+i+'.webp';m.style.opacity=0;bor.insertBefore(m,bor.querySelector('.sulco__t'));fot.push(m);}}
if('IntersectionObserver' in window){const o=new IntersectionObserver(e=>{if(e[0].isIntersecting){carrega();o.disconnect();}},{rootMargin:'900px'});o.observe(bor);}else carrega();
const lista=a=>a.length<2?a.join(''):a.slice(0,-1).join(', ')+' e '+a[a.length-1];
function recado(){const s=sint.filter(b=>b.getAttribute('aria-pressed')==='true'),n=$('nome').value.trim();let m='Olá! Vi o site da Thompe. ';
 if(mexeu)m+='Meu pneu parece estar '+est[3]+(s.length?' e o carro '+lista(s.map(b=>b.dataset.t)):'')+'. ';else m+=s.length?'Meu carro '+lista(s.map(b=>b.dataset.t))+'. ':'Quero dar uma olhada nos pneus. ';
 m+='Posso levar o carro aí?'+(n?' Meu nome é '+n+'.':'');$('msg').textContent=m;$('enviar').href=ZAP+encodeURIComponent(m);
 $('dica').textContent=s.length?s.map(b=>b.dataset.d).join(' ')+' Quem confirma é a oficina.':'Toque no que combina com o seu. Quem confirma é a oficina.';}
function gasta(){const v=+faixa.value,mm=v<79?7.8-v/79*6.2:Math.max(.2,1.6-(v-79)/21*1.4);est=EST.filter(e=>v>=e[0]).pop();$('mm').textContent=mm>7.6?'8':mm.toFixed(1).replace('.',',');$('est').textContent=est[1];$('est-p').textContent=est[2];faixa.setAttribute('aria-valuetext',est[1]+', '+mm.toFixed(1).replace('.',',')+' milímetros');
 carrega();let k=0;while(k<3&&mm<G[k+1])k++;const t=lim((G[k]-mm)/(G[k]-G[k+1]));fot.forEach((f,i)=>f.style.opacity=i<=k?1:i===k+1?t:0);recado();}
faixa.addEventListener('input',()=>{mexeu=true;gasta();});
/* o dedo direto na borracha também vale */
let pega=null;bor.addEventListener('pointerdown',e=>{pega=[e.clientX,+faixa.value];bor.setPointerCapture(e.pointerId);});
bor.addEventListener('pointermove',e=>{if(!pega)return;const d=e.clientX-pega[0];if(Math.abs(d)<4)return;faixa.value=pega[1]+d/bor.clientWidth*130;mexeu=true;gasta();});
['pointerup','pointercancel'].forEach(n=>bor.addEventListener(n,()=>pega=null));
sint.forEach(b=>b.addEventListener('click',()=>{b.setAttribute('aria-pressed',b.getAttribute('aria-pressed')!=='true');recado();}));$('nome').addEventListener('input',recado);
if(+faixa.value>0){mexeu=true;gasta();}

/* fora da cena o topo fica sólido */
const cena=$('cena'),topo=()=>html.classList.toggle('fora',cena.getBoundingClientRect().bottom<innerHeight*.97);topo();addEventListener('scroll',topo,{passive:true});
if(!html.classList.contains('motion'))return;

/* cena: medidas em unidades da câmera; cada quadro sabe onde está */
const pin=cena.querySelector('.pin'),tela=$('tela'),g=tela.getContext('2d'),O=document.createElement('canvas'),o=O.getContext('2d');
const abre=$('abre'),fala=[0,1,2,3,4].map(i=>$('f'+i)),fim=$('fim'),svg=fim.querySelector('svg'),PRETO='#0c0c0d';
const CFG={d:{as:1.6,ay:.5,h:[1,-.6,0],r:[1,-.5,0],m:[.8,-.5,0]},m:{as:920/1560,ay:.5,h:[.52,0,.5],r:[.72,0,.39],m:[.45,0,.622]}};
let K,C,im={},pronto=0,W=0,H=0,dpr=1,novo=true,atual=0,anda=false,inicio=0,caiu=false,ang=0,vel=0,antes=0,ultimo=0,borrao=null,sulcos=null,marca=null;
function prepara(k){K=k;C=CFG[k];pronto=0;im={};borrao=null;const pega=(n,f)=>{const i=new Image();i.src='./assets/'+(f||n)+'.webp';return i.decode().then(()=>{if(K===k)im[n]=i;});},par=n=>pega(n,k+'-'+n);
 Promise.all([par('chao0'),pega('pneu')]).then(()=>{if(K!==k)return;pronto=1;inicio=performance.now();acorda();return Promise.all([par('chao1'),par('rua'),par('laser'),par('muro'),pega('lado'),pega('peso'),pega('piso'),pega('sombra'),...[0,1,2,3,4,5].flatMap(i=>[pega('frente'+i),pega('topo'+i)]),...[0,1,2,3,4].map(i=>pega('raio'+i))]);}).then(()=>{if(K===k&&pronto){pronto=2;acorda();}}).catch(()=>{});}
function mede(){const k=matchMedia('(max-width:819px),(max-width:1100px) and (orientation:portrait)').matches?'m':'d';if(k!==K)prepara(k);W=pin.clientWidth;H=pin.clientHeight;dpr=Math.min(devicePixelRatio||1,k==='m'?1.7:Math.max(1,1600/W));novo=true;}
/* v = [zoom, x, y] da câmera; devolve funções de unidade para pixel */
function vista(v){const h=Math.max(W/C.as,H),w=h*C.as,X=(W-w)/2,Y=(H-h)*C.ay,u=h/2*v[0];return{X,Y,w,h,u,p:(x,y)=>[X+w/2+(x-v[1])*u,Y+h/2-(y-v[2])*u]};}
const fundo=(i,q)=>g.drawImage(i,q.X,q.Y,q.w,q.h);
function peca(i,q,x0,y0,x1,y1,c){const a=q.p(x0,y1),b=q.p(x1,y0);(c||g).drawImage(i,a[0],a[1],b[0]-a[0],b[1]-a[1]);}
const cheia=v=>Math.round(v*dpr)/dpr;
function zoom(z,c){g.translate(c[0],c[1]);g.scale(z,z);g.translate(-c[0],-c[1]);}
function mostra(e,a,y){e.style.opacity=a.toFixed(3);e.style.visibility=a<.01?'hidden':'visible';e.style.transform='translate3d(0,'+(y||0).toFixed(1)+'px,0)';}
const jan=(e,p,a,b,c,d)=>{const i=sua(tr(p,a,b)),s=tr(p,c,d);mostra(e,i*(1-s),(1-i)*36-s*28);};
const quica=t=>{/* queda com dois quiques, de 1 a 0 */if(t<.42)return 1-Math.pow(t/.42,2);if(t<.74){const k=(t-.42)/.32;return .16*4*k*(1-k);}if(t<.92){const k=(t-.74)/.18;return .035*4*k*(1-k);}return 0;};
const MARCA=[[.0031,-.5448],[.2658,-.6624],[-.0033,-.7372],[-.2618,-.614]];
/* desenho da banda, o mesmo do pneu em 3D, para carimbar o chão */
function fazSulcos(alt){const P=2,h=Math.round(alt*dpr*P)/P|0,mm=h/205,L=Math.max(8,Math.round(28.36*mm)),c=document.createElement('canvas');c.width=L;c.height=h;const x=c.getContext('2d');x.fillStyle='#000';const ft=a=>Math.abs(a-Math.floor(a)-.5);
 for(let j=0;j<h;j++){const X=(j/h-.5)*205,ax=Math.abs(X);for(let i=0;i<L;i++){const v=i/L;let s=Math.abs(ax-17.5)<4.7||Math.abs(ax-53.5)<5.2;if(!s)s=ax<12.5?ft(v+X*.022+.5)*28<1:ax<48.5?ax>30&&ft(v+Math.sign(X)*ax*.017+.5+(X>0?0:.5))*28<2.4:ft(v+Math.sign(X)*(ax-58)*.005+(X>0?.25:.75)+.5)*28<3;if(s)x.fillRect(i,j,1,1);}}return c;}
function fazBorrao(){const n=620,c=document.createElement('canvas');c.width=c.height=n;const x=c.getContext('2d');for(let i=0;i<40;i++){x.globalAlpha=1/(i+1);x.setTransform(1,0,0,1,0,0);x.translate(n/2,n/2);x.rotate(i/40*Math.PI*2);x.drawImage(im.lado,-n/2,-n/2,n,n);}return c;}

function desenha(p,agora){
 if(novo){tela.width=O.width=Math.round(W*dpr);tela.height=O.height=Math.round(H*dpr);sulcos=null;novo=false;}
 const cel=K==='m';let mexe=false;
 const ab=1-tr(p,.025,.07);mostra(abre,ab,-(1-ab)*50);abre.style.pointerEvents=ab<.5?'none':'';
 jan(fala[0],p,.085,.115,.205,.23);jan(fala[1],p,.335,.36,.415,.435);jan(fala[2],p,.45,.47,.495,.51);jan(fala[3],p,.56,.585,.635,.655);jan(fala[4],p,.665,.685,.72,.737);
 g.setTransform(dpr,0,0,dpr,0,0);g.globalAlpha=1;g.globalCompositeOperation='source-over';
 if(!pronto){g.clearRect(0,0,W,H);fim.style.visibility='hidden';return false;}
 fim.style.visibility=p>.75?'visible':'hidden';let escuro=0;g.save();
 if(p<.285||pronto<2){
  /* o pneu cai no chão; depois sobe e mostra a marca */
  const q=vista(C.h);let l;const T=inicio?lim((agora-inicio)/950):0;if(!caiu){if(p>.03||T>=1)caiu=true;else mexe=true;}
  if(!caiu)l=quica(T)*3.2;else l=sua(tr(p,.065,.13))*(1-tr(p,.205,.225))+(p>.2?quica(.42+.58*tr(p,.225,.25))*(p<.25&&p>.225?1:0):0);
  const z=1+7*Math.pow(tr(p,.248,.285),2.2),c=q.p(-.45,.12);escuro=sua(tr(p,.262,.284));zoom(z,c);
  fundo(im.chao0,q);if(im.chao1&&l>0){g.globalAlpha=Math.min(1,l);fundo(im.chao1,q);g.globalAlpha=1;}
  const an=sua(tr(p,.125,.165))*(1-tr(p,.2,.215));if(an>0){g.strokeStyle='#C8141E';g.lineWidth=cel?4:6;g.lineJoin='round';const P=MARCA.map(m=>{const ce=[.001,-.6396];return q.p(ce[0]+(m[0]-ce[0])*1.28,ce[1]+(m[1]-ce[1])*1.28);});let tot=0;for(let i=0;i<4;i++)tot+=Math.hypot(P[i][0]-P[(i+1)%4][0],P[i][1]-P[(i+1)%4][1]);g.setLineDash([tot*an,tot*2]);g.beginPath();P.forEach((a,i)=>i?g.lineTo(a[0],a[1]):g.moveTo(a[0],a[1]));g.closePath();g.stroke();g.setLineDash([]);}
  peca(im.pneu,q,-.76,-.78+.372*l,.728,.86+.372*l);
 }else if(p<.522){
  /* de frente: a luz mede, a roda endireita */
  const q=vista(C.r),z=1+6*Math.pow(1-tr(p,.285,.335),2.4)+7*Math.pow(tr(p,.497,.522),2.2),lean=.1*(1-sua(tr(p,.425,.462))),luz=tr(p,.345,.36)*(1-tr(p,.49,.503));escuro=Math.max(1-sua(tr(p,.285,.312)),sua(tr(p,.505,.521)));
  const pe=q.p(0,-.6273);zoom(z,q.p(0,.05));fundo(im.rua,q);g.globalAlpha=.20+.32*luz;g.fillStyle='#1c0500';g.fillRect(q.X,q.Y,q.w,q.h);g.globalAlpha=1;
  const giro=Math.floor((tr(p,.285,.352)*2.6+tr(p,.49,.522)*1.6)*6*7)%6;
  g.save();g.translate(pe[0],pe[1]);g.rotate(-lean);g.translate(-pe[0],-pe[1]);peca(im['frente'+giro],q,-.27,-.8,.27,.8);g.restore();
  if(luz>0){g.globalCompositeOperation='lighter';g.globalAlpha=luz;const a=q.p(-.35,.85).map(cheia),b=q.p(.35,-.85).map(cheia),raio=i=>g.drawImage(im['raio'+i],a[0],a[1],b[0]-a[0],b[1]-a[1]);g.save();g.beginPath();g.rect(q.X,q.Y,q.w,q.h);g.rect(a[0],a[1],b[0]-a[0],b[1]-a[1]);g.clip('evenodd');fundo(im.laser,q);g.restore();const f=(1-lean/.1)*4,k=Math.min(3,Math.floor(f)),t=f-k;if(t<1){g.globalAlpha=luz*(1-t);raio(k);}if(t>0){g.globalAlpha=luz*t;raio(k+1);}g.globalAlpha=1;g.globalCompositeOperation='source-over';}
 }else if(p<.748){
  /* de lado: gira, treme, recebe o peso e para de tremer */
  const q=vista(C.m),dt=Math.min(.05,antes?(agora-antes)/1000:0),quieto=agora-ultimo>5200;const alvoV=quieto?0:p<.55?8:p<.625?10:p<.664?1.1:p<.735?17:9;vel+=(alvoV-vel)*(1-Math.exp(-dt*(alvoV<vel?4.5:2.2)));if(quieto&&vel<.03)vel=0;ang=(ang+vel*dt)%(Math.PI*2);if(vel>0)mexe=true;
  const pos=sua(tr(p,.635,.662)),tre=(1-tr(p,.655,.667))*Math.min(1,vel/6),R=q.u*.892,c0=q.p(0,0),fase=agora/1000*31,c=[c0[0]+Math.sin(fase)*R*.022*tre,c0[1]+Math.cos(fase*1.07)*R*.016*tre];
  const z=1+5*Math.pow(1-tr(p,.522,.566),2.4)+6*Math.pow(tr(p,.727,.748),2.2);escuro=Math.max(1-sua(tr(p,.524,.545)),sua(tr(p,.734,.747)));
  zoom(z,[c0[0]-R*.5,c0[1]+R*.72]);fundo(im.muro,q);if(!borrao)borrao=fazBorrao();const s=q.u,bl=sua(tr(vel,5,13)),pisca=tr(p,.660,.664)*(1-tr(p,.664,.69));
  g.save();g.translate(c[0],c[1]);g.save();g.rotate(ang);if(bl<1)g.drawImage(im.lado,-s,-s,2*s,2*s);
  if(pos>0&&bl<1){const f=1-pos;g.save();g.rotate(-ang*f);g.translate(-.35*s-f*.9*s,-.49*s-f*1.1*s);g.rotate(-.62);const e=1+f*1.6;g.scale(e,e);g.beginPath();g.rect(-.062*s,-.026*s,.124*s,.05*s);g.clip();g.rotate(.62);g.drawImage(im.peso,-.14*s,-.14*s,.28*s,.28*s);g.restore();
   if(pisca>0){g.strokeStyle='#C8141E';g.lineWidth=5;g.globalAlpha=pisca;g.beginPath();g.arc(-.35*s,-.49*s,s*(.09+.12*(1-pisca)),0,7);g.stroke();g.globalAlpha=1;}}
  g.restore();if(bl>0){g.globalAlpha=bl;g.drawImage(borrao,-s,-s,2*s,2*s);g.globalAlpha=1;}g.restore();
 }else{
  /* de cima: o pneu passa e carimba a marca */
  const e=tr(p,.768,.945),LW=cel?W*.88:Math.min(W*.74,1120),E=LW/712,AL=149*E,k=AL*1.16/.335,x0=cel?W*.2:W*.13,x=mix(x0,W+.75*k,e*(.35+.65*e)),cy=H*.5,z=1+6*Math.pow(1-tr(p,.748,.79),2.4);
  escuro=1-sua(tr(p,.75,.772));zoom(z,[x,cy]);const L=Math.max(W,H);g.drawImage(im.piso,(W-L)/2,(H-L)/2,L,L);
  if(!marca){const d=svg.querySelector('path').getAttribute('d');marca=new Path2D(d);}
  const larg=.335*k,ty=cy-larg/2;if(!sulcos)sulcos=fazSulcos(larg);
  const passo=28.36/205*larg,des=(x-x0);
  /* rastro leve na largura toda e letras vermelhas por baixo */
  const some=1-tr(p,.93,.985);o.setTransform(1,0,0,1,0,0);o.clearRect(0,0,O.width,O.height);o.setTransform(dpr,0,0,dpr,0,0);
  const pat=(a)=>{o.save();o.globalAlpha=a;o.translate(0,ty);o.scale(1/dpr,1/dpr);o.fillStyle=o.createPattern(sulcos,'repeat');o.fillRect(0,0,x*dpr,sulcos.height);o.restore();};
  if(some>0){o.fillStyle='rgba(30,18,6,.34)';o.fillRect(0,ty,x,larg);o.globalCompositeOperation='destination-out';pat(1);o.globalCompositeOperation='source-over';g.globalAlpha=some;g.drawImage(O,0,0,W,H);g.globalAlpha=1;o.clearRect(0,0,W,H);}
  o.save();o.beginPath();o.rect(0,0,x,H);o.clip();o.translate((W-LW)/2,cy-82*E);o.scale(E,E);o.fillStyle='#C8141E';o.fill(marca,'evenodd');o.restore();
  const cheio=tr(p,.93,.985);if(cheio<1){o.globalCompositeOperation='destination-out';pat(.55*(1-cheio));o.globalCompositeOperation='source-over';}
  g.drawImage(O,0,0,W,H);
  {const f=$('f5'),v=sua(tr(p,.945,.985));f.style.opacity=v;f.style.transform='translate3d(0,'+(cy-90*E-f.offsetHeight-(cel?18:30)+(1-v)*24).toFixed(1)+'px,0)';}
  if(x<W+.72*k){const q={p:(a,b)=>[x+a*k,cy-b*k]};peca(im.sombra,q,-.7,-.8,.9,.4);const f=((Math.floor(des/passo*6)%6)+6)%6;peca(im['topo'+f],q,-.55,-.25,.55,.25);}
 }
 g.restore();if(escuro>0){g.globalAlpha=escuro;g.fillStyle=PRETO;g.fillRect(0,0,W,H);g.globalAlpha=1;}
 antes=mexe?agora:0;return mexe;
}
const alvo=()=>lim(-cena.getBoundingClientRect().top/Math.max(1,cena.offsetHeight-H));
function laco(n){const t=alvo();if(Math.abs(t-atual)>.0005)ultimo=n;atual+=(t-atual)*.2;if(Math.abs(t-atual)<.0004)atual=t;const fora=cena.getBoundingClientRect().bottom<0;const mais=desenha(atual,n);if(!fora&&(atual!==t||mais))requestAnimationFrame(laco);else{anda=false;antes=0;}}
function acorda(){ultimo=performance.now();if(!anda&&cena.getBoundingClientRect().bottom>-200){anda=true;requestAnimationFrame(laco);}}
mede();atual=alvo();if(atual>.03)caiu=true;desenha(atual,0);
addEventListener('scroll',acorda,{passive:true});addEventListener('resize',()=>{mede();acorda();});
})();
