import { mensagem, viva } from '../exemplo.js';
const d = document.querySelector('#duelo'), f = document.querySelector('#faixa'); let mexeu = false;
const por = (v) => d.style.setProperty('--x', v + '%');
f.addEventListener('input', () => { mexeu = true; por(f.value); });
d.addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse' && e.buttons === 0 && viva) { mexeu = true; const r = d.getBoundingClientRect(), v = ((e.clientX - r.left) / r.width) * 100; f.value = v; por(v); } });
// Na chegada, a divisão passeia uma vez para mostrar que dá para mexer
if (viva) { const t0 = performance.now() + 500; const anda = (t) => { if (mexeu) return; const k = Math.max(0, Math.min(1, (t - t0) / 3200)), s = k * k * (3 - 2 * k), v = 92 - s * 42 - Math.sin(s * Math.PI) * 34; por(v); f.value = v; if (k < 1) requestAnimationFrame(anda); }; por(92); requestAnimationFrame(anda); }
document.querySelector('#quero').addEventListener('click', () => mensagem('Olá, equipe da AS Pixel! Quero arrumar a ficha da minha empresa no Google.', 'Falta só a sua empresa', 'Este botão abre o nosso WhatsApp com esta mensagem.'));
