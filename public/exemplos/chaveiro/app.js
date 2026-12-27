import { mensagem, viva } from '../exemplo.js';
import { palco3d, laco, limitar, trecho, suave, mix } from '../cena3d.js';
import { cena } from './pecas.js';
const $ = (s) => document.querySelector(s), topo = $('.topo');

/* A porta */
if (viva) {
  document.documentElement.classList.add('viva');
  const sec = $('.porta'), pal = $('.porta__palco'), tela = $('canvas'), [p1, p2, p3] = ['.p1', '.p2', '.p3'].map($), pe = $('.porta__pe');
  const m = palco3d(tela, { nitidez: innerWidth < 800 ? 2 : 1.6, sombra: innerWidth < 800 ? 1024 : 2048 }); let p = 0;
  if (!m) document.documentElement.classList.remove('viva');
  else {
    const pedir = laco(sec, (t, dt) => {
      const alvo = limitar(-sec.getBoundingClientRect().top / (sec.offsetHeight - pal.clientHeight)); p += (alvo - p) * (1 - Math.exp(-dt / 90));
      const deitado = innerWidth > innerHeight; m.desenhar({ ...cena(p, t, deitado), caixa: { x: 0, y: 0, w: 1, h: 1 } });
      // A palavra começa espremida e só folga quando a chave gira
      const sai1 = suave(trecho(p, 0.05, 0.16)); p1.style.opacity = 1 - sai1; p1.style.transform = `translateY(${sai1 * 12}svh)`; pe.style.opacity = 1 - sai1;
      const c = suave(trecho(p, 0.2, 0.3)) * (1 - suave(trecho(p, 0.54, 0.62))); p2.style.opacity = c; p2.style.fontStretch = mix(50, 130, suave(trecho(p, 0.4, 0.52))) + '%';
      const a = suave(trecho(p, 0.84, 0.95)); p3.style.opacity = a; p3.style.transform = `scale(${mix(0.86, 1, a)})`;
      topo.classList.toggle('noite', p < 0.88);
    }, m);
    addEventListener('scroll', pedir, { passive: true });
  }
}
topo.classList.toggle('noite', true);
addEventListener('scroll', () => { const y = 40, el = document.elementsFromPoint(innerWidth / 2, y).find((e) => e.matches?.('section, footer')); if (!el) return; const cena = el.classList.contains('porta'); topo.style.setProperty('--fundo', cena ? 'transparent' : getComputedStyle(el).backgroundColor); if (!cena) topo.classList.toggle('noite', !el.classList.contains('onde')); }, { passive: true });

/* A chave muda de corte conforme a situação */
const CORTES = [[0, 34, 34, 8, 8, 48, 48, 18, 18, 40], [30, 30, 0, 0, 30, 30, 0, 0, 30, 30], [10, 52, 10, 52, 10, 52, 10, 52, 10, 30], [56, 56, 20, 20, 4, 4, 36, 36, 60, 60]];
const desenho = (c) => { const x0 = 250, w = 40; let d = 'M105 5C160 5 195 45 195 62L250 62'; d += 'L640 62L684 95'; for (let i = c.length - 1; i >= 0; i--) d += `L${x0 + i * w + 26} ${140 - c[i]}L${x0 + i * w + 6} ${140 - c[i]}`; return d + 'L225 140L195 128C195 145 160 185 105 185C50 185 15 145 15 95C15 45 50 5 105 5Z'; };
const SIT = [
  { t: 'Porta bateu, chave ficou na mesa. Abrimos sem trocar a fechadura na maioria das vezes.', h: '20 a 40 min', v: 'desde R$ 80', m: 'Fiquei para fora de casa.' },
  { t: 'Abrimos sem riscar a lataria. Se a chave sumiu de vez, fazemos outra na hora.', h: '20 a 40 min', v: 'desde R$ 120', m: 'A chave ficou dentro do carro.' },
  { t: 'Porta de aço, cadeado ou porta de vidro. Dá para trocar o segredo na mesma visita.', h: '30 a 50 min', v: 'desde R$ 110', m: 'Não consigo abrir a loja.' },
  { t: 'Precisa de documento e de alguém da casa junto. Mande uma foto que a gente diz se abre.', h: 'com hora marcada', v: 'depois da foto', m: 'Preciso abrir um cofre.' },
];
const f = $('#form'), sit = () => SIT[+f.elements.s.value];
const ler = () => { const s = sit(); $('#r-texto').textContent = s.t; $('#r-tempo').textContent = s.h; $('#r-valor').textContent = s.v; const d = desenho(CORTES[+f.elements.s.value]); $('#corte').setAttribute('d', d); $('#corte').style.d = `path("${d}")`; };
f.addEventListener('change', ler); ler();
const chamar = () => mensagem(`Oi, Trinco! ${sit().m}${$('#rua').value.trim() ? `\nEstou em: ${$('#rua').value.trim()}` : ''}\nConsegue vir agora?`);
f.addEventListener('submit', (e) => { e.preventDefault(); chamar(); }); document.querySelectorAll('[data-chamar]').forEach((b) => b.addEventListener('click', chamar));

const hora = () => { const d = new Date(), h = d.getHours(); $('#hora').textContent = d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }); $('#agora-t').textContent = h >= 22 || h < 6 ? 'Tem gente acordada aqui.' : h >= 8 && h < 18 && d.getDay() ? 'O balcão está aberto.' : 'O plantão já está na rua.'; }; hora(); setInterval(hora, 20000);
