// A cantina em 3D: balcões, mesas, caixas, pessoas comprando e o expediente.
import * as T from '../vendor/three.js';
import { MOVEIS, unir, B } from './modelos.js';
import * as C from './cantina.js';
import { aparencia } from './gente.js';
import * as M from './mundo.js';

const cil = (a, b, h, n = 18) => new T.CylinderGeometry(a, b, h, n), bola = (r, n = 12) => new T.SphereGeometry(r, n, Math.round(n * .7));
const METAL = '#a8b0b5', MAD = '#b57a48', ESC = '#6d4223', CLARO = '#fbfbf7';
const vidro = new T.MeshStandardMaterial({ color: '#dff0f2', transparent: true, opacity: .16, roughness: .04, metalness: 0, depthWrite: false });
export const MESAS = [[-2.1, -.8], [2.1, -.8], [-2.1, 1.4], [2.1, 1.4]];
const ZB = -4.5, COFRE = { x: -3.55, z: 3.9 }, ENTREGA = [[2.35, 3.45], [3.35, 3.45], [2.35, 4.35], [3.35, 4.35]];
const PROD = Object.entries(C.PRODUTOS);

// ---------- modelos ----------
const balcao = l => [[B(l, .84, .6), MAD, 0, .44, 0], [B(l + .08, .05, .7), '#e6ddcb', 0, .885, 0, 0, 0, 0, [.25, 0, 0]], [B(l - .1, .1, .54), ESC, 0, .05, .02], ...[-1, 0, 1].map(i => [B(l / 3 - .06, .6, .02), '#c98d58', i * l / 3, .48, .305])];
const coxinha = () => { const g = bola(.048, 12), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i), k = y > 0 ? 1 - (y / .048) ** 1.3 * .6 : 1; p.setXYZ(i, p.getX(i) * k, y > 0 ? y * 1.7 : y, p.getZ(i) * k); } g.computeVertexNormals(); return g; };
const PECA = {
  cafe: () => unir([[cil(.036, .028, .075), CLARO, 0, .0375, 0, 0, 0, 0, [.3, 0, 0]], [cil(.032, .032, .004), '#3a2013', 0, .071, 0], [cil(.052, .045, .008), CLARO, 0, .004, 0, 0, 0, 0, [.3, 0, 0]], [new T.TorusGeometry(.018, .005, 6, 12), CLARO, .043, .038, 0]]),
  salgado: () => unir([[cil(.075, .055, .012), CLARO, 0, .006, 0, 0, 0, 0, [.3, 0, 0]], [coxinha(), '#c98a3a', 0, .05, 0, 0, 0, 0, [.75, 0, 0]]]),
  suco: () => unir([[cil(.034, .028, .12), '#f08a24', 0, .06, 0, 0, 0, 0, [.12, 0, 0]], [cil(.036, .034, .012), '#fff4dd', 0, .122, 0], [cil(.005, .005, .09, 6), '#c23b30', .01, .15, 0, 0, 0, -.25]]),
};
const SUJO = { cafe: () => unir([[cil(.036, .028, .075, 14), CLARO, .05, .03, 0, 0, 0, 1.45, [.3, 0, 0]], [cil(.052, .045, .008), CLARO, 0, .004, 0], [B(.1, .004, .08), '#e8e0d0', -.08, .004, .06, 0, .5]]), salgado: () => unir([[cil(.075, .055, .012), CLARO, 0, .006, 0], [B(.11, .006, .1), '#efe6d4', .02, .016, .01, 0, .6, .06], ...[0, 1, 2, 3].map(i => [bola(.006, 6), '#b57a48', Math.cos(i * 2) * .04, .016, Math.sin(i * 2) * .04])]), suco: () => unir([[cil(.034, .028, .12), '#e9e4d8', 0, .06, 0, 0, 0, 0, [.12, 0, 0]], [cil(.005, .005, .09, 6), '#c23b30', .01, .13, 0, 0, 0, -.35]]) };
const NOTAS = () => unir([...[0, 1, 2, 3].map(i => [B(.13, .004, .062, .001), ['#7fa98a', '#c7a86a', '#87a7bd', '#7fa98a'][i], (i % 2) * .012, .006 + i * .005, 0, 0, i * .22 - .3]), [cil(.014, .014, .006, 14), '#d9b36a', .085, .004, .03, 0, 0, 0, [.3, .9, 0]], [cil(.012, .012, .006, 14), '#c9ced6', .08, .004, -.01, 0, 0, 0, [.3, .9, 0]]]);
const caixa = t => { const g = unir([[B(.46, .32, .34), '#b98a56', 0, .16, 0, 0, 0, 0, [.9, 0, 0]], [B(.465, .006, .07), '#dcc390', 0, .322, 0], [B(.47, .15, .2), '#dcc390', 0, .16, .0, 0, 0, 0, [.8, 0, 0]], [B(.2, .15, .346), C.PRODUTOS[t].cor, 0, .17, 0, 0, 0, 0, [.6, 0, 0]]]); g.userData.t = t; return g; };
function estacao(t) {
  const g = new T.Group(), x = C.PRODUTOS[t].x;
  if (t === 'cafe') g.add(unir([...balcao(1.7), [B(.5, .4, .38), '#8f2f33', -.45, 1.12, -.05, 0, 0, 0, [.3, .2, 0]], [B(.52, .04, .4), METAL, -.45, 1.34, -.05], [B(.4, .03, .16), METAL, -.45, .95, .16], ...[-.58, -.32].flatMap(k => [[cil(.03, .035, .05), '#22252b', k, 1.1, .16], [cil(.012, .012, .14, 8), '#22252b', k, 1.1, .25, 1.4]]), [B(.14, .05, .01), '#f6c650', -.45, 1.24, .145], [cil(.1, .11, .34), METAL, .02, 1.09, -.06], [cil(.03, .09, .07), METAL, .02, 1.29, -.06], [cil(.014, .014, .07, 8), '#22252b', .02, .98, .07, 1.57]]));
  if (t === 'salgado') { g.add(unir([...balcao(1.9), [B(1.5, .03, .46), METAL, 0, .925, 0], [B(1.5, .03, .4), METAL, 0, 1.5, -.02], [B(1.42, .012, .36), METAL, 0, 1.2, -.02], ...[-1, 1].flatMap(l => [-.2, .2].map(z => [B(.022, .58, .022), METAL, l * .74, 1.21, z])), ...[-.35, .35].map(l => [cil(.03, .03, .03), '#ffe7b0', l, 1.48, 0])])); const v = new T.Mesh(new T.BoxGeometry(1.48, .56, .42), vidro); v.position.y = 1.21; g.add(v); }
  if (t === 'suco') { g.add(unir([[B(1.3, .1, .62), '#22252b', 0, .05, 0], [B(1.3, 1.95, .05), '#dfe6e8', 0, 1.05, -.29], ...[-1, 1].map(l => [B(.05, 1.95, .62), '#c23b30', l * .625, 1.05, 0]), [B(1.3, .26, .62), '#c23b30', 0, 1.95, 0], [B(.9, .12, .01), '#fff4dd', 0, 1.95, .315], ...[.14, .62, 1.06, 1.5].map(y => [B(1.2, .02, .54), METAL, 0, y, 0]), ...[-1, 1].map(l => [cil(.012, .012, .5, 8), METAL, l * .05, 1.1, .335])])); const v = new T.Mesh(new T.BoxGeometry(1.2, 1.68, .01), vidro); v.position.set(0, .98, .31); g.add(v); }
  g.position.set(x, 0, ZB); return g;
}
const LUGAR_UN = { cafe: i => [.26 + (i % 4) * .13, .91, -.2 + (i % 12 >> 2) * .17 , i >= 12 ? .086 : 0], salgado: i => [-.61 + (i % 12) * .111, i < 12 ? .94 : 1.206, .05, 0], suco: i => [-.5 + (i % 8) * .143, [.63, 1.07, .15][i >> 3], .16, 0] };
const cofre = () => unir([[B(.55, .6, .5), '#35594f', 0, .33, 0, 0, 0, 0, [.35, .5, 0]], [B(.02, .48, .4), '#3f6a5d', .28, .33, 0, 0, 0, 0, [.35, .5, 0]], [cil(.06, .06, .03), METAL, .3, .36, .05, 0, 0, 1.57, [.25, .9, 0]], ...[0, 1, 2].map(i => [B(.012, .16, .015), METAL, .32, .36, .05, i * 1.05]), [B(.03, .1, .02), METAL, .3, .3, -.12], [B(.5, .04, .44), ESC, 0, .015, 0]]);
const mesinha = () => unir([[cil(.42, .42, .03, 32), '#e6ddcb', 0, .74, 0, 0, 0, 0, [.25, 0, 0]], [new T.TorusGeometry(.42, .014, 8, 36), METAL, 0, .74, 0, 1.57], [cil(.03, .03, .7), '#22252b', 0, .38, 0], [cil(.2, .24, .03, 24), '#22252b', 0, .02, 0], [cil(.03, .03, .09, 12), '#c23b30', .02, .8, -.16], [cil(.03, .03, .09, 12), '#e0a72e', -.06, .8, -.16], [B(.1, .08, .05), METAL, .1, .795, -.15]]);

// ---------- lugares e caminhos (todo caminho passa pelo corredor do meio) ----------
const cadeira = i => { const [x, z] = MESAS[i >> 1], l = i % 2 ? 1 : -1; return { x: x + l * .68, z, giro: l < 0 ? -Math.PI / 2 : Math.PI / 2 }; };
const viaCadeira = i => { const c = cadeira(i), z = MESAS[i >> 1][1] + .86; return [[0, z], [c.x, z], [c.x, c.z]]; };
const frente = (t, k) => C.PRODUTOS[t].x + (k ? .42 : -.42);
const viaBalcao = (t, k) => [[0, -2.5], [frente(t, k), -2.5], [frente(t, k), -3.72]];
const rota = (sai, entra, d) => [...(sai ? [...sai].reverse().slice(1) : []), ...entra].map(([x, z]) => [x === 0 ? d : x, z]);

export function criarTurno(s, { criar, seguir, virar, balao, fx, heroi, mudou: avisa, acabou }) {
  const c = s.cantina, G = new T.Group(); M.cena.add(G); C.recuperar(c);
  const mudou = r => { c.pend = pes.reduce((n, p) => n + (p.v || 0), 0); c.ajuda = ajudantes.filter(p => p.caixa).map(p => p.caixa); c.aberto = E.aberto ? { t: E.t, faltam: E.faltam + pes.filter(p => ['entra', 'porta', 'vai', 'balcao'].includes(p.est)).length, semana: s.semana, atendidos: E.atendidos, perdidos: E.perdidos, rendeu: E.rendeu, convites: E.convites } : null; avisa(r); };
  const un = {}, pes = [], caixas = new T.Group(), mesasG = new T.Group(), sobre = new T.Group(), nasMaos = new T.Group(); G.add(caixas, mesasG, sobre); heroi.g.add(nasMaos);
  const fixos = [{ ...COFRE, w: .6, d: .55 }, ...PROD.map(([t, p]) => ({ x: p.x, z: ZB, w: t === 'suco' ? 1.3 : t === 'cafe' ? 1.78 : 1.98, d: .74 }))];
  const geo = {}, pega = (k, f) => { const m = f(); geo[k] = m; return m; }; for (const [t] of PROD) { pega('p' + t, PECA[t]); pega('s' + t, SUJO[t]); pega('c' + t, () => caixa(t)); } pega('$', NOTAS);
  const copia = (k, sombra = true) => { const m = new T.Mesh(geo[k].geometry, geo[k].material); m.castShadow = sombra; m.receiveShadow = true; return m; };
  for (const [t] of PROD) { G.add(estacao(t)); const m = un[t] = new T.InstancedMesh(geo['p' + t].geometry, geo['p' + t].material, C.CABE), q = new T.Matrix4(); m.frustumCulled = false; for (let i = 0; i < C.CABE; i++) { const [x, y, z, h] = LUGAR_UN[t](i); m.setMatrixAt(i, q.makeTranslation(C.PRODUTOS[t].x + x, y + h, ZB + z)); } G.add(m); }
  const co = cofre(); co.position.set(COFRE.x, 0, COFRE.z); G.add(co);
  const pl = MOVEIS.planta(); pl.position.set(-3.55, 0, -3.1); G.add(pl); fixos.push({ x: -3.55, z: -3.1, w: .5, d: .5 });
  // o que muda durante o jogo
  function arrumar() {
    for (const [t] of PROD) un[t].count = c.estoque[t];
    caixas.clear(); c.caixas.forEach((t, k) => { const m = copia('c' + t); m.position.set(ENTREGA[k][0], 0, ENTREGA[k][1]); m.rotation.y = (k * 1.7 % 1 - .5) * .3; caixas.add(m); });
    nasMaos.clear(); c.mao.forEach((t, k) => { const m = copia('c' + t); m.scale.setScalar(.78); m.position.set(0, 1.0 + k * .26, -.42); nasMaos.add(m); }); heroi.leva = c.mao.length ? 'caixa' : false;
    if (mesasG.children.length !== C.mesas(c)) { mesasG.traverse(o => o.geometry?.dispose()); mesasG.clear(); for (let m = 0; m < C.mesas(c); m++) { const g = new T.Group(); g.add(mesinha()); g.position.set(MESAS[m][0], 0, MESAS[m][1]); for (const i of [m * 2, m * 2 + 1]) { const q = cadeira(i), a = MOVEIS.plastica(); a.position.set(q.x - MESAS[m][0], 0, 0); a.rotation.y = q.giro; g.add(a); } mesasG.add(g); } M.refazerSombra(); }
    sobre.clear(); c.lugares.forEach((l, i) => { if (i >= C.mesas(c) * 2) return; const q = cadeira(i), d = i % 2 ? .2 : -.2, x = MESAS[i >> 1][0] + d; if (l.suja) { const m = copia('s' + l.suja, false); m.position.set(x, .757, q.z + .02); sobre.add(m); } if (l.v) { const m = copia('$', false); m.position.set(x, .757, q.z + .17); m.scale.setScalar(1 + Math.min(.5, l.v / 60)); sobre.add(m); } });
  }
  const obstaculos = () => [...fixos, ...MESAS.slice(0, C.mesas(c)).flatMap(([x, z]) => [{ x, z, w: 1.76, d: .62 }]), ...c.caixas.map((t, k) => ({ x: ENTREGA[k][0], z: ENTREGA[k][1], w: .5, d: .42 }))];

  // quem encontra alguém pela frente espera um instante; só um dos dois cede, e nunca por muito tempo
  const FILA = [[.6, 2.9], [1.3, 2.3], [1.3, 3.1], [1.4, 3.9], [.6, 2.2], [2, 2.5]];
  function anda(p, dt, v) {
    const a = p.rota?.[0], g = p.g.position; p.cede = Math.max(0, (p.cede || 0) - dt * .4);
    if (a && p.cede < 1.2) { const dx = a[0] - g.x, dz = a[1] - g.z, l = Math.hypot(dx, dz) || 1, n = pes.indexOf(p); let parado = true;
      if (pes.some((q, i) => { if (i >= n || q.est === 'mesa') return false; const x = q.g.position.x - g.x, z = q.g.position.z - g.z, d = Math.hypot(x, z); const r = d < .62 && d > .01 && (x * dx + z * dz) / (d * l) > .5; if (r) parado = q.modo !== 'andar'; return r; })) { if (parado) p.cede += dt * 1.4; p.modo = 'parado'; return false; } }
    const fim = seguir(p, dt, v);
    // dois corpos não ocupam o mesmo lugar: quem vem depois escorrega para o lado
    if (!fim) for (const q of pes) { if (q === p || q.est === 'mesa') continue; const x = g.x - q.g.position.x, z = g.z - q.g.position.z, d = Math.hypot(x, z) || .01; if (d < .46) { const k = Math.min(.46 - d, dt * 1.6) / d; g.x += (x * .8 - z * .6) * k; g.z += (z * .8 + x * .6) * k; } }
    return fim;
  }

  // ---------- ajudantes da equipe ----------
  const ajudantes = []; function chamarEquipe(l) { l.forEach((a, k) => { const base = [[-3.3, 2.75], [-2.6, 2.2], [-2.5, 3.4], [-1.7, 2.2], [-1.6, 3.5]][k % 5], p = criar(a.ap, ...base, -Math.PI / 2); Object.assign(p, { ajuda: true, quem: a.quem, nota: a.nota, base, via: null, casa: true, pensa: 1 + k }); ajudantes.push(p); pes.push(p); }); }
  const viaMesa = m => { const [x, z] = MESAS[m], l = Math.sign(x); return [[0, z], [l * .86, z]]; }, viaCaixa = k => [[0, 2.75], [ENTREGA[k][0], 2.75]], viaCasa = p => [[0, 2.75], [p.base[0], 2.75], p.base], viaRepor = t => [[0, -2.5], [C.PRODUTOS[t].x, -2.5], [C.PRODUTOS[t].x, -3.6]];
  function passoAjuda(p, dt) {
    if (p.rota?.length) { if (!anda(p, dt, 1.25 + p.nota * .07)) return; p.modo = 'parado'; p.faz?.(); p.faz = null; return; }
    p.modo = 'parado'; if ((p.pensa -= dt) > 0) return; p.pensa = .8; const ja = f => ajudantes.some(q => q !== p && q.alvo === f);
    const vai = (via, alvo, faz, casa = false) => { p.rota = rota(p.via, via, 0); p.via = via; p.alvo = alvo; p.casa = casa; p.faz = () => { p.pensa = casa ? .5 : 1.5 - p.nota * .1; faz?.(); }; };
    const solta = () => { p.caixa = null; p.leva = false; p.cx.removeFromParent(); p.alvo = null; arrumar(); mudou(); };
    if (p.caixa && c.estoque[p.caixa] + C.POR_CAIXA > C.CABE && c.caixas.length < C.ESPERA) return vai(viaCaixa(c.caixas.length), null, () => { if (c.caixas.length < C.ESPERA) { c.caixas.push(p.caixa); solta(); } });
    if (p.caixa && c.estoque[p.caixa] + C.POR_CAIXA <= C.CABE) { const t = p.caixa; return vai(viaRepor(t), 'r' + t, () => { virar(p, 0, 1); if (!C.repor(c, t, [t])) solta(); else p.alvo = null; }); }
    const m = MESAS.findIndex((_, m) => m < C.mesas(c) && c.lugares.slice(m * 2, m * 2 + 2).some(l => l.suja) && !ja('m' + m));
    if (m >= 0) return vai(viaMesa(m), 'm' + m, () => { virar(p, MESAS[m][0] < 0 ? Math.PI / 2 : -Math.PI / 2, 1); C.limparMesa(c, m); p.alvo = null; arrumar(); mudou(); });
    const k = c.caixas.findIndex(t => c.estoque[t] + C.POR_CAIXA <= C.CABE && !ja('r' + t) && !ja('c' + t));
    if (k >= 0 && !p.caixa) { const t = c.caixas[k]; return vai(viaCaixa(k), 'c' + t, () => { const q = c.caixas.indexOf(t); p.alvo = null; if (q < 0) return; c.caixas.splice(q, 1); p.caixa = t; p.leva = 'caixa'; p.cx = copia('c' + t); p.cx.scale.setScalar(.78); p.cx.position.set(0, 1.0, -.42); p.g.add(p.cx); arrumar(); mudou(); }); }
    if (!p.casa) vai(viaCasa(p), null, () => virar(p, -Math.PI / 2, 1), true);
  }

  // ---------- pessoas comprando ----------
  const E = { aberto: false, t: 0, faltam: 0, prox: 0, atendidos: 0, perdidos: 0, rendeu: 0, convites: 0 };
  const sentados = () => pes.filter(p => p.lugar >= 0).map(p => p.lugar), noBalcao = (t, k) => pes.some(p => p.ped?.t === t && p.vaga === k && p.est !== 'mesa' && p.est !== 'saindo' && p.est !== 'volta');
  function embora(p, triste) { p.est = 'saindo'; p.leva = false; p.copo?.removeFromParent(); p.copo = null; p.lugar = -1; p.rota = rota(p.via, [[0, 3.8], [-.34, 4.5], [-.34, M.plantaAtual().z + 1.6]], -.5); if (triste) { E.perdidos++; fx.ruim(); } }
  function passoCliente(p, dt) {
    if (p.est === 'entra') { if (!anda(p, dt, 1.5)) return; p.est = 'porta'; p.modo = 'parado'; p.paciencia = 13; p.fala = 0; }
    if (p.est === 'porta') { const l = C.livre(c, sentados()), k = [0, 1].find(k => !noBalcao(p.ped.t, k)); if (l >= 0 && k !== undefined) { p.lugar = l; p.vaga = k; p.est = 'vai'; p.via = viaBalcao(p.ped.t, k); p.rota = rota(null, p.via, .5); return; } virar(p, 0, dt); if ((p.fala -= dt) <= 0) { p.fala = 4; balao(p, l < 0 ? 'Não tem mesa limpa' : 'Tem fila…'); } if ((p.paciencia -= dt) < 0) { p.via = [[0, 3.2]]; embora(p, true); } return; }
    if (p.est === 'vai') { if (!anda(p, dt, 1.5)) return; p.est = 'balcao'; p.modo = 'parado'; p.paciencia = 15; p.tempo = 1.1; p.fala = .5; }
    if (p.est === 'balcao') { virar(p, 0, dt); if (!c.estoque[p.ped.t]) { if ((p.fala -= dt) <= 0) { p.fala = 4; balao(p, `Acabou: ${C.PRODUTOS[p.ped.t].nome.toLowerCase()}`); } if ((p.paciencia -= dt) < 0) embora(p, true); return; }
      if ((p.tempo -= dt) > 0) return; p.v = C.servir(c, p.ped); un[p.ped.t].count = c.estoque[p.ped.t]; fx.toque(); mudou(); p.leva = 'copo'; p.copo = copia('p' + p.ped.t); p.copo.position.set(0, 1.07, -.38); p.g.add(p.copo); p.est = 'volta'; const v = viaCadeira(p.lugar); p.rota = rota(p.via, v, -.5); p.via = v; return; }
    if (p.est === 'volta') { if (!anda(p, dt, 1.4)) return; const q = cadeira(p.lugar); p.est = 'mesa'; p.leva = false; p.modo = 'sentado'; p.g.rotation.y = q.giro; p.tempo = 7 + Math.random() * 3; p.copo.removeFromParent(); G.add(p.copo); p.copo.position.set(MESAS[p.lugar >> 1][0] + (p.lugar % 2 ? .2 : -.2), .757, q.z); return; }
    if (p.est === 'mesa') { if ((p.tempo -= dt) > 0) return; C.deixar(c, p.lugar, p.v, p.ped.t); E.atendidos++; E.rendeu += p.v; p.v = 0; embora(p); arrumar(); mudou(); return; }
    if (p.est === 'saindo' && anda(p, dt, 1.7)) { p.some(); pes.splice(pes.indexOf(p), 1); }
  }
  function passo(dt) {
    ajudantes.forEach(p => passoAjuda(p, dt));
    if (!E.aberto) return; E.t += dt;
    if (!E.fechando && E.faltam > 0 && (E.prox -= dt) <= 0 && E.t < C.DURA * .9) { const fila = FILA.findIndex((_, i) => !pes.some(q => q.fila === i && (q.est === 'entra' || q.est === 'porta'))); if (fila < 0) E.prox = .5; else { E.prox = E.ritmo * (.7 + Math.random() * .6); E.faltam--; const p = criar(aparencia(), .34, M.plantaAtual().z + 1.3); Object.assign(p, { ped: C.pedido(), est: 'entra', lugar: -1, fila, rota: [[.34, 4.4], FILA[fila]] }); pes.push(p); } }
    for (const p of [...pes]) if (!p.ajuda) passoCliente(p, dt);
    if ((E.t > C.DURA || E.fechando) && pes.every(p => p.ajuda)) { E.aberto = false; mudou(); acabou(E); }
    else if (E.fechando) for (const p of pes) if (p.est === 'porta') { p.via = [[0, 3.2]]; embora(p); }
  }
  // ---------- o que dá para fazer aqui ----------
  function contexto(g) {
    const d = (x, z) => Math.hypot(x - g.x, z - g.z), feito = (e, som = fx.toque) => { if (e) return e; som(); arrumar(); mudou(); };
    if (c.mao.length) { const t = PROD.find(([t, p]) => d(p.x, -3.9) < 1.3 && c.mao.includes(t)); if (t) return [`Repor ${t[1].nome.toLowerCase()}`, () => feito(C.repor(c, t[0]), fx.bom)]; }
    if (d(COFRE.x, COFRE.z) < 1.35 && c.bolso) return ['Guardar no cofre', () => { const r = C.depositar(s); fx.compra(); arrumar(); mudou(r); }];
    const k = c.caixas.map((t, k) => [d(...ENTREGA[k]), k]).sort((a, b) => a[0] - b[0])[0], perto = k && k[0] < 1.5;
    if (perto && c.mao.length < C.limiteMao(c)) return ['Pegar caixa', () => feito(C.pegar(c, k[1]))];
    if (c.mao.length) return d(2.85, 3.9) < 1.9 && c.caixas.length < C.ESPERA ? ['Deixar caixa', () => feito(C.devolver(c))] : MESAS.some(([x, z], i) => d(x, z) < 1.3 && C.temNaMesa(c, i)) ? ['Mãos ocupadas', () => 'Guarde a caixa antes de limpar a mesa.'] : null;
    const m = MESAS.map(([x, z], i) => [d(x, z), i]).filter(([q, i]) => q < 1.45 && i < C.mesas(c)).sort((a, b) => a[0] - b[0]).find(([, i]) => C.temNaMesa(c, i));
    if (m) { const sujo = c.lugares.slice(m[1] * 2, m[1] * 2 + 2).some(l => l.suja); if (sujo || c.bolso < C.limiteBolso(c)) return [sujo ? 'Limpar e recolher' : 'Recolher', () => { const r = C.recolher(c, m[1]); feito('', fx.bom); return r.resta ? 'Bolso cheio. Leve o dinheiro ao cofre.' : r.pegou ? `+ R$ ${r.pegou} no bolso` : ''; }]; }
    const q = E.convites < C.MAX_CONVITES && pes.find(p => p.est === 'mesa' && !p.ola && d(p.g.position.x, p.g.position.z) < 1.35);
    if (q) return ['Convidar', () => { q.ola = true; E.convites++; C.convidar(s); fx.bom(); balao(q, ['Vou sim!', 'Que horas é o culto?', 'Posso levar minha mãe?', 'Obrigado pelo convite'][E.convites - 1]); mudou(); }];
    return null;
  }
  const alvo = () => { // para onde a seta aponta
    if (c.mao.length) { const t = c.mao.at(-1); return c.estoque[t] + C.POR_CAIXA <= C.CABE ? { x: C.PRODUTOS[t].x, z: -3.9, y: .5 } : { x: 2.85, z: 3.9 }; }
    if (c.bolso >= C.limiteBolso(c) * .6 || (c.bolso && !E.aberto)) return COFRE;
    const f = PROD.find(([t]) => c.estoque[t] < 4 && c.caixas.includes(t)); if (f) { const e = ENTREGA[c.caixas.indexOf(f[0])]; return { x: e[0], z: e[1] }; }
    const m = MESAS.findIndex((_, i) => i < C.mesas(c) && C.temNaMesa(c, i)); return m >= 0 ? { x: MESAS[m][0], z: MESAS[m][1] } : null; };
  const comecar = () => { const n = C.clientes(s); Object.assign(E, { aberto: true, fechando: false, t: 0, faltam: n, prox: .6, ritmo: C.DURA * .86 / n, atendidos: 0, perdidos: 0, rendeu: 0, convites: 0 }); mudou(); };
  // o jogo foi fechado no meio: continua de onde parou
  const retomar = () => { const a = c.aberto; c.aberto = null; if (!a || a.semana !== s.semana) return false; Object.assign(E, a, { aberto: true, fechando: false, prox: 1, ritmo: Math.max(1.5, (C.DURA * .88 - a.t) / Math.max(1, a.faltam)) }); mudou(); return true; };
  const some = () => { E.aberto = false; C.recuperar(c); c.aberto = null; pes.forEach(p => p.some()); nasMaos.removeFromParent(); heroi.leva = false; G.removeFromParent(); G.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.isInstancedMesh) o.dispose(); }); Object.values(geo).forEach(m => m.geometry.dispose()); };
  arrumar(); return { E, pes, passo, contexto, obstaculos, arrumar, comecar, retomar, alvo, some, chamarEquipe };
}
