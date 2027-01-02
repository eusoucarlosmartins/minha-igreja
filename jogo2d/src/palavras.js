// A Palavra ao longo do dia: a manhã, o fechamento e as conversas depois do culto. Sem tela, testado em Node.
import { VERSOS } from './versos.js';
import { EVENTOS } from './eventos.js';

export const VERSO = Object.fromEntries(VERSOS.map(([ref, texto, fala]) => [ref, [ref, texto, texto, fala]])); // mesmo formato de PALAVRA
export const TOTAL_DA_MANHA = VERSOS.length;
const naOrdem = n => VERSOS[n * 41 % VERSOS.length][0]; // passa por todos antes de repetir
export const manha = s => (s.agenda.fase === 'semluz' ? 'Salmo 27:1' : naOrdem(s.manhas));
export const lidasDeManha = s => Array.from({ length: Math.min(s.manhas, VERSOS.length) }, (_, i) => VERSO[naOrdem(i)]).reverse();

// palavra que fecha o dia, conforme o que aconteceu
const NOITE = ['Salmo 100:4-5', '1 Coríntios 3:7', 'Gálatas 6:9', 'Colossenses 3:23', '1 Tessalonicenses 5:16-18', '1 Coríntios 15:58', 'João 14:27', 'Salmo 133:1', 'Filipenses 1:6', 'Mateus 6:34'];
export function noite(r) {
  if (r.corte) return 'Salmo 46:1'; const ev = r.evento && EVENTOS.find(e => e.nome === r.evento); if (ev) return ev.ref; if (r.mudou < 0) return r.dia % 2 ? 'Gálatas 6:9' : 'Tiago 1:22'; if (r.escuro) return 'João 1:5'; if (r.andamento?.some(o => o[1] <= 0)) return 'Salmo 127:1';
  if (r.sentados && r.sentados >= r.lugares && r.dia % 3 === 0) return 'Salmo 122:1'; if (r.novos && r.dia % 2) return 'Lucas 15:7'; return NOITE[r.dia % NOITE.length];
}
export const BENCAO = ['O SENHOR te abençoe e te guarde.', 'Números 6:24-26'];
// trechos curtos que o povo comenta depois do culto
export const CONVERSA = [
  ['O SENHOR é a minha luz', 'Salmo 27:1'], ['Alegrem-se sempre.', '1 Tessalonicenses 5:16-18'], ['Orem sem cessar.', '1 Tessalonicenses 5:16-18'], ['Nós o amamos, porque ele nos amou primeiro.', '1 João 4:19'], ['O amor é paciente', '1 Coríntios 13:4-7'],
  ['Deus é o nosso refúgio', 'Salmo 46:1'], ['Alegrem-se no Senhor sempre!', 'Filipenses 4:4'], ['Posso todas as coisas por meio de Cristo', 'Filipenses 4:13'], ['Eu sou a luz do mundo.', 'João 8:12'], ['Vocês são a luz do mundo.', 'Mateus 5:14'],
  ['Entregue o seu caminho ao SENHOR', 'Salmo 37:5'], ['provem e vejam que o SENHOR é bom', 'Salmo 34:8'], ['Elas se renovam a cada manhã.', 'Lamentações 3:22-23'], ['A minha paz lhes dou', 'João 14:27'], ['Eu venci o mundo.', 'João 16:33'], ['Não nos cansemos de fazer o bem', 'Gálatas 6:9'],
];
