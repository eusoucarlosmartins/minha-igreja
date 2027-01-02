// Junta tudo: dedo, regras (sim.js), desenho (desenho/tela.js), som e as telas de culto, roupas e menu.
import { PALAVRA, slug } from '../../jogo/src/palavra.js';
import { CANCOES } from '../../jogo/src/cancoes.js';
import { TEMAS } from '../../jogo/src/dados.js';
import * as Som from '../../jogo/src/som.js';
import * as MARCA from '../../jogo/src/marca.js';
import { TOTAL, refs, aprendidas } from '../../jogo/src/talentos.js';
import * as P from './mapa.js';
import { CHAVE, COMPRAS, AJUDANTES, PELES, CABELOS, CORES_CABELO, ROUPAS, BONES, TAREFAS, CUSTO, CAIXA, DEPOSITO, PADRAO, MIN_CULTO } from './dados.js';
import * as S from './sim.js';
import * as K from './culto.js';
import * as TL from './desenho/tela.js';
import { desenhar, aparenciaDoHeroi, marcaDaIgreja } from './desenho/pessoa.js';
import { esquecer, disco, pinta, bola, texto, T } from './desenho/tinta.js';

const VERSAO = typeof __VERSAO__ === 'undefined' ? 'teste' : __VERSAO__, $ = id => document.getElementById(id), cv = $('tela'), g = cv.getContext('2d', { alpha: false }), real = TL.real, esc = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
let s = null, M = null, t = 0, antes = 0, folhaAberta = '', F = {}, rascunho = null;
const ui = { ap: null, transito: [], topo: 112, base: 20, animo: .6, ritmo: 5, dePe: false, orando: false, telao: '', corta: true, semSeta: false, modo: null, balao: null };

// ---------- salvar ----------
const ler = () => { try { return localStorage.getItem(CHAVE); } catch { return null; } };
let etapa = null; // etapa da jornada vencida, à espera de mostrar o trecho da Bíblia
let novaObra = null; // o chão é repintado uma vez só, mesmo com várias obras no mesmo instante
function salvar() { if (!s) return; s.visto = Date.now(); try { localStorage.setItem(CHAVE, JSON.stringify(s)); } catch { /* sem espaço ou navegação privada */ } }
addEventListener('pagehide', salvar); document.addEventListener('visibilitychange', () => { if (document.hidden) { salvar(); Som.silencio(); } else if (M && !M.culto) voltou(); antes = 0; });

// ---------- dedo e teclado ----------
const dedo = { id: null, x0: 0, y0: 0, x: 0, y: 0 }, tecla = {}, RAIO = 46;
cv.addEventListener('pointerdown', e => { Som.acordar(); if (M?.culto) { if (louvando) bater(); return; } if (!M || folhaAberta) return; if (dedo.id !== null) return; dedo.id = e.pointerId; dedo.x0 = dedo.x = e.clientX; dedo.y0 = dedo.y = e.clientY; try { cv.setPointerCapture(e.pointerId); } catch { /* ponteiro já solto */ } });
cv.addEventListener('pointermove', e => { if (e.pointerId !== dedo.id) return; dedo.x = e.clientX; dedo.y = e.clientY; const dx = dedo.x - dedo.x0, dy = dedo.y - dedo.y0, d = Math.hypot(dx, dy); if (d > RAIO) { dedo.x0 += dx / d * (d - RAIO); dedo.y0 += dy / d * (d - RAIO); } const m = $('manche'); m.hidden = d < 6 && m.hidden; m.style.left = dedo.x0 + 'px'; m.style.top = dedo.y0 + 'px'; m.firstElementChild.style.transform = `translate(${dedo.x - dedo.x0}px,${dedo.y - dedo.y0}px)`; });
const solta = e => { if (!e || e.pointerId === dedo.id) { dedo.id = null; dedo.x = dedo.x0; dedo.y = dedo.y0; $('manche').hidden = true; } }; for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) cv.addEventListener(n, solta);
const MAPA = { KeyW: 'c', ArrowUp: 'c', KeyS: 'b', ArrowDown: 'b', KeyA: 'e', ArrowLeft: 'e', KeyD: 'd', ArrowRight: 'd' };
addEventListener('keydown', e => { if (e.target.tagName === 'INPUT') return; if (MAPA[e.code]) { tecla[MAPA[e.code]] = 1; e.preventDefault(); } if (e.code === 'Space' && louvando) { e.preventDefault(); if (!e.repeat) bater(); } if (e.code === 'Escape' && ['armario', 'palavras', 'menu'].includes(folhaAberta)) fechar(); });
addEventListener('keyup', e => { if (MAPA[e.code]) tecla[MAPA[e.code]] = 0; }); addEventListener('blur', () => { for (const k in tecla) tecla[k] = 0; solta(); });
for (const n of ['gesturestart', 'dblclick', 'contextmenu']) document.addEventListener(n, e => e.preventDefault(), { passive: false });
document.addEventListener('touchmove', e => { if (!e.target.closest?.('#folha')) e.preventDefault(); }, { passive: false });
function direcao(dt) { if (folhaAberta || !M) return { x: 0, y: 0 }; if (ui.robo) return ui.robo(dt); if (dedo.id !== null) return { x: (dedo.x - dedo.x0) / RAIO, y: (dedo.y - dedo.y0) / RAIO }; return { x: (tecla.d || 0) - (tecla.e || 0), y: (tecla.b || 0) - (tecla.c || 0) }; }

// ---------- telas ----------
const folha = (n, html) => { folhaAberta = n; solta(); const f = $('folha'); f.innerHTML = html; f.hidden = false; f.scrollTop = 0; f.style.animation = 'none'; void f.offsetWidth; f.style.animation = ''; $('lado').hidden = true; medirUi(); };
function fechar() { folhaAberta = ''; $('folha').hidden = true; $('lado').hidden = !!M?.culto; medirUi(); }
const topo = (tt, x = true) => `<div class="topo"><h2>${tt}</h2>${x ? '<button class="leve" data-f="fechar">Fechar</button>' : ''}</div>`;
F.fechar = () => { Som.silencio(); fechar(); };
document.addEventListener('click', e => { const b = e.target.closest('[data-f]'); if (!b || b.disabled) return; Som.acordar(); F[b.dataset.f]?.(b.dataset.v, b); });
let avisoT = 0; function aviso(x) { const a = $('aviso'); a.textContent = x; a.style.top = ui.topo + 6 + 'px'; a.classList.add('on'); clearTimeout(avisoT); avisoT = setTimeout(() => a.classList.remove('on'), 2600); }
function medirUi() { const a = $('topo').hidden ? 0 : $('topo').offsetHeight + 8, b = !$('louvor').hidden ? $('louvor').offsetHeight : folhaAberta ? $('folha').offsetHeight : 20; ui.topo = a + 8; ui.base = b; }

// ---------- topo ----------
let vis = { caixa: -1 }, pisca = 0;
function topoDaTela() {
  const c = Math.round(s.caixa); if (vis.caixa !== c) { const dif = c - vis.caixa; vis.caixa = vis.caixa < 0 || Math.abs(dif) < 3 ? c : vis.caixa + Math.trunc(dif * .22) + Math.sign(dif); $('caixa').textContent = real(vis.caixa); } if (vis.m !== s.membros) { vis.m = s.membros; $('membros').textContent = s.membros; } if (vis.ta !== s.talentos) { vis.ta = s.talentos; $('talentos').textContent = s.talentos; }
  const d = S.agenda(M), di = d.hora + d.t + d.n; if (vis.di !== di) { vis.di = di; $('dHora').textContent = d.hora; $('dTexto').textContent = d.t; $('dGente').textContent = d.n; $('dia').classList.toggle('pronto', S.podeCulto(M) === ''); } $('dBarra').style.width = Math.min(100, d.k * 100) + '%';
  const q = d.fase === 'convidar' && s.cultos ? s.agenda.tarefas || [] : [], ti = q.map(q => q.id + Math.floor(q.v) + +!!q.feita).join() + M.fazendo; if (vis.ti !== ti) { vis.ti = ti; $('tarefas').hidden = !q.length; $('tarefas').innerHTML = q.map(q => `<li class="${q.feita ? 'feita' : M.fazendo === q.id ? 'agora' : ''}">${q.feita ? '✓ ' + TAREFAS[q.id].feito : TAREFAS[q.id].nome + (['convites', 'cantina', 'loja'].includes(q.id) ? ` ${Math.floor(q.v)}/${q.meta}` : '')}</li>`).join(''); medirUi(); }
  if (pisca > 0) return; const m = S.missao(M), id = m ? s.missao + '.' + m.v + '.' + m.falta : 'fim'; if (vis.mi === id) return; vis.mi = id; $('missao').hidden = !m; if (!m) return; const p = m.k ? COMPRAS[m.k].preco : 0; $('mTexto').textContent = m.t; $('mBarra').style.width = (m.k ? 100 * (1 - m.falta / p) : 100 * m.v / m.de) + '%'; $('mConta').textContent = m.k ? (m.falta ? `Faltam ${real(m.falta)}` : 'Já dá! Pare em cima da placa') : `${m.v} de ${m.de}`; $('mPremio').innerHTML = `<small>Prêmio</small>${real(m.premio)}`; medirUi();
}
const pular = id => { const e = $(id).closest('.ficha'); e.classList.remove('pula'); void e.offsetWidth; e.classList.add('pula'); };

// ---------- o que aconteceu na igreja ----------
let moedaT = 0, comprasT = 0;
const EV = {
  convidou(e) { Som.fx.toque(); TL.efeito({ tipo: 'sobe', im: 'coracao', x: e.x, y: e.y - 70, d: 1 }); }, recusou() {},
  recebeu(e) { Som.fx.porta(); for (let i = 0; i < 3; i++) TL.efeito({ tipo: 'sobe', im: 'coracao', x: e.x - 14 + i * 14, y: e.y - 62, d: .9, t: -i * .1 }); }, sentou() {},
  nota(e) { TL.efeito({ tipo: 'voa', x: e.x, y: e.y - 10, d: .34 }); if (t - moedaT > .07) { moedaT = t; Som.fx.moeda(); } pular('caixa'); }, recolheu() {}, entregou() {},
  paga(e) { TL.efeito({ tipo: 'voa', x: M.heroi.x, y: M.heroi.y - 30, para: e, d: .3 }); if (t - comprasT > .1) { comprasT = t; Som.fx.passo(0); } },
  vendeu(e) { TL.efeito({ tipo: 'texto', tx: '+' + real(e.v), x: e.x, y: e.y - 74, tam: 14, d: .9 }); }, pegou() { Som.fx.caixa(); },
  computador() { computador(); }, contaAtrasada() { aviso('Há contas atrasadas. Pague no computador do escritório.'); },
  tarefa(e) { Som.fx.bom(); TL.confete(e.x, e.y - 40, 12); if (e.mais) aviso(`${TAREFAS[e.id].feito}: mais ${e.mais} ${e.mais > 1 ? 'pessoas vêm' : 'pessoa vem'} hoje`); },
  preparado(e) { TL.efeito({ tipo: 'sobe', im: 'talento', x: e.x, y: e.y - 60, d: 1.4 }); pular('talentos'); setTimeout(() => aviso('Tudo pronto para as 20h! Você ganhou 1 talento.'), 1500); }, repos() { Som.fx.toque(); },
  arrumou(e) { TL.efeito({ tipo: 'voa', im: 'biblia', x: e.x, y: e.y, d: .35 }); Som.fx.toque(); if (e.fim) { Som.fx.bom(); TL.efeito({ tipo: 'sobe', im: 'talento', x: e.x, y: e.y - 60, d: 1.3 }); aviso('Salão arrumado. Servir vale 1 talento.'); pular('talentos'); } },
  comprou(e) { novaObra = e.k; Som.fx.festa(); const sala = COMPRAS[e.k].tipo === 'sala', q = { cantina: [-394, 100], loja: [394, 100], kids: [-394, -270], midia: [140, 190], estac: [330, 410] }[e.k] || [e.x, e.y]; TL.poeira(q[0], q[1], sala ? 22 : 12); TL.confete(e.x, e.y - 30, sala ? 60 : 24); if (AJUDANTES[e.k]) aviso(`${AJUDANTES[e.k].nome} agora serve com você.`); else if (e.k === 'musica') aviso('Davi no teclado e Lia no violão. Nasce a banda!'); else if (e.k === 'bateria') aviso('Caio agora toca bateria.'); else if (e.k === 'midia') aviso('Agora o culto aparece nas telas.'); else if (e.k === 'coral') aviso('O coral agora canta no louvor.'); else if (COMPRAS[e.k].tipo === 'obra') { aviso('A igreja cresceu! Cabem mais 4 bancos.'); TL.confete(0, e.y - 60, 60); } else if (sala) aviso(`${COMPRAS[e.k].nome}: portas abertas!`); salvar(); },
  missao(m) { pisca = 1; const q = $('missao'); q.classList.remove('feita'); void q.offsetWidth; q.classList.add('feita'); $('mTexto').textContent = 'Missão cumprida!'; $('mBarra').style.width = '100%'; $('mConta').textContent = ''; Som.fx.bom(); for (let i = 0; i < 5; i++) TL.efeito({ tipo: 'texto', tx: i ? '' : '+' + real(m.premio), x: M.heroi.x, y: M.heroi.y - 84, tam: 19, d: 1.3, cor: '#ffe08a' }); pular('caixa'); if (m.etapa) etapa = m; },
  festa() { setTimeout(() => { for (let i = 0; i < 4; i++) setTimeout(() => TL.confete(-120 + i * 80, 380, 40), i * 250); Som.fx.festa(); folha('festa', topo('Casa cheia!', false) + `<p>A ${esc(s.igreja)} encheu. Todas as salas estão abertas, e a equipe serve com alegria.</p><p class="sub">Agora dá para ampliar a igreja: o palco vai para trás e cabem mais bancos. São três ampliações, até 60 lugares.</p><div class="botoes"><button class="forte grande" data-f="fechar">Continuar</button></div>`); }, 900); },
  fase(e) { if (e.fase === 'convidar') return; aviso({ chegada: M.tem.has('recepcao') ? '19h: portas abertas. A Cida recebe o povo.' : '19h: portas abertas. Receba o povo na porta!', pronto: 'O povo está sentado. Suba ao púlpito!', depois: M.tem.has('cantina') ? 'Culto encerrado. A cantina está aberta!' : 'Culto encerrado. Até amanhã!' }[e.fase]); if (e.fase === 'chegada' || e.fase === 'pronto') Som.fx.porta(); salvar(); },
  fechamento(r) { fechamento(r); },
  culto() {}, fimCulto() {},
};

// ---------- louvor ----------
let louvando = null; $('louvor').addEventListener('pointerdown', e => { if (e.target.closest('button')) return; e.preventDefault(); Som.acordar(); bater(); }); // o painel inteiro vale como toque
const pv = $('pista'), pg = pv.getContext('2d');
async function comecar() {
  if (!S.comecarCulto(M)) return; solta(); const c = M.culto, can = CANCOES[c.cancao]; Object.assign(ui, { telao: can.nome, dePe: true, orando: false, animo: .3, ritmo: 60 / can.bpm > .7 ? 3 : 5 }); $('lado').hidden = true; $('topo').hidden = true; $('louvor').hidden = false; $('verso').textContent = `“${can.nome}”`; $('ritmo').textContent = 'Toque quando a nota chegar ao círculo'; const a = $('auto'); a.hidden = !M.tem.has('louvor'); a.textContent = 'A Keila dirige'; medirUi();
  const d = await Promise.race([Som.baixar('musicas/' + c.cancao + '.mp3'), new Promise(r => setTimeout(r, 6000, null))]); if (M.culto !== c) return; const atraso = d ? Som.tocarDisco(d) : .1; louvando = { c, t0: performance.now() / 1000 + atraso, auto: false, acertos: 0, brilho: 0, tem: !!d };
}
F.auto = () => { if (!louvando) return; louvando.auto = true; $('auto').hidden = true; $('ritmo').textContent = 'A Keila dirige o louvor. Aproveite!'; };
function bater() { const l = louvando; if (!l || l.auto) return; const n = K.tocar(l.c.notas, performance.now() / 1000 - l.t0); if (n) acertou(n); else { l.brilho = -.3; if (!l.tem) Som.fx.toque(); } }
function acertou(n) { const l = louvando; l.acertos++; l.brilho = 1; if (!l.tem) Som.fx.toque(); if (!l.auto) $('ritmo').textContent = n.nota === 1 ? 'Perfeito!' : 'Bom!'; ui.animo = Math.min(1, ui.animo + .07); const h = S.sentados(M), p = h[Math.floor(Math.random() * h.length)]; TL.efeito({ tipo: 'sobe', im: 'musica', x: M.heroi.x - 50 + Math.random() * 100, y: M.heroi.y - 50, d: 1.2 }); if (p) TL.efeito({ tipo: 'sobe', im: Math.random() < .5 ? 'coracao' : 'musica', x: p.x, y: p.y - 62, d: 1.1 }); }
function pista(dt) {
  const l = louvando, w = pv.clientWidth, h = pv.clientHeight, d = Math.min(devicePixelRatio || 1, 2); if (pv.width !== Math.round(w * d)) { pv.width = Math.round(w * d); pv.height = Math.round(h * d); } pg.setTransform(d, 0, 0, d, 0, 0); pg.fillStyle = '#06211f'; pg.fillRect(0, 0, w, h); const cx = 66, cy = h / 2, v = Math.min(150, w / 2.4); pg.strokeStyle = '#1d5a51'; pg.lineWidth = 3; pg.beginPath(); pg.moveTo(0, cy); pg.lineTo(w, cy); pg.stroke();
  const tt = l ? performance.now() / 1000 - l.t0 : -9; if (l) { l.brilho *= Math.exp(-dt * 7); if (l.auto) for (const n of l.c.notas) if (!n.feito && tt >= n.t) { n.feito = true; n.nota = .8; acertou(n); } }
  const br = l ? Math.max(0, l.brilho) : 0; disco(pg, cx, cy, 30 + br * 9, 30 + br * 9, br > .05 ? `rgba(246,198,80,${br * .7})` : '#0e3f3b', 0); pg.strokeStyle = '#f6c650'; pg.lineWidth = 5; bola(pg, cx, cy, 30, 30); pg.stroke(); if (l) for (const n of l.c.notas) { const x = cx + (n.t - tt) * v; if (x < -30 || x > w + 30) continue; if (n.feito) continue; pg.globalAlpha = n.t < tt - .2 ? .25 : 1; disco(pg, x, cy, 19, 19, '#e8622c', 2.6); pg.strokeStyle = '#fff3d9'; pg.lineWidth = 2.8; pg.beginPath(); pg.moveTo(x + 4, cy + 4); pg.lineTo(x + 4, cy - 9); pg.lineTo(x + 9, cy - 6); pg.stroke(); pg.fillStyle = '#fff3d9'; bola(pg, x, cy + 5, 4.6, 3.8); pg.fill(); pg.globalAlpha = 1; } else texto(pg, 'Preparem-se…', w / 2 + 30, cy, 20, '#fff3d9');
  if (l && tt > 0) { const x = K.verso(l.c.cancao, tt); if (x && $('verso').textContent !== x) $('verso').textContent = x; if (tt > K.LOUVOR + .6) { louvando = null; Som.calar(); S.fimDoLouvor(M); mensagem(); } }
}

// ---------- fechamento do dia ----------
function fechamento(r) {
  const li = l => `<div class="res">${l.filter(x => x[1]).map(([a, b, c]) => `<span>${a}</span><b${c ? ` class="${c}"` : ''}>${b}</b>`).join('')}</div>`, dif = (a, b, f = x => x) => (r.antes && a !== b ? ` <small>${a > b ? 'Mais' : 'Menos'} ${f(Math.abs(a - b))} que ontem</small>` : '');
  Som.fx.festa(); folha('fechamento', topo(`Fim do dia ${r.dia}`, false) + `<div class="placar"><div><b>${r.passaram}</b>pessoas passaram pela igreja${dif(r.passaram, r.antes?.passaram)}</div><div><b>${real(r.receitas)}</b>de receitas${dif(r.receitas, r.antes?.receitas, real)}</div></div>`
    + `<h3>Pessoas</h3>${li([['No culto', `${r.sentados} de ${r.lugares} lugares`], ['Da igreja', String(r.membros)], ['Visitantes', String(Math.max(0, r.sentados - r.membros))], ['Você convidou', r.convidados && String(r.convidados)], ['Decidiram ficar', r.novos && '+' + r.novos], ['Membros agora', String(r.igreja)]])}`
    + `<h3>Receitas e gastos</h3>${li([['Dízimos', r.dizimos && real(r.dizimos)], ['Ofertas', r.ofertas && real(r.ofertas)], ['Cantina', r.cantina && real(r.cantina)], ['Lojinha', r.loja && real(r.loja)], ['Obras e compras', r.obras && '−' + real(r.obras)], ['Reposição', r.reposicao && '−' + real(r.reposicao)], ['Contas pagas', r.contas && '−' + real(r.contas)], ['Saldo do dia', (r.saldo < 0 ? '−' : '') + real(Math.abs(r.saldo))]])}`
    + (r.aluguel ? `<h3>Contas que chegaram</h3>${li([['Aluguel', real(r.aluguel)], ['Luz e água', real(r.luz)], ['Som e instrumentos', r.manutencao && real(r.manutencao)], ['A pagar no computador', real(r.devendo)]])}` : '')
    + (r.palavras || r.talentos ? `<h3>Palavra</h3>${li([['Palavras novas', r.palavras && '+' + r.palavras], ['Talentos', r.talentos && '+' + r.talentos, 'ouro']])}` : '') + '<div class="botoes"><button class="forte grande" data-f="novoDia">Próximo dia</button></div>'); salvar();
}
// ---------- computador do escritório ----------
function computador() {
  const nome = { cantina: ['Cantina', 'cafés e bolos'], loja: ['Lojinha', 'produtos'] }, linha = f => { const v = CUSTO[f] * CAIXA, cheio = s.dep[f] + CAIXA > DEPOSITO; return `<div class="pc"><div><b>${nome[f][0]}</b><small>${s.dep[f]} ${nome[f][1]} guardados</small></div><button class="forte" data-f="repor" data-v="${f}" ${cheio || s.caixa < v ? 'disabled' : ''}>${cheio ? 'Cheio' : `+${CAIXA} por ${real(v)}`}</button></div>`; }, tem = ['cantina', 'loja'].filter(f => M.tem.has(f));
  folha('computador', topo('Computador do escritório') + `<h3>Contas</h3><div class="pc"><div><b>${s.devendo ? real(s.devendo) + ' a pagar' : 'Tudo em dia'}</b><small>${s.devendo ? 'Aluguel, luz, água e som' : S.contaDeHoje(M) ? `A conta de hoje será de ${real(S.contaDeHoje(M))}` : 'As primeiras contas chegam no segundo dia'}</small></div>${s.devendo ? `<button class="forte" data-f="pagar" ${s.caixa ? '' : 'disabled'}>${s.caixa < s.devendo ? 'Pagar ' + real(s.caixa) : 'Pagar'}</button>` : ''}</div><h3>Reposição</h3>${tem.length ? tem.map(linha).join('') : '<p>A reposição aparece aqui quando a cantina abrir.</p>'}`);
}
F.pagar = () => { if (S.pagarContas(M)) Som.fx.caixa(); salvar(); computador(); }; F.repor = v => { if (!S.comprarReposicao(M, v)) Som.fx.caixa(); salvar(); computador(); };
F.novoDia = () => { fechar(); aviso('Novo dia. Prepare o culto das 20h!'); };

// ---------- mensagem ----------
const ARQ = x => `voz/${slug(PALAVRA[x][0])}-${s.ap.mulher ? 'm' : 'h'}.mp3`; let lendo = '', tocando = false;
const trecho = x => { const [ref, , todo, fala] = PALAVRA[x]; return `<blockquote class="biblia"><b>${ref}</b><p>${todo}</p><small>Fala sobre ${fala}.</small></blockquote>`; };
function mensagem() { const c = M.culto; $('louvor').hidden = true; Object.assign(ui, { dePe: false, orando: false, telao: 'Mensagem' }); folha('mensagem', topo('O que falar hoje?', false) + `<p>${c.tema.caso}</p><div class="opcoes">${c.tema.op.map((o, i) => `<button data-f="pregar" data-v="${i}"><i>${PALAVRA[o.t][0]}</i><b>${o.t.replace(/ \(.*/, '')}</b><q>${PALAVRA[o.t][1]}</q><small>Fala sobre ${PALAVRA[o.t][3]}</small></button>`).join('')}</div>`); }
F.pregar = i => {
  const c = M.culto; if (!c || c.fase !== 'mensagem') return; const r = S.pregar(M, +i), x = c.tema.op[i].t; r.ok ? Som.fx.bom() : Som.fx.toque(); ui.telao = PALAVRA[x][0]; ui.orando = true; S.sentados(M).slice(0, 4).forEach((p, k) => setTimeout(() => { p.fala = r.ok ? ['Amém!', 'Eu precisava ouvir isso', 'Glória a Deus', 'É verdade'][k] : ['Vou pensar nisso', 'Hum…', 'Amém', '…'][k]; p.falaT = 2.2; }, 300 + k * 450));
  folha('palavra', topo(r.ok ? 'A palavra certa para hoje' : 'Uma boa palavra, para outro dia', false) + trecho(x) + (r.ok ? '' : `<p>Para o que a igreja vive hoje, esta ajudaria mais:</p>${trecho(c.tema.certa)}`) + '<div class="botoes"><button class="leve" id="voz" data-f="ouvir">Ouvir</button><button class="forte" data-f="amem">Continuar</button></div>'); lendo = r.ok ? x : c.tema.certa; if (s.voz) ouvir();
};
const rotuloVoz = x => { const b = $('voz'); if (b) b.textContent = x; };
function ouvir() { rotuloVoz('Parar'); tocando = true; const x = lendo; Som.ler(ARQ(x), PALAVRA[x][2], () => { tocando = false; rotuloVoz('Ouvir de novo'); }); } F.ouvir = () => { if (!tocando) return ouvir(); Som.silencio(); tocando = false; rotuloVoz('Ouvir'); };
F.amem = () => {
  if (M.culto?.fase !== 'palavra') return; Som.silencio(); tocando = false; const r = S.encerrar(M); Object.assign(ui, { orando: false, dePe: false, telao: '' }); $('topo').hidden = false; Som.fx.festa(); TL.confete(0, P.PALCO.y1 + 60, 30);
  for (const [x, v, n] of [[-60, r.dizimos, 'Dízimos'], [60, r.ofertas, 'Ofertas']]) if (v) TL.efeito({ tipo: 'texto', tx: `${n} +${real(v)}`, x, y: P.PALCO.y1 + 10, tam: 15, d: 2.2, cor: '#ffe08a' }); pular('caixa'); fechar(); salvar();
};

// ---------- roupas, palavras e menu ----------
const cartaoRoupa = (id, r) => { const tem = s.roupas.includes(id), usa = s.ap.roupa === id || s.ap.bone === id; return `<button class="cartao${usa ? ' on' : ''}" data-f="vestir" data-v="${id}"><canvas data-r="${id}"></canvas><span>${r.nome}<small class="${tem ? '' : 'preco'}">${usa ? (BONES[id] ? 'Usando. Toque para tirar' : 'Vestindo') : tem ? (BONES[id] ? 'Usar' : 'Vestir') : r.talentos + ' talentos'}</small></span></button>`; };
F.armario = () => {
  const parte = (nome, l) => `<h3>${nome}</h3><div class="cartoes">${l.map(([id, r]) => cartaoRoupa(id, r)).join('')}</div>`, l = Object.entries(ROUPAS);
  folha('armario', topo('Roupas') + `<p class="sub">Talentos vêm de aprender a Palavra e de servir. Eles só compram roupa.</p>${parte('Camisetas com mensagem', l.filter(([, r]) => r.escrito))}${parte('Bonés', Object.entries(BONES))}${parte('Outras roupas', l.filter(([, r]) => !r.escrito))}<div class="botoes"><button class="leve" data-f="mudar">Mudar rosto, cabelo e placa</button></div>`);
  for (const c of document.querySelectorAll('#folha canvas')) { c.width = 108; c.height = 116; const q = c.getContext('2d'), id = c.dataset.r, b = BONES[id]; q.scale(2, 2); q.translate(27, 54); q.scale(.78, .78); desenhar(q, { dir: 'baixo', fase: 0, id: 1, ap: aparenciaDoHeroi({ ...s.ap, ...(b ? { bone: id } : { roupa: id }) }) }, 0, 0, 1, { modo: 'normal' }); }
};
F.vestir = id => { const e = S.vestir(s, id); if (e) { aviso(e); return; } ui.ap = aparenciaDoHeroi(s.ap); Som.fx.compra(); salvar(); const y = $('folha').scrollTop; F.armario(); $('folha').scrollTop = y; };
F.palavras = () => { const l = aprendidas(s); folha('palavras', topo(`Palavras aprendidas: ${refs(s).length} de ${TOTAL}`) + (l.length ? l.map(([ref, , todo, fala]) => `<blockquote class="biblia"><b>${ref}</b><p style="font-size:16px">${todo}</p><small>Fala sobre ${fala}.</small></blockquote>`).join('') : '<p>Cada culto traz um trecho da Bíblia. Os que você ler ficam guardados aqui.</p>') + '<p class="sub">Bíblia Portuguesa Mundial, domínio público.</p>'); };
F.menu = () => folha('menu', topo(esc(s.igreja)) + `<p>Ande com um dedo em qualquer ponto da tela. No computador, use as setas ou WASD. Para comprar, pare em cima da placa.</p><div class="botoes"><button class="leve" data-f="som">Som: ${s.som ? 'ligado' : 'desligado'}</button><button class="leve" data-f="voz">Leitura: ${s.voz ? 'automática' : 'ao tocar'}</button></div><div class="botoes"><button class="leve" data-f="mudar">Mudar aparência e placa</button><button class="leve" data-f="zerar">Recomeçar</button></div>${window.voltarAoInicio || /\/2d\//.test(location.pathname) ? '<div class="botoes"><button class="leve" data-f="trocarJogo">Trocar de jogo</button></div>' : ''}<p class="sub">Protótipo 2D, versão ${VERSAO}. O jogo é salvo neste aparelho.</p>`);
F.som = () => { s.som = Som.alternar(); salvar(); F.menu(); }; F.voz = () => { s.voz = !s.voz; salvar(); F.menu(); };
F.trocarJogo = () => { salvar(); if (window.voltarAoInicio) return window.voltarAoInicio(); location.href = '../'; };
F.zerar = () => folha('zerar', topo('Recomeçar do zero?', false) + '<p>Esta igreja será apagada deste aparelho. Não dá para desfazer. O jogo em 3D não muda.</p><div class="botoes"><button class="forte" data-f="fechar">Voltar</button><button class="leve" data-f="apagar">Apagar</button></div>');
F.apagar = () => { s = null; M = null; try { localStorage.removeItem(CHAVE); } catch { /* nada a apagar */ } location.reload(); };

// ---------- criação ----------
let aba = 'pessoa'; const abrirCriacao = () => { rascunho = s ? { ap: { ...s.ap }, igreja: s.igreja, marca: { ...(s.marca || MARCA.PADRAO) } } : { ap: { ...PADRAO }, igreja: 'Igreja Casa Cheia', marca: { ...MARCA.PADRAO } }; aba = 'pessoa'; $('abrir').textContent = s ? 'Salvar' : 'Abrir a igreja'; fechar(); $('criar').hidden = false; $('topo').hidden = $('lado').hidden = true; campos(); }; F.mudar = abrirCriacao;
const cores = (f, l, v) => `<div class="cores">${l.map((c, i) => `<button data-f="${f}" data-v="${i}" aria-label="Cor ${i + 1}" class="${v === i ? 'on' : ''}" style="--c:${c}"></button>`).join('')}</div>`, liga = (v, k, x) => `<button data-f="poe" data-v="${k}" class="${v ? '' : 'leve'}">${x}</button>`;
function campos() {
  const r = rascunho, a = r.ap; marcaDaIgreja(r.marca); document.querySelectorAll('.abas button').forEach(b => b.classList.toggle('on', b.dataset.v === aba));
  $('campos').innerHTML = aba === 'pessoa' ? `<div class="linhaC chips"><button data-f="quem" data-v="0" class="${a.mulher ? '' : 'on'}">Pastor</button><button data-f="quem" data-v="1" class="${a.mulher ? 'on' : ''}">Pastora</button></div><div><span class="rotulo">Pele</span>${cores('pele', PELES, a.pele)}</div><div class="linhaC"><button data-f="cabelo" data-v="-1" aria-label="Cabelo anterior">◀</button><b>${CABELOS[a.cabelo]}</b><button data-f="cabelo" data-v="1" aria-label="Próximo cabelo">▶</button></div>${cores('corCabelo', CORES_CABELO, a.corCabelo)}<div class="linhaC"><button data-f="roupaC" data-v="-1" aria-label="Roupa anterior">◀</button><b>${ROUPAS[a.roupa].nome}</b><button data-f="roupaC" data-v="1" aria-label="Próxima roupa">▶</button></div><div class="linhaC">${liga(a.oculos, 'oculos', a.oculos ? 'Com óculos' : 'Sem óculos')}${a.mulher ? '' : liga(a.barba, 'barba', a.barba ? 'Com barba' : 'Sem barba')}</div>`
    : `<div><label for="nome">Nome da igreja</label><input id="nome" maxlength="24" autocomplete="off" value="${esc(r.igreja)}"></div><div><span class="rotulo">Símbolo</span><div class="cores simb">${Object.keys(MARCA.SIMBOLOS).map(k => `<button data-f="simbolo" data-v="${k}" aria-label="${MARCA.SIMBOLOS[k].nome}" class="${r.marca.simbolo === k ? 'on' : ''}"><canvas width="60" height="60" data-s="${k}"></canvas></button>`).join('')}</div></div><div><span class="rotulo">Cor da placa</span><div class="cores">${Object.entries(MARCA.CORES).map(([k, c]) => `<button data-f="corPlaca" data-v="${k}" aria-label="${c.nome}" class="${r.marca.cor === k ? 'on' : ''}" style="--c:${c.fundo}"></button>`).join('')}</div></div><div><span class="rotulo">Letra</span><div class="linhaC chips">${Object.entries(MARCA.LETRAS).map(([k, l]) => `<button data-f="letra" data-v="${k}" class="${r.marca.letra === k ? 'on' : ''}">${l.nome}</button>`).join('')}</div></div>`;
  for (const c of document.querySelectorAll('[data-s]')) MARCA.simbolo(c.getContext('2d'), c.dataset.s, 4, 4, 52, r.marca.simbolo === c.dataset.s ? '#16544f' : '#fff3d9'); $('nome')?.addEventListener('input', e => { esquecer('portal'); r.igreja = e.target.value; });
}
const roda = (l, v, n) => l[(l.indexOf(v) + +n + l.length) % l.length];
F.aba = v => { aba = v; campos(); }; F.quem = v => { const a = rascunho.ap; a.mulher = v === '1'; if (a.mulher) a.barba = false; if (!s) Object.assign(a, a.mulher ? { cabelo: 'cacheado', roupa: 'vestido' } : { cabelo: 'curto', roupa: 'camisa' }); campos(); }; F.pele = v => { rascunho.ap.pele = +v; campos(); }; F.corCabelo = v => { rascunho.ap.corCabelo = +v; campos(); }; F.cabelo = v => { rascunho.ap.cabelo = roda(Object.keys(CABELOS), rascunho.ap.cabelo, v); campos(); }; F.roupaC = v => { rascunho.ap.roupa = roda(s ? s.roupas : Object.keys(ROUPAS).filter(k => !ROUPAS[k].talentos), rascunho.ap.roupa, v); campos(); }; F.poe = k => { rascunho.ap[k] = !rascunho.ap[k]; campos(); };
F.simbolo = v => { rascunho.marca.simbolo = v; campos(); }; F.corPlaca = v => { rascunho.marca.cor = v; campos(); }; F.letra = v => { rascunho.marca.letra = v; campos(); };
F.abrir = () => { const r = rascunho, nome = r.igreja.trim() || 'Igreja Casa Cheia', novo = !s; if (novo) s = S.novoJogo(nome, r.ap); Object.assign(s, { igreja: nome, ap: r.ap, marca: r.marca }); rascunho = null; esquecer('p:'); esquecer('portal'); $('criar').hidden = true; document.activeElement?.blur(); iniciar(novo); salvar(); };

// ---------- começo ----------
function iniciar(novo) { marcaDaIgreja(s.marca); ui.ap = aparenciaDoHeroi(s.ap); if (!M) { M = S.criar(s); if (!s.som) Som.alternar(); } $('topo').hidden = $('lado').hidden = false; vis = { caixa: -1 }; TL.refazer(M, t); ui.corta = true; medirUi(); if (novo) ui.balao = { x: 'Vamos convidar a vizinhança!', t: 4 }; }
const hoje = () => { const d = new Date(); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; };
function voltou() { const f = S.enquantoFora(s); salvar(); if (f?.total) { const h = Math.floor(f.min / 60), m = f.min % 60; folha('fora', topo('Enquanto você esteve fora', false) + `<p>A equipe cuidou de tudo por ${h ? h + ' h' : ''}${h && m ? ' e ' : ''}${m || !h ? m + ' min' : ''}${f.min >= S.HORAS_FORA * 60 ? ', o máximo que conta' : ''}.</p><div class="res">${f.cantina ? `<span>Cantina</span><b>${real(f.cantina)}</b>` : ''}${f.loja ? `<span>Lojinha</span><b>${real(f.loja)}</b>` : ''}</div><div class="botoes"><button class="forte grande" data-f="palavraDoDia">Que bom!</button></div>`); } else if (!folhaAberta) F.palavraDoDia(); }
// um trecho por dia, sem contagem nem prêmio: faltar não custa nada
// cada etapa vencida da jornada abre um trecho da Bíblia, em ordem, sem repetir até passar por todos
function mostrarEtapa() { const m = etapa, l = Object.keys(PALAVRA), x = l[(s.lidas * 7) % l.length]; etapa = null; s.lidas++; salvar(); lendo = x; Som.fx.festa(); folha('etapa', topo(`Etapa ${m.etapa} vencida`, false) + trecho(x) + `<div class="res"><span>Prêmio</span><b>${real(m.premio)}</b><span>Talentos</span><b class="ouro">+2</b></div><div class="botoes"><button class="leve" id="voz" data-f="ouvir">Ouvir</button><button class="forte" data-f="fechar">Continuar</button></div>`); if (s.voz) ouvir(); }
F.palavraDoDia = () => { if (s.dia === hoje() || !s.cultos) return fechar(); s.dia = hoje(); salvar(); const l = TEMAS.map(x => x.op[0]), d = new Date(), x = l[Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5) * 7 % l.length]; lendo = x; folha('dia', topo('Palavra do dia', false) + trecho(x) + '<div class="botoes"><button class="leve" id="voz" data-f="ouvir">Ouvir</button><button class="forte" data-f="fechar">Amém</button></div>'); };

let salvaT = 0, passoT = 0, ruaT = 2, lento = 0, medida = 0; ui.modo = p => { const c = M.culto; if (!c) return p.heroi && p.n === 0 && M.naPorta && M.filas.porta.length ? 'feliz' : undefined; if (p.heroi) { ui.bracosHeroi = ui.dePe ? 'palma' : c.fase === 'palavra' ? 'aceno' : 'solto'; return ui.dePe ? (Math.sin(t * 6) > 0 ? 'canta' : 'feliz') : c.fase === 'palavra' && tocando ? (Math.sin(t * 9) > 0 ? 'canta' : 'normal') : undefined; } return undefined; };
function laco(agora) {
  requestAnimationFrame(laco); const dt = antes ? Math.min(.1, (agora - antes) / 1000) : 1 / 60; antes = agora; t += dt; if (!$('criar').hidden) { TL.retrato($('retrato'), rascunho.ap, rascunho.igreja, rascunho.marca, t); return; } if (!M) return;
  const para = folhaAberta && !M.culto; if (!para) { const e = direcao(dt); let r = dt; while (r > 1e-4) { const q = Math.min(r, 1 / 45); S.passo(M, q, e); r -= q; } } for (const e of M.eventos.splice(0)) EV[e.tipo]?.(e); if (novaObra) { TL.refazer(M, t, novaObra); novaObra = null; } if (etapa && !folhaAberta && !M.culto && pisca <= 0) mostrarEtapa(); if (!M.culto) ui.bracosHeroi = 'solto';
  if (M.sobe >= 1) comecar(); else if (M.noPulpito && M.parado > .4 && !M.culto && S.podeCulto(M) && !(ui.balao?.t > 0)) ui.balao = { t: 1.5, x: { poucos: `Espero ${MIN_CULTO} pessoas sentadas`, chegando: 'Ainda tem gente chegando', cedo: M.s.agenda.fase === 'depois' ? 'O culto de hoje já foi' : 'O culto é às 20h' }[S.podeCulto(M)] }; if (!$('louvor').hidden) pista(dt);
  if (M.heroi.anda && (passoT -= dt) < 0) { passoT = .31; Som.fx.passo(M.heroi.y > 300); } if ((ruaT -= dt) < 0) { ruaT = 5 + Math.random() * 7; ui.transito.push({ x: 720, y: 697, v: -(120 + Math.random() * 50), cor: Math.floor(Math.random() * 6) }); if (Math.random() < .4) Som.fx.passaro(); } for (const c of ui.transito) c.x += c.v * dt; ui.transito = ui.transito.filter(c => c.x > -720);
  if (pisca > 0) pisca -= dt; topoDaTela(); document.querySelector('[data-f=armario]').classList.toggle('novo', [...Object.entries(ROUPAS), ...Object.entries(BONES)].some(([k, r]) => !s.roupas.includes(k) && r.talentos <= s.talentos)); TL.seguir(M, dt, ui); TL.quadro(g, M, t, dt, ui); if ((salvaT += dt) > 5) { salvaT = 0; if (!M.culto) salvar(); }
  // aparelho lento: baixa a nitidez uma vez
  medida = medida * .97 + dt * .03; if (medida > .027 && !lento && t > 8) { lento = 1; TL.nitidez(1.4); TL.medir(cv); TL.refazer(M, t); }
}
addEventListener('resize', () => { TL.medir(cv); if (M) { TL.refazer(M, t); ui.corta = true; medirUi(); } });
async function abrir() { try { await Promise.race([document.fonts.load('800 16px "Baloo 2"'), new Promise(r => setTimeout(r, 2500))]); } catch { /* usa a letra do aparelho */ } TL.medir(cv); const d = ler(); s = d ? S.abrir(d) : null; if (s) { iniciar(false); voltou(); } else abrirCriacao(); requestAnimationFrame(laco); }
// recém-aberto e sem nenhum toque: se houver versão nova no site, abre a nova, uma vez só
let mexeu = false; for (const e of ['pointerdown', 'keydown']) addEventListener(e, () => { mexeu = true; }, { once: true, capture: true });
async function verVersao() { try { const r = await fetch('versao.json?' + Date.now(), { cache: 'no-store' }); if (!r.ok) return; const v = (await r.json()).versao; if (!/^\d+\.\d+\.\d+$/.test(v) || !/^\d/.test(VERSAO)) return; const a = v.split('.'), b = VERSAO.split('.'), i = [0, 1, 2].find(i => +a[i] !== +b[i]); if (i === undefined || +a[i] < +b[i] || mexeu || sessionStorage.getItem('casa-cheia-2d-foi') === v) return; sessionStorage.setItem('casa-cheia-2d-foi', v); salvar(); location.replace(location.pathname + '?v=' + v + location.hash); } catch { /* sem internet */ } }
if (location.protocol.startsWith('http')) verVersao();
abrir(); window.__c2d = { get M() { return M; }, get s() { return s; }, get ui() { return ui; }, get louvando() { return louvando; }, S, TL, bater, get folha() { return folhaAberta; } };
