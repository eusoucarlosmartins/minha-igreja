// Música e efeitos gerados na hora (composição própria, sem arquivos nem direitos de terceiros).
let ac, saida, ligado = true;
const hz = n => 440 * 2 ** ((n - 69) / 12);
export function acordar() { try { if (!ac) { ac = new (window.AudioContext || window.webkitAudioContext)(); saida = ac.createGain(); saida.gain.value = ligado ? .5 : 0; saida.connect(ac.destination); } ac.resume()?.catch?.(() => {}); } catch { ac = null; } }
export function alternar() { ligado = !ligado; if (saida) saida.gain.value = ligado ? .5 : 0; return ligado; }
function nota(n, t, d, v, tipo = 'triangle', dest = saida) { const o = ac.createOscillator(), g = ac.createGain(); o.type = tipo; o.frequency.value = hz(n); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .012); g.gain.exponentialRampToValueAtTime(.0008, t + d); o.connect(g).connect(dest); o.start(t); o.stop(t + d + .05); }
function batida(t, f0, f1, d, v) { const o = ac.createOscillator(), g = ac.createGain(); o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + d); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + d); o.connect(g).connect(saida.canal || saida); o.start(t); o.stop(t + d); }
let canal, disco = null;
// musica: { bpm, acordes }
export function louvor(musica, tempos, tem) {
  const TEMPO = 60 / musica.bpm, ACORDES = musica.acordes;
  if (!ac) return; canal = ac.createGain(); canal.connect(saida); saida.canal = canal; const t0 = ac.currentTime + .05;
  for (let b = 0; b < tempos; b++) { const t = t0 + b * TEMPO, a = ACORDES[(b >> 2) % 4];
    if (b < 4) { batida(t, 900, 700, .05, .25); continue; }
    a.forEach((n, i) => nota(n, t + i * .018, 1.1, .13, tem.violao ? 'triangle' : 'sine', canal)); if (b % 2) nota(a[3] + 12, t + TEMPO / 2, .5, .05, 'sine', canal);
    if (tem.teclado && b % 4 === 0) a.forEach(n => nota(n + 12, t, TEMPO * 4, .045, 'sine', canal));
    if (b % 4 === 0) nota(a[0] - 12, t, 1.6, .22, 'triangle', canal);
    if (tem.bateria) { batida(t, b % 2 ? 220 : 120, b % 2 ? 140 : 42, .14, b % 2 ? .22 : .5); } }
}
// músicas cantadas: cada arquivo só é baixado quando vai tocar
const discos = new Map();
export function baixar(url) { if (!ac) return Promise.resolve(null); if (!discos.has(url)) discos.set(url, fetch(url).then(r => { if (!r.ok) throw 0; return r.arrayBuffer(); }).then(b => new Promise((ok, no) => ac.decodeAudioData(b, ok, no))).catch(() => { discos.delete(url); return null; })); return discos.get(url); }
export function tocarDisco(b) { canal = ac.createGain(); canal.gain.value = 1.3; canal.connect(saida); const f = ac.createBufferSource(); f.buffer = b; f.connect(canal); f.start(ac.currentTime + .05); disco = f; return .05 + (ac.outputLatency || ac.baseLatency || 0); }
// voz que lê o trecho da Bíblia; sem o arquivo, usa a voz do aparelho
let fala = null, pedido = 0;
export function silencio() { pedido++; try { fala?.stop(); } catch {} fala = null; try { window.speechSynthesis?.cancel(); } catch {} }
export async function ler(url, texto, fim) {
  silencio(); if (!ligado) return fim?.(); const n = pedido, b = await Promise.race([baixar(url), new Promise(r => setTimeout(r, 5000, null))]); if (n !== pedido) return;
  if (b && ac) { const f = ac.createBufferSource(), g = ac.createGain(); g.gain.value = 1.7; f.buffer = b; f.connect(g); g.connect(saida); f.onended = () => { if (n === pedido) fim?.(); }; f.start(ac.currentTime + .05); fala = f; return; }
  const v = window.speechSynthesis; if (!v || !ligado) return fim?.(); const u = new SpeechSynthesisUtterance(texto); u.lang = 'pt-BR'; u.rate = .95; u.onend = u.onerror = () => { if (n === pedido) fim?.(); }; v.speak(u);
}
export function calar() { if (canal && ac) { canal.gain.setValueAtTime(canal.gain.value, ac.currentTime); canal.gain.linearRampToValueAtTime(0, ac.currentTime + .6); try { disco?.stop(ac.currentTime + .7); } catch {} disco = null; canal = null; saida.canal = null; } }
const toca = (...ns) => { if (ac) ns.forEach(([n, d]) => nota(n, ac.currentTime + d, .35, .16)); };
// passos, porta, moedas, caixa e passarinhos: receitas curtas de ruído e notas
let chiado;
function sopro(t, d, v, f, q = 1, tipo = 'bandpass') { if (!chiado) { chiado = ac.createBuffer(1, ac.sampleRate / 2, ac.sampleRate); const c = chiado.getChannelData(0); for (let i = 0; i < c.length; i++) c[i] = Math.random() * 2 - 1; }
  const o = ac.createBufferSource(), b = ac.createBiquadFilter(), g = ac.createGain(); o.buffer = chiado; b.type = tipo; b.frequency.value = f; b.Q.value = q; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0008, t + d); o.connect(b).connect(g).connect(saida); o.start(t, Math.random() * .2); o.stop(t + d); }
function pio(t, f0, f1, d, v) { const o = ac.createOscillator(), g = ac.createGain(); o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + d); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .01); g.gain.exponentialRampToValueAtTime(.0005, t + d); o.connect(g).connect(saida); o.start(t); o.stop(t + d); }
const ja = f => (...a) => { if (ac?.state === 'running') f(ac.currentTime, ...a); };
const cena = {
  passo: ja((t, fora) => { const k = .9 + Math.random() * .2; sopro(t, .07, fora ? .28 : .34, (fora ? 620 : 420) * k, 1.1); if (!fora) sopro(t + .05, .04, .09, 1500 * k, 1.4); }),
  porta: ja(t => { sopro(t, .05, .4, 1700, 2); sopro(t + .16, .2, .6, 170, .8, 'lowpass'); }),
  moeda: ja(t => [88, 93, 91].forEach((n, i) => nota(n, t + i * .055, .22, .07, 'sine'))),
  caixa: ja(t => { sopro(t, .12, .6, 190, .8, 'lowpass'); sopro(t, .05, .14, 900, 1); }),
  passaro: ja(t => { const f = 2600 + Math.random() * 1100; for (let i = 0, n = 2 + Math.random() * 3; i < n; i++) pio(t + i * .13, f, f * (i % 2 ? .8 : 1.22), .09, .022); })
};
export const fx = { ...cena, toque: () => toca([72, 0]), bom: () => toca([72, 0], [76, .08], [79, .16]), compra: () => toca([67, 0], [74, .07]), ruim: () => toca([55, 0], [52, .1]), festa: () => toca([67, 0], [71, .12], [74, .24], [79, .36], [83, .48]) };
