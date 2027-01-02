// Tudo o que dá para ajustar sem mexer na lógica: preços, missões, roupas e ajudantes do protótipo 2D.

export const CHAVE = 'casa-cheia-2d';
export const VEL = { heroi: 176, gente: 92, ajudante: 112 };
export const MAOS = 4;               // quantos cafés ou pacotes cabem nas mãos
export const ESTOQUE = 12;           // quanto cabe em cada balcão
export const MIN_CULTO = 4;          // pessoas sentadas para começar um culto
// um culto por dia, às 20h: cada parte do dia tem um horário e dura alguns segundos de jogo. O culto só termina quando quem joga encerra
export const DIA = { convidar: { de: 14, ate: 19, dura: 64 }, chegada: { de: 19, ate: 20, dura: 30 }, culto: { de: 20, ate: 21.25, dura: 60 }, depois: { de: 21.25, ate: 22.5, dura: 38 } };
export const CUSTO = { cantina: 3, loja: 18 }; // o que a igreja paga para repor cada café e cada produto
// tarefas que preparam o culto do dia. Cada uma pronta traz mais gente
export const TAREFAS = {
  convites: { nome: 'Convidar', feito: 'Convites feitos' }, arrumar: { nome: 'Arrumar o salão', feito: 'Salão arrumado' },
  cartaz: { nome: 'Pôr o cartaz', feito: 'Cartaz na rua', chao: 'CARTAZ', x: -124, y: 486 }, mensagem: { nome: 'Estudar a mensagem', feito: 'Mensagem pronta', chao: 'ESTUDAR', x: -146, y: 200 },
  ensaio: { nome: 'Ensaiar o louvor', feito: 'Louvor ensaiado', chao: 'ENSAIAR', x: 0, y: -258 }, cantina: { nome: 'Repor a cantina', feito: 'Cantina pronta' }, loja: { nome: 'Repor a lojinha', feito: 'Lojinha pronta' },
};
export const PRECO = { cafe: 8, bolo: 15, loja: 45 };

// Compras feitas parando em cima da placa. tipo diz o que aparece; depois = o que precisa existir antes; cultos = quantos cultos antes.
export const COMPRAS = {
  banco3:  { nome: 'Banco',            preco: 150, tipo: 'banco', n: 2, cultos: 1 },
  som:     { nome: 'Caixas de som',    preco: 250, tipo: 'palco', depois: ['banco3'] },
  recepcao:{ nome: 'Recepção',         preco: 350, tipo: 'ajudante', depois: ['som'] },
  banco4:  { nome: 'Banco',            preco: 450, tipo: 'banco', n: 3, depois: ['som'] },
  cantina: { nome: 'Cantina',          preco: 800, tipo: 'sala', depois: ['recepcao', 'banco4'] },
  aCantina:{ nome: 'Ajuda na cantina', preco: 700, tipo: 'ajudante', depois: ['cantina'] },
  banco5:  { nome: 'Banco',            preco: 800, tipo: 'banco', n: 4, depois: ['cantina'] },
  musica:  { nome: 'Violão e teclado', preco: 1100, tipo: 'palco', depois: ['aCantina'] },
  louvor:  { nome: 'Louvor',           preco: 950, tipo: 'ajudante', depois: ['musica'] },
  banco6:  { nome: 'Banco',            preco: 1200, tipo: 'banco', n: 5, depois: ['musica'] },
  loja:    { nome: 'Lojinha',          preco: 1800, tipo: 'sala', depois: ['louvor'] },
  bolo:    { nome: 'Bolo caseiro',     preco: 1100, tipo: 'melhoria', depois: ['aCantina', 'louvor'] },
  aLoja:   { nome: 'Ajuda na loja',    preco: 1300, tipo: 'ajudante', depois: ['loja'] },
  kids:    { nome: 'Sala Kids',        preco: 2400, tipo: 'sala', depois: ['loja'] },
  banco7:  { nome: 'Banco',            preco: 1700, tipo: 'banco', n: 6, depois: ['loja'] },
  bateria: { nome: 'Bateria',          preco: 1800, tipo: 'palco', depois: ['kids'] },
  midia:   { nome: 'Sala de mídia',    preco: 3000, tipo: 'sala', depois: ['kids'] },
  aMidia:  { nome: 'Equipe de mídia',  preco: 2000, tipo: 'ajudante', depois: ['midia'] },
  banco8:  { nome: 'Banco',            preco: 2200, tipo: 'banco', n: 7, depois: ['kids'] },
  estac:   { nome: 'Estacionamento',   preco: 3800, tipo: 'sala', depois: ['aMidia'] },
};
export const TOTAL_COMPRAS = Object.keys(COMPRAS).length;

// Quem serve. São voluntários: o valor é o preparo (curso, camiseta e material).
export const AJUDANTES = {
  recepcao: { nome: 'Cida',   cor: '#e8622c', semente: 11, fala: 'Seja bem-vindo!' },
  aCantina: { nome: 'Tião',   cor: '#b5532a', semente: 29, fala: 'Café fresquinho!' },
  louvor:   { nome: 'Keila',  cor: '#8d5a97', semente: 35, fala: 'Vamos cantar!' },
  aLoja:    { nome: 'Samuel', cor: '#2f7f8f', semente: 53, fala: 'Tem Bíblia nova!' },
  aMidia:   { nome: 'Renan',  cor: '#3c6ba5', semente: 77, fala: 'Estamos ao vivo!' },
};

// Missões em fila, uma por vez. conta = contador do jogo salvo; compra = item da lista de compras.
export const MISSOES = [
  { t: 'Convide 5 pessoas para o culto de hoje', conta: 'convites', meta: 5, premio: 20, alvo: 'passante' },
  { t: 'Às 19h, receba 3 pessoas na porta', conta: 'recebidos', meta: 3, premio: 20, alvo: 'recepcao' },
  { t: 'Às 20h, suba ao púlpito e comece o culto', conta: 'cultos', meta: 1, premio: 30, alvo: 'pulpito' },
  { t: 'Guarde as Bíblias que ficaram nos bancos', conta: 'arrumadas', meta: 2, premio: 20, alvo: 'biblia' },
  { t: 'Coloque mais um banco', compra: 'banco3', premio: 30 },
  { t: 'Compre as caixas de som', compra: 'som', premio: 40 },
  { t: 'Prepare a Cida para servir na recepção', compra: 'recepcao', premio: 50 },
  { t: 'Coloque o quarto banco', compra: 'banco4', premio: 50 },
  { t: 'Abra a cantina', compra: 'cantina', premio: 60 },
  { t: 'Leve café ao balcão e sirva 4 pessoas', conta: 'cafes', meta: 4, premio: 60, alvo: 'cafe' },
  { t: 'Prepare o Tião para cuidar da cantina', compra: 'aCantina', premio: 80 },
  { t: 'Compre o violão e o teclado', compra: 'musica', premio: 100 },
  { t: 'Prepare a Keila para dirigir o louvor', compra: 'louvor', premio: 100 },
  { t: 'Abra a lojinha', compra: 'loja', premio: 150 },
  { t: 'Leve produtos ao balcão e atenda 3 pessoas', conta: 'vendas', meta: 3, premio: 150, alvo: 'estoque' },
  { t: 'Prepare o Samuel para cuidar da lojinha', compra: 'aLoja', premio: 150 },
  { t: 'Abra a sala Kids', compra: 'kids', premio: 200 },
  { t: 'Compre a bateria', compra: 'bateria', premio: 200 },
  { t: 'Abra a sala de mídia', compra: 'midia', premio: 250 },
  { t: 'Prepare o Renan para transmitir o culto', compra: 'aMidia', premio: 250 },
  { t: 'Abra o estacionamento', compra: 'estac', premio: 300 },
  { t: 'Complete os 8 bancos', bancos: 8, premio: 300 },
  { t: 'Faça um culto com 20 pessoas sentadas', conta: 'maiorCulto', meta: 20, premio: 500, alvo: 'pulpito', festa: true },
  { t: 'Aprenda 15 palavras da Bíblia nos cultos', conta: 'palavras', meta: 15, dom: 10, alvo: 'pulpito' },
  { t: 'Aprenda 30 palavras da Bíblia nos cultos', conta: 'palavras', meta: 30, dom: 20, alvo: 'pulpito' },
];

// ---- aparência ----
export const PELES = ['#ffd9bd', '#f0bd93', '#d79a6b', '#b0744a', '#8a5433', '#5f3822'];
export const CABELOS = { curto: 'Curto', topete: 'Topete', cacheado: 'Cacheado', black: 'Black power', careca: 'Sem cabelo', longo: 'Longo', coque: 'Coque', rabo: 'Rabo de cavalo', trancas: 'Tranças', chanel: 'Chanel' };
export const CORES_CABELO = ['#2a1c18', '#4b2c1c', '#8a4e25', '#c98a3a', '#a33b22', '#b9b4ab'];
// a = cor principal, b = detalhe, c = calça. As de talentos são só enfeite.
export const ROUPAS = {
  camisa:  { nome: 'Camisa clara',     tipo: 'camisa',   a: '#fff3dc', b: '#e8622c', c: '#2f4a5c' },
  verde:   { nome: 'Camiseta verde',   tipo: 'camiseta', a: '#2b8a67', b: '#fff3dc', c: '#4a3b33' },
  vestido: { nome: 'Vestido laranja',  tipo: 'vestido',  a: '#e8622c', b: '#ffd98a', c: '#e8622c' },
  moletom: { nome: 'Moletom azul',     tipo: 'moletom',  a: '#4a7fb5', b: '#fff3dc', c: '#33383f' },
  // camisetas com frase: escrito = linhas que cabem no peito e nas costas
  cIgreja: { nome: 'Camiseta da igreja', tipo: 'camiseta', a: '#1f5a52', b: '#fff3dc', c: '#33383f', escrito: 'igreja' },
  cFe:     { nome: 'Camiseta Fé',       tipo: 'camiseta', a: '#fff3dc', b: '#c2461a', c: '#33414f', escrito: ['FÉ'], talentos: 3 },
  cJesus:  { nome: 'Camiseta Jesus',    tipo: 'camiseta', a: '#26282e', b: '#ffd98a', c: '#3f6fa3', escrito: ['JESUS'], talentos: 4 },
  cTemas:  { nome: 'Camiseta Não temas', tipo: 'camiseta', a: '#25356b', b: '#ffe7b0', c: '#4a3b33', escrito: ['NÃO', 'TEMAS'], talentos: 4 },
  cMaranata: { nome: 'Camiseta Maranata', tipo: 'camiseta', a: '#8c2f45', b: '#fff3dc', c: '#2b2f3a', escrito: ['MARA', 'NATA'], talentos: 5 },
  cLuz:    { nome: 'Camiseta Luz do mundo', tipo: 'camiseta', a: '#f2b632', b: '#3a2b27', c: '#33414f', escrito: ['LUZ DO', 'MUNDO'], talentos: 5 },
  terno:   { nome: 'Terno verde',      tipo: 'terno',    a: '#1f5a52', b: '#ffffff', c: '#1f5a52', gravata: '#e8622c', talentos: 6 },
  flores:  { nome: 'Vestido de flores', tipo: 'vestido', a: '#b6457a', b: '#ffe2a6', c: '#b6457a', flores: true, talentos: 8 },
  jeans:   { nome: 'Jaqueta jeans',    tipo: 'jaqueta',  a: '#3f6fa3', b: '#fff8ec', c: '#2b2f3a', talentos: 12 },
  vinho:   { nome: 'Blazer vinho',     tipo: 'jaqueta',  a: '#7d2340', b: '#f7e9d8', c: '#2d2630', talentos: 16 },
  linho:   { nome: 'Linho claro',      tipo: 'terno',    a: '#e2cfa4', b: '#ffffff', c: '#d3bd8d', gravata: '#2b8a67', talentos: 24 },
  noite:   { nome: 'Terno azul-noite', tipo: 'terno',    a: '#25356b', b: '#ffffff', c: '#25356b', gravata: '#f2b632', talentos: 32 },
};
export const BONES = {
  bFe:    { nome: 'Boné Fé',    a: '#e8622c', b: '#fff3dc', escrito: 'FÉ', talentos: 3 },
  bCruz:  { nome: 'Boné Cruz',  a: '#25356b', b: '#ffe7b0', escrito: '+', talentos: 3 },
  bPaz:   { nome: 'Boné Paz',   a: '#fff3dc', b: '#1f5a52', escrito: 'PAZ', talentos: 4 },
  bJesus: { nome: 'Boné Jesus', a: '#26282e', b: '#ffd98a', escrito: 'JESUS', talentos: 5 },
};
const FRASES = ['cFe', 'cJesus', 'cTemas', 'cMaranata', 'cLuz'];
// o que a pessoa leva da lojinha; o que é de vestir aparece nela nas próximas visitas
export const PRODUTOS = ['biblia', ...FRASES, ...Object.keys(BONES)];
export const veste = (ap, l = []) => { const n = { ...ap }; delete n.k; delete n.comBone; for (const id of l) { if (BONES[id]) n.bone = id; else if (ROUPAS[id]) n.veste = ROUPAS[id]; } return n; };
export const PADRAO = { mulher: false, pele: 3, cabelo: 'curto', corCabelo: 0, roupa: 'camisa' };

const CORES_ROUPA = ['#d9573a', '#3f8f78', '#4a7fb5', '#e0a02f', '#8d5a97', '#c9547a', '#5d8f3c', '#f2e3c4', '#37596b', '#b5723c'], CALCAS = ['#33414f', '#4a3b33', '#5b6b7a', '#2e5148', '#6b4a3a'];
// a mesma semente dá sempre a mesma pessoa: quem volta é reconhecido
export function pessoaDe(semente, { crianca = false, cor } = {}) {
  let n = (semente * 48271 + 11) % 2147483647; const r = k => (n = (n * 16807) % 2147483647) % k; r(9); r(9);
  const mulher = !!(r(2)), cabelos = mulher ? ['longo', 'coque', 'rabo', 'trancas', 'chanel', 'black', 'cacheado'] : ['curto', 'topete', 'cacheado', 'black', 'curto', 'careca', 'topete'], idoso = !crianca && !r(6), a = cor || CORES_ROUPA[r(CORES_ROUPA.length)];
  const pele = r(PELES.length), tipo = cor ? 'camiseta' : mulher ? ['vestido', 'camiseta', 'vestido', 'moletom'][r(4)] : ['camiseta', 'camisa', 'moletom', 'camiseta'][r(4)], c = tipo === 'vestido' ? a : CALCAS[r(CALCAS.length)];
  const ap = { mulher, pele, cabelo: crianca && !mulher ? ['curto', 'cacheado', 'topete'][r(3)] : cabelos[r(cabelos.length)], corCabelo: idoso ? 5 : r(pele > 2 ? 2 : 5), barba: !mulher && !crianca && !r(3), oculos: !r(5), crianca, veste: { tipo, a, b: '#fff3dc', c, flores: tipo === 'vestido' && !r(2) } };
  if (!cor && !crianca) { const c = r(9), b = r(11); return veste(ap, [c < FRASES.length - 3 && FRASES[r(FRASES.length)], !b && Object.keys(BONES)[r(4)]]); } return ap; // alguns já chegam de camiseta com frase ou de boné
}
