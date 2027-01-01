// Estampas das camisetas: desenhos próprios, feitos na hora, com versículos e expressões comuns da fé.
import * as T from '../vendor/three.js';
import { empilhada } from './marca.js';
import { ROUPAS } from './dados.js';
let igreja = 'Casa Cheia', marca = null;
export function nomeDaIgreja(n, m = null, c = null) { Object.assign(ROUPAS.cIgreja, c ? { a: c.fundo, b: c.tinta } : { a: '#1f5a52', b: '#f4ead2' }); if (n && (n !== igreja || JSON.stringify(m) !== JSON.stringify(marca))) { igreja = n; marca = m && { ...m }; feitas.get('igreja')?.forEach(m => { m.alphaMap.dispose(); m.dispose(); }); feitas.delete('igreja'); } }
const feitas = new Map(), LETRA = '"Baloo 2", "Arial Rounded MT Bold", Arial, sans-serif', SERIFA = 'Georgia, "Times New Roman", serif';
// escreve ocupando a largura pedida, sem passar da altura
function linha(g, t, y, larg, max, fonte = LETRA, peso = 800) { g.font = `${peso} 100px ${fonte}`; const k = Math.min(max, 100 * larg / g.measureText(t).width); g.font = `${peso} ${k}px ${fonte}`; g.fillText(t, 256, y); return k; }
const raio = (g, x, y, a, r0, r1) => { g.beginPath(); g.moveTo(x + Math.cos(a) * r0, y + Math.sin(a) * r0); g.lineTo(x + Math.cos(a) * r1, y + Math.sin(a) * r1); g.stroke(); };
const ARTES = {
  pastor(g) { g.lineWidth = 15; g.beginPath(); g.moveTo(256, 208); g.lineTo(256, 84); g.arc(222, 84, 34, 0, Math.PI, true); g.lineTo(188, 104); g.stroke(); // cajado
    linha(g, 'O Senhor é o meu', 276, 400, 60, SERIFA, 'italic 700'); linha(g, 'PASTOR', 376, 430, 118, SERIFA, 700); linha(g, 'Salmo 23.1', 440, 300, 40, SERIFA, 400); },
  maranata(g) { g.lineWidth = 9; g.beginPath(); g.arc(256, 226, 92, Math.PI, 0); g.stroke(); for (let i = 1; i < 10; i++) raio(g, 256, 226, Math.PI + i * Math.PI / 10, 112, i % 2 ? 168 : 142); g.fillRect(56, 222, 400, 9); // sol nascendo
    linha(g, 'MARANATA', 336, 440, 110); linha(g, 'vem, Senhor Jesus', 398, 320, 44, LETRA, 600); },
  temas(g) { linha(g, 'NÃO', 156, 300, 128); linha(g, 'TEMAS', 268, 420, 128); g.lineWidth = 12; for (let k = 0; k < 3; k++) { g.beginPath(); for (let x = 50 + k * 34; x <= 462 - k * 34; x += 6) g.lineTo(x, 322 + k * 32 + Math.sin(x / 21 + k) * 11); g.stroke(); } linha(g, 'Isaías 41.10', 462, 300, 42, LETRA, 600); },
  luz(g) { g.beginPath(); g.arc(256, 136, 44, 0, 7); g.fill(); g.lineWidth = 12; for (let i = 0; i < 12; i++) raio(g, 256, 136, i * Math.PI / 6, 62, i % 2 ? 84 : 104); linha(g, 'LUZ', 356, 300, 132); linha(g, 'do mundo', 414, 320, 66, LETRA, 700); linha(g, 'Mateus 5.14', 462, 260, 36, LETRA, 500); },
  fe(g) { linha(g, 'FÉ', 300, 330, 270, SERIFA, 700); g.lineWidth = 9; g.beginPath(); g.moveTo(256, 404); g.quadraticCurveTo(252, 370, 262, 338); g.stroke(); for (const l of [-1, 1]) { g.beginPath(); g.moveTo(260, 360); g.quadraticCurveTo(260 + l * 20, 322, 260 + l * 62, 330); g.quadraticCurveTo(260 + l * 46, 368, 260, 360); g.fill(); } // grão que brota
    linha(g, 'como um grão de mostarda', 450, 430, 42, SERIFA, 'italic 400'); },
  igreja(g) { if (marca) { g.save(); g.translate(-16, 30); empilhada(g, marca, igreja, 544, 440, '#fff'); g.restore(); return; } g.lineWidth = 13; g.lineJoin = 'round'; g.beginPath(); g.moveTo(136, 276); g.lineTo(136, 170); g.lineTo(256, 76); g.lineTo(376, 170); g.lineTo(376, 276); g.stroke(); g.beginPath(); g.moveTo(256, 262); g.bezierCurveTo(168, 204, 206, 138, 256, 180); g.bezierCurveTo(306, 138, 344, 204, 256, 262); g.fill(); // casa com um coração
    linha(g, igreja, 364, 440, 86); linha(g, 'aqui é família', 424, 300, 46, LETRA, 500); }
};
// a letra do jogo pode chegar depois do desenho: refaz no mesmo lugar
export function redesenhar() { for (const m of feitas.values()) for (const q of m.values()) q.userData.refaz(); }
export function estampa(nome, tinta) {
  let m = feitas.get(nome); if (!m) feitas.set(nome, m = new Map()); if (m.has(tinta)) return m.get(tinta);
  const c = document.createElement('canvas'); c.width = c.height = 512; const g = c.getContext('2d'); g.fillStyle = '#000'; g.fillRect(0, 0, 512, 512); g.fillStyle = g.strokeStyle = '#fff'; g.textAlign = 'center'; g.lineCap = 'round'; ARTES[nome](g);
  const t = new T.CanvasTexture(c); t.anisotropy = 8; const q = new T.MeshStandardMaterial({ color: tinta, alphaMap: t, transparent: true, depthWrite: false, roughness: .75, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }); q.userData = { refaz() { g.fillStyle = '#000'; g.fillRect(0, 0, 512, 512); g.fillStyle = '#fff'; ARTES[nome](g); t.needsUpdate = true; } }; m.set(tinta, q); return q;
}
