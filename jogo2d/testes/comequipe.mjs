// Partida longa que contrata a equipe assim que abre: o ritmo continua bom e ninguém trava?
import * as S from '../src/sim.js';
import * as L from '../src/lideres.js';
import { partida } from './robo.mjs';
const sem = +process.argv[2] || 1, q = {}; let suja = 0, marcas = []; const r = partida(sem, { limite: 5400, aoPasso(M, t) { const s = M.s; if (M.culto) { if (M.ult !== s.cultos) { M.ult = s.cultos; marcas.push(s.hoje.sujo); } return; } const dia = S.diaN(s), m = Math.round(t / 6) / 10;
  if (!s.faxina && s.caixa > 900 && S.prepararFaxina(M)) q.faxina = `${m} min, dia ${dia}`; if (!s.gerente && s.caixa > 2300 && S.contratarGerente(M)) q.gerente = `${m} min, dia ${dia}`; if (!s.auxiliar && S.escolherAuxiliar(M, 'marcos')) q.auxiliar = `${m} min, dia ${dia}`; if (L.pronto(s) && !q.pronto) q.pronto = `${m} min, dia ${dia}`; } });
console.log(`com equipe ${sem}:`, JSON.stringify(q), '| tudo aberto', (r.t / 60).toFixed(1), 'min | sobra', r.M.s.caixa, '| deve', r.M.s.devendo, '| sujeira por culto', marcas.join(' '));
