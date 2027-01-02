// Rede de igrejas: abrir outra igreja em um bairro novo, ir de uma para a outra e cuidar das que ficaram com um pastor. Sem tela, testado em Node.
import { novoJogo, diaN } from './sim.js';
import * as L from './lideres.js';
import { nomeEm } from './nomes.js';
export const ABRIR = { preco: 15000, leva: 1500, depois: 'ampliar3' }; // aluguel e reforma do salão novo; o que vai no caixa para começar
export const VISITA = { dias: 6, perde: 6, minimo: 20, ganha: 25 }; // sem visita por mais de seis dias, a confiança cai um pouco por dia
export const PARTE = .15; // do que sobra na igreja que ficou com o pastor, a parte que vem para a igreja onde você está
export const BISPO = 3, COMECA = 4; // você já sabe convidar, receber e pregar: as missões começam pelo primeiro banco
// cada bairro tem um jeito. gente = quem passa na rua; fica = chance de quem visita voltar; aluguel = vezes o valor normal
export const BAIRROS = {
  inicio: { nome: 'Vila Nova', sobre: 'Onde tudo começou.', gente: 1, fica: 1, aluguel: 1 },
  praia: { nome: 'Praia', sobre: 'Muita gente passa, mas muitos estão só de visita.', gente: 1.5, fica: .75, aluguel: 1.2 },
  centro: { nome: 'Centro', sobre: 'Gente de toda parte e aluguel mais caro.', gente: 1.3, fica: 1, aluguel: 1.7 },
  serra: { nome: 'Serra', sobre: 'Passa pouca gente, mas quem chega costuma ficar.', gente: .7, fica: 1.3, aluguel: .8 },
};
// o que é da pessoa e vai junto para qualquer igreja; todo o resto é de cada igreja
export const JUNTO = ['v', 'igreja', 'ap', 'talentos', 'aprendidas', 'palavras', 'vistos', 'cantadas', 'roupas', 'lidas', 'manhas', 'tempo', 'som', 'voz', 'visto', 'logo', 'marca', 'rede'];
const separa = s => Object.fromEntries(Object.entries(s).filter(([k]) => !JUNTO.includes(k)));
export const nova = () => ({ atual: 'inicio', outras: {} });
export const bairro = s => BAIRROS[s.rede?.atual] || BAIRROS.inicio;
export const quantas = s => 1 + Object.keys(s.rede.outras).length;
// bispo é quem tem três igrejas de pé, cada uma com o seu pastor; salão vazio não conta
const semPastor = s => Object.values(s.rede.outras).some(o => !L.pronto(o));
export const comPastor = s => +L.pronto(s) + Object.values(s.rede.outras).filter(o => L.pronto(o)).length;
export const titulo = s => (comPastor(s) >= BISPO ? 'bispo' : 'pastor');
export const livres = s => Object.keys(BAIRROS).filter(k => k !== s.rede.atual && !s.rede.outras[k]);
const foraDeHora = s => !!s.agenda && s.agenda.fase !== 'convidar';
// amanha: decide o aviso da manhã, quando a conta da noite ainda não foi paga
export function podeAbrir(s, amanha) { if (!livres(s).length) return 'todas'; if (!s.compras.includes(ABRIR.depois)) return 'ampliar'; if (!L.pronto(s)) return 'pastor'; if (semPastor(s)) return 'outras'; if (s.corte || (s.devendo && !amanha)) return 'contas'; if (foraDeHora(s)) return 'culto'; return s.caixa - (amanha ? s.devendo : 0) < ABRIR.preco + ABRIR.leva ? 'caixa' : ''; }
// guarda a igreja de agora e coloca outra no lugar, no mesmo objeto, para a tela não perder a ligação
function trocaPor(s, id, d) { const r = s.rede; r.outras[r.atual] = { ...separa(s), longe: 0, caiu: 0, rende: rende(s), mandou: 0 }; for (const k of Object.keys(s)) if (!JUNTO.includes(k)) delete s[k]; const b = separa(novoJogo()); Object.assign(s, b, d); delete s.longe; delete s.rende; delete s.mandou; delete s.caiu; delete r.outras[id]; r.atual = id; return s; }
// quanto sobra por dia na igreja que fica, pela média do que aconteceu nos últimos dias em que você estava nela
export const rende = s => Math.max(0, Math.round(s.membros * 22 + (s.maiorCulto || 0) * 6));
export function abrirIgreja(s, id) { if (podeAbrir(s) || !livres(s).includes(id)) return false; s.caixa -= ABRIR.preco + ABRIR.leva; if (s.hoje) s.hoje.obras = (s.hoje.obras || 0) + ABRIR.preco + ABRIR.leva; const dia = diaN(s); trocaPor(s, id, { caixa: ABRIR.leva, social: 0, missao: COMECA }); s.rede.desde = { ...s.rede.desde, [id]: dia }; return true; }
// dá para visitar antes do culto, com as contas em dia. Visitar devolve só a confiança que caiu pela sua falta.
// No mesmo dia, cada igreja continua de onde parou
export const podeIr = (s, id) => (!s.rede.outras[id] ? 'nao' : s.devendo || s.corte ? 'contas' : foraDeHora(s) ? 'culto' : '');
export function visitar(s, id) { if (podeIr(s, id)) return false; const d = { ...s.rede.outras[id] }; d.confianca = Math.min(100, d.confianca + Math.min(VISITA.ganha, d.caiu || 0)); d.social = Math.max(d.social, d.cultos + d.parados - 1); trocaPor(s, id, d); return true; }
// um dia passou: cada igreja distante faz o culto dela, manda uma parte e sente falta de você
export function diaDasOutras(s) {
  const l = []; let total = 0; for (const [id, o] of Object.entries(s.rede.outras)) {
    if (!L.pronto(o)) { o.mandou = 0; continue; } // sem pastor, ela só espera você voltar: nada anda e nada se perde
    o.longe++; o.cultos++; o.agenda = null; for (const b of Object.values(o.obras || {})) b.falta = Math.max(0, b.falta - 1); // as obras de lá também andam
     const cuidado = o.auxiliar ? L.CHAMADOS.find(c => c.id === o.auxiliar.id)?.cuidado || 5 : 5; if (o.longe > VISITA.dias + Math.floor(cuidado / 3)) { const c = Math.min(o.confianca, Math.max(VISITA.minimo, o.confianca - VISITA.perde)); o.caiu = (o.caiu || 0) + o.confianca - c; o.confianca = c; }
    const sobra = Math.round(o.rende * o.confianca / 100), v = Math.round(sobra * PARTE); o.caixa += sobra - v; o.mandou = v; total += v; l.push({ id, pastor: pastorDe(id, o), nome: BAIRROS[id].nome, mandou: v, confianca: o.confianca, longe: o.longe });
  }
  s.caixa += total; return { total, l };
}
const pastorDe = (id, o) => { const c = !L.pronto(o) ? null : L.CHAMADOS.find(c => c.id === o.auxiliar?.id); return c ? `${c.mulher ? 'Pastora' : 'Pastor'} ${nomeEm(id, c.nome)}` : ''; };
// como estão as outras igrejas, para mostrar no computador
export const lista = s => Object.entries(s.rede.outras).map(([id, o]) => ({ id, nome: BAIRROS[id].nome, pastor: pastorDe(id, o), confianca: Math.round(o.confianca), membros: o.membros, longe: o.longe, mandou: o.mandou || 0 }));
export function confere(s) { const r = s.rede; if (!r || typeof r !== 'object' || !BAIRROS[r.atual] || !r.outras || typeof r.outras !== 'object') { s.rede = nova(); return; } for (const k of Object.keys(r.outras)) if (!BAIRROS[k] || k === r.atual || !(r.outras[k]?.confianca >= 0) || !Array.isArray(r.outras[k].compras)) delete r.outras[k]; }
