// Testes das regras e simulação de partidas inteiras com perfis diferentes de jogador.
import { CANCOES } from '../src/cancoes.js';
import { existsSync, readFileSync } from 'node:fs';
import { PALAVRA } from '../src/palavra.js';
import * as TA from '../src/talentos.js';
import * as PA from '../src/pastores.js';
import * as MA from '../src/marca.js';
import * as L from '../src/lojinha.js';
import assert from 'node:assert/strict';
import * as R from '../src/regras.js';
import * as C from '../src/cantina.js';
import * as BR from '../src/bairro.js';
import * as EC from '../src/economia.js';
import * as CA from '../src/calendario.js';
import { CRESCER, ITENS, TEMAS, ROUPAS, ESPACOS, AREAS, CULTOS, MUSICAS, IMPREVISTOS } from '../src/dados.js';

const sorteio = semente => () => (semente = (semente * 16807) % 2147483647) / 2147483647;
const s0 = R.novoJogo();
s0.itens.forEach(i => assert.ok(R.cabe(s0, i, i), 'móvel inicial em lugar válido'));
assert.equal(R.totais(s0).lugares, 6);
assert.ok(!R.cabe(s0, { t: 'plastica', x: 0, z: -3.9, r: 0 }), 'púlpito bloqueia');
assert.ok(!R.cabe(s0, { t: 'plastica', x: 9, z: 0, r: 0 }), 'fora da sala');
R.agir(s0, 'preparar'); assert.ok(R.agir(s0, 'preparar')); R.agir(s0, 'visitar');
assert.equal(s0.acoes, 0); assert.ok(R.agir(s0, 'convidar'), 'sem tempo');
{ // equipe: convidar gasta tempo, área tem limite e cansaço obriga pausa
  const s = R.novoJogo('x', 0, sorteio(9)), [a, b] = s.pessoas;
  assert.ok(a.q.instrumento >= 8 && b.q.carisma >= 8 && Object.values(a.q).every(n => n >= 1 && n <= 10));
  assert.ok(R.escalar(s, a.id, 'louvor'), 'precisa convidar antes');
  assert.equal(R.convidarParaServir(s, a.id), ''); assert.equal(s.acoes, 1); assert.equal(R.escalar(s, a.id, 'louvor'), '');
  const antes = R.totais(s).louvor; s.itens.push({ t: 'violao', x: -2.5, z: -4.5, r: 0 }); assert.equal(R.totais(s).louvor, antes + 14);
  R.escalar(s, a.id, null); assert.ok(R.totais(s).louvor <= 5); R.escalar(s, a.id, 'midia');
  for (let i = 0; i < 16 && a.area; i++) R.fecharCulto(s, R.chamarPovo(s), { acolhida: 1, louvor: 1, mensagem: 1 });
  assert.equal(a.area, null); assert.ok(R.escalar(s, a.id, 'louvor'), 'precisa descansar');
}
{ // cultos: pesos somam 1, condições, batismo, casamento, rotina e jogo salvo antigo
  for (const [k, c] of Object.entries(CULTOS)) assert.ok(Math.abs(Object.values(c.pesos).reduce((a, b) => a + b) - 1) < 1e-9, k);
  for (const i of IMPREVISTOS) { assert.equal(i.op.filter(o => o.area).length, 1); i.op.forEach(o => assert.ok(!o.area || AREAS[o.area])); }
  for (const m of Object.values(MUSICAS)) assert.ok(m.notas.every((n, i) => !i || n > m.notas[i - 1]));
  const r = sorteio(4), s = R.novoJogo('x', 0, r);
  assert.ok(R.podeCulto(s, 'batismo')); assert.ok(R.podeCulto(s, 'casamento')); assert.equal(R.podeCulto(s, 'oracao'), '');
  s.cultos = 1; const a = R.chegaPessoa(s, r), b = R.chegaPessoa(s, r); assert.equal(R.podeCulto(s, 'batismo'), '');
  R.fecharCulto(s, R.chamarPovo(s, r, 'batismo'), { acolhida: 1, louvor: 1, especial: 1, batizados: [a.id, b.id] }, r);
  assert.ok(a.batizado && b.batizado && !R.paraBatizar(s).some(p => p === a));
  R.fecharCulto(s, R.chamarPovo(s, r, 'oracao'), { acolhida: 0, louvor: 0, especial: 1, mensagem: 1 }, r); assert.ok(R.podeCulto(s, 'oracao'));
  s.noivos = [a.id, b.id]; R.fecharCulto(s, R.chamarPovo(s, r, 'casamento'), { acolhida: 1, louvor: 0, especial: 1 }, r); assert.ok(a.casado && b.casado);
  const f = [1, 2, 3, 4, 5, 6].map(() => R.fecharCulto(s, R.chamarPovo(s, r), { acolhida: .5, louvor: .5, mensagem: .5 }, r)); assert.deepEqual(f.map(x => x.rotina), [false, false, false, false, false, true]);
  for (let i = 0; i < 30; i++) { assert.equal(R.sortearTemas(s, 'celebracao', r).length, 2); assert.ok(R.sortearTemas(s, 'jovens', r)[0].jovem); }
  const velho = R.novoJogo(); for (const k of ['ultimaVez', 'seguidos', 'noivos', 'vistos', 'ultImprevisto']) delete velho[k]; velho.pessoas.forEach(p => delete p.batizado);
  R.completar(velho); assert.equal(R.paraBatizar(velho).length, 0); R.fecharCulto(velho, R.chamarPovo(velho), { acolhida: 1, louvor: 1, mensagem: 1 });
}
TEMAS.forEach(t => assert.equal(t.op.length, 3));
// toda mensagem tem o trecho da Bíblia, e o trecho curto sai palavra por palavra do completo
for (const t of TEMAS) for (const o of t.op) { const p = PALAVRA[o]; assert.ok(p?.length === 4, o); assert.ok(p[2].replace(/[“”]/g, '').includes(p[1].replace(/^…|…$/g, '').replace(/[“”]/g, '')), o); assert.ok(p[1].length <= 100 && p[2].length <= 400, o); }
Object.values(ROUPAS).forEach(r => assert.ok(r.talentos ? r.preco === undefined : r.preco >= 0));
{ // quem chega contorna os móveis: com corredor, sem corredor e com cadeiras viradas
  const atravessa = (s, rota) => { const L = [...R.fixos(s.espaco), ...s.itens.filter(i => ITENS[i.t].camada !== 'chao').map(R.caixaDe)]; let n = 0; for (let i = 1; i < rota.length - 1; i++) { const [a, b] = [rota[i - 1], rota[i]], d = Math.hypot(b[0] - a[0], b[1] - a[1]), m = Math.ceil(d / .03); for (let k = 0; k <= m; k++) { const x = a[0] + (b[0] - a[0]) * k / m, z = a[1] + (b[1] - a[1]) * k / m; if (L.some(f => Math.abs(x - f.x) < f.w / 2 + .05 && Math.abs(z - f.z) < f.d / 2 + .05)) n += .03; } } return n; };
  for (const espaco of ['sala', 'salao']) { const s = R.novoJogo(); s.espaco = espaco; s.itens = []; const P = R.planta(espaco);
    // fileira que fecha o meio, com passagem só pelos lados
    for (let x = -1.5; x <= 1.5; x += .75) { const i = { t: 'plastica', x, z: 0, r: 0 }; assert.ok(R.cabe(s, i)); s.itens.push(i); } const vira = { t: 'plastica', x: 0, z: P.palcoZ + .9, r: 2 }; assert.ok(R.cabe(s, vira)); s.itens.push(vira);
    const v = R.mapaChegada(s); for (const i of s.itens) { const { rota } = v(i); assert.ok(rota.length >= 3); assert.ok(atravessa(s, rota) < .05, `${espaco} ${i.x},${i.z}: ${atravessa(s, rota)}`); assert.deepEqual(rota.at(-1), [i.x, i.z]); }
    assert.ok(v(vira).desvio); }
}
{ // a sala comporta gente suficiente para a meta, usando o lugar sugerido
  const s = R.novoJogo();
  for (let i = 0; i < 12; i++) { const v = R.acharVaga(s, 'plastica'); assert.ok(v && R.cabe(s, v), 'vaga ' + i); s.itens.push(v); }
  for (const t of Object.keys(ITENS).filter(t => !ITENS[t].lugar)) { const v = R.acharVaga(s, t); assert.ok(v && R.cabe(s, v), t); s.itens.push(v); }
  // mudança: bloqueada sem a meta; depois tudo cabe no salão
  assert.ok(R.ocupar(s, 'salao', 'alugar')); assert.ok(R.ocupar(s, 'templo', 'alugar'));
  Object.assign(s, { membros: 15, comunhao: 60, caixa: 15000 });
  assert.equal(R.ocupar(s, 'salao', 'alugar'), ''); assert.equal(s.caixa, 15000 - ESPACOS.salao.mudanca);
  s.itens.forEach(i => assert.ok(R.cabe(s, i, i), 'cabe no salão: ' + i.t));
  for (let i = 0; i < 22; i++) { const v = R.acharVaga(s, 'plastica'); assert.ok(v, 'salão vaga ' + i); s.itens.push(v); }
  s.caixa = ESPACOS.salao.compra; assert.equal(R.ocupar(s, 'salao', 'comprar'), ''); assert.equal(s.proprio, true); assert.equal(s.caixa, 0);
}
{ // todos que servem têm um lugar para ficar, sem encostar em nada, na sala e no salão cheios
  for (const esp of ['sala', 'salao']) { const s = R.novoJogo('x', 0, sorteio(5)); s.espaco = esp; if (esp === 'salao') s.itens = []; for (const t of [...Object.keys(ITENS), ...Array(esp === 'sala' ? 8 : 22).fill('plastica')]) { const v = R.acharVaga(s, t); if (v) s.itens.push(v); }
    const u = []; for (const a of Object.keys(AREAS)) for (let k = 0; k < R.vagasArea({ espaco: esp }, a); k++) { const q = R.vagaEmPe(s, ...R.postoDe(s, a, k), u); assert.ok(q, esp + ' ' + a + k); u.push(q); } }
}
{ // quem serve em pé não tira cadeira de ninguém; quem serve no seu dom aguenta muitas semanas
  const s = R.novoJogo('x', 0, sorteio(5)); s.membros = 30; while (s.pessoas.length < 6) R.chegaPessoa(s); const a = R.chamarPovo(s, () => .5); s.pessoas.forEach((p, i) => { p.serve = true; p.area = ['louvor', 'recepcao', 'midia'][i % 3]; }); const b = R.chamarPovo(s, () => .5);
  assert.equal(b.regulares + b.visitantes - b.emPe, a.regulares + a.visitantes - a.emPe); assert.equal(b.emPe, 6);
}
{ // bairro: cada atividade gasta uma tarefa ao começar, rende o combinado e não se repete na semana
  const s = R.novoJogo('x', 0, sorteio(7)); s.acoes = 4; s.comunhao = 20; s.confianca = 20; const b = BR.semanaDe(s, sorteio(3)); assert.equal(BR.semanaDe(s), b);
  for (let i = 0; i < 4; i++) assert.ok(!BR.conversar(s).erro); assert.equal(s.acoes, 3); assert.equal(s.convites, 1); assert.ok(BR.conversar(s).erro); assert.equal(b.ajuda, 2);
  const cx = s.caixa; assert.ok(!BR.pegarCestas(s).erro); assert.equal(s.caixa, cx - 270); assert.ok(BR.entregar(s, b.visitas[0]).erro); for (const c of [...b.pedem]) assert.ok(!BR.entregar(s, c).erro); assert.equal(s.confianca, 32); assert.equal(s.acoes, 2); assert.ok(BR.pegarCestas(s).erro); assert.equal(b.ajuda, 5);
  const c0 = s.confianca; let r; for (let i = 0; i < BR.LIXO; i++) { r = BR.catar(s, i); assert.ok(!r.erro); } assert.equal(r.novo, BR.PRACA[0]); assert.equal(s.confianca, c0 + 11); assert.equal(BR.nivel(b), 1); assert.equal(s.acoes, 1); assert.ok(BR.catar(s, 0).erro);
  const casa = b.visitas[0], k = s.comunhao; assert.ok(BR.visitar(s, casa).conversa); BR.responder(s, true); assert.equal(s.comunhao, k + 10); assert.ok(BR.visitar(s, casa).erro); assert.ok(BR.visitar(s, b.visitas[0]).erro, 'sem tarefas');
  s.acoes = 1; BR.visitar(s, b.visitas[0]); assert.ok(BR.conversaAberta(JSON.parse(JSON.stringify(s)))); BR.responder(s, false); assert.equal(BR.conversaAberta(s), null); assert.ok(BR.responder(s, true).erro); b.ajuda = 10;
  { const q = R.novoJogo(); BR.pegarCestas(q); BR.entregar(q, q.bairro.pedem[0]); const falta = [...q.bairro.pedem]; q.semana++; const n = BR.semanaDe(q); assert.equal(n.cestas, 2); assert.deepEqual(n.pedem.slice(0, 2), falta); q.acoes = 1; const cx = q.caixa; assert.ok(!BR.pegarCestas(q).erro); assert.equal(q.caixa, cx - 90); assert.equal(n.cestas, 3); assert.ok(BR.pegarCestas(q).erro); assert.ok(!n.visitas.some(c => falta.includes(c))); }
  s.semana++; assert.equal(BR.semanaDe(s).ajuda, 10); assert.equal(s.bairro.lixo.length, 8); s.caixa = 10; s.acoes = 2; assert.ok(BR.pegarCestas(s).erro); assert.equal(s.acoes, 2);
}
{ // músicas: arquivo existe, letra em ordem, e o rodízio só repete depois de tocar todas
  const s = R.novoJogo('x', 0, sorteio(3)), n = Object.keys(CANCOES).length, vez = []; for (const [id, c] of Object.entries(CANCOES)) { assert.ok(existsSync(new URL(`../musicas/${id}.mp3`, import.meta.url)), id); assert.ok(MUSICAS[c.estilo], id); c.letra.forEach((l, i) => assert.ok(!i || l[0] > c.letra[i - 1][0])); }
  for (let k = 0; k < n * 2; k++) { const id = R.rodizio(s, CANCOES, 'hino')[0]; vez.push(id); R.tocou(s, id); } assert.equal(new Set(vez.slice(0, n)).size, n); assert.deepEqual(vez.slice(0, n), vez.slice(n)); assert.equal(CANCOES[vez[0]].estilo, 'hino'); assert.equal(s.tocadas.length, n);
}
{ // loja da igreja: precisa do balcão, gasta o caixa, respeita o limite e só vende o que tem
  const s = R.novoJogo('x', 0, sorteio(3)); s.caixa = 2000; assert.ok(L.comprarLote(s, 'livro')); assert.equal(L.venderNoCulto(s, 50).n, 0); const v = R.acharVaga(s, 'lojinha'); assert.ok(v && R.cabe(s, v)); s.itens.push(v);
  for (let i = 0; i < 4; i++) assert.equal(L.comprarLote(s, 'livro'), ''); assert.ok(L.comprarLote(s, 'livro')); assert.equal(s.caixa, 2000 - 20 * 20); const cx = s.caixa, a = L.venderNoCulto(s, 1000, sorteio(2)); assert.equal(a.n, 20); assert.equal(s.caixa, cx + 20 * 35); assert.equal(L.emEstoque(s), 0); assert.deepEqual(a.acabou, ['livro']);
  const media = roupa => { const r = sorteio(9); let m = 0, t = 0, d = 0; for (let k = 0; k < 400; k++) { const q = R.novoJogo('x', 0, sorteio(3)); q.itens.push({ ...v }); q.lojinha = L.novaLojinha(); for (const id of Object.keys(L.PRODUTOS)) q.lojinha.estoque[id] = 10; q.roupa = roupa; const x = L.venderNoCulto(q, 25, r); m += x.itens.cFe || 0; t += x.n; d += x.lucro; } return [m / 400, t / 400, d / 400]; };
  const sem = media('camisa'), com = media('cFe'); console.log('loja com 25 presentes: vendas', sem[1].toFixed(1), 'lucro', Math.round(sem[2]), '| vestindo o modelo:', com[1].toFixed(1), 'lucro', Math.round(com[2]), '| desse modelo', sem[0].toFixed(2), '→', com[0].toFixed(2)); assert.ok(com[0] > sem[0] * 1.8 && com[1] > sem[1] && com[1] < sem[1] * 1.6);
  assert.deepEqual(R.completar(JSON.parse(JSON.stringify(s))), s);
}
{ // preços: limites, caro sai menos, barato sai mais, e o preço justo não é pior que os extremos
  const conta = k => { const r = sorteio(5); let n = 0, l = 0; for (let i = 0; i < 400; i++) { const q = R.novoJogo('x', 0, sorteio(3)); q.itens.push(R.acharVaga(q, 'lojinha')); q.lojinha = L.novaLojinha(); for (const id of Object.keys(L.PRODUTOS)) { q.lojinha.estoque[id] = 20; L.mudarPreco(q, id, Math.round(L.PRODUTOS[id].venda * k)); } const x = L.venderNoCulto(q, 25, r); n += x.n; l += x.lucro; } return [n / 400, l / 400]; };
  const b = conta(-.25), j = conta(0), c = conta(.3), m = conta(1); console.log('loja por preço (vendas, lucro): barato', b.map(Math.round), 'justo', j.map(Math.round), 'caro', c.map(Math.round), 'dobro', m.map(Math.round)); assert.ok(b[0] > j[0] && j[0] > c[0] && c[0] > m[0] && j[1] > b[1] && j[1] > m[1] && j[1] > c[1] * .9);
  const s = R.novoJogo('x', 0, sorteio(3)); for (let i = 0; i < 99; i++) L.mudarPreco(s, 'livro', 1); assert.equal(L.precoDe(s, 'livro'), 70); for (let i = 0; i < 99; i++) L.mudarPreco(s, 'livro', -1); assert.ok(L.precoDe(s, 'livro') > L.PRODUTOS.livro.custo);
  for (const [id, p] of Object.entries(L.PRODUTOS)) assert.ok(L.faixa(p.venda)[0] > 0, id);
  const q = R.novoJogo('x', 0, sorteio(3)); q.cantina = C.novaCantina(); const n0 = C.clientes(q); C.mudarPreco(q.cantina, 'cafe', 3); assert.equal(C.precoDe(q.cantina, 'cafe'), 8); assert.ok(C.clientes(q) < n0); q.cantina.melhorias.coado = 1; assert.equal(C.precoDe(q.cantina, 'cafe'), 10);
  const ren = d => { const z = C.novaCantina(); const w = { confianca: 50, cantina: z }; if (d) for (const t of Object.keys(C.PRODUTOS)) C.mudarPreco(z, t, d); return C.clientes(w) * Object.keys(C.PRODUTOS).reduce((a, t) => a + C.precoDe(z, t) * 1.35 / 3, 0); }; console.log('cantina por expediente: −2', Math.round(ren(-2)), '| justo', Math.round(ren(0)), '| +3', Math.round(ren(3))); assert.ok(ren(3) < ren(0) * 1.05);
}
{ // crescimento: começa na rua; projetos pedem membros, obras seguem a ordem e nada fica fora da sala nem dentro de outro móvel
  const s = R.novoJogo('x', 0, sorteio(3)), E = n => CRESCER.find(c => c.nome === n), faz = n => R.crescer(s, E(n)); Object.assign(s, { caixa: 900000, comunhao: 90, cultos: 2 }); const ok = m => { for (const i of s.itens) assert.ok(R.cabe(s, i, i), `${m} ${i.t} ${i.x} ${i.z}`); };
  assert.ok(R.etapaSeguinte(s).rua); R.agir(s, 'convidar'); R.agir(s, 'convidar'); assert.equal(R.etapaSeguinte(s).nome, 'Ampliar a salinha'); assert.ok(faz('Ampliar a salinha')); assert.ok(R.podeProjeto(s, 'lojinha')); assert.equal(R.podeProjeto(s, 'violao'), '');
  const cheia = () => { let n = 0; for (let v; n < 80 && (v = R.acharVaga(s, 'plastica')); n++) s.itens.push(v); return R.totais(s).lugares; }, mais = t => { const v = R.acharVaga(s, t); assert.ok(v, t); s.itens.push(v); ok(t); }, lug = [];
  s.membros = 9; assert.equal(faz('Ampliar a salinha'), ''); assert.equal(s.caixa, 900000 - E('Ampliar a salinha').preco); assert.equal(R.podeProjeto(s, 'lojinha'), ''); mais('lojinha'); assert.ok(R.podeProjeto(s, 'lojinha')); assert.ok(C.podeAbrir(s)); s.membros = 20; assert.equal(C.podeAbrir(s), ''); assert.equal(C.PEDE, E('Cantina').membros); assert.ok(R.podeProjeto(s, 'kids')); lug.push(cheia()); ok('sala ampliada'); assert.ok(faz('Paredes e piso modernos'));
  assert.equal(R.ocupar(s, 'salao', 'alugar'), ''); assert.equal(s.ampliado, 0); assert.ok(R.feita(s, E('Ampliar a salinha'))); ok('salão'); mais('kids'); s.membros = 40; mais('midia'); assert.ok(faz('Luzes de palco')); lug.push(cheia()); assert.equal(faz('Paredes e piso modernos'), '');
  const a = R.totais(s).louvor; for (const n of ['Ampliar os fundos', 'Comprar o terreno ao lado', 'Luzes de palco', 'Fazer o estacionamento', 'Alargar o salão', 'Painel de LED']) { assert.equal(faz(n), '', n); ok(n); if (E(n).amplia) lug.push(cheia()); } assert.equal(s.moderno, 3); assert.equal(s.ampliado, 2); assert.equal(R.totais(s).louvor, a + 14); const c = s.caixa; R.trocarAmbiente(s); assert.equal(s.ambiente, 'classico'); assert.equal(s.caixa, c);
  assert.equal((s.caixa = ESPACOS.salao.compra, R.ocupar(s, 'salao', 'comprar')), ''); assert.equal(s.ampliado, 2); assert.equal(R.etapaSeguinte(s).nome, 'Cantina'); console.log('lugares possíveis:', lug.join(' → ')); assert.ok(lug.every((n, i) => !i || n > lug[i - 1]));
}
{ // estacionamento: só no salão, terreno antes do piso, traz visitantes quando pronto, não mexe nos móveis e fica no imóvel antigo
  const s = R.novoJogo('x', 0, sorteio(3)), [lote, piso] = CRESCER.filter(c => c.estacionamento); assert.equal(s.estacionamento, 0); delete s.estacionamento; assert.equal(R.completar(s).estacionamento, 0);
  Object.assign(s, { caixa: 50000, membros: 40, comunhao: 90, cultos: 2 }); assert.equal(R.podeEtapa(s, lote), 'Só no salão.'); assert.equal(R.ocupar(s, 'salao', 'alugar'), ''); assert.ok(R.crescer(s, lote)); s.moderno = 1; s.ampliado = 1; assert.ok(R.crescer(s, piso));
  s.membros = lote.membros - 1; assert.ok(R.crescer(s, lote)); s.membros = 40; s.caixa = lote.preco - 1; assert.ok(R.crescer(s, lote)); s.caixa = 50000; while (R.acharVaga(s, 'plastica')) s.itens.push(R.acharVaga(s, 'plastica'));
  const visitas = () => { const r = sorteio(9); let n = 0; for (let i = 0; i < 2000; i++) n += R.chamarPovo({ ...s, membros: 10 }, r).visitantes; return n / 2000; }, conf = () => R.totais(s).conforto, movel = JSON.stringify(s.itens), v0 = visitas(), c0 = conf();
  assert.equal(R.crescer(s, lote), ''); assert.equal(s.caixa, 50000 - lote.preco); assert.equal(s.estacionamento, 1); assert.equal(visitas(), v0); assert.equal(conf(), c0); s.moderno = 2;
  assert.equal(R.crescer(s, piso), ''); assert.equal(s.estacionamento, 2); assert.equal(JSON.stringify(s.itens), movel); assert.equal(conf(), c0 + piso.conforto); const v2 = visitas(); console.log('visitantes por culto sem e com estacionamento:', v0.toFixed(2), v2.toFixed(2)); assert.ok(v2 > v0 + .5 && v2 < v0 + .9);
  assert.equal((s.caixa = ESPACOS.salao.compra + 50000, R.ocupar(s, 'salao', 'comprar')), ''); assert.equal(s.estacionamento, 2); s.espaco = 'sala'; assert.equal(R.ocupar(s, 'salao', 'alugar'), ''); assert.equal(s.estacionamento, 0);
}
{ // pastores: preparo, consagração e culto dirigido por outra pessoa
  const s = R.novoJogo('x', 0, sorteio(3)), p = s.pessoas[0], o = s.pessoas[1]; Object.assign(p.q, { ensino: 8, carisma: 7 }); Object.assign(o.q, { ensino: 9, carisma: 9 }); assert.ok(PA.podePreparar(s, p)); p.serve = o.serve = true; assert.ok(PA.podePreparar(s, p)); s.cultos = 5; assert.match(PA.podePreparar(s, p), /mês 3/); s.semana = 9;
  assert.ok(R.podeCulto(s, 'consagracao')); for (let i = 0; i < 3; i++) { s.acoes = 2; assert.equal(PA.preparar(s, p.id), ''); assert.equal(s.acoes, 1); assert.ok(PA.podePreparar(s, p), 'um encontro por semana'); s.semana++; } s.acoes = 2; assert.ok(PA.preparar(s, p.id)); assert.ok(PA.podePreparar(s, o)); assert.equal(R.podeCulto(s, 'consagracao'), '');
  const f = R.fecharCulto(s, R.chamarPovo(s, sorteio(1), 'consagracao'), { acolhida: 1, louvor: 1, especial: 1 }, sorteio(1)); assert.ok(f.consagrado && p.pastor && !p.area); assert.ok(R.escalar(s, p.id, 'louvor')); assert.ok(PA.podeDirigir(s, p, 'casamento')); assert.equal(PA.podeDirigir(s, p, 'ceia'), '');
  p.energia = 100; s.cansaco = 40; const g = R.fecharCulto(s, R.chamarPovo(s, sorteio(1)), { ...PA.notas(s, p, CULTOS.celebracao.pesos, sorteio(1)), dirigiu: p.id }, sorteio(1)); assert.equal(s.cansaco, 32); assert.ok(g.dirigiu && p.xp === 1 && p.energia === 80, String(p.energia)); for (let i = 0; i < 3; i++) { assert.equal(PA.podeDirigir(s, p, 'ceia'), ''); R.fecharCulto(s, R.chamarPovo(s, sorteio(1)), { ...PA.notas(s, p, CULTOS.celebracao.pesos), dirigiu: p.id }); } // um mês inteiro, e então uma folga
  assert.ok(PA.podeDirigir(s, p, 'ceia'));
  const m = (e, c, xp) => { const r = sorteio(4); let n = 0; for (let i = 0; i < 300; i++) { const v = PA.notas(s, { q: { ...p.q, ensino: e, carisma: c, cuidado: 5, canto: 4 }, xp }, CULTOS.celebracao.pesos, r); n += v.acolhida * .28 + v.louvor * .32 + v.mensagem * .4; } return n / 300; }; console.log('culto de outro pastor: iniciante', m(6, 5, 0).toFixed(2), '| bom', m(8, 8, 3).toFixed(2), '| experiente', m(10, 9, 12).toFixed(2)); assert.ok(m(6, 5, 0) < .6 && m(10, 9, 12) > .75 && m(10, 9, 12) < .93);
  assert.deepEqual(R.completar(JSON.parse(JSON.stringify(s))), s);
}
{ // cansaço nunca deixa a semana sem saída; só quem foi batizado se prepara
  const s = R.novoJogo('x', 0, sorteio(4)), p = s.pessoas[0]; Object.assign(p, { serve: true, batizado: false, q: { ...p.q, ensino: 8, carisma: 8 } }); s.cultos = 5; s.semana = 10; s.acoes = 2; s.cansaco = 40;
  assert.match(PA.podePreparar(s, p), /batizad/); p.batizado = true; assert.equal(PA.podePreparar(s, p), ''); s.cansaco = 97; assert.match(PA.podePreparar(s, p), /Descanse/); assert.match(R.convidarParaServir(s, s.pessoas.find(x => !x.serve).id), /Descanse/);
  assert.ok(PA.semForcas(s)); s.acoes = 0; assert.ok(!PA.semForcas(s)); p.preparo = 3; p.batizado = false; assert.equal(PA.pronto(s), null); p.batizado = true; assert.equal(PA.pronto(s), p); PA.parar(s, p.id); assert.equal(PA.pronto(s), null);
}
{ // talentos: passagem nova vale uma vez só; compram roupa, nunca resultado
  const s = R.novoJogo('x', 0, sorteio(3)), a = TEMAS[0].op[0], m = TEMAS[2].op[0], fc = n => R.fecharCulto(s, R.chamarPovo(s, sorteio(1)), { acolhida: 0, louvor: 0, mensagem: 0, ...n }, sorteio(1)).talentos;
  assert.equal(fc({ palavras: [a], certas: 1 }), 5); assert.equal(fc({ palavras: [a, a], certas: 1 }), 3); assert.equal(fc({}), 0); assert.equal(fc({ palavras: [m, TEMAS[0].op[1]], certas: 0 }), 2); assert.equal(s.aprendidas.length, 2); assert.equal(TA.aprendidas(s).length, 2); assert.equal(s.talentos, 10);
  assert.ok(TA.comprar(s, 'vinho')); s.talentos = 30; const c = s.caixa; assert.equal(TA.comprar(s, 'vinho'), ''); assert.equal(s.talentos, 5); assert.equal(s.caixa, c); assert.ok(TA.comprar(s, 'vinho')); assert.ok(TA.comprar(s, 'terno')); assert.deepEqual(R.completar(JSON.parse(JSON.stringify(s))), s);
}
{ // logo: combinação inválida é ignorada
  assert.equal(MA.valida({ simbolo: 'x', letra: 'forte', cor: 'rio' }), null); assert.ok(MA.valida(MA.PADRAO));
}
{ // mudança com balcão: continua encostado na parede, com o estoque; frases não confundem camiseta com versículo
  const s = R.novoJogo('x', 0, sorteio(3)); Object.assign(s, { caixa: 20000, membros: 20, comunhao: 80 }); s.itens.push(R.acharVaga(s, 'lojinha')); L.comprarLote(s, 'cFe'); assert.equal(R.ocupar(s, 'salao', 'alugar'), ''); const b = s.itens.filter(i => i.t === 'lojinha'); assert.equal(b.length, 1); assert.ok(R.cabe(s, b[0], b[0])); assert.ok(Math.abs(Math.abs(b[0].x) - R.planta('salao').x) < .7); assert.equal(L.qtd(s, 'cFe'), 5);
  assert.equal(L.resumo({ itens: { cFe: 2, cLuz: 1, biblia: 1, caneca: 3 } }), '3 camisetas, 1 Bíblia, 3 canecas'); for (const id of Object.keys(L.PRODUTOS)) assert.ok(L.falar(id));
}
{ // cantina: abrir, caixas, bolso com limite, cofre e chave
  const s = R.novoJogo('x', 0, sorteio(3)); assert.ok(C.abrir(s)); s.cultos = 1; assert.ok(C.abrir(s)); s.membros = 11; assert.ok(C.abrir(s), 'falta dinheiro'); s.caixa = C.ABRIR + 170; assert.equal(C.abrir(s), ''); assert.equal(s.caixa, 170); assert.ok(C.abrir(s));
  const c = s.cantina; for (let i = 0; i < 4; i++) { s.caixa = 50; assert.equal(C.pedir(s, 'cafe'), ''); } assert.ok(C.pedir(s, 'cafe')); s.caixa = 0;
  assert.equal(C.pegar(c, 0), ''); assert.ok(C.pegar(c, 0)); assert.ok(C.repor(c, 'suco')); assert.equal(C.repor(c, 'cafe'), ''); assert.equal(c.estoque.cafe, 20); C.pegar(c, 0); assert.ok(C.repor(c, 'cafe')); assert.equal(C.devolver(c), ''); assert.equal(c.caixas.length, 3);
  c.estoque.suco = 1; assert.equal(C.servir(c, { t: 'suco', n: 2 }), 8); assert.equal(C.servir(c, { t: 'suco', n: 1 }), 0);
  C.deixar(c, 0, 60, 'cafe'); C.deixar(c, 1, 40, 'suco'); assert.equal(C.livre(c), 2); assert.equal(C.livre(c, [2, 3, 4, 5]), -1);
  assert.deepEqual(C.recolher(c, 0), { pegou: 60, resta: 40 }); assert.equal(C.livre(c), 0); assert.ok(C.temNaMesa(c, 0));
  c.pend = 15; c.ajuda = ['suco', 'cafe']; c.caixas = ['cafe', 'cafe', 'cafe']; const b0 = c.bolso, e0 = c.estoque.cafe; C.recuperar(c); assert.equal(c.bolso, b0 + 15); assert.equal(c.caixas.length, 4); assert.equal(c.estoque.cafe, Math.min(24, e0 + 12)); C.recuperar(c); assert.equal(c.bolso, b0 + 15); c.bolso = b0;
  { const d = C.novaCantina(); C.deixar(d, 0, 9, 'suco'); C.limparMesa(d, 0); assert.equal(C.livre(d), 0); C.deixar(d, 0, 7, 'cafe'); assert.equal(d.lugares[0].v, 16); d.bolso = 95; assert.equal(C.recolher(d, 0).pegou, 0); }
  assert.deepEqual(C.depositar(s), { v: 60, chave: false }); assert.equal(s.caixa, 60); assert.ok(R.ocupar(s, 'salao', 'alugar'));
  c.bolso = 60; c.total = C.MISSAO - 60; assert.ok(C.depositar(s).chave); assert.ok(R.metaCumprida(s)); const cx = s.caixa; assert.equal(R.ocupar(s, 'salao', 'alugar'), ''); assert.equal(s.caixa, cx); assert.ok(!R.metaCumprida(s));
  assert.equal(C.hora(0), '14:00'); assert.equal(C.hora(1), '18:00'); s.acoes = 1; assert.equal(C.comecar(s), ''); assert.ok(C.comecar(s));
  const j = JSON.parse(JSON.stringify(s)); assert.deepEqual(R.completar(j), s);
}
{ // dinheiro do mês: dízimos só de quem é membro, ofertas de todos, confiança ajuda, contas separadas e a soma fecha com o caixa
  const s = R.novoJogo('x', 0, sorteio(3)), e = (confianca, regulares, visitantes) => EC.entradas({ ...s, confianca }, { regulares, visitantes });
  assert.equal(e(50, 0, 10).dizimos, 0); assert.ok(e(50, 0, 10).ofertas > 0); assert.ok(e(80, 30, 2).dizimos > e(20, 30, 2).dizimos); assert.ok(e(80, 30, 2).ofertas > e(20, 30, 2).ofertas); assert.ok(e(100, 30, 0).dizimistas <= 30 * .8);
  const k = (e(60, 30, 0).dizimos + e(60, 30, 0).ofertas) * 4 / 30; assert.ok(k > 112 && k < 350, 'por adulto: entre a média pesquisada e o dízimo cheio, ' + k);
  const cx = s.caixa, c = R.contasDe(s), f = R.fecharCulto(s, R.chamarPovo(s, sorteio(1)), { acolhida: 1, louvor: 1, mensagem: 1 }, sorteio(1)); assert.equal(f.contas, 0, 'no 1º domingo não há conta'); assert.equal(c.aluguel, ESPACOS.sala.aluguel); assert.equal(s.caixa - cx, f.saldo); assert.equal(f.saldo, f.dizimos + f.ofertas - f.contas);
  s.proprio = true; assert.equal(R.contasDe(s).aluguel, 0); s.proprio = false;
  // campanha: só com obra à espera, uma vez, e só volta doze domingos depois
  assert.ok(R.podeAgir(s, 'campanha')); s.membros = 8; assert.equal(R.agir(s, 'campanha'), ''); assert.ok(R.podeAgir(s, 'campanha')); assert.ok(R.fecharCulto(s, R.chamarPovo(s, sorteio(1)), { acolhida: 1, louvor: 1, mensagem: 1 }, sorteio(1)).obra > 0);
  for (let i = 1; i <= 12; i++) { const livre = i === 12; s.cansaco = 0; s.membros = 8; assert.equal(!R.podeAgir(s, 'campanha'), livre); assert.equal(R.fecharCulto(s, R.chamarPovo(s), { acolhida: 1, louvor: 1, mensagem: 1 }).obra, 0); }
  // salão recém-alugado com 15 membros: os bazares do mês cobrem a falta
  const q = R.novoJogo('x', 0, sorteio(3)); Object.assign(q, { espaco: 'salao', membros: 15, confianca: 60 }); const d = EC.entradas(q, { regulares: 13, visitantes: 2 }); assert.ok(4 * (d.dizimos + d.ofertas) + EC.bazar(q) >= R.contasDe(q).total);
  const m = CRESCER.find(c => c.muda); assert.equal(m.preco, ESPACOS.salao.mudanca); assert.ok(m.sobre.includes(m.preco.toLocaleString('pt-BR')));
}
{ // jogos salvos na 0.6.0: convertem uma vez, sem dívida, sem perder nada e sem ficar mais longe de nenhuma compra
  const ler = () => JSON.parse(readFileSync(new URL('./jogos-0.6.0.json', import.meta.url))), antes = { kids: 700, midia: 1100, lojinha: 180, plastica: 35, violao: 220, teclado: 650, bateria: 1200, telao: 900 };
  for (const [k, v] of Object.entries(ler())) { const s = R.completar(structuredClone(v)), um = JSON.stringify(s); assert.equal(JSON.stringify(R.completar(JSON.parse(um))), um, k + ': só uma vez'); assert.equal(JSON.stringify(R.completar(s)), um);
    assert.ok(s.caixa >= v.caixa * 10 && s.caixa > 0, k); assert.equal(s.membros, v.membros); assert.equal(s.proprio, v.proprio); assert.equal(s.itens.length, v.itens.length); assert.equal(s.semana, (v.semana - 1) * 4 + 1); assert.deepEqual(s.roupas, v.roupas);
    if (v.caixa > 0) for (const [t, p] of Object.entries(antes)) assert.ok(s.caixa / ITENS[t].preco >= v.caixa / p, k + ' ' + t);
    if (v.cantina) { const c = s.cantina, a = v.cantina; assert.ok(c.total / C.MISSAO >= a.total / 1750 - .001); assert.equal(c.bolso, 0); assert.equal(c.chave, a.chave); assert.ok(c.chave || c.total < C.MISSAO); for (const t of Object.keys(C.PRODUTOS)) { const [x, y] = L.faixa(C.precoBase(c, t)); assert.ok(C.precoDe(c, t) >= x && C.precoDe(c, t) <= y); } }
    for (const [id, p] of Object.entries(v.lojinha?.precos || {})) { const base = { cFe: 45, livro: 25 }[id]; assert.ok(Math.abs(s.lojinha.precos[id] / L.PRODUTOS[id].venda - p / base) < .03, id); }
    const r = sorteio(k.length * 97 + 3); for (let i = 0; i < 24; i++) { if (s.caixa < 1500) R.agir(s, 'bazar'); R.fecharCulto(s, R.chamarPovo(s, r), { acolhida: .6, louvor: .5, mensagem: .5 }, r); assert.ok(s.caixa >= 0, k + ' seis meses depois: ' + s.caixa); } }
  const z = R.completar({ ...R.novoJogo(), economia: undefined, caixa: 160, cultos: 3, membros: 11 }); assert.equal(C.podeAbrir(z), ''); assert.ok(!R.novoJogo().avisoEconomia);
}
{ // calendário: quatro domingos fecham o mês, e tudo o que mostra data usa as mesmas contas
  assert.deepEqual([1, 4, 5, 8, 9].map(CA.mesDe), [1, 1, 2, 2, 3]); assert.deepEqual([1, 2, 3, 4, 5].map(CA.domingoDe), [1, 2, 3, 4, 1]); assert.equal(CA.dataDe(10), 'mês 3, 2º domingo'); assert.ok(CA.fechaMes(4) && !CA.fechaMes(5)); for (const m of [1, 2, 9]) assert.equal(CA.mesDe(CA.primeiroDo(m)), m); assert.equal(CA.esperar(1), 'Disponível em 1 semana');
  // um mês: dízimos somam o valor mensal por pessoa, contas saem uma vez, no 4º domingo, com o valor que já estava à vista
  const s = R.novoJogo('x', 0, sorteio(3)), cx = s.caixa, f = []; let visto; for (let i = 0; i < 4; i++) { visto = R.contasDe(s).total; f.push(R.fecharCulto(s, { tipo: 'celebracao', regulares: 10, visitantes: 0, semLugar: 0 }, { acolhida: .5, louvor: .5, mensagem: .5 }, () => .99)); }
  assert.deepEqual(f.map(x => x.contas), [0, 0, 0, visto]); assert.deepEqual(f.map(x => x.fecha), [false, false, false, true]); assert.ok(visto > 0); for (const x of f) assert.equal(x.dizimos, x.dizimistas * EC.DIZIMO / 4); const m = R.doMes(s, 1); assert.equal(m.contas, visto); assert.equal(m.dizimos + m.ofertas + m.vendas - m.contas, s.caixa - cx); assert.equal(R.doMes(s, 2), null);
  // Santa Ceia: uma vez por mês, a partir do 2º; bazar: um a cada duas semanas, ou sempre que faltar dinheiro
  assert.equal(R.podeCulto(s, 'ceia'), ''); R.fecharCulto(s, R.chamarPovo(s, sorteio(1), 'ceia'), { acolhida: 1, louvor: 1, especial: 1 }); assert.match(R.podeCulto(s, 'ceia'), /neste mês/); s.semana = 8; assert.match(R.podeCulto(s, 'ceia'), /neste mês/); s.semana = 9; assert.equal(R.podeCulto(s, 'ceia'), '');
  s.cansaco = 0; s.acoes = 5; assert.equal(R.agir(s, 'bazar'), ''); assert.match(R.podeAgir(s, 'bazar'), /2 semanas/); s.semana++; assert.ok(R.podeAgir(s, 'bazar')); { const c = s.caixa; s.caixa = -1; assert.equal(R.podeAgir(s, 'bazar'), ''); s.caixa = c; } s.semana++; assert.equal(R.podeAgir(s, 'bazar'), '');
}
{ // jovens e vigília no meio da semana: gastam uma tarefa, não passam o domingo, não cobram contas e não gastam os convites
  const s = R.novoJogo('x', 0, sorteio(3)); Object.assign(s, { semana: 8, cultos: 7, membros: 12, convites: 2, preparo: true, campanha: 8 }); s.pessoas.forEach((p, i) => { p.serve = true; p.area = i ? null : 'louvor'; p.energia = 50; }); const cx = s.caixa;
  const f = R.fecharCulto(s, R.chamarPovo(s, sorteio(1), 'jovens'), { acolhida: .8, louvor: .8, mensagem: .8 }, sorteio(1)); assert.ok(f.extra && f.ofertas > 0); assert.deepEqual([f.dizimos, f.contas, f.obra, f.loja.n], [0, 0, 0, 0]); assert.equal(s.caixa, cx + f.ofertas); assert.deepEqual([s.semana, s.acoes, s.convites, s.preparo, s.cultos], [8, 1, 2, true, 8]); assert.ok(s.pessoas[0].energia < 50 && s.pessoas[1].energia === 50);
  assert.match(R.podeCulto(s, 'jovens'), /4 semanas/); assert.equal(R.podeCulto(s, 'oracao'), ''); s.acoes = 0; assert.match(R.podeCulto(s, 'oracao'), /tarefa/); assert.equal(R.podeCulto(s, 'celebracao'), ''); const d = R.fecharCulto(s, R.chamarPovo(s, sorteio(1)), { acolhida: 1, louvor: 1, mensagem: 1 }, sorteio(1)); assert.ok(d.fecha && d.contas > 0 && d.obra > 0); assert.equal(s.semana, 9); assert.equal(R.doMes(s, 2).ofertas, f.ofertas + d.ofertas + d.obra);
}
{ // cantina: um expediente por mês rende o mesmo que antes (a tarde dele e mais três da equipe), sem multiplicar
  const s = R.novoJogo('x', 0, sorteio(3)), domingo = () => R.fecharCulto(s, R.chamarPovo(s, sorteio(1)), { acolhida: .5, louvor: .5, mensagem: .5 }, sorteio(1)); s.cantina = C.novaCantina(); C.comecar(s); s.cantina.bolso = 200; C.depositar(s); C.guardarTurno(s, 200); const v = [0, 1, 2, 3, 4, 5].map(() => domingo().tarde.v); assert.deepEqual(v, [0, 130, 130, 130, 0, 0]); assert.equal(s.cantina.total, 200 + 390);
  C.comecar(s); C.guardarTurno(s, 100); domingo(); C.comecar(s); C.guardarTurno(s, 300); assert.equal(domingo().tarde.v, 0, 'você abriu: a equipe não abre de novo'); s.cantina.total = C.MISSAO - 1; const f = domingo(); assert.ok(f.tarde.chave && s.cantina.chave); assert.equal(f.saldo, f.dizimos + f.ofertas + f.tarde.v - f.contas);
}
{ // jogos salvos na 0.7.0: o mês M vira o 1º domingo do mês M, uma vez só, sem perder nada e sem prender ninguém
  const ler = JSON.parse(readFileSync(new URL('./jogos-0.7.0.json', import.meta.url))), D = m => m && (m - 1) * 4 + 1, falta7 = (v, t, e) => Math.max(0, v.ultimaVez[t] ? v.ultimaVez[t] + e - v.semana : 0), nivel7 = a => [6, 14, 24].filter(x => a >= x).length;
  for (const [k, v] of Object.entries(ler)) { assert.equal(v.economia, 2); const s = R.completar(structuredClone(v)), um = JSON.stringify(s); assert.equal(JSON.stringify(R.completar(JSON.parse(um))), um, k + ': só uma vez'); assert.equal(s.economia, 3); assert.ok(s.avisoDomingo && !s.avisoEconomia, k);
    assert.equal(s.semana, D(v.semana)); assert.equal(CA.mesDe(s.semana), v.semana); assert.equal(CA.domingoDe(s.semana), 1); assert.equal(s.caixa, Math.max(0, v.caixa));
    for (const c of ['membros', 'comunhao', 'confianca', 'cansaco', 'acoes', 'espaco', 'proprio', 'cultos', 'talentos', 'ampliado', 'moderno', 'estacionamento', 'convidados']) assert.equal(s[c], v[c], k + ' ' + c); for (const c of ['itens', 'pessoas', 'roupas', 'noivos', 'aprendidas', 'lojinha', 'vistos', 'tocadas']) assert.deepEqual(s[c], v[c], k + ' ' + c);
    for (const t of ['jovens', 'oracao', 'ceia']) if (!falta7(v, t, 2)) assert.ok(!/Disponível em|Já houve/.test(R.podeCulto(s, t)), `${k}: ${t} continua liberado`); assert.ok(!/semana/.test(R.podeAgir({ ...s, acoes: 2, cansaco: 0 }, 'bazar')));
    assert.equal(s.campanha === s.semana, v.campanha === v.semana); if (v.campanha === v.semana) assert.ok(EC.entradas(s, { regulares: 10, visitantes: 0 }).obra > 0, 'a campanha mostrada ainda vale');
    if (v.bairro) { assert.equal(s.bairro.semana === s.semana, v.bairro.semana === v.semana); assert.equal(s.bairro.cestas, v.bairro.cestas); assert.deepEqual(s.bairro.pedem, v.bairro.pedem); assert.equal(BR.nivel(s.bairro), nivel7(v.bairro.ajuda)); }
    if (v.cantina) { assert.deepEqual({ ...s.cantina, aberto: null }, { ...v.cantina, aberto: null }); if (v.cantina.aberto) { assert.equal(s.cantina.aberto.semana, s.semana); assert.equal(s.cantina.aberto.rendeu, v.cantina.aberto.rendeu); } }
    assert.equal(s.historico.length, v.historico.length); if (v.semana > 1) { assert.equal(s.historico.at(-1).semana, s.semana - 1); const u = v.historico.at(-1), m = R.doMes(s, v.semana - 1); assert.deepEqual([m.dizimos, m.ofertas, m.contas], [u.dizimos, u.ofertas, u.contas]); }
    for (const p of s.pessoas.filter(p => p.preparo > 0 && !p.pastor)) assert.equal(PA.podePreparar({ ...s, acoes: 2, cansaco: 0 }, p), '', 'o preparo continua');
    const r = sorteio(k.length * 97 + 3); for (let i = 0; i < 24; i++) { if (s.caixa < R.contasDe(s).total) R.agir(s, 'bazar'); if (s.cansaco > 60) R.agir(s, 'descansar'); R.agir(s, 'visitar'); R.fecharCulto(s, R.chamarPovo(s, r), { acolhida: .6, louvor: .5, mensagem: .5 }, r); assert.ok(s.caixa >= 0, `${k}, ${i + 1} domingos depois: ${s.caixa}`); } assert.ok(s.membros >= v.membros, k); }
  for (const a of [0, 3, 5, 6, 13, 14, 23, 24, 30]) { const q = { ...ler.meio, bairro: { ...ler.meio.bairro, ajuda: a } }, n = R.completar(structuredClone(q)).bairro; assert.equal(BR.nivel(n), nivel7(a), 'praça com ' + a); assert.ok(n.ajuda >= a); }
}
// um expediente sem tela. cuidado = quanto do movimento a pessoa dá conta de atender
function expediente(s, r, cuidado) {
  const c = s.cantina; if (C.comecar(s)) return;
  for (let i = C.clientes(s); i > 0; i--) {
    for (const t of Object.keys(C.PRODUTOS)) if (c.estoque[t] < 6 && !C.pedir(s, t)) { c.mao = []; C.pegar(c, 0); C.repor(c, t); }
    if (r() > cuidado) continue; const v = C.servir(c, C.pedido(r, c)); c.bolso += v;
  }
  const tarde = c.bolso; C.depositar(s); C.guardarTurno(s, tarde); C.convidar(s); C.convidar(s);
}
const conta = {}, FOLGA = 2000, LIMITE = 160; // FOLGA: quanto a pessoa cuidadosa deixa em caixa ao fazer uma obra
// cada volta é um domingo. s.novo guarda os domingos em que apareceu algo novo: compra ou projeto feito
function partida(semente, notas, esperto, cant) {
  const r = sorteio(semente), s = R.novoJogo('x', 0, r), novo = [];
  const compra = (t, v) => { if (!v) return false; s.itens.push(v); s.caixa -= ITENS[t].preco; return true; };
  const culto = tipo => { conta[tipo] = (conta[tipo] || 0) + 1; const f = R.fecharCulto(s, R.chamarPovo(s, r, tipo), { ...notas, especial: (notas.acolhida + notas.mensagem) / 2, batizados: R.paraBatizar(s).slice(0, 3).map(p => p.id) }, r); const g = s.soma ||= { dizimos: 0, ofertas: 0, obra: 0, loja: 0, contas: 0 }; for (const k of Object.keys(g)) g[k] += k === 'loja' ? f.loja.lucro : f[k]; return f; };
  for (let w = 1; w <= LIMITE; w++) {
    assert.equal(s.semana, w);
    if (esperto) for (const p of s.pessoas) { // recruta e escala no dom, com rodízio
      const d = Object.keys(AREAS).filter(a => a !== 'cantina').sort((x, y) => R.notaNa(p, y) - R.notaNa(p, x))[0];
      if (!p.serve && s.acoes === 2 && w % 2) R.convidarParaServir(s, p.id); if (p.serve) R.escalar(s, p.id, p.energia < 35 ? null : p.energia > 70 ? d : p.area); }
    if (cant && !s.cantina && s.caixa > C.ABRIR + 800 && !C.abrir(s)) novo.push(w);
    if (cant && s.cantina) { for (const id of ['placa', 'forno', 'coado', 'mesa']) if (s.caixa > C.MELHORIAS[id].preco + 1500 && !C.melhorar(s, id)) novo.push(w); if (s.cansaco < 65 && (w % 2 || s.cansaco < 40)) { expediente(s, r, cant); s.turnos = (s.turnos || 0) + 1; } if (s.cantina.chave) s.wc ??= w; }
    while (s.acoes > 0) {
      const pode = a => !R.podeAgir(s, a), meio = ['oracao', 'jovens'].find(t => !R.podeCulto(s, t));
      if (!esperto) { const a = ['convidar', 'bazar', 'descansar', 'visitar'][Math.floor(r() * 4)]; if (R.agir(s, a)) break; continue; }
      if (s.cansaco > 60) R.agir(s, 'descansar'); else if (pode('bazar') && (s.caixa < R.meta(s).caixa || s.caixa < R.contasDe(s).total)) R.agir(s, 'bazar'); else if (pode('campanha')) R.agir(s, 'campanha'); else if (meio && w > 4 && s.cansaco < 45) culto(meio); else R.agir(s, s.comunhao < 65 ? 'visitar' : 'convidar');
    }
    if (esperto) {
      const reserva = R.contasDe(s).total, falta = () => R.totais(s).lugares < s.membros + 3;
      while (falta() && s.caixa > ITENS.plastica.preco + reserva && compra('plastica', R.acharVaga(s, 'plastica')));
      for (const c of CRESCER) if (c.em && s.caixa > c.preco + Math.max(FOLGA, reserva) && !R.crescer(s, c)) { s.obras = (s.obras || 0) + 1; novo.push(w); } else if (c.item && c.item !== 'lojinha' && s.caixa > c.preco + Math.max(FOLGA, reserva) && !R.podeEtapa(s, c) && compra(c.item, R.acharVaga(s, c.item))) { s.obras = (s.obras || 0) + 1; novo.push(w); }
      for (const t of ['cafe', 'ventilador', 'microfone', 'tapete', 'cruz', 'violao', 'teclado']) if (!R.temItem(s, t) && s.caixa > ITENS[t].preco + reserva) { if (compra(t, R.acharVaga(s, t))) novo.push(w); break; } // uma coisa nova por semana
    }
    const f = culto(esperto ? ['casamento', 'batismo', 'ceia', 'celebracao'].find(t => !R.podeCulto(s, t)) : 'celebracao');
    assert.equal(f.contas > 0, w % 4 === 0); assert.ok(Number.isFinite(s.caixa) && s.membros >= 3); assert.ok(s.caixa >= 0 || !R.podeAgir(s, 'bazar') || s.cansaco >= 85, 'com o caixa negativo sempre há um bazar');
    s.piso = Math.min(s.piso ?? Infinity, s.caixa); if (w <= 40) s.piso40 = s.piso; s.vermelho = (s.vermelho || 0) + (s.caixa < 0);
    if (w === 24) s.m24 = [s.comunhao, s.confianca]; for (const m of [7, 9, 11, 15]) if (s.membros >= m) (s.chegou ||= {})[m] ??= w;
    if (R.metaCumprida(s)) { if (s.espaco === 'sala') { s.w1 = w; assert.equal(R.ocupar(s, 'salao', 'alugar'), ''); novo.push(w); } else return { w, s, novo }; }
  }
  return { w: Infinity, s, novo };
}
const ALVO = { bom: [20, 28, 55, 95], mediano: [22, 34, 60, 110] }, media = p => Object.entries(p[0].s.soma).map(([k]) => `${k} ${Math.round(p.reduce((a, x) => a + x.s.soma[k], 0) / p.length)}`).join(', ');
const meio = (p, f) => p.map(f).sort((a, b) => a - b)[p.length >> 1], faixa = (p, f) => { const a = p.map(f).sort((a, b) => a - b), n = a.length; return `${a[n >> 1]} (${a[n * .05 | 0]}-${a[n * .95 | 0]})`; };
// maior espera entre duas novidades até o domingo n
const vazio = n => x => { const l = [0, ...x.novo.filter(w => w <= n), n]; return Math.max(...l.slice(1).map((w, i) => w - l[i])); };
for (const [nome, n, e] of [['bom', { acolhida: .9, louvor: .85, mensagem: 1 }, 1], ['mediano', { acolhida: .6, louvor: .5, mensagem: .5 }, 1], ['distraído', { acolhida: .2, louvor: .2, mensagem: .3 }, 0]]) {
  const p = Array.from({ length: 80 }, (_, i) => partida(i * 77 + 5, n, e)), med = f => faixa(p, f);
  console.log(nome.padEnd(10), 'domingo da mudança:', med(x => x.s.w1 ?? Infinity), '| fim do protótipo:', med(x => x.w), '| membros 7, 9, 11, 15 no domingo:', [7, 9, 11, 15].map(m => meio(p, x => x.s.chegou?.[m] ?? Infinity)).join(', '), '| novidades até o 12º:', med(x => x.novo.filter(w => w <= 12).length), 'maior espera', med(vazio(12)), '| comunhão e confiança no 24º:', med(x => x.s.m24?.[0] ?? 0), med(x => x.s.m24?.[1] ?? 0), '| obras:', med(x => x.s.obras || 0), '| menor caixa até o 40º', Math.min(...p.map(x => x.s.piso40)), '| menor de todos', Math.min(...p.map(x => x.s.piso)), '| domingos no vermelho', med(x => x.s.vermelho), '| entrou em média:', media(p));
  const a = ALVO[nome]; if (a) { const m = meio(p, x => x.s.w1 ?? Infinity), fim = meio(p, x => x.w); assert.ok(m >= a[0] && m <= a[1] && fim >= a[2] && fim <= a[3], `${nome}: muda no domingo ${m}, termina no ${fim}`); for (const x of p) assert.ok(x.s.piso40 >= 0, `${nome}: caixa negativo no começo, ${x.s.piso40}`); assert.ok(p.every(x => x.novo[0] <= 2), 'primeira compra até o 2º domingo'); assert.ok(meio(p, vazio(8)) <= 3 && meio(p, vazio(12)) <= 4, 'algo novo a cada 1 a 3 domingos no início'); }
}
for (const cuid of [.95, .6]) { const p = Array.from({ length: 80 }, (_, i) => partida(i * 77 + 5, { acolhida: .7, louvor: .65, mensagem: .7 }, 1, cuid)), m = f => faixa(p, f);
  console.log('cantina', cuid, 'domingo da mudança:', m(x => x.s.w1 ?? Infinity), '| chave:', m(x => x.s.wc ?? Infinity), '| fim:', m(x => x.w), '| obras:', m(x => x.s.obras || 0), '| arrecadou:', m(x => x.s.cantina.total), '| por expediente:', m(x => Math.round(x.s.cantina.total / x.s.turnos)), '| menor caixa', Math.min(...p.map(x => x.s.piso)), '| entrou em média:', media(p)); assert.ok(p.every(x => x.s.piso40 >= 0)); }
{ // jogador caprichado que também cuida do bairro: as barras ficam altas, mas não grudam em 100
  const p = Array.from({ length: 200 }, (_, i) => { const r = sorteio(i * 91 + 3), s = R.novoJogo('x', 0, r); let cheio = 0, soma = 0; for (let w = 1; w <= 25; w++) { const b = BR.semanaDe(s, r); if (s.cansaco > 60) R.agir(s, 'descansar'); else if (w % 2) { BR.visitar(s, b.visitas[0]); BR.responder(s, true); } else for (let k = 0; k < 8; k++) BR.catar(s, k); if (!BR.pegarCestas(s).erro) for (const c of [...b.pedem]) BR.entregar(s, c); R.fecharCulto(s, R.chamarPovo(s, r), { acolhida: .9, louvor: .8, mensagem: .9 }, r); if (w > 8) { soma += s.comunhao + s.confianca; cheio += s.comunhao >= 98 && s.confianca >= 98; } } return { cheio, media: soma / 34 }; });
  const c = p.reduce((a, x) => a + x.cheio, 0) / p.length / 17, m = p.reduce((a, x) => a + x.media, 0) / p.length; console.log('capricho no bairro: semanas com as duas barras cheias', Math.round(c * 100) + '%', '| média', Math.round(m)); if (!process.env.ANTES) assert.ok(c < .1 && m > 65);
}
console.log('cultos jogados', conta);
{ // banda: canta quem canta melhor, todo instrumento com gente é tocado e ninguém aparece duas vezes
  const s = R.novoJogo('x', 0, sorteio(3)), base = s.pessoas[0], g = (id, instrumento, canto) => ({ ...base, id, serve: true, area: 'louvor', q: { ...base.q, instrumento, canto } });
  s.itens = s.itens.filter(i => !ITENS[i.t].instrumento && i.t !== 'microfone'); s.pessoas = [g(1, 2, 9)]; s.itens.push({ t: 'microfone', x: 0, z: 0, r: 0 }); let b = R.banda(s); assert.deepEqual([b.tocam.length, b.cantam[0].p.id, !!b.cantam[0].item], [0, 1, true]);
  s.itens.push({ t: 'violao', x: 0, z: 0, r: 0 }); b = R.banda(s); assert.deepEqual([b.tocam.length, b.livres.length], [0, 1]); const so = R.totais(s).louvor; s.pessoas.push(g(2, 3, 2)); b = R.banda(s); assert.deepEqual([b.tocam[0].p.id, b.tocam[0].bom, b.cantam[0].p.id], [2, false, 1]); const ap = R.totais(s).louvor; s.pessoas[1].q.instrumento = 9; assert.ok(ap > so && R.totais(s).louvor > ap);
  s.itens.push({ t: 'bateria', x: 1, z: 0, r: 0 }); s.pessoas.push(g(3, 7, 9)); b = R.banda(s); assert.deepEqual([b.tocam[0].item.t, b.tocam[0].p.id, b.tocam[1].p.id], ['bateria', 2, 3]); assert.equal(new Set([...b.tocam, ...b.cantam].map(x => x.p.id)).size, 3); assert.ok(![...R.banda(s, s.pessoas[1]).tocam].some(x => x.p.id === 2));
}
{ // loja: com alguém atendendo vende mais, e quem compra volta usando
  const s = R.novoJogo('x', 0, sorteio(3)), vende = area => { let n = 0; for (let k = 0; k < 300; k++) { const q = structuredClone(s); q.itens.push({ t: 'lojinha', x: 0, z: 0, r: 0 }); q.pessoas[0].area = area; q.lojinha = L.novaLojinha(); for (const id of Object.keys(L.PRODUTOS)) q.lojinha.estoque[id] = 20; n += L.venderNoCulto(q, 30, sorteio(k + 1)).n; } return n; }; assert.ok(vende('lojinha') > vende(null) * 1.5);
  s.lojinha = L.novaLojinha(); const gente = [{ semente: 11 }, { semente: 22 }, { pessoa: s.pessoas[0] }], l = L.entregar(s, { cFe: 3, bone: 1 }, gente, sorteio(4)); assert.equal(l.length, 4); assert.equal(L.donos(s).filter(d => d.usa.roupa === 'cFe').length, 2); assert.equal(s.pessoas[0].usa.roupa, 'cFe');
  for (let k = 0; k < 400; k++) L.entregar(s, { caneca: 1 }, [{ semente: 1000 + k }]); assert.equal(L.donos(s).length, 150); assert.deepEqual(L.entregar(s, { cFe: 1 }, []), []);
}
{ // banda no altar: em qualquer ordem de compra, cada item tem o seu lugar, sem encostar em outro item nem em outra pessoa
  const perm = l => (l.length < 2 ? [l] : l.flatMap((x, i) => perm([...l.slice(0, i), ...l.slice(i + 1)]).map(r => [x, ...r]))), GENTE = ['microfone', 'violao', 'teclado', 'bateria'], longe = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
  const cruza = (a, b) => Math.abs(a.x - b.x) < (a.w + b.w) / 2 - .011 && Math.abs(a.z - b.z) < (a.d + b.d) / 2 - .011, corpo = ([x, z]) => ({ x, z, w: .4, d: .4 }); // medido aqui, sem usar cabe()
  const confere = (s, m, chao = []) => { const P = R.planta(s), L = s.itens.filter(i => ITENS[i.t].camada !== 'chao'), b = L.filter(i => GENTE.includes(i.t)), q = b.map(R.lugarDe), rege = R.lugarDeReger(s);
    for (const i of L) { for (const o of L) if (o !== i) assert.ok(!cruza(R.caixaDe(i), R.caixaDe(o)), `${m}: ${i.t} em ${o.t}`); b.forEach((o, k) => assert.ok(!cruza(R.caixaDe(i), corpo(q[k])) || (i === o && i.t === 'bateria'), `${m}: gente de ${o.t} em ${i.t}`)); }
    q.forEach((a, k) => { q.forEach((c, j) => j > k && assert.ok(longe(a, c) >= .7, `${m}: ${b[k].t} junto de ${b[j].t}`)); assert.ok(longe(a, rege) >= .62, m + ': quem conduz'); assert.ok(Math.abs(a[0]) < P.x - .2 && a[1] > -P.z + .15 && (a[1] < P.palcoZ - .2 || chao.includes(b[k].t)), m + ': no altar'); for (const f of R.fixos(s)) assert.ok(!cruza(f, corpo(a)), m + ': púlpito'); assert.ok(!cruza({ ...P.prega, w: .8, d: .7 }, corpo(a)), m + ': quem prega'); }); };
  const nova = (espaco, ampliado, cheia) => { const s = Object.assign(R.novoJogo('x', 0, sorteio(3)), { espaco, ampliado }); if (espaco === 'salao') s.itens = []; for (let v, n = 0; n < (cheia ? 30 : 0) && (v = R.acharVaga(s, 'plastica')); n++) s.itens.push(v); return s; }; let casos = 0;
  for (const [e, a] of [['sala', 0], ['sala', 1], ['salao', 0], ['salao', 1], ['salao', 2]]) for (const cheia of a ? [false] : [false, true]) { const base = nova(e, a, cheia); for (const o of perm([...GENTE, 'caixa']).filter((_, k) => !(a || cheia) || k % 4 === 0)) { const s = { ...base, itens: [...base.itens] }, m = `${e}${a} ${o}`; for (const t of o) { const v = R.acharVaga(s, t); assert.ok(v && R.cabe(s, v), m + ' sem vaga: ' + t); s.itens.push(v); confere(s, `${m} (${t})`); casos++; }
    const P = R.planta(s), [voz, vio, tec, bat] = GENTE.map(t => s.itens.find(i => i.t === t)); assert.ok(Math.abs(voz.x) < 1.3 && voz.z > P.pulpito.z, m + ': voz à frente, perto do púlpito'); assert.ok(longe([voz.x, voz.z], [vio.x, vio.z]) < 1.3, m + ': violão ao lado'); assert.ok(bat.z < voz.z - 1 && bat.z < tec.z - 1, m + ': bateria atrás'); assert.ok(tec.x < vio.x, m + ': teclado na ponta'); } }
  for (const e of ['sala', 'salao']) { const resto = Object.keys(ITENS).filter(t => !ITENS[t].lugar); for (let k = 0; k < 25; k++) { const r = sorteio(k + 1), s = nova(e, 0, false), o = L.embaralhar([...resto, 'microfone', 'violao', 'caixa', 'refletor'], r); for (const t of o) { const v = R.acharVaga(s, t); if (v) s.itens.push(v); else assert.ok(!GENTE.includes(t) || s.itens.some(i => i.t === t), `${e} ${o}: ${t}`); confereDentro(s, `${e} ${o} (${t})`); casos++; } } } // com tudo comprado, em ordens sorteadas
  function confereDentro(s, m) { for (const i of s.itens) assert.ok(R.cabe(s, i, i), `${m}: ${i.t} ${i.x} ${i.z}`); }
  // vaga recusada quando a pessoa cairia em item ou pessoa
  for (const e of ['sala', 'salao']) { const s = nova(e, 0, false), P = R.planta(s), z = P.palcoZ - .6, em = (t, x, z, r = 0) => ({ t, x, z, r }); s.itens.push(em('microfone', -2, z)); assert.ok(!R.cabe(s, em('planta', -2, z - .5)), 'vaso no lugar de quem canta'); assert.ok(!R.cabe(s, em('violao', -2.5, z)), 'duas pessoas no mesmo lugar'); assert.ok(R.cabe(s, em('violao', -3, z))); assert.ok(!R.cabe(s, em('teclado', -2, -P.z + .35)), 'sem espaço até a parede'); assert.ok(!R.cabe(s, em('microfone', 1.5, z + .2, 2)), 'pessoa na beira do altar'); }
  // jogos salvos com a banda amontoada pelo lugar antigo: ninguém perde item, e só o que estava em conflito se move
  const antiga = (s, t) => { const P = R.planta(s), g = []; for (let z = -P.z + .5; z <= P.z - 2; z += .25) for (let x = .5; x <= P.x - .25; x += .25) for (const l of [1, -1]) g.push({ t, x: x * l, z, r: 0 }); const d = i => Math.hypot(i.x + 2.5, i.z + P.z - 1.5); return g.sort((a, b) => d(a) - d(b)).find(i => R.cabeMovel(s, i)); };
  let arrumados = 0; for (const [e, a] of [['sala', 0], ['sala', 1], ['salao', 0], ['salao', 2]]) for (const o of perm([...GENTE, 'caixa']).filter((_, k) => !a || k % 4 === 0)) for (const n of [2, 3, 5]) { const s = nova(e, a, false), P = R.planta(s); delete s.avisoBanda; s.itens.push({ t: 'planta', x: P.x - .5, z: -P.z + 1.5, r: 0 }); for (const t of o.slice(0, n)) s.itens.push(antiga(s, t));
    const antes = structuredClone(s.itens), bons = s.itens.map(i => i.t !== 'caixa' && R.cabe(s, i, i) || !['caixa', ...GENTE].includes(i.t)), m = `salvo ${e}${a} ${o.slice(0, n)}`; R.completar(s); assert.deepEqual(s.itens.map(i => i.t), antes.map(i => i.t), m); s.itens.forEach((i, k) => bons[k] && assert.deepEqual(i, antes[k], m)); confere(s, m, antes.filter(i => i.z > P.palcoZ).map(i => i.t)); arrumados += !!s.avisoBanda; const um = JSON.stringify(s); assert.equal(JSON.stringify(R.completar(JSON.parse(um))), um, m + ': só uma vez'); }
  for (const e of ['sala', 'salao']) { const s = nova(e, 0, false); for (const t of GENTE) s.itens.push(antiga(s, t)); R.completar(s); const [v, i] = ['microfone', 'violao'].map(t => s.itens.find(i => i.t === t)); assert.ok(Math.abs(v.x) < 1.3 && longe([v.x, v.z], [i.x, i.z]) < 1.3, 'banda salva volta a ficar junta'); }
  { const s = nova('sala', 0, false); s.itens.push({ t: 'teclado', x: 2.5, z: -4, r: 1 }, { t: 'microfone', x: -1.5, z: -3.5, r: 0 }); const um = JSON.stringify(s.itens); R.completar(s); assert.equal(JSON.stringify(s.itens), um, 'bem colocado pelo jogador não se move'); assert.ok(!s.avisoBanda); }
  console.log('banda: posições conferidas', casos, '| jogos salvos arrumados', arrumados); assert.ok(arrumados > 200);
}
{ // loja: embaralhamento justo, e o povo compra antes de quem serve
  const r = sorteio(8), n = [0, 0, 0, 0, 0].map(() => [0, 0, 0, 0, 0]); for (let k = 0; k < 20000; k++) L.embaralhar([0, 1, 2, 3, 4], r).forEach((v, i) => n[v][i]++); assert.ok(n.flat().every(v => Math.abs(v - 4000) < 300), String(n));
  const q = R.novoJogo('x', 0, sorteio(3)), ser = [0, 1, 2].map(k => ({ pessoa: { id: k, area: k ? 'louvor' : 'lojinha' } })), povo = [0, 1, 2, 3, 4, 5].map(k => ({ semente: 100 + k, preso: k > 3 })), vezes = {};
  for (let k = 0; k < 6000; k++) { q.lojinha = L.novaLojinha(); ser.forEach(g => delete g.pessoa.usa); const l = L.entregar(q, { cFe: 1, bone: 1 }, [...ser, ...povo], r); assert.equal(l.length, 2); for (const x of l) { assert.ok(!x.g.pessoa, 'o povo primeiro'); vezes[x.g.semente] = (vezes[x.g.semente] || 0) + 1; } } assert.deepEqual(Object.keys(vezes).sort(), ['100', '101', '102', '103']); for (const v of Object.values(vezes)) assert.ok(Math.abs(v - 3000) < 200, JSON.stringify(vezes));
  q.lojinha = L.novaLojinha(); const t = L.entregar(q, { cFe: 9 }, [...ser, ...povo], r).map(x => (x.g.pessoa ? x.g.pessoa.area : 'povo')); assert.deepEqual(t, [...Array(6).fill('povo'), 'louvor', 'louvor', 'lojinha']); // sem povo suficiente, quem serve também leva
}
{ // salão cheio: quem sai da ponta da fileira chega ao balcão sem cortar cadeira
  for (const [espaco, ampliado] of [['sala', 0], ['salao', 0], ['salao', 2]]) { const s = Object.assign(R.novoJogo(), { espaco, ampliado, itens: [] }); s.itens.push(R.acharVaga(s, 'lojinha')); for (let v, n = 0; n < (ampliado ? 60 : 36) && (v = R.acharVaga(s, 'plastica')); n++) s.itens.push(v);
    const C_ = s.itens.filter(i => i.t !== 'lojinha'), b = s.itens[0], a = -b.r * Math.PI / 2, [x, z] = [b.x + .72 * Math.sin(a), b.z + .72 * Math.cos(a)], caixas = C_.map(R.caixaDe); let n = 0, corta = 0;
    for (const i of C_) { if (C_.some(o => o !== i && Math.abs(o.z - i.z) < .5 && o.x * i.x > 0 && Math.abs(o.x) < Math.abs(i.x))) continue; const q = R.vagaEmPe(s, x, z), { rota } = R.mapaChegada(s, R.frenteDe(i))({ x: q[0], z: q[1] + .45, r: 0 }); n++; for (let k = 1; k < rota.length - 1; k++) for (let u = 0; u <= 1; u += .02) { const X = rota[k - 1][0] + (rota[k][0] - rota[k - 1][0]) * u, Z = rota[k - 1][1] + (rota[k][1] - rota[k - 1][1]) * u; if (caixas.some(f => Math.abs(X - f.x) < f.w / 2 + .02 && Math.abs(Z - f.z) < f.d / 2 + .02)) corta++; } }
    console.log('caminho até o balcão', espaco, ampliado, '| saídas', n, '| cortes', corta); assert.ok(n > 3); assert.equal(corta, 0); }
}
for (const esp of ['sala', 'salao']) for (const ord of [['lojinha', 'cafe'], ['cafe', 'lojinha']]) { const s = { ...R.novoJogo(), espaco: esp, itens: [] }; for (const t of ord) { const v = R.acharVaga(s, t); assert.ok(v); s.itens.push(v); } const [a, b] = s.itens; assert.ok(Math.hypot(a.x - b.x, a.z - b.z) >= 2, 'balcão da loja com a frente livre: ' + esp + ' ' + ord); }
console.log('regras ok');
