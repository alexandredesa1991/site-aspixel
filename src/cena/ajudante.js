// Monta as famílias de cubos fora da linha principal, para a rolagem não engasgar.
import { familia } from './familias.js';
self.onmessage = ({ data: [nome, max] }) => { const l = familia(nome, max); self.postMessage([nome, l], l.map((m) => m.d.buffer)); };
