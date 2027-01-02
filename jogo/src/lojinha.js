// Loja da igreja: regras sem tela. A igreja compra pacotes, guarda em estoque e vende depois do culto.
import { ROUPAS } from './dados.js';
export const LOTE = 5, CABE_LOJA = 20;
// custo = quanto a igreja paga por unidade; venda = quanto recebe; gosto = o quanto costuma sair
export const PRODUTOS = {
  ...Object.fromEntries(Object.entries(ROUPAS).filter(([, r]) => r.arte).map(([id, r]) => [id, { nome: r.nome, grupo: 'Camisetas', custo: 30, venda: 60, gosto: 1 }])),
  bone:   { nome: 'Boné da igreja',       grupo: 'Outros produtos', custo: 28, venda: 55, gosto: 1.2 },
  livro:  { nome: 'Livro de devocional',  grupo: 'Outros produtos', custo: 20, venda: 35, gosto: 1.4 },
  biblia: { nome: 'Bíblia',               grupo: 'Outros produtos', custo: 45, venda: 75, gosto: 1 },
  caneca: { nome: 'Caneca',               grupo: 'Outros produtos', custo: 15, venda: 35, gosto: 1.2 },
};
// nas frases, a camiseta nunca vira só o versículo
export const falar = id => ROUPAS[id] && id !== 'cIgreja' ? `camiseta “${PRODUTOS[id].nome}”` : id === 'biblia' ? 'Bíblia' : PRODUTOS[id].nome.toLowerCase();
export function resumo(v) { const c = Object.entries(v.itens), n = c.filter(([id]) => ROUPAS[id]).reduce((a, [, q]) => a + q, 0), pl = { bone: 'bonés', livro: 'livros', biblia: 'Bíblias', caneca: 'canecas' }, um = { bone: 'boné', livro: 'livro', biblia: 'Bíblia', caneca: 'caneca' }; return [n && `${n} ${n > 1 ? 'camisetas' : 'camiseta'}`, ...c.filter(([id]) => pl[id]).map(([id, q]) => `${q} ${q > 1 ? pl[id] : um[id]}`)].filter(Boolean).join(', '); }
export const novaLojinha = () => ({ estoque: {}, vendidos: {}, total: 0, precos: {} });
// preço à escolha de quem joga: barato sai mais, caro sai menos
export const precoDe = (s, id) => s.lojinha?.precos?.[id] || PRODUTOS[id].venda;
export const procura = (p, base) => Math.min(1.5, (base / p) ** 2.2);
export const faixa = base => [Math.ceil(base * .6), base * 2];
export const etiqueta = (p, base) => (p < base * .9 ? 'Barato: sai mais' : p <= base * 1.1 ? 'Preço justo' : p <= base * 1.35 ? 'Caro: sai menos' : 'Muito caro: sai bem menos');
export function mudarPreco(s, id, passo) { s.lojinha ||= novaLojinha(); const [a, b] = faixa(PRODUTOS[id].venda), v = Math.max(a, Math.min(b, precoDe(s, id) + passo)); (s.lojinha.precos ||= {})[id] = v; return v; }
export const temLojinha = s => s.itens.some(i => i.t === 'lojinha');
export const qtd = (s, id) => s.lojinha?.estoque[id] || 0;
export const emEstoque = s => Object.keys(PRODUTOS).reduce((n, id) => n + qtd(s, id), 0);
export function comprarLote(s, id) {
  const p = PRODUTOS[id], custo = p.custo * LOTE;
  if (!temLojinha(s)) return 'Coloque primeiro o balcão da loja.';
  if (qtd(s, id) + LOTE > CABE_LOJA) return 'O estoque deste produto está cheio.';
  if (s.caixa < custo) return 'Falta dinheiro em caixa.';
  s.lojinha ||= novaLojinha(); s.caixa -= custo; s.lojinha.estoque[id] = qtd(s, id) + LOTE; return '';
}
// quem cuida da loja: sem ninguém no balcão, muita gente desiste
export const equipeDaLoja = s => (s.pessoas || []).filter(p => p.area === 'lojinha');
export function atendimento(s) { const l = equipeDaLoja(s).map(p => Math.max(p.q.carisma, p.q.gestao)).sort((a, b) => b - a); return l.length ? Math.min(1.3, .7 + l[0] * .05 + (l.length - 1) * .1) : .45; }
// Cada pessoa presente decide se leva algo. Mais variedade e mais confiança ajudam; o modelo que o pastor veste sai mais.
export function venderNoCulto(s, presentes, r = Math.random) {
  const v = { itens: {}, caros: {}, n: 0, valor: 0, lucro: 0, modelo: '' }; if (!temLojinha(s) || !s.lojinha) return v;
  const tem = () => Object.keys(PRODUTOS).filter(id => qtd(s, id) > 0), usa = PRODUTOS[s.roupa] ? s.roupa : '', destaque = usa && qtd(s, usa) ? .04 : 0;
  const chance = (.12 + s.confianca * .0017) * (.55 + .45 * Math.min(1, tem().length / 5)) * atendimento(s) + destaque; // quem se interessa olha o preço antes de levar
  for (let k = 0; k < presentes; k++) {
    if (r() >= chance * 1.5) continue; const l = tem(); if (!l.length) break;
    const peso = id => PRODUTOS[id].gosto * (id === usa ? 2.5 : 1); let x = r() * l.reduce((a, id) => a + peso(id), 0); const id = l.find(id => (x -= peso(id)) < 0) || l.at(-1), p = PRODUTOS[id], preco = precoDe(s, id);
    if (r() * 1.5 >= procura(preco, p.venda)) { if (preco > p.venda * 1.1) v.caros[id] = (v.caros[id] || 0) + 1; continue; }
    s.lojinha.estoque[id]--; s.lojinha.vendidos[id] = (s.lojinha.vendidos[id] || 0) + 1; v.itens[id] = (v.itens[id] || 0) + 1; v.n++; v.valor += preco; v.lucro += preco - p.custo;
  }
  s.caixa += v.valor; s.lojinha.total += v.valor; v.modelo = usa && v.itens[usa] ? usa : ''; v.acabou = Object.keys(v.itens).filter(id => !qtd(s, id)); return v;
}
// camisetas que o povo já comprou aparecem nos cultos seguintes
export const noCorpo = s => Object.keys(PRODUTOS).filter(id => ROUPAS[id]).flatMap(id => Array(Math.max(0, Math.min(12, (s.lojinha?.vendidos[id] || 0) - donos(s).filter(d => d.usa.roupa === id).length))).fill(id));
// quem comprou volta usando: cada rosto fica guardado com o que levou. Quem serve guarda na própria ficha
export const donos = s => s.lojinha?.donos || [], GUARDA = 150;
const tipoDe = id => (ROUPAS[id] ? 'roupa' : id);
export function embaralhar(l, r = Math.random) { const a = [...l]; for (let i = a.length - 1; i > 0; i--) { const k = Math.floor(r() * (i + 1)); [a[i], a[k]] = [a[k], a[i]]; } return a; }
// o povo compra primeiro, começando por quem sai da fileira sem passar por ninguém; depois quem serve
const vez = g => (g.pessoa ? (g.pessoa.area === 'lojinha' ? 3 : 2) : g.preso ? 1 : 0);
export function entregar(s, itens, gente, r = Math.random) { // gente = [{ semente, pessoa }]; devolve quem levou o quê
  const fila = embaralhar(gente, r).sort((a, b) => vez(a) - vez(b)), levou = [], lista = Object.entries(itens).flatMap(([id, n]) => Array(n).fill(id)), sorteados = embaralhar(lista, r);
  for (const id of sorteados) { const t = tipoDe(id), usaDe = g => g.pessoa?.usa || donos(s).find(d => d.semente === g.semente)?.usa || {}, k = fila.findIndex(g => !usaDe(g)[t]), g = fila.splice(k < 0 ? 0 : k, 1)[0]; if (!g) break; fila.push(g);
    if (g.pessoa) (g.pessoa.usa ||= {})[t] = id; else { const l = s.lojinha.donos ||= []; let d = l.find(d => d.semente === g.semente); if (!d) { l.push(d = { semente: g.semente, usa: {} }); if (l.length > GUARDA) l.shift(); } d.usa[t] = id; }
    levou.push({ id, g }); }
  return levou;
}
