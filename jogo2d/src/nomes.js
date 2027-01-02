// Cada bairro tem a própria equipe: as mesmas funções, com outras pessoas. Aqui ficam os nomes delas.
const M = 'Cida Marta Rute Keila Sara Débora Priscila Elisa Lia Noemi Alice Vera Míriam Raquel Lídia Helena Nair Ester'.split(' ');
const H = 'Jonas Tião Beto Mateus Samuel Nando Renan Igor Davi Hugo Caio Otávio Simão Edson Tales André Marcos'.split(' ');
const OUTROS = {
  praia: ['Marina Sônia Rosa Talita Joana Bruna Camila Isabel Bia Yasmin Clara Dora Luana Graça Lúcia Regina Zefa Ana'.split(' '), 'Pedro Zeca Jair Lucas Ivan Murilo Breno Theo Gael Otto Ravi Nelson Cláudio Wilson Enzo Tiago Rubens'.split(' ')],
  centro: ['Sílvia Neide Carmem Jéssica Paula Letícia Amanda Cecília Nina Tereza Irene Olga Fátima Celina Mônica Sandra Dalva Judite'.split(' '), 'Fábio Chico Gilson Daniel Sérgio Vitor Leandro Bento Rafael Artur Danilo Álvaro Moacir Heitor Cauã Felipe Joel'.split(' ')],
  serra: ['Inês Lurdes Zilda Rebeca Eunice Viviane Carina Estela Maya Luzia Helga Norma Adélia Berta Anita Eliane Jurema Marli'.split(' '), 'Elias Dirceu Valdir Josué Abel Jorge Alan Vicente Noel Bruno Ciro Arno Gustavo Osmar Iuri Paulo Natan'.split(' ')],
};
const ORDEM = ['inicio', 'praia', 'centro', 'serra'], BASE = new RegExp(`(?<![\\p{L}]|\\d )(${[...M, ...H].join('|')})(?![\\p{L}]| \\d)`, 'gu');
const onde = s => s?.rede?.atual || 'inicio';
const troca = (b, n) => { const o = OUTROS[b]; if (!o) return n; const i = M.indexOf(n), j = H.indexOf(n); return i >= 0 ? o[0][i] : j >= 0 ? o[1][j] : n; };
// o nome que a pessoa daquela função tem no bairro de agora, sozinho ou dentro de uma frase
export const nomeEm = (b, x) => (OUTROS[b] ? x.replace(BASE, n => troca(b, n)) : x);
export const local = (s, x) => nomeEm(onde(s), x);
// a mesma função em outro bairro é outra pessoa: outro rosto também
export const pessoaLocal = (s, p) => { const b = onde(s); return b === 'inicio' ? p : { ...p, nome: troca(b, p.nome), semente: p.semente + 7000 * ORDEM.indexOf(b) }; };
export const bairrosComNomes = Object.keys(OUTROS), todos = () => [M, H, ...Object.values(OUTROS).flat()];
