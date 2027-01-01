// Partes especiais dos cultos: vigília, ceia, batismo e casamento. Cada uma chama fim(nota de 0 a 1).
import * as M from './mundo.js';
import { reboco } from './visual.js';
import { PEDIDOS, CERIMONIA } from './dados.js';
import { unir, B } from './modelos.js';
const { T, cena } = M;
const mistura = a => a.map(x => [Math.random(), x]).sort((p, q) => p[0] - q[0]).map(x => x[1]);

// ---------- ir até as pessoas: orar junto ou servir a ceia ----------
const luzinha = () => { const m = new T.Mesh(new T.OctahedronGeometry(.1), new T.MeshBasicMaterial({ color: '#ffd45e' })); cena.add(m); return m; };
export function visita(tipo, gente, extra, fim) {
  const sentados = gente.filter(p => p.sentar), ceia = tipo === 'ceia';
  const alvos = ceia ? sentados : mistura(sentados).slice(0, Math.max(1, Math.min(7, Math.ceil(sentados.length * .6))));
  const ped = mistura(PEDIDOS), e = { tipo, alvos: new Set(alvos), total: Math.max(1, alvos.length), feitos: 0, tempo: (ceia ? 14 : 18) + alvos.length * (ceia ? 1.5 : 4) + extra, ocupado: 0 };
  alvos.forEach((p, i) => { p.luz = luzinha(); p.pedido = ped[i % ped.length]; });
  e.perto = g => { const r = ceia ? 1.25 : 1.5; return [...e.alvos].map(p => [p.g.position.distanceTo(g), p]).filter(x => x[0] < Math.max(r, x[1].alcance || 0)).sort((a, b) => a[0] - b[0]).map(x => x[1]); };
  e.agir = (heroi, balao) => {
    const ps = e.perto(heroi.g.position); if (!ps.length || e.ocupado > 0) return false;
    const quem = ceia ? ps.slice(0, 4) : ps.slice(0, 1); e.ocupado = ceia ? .45 : 1.5; heroi.modo = ceia ? 'servir' : 'orar'; e.juntos = quem;
    for (const p of quem) { e.alvos.delete(p); e.feitos++; p.luz.removeFromParent(); if (!ceia) { p.modo = 'orarSentado'; } }
    balao(quem[0], ceia ? 'O corpo de Cristo, por nós' : quem[0].pedido); const a = quem[0].g.position, h = heroi.g.position; heroi.g.rotation.y = Math.atan2(h.x - a.x, h.z - a.z);
    return true;
  };
  e.passo = (dt, t) => {
    e.tempo -= dt; e.ocupado -= dt; for (const p of e.alvos) p.luz.position.set(p.g.position.x, p.g.position.y + 1.75 + Math.sin(t * 4 + p.fase) * .06, p.g.position.z), p.luz.rotation.y = t * 2;
    if ((e.tempo <= 0 || !e.alvos.size) && e.ocupado <= 0) { e.limpar(); fim(e.feitos / e.total); }
  };
  e.limpar = () => { for (const p of gente) { p.luz?.removeFromParent(); p.luz = null; if (p.modo === 'orarSentado') p.modo = 'sentado'; } };
  return e;
}

// ---------- batismo ----------
const ROUPA_BATISMO = { tipo: 'tunica', a: '#fbfbf5', b: '#fff', calca: '#e9ebe4' };
export function batismo(pessoas, criarPessoa, apDe, fim) {
  const P = M.plantaAtual(), z = P.palcoZ + .62, tanque = new T.Group(); cena.add(tanque);
  
  tanque.add(unir([[B(2.3, .6, .08), '#2f7fb0', 0, .3, -.5], [B(2.3, .6, .08), '#3a91c4', 0, .3, .5], [B(.08, .6, 1), '#2f7fb0', -1.15, .3, 0], [B(.08, .6, 1), '#2f7fb0', 1.15, .3, 0], [B(2.38, .06, .14), '#f4f6f2', 0, .61, -.5], [B(2.38, .06, .14), '#f4f6f2', 0, .61, .5], [B(.14, .06, 1.1), '#f4f6f2', -1.15, .61, 0], [B(.14, .06, 1.1), '#f4f6f2', 1.15, .61, 0]]));
  const agua = new T.Mesh(new T.PlaneGeometry(2.24, .96, 1, 1), new T.MeshStandardMaterial({ color: '#3f9dbb', transparent: true, opacity: .72, roughness: .06, bumpMap: reboco, bumpScale: 1.5 })); agua.rotation.x = -Math.PI / 2; agua.position.y = .5; tanque.add(agua); tanque.position.z = z;
  const e = { i: 0, soma: 0, nivel: 0, segura: false, estado: 'espera', tanque, z, lista: pessoas };
  e.entrar = heroi => { const p = pessoas[e.i]; e.quem?.some(); e.quem = criarPessoa({ ...apDe(p), cracha: null, roupa: ROUPA_BATISMO }, .15, z, Math.PI / 2); e.quem.modo = 'orar'; heroi.g.position.set(-.5, 0, z - .1); heroi.g.rotation.y = -Math.PI / 2; heroi.modo = 'servir'; e.nivel = 0; e.estado = 'espera'; e.alvo = .6 + Math.random() * .22; return p; };
  e.pegar = () => { if (e.estado === 'espera') e.segura = true; };
  e.soltar = () => { if (!e.segura) return null; e.segura = false; e.estado = 'sobe'; const d = Math.abs(e.nivel - e.alvo), v = d < .1 ? 1 : d < .22 ? .7 : .4; e.soma += v; return v; };
  e.passo = (dt, t) => { if (e.segura) { e.nivel = Math.min(1, e.nivel + dt * .62); if (e.nivel >= 1) e.passou = true; } else if (e.estado === 'sobe') e.nivel = Math.max(0, e.nivel - dt * 1.7); agua.position.y = .5 + Math.sin(t * 3) * .012; };
  e.pose = () => { const c = e.quem?.corpo; if (c) { c.rotation.x = e.nivel * 1.45; c.position.y = -e.nivel * .32; } };
  e.limpar = () => { e.quem?.some(); tanque.removeFromParent(); tanque.traverse(o => o.geometry?.dispose()); };
  e.proximo = () => { e.i++; if (e.i < pessoas.length) return true; const n = e.soma / pessoas.length; e.limpar(); fim(n); return false; };
  return e;
}

// ---------- casamento ----------
export function casamento(noiva, noivo, criarPessoa, apDe, fim) {
  const P = M.plantaAtual(), z = P.palcoZ + .55, confetes = [], e = { k: 0, erros: 0, tempo: 0, ordem: CERIMONIA };
  e.noivo = criarPessoa({ ...apDe(noivo), cracha: null, roupa: { tipo: 'terno', a: '#2b2f3a', b: '#ffffff', c: '#d9c7a1', calca: '#2b2f3a' } }, .5, z, Math.PI / 2);
  e.noiva = criarPessoa({ ...apDe(noiva), cracha: null, roupa: { tipo: 'noiva', a: '#fffdf6', b: '#ffffff', calca: '#fffdf6' } }, 0, P.z + 1, 0); e.noiva.modo = 'servir';
  const flor = [], cores = ['#f0a7b5', '#fbf3e2', '#e2552b'];
  for (let i = 0; i < 9; i++) flor.push([new T.SphereGeometry(.05, 8, 6), cores[i % 3], Math.cos(i * 2.4) * .07, .93 + (i % 3) * .035, -.34 + Math.sin(i * 2.4) * .05]); const bq = unir(flor); bq.position.set(0, .15, -.02); e.noiva.g.add(bq);
  const arco = []; for (let i = 0; i <= 18; i++) { const a = Math.PI * i / 18; for (let q = 0; q < 2; q++) arco.push([new T.SphereGeometry(.11 + (i % 3) * .02, 8, 6), ['#3f8f4c', '#f0a7b5', '#fbf3e2', '#57a862'][(i + q) % 4], Math.cos(a) * 1.25 + q * .07, 1.25 + Math.sin(a) * .95, z - .75 + q * .1]); } for (const l of [-1, 1]) arco.push([new T.CylinderGeometry(.03, .03, 1.3, 8), '#f4f1e6', l * 1.25, .65, z - .72]);
  e.arco = unir(arco); cena.add(e.arco);
  e.opcoes = () => mistura([CERIMONIA[e.k], ...mistura(CERIMONIA.filter((c, i) => i !== e.k)).slice(0, 2)]);
  e.escolher = t => { const ok = t === CERIMONIA[e.k]; if (!ok) { e.erros++; return false; } if (e.k === 0) e.noiva.rota = [[-.5, z]]; if (e.k === 4) e.festa = true; e.k++; return true; };
  e.chegou = () => { e.noiva.g.rotation.y = -Math.PI / 2; e.noiva.modo = 'servir'; };
  e.passo = (dt, t) => { if (e.festa && confetes.length < 70) { const m = new T.Mesh(new T.PlaneGeometry(.07, .07), new T.MeshBasicMaterial({ color: ['#f6c650', '#f0a7b5', '#ffffff', '#e2552b'][confetes.length % 4], side: T.DoubleSide })); m.position.set((Math.random() - .5) * 3.4, 3 + Math.random(), z + (Math.random() - .4) * 2); cena.add(m); confetes.push(m); } confetes.forEach((m, i) => { if (m.position.y > .05) { m.position.y -= dt * (.7 + i % 5 * .12); m.rotation.x = t * 3 + i; m.rotation.y = t * 2 + i; } }); };
  e.limpar = () => { e.noiva.some(); e.noivo.some(); for (const m of [e.arco, bq, ...confetes]) { m.removeFromParent(); m.geometry.dispose(); } confetes.forEach(m => m.material.dispose()); };
  e.fim = () => { e.limpar(); fim(Math.max(.1, 1 - e.erros * .18)); };
  return e;
}
