// Tudo o que dá para ajustar sem mexer na lógica: itens, roupas, temas e metas.

// w/d = largura e profundidade em metros. camada 'chao' não bloqueia ninguém.
export const ITENS = {
  plastica:  { nome: 'Cadeira de plástico', preco: 35,  w: .5,  d: .55, lugar: 1, conforto: 0, grupo: 'Lugares' },
  estofada:  { nome: 'Cadeira estofada',    preco: 95,  w: .55, d: .6,  lugar: 1, conforto: 2, grupo: 'Lugares' },
  microfone: { nome: 'Microfone',           preco: 120, w: .4,  d: .4,  louvor: 8,  grupo: 'Louvor' },
  violao:    { nome: 'Violão',              preco: 220, w: .5,  d: .5,  louvor: 14, instrumento: true, grupo: 'Louvor' },
  caixa:     { nome: 'Caixa de som',        preco: 280, w: .5,  d: .5,  louvor: 14, grupo: 'Louvor' },
  teclado:   { nome: 'Teclado',             preco: 650, w: 1.2, d: .5,  louvor: 22, instrumento: true, grupo: 'Louvor' },
  bateria:   { nome: 'Bateria',             preco: 1200,w: 1.6, d: 1.3, louvor: 30, instrumento: true, grupo: 'Louvor' },
  telao:     { nome: 'Projetor e telão',    preco: 900, w: 1.8, d: .4,  louvor: 16, conforto: 6, grupo: 'Mídia' },
  refletor:  { nome: 'Refletor',            preco: 240, w: .5,  d: .5,  louvor: 8,  grupo: 'Mídia' },
  cafe:      { nome: 'Mesa do café',        preco: 130, w: 1.2, d: .6,  acolhida: 14, grupo: 'Ambiente' },
  ventilador:{ nome: 'Ventilador',          preco: 160, w: .5,  d: .5,  conforto: 12, grupo: 'Ambiente' },
  planta:    { nome: 'Vaso de samambaia',   preco: 45,  w: .5,  d: .5,  acolhida: 3, conforto: 2, grupo: 'Ambiente' },
  tapete:    { nome: 'Tapete',              preco: 90,  w: 1.4, d: 2.4, conforto: 5, camada: 'chao', grupo: 'Ambiente' },
  cruz:      { nome: 'Cruz de madeira',     preco: 110, w: .7,  d: .4,  acolhida: 4, grupo: 'Ambiente' },
};

// premium: só pode ser provada. Não existe cobrança neste protótipo.
export const ROUPAS = {
  camisa:  { nome: 'Camisa azul',       tipo: 'camisa',  a: '#5b93c9', b: '#e9f1f7', calca: '#3b4250', preco: 0 },
  polo:    { nome: 'Polo verde',        tipo: 'polo',    a: '#2f8a5b', b: '#f4f0e2', calca: '#57493c', preco: 120 },
  xadrez:  { nome: 'Camisa xadrez',     tipo: 'xadrez',  a: '#b5402f', b: '#f0dcc0', calca: '#2f4a6d', preco: 180 },
  jeans:   { nome: 'Jaqueta jeans',     tipo: 'jaqueta', a: '#3f6a98', b: '#f5f5f0', calca: '#2b2d33', preco: 320 },
  terno:   { nome: 'Terno cinza',       tipo: 'terno',   a: '#5a6069', b: '#ffffff', c: '#9c2f2f', calca: '#5a6069', preco: 480 },
  noite:   { nome: 'Terno azul-noite',  tipo: 'terno',   a: '#1d2b57', b: '#ffffff', c: '#e0a72e', calca: '#1d2b57', premium: true },
  linho:   { nome: 'Linho e tênis dourado', tipo: 'jaqueta', a: '#d9c7a1', b: '#ffffff', calca: '#cdb98f', sapato: '#e0a72e', premium: true },
  vinho:   { nome: 'Blazer vinho',      tipo: 'jaqueta', a: '#7a1f3a', b: '#f3e9df', calca: '#25232b', premium: true },
};

export const PERSONAGENS = [
  { nome: 'Pastor 1',  pele: '#8a5a3b', cabelo: 'curto',  corCabelo: '#1d1613' },
  { nome: 'Pastora 1', pele: '#6e452c', cabelo: 'crespo', corCabelo: '#1b1412' },
  { nome: 'Pastor 2',  pele: '#dcab86', cabelo: 'curto',  corCabelo: '#6b4a2f' },
  { nome: 'Pastora 2', pele: '#c98f68', cabelo: 'longo',  corCabelo: '#2e1d16' },
];

// A primeira opção é a certa; a ordem é embaralhada na hora.
export const TEMAS = [
  { caso: 'Uma fábrica do bairro fechou. Várias famílias estão sem emprego e com medo.', op: ['Não andem ansiosos (Filipenses 4)', 'O perdão ao irmão (Mateus 18)', 'Cuidado com a língua (Tiago 3)'] },
  { caso: 'Uma família querida perdeu o avô nesta semana.', op: ['O consolo de Deus (2 Coríntios 1)', 'Os talentos (Mateus 25)', 'A fé e as obras (Tiago 2)'] },
  { caso: 'Dois irmãos da igreja brigaram e não se falam mais.', op: ['Perdoar setenta vezes sete (Mateus 18)', 'O bom pastor (Salmo 23)', 'Tempo para tudo (Eclesiastes 3)'] },
  { caso: 'Chegou gente nova que se sente sozinha na cidade.', op: ['Melhor serem dois do que um (Eclesiastes 4)', 'O domínio próprio (Provérbios 16)', 'A armadura de Deus (Efésios 6)'] },
  { caso: 'Os voluntários estão esgotados de tanto servir.', op: ['Venham a mim os cansados (Mateus 11)', 'O semeador (Mateus 13)', 'A torre de Babel (Gênesis 11)'] },
  { caso: 'Um jovem voltou depois de anos longe e está com vergonha.', op: ['O filho pródigo (Lucas 15)', 'A mulher virtuosa (Provérbios 31)', 'A construção do templo (1 Reis 6)'] },
  { caso: 'Uma vizinha que não é da igreja está doente e sem ajuda.', op: ['O bom samaritano (Lucas 10)', 'A entrada em Jericó (Josué 6)', 'O cântico de Moisés (Êxodo 15)'] },
  { caso: 'O grupo está crescendo e começaram ciúmes sobre quem faz o quê.', op: ['Um corpo, muitos membros (1 Coríntios 12)', 'A arca de Noé (Gênesis 6)', 'O maná no deserto (Êxodo 16)'] },
  { caso: 'Muitos dizem que não sabem como orar.', op: ['O Pai-Nosso (Mateus 6)', 'O rei Salomão (1 Reis 3)', 'A viagem de Paulo (Atos 27)'] },
];

// x/z = metade da largura e do comprimento, em metros.
// meta = o que libera a mudança para este espaço.
export const ESPACOS = {
  sala:   { nome: 'Salinha da Rua das Flores', cidade: 'vila', x: 4, z: 6, aluguel: 90, compra: 4500, mudanca: 0 },
  salao:  { nome: 'Salão da Avenida Central',  cidade: 'vila', x: 5.5, z: 8, aluguel: 240, compra: 14000, mudanca: 1200,
            meta: { membros: 15, comunhao: 60, caixa: 1500 } },
  templo: { nome: 'Templo da Praça', cidade: 'vila', aluguel: 620, compra: 48000, breve: true },
  porto1: { nome: 'Loja perto do cais', cidade: 'porto', aluguel: 180, compra: 11000, breve: true },
  serra1: { nome: 'Galpão da estação', cidade: 'serra', aluguel: 150, compra: 9500, breve: true },
  capital1:{ nome: 'Antigo cinema', cidade: 'capital', aluguel: 1400, compra: 120000, breve: true },
};
// Cidades fictícias. mx/my = posição no mapa, em %.
export const CIDADES = {
  vila:    { nome: 'Vila Esperança', perfil: 'Bairro de interior. Aluguel barato, todo mundo se conhece.', mx: 34, my: 62 },
  porto:   { nome: 'Porto Sereno',   perfil: 'Litoral. Muita gente de passagem, público varia bastante.', mx: 80, my: 70, trava: true },
  serra:   { nome: 'Serra Alta',     perfil: 'Frio e comunidade unida. Cresce devagar, mas quem vem fica.', mx: 24, my: 24, trava: true },
  capital: { nome: 'Nova Aurora',    perfil: 'Capital. Público enorme, aluguel alto e muita concorrência de agenda.', mx: 66, my: 30, trava: true },
};
export const META_FINAL = { membros: 32, comunhao: 65, caixa: 5000 };
export const LUZ = 15;

// ---- equipe ----
// Notas de 1 a 10. Fôlego não pede área: quem tem mais cansa menos.
export const QUALIDADES = { carisma: 'Carisma', canto: 'Cantar', instrumento: 'Tocar', gestao: 'Gestão', ensino: 'Ensino', tecnica: 'Técnica', cuidado: 'Cuidado', folego: 'Fôlego' };
export const NOTA_BOA = 6; // a partir daqui a pessoa combina com a área
// pede: vale a maior nota entre as qualidades da lista
export const AREAS = {
  louvor:   { nome: 'Louvor',        pede: ['canto', 'instrumento'], cor: '#8d5a97', efeito: 'Canta e toca. Com nota 6 ou mais em Tocar, assume um instrumento' },
  recepcao: { nome: 'Recepção',      pede: ['carisma'], cor: '#e2552b', efeito: 'Recebe quem você não conseguir cumprimentar' },
  gestao:   { nome: 'Administração', pede: ['gestao'],  cor: '#30415d', efeito: 'Reduz as contas da semana' },
  kids:     { nome: 'Infantil',      pede: ['ensino'],  cor: '#e0a72e', efeito: 'Mais visitantes decidem ficar' },
  midia:    { nome: 'Mídia',         pede: ['tecnica'], cor: '#4c78a8', efeito: 'Som melhor e mais visitantes' },
  social:   { nome: 'Ação social',   pede: ['cuidado'], cor: '#3f8f4c', efeito: 'Confiança sobe toda semana' },
};
export const NOMES = { m: ['Ana', 'Débora', 'Rute', 'Lídia', 'Cida', 'Jussara', 'Marta', 'Priscila', 'Noemi', 'Tainá', 'Sônia', 'Bianca', 'Raquel', 'Ivone', 'Keila'], h: ['João', 'Davi', 'Samuel', 'Natanael', 'Tião', 'Lucas', 'Elias', 'Wesley', 'Jonas', 'Caio', 'Silas', 'Edson', 'Mateus', 'Nilton', 'Renan'] };
