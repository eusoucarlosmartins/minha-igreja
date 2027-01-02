// Ritmo da igreja nova: começa pequena, com a primeira mandando a parte dela. Mede até todas as salas abrirem.
import * as S from '../src/sim.js';
import * as R from '../src/rede.js';
import { COMPRAS } from '../src/dados.js';
import { partida } from './robo.mjs';
const b = process.argv[2] || 'praia', sem = +process.argv[3] || 1, s = Object.assign(S.novoJogo(), { compras: Object.keys(COMPRAS), membros: 80, maiorCulto: 58, cultos: 60, social: 60, caixa: 20000, missao: 40, auxiliar: { id: 'marcos', preparo: 3, dia: 1, cultos: 8, dirigiu: -9 } });
if (!R.abrirIgreja(s, b)) throw new Error(R.podeAbrir(s));
let d = -1; const l = [], r = partida(sem, { jogo: s, limite: 5400, aoPasso(M) { if (M.s.cultos !== d) { d = M.s.cultos; if (d % 4 === 0) l.push(`${d}:R$${Math.round(M.s.caixa)}/${M.s.membros}p/${M.s.confianca}%`); } } });
console.log(`${b} ${sem}: tudo aberto em ${(r.t / 60).toFixed(1)} min, ${r.M.s.cultos} cultos, deve ${r.M.s.devendo} | ${l.join(' ')} | a outra`, JSON.stringify(R.lista(s)[0]));
