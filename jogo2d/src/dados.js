// Tudo o que dá para ajustar sem mexer na lógica: preços, missões, roupas e ajudantes do protótipo 2D.

import { PONTOS } from './mapa.js';

export const CHAVE = 'casa-cheia-2d';
export const VEL = { heroi: 176, gente: 92, ajudante: 112 };
export const MAOS = 4;               // quantos cafés ou pacotes cabem nas mãos
export const ESTOQUE = 12;           // quanto cabe em cada balcão
export const MIN_CULTO = 4;          // pessoas sentadas para começar um culto
// um culto por dia, às 20h: cada parte do dia tem um horário e dura alguns segundos de jogo. O culto só termina quando quem joga encerra
export const DIA = { convidar: { de: 14, ate: 19, dura: 74 }, chegada: { de: 19, ate: 20, dura: 30 }, culto: { de: 20, ate: 21.25, dura: 60 }, depois: { de: 21.25, ate: 22.5, dura: 38 }, semluz: { de: 14, ate: 20, dura: 40 } };
// contas atrasadas: multa pequena por dia, corte de luz no terceiro dia (um dia sem culto) e taxa para religar
export const ATRASO = { multa: .05, corte: 3, religar: .25 };
export const PEDIDO = { porPessoa: 14, intervalo: 3, ref: '2 Coríntios 9:7', texto: "Cada um dê conforme determinou em seu coração, não com relutância nem por obrigação, pois Deus ama quem dá com alegria." };
// ajuda ao bairro: cestas básicas entregues a famílias, uma vez por dia, com dinheiro do caixa. Não dá talento nem bênção: é cuidado
export const CESTA = { preco: 95, ref: 'Atos 20:35' }; export const cestasDoDia = lugares => Math.round(lugares / 2);
export const CUSTO = { cantina: 3, loja: 18 }; // o que a igreja paga para repor cada café e cada produto
export const CAIXA = 12, DEPOSITO = 48; // unidades em cada caixa comprada no computador e quanto cabe guardado
// contas do dia: crescem com a igreja. O primeiro dia é por conta de quem emprestou a sala
const ALUGUEL = { cantina: 15, loja: 20, kids: 20, midia: 25, estac: 30, ampliar1: 120, ampliar2: 120, ampliar3: 120 }, SOM = { som: 10, musica: 15, bateria: 15, midia: 40, luzes: 60 };
export function contasDoDia(tem, lugares, cultos) { if (cultos < 2) return { aluguel: 0, luz: 0, manutencao: 0 }; const soma = l => Object.keys(l).reduce((n, k) => n + (tem.has(k) ? l[k] : 0), 0), salas = ['cantina', 'loja', 'kids', 'midia', 'estac'].filter(k => tem.has(k)).length; return { aluguel: 20 + soma(ALUGUEL), luz: lugares * 2 + salas * 10, manutencao: soma(SOM) }; }
// tarefas que preparam o culto do dia. Cada uma pronta traz mais gente
export const TAREFAS = {
  convites: { nome: 'Convidar', feito: 'Convites feitos' }, arrumar: { nome: 'Arrumar o salão', feito: 'Salão arrumado' },
  cartaz: { nome: 'Pôr o cartaz', feito: 'Cartaz na rua', chao: 'CARTAZ', x: -124, y: 486 }, mensagem: { nome: 'Estudar a mensagem', feito: 'Mensagem pronta', chao: 'ESTUDAR', x: 330, y: -186 },
  ensaio: { nome: 'Ensaiar o louvor', feito: 'Louvor ensaiado', chao: 'ENSAIAR', x: 52, get y() { return PONTOS.ensaio.y; } }, ouvir: { nome: 'Ouvir alguém', feito: 'Alguém foi ouvido', chao: 'OUVIR', x: 150, y: 484 }, faxina: { nome: 'Limpar a igreja', feito: 'Igreja limpa' }, encontro: { nome: 'Ensinar', feito: 'Encontro feito', chao: 'ENSINAR', x: 336, y: -272 }, escala: { nome: 'Chamar quem cubra', feito: 'Lugar coberto', chao: 'CHAMAR' }, contas: { nome: 'Pagar as contas', feito: 'Contas pagas' }, compras: { nome: 'Comprar reposição', feito: 'Reposição pedida' }, entrega: { nome: 'Guardar a entrega', feito: 'Entrega guardada' }, cantina: { nome: 'Repor a cantina', feito: 'Cantina pronta' }, loja: { nome: 'Repor a lojinha', feito: 'Lojinha pronta' },
};
export const EQUIPE_AS = 18, ANTES_DA_EQUIPE = 52; // quem serve chega às 18h, duas horas antes do culto; segundos de jogo até lá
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
  midia:   { nome: 'Mesa de mídia',    preco: 3000, tipo: 'palco', depois: ['kids'] },
  aMidia:  { nome: 'Equipe de mídia',  preco: 2000, tipo: 'ajudante', depois: ['midia'] },
  banco8:  { nome: 'Banco',            preco: 2200, tipo: 'banco', n: 7, depois: ['kids'] },
  estac:   { nome: 'Estacionamento',   preco: 3800, tipo: 'sala', depois: ['aMidia'] },
  // a igreja cresce: cada ampliação abre espaço para mais quatro bancos
  ampliar1: { nome: 'Ampliar a igreja', preco: 9000, tipo: 'obra', depois: ['estac', 'banco8', 'bateria'] },
  banco9: { nome: 'Banco', preco: 2600, tipo: 'banco', n: 8, depois: ['ampliar1'] },
  banco10: { nome: 'Banco', preco: 2600, tipo: 'banco', n: 9, depois: ['ampliar1'] },
  banco11: { nome: 'Banco', preco: 2600, tipo: 'banco', n: 10, depois: ['ampliar1'] },
  banco12: { nome: 'Banco', preco: 2600, tipo: 'banco', n: 11, depois: ['ampliar1'] },
  coral:    { nome: 'Coral', preco: 7000, tipo: 'palco', depois: ['ampliar1', 'banco10'] },
  ampliar2: { nome: 'Ampliar a igreja', preco: 18000, tipo: 'obra', depois: ['coral', 'banco12'] },
  banco13: { nome: 'Banco', preco: 3800, tipo: 'banco', n: 12, depois: ['ampliar2'] },
  banco14: { nome: 'Banco', preco: 3800, tipo: 'banco', n: 13, depois: ['ampliar2'] },
  banco15: { nome: 'Banco', preco: 3800, tipo: 'banco', n: 14, depois: ['ampliar2'] },
  banco16: { nome: 'Banco', preco: 3800, tipo: 'banco', n: 15, depois: ['ampliar2'] },
  luzes:    { nome: 'Luzes do palco', preco: 12000, tipo: 'palco', depois: ['ampliar2', 'banco14'] },
  ampliar3: { nome: 'Ampliar a igreja', preco: 32000, tipo: 'obra', depois: ['luzes', 'banco16'] },
  banco17: { nome: 'Banco', preco: 5200, tipo: 'banco', n: 16, depois: ['ampliar3'] },
  banco18: { nome: 'Banco', preco: 5200, tipo: 'banco', n: 17, depois: ['ampliar3'] },
  banco19: { nome: 'Banco', preco: 5200, tipo: 'banco', n: 18, depois: ['ampliar3'] },
  banco20: { nome: 'Banco', preco: 5200, tipo: 'banco', n: 19, depois: ['ampliar3'] },
};
// obra grande não surge de um dia para o outro: leva estes dias até abrir
export const PRAZO = { cantina: 3, loja: 3, kids: 4, estac: 3, ampliar1: 3, ampliar2: 4, ampliar3: 5 };
// a cada dia a obra muda de cara: terreno, paredes subindo, paredes prontas, acabamento
export const etapaDaObra = (k, falta) => (falta <= 1 ? 3 : falta >= PRAZO[k] ? 0 : falta / PRAZO[k] > .7 ? 1 : 2);
export const NOME_DA_ETAPA = (k, e) => (k === 'estac' ? ['Terreno aberto', 'Terreno plano', 'Base de pedra', 'Asfalto e pintura'] : ['Terreno preparado', 'Paredes subindo', 'Paredes prontas', 'Acabamento'])[e];
export const emDias = n => (n > 1 ? `Abre em ${n} dias` : 'Abre amanhã');
export const TOTAL_COMPRAS = Object.keys(COMPRAS).length;

// Quem serve. São voluntários: o valor é o preparo (curso, camiseta e material).
export const AJUDANTES = {
  recepcao: { nome: 'Cida',   cor: '#e8622c', semente: 11, fala: 'Seja bem-vindo!' },
  aCantina: { nome: 'Tião',   cor: '#b5532a', semente: 29, fala: 'Café fresquinho!' },
  louvor:   { nome: 'Keila',  cor: '#8d5a97', semente: 35, fala: 'Vamos cantar!' },
  aLoja:    { nome: 'Samuel', cor: '#2f7f8f', semente: 53, fala: 'Tem Bíblia nova!' },
  aMidia:   { nome: 'Renan',  cor: '#3c6ba5', semente: 77, fala: 'Estamos ao vivo!' },
};

// Quem toca e canta junto com a Keila. Chegam com os instrumentos; de = compra que traz a pessoa
export const BANDA = [
  { posto: 'teclado', de: 'musica', nome: 'Davi', semente: 61, cor: '#3f8f78', toca: 'teclado' }, { posto: 'violao', de: 'musica', nome: 'Lia', semente: 44, cor: '#e0a02f', toca: 'violao', mulher: true }, { posto: 'bateria', de: 'bateria', nome: 'Caio', semente: 83, cor: '#4a7fb5', toca: 'bateria' },
  ...[21, 32, 47, 58].map((semente, i) => ({ posto: 'coral' + (i + 1), de: 'coral', nome: ['Alice', 'Otávio', 'Míriam', 'Edson'][i], semente, cor: '#8c2f45', toca: 'voz', mulher: i % 2 === 0 })),
];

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
  { t: 'Monte a mesa de mídia', compra: 'midia', premio: 250 },
  { t: 'Prepare o Renan para transmitir o culto', compra: 'aMidia', premio: 250 },
  { t: 'Abra o estacionamento', compra: 'estac', premio: 300 },
  { t: 'Complete os 8 bancos', bancos: 8, premio: 300 },
  { t: 'Faça um culto com 20 pessoas sentadas', conta: 'maiorCulto', meta: 20, premio: 500, alvo: 'pulpito', festa: true },
  { t: 'Amplie a igreja', compra: 'ampliar1', premio: 600 },
  { t: 'Forme o coral', compra: 'coral', premio: 700 },
  { t: 'Complete os 12 bancos', bancos: 12, premio: 800 },
  { t: 'Faça um culto com 32 pessoas sentadas', conta: 'maiorCulto', meta: 32, premio: 1000, alvo: 'pulpito' },
  { t: 'Amplie a igreja outra vez', compra: 'ampliar2', premio: 1200 },
  { t: 'Coloque as luzes do palco', compra: 'luzes', premio: 1200 },
  { t: 'Complete os 16 bancos', bancos: 16, premio: 1400 },
  { t: 'Faça um culto com 44 pessoas sentadas', conta: 'maiorCulto', meta: 44, premio: 1800, alvo: 'pulpito' },
  { t: 'Faça a maior ampliação', compra: 'ampliar3', premio: 2000 },
  { t: 'Complete os 20 bancos', bancos: 20, premio: 2500 },
  { t: 'Faça um culto com 55 pessoas sentadas', conta: 'maiorCulto', meta: 55, premio: 4000, alvo: 'pulpito' },
];
export const FIM_DO_SALAO = MISSOES.findIndex(m => m.festa) + 1; // daqui em diante vêm as ampliações
// Jornada: depois das obras, as missões não acabam. Cada etapa pede um pouco mais e termina com um trecho da Bíblia
const PASSOS = [['convites', n => 12 + n * 2, v => `Convide ${v} pessoas`], ['cheios', n => 2 + Math.floor(n / 6), v => `Faça ${v} cultos com a casa cheia`, 'pulpito'], ['preparos', n => 2 + Math.floor(n / 6), v => `Prepare tudo para o culto em ${v} dias`], ['cestas', n => 30 + n * 6, v => `Entregue ${v} cestas básicas no bairro`, 'computador'], ['acolhidos', n => 4 + Math.floor(n / 3), v => `Receba ${v} novos membros`, 'pulpito'], ['certas', n => 2 + Math.floor(n / 6), v => `Escolha a palavra certa em ${v} cultos`, 'pulpito']];
export function jornada(n) { const [conta, quanto, t, alvo = 'passante'] = PASSOS[n % PASSOS.length], meta = quanto(n); return { t: t(meta), conta, meta, premio: 800 + Math.min(n, 30) * 60, alvo, etapa: n + 1 }; }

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

export const CORES_ROUPA = ['#d9573a', '#3f8f78', '#4a7fb5', '#e0a02f', '#8d5a97', '#c9547a', '#5d8f3c', '#f2e3c4', '#37596b', '#b5723c'], CALCAS = ['#33414f', '#4a3b33', '#5b6b7a', '#2e5148', '#6b4a3a'];
// a mesma semente dá sempre a mesma pessoa: quem volta é reconhecido
export function pessoaDe(semente, { crianca = false, cor } = {}) {
  let n = (semente * 48271 + 11) % 2147483647; const r = k => (n = (n * 16807) % 2147483647) % k; r(9); r(9);
  const mulher = !!(r(2)), cabelos = mulher ? ['longo', 'coque', 'rabo', 'trancas', 'chanel', 'black', 'cacheado'] : ['curto', 'topete', 'cacheado', 'black', 'curto', 'careca', 'topete'], idoso = !crianca && !r(6), a = cor || CORES_ROUPA[r(CORES_ROUPA.length)];
  const pele = r(PELES.length), tipo = cor ? 'camiseta' : mulher ? ['vestido', 'camiseta', 'vestido', 'moletom'][r(4)] : ['camiseta', 'camisa', 'moletom', 'camiseta'][r(4)], c = tipo === 'vestido' ? a : CALCAS[r(CALCAS.length)];
  const ap = { mulher, pele, cabelo: crianca && !mulher ? ['curto', 'cacheado', 'topete'][r(3)] : cabelos[r(cabelos.length)], corCabelo: idoso ? 5 : r(pele > 2 ? 2 : 5), barba: !mulher && !crianca && !r(3), oculos: !r(5), crianca, veste: { tipo, a, b: '#fff3dc', c, flores: tipo === 'vestido' && !r(2) } };
  if (!cor && !crianca) { const c = r(9), b = r(11); return veste(ap, [c < FRASES.length - 3 && FRASES[r(FRASES.length)], !b && Object.keys(BONES)[r(4)]]); } return ap; // alguns já chegam de camiseta com frase ou de boné
}
