// Tudo o que dá para ajustar sem mexer na lógica: itens, roupas, temas e metas.

// w/d = largura e profundidade em metros. camada 'chao' não bloqueia ninguém.
export const ITENS = {
  plastica:  { nome: 'Cadeira de plástico', preco: 80,  w: .5,  d: .55, lugar: 1, conforto: 0, grupo: 'Lugares' },
  estofada:  { nome: 'Cadeira estofada',    preco: 560, w: .55, d: .6,  lugar: 1, conforto: 2, grupo: 'Lugares' },
  microfone: { nome: 'Microfone',           preco: 600, w: .4,  d: .4,  louvor: 8,  grupo: 'Louvor' },
  violao:    { nome: 'Violão',              preco: 1500, w: .5,  d: .5,  louvor: 14, instrumento: true, grupo: 'Louvor' },
  caixa:     { nome: 'Caixa de som',        preco: 2500, w: .5,  d: .5,  louvor: 14, grupo: 'Louvor' },
  teclado:   { nome: 'Teclado',             preco: 2600, w: 1.2, d: .5,  louvor: 22, instrumento: true, grupo: 'Louvor' },
  bateria:   { nome: 'Bateria',             preco: 3300, w: 1.6, d: 1.3, louvor: 30, instrumento: true, grupo: 'Louvor' },
  telao:     { nome: 'Projetor e telão',    preco: 4800, w: 1.8, d: .4,  louvor: 16, conforto: 6, grupo: 'Mídia' },
  refletor:  { nome: 'Refletor',            preco: 150, w: .5,  d: .5,  louvor: 8,  grupo: 'Mídia' },
  cafe:      { nome: 'Mesa do café',        preco: 310, w: 1.2, d: .6,  acolhida: 14, grupo: 'Ambiente' },
  ventilador:{ nome: 'Ventilador',          preco: 260, w: .5,  d: .5,  conforto: 12, grupo: 'Ambiente' },
  planta:    { nome: 'Vaso de samambaia',   preco: 70,  w: .5,  d: .5,  acolhida: 3, conforto: 2, grupo: 'Ambiente' },
  tapete:    { nome: 'Tapete',              preco: 350, w: 1.4, d: 2.4, conforto: 5, camada: 'chao', grupo: 'Ambiente' },
  lojinha:   { nome: 'Balcão da loja da igreja', preco: 750, w: 1.6, d: .6, unico: true, sobre: 'vende produtos depois do culto', grupo: 'Projetos' },
  kids:      { nome: 'Sala Kids', preco: 5000, w: 2.6, d: 2.1, acolhida: 6, unico: true, sobre: 'mais famílias decidem ficar', grupo: 'Projetos' },
  midia:     { nome: 'Mídia e transmissão', preco: 8300, w: 1.7, d: .9, louvor: 8, unico: true, sobre: 'traz mais visitantes', grupo: 'Projetos' },
  cruz:      { nome: 'Cruz de madeira',     preco: 500, w: .7,  d: .4,  acolhida: 4, grupo: 'Ambiente' },
};

// talentos: preço na moeda especial, ganha servindo e aprendendo a Palavra. Não existe cobrança em dinheiro de verdade.
export const ROUPAS = {
  camisa:  { nome: 'Camisa azul',       tipo: 'camisa',  a: '#5b93c9', b: '#e9f1f7', calca: '#3b4250', preco: 0 },
  polo:    { nome: 'Polo verde',        tipo: 'polo',    a: '#2f8a5b', b: '#f4f0e2', calca: '#57493c', preco: 90 },
  xadrez:  { nome: 'Camisa xadrez',     tipo: 'xadrez',  a: '#b5402f', b: '#f0dcc0', calca: '#2f4a6d', preco: 130 },
  jeans:   { nome: 'Jaqueta jeans',     tipo: 'jaqueta', a: '#3f6a98', b: '#f5f5f0', calca: '#2b2d33', preco: 200 },
  terno:   { nome: 'Terno cinza',       tipo: 'terno',   a: '#5a6069', b: '#ffffff', c: '#9c2f2f', calca: '#5a6069', preco: 600 },
  // camisetas com frases: versículos e expressões comuns, com desenho próprio
  cIgreja:  { nome: 'Camiseta da igreja',         tipo: 'camiseta', a: '#1f5a52', b: '#f4ead2', arte: 'igreja',   calca: '#2b2d33', sapato: '#e9e5dc', preco: 60 },
  cPastor:  { nome: 'O Senhor é o meu pastor',    tipo: 'camiseta', a: '#ece5d6', b: '#4a3222', arte: 'pastor',   calca: '#3b4250', sapato: '#e9e5dc', preco: 60 },
  cMaranata:{ nome: 'Maranata',                   tipo: 'camiseta', a: '#1b1b1e', b: '#f1ece1', arte: 'maranata', calca: '#2f4a6d', sapato: '#e9e5dc', preco: 60 },
  cTemas:   { nome: 'Não temas',                  tipo: 'camiseta', a: '#22335c', b: '#f4e7c8', arte: 'temas',    calca: '#57493c', sapato: '#e9e5dc', preco: 60 },
  cLuz:     { nome: 'Luz do mundo',               tipo: 'camiseta', a: '#4c5539', b: '#f3dfa6', arte: 'luz',      calca: '#25232b', sapato: '#e9e5dc', preco: 60 },
  cFe:      { nome: 'Fé como um grão de mostarda', tipo: 'camiseta', a: '#5d3a2a', b: '#f0dfc2', arte: 'fe',      calca: '#3b4250', sapato: '#e9e5dc', preco: 60 },
  noite:   { nome: 'Terno azul-noite',  tipo: 'terno',   a: '#1d2b57', b: '#ffffff', c: '#e0a72e', calca: '#1d2b57', talentos: 60 },
  linho:   { nome: 'Linho e tênis dourado', tipo: 'jaqueta', a: '#d9c7a1', b: '#ffffff', calca: '#cdb98f', sapato: '#e0a72e', talentos: 40 },
  vinho:   { nome: 'Blazer vinho',      tipo: 'jaqueta', a: '#7a1f3a', b: '#f3e9df', calca: '#25232b', talentos: 25 },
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
// aluguel e compra por mês e em reais: a salinha é cedida, com uma ajuda de custo; o salão é um galpão simples (R$ 15 por m²).
// mudança: três aluguéis de caução (o limite da lei) e R$ 3.000 de frete e pintura.
export const ESPACOS = {
  sala:   { nome: 'Salinha da Rua das Flores', cidade: 'vila', x: 4, z: 6, aluguel: 300, compra: 430000, mudanca: 0, cedida: true },
  salao:  { nome: 'Salão da Avenida Central',  cidade: 'vila', x: 5.5, z: 8, aluguel: 2600, compra: 790000, mudanca: 10800, caucao: true,
            meta: { membros: 15, comunhao: 60, caixa: 15000 } },
  templo: { nome: 'Templo da Praça', cidade: 'vila', aluguel: 10500, compra: 1300000, breve: true },
  porto1: { nome: 'Loja perto do cais', cidade: 'porto', aluguel: 4200, compra: 750000, breve: true },
  serra1: { nome: 'Galpão da estação', cidade: 'serra', aluguel: 4500, compra: 900000, breve: true },
  capital1:{ nome: 'Antigo cinema', cidade: 'capital', aluguel: 21000, compra: 2700000, breve: true },
};
// Cidades fictícias. mx/my = posição no mapa, em %.
export const CIDADES = {
  vila:    { nome: 'Vila Esperança', perfil: 'Bairro tranquilo, de preços parecidos com os de Florianópolis. Todo mundo se conhece.', mx: 34, my: 62 },
  porto:   { nome: 'Porto Sereno',   perfil: 'Litoral. Muita gente de passagem, público varia bastante.', mx: 80, my: 70, trava: true },
  serra:   { nome: 'Serra Alta',     perfil: 'Frio e comunidade unida. Cresce devagar, mas quem vem fica.', mx: 24, my: 24, trava: true },
  capital: { nome: 'Nova Aurora',    perfil: 'Capital. Público enorme, aluguel alto e muita concorrência de agenda.', mx: 66, my: 30, trava: true },
};
export const META_FINAL = { membros: 32, comunhao: 65, caixa: 12000, obras: true }; // obras: todas as do salão
export const LUZ = { sala: 350, salao: 800 }; // luz, água e internet do mês, sem o som do culto

// ---- equipe ----
// Notas de 1 a 10. Fôlego não pede área: quem tem mais cansa menos.
export const QUALIDADES = { carisma: 'Carisma', canto: 'Cantar', instrumento: 'Tocar', gestao: 'Gestão', ensino: 'Ensino', tecnica: 'Técnica', cuidado: 'Cuidado', folego: 'Fôlego' };
export const NOTA_BOA = 6; // a partir daqui a pessoa combina com a área
// pede: vale a maior nota entre as qualidades da lista
export const AREAS = {
  louvor:   { nome: 'Louvor',        pede: ['canto', 'instrumento'], cor: '#8d5a97', efeito: 'Canta e toca. Com nota 6 ou mais em Tocar, assume um instrumento' },
  recepcao: { nome: 'Recepção',      pede: ['carisma'], cor: '#e2552b', efeito: 'Recebe quem você não conseguir cumprimentar' },
  gestao:   { nome: 'Administração', pede: ['gestao'],  cor: '#30415d', efeito: 'Reduz as contas do mês' },
  cantina:  { nome: 'Cantina',       pede: ['cuidado', 'carisma'], cor: '#c4703a', efeito: 'Limpa as mesas e repõe as caixas da entrada' },
  kids:     { nome: 'Infantil',      pede: ['ensino'],  cor: '#e0a72e', efeito: 'Mais visitantes decidem ficar' },
  lojinha:  { nome: 'Loja',          pede: ['carisma', 'gestao'], cor: '#2f7f8c', efeito: 'Atende na loja da igreja depois do culto e vende mais' },
  midia:    { nome: 'Mídia',         pede: ['tecnica'], cor: '#4c78a8', efeito: 'Som melhor e mais visitantes' },
  social:   { nome: 'Ação social',   pede: ['cuidado'], cor: '#3f8f4c', efeito: 'Confiança sobe toda semana' },
};
export const NOMES = { m: ['Ana', 'Débora', 'Rute', 'Lídia', 'Cida', 'Jussara', 'Marta', 'Priscila', 'Noemi', 'Tainá', 'Sônia', 'Bianca', 'Raquel', 'Ivone', 'Keila'], h: ['João', 'Davi', 'Samuel', 'Natanael', 'Tião', 'Lucas', 'Elias', 'Wesley', 'Jonas', 'Caio', 'Silas', 'Edson', 'Mateus', 'Nilton', 'Renan'] };

// ---- tipos de culto ----
// pesos: quanto cada parte conta na nota. espera: semanas até poder repetir. mensal: uma vez por mês.
// dia: acontece nesse dia, no meio da semana. Usa uma tarefa e não toma o lugar do domingo.
export const CULTOS = {
  celebracao: { nome: 'Culto de celebração', sobre: 'Receber, louvar e pregar.', etapas: ['acolhida', 'louvor', 'mensagem'], temas: 2, pesos: { acolhida: .28, louvor: .32, mensagem: .4 } },
  jovens:     { nome: 'Culto de jovens', dia: 'Sábado', sobre: 'Traz mais visitantes. Pede música animada e cansa mais.', etapas: ['acolhida', 'louvor', 'mensagem'], temas: 1, pesos: { acolhida: .25, louvor: .45, mensagem: .3 }, visitas: 2, cansaco: 4, oferta: .7, espera: 4, musica: 'animada', luz: 'jovem' },
  oracao:     { nome: 'Vigília de oração', dia: 'Sexta', sobre: 'À noite. Vá até quem precisa e ore junto. Fortalece a comunhão.', etapas: ['oracao', 'mensagem'], temas: 1, pesos: { especial: .6, mensagem: .4 }, visitas: -1, comunhao: 4, cansaco: 2, oferta: .7, espera: 4, luz: 'noite' },
  ceia:       { nome: 'Santa Ceia', sobre: 'Sirva o pão e o cálice, de fileira em fileira.', etapas: ['acolhida', 'louvor', 'ceia'], pesos: { acolhida: .2, louvor: .3, especial: .5 }, comunhao: 5, mensal: true, musica: 'calma' },
  batismo:    { nome: 'Culto de batismo', sobre: 'Batize quem decidiu seguir a Jesus.', etapas: ['acolhida', 'batismo', 'louvor'], pesos: { acolhida: .2, louvor: .25, especial: .55 }, visitas: 1, comunhao: 7, confianca: 3, musica: 'hino' },
  casamento:  { nome: 'Casamento', sobre: 'Conduza a cerimônia na ordem certa.', etapas: ['acolhida', 'cerimonia'], pesos: { acolhida: .3, especial: .7 }, visitas: 3, comunhao: 3, confianca: 7, oferta: .6 },
  consagracao: { nome: 'Culto de consagração', sobre: 'Consagre um pastor auxiliar.', etapas: ['acolhida', 'louvor', 'consagra'], pesos: { acolhida: .25, louvor: .3, especial: .45 }, visitas: 1, comunhao: 6, confianca: 6, musica: 'hino' },
};

// notas: em que tempo (batida) cada toque acontece, contando depois da entrada
export const MUSICAS = {
  calma:   { nome: 'Calma', sobre: 'Lenta e fácil', bpm: 70, acordes: [[48, 55, 60, 64], [45, 52, 57, 60], [53, 57, 60, 65], [55, 59, 62, 67]], notas: [0, 2, 4, 6, 8, 10, 12, 14] },
  hino:    { nome: 'Hino', sobre: 'Ritmo firme', bpm: 84, acordes: [[55, 59, 62, 67], [50, 57, 62, 66], [52, 55, 59, 64], [48, 55, 60, 64]], notas: [0, 2, 4, 5, 6, 8, 10, 12, 13, 14, 16, 18] },
  animada: { nome: 'Animada', sobre: 'Rápida, vale mais se acertar', bpm: 108, acordes: [[50, 57, 62, 66], [47, 54, 59, 62], [55, 59, 62, 67], [57, 61, 64, 69]], notas: [0, 2, 3, 4, 6, 8, 10, 11, 12, 14, 16, 18, 19, 20, 22, 24], bonus: .12 },
};

TEMAS.push(
  { caso: 'Uma mãe está exausta cuidando sozinha dos filhos.', op: ['Levem as cargas uns dos outros (Gálatas 6)', 'A queda dos muros (Josué 6)', 'Os gafanhotos (Joel 1)'] },
  { caso: 'O bairro está assustado depois de uma noite de tiroteio.', op: ['Ainda que eu ande pelo vale (Salmo 23)', 'A mulher virtuosa (Provérbios 31)', 'As bodas de Caná (João 2)'] },
  { caso: 'Uma enchente levou os móveis de três famílias.', op: ['Dividir com quem tem necessidade (Atos 2)', 'A torre de Babel (Gênesis 11)', 'Os dons de línguas (1 Coríntios 14)'] },
  { caso: 'Muita gente está desanimada porque ora e não vê resposta.', op: ['Orar sempre e não desanimar (Lucas 18)', 'O tabernáculo (Êxodo 26)', 'A genealogia (Mateus 1)'] },
  { caso: 'É fim de ano e a igreja quer agradecer pelo que viveu.', op: ['Não esqueça nenhum dos benefícios (Salmo 103)', 'As pragas do Egito (Êxodo 7)', 'A traição de Judas (Mateus 26)'] },
  { caso: 'Um irmão se sente inútil por não saber cantar nem pregar.', op: ['Cada um sirva com o dom que recebeu (1 Pedro 4)', 'Davi e Golias (1 Samuel 17)', 'O dilúvio (Gênesis 7)'] },
  { caso: 'A prova da faculdade está chegando e os jovens estão ansiosos.', jovem: true, op: ['Entreguem a ele toda ansiedade (1 Pedro 5)', 'A lei do sábado (Êxodo 20)', 'A viúva de Naim (Lucas 7)'] },
  { caso: 'Uma adolescente se compara com todo mundo nas redes.', jovem: true, op: ['De modo admirável me fizeste (Salmo 139)', 'O muro de Neemias (Neemias 4)', 'A figueira (Marcos 11)'] },
  { caso: 'Um rapaz acha que é novo demais para servir.', jovem: true, op: ['Ninguém despreze a sua juventude (1 Timóteo 4)', 'O rico e Lázaro (Lucas 16)', 'O bezerro de ouro (Êxodo 32)'] },
  { caso: 'A turma está se afastando por causa de amizades ruins.', jovem: true, op: ['Quem anda com sábios será sábio (Provérbios 13)', 'A arca da aliança (Êxodo 25)', 'A cura do cego (João 9)'] },
);

// v: 1 resolve muito bem, .6 dá conta, .2 atrapalha. area: precisa de alguém servindo nela.
export const IMPREVISTOS = [
  { id: 'apito', t: 'O som começou a apitar no meio do culto.', op: [{ t: 'A equipe de mídia resolve', area: 'midia', v: 1, r: 'Em segundos o som voltou limpo.' }, { t: 'Seguir sem microfone', v: .6, r: 'Você falou mais alto e deu certo.' }, { t: 'Parar até consertar', v: .2, r: 'A espera foi longa e o povo se dispersou.' }] },
  { id: 'choro', t: 'Um bebê não para de chorar e a mãe está sem graça.', op: [{ t: 'O infantil acolhe a família', area: 'kids', v: 1, r: 'A mãe respirou aliviada e ficou até o fim.' }, { t: 'Dizer que criança é bem-vinda', v: .7, r: 'Todos sorriram e a mãe relaxou.' }, { t: 'Pedir silêncio', v: .1, r: 'A mãe foi embora envergonhada.' }] },
  { id: 'chuva', t: 'Chuva forte! Abriu uma goteira bem em cima das cadeiras.', op: [{ t: 'Puxar as cadeiras e continuar', v: .8, r: 'Todos se apertaram e riram juntos.' }, { t: 'A administração já tem balde e lona', area: 'gestao', v: 1, r: 'Estava tudo previsto. Ninguém se molhou.' }, { t: 'Encerrar mais cedo', v: .3, r: 'O povo saiu na chuva.' }] },
  { id: 'luz', t: 'Acabou a luz no bairro inteiro.', op: [{ t: 'Cantar só com as vozes', v: .9, r: 'As lanternas dos celulares iluminaram a sala. Foi lindo.' }, { t: 'O louvor puxa um canto sem som', area: 'louvor', v: 1, r: 'A igreja inteira cantou em coro.' }, { t: 'Mandar todos para casa', v: .2, r: 'A luz voltou cinco minutos depois.' }] },
  { id: 'mal', t: 'Um senhor passou mal durante o culto.', op: [{ t: 'Parar, chamar o socorro e amparar', v: .9, r: 'Ele foi atendido a tempo. A família agradeceu.' }, { t: 'A ação social cuida e acompanha', area: 'social', v: 1, r: 'Ele recebeu cuidado e companhia até em casa.' }, { t: 'Continuar sem chamar atenção', v: 0, r: 'As pessoas acharam frio demais.' }] },
  { id: 'cao', t: 'Um cachorro entrou e deitou no altar.', op: [{ t: 'Brincar com a situação e seguir', v: .8, r: 'Todo mundo riu. Ele dormiu a pregação inteira.' }, { t: 'A recepção leva ele para fora', area: 'recepcao', v: 1, r: 'Ganhou água, carinho e um lugar na calçada.' }, { t: 'Expulsar aos gritos', v: .1, r: 'As crianças ficaram tristes.' }] },
  { id: 'timido', t: 'Um homem ficou parado na porta, sem coragem de entrar.', op: [{ t: 'A recepção convida e senta ao lado', area: 'recepcao', v: 1, r: 'Ele entrou, sentou e chorou baixinho.' }, { t: 'Acenar para ele entrar', v: .6, r: 'Ele entrou e ficou no fundo.' }, { t: 'Chamar a atenção dele no microfone', v: .1, r: 'Ele se assustou e foi embora.' }] },
  { id: 'vizinho', t: 'O vizinho veio reclamar do barulho.', op: [{ t: 'Pedir desculpas e baixar o som', v: .9, r: 'Ele agradeceu e aceitou um café.' }, { t: 'A mídia ajusta o volume na hora', area: 'midia', v: 1, r: 'Ficou bom para todos, dentro e fora.' }, { t: 'Aumentar o volume', v: 0, r: 'O bairro inteiro comentou.' }] },
];
export const PEDIDOS = ['Pela saúde da minha mãe', 'Por um emprego', 'Pelo meu casamento', 'Pelo meu filho que se afastou', 'Estou com medo', 'Quero agradecer', 'Pela prova de amanhã', 'Pela minha vizinha doente', 'Por paz em casa', 'Por quem perdeu alguém'];
export const CERIMONIA = ['Entrada da noiva', 'Palavras de boas-vindas', 'Votos do casal', 'Troca das alianças', 'Bênção final'];

// ---- visitas às famílias do bairro: ouvir vale mais do que dar conselho pronto ----
export const VISITAS = [
  { quem: 'Seu Anselmo', fala: 'Desde que me aposentei, a casa ficou quieta demais.', boa: 'Sentar e ouvir as histórias', outra: 'Sugerir um passatempo' },
  { quem: 'Dona Zilda', fala: 'Meu neto começou em um emprego novo. Estou tão ansiosa!', boa: 'Agradecer com ela e orar pelo neto', outra: 'Dizer que não se preocupe' },
  { quem: 'Família Moura', fala: 'O bebê nasceu e ninguém dorme aqui há dias.', boa: 'Oferecer ajuda com o almoço', outra: 'Contar como era no seu tempo' },
  { quem: 'Renato', fala: 'Mudei faz um mês e ainda não conheço ninguém.', boa: 'Apresentar os vizinhos', outra: 'Entregar um folheto e seguir' },
  { quem: 'Dona Iracema', fala: 'A cirurgia foi bem, mas ainda ando devagar.', boa: 'Combinar quem faz as compras dela', outra: 'Desejar melhoras na porta' },
  { quem: 'Cláudia', fala: 'Este ano perdi minha mãe. Tem dia que pesa.', boa: 'Ficar junto, em silêncio, e orar', outra: 'Dizer que o tempo cura' },
];

// a jornada: começa na rua e cresce por projetos. Cada um pede um número de membros.
// amplia: novo tamanho x/z; moderno: nível do visual; estacionamento: 1 terreno, 2 pronto; item: projeto que ocupa lugar na igreja
export const CRESCER = [
  { nome: 'Convidar gente na rua', sobre: 'Saia pela porta e converse com quem passa', rua: 6, membros: 0, preco: 0 },
  { em: 'sala', nome: 'Ampliar a salinha', sobre: 'Derruba a parede dos fundos. Cabem mais cadeiras', membros: 7, preco: 3500, amplia: 1, x: 4, z: 7.2 },
  { nome: 'Loja da igreja', sobre: 'Camisetas, Bíblias e canecas depois do culto', membros: 9, preco: 750, item: 'lojinha' },
  { nome: 'Cantina', sobre: 'Ao lado da igreja. Junta gente e ajuda nas contas', membros: 11, preco: 3200, cantina: true },
  { nome: 'Mudar para o salão', sobre: 'R$ 10.800 de mudança e caução, no Mapa. A ampliação fica na salinha', membros: 15, preco: 10800, muda: true },
  { em: 'salao', nome: 'Paredes e piso modernos', sobre: 'Parede escura, ripas de madeira e piso de cimento', membros: 16, preco: 9000, moderno: 1, conforto: 6 },
  { nome: 'Sala Kids', sobre: 'Espaço seguro para as crianças. Mais famílias ficam', membros: 18, preco: 5000, item: 'kids', grande: true },
  { em: 'salao', nome: 'Ampliar os fundos', sobre: 'O salão fica mais comprido. Cabem mais fileiras', membros: 20, preco: 10000, amplia: 1, x: 5.5, z: 9.2 },
  { em: 'salao', nome: 'Comprar o terreno ao lado', sobre: 'O lote vizinho passa a ser da igreja. Depois vira estacionamento', membros: 21, preco: 10000, estacionamento: 1 },
  { nome: 'Implantar a mídia', sobre: 'Câmera e mesa de transmissão. O culto chega a mais gente', membros: 22, preco: 8300, item: 'midia', grande: true },
  { em: 'salao', nome: 'Luzes de palco', sobre: 'Refletores e fitas de luz na cor da igreja', membros: 24, preco: 6000, moderno: 2, louvor: 6 },
  { em: 'salao', nome: 'Fazer o estacionamento', sobre: 'Piso, vagas pintadas e postes de luz. Mais visitantes vêm', membros: 25, preco: 20000, estacionamento: 2, conforto: 4 },
  { em: 'salao', nome: 'Alargar o salão', sobre: 'Mais largo e mais comprido. O maior espaço até aqui', membros: 26, preco: 22000, amplia: 2, x: 6.5, z: 10.4 },
  { em: 'salao', nome: 'Painel de LED', sobre: 'Ocupa a parede do palco e mostra a sua logo', membros: 29, preco: 20000, moderno: 3, louvor: 8 },
];
