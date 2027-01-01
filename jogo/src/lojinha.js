// Loja da igreja: regras sem tela. A igreja compra pacotes, guarda em estoque e vende depois do culto.
import { ROUPAS } from './dados.js';
export const LOTE = 5, CABE_LOJA = 20;
// custo = quanto a igreja paga por unidade; venda = quanto recebe; gosto = o quanto costuma sair
export const PRODUTOS = {
  ...Object.fromEntries(Object.entries(ROUPAS).filter(([, r]) => r.arte).map(([id, r]) => [id, { nome: r.nome, grupo: 'Camisetas', custo: 24, venda: 45, gosto: 1 }])),
  bone:   { nome: 'Boné da igreja',       grupo: 'Outros produtos', custo: 16, venda: 30, gosto: 1.2 },
  livro:  { nome: 'Livro de devocional',  grupo: 'Outros produtos', custo: 14, venda: 25, gosto: 1.4 },
  biblia: { nome: 'Bíblia',               grupo: 'Outros produtos', custo: 22, venda: 32, gosto: 1 },
  caneca: { nome: 'Caneca',               grupo: 'Outros produtos', custo: 9,  venda: 18, gosto: 1.2 },
};
// nas frases, a camiseta nunca vira só o versículo
export const falar = id => ROUPAS[id] && id !== 'cIgreja' ? `camiseta “${PRODUTOS[id].nome}”` : id === 'biblia' ? 'Bíblia' : PRODUTOS[id].nome.toLowerCase();
export function resumo(v) { const c = Object.entries(v.itens), n = c.filter(([id]) => ROUPAS[id]).reduce((a, [, q]) => a + q, 0), pl = { bone: 'bonés', livro: 'livros', biblia: 'Bíblias', caneca: 'canecas' }, um = { bone: 'boné', livro: 'livro', biblia: 'Bíblia', caneca: 'caneca' }; return [n && `${n} ${n > 1 ? 'camisetas' : 'camiseta'}`, ...c.filter(([id]) => pl[id]).map(([id, q]) => `${q} ${q > 1 ? pl[id] : um[id]}`)].filter(Boolean).join(', '); }
export const novaLojinha = () => ({ estoque: {}, vendidos: {}, total: 0, precos: {} });
// preço à escolha de quem joga: barato sai mais, caro sai menos
export const precoDe = (s, id) => s.lojinha?.precos?.[id] || PRODUTOS[id].venda;
export const procura = (p, base) => Math.min(1.5, (base / p) ** 2.2);
export const faixa = base => [Math.ceil(base * .6), base * 2];
export const etiqueta = (p, base) => (p < base * .9 ? 'Barato: sai mais' : p <= base * 1.1 ? 'Preço justo' : p <= base * 1.35 ? 'Caro: sai menos' : 'Muito caro: quase não sai');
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
// Cada pessoa presente decide se leva algo. Mais variedade e mais confiança ajudam; o modelo que o pastor veste sai mais.
export function venderNoCulto(s, presentes, r = Math.random) {
  const v = { itens: {}, caros: {}, n: 0, valor: 0, lucro: 0, modelo: '' }; if (!temLojinha(s) || !s.lojinha) return v;
  const tem = () => Object.keys(PRODUTOS).filter(id => qtd(s, id) > 0), usa = PRODUTOS[s.roupa] ? s.roupa : '', destaque = usa && qtd(s, usa) ? .04 : 0;
  const chance = (.12 + s.confianca * .0017) * (.55 + .45 * Math.min(1, tem().length / 5)) + destaque; // quem se interessa olha o preço antes de levar
  for (let k = 0; k < presentes; k++) {
    if (r() >= chance * 1.5) continue; const l = tem(); if (!l.length) break;
    const peso = id => PRODUTOS[id].gosto * (id === usa ? 2.5 : 1); let x = r() * l.reduce((a, id) => a + peso(id), 0); const id = l.find(id => (x -= peso(id)) < 0) || l.at(-1), p = PRODUTOS[id], preco = precoDe(s, id);
    if (r() * 1.5 >= procura(preco, p.venda)) { if (preco > p.venda * 1.1) v.caros[id] = (v.caros[id] || 0) + 1; continue; }
    s.lojinha.estoque[id]--; s.lojinha.vendidos[id] = (s.lojinha.vendidos[id] || 0) + 1; v.itens[id] = (v.itens[id] || 0) + 1; v.n++; v.valor += preco; v.lucro += preco - p.custo;
  }
  s.caixa += v.valor; s.lojinha.total += v.valor; v.modelo = usa && v.itens[usa] ? usa : ''; v.acabou = Object.keys(v.itens).filter(id => !qtd(s, id)); return v;
}
// camisetas que o povo já comprou aparecem nos cultos seguintes
export const noCorpo = s => Object.keys(PRODUTOS).filter(id => ROUPAS[id]).flatMap(id => Array(Math.min(12, s.lojinha?.vendidos[id] || 0)).fill(id));
