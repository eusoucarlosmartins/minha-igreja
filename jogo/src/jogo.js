// Liga tudo: entrada, câmera, fluxo da semana, culto e telas.
import * as R from './regras.js';
import { ITENS, ROUPAS, PERSONAGENS, ESPACOS, CIDADES, QUALIDADES, AREAS, NOTA_BOA, CULTOS, MUSICAS, CRESCER } from './dados.js';
import * as M from './mundo.js';
import { Pessoa, aparencia, vestir, camisetasDoPovo, arrumarVitrine, MOVEIS } from './modelos.js';
import { AD, AE } from './gente.js';
import * as Som from './som.js';
import { nomeDaIgreja, redesenhar } from './estampas.js';
import * as MA from './marca.js';
import * as E from './etapas.js';
import { mesDe, domingoDe, dataDe, fechaMes, DOMINGOS } from './calendario.js';
import * as C from './cantina.js';
import { CANCOES } from './cancoes.js';
import * as L from './lojinha.js';
import * as PA from './pastores.js';
import { PALAVRA, slug } from './palavra.js';
import * as TA from './talentos.js';
import { criarTurno } from './turno.js';
import * as BR from './bairro.js';
import { PORTAS, criarRua } from './rua.js';
const { T, camera, cena } = M;
const $ = id => document.getElementById(id), rs = n => (n < 0 ? '−' : '') + 'R$\u00a0' + Math.abs(n).toLocaleString('pt-BR');
const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const CHAVE = 'casa-cheia-1', calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;

let s, heroi, fase = 'inicio', gente = [], culto = null, folhaAtual = '', aoFechar = null, prova = null, turno = null, rua = null; // turno: existe enquanto a pessoa está dentro da cantina
const presa = () => folhaAtual === 'conversa'; // só fecha com uma resposta
const solto = () => fase === 'livre' || fase === 'cantina' || fase === 'rua';
M.iniciar($('tela'));

// ---------- salvar ----------
function salvar() { if (fase === 'inicio') return; try { localStorage.setItem(CHAVE, JSON.stringify(s)); } catch {} }
function carregar() { try { const d = JSON.parse(localStorage.getItem(CHAVE)); return d?.v === 3 && ESPACOS[d.espaco] ? R.completar(d) : null; } catch { return null; } }

// ---------- avisos ----------
let tAviso; function aviso(t) { $('aviso').textContent = t; $('aviso').classList.add('on'); clearTimeout(tAviso); tAviso = setTimeout(() => $('aviso').classList.remove('on'), 2400); }
const proj = new T.Vector3();
function balao(p, t) { proj.copy(p.g.position).setY(p.g.position.y + 1.95).project(camera); if (proj.z > 1) return; const b = document.createElement('b'); b.textContent = t; b.style.translate = `calc(${(proj.x + 1) / 2 * innerWidth}px - 50%) ${(1 - proj.y) / 2 * innerHeight}px`; $('baloes').append(b); setTimeout(() => b.remove(), 1500); }

// ---------- placar ----------
function objetivo() {
  const P = M.plantaAtual();
  if (fase === 'acolhida') return ['Receba quem está chegando: aproxime-se e cumprimente.', null];
  if (fase === 'cantina') {
    const c = s.cantina, falta = Object.keys(C.PRODUTOS).filter(t => c.estoque[t] < 4), a = turno.alvo(), nome = l => l.map(t => C.PRODUTOS[t].nome.toLowerCase()).join(', ').replace(/, ([^,]*)$/, ' e $1');
    if (c.mao.length && c.estoque[c.mao.at(-1)] + C.POR_CAIXA > C.CABE) return [`O balcão ainda está cheio de ${nome(c.mao.slice(-1))}. Deixe a caixa na entrada.`, a];
    if (c.mao.length) return [`Leve a caixa de ${nome(c.mao.slice(-1))} até o balcão.`, a];
    if (c.bolso >= C.limiteBolso(c)) return ['Bolso cheio! Guarde o dinheiro no cofre.', a];
    if (falta.length) return [falta.some(t => c.caixas.includes(t)) ? `Está acabando: ${nome(falta)}. Pegue a caixa na entrada.` : `Está acabando: ${nome(falta)}. Toque em Pedir.`, a];
    if (turno.E.aberto) return [a ? 'Limpe as mesas, recolha o dinheiro e guarde no cofre.' : turno.E.convites < C.MAX_CONVITES ? 'Converse com quem está na mesa e convide para o culto.' : 'Tudo em ordem. Fique de olho nas mesas.', a];
    return [c.bolso ? 'Guarde no cofre o que está no bolso.' : s.acoes ? 'Tudo pronto? Toque em Abrir para receber o bairro.' : 'Sem tempo nesta semana. Volte para a igreja e faça o culto.', a];
  }
  if (fase === 'rua') return rua.guia();
  if (fase === 'visita') { const v = culto.visita; return [`${v.tipo === 'ceia' ? 'Sirva todos os que têm a luz dourada' : 'Ore com quem tem a luz dourada'}: ${v.feitos} de ${v.total}. Tempo: ${Math.max(0, Math.ceil(v.tempo))} s.`, null]; }
  if (fase !== 'livre') return ['', null];
  if (s.cantina?.aberto?.semana === s.semana) return ['A cantina ficou aberta. Vá até a porta e volte para lá.', { x: 0, z: P.z - .7 }];
  if (s.bairro?.semana === s.semana && s.bairro.cestas) return ['Há cestas para entregar. Saia pela porta.', { x: 0, z: P.z - .7 }];
  const novo = ['casamento', 'batismo', 'ceia'].find(t => !R.podeCulto(s, t));
  const pronto = [novo && s.cultos ? { casamento: 'Há um casamento marcado.', batismo: 'Há gente esperando o batismo.', ceia: 'É tempo de Santa Ceia.' }[novo] + ' Suba ao púlpito.' : 'Suba ao púlpito e comece o culto.', P.pulpito];
  if (s.cultos === 0) {
    if (!s.pessoas.some(p => p.serve) && s.acoes === 2) return ['Abra Equipe e convide alguém para servir.', null];
    if (!s.pessoas.some(p => p.area) && s.pessoas.some(p => p.serve)) return ['Em Equipe, coloque a pessoa em uma área.', null];
    return s.acoes > 0 ? ['Vá até a mesa e prepare a mensagem.', P.mesa] : pronto;
  }
  { const c = R.contasDe(s).total; if (domingoDe(s.semana) >= DOMINGOS - 1 && s.caixa < c) return [`As contas do mês, ${rs(c)}, vencem ${fechaMes(s.semana) ? 'neste domingo' : 'no próximo domingo'}.${R.podeAgir(s, 'bazar') ? ' Guarde o que entrar.' : ' Um bazar ajuda: vá até a mesa.'}`, R.podeAgir(s, 'bazar') ? null : P.mesa]; }
  if (R.metaCumprida(s)) return R.proximo(s) ? ['A igreja cresceu! Abra o Mapa e mude para o salão.', null] : ['Você concluiu este protótipo. Pode continuar jogando.', s.acoes ? null : P.pulpito];
  if (!C.podeAbrir(s)) return ['Novo projeto: abra uma cantina. Saia pela porta.', { x: 0, z: P.z - .7 }];
  if (R.totais(s).lugares < s.membros + 2 && s.caixa >= ITENS.plastica.preco) return ['Faltam lugares. Toque em Comprar e leve cadeiras.', null];
  { const c = CRESCER.find(c => c.preco && !c.muda && !c.cantina && !R.podeEtapa(s, c)); if (c) return [`Hora de crescer: ${c.nome.toLowerCase()}. Abra Comprar e toque em Crescer.`, null]; }
  if (L.temLojinha(s) && !L.emEstoque(s) && s.caixa >= 500) return ['A loja da igreja está vazia. Compre produtos no balcão.', s.itens.find(i => i.t === 'lojinha')];
  if (!R.podeAgir(s, 'campanha')) return [`Falta juntar para a obra: ${R.obraDaVez(s).nome.toLowerCase()}. Na mesa, mostre o projeto ao povo.`, P.mesa];
  if (s.acoes < 1) return pronto;
  if (s.convidados < CRESCER[0].rua) return ['Comece pela rua: saia pela porta e convide quem passa.', { x: 0, z: P.z - .7 }];
  const m = R.meta(s);
  return [`Meta: ${m.obras && R.faltamObras(s) ? `terminar as obras (faltam ${R.faltamObras(s)}), ` : ''}${m.membros} membros, comunhão ${m.comunhao} e ${rs(m.caixa)}. Tarefas livres: ${s.acoes}. Use na mesa ou na rua.`, null];
}
function placar() {
  // no resumo, o topo ainda mostra o domingo que acabou
  { const d = (fase === 'compras' || fase === 'fim') && culto?.dia || s.semana; $('semana').innerHTML = `Mês ${mesDe(d)}<small>${domingoDe(d)}º domingo</small>`; } $('caixa').textContent = rs(s.caixa); $('membros').textContent = s.membros + ' membros';
  $('barras').innerHTML = [['Comunhão', s.comunhao, '#f6c650'], ['Confiança', s.confianca, '#7fd6a4'], ['Cansaço', s.cansaco, '#f0704c']].map(([n, v, c]) => `<div>${n} ${v}<i style="--v:${v}%;--c:${c}"></i></div>`).join('');
  const naC = fase === 'cantina', naR = fase === 'rua', c = s.cantina; $('mao').hidden = !naC && !(naR && s.bairro.cestas); $('hud').classList.toggle('cantina', naC || naR);
  if (naR) { const b = s.bairro, n = BR.nivel(b), p = BR.PRACA[n], de = n ? BR.PRACA[n - 1].em : 0; $('membros').textContent = s.espaco === 'sala' ? 'Rua das Flores' : 'Avenida Central'; $('barras').innerHTML += `<div class="missao">${p ? `Próxima melhoria da praça: ${b.ajuda - de} de ${p.em - de} ajudas` : 'A praça está completa!'}<i style="--v:${p ? (b.ajuda - de) / (p.em - de) * 100 : 100}%;--c:#7fd6a4"></i></div>`; $('mao').innerHTML = `<span><small>Mãos</small><b>${b.cestas} ${b.cestas > 1 ? 'cestas' : 'cesta'}</b></span>`; }
  if (naC) {
    $('semana').textContent = `${turno.E.t ? c.dia : C.dia(s)}, ${C.hora(turno.E.t / C.DURA)}`; $('membros').textContent = '';
    $('barras').innerHTML = Object.entries(C.PRODUTOS).map(([k, p]) => `<div>${p.nome} ${c.estoque[k]}<i style="--v:${c.estoque[k] / C.CABE * 100}%;--c:${c.estoque[k] < 4 ? '#f0704c' : '#f6c650'}"></i></div>`).join('') + `<div class="missao">${c.chave ? `Missão cumprida. Já entrou ${rs(c.total)} no cofre` : `${s.espaco === 'sala' ? 'Chave do salão' : 'Missão da cantina'}: ${rs(c.total)} de ${rs(C.MISSAO)}`}<i style="--v:${Math.min(100, c.total / C.MISSAO * 100)}%;--c:#7fd6a4"></i></div>`;
    $('mao').innerHTML = `<span><small>Mãos</small><b>${c.mao.length ? c.mao.map(t => 'Caixa: ' + C.PRODUTOS[t].nome.toLowerCase()).join('<br>') : 'Livres'}</b></span><span class="${c.bolso >= C.limiteBolso(c) ? 'cheio' : ''}"><small>Bolso</small><b>${rs(c.bolso)} de ${C.limiteBolso(c)}</b></span>`;
  }
  const [t] = objetivo(); $('objetivo').textContent = t; $('objetivo').hidden = !t;
}
function modo(f) { fase = f; if (f === 'livre') equipeEmCena(); if (f === 'arrumar') tirarGente(); $('nav').hidden = !solto(); navegar(); $('hud').hidden = f === 'inicio' || f === 'louvor' || f === 'mensagem' || f === 'batismo' || f === 'cerimonia' || f === 'assistir' || f === 'consagra' || f === 'imprevisto' || f === 'arrumar' || folhaAtual === 'roupas'; $('inicio').hidden = f !== 'inicio'; placar(); }

// ---------- folhas ----------
function folha(nome, html, fechar) { folhaAtual = nome; if (nome === 'roupas' && innerWidth < 900) $('hud').hidden = true; aoFechar = fechar || null; const f = $('folha'), topo = f.hidden ? 0 : f.scrollTop; f.innerHTML = html; f.hidden = false; f.scrollTop = f.dataset.n === nome ? topo : 0; f.dataset.n = nome; }
function fechar() { const a = aoFechar; folhaAtual = ''; aoFechar = null; $('folha').hidden = true; a?.(); if (solto() || fase === 'acolhida' || fase === 'visita') $('hud').hidden = false; placar(); }
const topo = (t, x = true) => `<div class="topo"><h2>${t}</h2>${x ? '<button data-f="fechar" class="leve">Fechar</button>' : ''}</div>`;
const F = { fechar };
$('folha').addEventListener('click', e => { const b = e.target.closest('[data-f]'); if (b && !b.disabled) { Som.acordar(); F[b.dataset.f](b.dataset.v, b); } });

function folhaAcoes(titulo, ids) {
  folha('acoes', topo(titulo) + `<p class="sub">Tarefas livres nesta semana: ${s.acoes}</p><div class="lista">` + ids.map(id => { const a = R.ACOES[id], e = R.podeAgir(s, id); return `<div class="item"><span><b>${a.nome}</b><small>${e || R.efeitoDe(s, id)}</small></span><button data-f="agir" data-v="${id}" ${e ? 'disabled' : ''}>Fazer</button></div>`; }).join('') + '</div>');
}
F.agir = id => { const fez = R.efeitoDe(s, id), e = R.agir(s, id); if (e) return aviso(e); Som.fx.bom(); fechar(); aviso(R.ACOES[id].nome + ': feito. ' + (id === 'preparar' ? 'A pregação ficará mais fácil.' : fez + '.')); salvar(); };

function loja() {
  const g = {}; for (const [id, d] of Object.entries(ITENS)) (g[d.grupo] ||= []).push([id, d]);
  const efeito = d => [d.lugar && '1 lugar', d.louvor && `louvor +${d.louvor}`, d.conforto && `conforto +${d.conforto}`, d.acolhida && `acolhida +${d.acolhida}`, d.instrumento && 'precisa de alguém do louvor', d.sobre, R.podeProjeto(s, d === ITENS.lojinha ? 'lojinha' : d === ITENS.kids ? 'kids' : d === ITENS.midia ? 'midia' : '')].filter(Boolean).join(', ');
  const tem = t => s.itens.filter(i => i.t === t).length;
  folha('loja', topo('Comprar') + `<p class="sub">Em caixa: ${rs(s.caixa)}. Lugares: ${R.totais(s).lugares}.</p><div class="lista"><div class="item"><span><b>Crescer</b><small>${(c => c ? `Próximo projeto: ${c.nome.toLowerCase()}` : 'Todos os projetos prontos')(R.etapaSeguinte(s))}</small></span><button data-f="verCrescer">Ver</button></div></div>` + Object.entries(g).map(([n, l]) => `<h3>${n}</h3><div class="lista">` + l.map(([id, d]) => `<div class="item"><span><b>${d.nome}</b><small>${efeito(d)}${tem(id) ? `. Você tem ${tem(id)}` : ''}</small></span><button data-f="comprar" data-v="${id}" ${s.caixa < d.preco || R.podeProjeto(s, id) ? 'disabled' : ''}>${rs(d.preco)}</button></div>`).join('') + '</div>').join(''));
}
// a jornada inteira: o que já foi feito, o que dá para fazer agora e o que vem depois
function telaCrescer() {
  const prox = R.etapaSeguinte(s), linha = (c, i) => { const ok = R.feita(s, c), e = ok ? '' : R.podeEtapa(s, c), ganho = `${c.louvor ? `. Louvor +${c.louvor}` : ''}${c.conforto ? `. Conforto +${c.conforto}` : ''}`;
    return `<div class="item${ok || !e || c === prox ? '' : ' longe'}"><span><b>${i + 1}. ${c.nome}</b><small>${ok ? 'Pronto' : `${c.sobre}${ganho}. ${c.rua ? `${s.convidados} de ${c.rua} pessoas` : e || 'Dá para fazer agora'}`}</small></span>${ok ? '<em>✓</em>' : `<button data-f="etapa" data-v="${i}" ${e ? 'disabled' : ''}>${c.rua ? 'Ir à rua' : c.muda ? 'Mapa' : rs(c.preco)}</button>`}</div>`; };
  folha('crescer', topo('Crescer') + `<p class="sub">Em caixa: ${rs(s.caixa)}. Membros: ${s.membros}. Quanto mais gente, mais projetos. As obras são em mutirão: a igreja paga o material.</p><div class="lista">${CRESCER.map(linha).join('')}</div>${s.moderno ? `<div class="botoes"><button class="leve" data-f="ambiente">${s.ambiente === 'moderno' ? 'Ver visual clássico' : 'Ver visual moderno'}</button></div>` : ''}`);
}
F.etapa = i => { const c = CRESCER[i]; if (R.podeEtapa(s, c)) return; if (c.rua || c.cantina) { fechar(); return entrarRua(); } if (c.muda) return mapa(); if (c.item) return F.comprar(c.item); fazerObra(c); };
F.verCrescer = telaCrescer;
const refeita = () => { M.montarSala(s); M.telas(s.igreja); ir(0, M.plantaAtual().palcoZ + 3); equipeEmCena(); fechar(); salvar(); };
const fazerObra = c => { const e = R.crescer(s, c); if (e) return aviso(e); Som.fx.festa(); refeita(); aviso(c.estacionamento ? `${c.estacionamento > 1 ? 'Estacionamento pronto' : 'Terreno comprado'}! Saia à rua: fica ao lado da igreja.` : c.amplia ? 'Obra pronta! Agora cabem mais cadeiras.' : `${c.nome}: pronto! A igreja está de cara nova.`); };
F.ambiente = () => { R.trocarAmbiente(s); Som.fx.toque(); refeita(); };
// ---------- loja da igreja ----------
function vitrineNova() { arrumarVitrine(s.lojinha?.estoque); camisetasDoPovo(L.noCorpo(s)); const i = s.itens.find(i => i.t === 'lojinha'); if (i) M.trocarItem(i); }
function lojinha() {
  const g = {}; for (const [id, p] of Object.entries(L.PRODUTOS)) (g[p.grupo] ||= []).push([id, p]);
  folha('lojinha', topo('Loja da igreja') + `<p class="sub">Em caixa: ${rs(s.caixa)}. Compre para o estoque; quem quiser leva depois do culto. Você escolhe o preço. ${L.equipeDaLoja(s).length ? `Atende hoje: ${L.equipeDaLoja(s).map(p => esc(p.nome)).join(' e ')}.` : '<b>Ninguém cuida da loja:</b> escolha alguém em Equipe para vender mais.'} O modelo que você veste sai mais.</p>` + Object.entries(g).map(([n, l]) => `<h3>${n}</h3><div class="lista">` + l.map(([id, p]) => `<div class="item"><span><b>${p.nome}</b><small>Estoque: ${L.qtd(s, id)}${id === s.roupa ? '. Você está vestindo' : ''}</small></span><button data-f="lote" data-v="${id}" ${L.qtd(s, id) + L.LOTE > L.CABE_LOJA || s.caixa < p.custo * L.LOTE ? 'disabled' : ''}>${L.qtd(s, id) + L.LOTE > L.CABE_LOJA ? 'Cheio' : `${L.LOTE} por ${rs(p.custo * L.LOTE)}`}</button>${precinho('precoLoja', id, L.precoDe(s, id), p.venda, L.faixa(p.venda), L.etiqueta(L.precoDe(s, id), p.venda))}</div>`).join('') + '</div>').join(''));
}
// preço com botões de menos e mais
const precinho = (f, id, v, base, [a, b], diz) => `<div class="preco"><button class="leve" data-f="${f}" data-v="${id}|-1" aria-label="Diminuir o preço" ${v <= a ? 'disabled' : ''}>−</button><b>${rs(v)}</b><button class="leve" data-f="${f}" data-v="${id}|1" aria-label="Aumentar o preço" ${v >= b ? 'disabled' : ''}>+</button><small>${diz}</small></div>`;
F.precoLoja = x => { const [id, k] = x.split('|'); L.mudarPreco(s, id, +k); Som.fx.toque(); lojinha(); salvar(); };
F.precoCantina = x => { if (turno?.E.aberto) return aviso('O preço muda só com a cantina fechada.'); const [t, k] = x.split('|'); C.mudarPreco(s.cantina, t, +k); Som.fx.toque(); pedir(); salvar(); };
F.lote = id => { const e = L.comprarLote(s, id); if (e) return aviso(e); Som.fx.compra(); vitrineNova(); lojinha(); placar(); salvar(); };

F.comprar = t => { const pj = R.podeProjeto(s, t); if (pj) return aviso(pj); const v = R.acharVaga(s, t); if (!v) return aviso('Não há espaço livre. Arrume a sala ou mude de lugar.'); fechar(); posicionar(v, true); };

function equipe() {
  const ordem = [...s.pessoas].sort((a, b) => b.serve - a.serve || a.id - b.id);
  folha('equipe', topo('Equipe') + `<p class="sub">Notas de 1 a 10. Contorno dourado: área que combina com a pessoa. Até ${R.vagasArea(s)} por área e ${R.vagasArea(s, 'louvor')} no louvor. Tarefas livres: ${s.acoes}.</p>${!PA.cedo(s) && !PA.auxiliares(s).length ? `<p class="sub">Pastor auxiliar: prepare quem serve, foi batizado e tem Ensino ${PA.PEDE.ensino} e Carisma ${PA.PEDE.carisma} ou mais.</p>` : ''}<div class="lista">` + ordem.map(p => {
    const mx = Math.max(...Object.values(p.q));
    return `<div class="item"><span><b>${p.pastor ? PA.titulo(p) + ' ' : ''}${esc(p.nome)}</b><small>${p.pastor ? `Pode dirigir cultos. Já dirigiu ${p.xp || 0}. Energia ${p.energia}` : p.serve ? (p.area ? AREAS[p.area].nome + ': ' + AREAS[p.area].efeito[0].toLowerCase() + AREAS[p.area].efeito.slice(1) : p.energia < 60 ? 'Descansando' : 'Sem área. Escolha onde vai servir') + `. Energia ${p.energia}` : 'Frequenta a igreja'}</small></span>${p.serve ? '' : `<button data-f="convidar" data-v="${p.id}" ${s.acoes ? '' : 'disabled'}>Convidar</button>`}
    <dl class="q">${Object.entries(QUALIDADES).map(([k, n]) => `<div class="${p.q[k] === mx ? 'top' : ''}"><dt>${n}</dt><dd>${p.q[k]}</dd><i style="--v:${p.q[k] * 10}%"></i></div>`).join('')}</dl>
    ${p.serve && !p.pastor && p.q.ensino >= PA.PEDE.ensino && p.q.carisma >= PA.PEDE.carisma ? (e => `<div class="preco"><button class="leve largo" data-f="preparar" data-v="${p.id}" ${e ? 'disabled' : ''}>Preparar para pastorear (${p.preparo || 0} de ${PA.ETAPAS})</button>${p.preparo ? `<button class="leve" data-f="pararPreparo" data-v="${p.id}">Parar</button>` : ''}${e ? `<small>${e}</small>` : ''}</div>`)(PA.podePreparar(s, p)) : ''}
    ${p.serve && !p.pastor ? `<div class="chips">${Object.entries(AREAS).filter(([a]) => a !== 'lojinha' || L.temLojinha(s)).map(([a, d]) => `<button data-f="escalar" data-v="${p.id}:${a}" class="${p.area === a ? 'on' : ''} ${R.notaNa(p, a) >= NOTA_BOA ? 'dom' : ''}">${d.nome}</button>`).join('')}<button data-f="escalar" data-v="${p.id}:" class="${p.area ? '' : 'on'}">Descanso</button></div>` : ''}</div>`; }).join('') + '</div>');
}
F.pararPreparo = id => { PA.parar(s, +id); Som.fx.toque(); equipe(); salvar(); };
F.preparar = id => { const e = PA.preparar(s, +id); if (e) return aviso(e); const p = s.pessoas.find(x => x.id === +id); Som.fx.bom(); aviso(p.preparo >= PA.ETAPAS ? `${p.nome} está ${p.mulher ? 'pronta' : 'pronto'}! Faça o culto de consagração.` : `Estudo e conversa com ${p.nome}: ${p.preparo} de ${PA.ETAPAS}.`); equipe(); placar(); salvar(); };
F.convidar = id => { const e = R.convidarParaServir(s, +id); if (e) return aviso(e); Som.fx.bom(); aviso(s.pessoas.find(p => p.id === +id).nome + ' aceitou servir! Agora escolha a área.'); equipe(); salvar(); };
F.escalar = v => { setTimeout(() => { placar(); if (fase === 'livre') equipeEmCena(); }); const [id, a] = v.split(':'), e = R.escalar(s, +id, a); if (e) return aviso(e); Som.fx.toque(); equipe(); salvar(); };

let cidade = 'vila';
function mapa() {
  folha('mapa', topo('Mapa') + `<div class="mapa"><svg viewBox="0 0 100 50" preserveAspectRatio="none" aria-hidden="true"><path d="M62 50Q66 40 78 42T100 30V50Z" fill="#5fb6d6"/><path d="M0 0H44Q34 12 22 11T0 20Z" fill="#6fb482"/><path d="M4 12l7-9 7 9zM15 13l8-11 8 11z" fill="#4d9068"/><path d="M0 34Q20 30 34 31T66 15T100 8M34 31Q58 36 80 35M34 31Q30 20 24 12" fill="none" stroke="#fff8e8" stroke-width="1.1"/></svg>${Object.entries(CIDADES).map(([id, c]) => `<button data-f="cidade" data-v="${id}" class="${id === cidade ? 'on' : ''}" style="left:${c.mx}%;top:${c.my}%">${c.nome}</button>`).join('')}</div>
  <h3>${CIDADES[cidade].nome}</h3><p>${CIDADES[cidade].perfil}</p>${CIDADES[cidade].trava ? '<p class="sub">Abrir filial aqui vai exigir um líder formado por você. Esta parte ainda não está no protótipo.</p>' : ''}<div class="lista">` + Object.entries(ESPACOS).filter(([, e]) => e.cidade === cidade).map(([id, e]) => {
    const aqui = id === s.espaco, ea = R.podeOcupar(s, id, 'alugar'), ec = R.podeOcupar(s, id, 'comprar');
    const sit = aqui ? (s.proprio ? 'Vocês estão aqui. Imóvel próprio, sem aluguel.' : `Vocês estão aqui. ${e.cedida ? 'Espaço cedido, com ajuda de custo' : 'Aluguel'} de ${rs(e.aluguel)} por mês.`) : `${ec && ec === ea ? ec + ' ' : ''}${e.breve ? '' : `Aluguel de ${rs(e.aluguel)} por mês, ${(v => v ? `mais ${rs(v)} de mudança${e.caucao ? ' e caução' : ''}` : 'sem custo de mudança')(R.custoOcupar(s, id, 'alugar'))}.`}`;
    return `<div class="item" style="grid-template-columns:1fr"><span><b>${e.nome}</b><small>${sit}</small></span>${aqui && s.proprio ? '' : `<div class="botoes" style="margin:4px 0 0">${aqui ? '' : `<button data-f="alugar" data-v="${id}" ${ea ? 'disabled' : ''}>Alugar</button>`}<button class="leve" data-f="comprarImovel" data-v="${id}" ${ec ? 'disabled' : ''}>Comprar por ${rs(e.compra)}</button></div>`}</div>`; }).join('') + '</div>' + contasNoMapa());
}
const somaDoMes = u => `<div class="res"><span>Dízimos</span><b>${rs(u.dizimos)}</b><span>Ofertas</span><b>${rs(u.ofertas)}</b>${u.vendas ? `<span>Loja e cantina</span><b>${rs(u.vendas)}</b>` : ''}<span>Contas pagas</span><b>${rs(-u.contas)}</b></div>`;
// de onde vem e para onde vai o dinheiro, em poucas linhas
function contasNoMapa() {
  const c = R.contasDe(s), m = mesDe(s.semana), ja = R.doMes(s, m), u = ja || R.doMes(s, m - 1), l = (n, v, t = '') => `<span class="${t}">${n}</span><b class="${t}">${rs(v)}</b>`;
  return `<h3>Contas de cada mês</h3><p class="sub">${fechaMes(s.semana) ? 'Vencem neste domingo.' : `Vencem no ${DOMINGOS}º domingo. Esta é a semana do ${domingoDe(s.semana)}º.`}</p><div class="res">${s.proprio ? '' : l(ESPACOS[s.espaco].cedida ? 'Ajuda de custo da salinha' : 'Aluguel', c.aluguel)}${l('Luz, água, internet e som', c.luz)}${c.economia ? l('Economia da Administração', -c.economia) : ''}${l('Total', c.total, 'total')}</div>` + (u ? `<h3>${ja ? `Mês ${m} até agora` : `No mês ${m - 1}`}</h3>${somaDoMes(u)}` : '');
}
F.cidade = id => { cidade = id; mapa(); };
function mudar(id, m) { const outro = id !== s.espaco, e = R.ocupar(s, id, m); if (e) return aviso(e); Som.fx.festa(); fechar(); if (outro) { M.montarSala(s); ir(0, M.plantaAtual().z - 2.5); equipeEmCena(); } aviso(outro ? 'Casa nova! Agora é encher de vida.' : 'O espaço agora é da igreja. Acabou o aluguel.'); salvar(); placar(); }
F.alugar = id => mudar(id, 'alugar'); F.comprarImovel = id => mudar(id, 'comprar');

let deCostas = false, frenteArmario = 0;
F.costas = () => { deCostas = !deCostas; armario(); };
function armario() {
  if (folhaAtual !== 'roupas') deCostas = false; if (folhaAtual !== 'roupas') heroi.g.rotation.y = frenteArmario = Math.atan2(heroi.g.position.x, heroi.g.position.z) - .35; // de frente para o meio da sala, onde a câmera cabe
  const at = prova || s.roupa, item = ([id, r]) => { const meu = s.roupas.includes(id); return `<div class="item"><span><b>${r.nome}</b><small>${id === s.roupa ? 'Em uso' : meu ? 'No armário' : r.talentos ? `${r.talentos} talentos` : rs(r.preco) + ' do jogo'}</small></span><span class="botoes" style="margin:0"><button class="leve" data-f="provar" data-v="${id}" ${id === at ? 'disabled' : ''}>${meu ? 'Usar' : 'Provar'}</button>${meu ? '' : r.talentos ? `<button data-f="comprarTalento" data-v="${id}" ${s.talentos < r.talentos ? 'disabled' : ''}>${r.talentos} T</button>` : `<button data-f="comprarRoupa" data-v="${id}" ${s.caixa < r.preco ? 'disabled' : ''}>Comprar</button>`}</span></div>`; };
  const l = Object.entries(ROUPAS);
  folha('roupas', topo('Roupas') + `<p class="sub">Em caixa: ${rs(s.caixa)}. Talentos: ${s.talentos}.</p>` + `<div class="botoes"><button class="leve" data-f="costas">${deCostas ? 'Ver de frente' : 'Ver as costas'}</button></div><h3>Camisetas com frases</h3><div class="lista">${l.filter(x => x[1].arte).map(item).join('')}</div><h3>Roupas</h3><div class="lista">${l.filter(x => !x[1].talentos && !x[1].arte).map(item).join('')}</div><h3>Coleção especial</h3><p class="sub">Troque por talentos. Você ganha servindo e aprendendo a Palavra.</p><div class="lista">${l.filter(x => x[1].talentos).map(item).join('')}</div>`, () => { if (prova) { prova = null; heroi.montar(ROUPAS[s.roupa]); } });
}
F.provar = id => { if (s.roupas.includes(id)) { s.roupa = id; prova = null; salvar(); } else prova = id; heroi.montar(ROUPAS[id]); Som.fx.toque(); armario(); };
F.comprarTalento = id => { const e = TA.comprar(s, id); if (e) return aviso(e); s.roupa = id; prova = null; heroi.montar(ROUPAS[id]); Som.fx.compra(); armario(); salvar(); };
F.comprarRoupa = id => { if (s.caixa < ROUPAS[id].preco) return; s.caixa -= ROUPAS[id].preco; s.roupas.push(id); s.roupa = id; prova = null; heroi.montar(ROUPAS[id]); Som.fx.compra(); armario(); placar(); salvar(); };

// ---------- versão nova ----------
// o site tem um arquivo com o número da versão no ar; se for outro, oferece atualizar num momento calmo
const VERSAO = typeof __VERSAO__ === 'undefined' ? 'de teste' : __VERSAO__; let outraVersao = ''; const jaAvisou = v => { try { const [a, t] = (localStorage.getItem('casa-cheia-aviso') || '').split('|'); return a === v && Date.now() - t < 864e5; } catch { return true; } };
let mexeu = false; for (const e of ['pointerdown', 'keydown']) addEventListener(e, () => { mexeu = true; }, { once: true, capture: true });
const nova = (a, b) => { if (!/^\d/.test(b)) return true; const x = a.split('.'), y = b.split('.'); for (let i = 0; i < 3; i++) if (+x[i] !== +y[i]) return +x[i] > +y[i]; return false; }; // uma versão mais antiga nunca é oferecida
async function verVersao() { try { const r = await fetch('versao.json?' + Date.now(), { cache: 'no-store' }); if (!r.ok) return; const v = (await r.json()).versao; outraVersao = /^\d+\.\d+\.\d+$/.test(v) && nova(v, VERSAO) ? v : ''; if (outraVersao && !mexeu && performance.now() < 2e4 && sessionStorage.getItem('casa-cheia-foi') !== outraVersao) { sessionStorage.setItem('casa-cheia-foi', outraVersao); F.atualizar(); } } catch {} } // recém-aberto e sem nenhum toque: atualiza sozinho, uma vez só
setInterval(() => { if (!outraVersao || performance.now() < 2e4 || jaAvisou(outraVersao) || fase !== 'livre' || folhaAtual || document.hidden) return; try { localStorage.setItem('casa-cheia-aviso', outraVersao + '|' + Date.now()); } catch {} folha('versao', topo('Saiu uma versão nova') + '<p>Atualize para ver as novidades. Seu progresso continua.</p><div class="botoes"><button class="leve" data-f="fechar">Depois</button><button class="forte" data-f="atualizar">Atualizar</button></div>'); }, 2000);
setInterval(verVersao, 9e5); addEventListener('visibilitychange', () => { if (!document.hidden) verVersao(); }); verVersao();
F.trocarJogo = () => { if (s) salvar(); if (window.voltarAoInicio) return window.voltarAoInicio(); location.href = '../'; };
F.atualizar = () => { if (s) salvar(); location.replace(location.pathname + '?v=' + outraVersao + location.hash); };
// logo da igreja: aparece na parede, na fachada, no telão e na camiseta
let rasc = null;
function vestirMarca() { const m = MA.valida(s.marca); nomeDaIgreja(s.igreja, m, m && MA.CORES[m.cor]); M.marcaNaTela(m); }
function marca() {
  const op = (k, l, dentro) => `<div class="chips marca">${Object.entries(l).map(([id, o]) => `<button data-f="marcar" data-v="${k}|${id}" class="${rasc[k] === id ? 'dom' : ''}" aria-label="${o.nome}" aria-pressed="${rasc[k] === id}" ${k === 'cor' ? `style="background:${o.fundo};color:${o.tinta}"` : ''}>${dentro(id, o)}</button>`).join('')}</div>`;
  folha('marca', topo('Logo da igreja') + `<canvas id="logo" width="880" height="300"></canvas><h3>Símbolo</h3>${op('simbolo', MA.SIMBOLOS, id => `<canvas data-s="${id}" width="88" height="88"></canvas>`)}<h3>Letra</h3>${op('letra', MA.LETRAS, (_, o) => o.nome)}<h3>Cores</h3>${op('cor', MA.CORES, (_, o) => o.nome)}<div class="botoes">${s.marca ? '<button class="leve" data-f="semMarca">Letreiro antigo</button>' : ''}<button class="forte" data-f="usarMarca">Usar esta logo</button></div>`);
  const c = MA.CORES[rasc.cor], g = $('logo').getContext('2d'); g.fillStyle = c.fundo; g.fillRect(0, 0, 880, 300); g.save(); g.translate(40, 50); MA.deitada(g, rasc, s.igreja, 800, 200, c.tinta); g.restore();
  for (const q of document.querySelectorAll('#folha [data-s]')) MA.simbolo(q.getContext('2d'), q.dataset.s, 10, 10, 68, '#fff8e8');
}
F.palavras = () => { const l = TA.aprendidas(s); folha('palavras', topo('Palavras aprendidas') + `<p class="sub">${l.length} de ${TA.TOTAL}. Talentos: ${s.talentos}. Cada passagem nova vale ${TA.NOVA} talentos.</p>` + (l.length ? l.map(([r, , x, f]) => `<blockquote class="biblia"><b>${r}</b><p>${x}</p><small>Fala sobre ${f}.</small></blockquote>`).join('') : '<p>As passagens lidas nos cultos ficam guardadas aqui.</p>')); };
F.marca = () => { rasc = { ...(MA.valida(s.marca) || MA.PADRAO) }; marca(); };
F.marcar = x => { const [k, v] = x.split('|'); rasc[k] = v; Som.fx.toque(); marca(); };
const novaRua = () => criarRua(s, { criar, seguir, virar, balao, fx: falaC, heroi, conversa, mudou(novo) { if (novo) pracaNova(novo); placar(); salvar(); } });
const trocarMarca = m => { s.marca = m; vestirMarca(); if (fase === 'livre') { M.montarSala(s); M.telas(s.igreja); } if (rua) { const g = heroi.g, o = g.position.clone(), r = g.rotation.y; rua.some(); rua = novaRua(); rua.entrar(); g.position.copy(o); g.rotation.y = r; } vitrineNova(); if (s.roupa === 'cIgreja') heroi.montar(ROUPAS.cIgreja); salvar(); fechar(); Som.fx.festa(); };
F.usarMarca = () => { trocarMarca({ ...rasc }); aviso('Logo pronta: parede, fachada, telão e camiseta.'); };
F.semMarca = () => { trocarMarca(null); aviso('O letreiro antigo voltou.'); };
function menu(conf) {
  folha('menu', topo(esc(s.igreja)) + (conf ? '<p>Apagar esta igreja e começar outra? Não dá para desfazer.</p><div class="botoes"><button class="leve" data-f="menu">Voltar</button><button class="forte" data-f="zerar">Apagar e recomeçar</button></div>' : `<p>Ande com o polegar na metade esquerda da tela e gire a câmera na direita. No computador: WASD ou setas para andar, arraste para girar, E para agir.</p><p class="sub">O jogo é salvo neste aparelho. Versão ${VERSAO}.</p><div class="botoes"><button class="forte" data-f="palavras">Palavras aprendidas: ${TA.refs(s).length} de ${TA.TOTAL}</button></div><div class="botoes"><button class="leve" data-f="marca">Logo da igreja</button>${window.voltarAoInicio || /\/3d\//.test(location.pathname) ? '<button class="leve" data-f="trocarJogo">Trocar de jogo</button>' : ''}</div><div class="botoes"><button class="leve" data-f="visao">${s.visao === 1 ? 'Jogar em terceira pessoa' : 'Jogar em primeira pessoa'}</button><button class="leve" data-f="som">Ligar ou desligar o som</button><button class="leve" data-f="voz">${s.voz === false ? 'Ler a Bíblia em voz alta' : 'Não ler em voz alta'}</button><button class="leve" data-f="confirmar">Recomeçar</button></div>`));
}
F.visao = () => { s.visao = s.visao === 1 ? 3 : 1; cam.baixo = .1; fechar(); medir(); filmar(0, 0, true); salvar(); aviso(s.visao === 1 ? 'Primeira pessoa: você vê pelos olhos de quem joga.' : 'Terceira pessoa'); }; F.menu = () => menu(); F.confirmar = () => menu(true); F.som = () => aviso(Som.alternar() ? 'Som ligado' : 'Som desligado');
F.zerar = () => { try { localStorage.removeItem(CHAVE); } catch {} fechar(); turno?.some(); turno = null; rua?.some(); rua = null; heroi.some(); heroi = null; abrirInicio(); };
$('menu').onclick = () => { if (solto() && !presa()) menu(); };
const BOTOES = { livre: [['loja', 'Comprar'], ['equipe', 'Equipe'], ['mapa', 'Mapa'], ['roupas', 'Roupas'], ['arrumar', 'Arrumar']], cantina: [['pedir', 'Estoque'], ['melhorias', 'Melhorar'], ['abrirC', 'Abrir'], ['sairC', 'Sair']], turno: [['pedir', 'Estoque'], ['melhorias', 'Melhorar'], ['fecharC', 'Encerrar']], rua: [['equipe', 'Equipe'], ['voltar', 'Voltar à igreja']] };
function navegar() { const k = fase === 'cantina' && turno?.E.aberto ? 'turno' : fase; if (!BOTOES[k] || $('nav').dataset.k === k) return; $('nav').dataset.k = k; $('nav').innerHTML = BOTOES[k].map(([a, b]) => `<button data-n="${a}" class="${a === 'abrirC' ? 'forte' : ''}">${b}</button>`).join(''); }
const TELAS = { loja, equipe, mapa, roupas: armario, arrumar: () => arrumar(), pedir: () => pedir(), melhorias: () => melhorias(), abrirC: () => abrirTurno(), fecharC: () => { turno.E.fechando = true; aviso('Fechando: só quem já está dentro termina.'); }, sairC: () => sairCantina(), voltar: () => irPara('igreja') };
$('nav').onclick = e => { const n = e.target.dataset.n; if (!n || presa()) return; Som.acordar(); if (folhaAtual) fechar(); TELAS[n](); };

// ---------- bairro ----------
function pracaNova(novo) { Som.fx.festa(); const mostra = () => setTimeout(() => (fase === 'rua' || fase === 'livre') && (folhaAtual ? mostra() : folha('praca', topo('A praça mudou!', false) + `<p>${novo.nome}. O cuidado de vocês está aparecendo no bairro.</p><p class="sub">Comunhão +5. Confiança +5.</p><div class="botoes"><button class="forte grande" data-f="fechar">Que bom!</button></div>`)), 1200); mostra(); }
function entrarRua(x = 0, yaw = 2.5) {
  fechar(); tirarGente(); rua?.some(); M.seta.visible = false; rua = novaRua();
  Som.fx.porta(); rua.entrar(); heroi.modo = 'parado'; ir(x, 2.6); heroi.g.rotation.y = yaw; cam.yaw = yaw; cam.pitch = .16; modo('rua'); filmar(0, 0, true);
  if (!s.viuRua) { s.viuRua = true; folha('guiaRua', topo('Este é o seu bairro', false) + `<p>Use as tarefas da semana para cuidar das pessoas:</p><p><b>Convidar:</b> converse com quem passa.<br><b>Cestas:</b> monte na mesa ao lado da porta e leve às casas com luz dourada.<br><b>Visitar:</b> bata nas outras casas com luz.<br><b>Mutirão:</b> recolha o lixo da praça.</p><p class="sub">A praça melhora conforme vocês ajudam.</p><div class="botoes"><button class="forte grande" data-f="fechar">Vamos lá</button></div>`); }
  salvar();
}
function sairRua() { fechar(); rua.some(); rua = null; fase = 'livre'; M.seta.visible = false; }
function irPara(lugar) {
  if (lugar === 'cantina') { if (!s.cantina) { const e = C.abrir(s); if (e) return aviso(e); Som.fx.festa(); } sairRua(); Som.fx.porta(); return entrarCantina(); }
  Som.fx.porta(); sairRua(); M.montarSala(s); M.telas(s.igreja); const P = M.plantaAtual(); ir(0, P.z - 2.2); heroi.modo = 'parado'; heroi.g.rotation.y = 0; cam.yaw = 0; cam.pitch = .42; modo('livre'); filmar(0, 0, true); salvar();
}
// conversa na casa de uma família: duas respostas, a que escuta vale mais
let resposta = null;
function conversa(v, fim) { const l = [['1', v.boa], ['0', v.outra]]; if (Math.random() < .5) l.reverse(); resposta = fim; folha('conversa', topo(v.quem, false) + `<p>“${v.fala}”</p><div class="opcoes">${l.map(([k, t]) => `<button data-f="responder" data-v="${k}">${t}</button>`).join('')}</div>`, null); }
const fimVisita = boa => { const r = BR.responder(s, boa); if (r.erro) return r.erro; Som.fx.bom(); if (r.novo) pracaNova(r.novo); placar(); salvar(); return boa ? 'A visita fez muito bem. Comunhão +10' : 'A família agradeceu. Comunhão +5'; };
F.responder = k => { const r = resposta; resposta = null; fechar(); const m = r(k === '1'); if (m) aviso(m); };

// ---------- cantina ----------
const falaC = { toque: () => Som.fx.toque(), bom: () => Som.fx.bom(), ruim: () => Som.fx.ruim(), compra: () => Som.fx.compra(), moeda: () => Som.fx.moeda(), caixa: () => Som.fx.caixa() };
function entrarCantina() {
  const nova = !s.cantina.turnos && !s.cantina.total; M.clima(); M.montarSala(s, true); heroi.modo = 'parado'; tirarGente(); ir(0, 1.7); heroi.g.rotation.y = 0; cam.yaw = 0; cam.pitch = .42;
  turno = criarTurno(s, { criar, seguir, virar, balao, fx: falaC, heroi, mudou(r) { if (r) { aviso(r.chave ? (s.espaco === 'sala' ? 'A chave do salão é de vocês!' : 'Missão cumprida! Comunhão e confiança subiram.') : `${rs(r.v)} no cofre`); if (r.chave) { Som.fx.festa(); premio(); } } placar(); salvar(); }, acabou: fimTurno });
  turno.chamarEquipe(R.naArea(s, 'cantina').map(p => ({ ap: apDe(p), quem: p, nota: R.notaNa(p, 'cantina') }))); M.seta.visible = false; modo('cantina'); filmar(0, 0, true); salvar();
  if (turno.retomar()) { aviso('O expediente continua de onde parou.'); modo('cantina'); }
  if (nova) folha('guia', topo('A cantina é de vocês!', false) + `<p>As pessoas se servem no balcão, sentam e deixam o dinheiro na mesa.</p><p>1. Limpe a mesa e recolha o dinheiro.<br>2. Leve o dinheiro ao cofre verde.<br>3. Quando um produto acabar, peça uma caixa e leve até o balcão.</p><p class="sub">Junte ${rs(C.MISSAO)} no cofre para ganhar a chave do salão. Cada expediente usa uma tarefa da semana. Se você não abrir nas três semanas seguintes, a equipe abre sozinha.</p><div class="botoes"><button class="forte grande" data-f="fechar">Entendi</button></div>`);
}
function sairCantina() { fechar(); turno.some(); turno = null; fase = 'livre'; entrarRua(6, 2.4); }
function abrirTurno() { const e = C.comecar(s); if (e) return aviso(e); turno.comecar(); Som.fx.festa(); aviso('Portas abertas!'); modo('cantina'); salvar(); }
function fimTurno(x) {
  C.guardarTurno(s, x.rendeu);
  modo('cantina'); salvar(); const mesa = s.cantina.lugares.reduce((n, l) => n + l.v, 0);
  folha('fimC', topo('Fim do expediente', false) + `<div class="res"><span>Pessoas atendidas</span><b>${x.atendidos}</b><span>Foram embora sem comprar</span><b>${x.perdidos}</b><span>Convidadas para o culto</span><b>${x.convites}</b><span class="total">Vendas desta tarde</span><b class="total">${rs(x.rendeu)}</b></div><p class="sub">Nas próximas ${C.SOZINHA} semanas, se você não abrir, a equipe abre e guarda ${rs(C.sobra(x.rendeu))} por semana.</p>${mesa || s.cantina.bolso ? `<p>Ainda há ${rs(mesa + s.cantina.bolso)} fora do cofre. Recolha e guarde.</p>` : ''}${x.perdidos > 2 ? '<p class="sub">Muita gente desistiu. Peça caixas antes de abrir e coloque alguém da Equipe na Cantina.</p>' : ''}<div class="botoes"><button class="forte grande" data-f="fechar">Continuar</button></div>`);
}
function premio() { setTimeout(() => { if (fase !== 'cantina') return; if (folhaAtual) return premio(); folha('premio', topo('Missão cumprida!', false) + (s.espaco === 'sala' ? `<p>O dono do Salão da Avenida Central viu o cuidado de vocês com o bairro e entregou a chave.</p><p>A mudança não custa nada, nem caução. Abra o Mapa quando quiser ir.</p><p class="sub">O aluguel do salão é maior: ${rs(ESPACOS.salao.aluguel)} por mês.</p>` : '<p>O bairro inteiro fala da cantina. Comunhão e confiança subiram 10 pontos.</p>') + '<div class="botoes"><button class="forte grande" data-f="fechar">Que alegria!</button></div>'); }, 900); }
function pedir() {
  const c = s.cantina; folha('pedir', topo('Caixas e preços') + `<p class="sub">Em caixa: ${rs(s.caixa)}. As caixas chegam na hora, ao lado da porta. Cabem ${C.ESPERA}; agora há ${c.caixas.length}.</p><div class="lista">${Object.entries(C.PRODUTOS).map(([t, p]) => `<div class="item"><span><b>${p.nome}</b><small>No balcão: ${c.estoque[t]} de ${C.CABE}. Caixa com ${C.POR_CAIXA}</small></span><button data-f="pedirCaixa" data-v="${t}" ${s.caixa < p.caixa || c.caixas.length >= C.ESPERA ? 'disabled' : ''}>${rs(p.caixa)}</button>${precinho('precoCantina', t, C.precoDe(c, t), C.precoBase(c, t), L.faixa(C.precoBase(c, t)), L.etiqueta(C.precoDe(c, t), C.precoBase(c, t)))}</div>`).join('')}</div>`);
}
F.pedirCaixa = t => { const e = C.pedir(s, t); if (e) return aviso(e); Som.fx.compra(); turno.arrumar(); aviso(`Caixa de ${C.PRODUTOS[t].nome.toLowerCase()} na entrada`); pedir(); placar(); salvar(); };
function melhorias() { folha('melhorias', topo('Melhorar a cantina') + `<p class="sub">Em caixa: ${rs(s.caixa)}</p><div class="lista">${Object.entries(C.MELHORIAS).map(([id, m]) => { const e = C.podeMelhorar(s, id), n = s.cantina.melhorias[id] || 0; return `<div class="item"><span><b>${m.nome}</b><small>${m.efeito}${m.max > 1 ? `. Você tem ${n} de ${m.max}` : ''}</small></span><button data-f="melhorar" data-v="${id}" ${e ? 'disabled' : ''}>${n >= m.max ? 'Pronto' : rs(m.preco)}</button></div>`; }).join('')}</div>`); }
F.melhorar = id => { const e = C.melhorar(s, id); if (e) return aviso(e); Som.fx.compra(); turno.arrumar(); aviso(C.MELHORIAS[id].nome + ': pronto!'); melhorias(); placar(); salvar(); };

// ---------- arrumar e posicionar ----------
let obra = null; // { item, novo, original }
function arrumar() { modo('arrumar'); obra = null; M.marcar(null); folha('arrumar', topo('Arrumar a sala', false) + '<p>Toque em um móvel para mover, girar ou vender.</p><div class="botoes"><button class="forte" data-f="sairObra">Pronto</button></div>'); }
function posicionar(item, novo) { modo('arrumar'); obra = { item, novo, original: { ...item } }; if (novo) M.porItem(item); painelObra(); }
function painelObra() {
  const { item, novo } = obra, d = ITENS[item.t], ok = R.cabe(s, item, item); M.mover(item); M.marcar(item, ok);
  folha('obra', topo(d.nome, false) + `<p class="sub">${ok ? `Arraste pelo chão para escolher o lugar.${novo ? ` Custa ${rs(d.preco)}. Em caixa: ${rs(s.caixa)}.` : ''}` : R.cabeMovel(s, item, item) ? 'Aqui falta espaço para quem canta ou toca. Arraste para outro lugar.' : 'Aqui não cabe. Arraste para outro lugar.'}</p><div class="botoes"><button class="leve" data-f="${novo ? 'desistir' : 'vender'}">${novo ? 'Sair' : 'Vender por ' + rs(Math.round(d.preco / 2))}</button><button class="leve" data-f="girar">Girar</button><button class="forte" data-f="colocar" ${ok ? '' : 'disabled'}>${novo ? 'Colocar' : 'Deixar aqui'}</button></div>`);
}
F.girar = () => { obra.item.r = (obra.item.r + 1) % 4; Som.fx.toque(); painelObra(); };
F.colocar = () => { const { item, novo } = obra, t = item.t; if (!R.cabe(s, item, item)) return;
  if (novo) { if (s.caixa < ITENS[t].preco) return; s.caixa -= ITENS[t].preco; s.itens.push(item); Som.fx.compra(); M.telas(s.igreja); salvar();
    const v = ITENS[t].lugar && s.caixa >= ITENS[t].preco && R.acharVaga(s, t); aviso(`${ITENS[t].nome} no lugar. Em caixa: ${rs(s.caixa)}`);
    if (v) { v.r = item.r; return posicionar(v, true); } F.sairObra(); if (t === 'lojinha') lojinha(); return; }
  Som.fx.toque(); salvar(); arrumar(); };
F.desistir = () => { M.tirarItem(obra.item); F.sairObra(); };
F.vender = () => { const i = obra.item; s.itens.splice(s.itens.indexOf(i), 1); M.tirarItem(i); s.caixa += Math.round(ITENS[i.t].preco / 2); Som.fx.compra(); salvar(); arrumar(); if (i.t === 'lojinha' && L.emEstoque(s)) aviso('O estoque da loja ficou guardado para o próximo balcão.'); };
F.sairObra = () => { obra = null; M.marcar(null); modo('livre'); fechar(); };
function arrastarObra(x, y) { const p = M.pontoNoChao(x, y), P = M.plantaAtual(); if (!p) return; const q = v => Math.round(v * 4) / 4; const c = (v, m) => Math.max(-m, Math.min(m, v)); obra.item.x = q(c(p.x, P.x)); obra.item.z = q(c(p.z, P.z)); painelObra(); }

// ---------- pessoas da cena ----------
function criar(ap, x, z, ry = 0) { const p = new Pessoa(ap); p.g.position.set(x, M.altura(z), z); p.g.rotation.y = ry; cena.add(p.g); return p; }
function ir(x, z) { heroi.g.position.set(x, M.altura(z), z); }
function seguir(p, dt, vel = 1.9) { const a = p.rota?.[0]; if (!a) return true; const g = p.g.position, dx = a[0] - g.x, dz = a[1] - g.z, d = Math.hypot(dx, dz); p.modo = 'andar'; p.vel = vel; if (d < vel * dt + .02) { g.x = a[0]; g.z = a[1]; p.rota.shift(); return !p.rota.length; } g.x += dx / d * vel * dt; g.z += dz / d * vel * dt; g.y = M.altura(g.z); virar(p, Math.atan2(-dx, -dz), dt); return false; }
function virar(p, a, dt) { let d = (a - p.g.rotation.y) % (Math.PI * 2); if (d > Math.PI) d -= Math.PI * 2; if (d < -Math.PI) d += Math.PI * 2; p.g.rotation.y += d * Math.min(1, dt * 11); }
// ---------- corpo: ninguém entra em ninguém ----------
const CORPO = .48, frente = R.frenteDe;
const sentadoEm = p => p.modo === 'sentado' || p.modo === 'orarSentado' || p.est === 'mesa';
// quem chega espera quem vai à frente e contorna quem está parado
function seguirGente(p, dt, vel) {
  const a = p.rota?.[0], g = p.g.position; if (!a) return true; const fz = a[1] - g.z, corredor = !p.desvio && p.rota.length > 2 && Math.abs(fz) > .6, dx = a[0] - g.x, dz = corredor ? Math.sign(fz) * .55 : fz, l = Math.hypot(dx, dz) || 1, ux = dx / l, uz = dz / l; let lado = 0;
  for (const q of [...gente, heroi]) { if (q === p || sentadoEm(q)) continue; const x = q.g.position.x - g.x, z = q.g.position.z - g.z, d = Math.hypot(x, z), f = x * ux + z * uz; if (d > 1.1 || f < .05) continue;
    if (q.chega && q.rota?.length && gente.indexOf(q) < gente.indexOf(p)) { if (d < .72) { p.modo = 'parado'; return false; } continue; }
    const c = ux * z - uz * x; if (Math.abs(c) < .6) lado += (c > 0 ? 1 : -1) * (1.1 - d) * 2.2; }
  if ((lado || corredor) && l > .5) { const m = Math.max(-1.6, Math.min(1.6, lado)), vx = ux + uz * m, vz = uz - ux * m, n = Math.hypot(vx, vz), k = vel * dt / n, P = M.plantaAtual(), nx = Math.max(-P.x + .3, Math.min(P.x - .3, g.x + vx * k)), nz = g.z + vz * k;
    if (moveis().some(f => Math.abs(nx - f.x) < f.w / 2 + .16 && Math.abs(nz - f.z) < f.d / 2 + .16)) return seguir(p, dt, vel); // sem espaço para desviar: pede passagem
    p.modo = 'andar'; p.vel = vel; g.x = nx; g.z = nz; g.y = M.altura(g.z); virar(p, Math.atan2(-vx, -vz), dt); if (p.rota.length > 1 && Math.hypot(a[0] - g.x, a[1] - g.z) < (p.desvio ? .12 : .35)) p.rota.shift(); return false; }
  return seguir(p, dt, vel);
}
// separa os corpos sem mexer no caminho de cada um, para ninguém travar: o corpo visível desliza em volta do outro
function folgas(dt) {
  const L = [...gente, ...((rua || turno)?.pes || [])].filter(p => { if (!sentadoEm(p)) return true; p.fx = p.fz = 0; return false; }), volta = Math.max(0, 1 - dt * 3.5), MAX = .55;
  for (const p of L) { p.fx *= volta; p.fz *= volta; }
  for (let n = 0; n < 4; n++) for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) {
    const p = L[i], q = L[j], a = p.g.position, b = q.g.position; let x = a.x + p.fx - b.x - q.fx, z = a.z + p.fz - b.z - q.fz, d = Math.hypot(x, z); if (d >= CORPO) continue;
    if (d < .02) { x = Math.cos(i * 2.4); z = Math.sin(i * 2.4); } else { x /= d; z /= d; } const m = (CORPO - d) / 2 + .002, tx = (x - z * .7) * m, tz = (z + x * .7) * m; // empurra para fora e um pouco para o lado
    p.fx += tx; p.fz += tz; q.fx -= tx; q.fz -= tz; for (const o of [p, q]) { const l = Math.hypot(o.fx, o.fz); if (l > MAX) { o.fx *= MAX / l; o.fz *= MAX / l; } } }
  if (rua || turno || !L.some(p => p.fx || p.fz)) return; const F_ = moveis(), dentro_ = (x, z) => F_.some(f => Math.abs(x - f.x) < f.w / 2 + .1 && Math.abs(z - f.z) < f.d / 2 + .1); // o desvio não empurra ninguém para dentro de um móvel
  for (const p of L) { const g = p.g.position; if ((p.fx || p.fz) && dentro_(g.x + p.fx, g.z + p.fz) && !dentro_(g.x, g.z)) { if (!dentro_(g.x + p.fx, g.z)) p.fz = 0; else if (!dentro_(g.x, g.z + p.fz)) p.fx = 0; else p.fx = p.fz = 0; } }
}
const apDe = p => ({ ...vestir(aparencia(p.semente, p.mulher), p.usa), cracha: p.area && AREAS[p.area].cor });
const rostoDe = d => vestir(aparencia(d.semente), d.usa); // quem comprou na loja volta com o mesmo rosto

function tirarGente() { gente.forEach(p => p.some()); gente = []; }
// quem tem uma área fica no seu posto durante a semana
// lugar e gesto de quem serve no louvor: atrás do microfone ou do instrumento, de frente para o povo
function lugarNaBanda(b, p, usados = []) {
  const c = b.cantam.find(x => x.p === p && x.item), t = b.tocam.find(x => x.p === p), i = (c || t)?.item; if (!i) return null; const livre = t && i.t === 'violao' && b.mics[b.tocam.filter(x => x.item.t === 'violao').indexOf(t)], j = livre || i; // quem toca violão aproveita o microfone livre
  const P = M.plantaAtual(), ok = k => R.cabeGente(s, k, k) && !usados.some(u => Math.hypot(u[0] - R.lugarDe(k)[0], u[1] - R.lugarDe(k)[1]) < .6), onde = ok(j) ? j : ok(i) ? i : null; let q = onde && R.lugarDe(onde);
  if (!q) { if (i.t !== 'violao') return null; q = R.vagaEmPe(s, i.x, i.z, usados); if (!q) return null; } // sem espaço ali: o violão vai para o ponto livre mais perto; os outros cantam em pé
  return { x: q[0], z: Math.max(-P.z + .25, q[1]), ry: Math.PI - (onde ? onde.r * Math.PI / 2 : 0), gesto: { violao: 'violao', teclado: 'teclar', bateria: 'bater', microfone: 'cantar' }[i.t], item: i };
}
function naBanda(p, l, usados) { usados.push([l.x, l.z]); const b = criar(apDe(p), l.x, l.z, l.ry); return Object.assign(b, { quem: p, posto: true, giro: l.ry, modo: 'parado' }); }
function pegar(b, l) { // violão no colo, baquetas na mão; o suporte vazio sai de cena até a pessoa sair
  const o = b.ossos, tem = []; b.gesto = l.gesto; b.toca = l.gesto !== 'cantar';
  if (l.gesto === 'violao') { const v = MOVEIS.violaoNaMao(); v.position.set(.07, 1.04, -.2); v.rotation.set(-.1, .1, 1.15); b.corpo.add(v); tem.push(v); M.mostrarItem(l.item, false); }
  if (l.gesto === 'bater') for (const [k, x] of [[AD, 1], [AE, -1]]) { const v = MOVEIS.baqueta(); v.position.set(x * .02, -.3, -.03); v.rotation.x = -.55; o[k].add(v); tem.push(v); }
  b.larga = () => { tem.splice(0).forEach(v => { v.removeFromParent(); v.geometry.dispose(); }); if (l.gesto === 'violao') M.mostrarItem(l.item, true); b.gesto = null; b.toca = false; }; const some = b.some.bind(b); b.some = () => { b.larga(); some(); };
}
function posto(p, k, usados) { const q = R.vagaEmPe(s, ...R.postoDe(s, p.area, k), usados); if (!q) return null; usados.push(q); const b = criar(apDe(p), ...q, Math.atan2(q[0], q[1] - (p.area === 'louvor' ? 60 : 0))); return Object.assign(b, { quem: p, posto: true, giro: b.g.rotation.y }); }
function equipeEmCena() { tirarGente(); if (!heroi) return; const n = {}, usados = [[heroi.g.position.x, heroi.g.position.z]], bd = R.banda(s), perto = l => Math.hypot(l.x - usados[0][0], l.z - usados[0][1]) < .6; for (const p of [...s.pessoas].sort((a, b) => (b.area === 'louvor') - (a.area === 'louvor'))) if (p.serve) { const l = p.area === 'louvor' && lugarNaBanda(bd, p, usados), b = l && !perto(l) ? naBanda(p, l, usados) : posto(p, n[p.area] = (n[p.area] ?? -1) + 1, usados); if (b) gente.push(b); } }
function passoEquipe(dt) { const g = heroi.g.position; for (const p of gente) { const q = p.g.position, d = Math.hypot(q.x - g.x, q.z - g.z); if (d < 2.2 && !p.viu) { p.viu = true; p.acenou = 1.6; } if (d > 4) p.viu = false; p.acenou = Math.max(0, (p.acenou || 0) - dt); p.modo = p.acenou ? 'acenar' : 'parado'; virar(p, d < 2.6 ? Math.atan2(q.x - g.x, q.z - g.z) : p.giro, dt * .5); } }
// nome e área de quem serve e está mais perto
function etiqueta() {
  let m = null, d = 2.8; if ((fase === 'livre' || fase === 'acolhida' || fase === 'cantina') && !folhaAtual) for (const p of [...gente, ...(turno?.pes || [])]) if (p.quem && !p.chega) { const q = p.g.position.distanceTo(heroi.g.position); if (q < d) { d = q; m = p; } }
  const e = $('etiqueta'); if (m) { proj.copy(m.g.position).setY(m.g.position.y + 1.95).project(camera); if (proj.z > 1 || Math.abs(proj.x) > 1) m = null; } e.hidden = !m; if (!m) return;
  const t = m.quem.pastor ? `${PA.titulo(m.quem)} ${m.quem.nome}` : `${m.quem.nome} · ${AREAS[m.quem.area]?.nome || (m.quem.energia < 60 ? 'Descansando' : 'Sem área')}`; if (e.textContent !== t) e.textContent = t; const w = e.offsetWidth / 2 + 8; e.style.translate = `calc(${Math.min(innerWidth - w, Math.max(w, (proj.x + 1) / 2 * innerWidth))}px - 50%) ${Math.max($('hud').getBoundingClientRect().bottom + 6, (1 - proj.y) / 2 * innerHeight)}px`;
}

// ---------- culto ----------
function escolherCulto() {
  const fraco = PA.semForcas(s), px = PA.auxiliares(s), folgado = px.filter(p => p.energia >= PA.CANSA); if (fraco && !folgado.length) return aviso('Cansaço alto demais. Use uma tarefa para descansar.');
  if (!s.cultos) return comecarCulto('celebracao');
  const l = Object.entries(CULTOS).map(([id, c]) => ({ id, c, e: R.podeCulto(s, id) })).sort((a, b) => !!a.e - !!b.e);
  const dir = folgado.find(p => p.id === quemDirige) || (fraco ? folgado[0] : null); quemDirige = dir ? dir.id : 0;
  const quem_ = px.length ? `<h3>Quem dirige?</h3><div class="chips"><button data-f="dirige" data-v="0" class="${dir ? '' : 'on'}" ${fraco ? 'disabled' : ''}>Eu${fraco ? ' (precisa descansar)' : ''}</button>${px.map(p => `<button data-f="dirige" data-v="${p.id}" class="${dir === p ? 'on' : ''}" ${p.energia < PA.CANSA ? 'disabled' : ''}>${PA.titulo(p)} ${esc(p.nome)}${p.energia < PA.CANSA ? ' (descansando)' : ''}</button>`).join('')}</div><p class="sub">${dir ? 'Você assiste e descansa. O resultado depende das notas e da experiência de quem dirige.' : 'Você conduz cada parte do culto.'}</p>` : ''; if (dir) for (const x of l) x.e ||= PA.podeDirigir(s, dir, x.id);
  folha('cultos', topo('Qual culto?') + quem_ + (s.seguidos.n >= R.ROTINA - 2 ? `<p class="sub">Vocês fizeram ${CULTOS[s.seguidos.tipo].nome.toLowerCase()} ${s.seguidos.n} domingos seguidos. Variar mantém a comunhão viva.</p>` : '') + [[`Neste domingo, ${domingoDe(s.semana)}º do mês`, l.filter(x => !x.c.dia && !x.e)], ['Antes do domingo', l.filter(x => x.c.dia && !x.e)], ['Ainda não dá', l.filter(x => x.e)]].filter(g => g[1].length).map(([quando, l]) => `<h3>${quando}</h3>${quando === 'Antes do domingo' ? '<p class="sub">Usa uma tarefa da semana. O culto de domingo continua.</p>' : ''}<div class="lista">${l.map(({ id, c, e }) => `<div class="item"><span><b>${c.nome}</b><small>${e || (id === 'casamento' ? nomes(s.noivos).join(' e ') + ' vão se casar.' : (c.dia ? c.dia + '. ' : '') + c.sobre)}</small></span><button data-f="culto" data-v="${id}" ${e ? 'disabled' : ''}>Fazer</button></div>`).join('')}</div>`).join(''));
}
const nomes = ids => ids.map(i => esc(s.pessoas.find(p => p.id === i)?.nome || ''));
let quemDirige = 0; F.dirige = id => { quemDirige = +id; Som.fx.toque(); escolherCulto(); };
F.culto = id => { const d = PA.auxiliares(s).find(p => p.id === quemDirige); if (!(PA.semForcas(s) && !d) && !R.podeCulto(s, id) && !(d && PA.podeDirigir(s, d, id))) comecarCulto(id, d); };
// cada tipo de culto é uma lista de etapas
const ETAPAS = { acolhida: comecarAcolhida, louvor: comecarLouvor, mensagem: () => comecarMensagem(0), oracao: () => comecarVisita('oracao'), ceia: () => comecarVisita('ceia'), batismo: comecarBatismo, cerimonia: comecarCerimonia, consagra: comecarConsagra, assistir: comecarAssistir };
function seguir_() {
  const c = culto, e = c.etapas[0];
  if (e && c.feitas === 1 && !c.viuImprevisto && !c.dir) { c.viuImprevisto = true; const i = R.sortearImprevisto(s); if (i) return mostrarImprevisto(i); }
  c.feitas++; c.etapas.shift(); e ? ETAPAS[e]() : encerrar();
}
function mostrarImprevisto(i) {
  modo('imprevisto'); culto.imp = i; Som.fx.ruim(); heroi.modo = 'parado'; if (i.id === 'luz') M.clima('noite');
  folha('imprevisto', topo('Imprevisto!', false) + `<p>${i.t}</p><div class="opcoes">${i.op.map((o, k) => { const falta = o.area && !R.naArea(s, o.area).length; return `<button data-f="resolver" data-v="${k}" ${falta ? 'disabled' : ''}>${o.t}${falta ? ` <small>(ninguém em ${AREAS[o.area].nome})</small>` : ''}</button>`; }).join('')}</div>`);
}
F.resolver = k => { const o = culto.imp.op[k]; if (culto.n.imprevisto !== undefined) return; culto.n.imprevisto = o.v; o.v >= .6 ? Som.fx.bom() : Som.fx.ruim(); folha('resolvido', topo(o.v >= .6 ? 'Resolvido' : 'Não foi o melhor caminho', false) + `<p>${o.r}</p><div class="botoes"><button class="forte grande" data-f="continuar">Continuar o culto</button></div>`); };
F.continuar = () => { M.clima(CULTOS[culto.tipo].luz); seguir_(); };
function comecarCulto(tipo, dir = null) {
  fechar(); tirarGente(); const P = M.plantaAtual(), povo = R.chamarPovo(s, Math.random, tipo), tot = R.totais(s);
  const C = CULTOS[tipo], temas = R.sortearTemas(s, tipo); M.clima(C.luz);
  culto = { tipo, dir, etapas: dir ? ['assistir'] : [...C.etapas], feitas: 0, povo, tot, t: 0, fila: [], saudados: 0, auto: 0, temas, n: { acolhida: 0, louvor: 0, ...(C.temas ? { mensagem: 0 } : {}) } };
  const lugares = s.itens.filter(i => ITENS[i.t].lugar).sort((a, b) => a.z - b.z + (Math.random() - .5) * 1.5);
  const usados = [culto.rege = R.lugarDeReger(s)], bd = culto.banda = R.banda(s, dir), equipe = []; // o primeiro é o lugar de quem conduz o louvor
  for (const p of [...bd.tocam, ...bd.cantam].map(x => x.p)) { const l = lugarNaBanda(bd, p, usados); if (!l) { equipe.push(p); continue; } const b = naBanda(p, l, usados); pegar(b, l); gente.push(b); }
  const fica = (p, k, mais) => { const b = posto(p, k, usados); if (b) { gente.push(Object.assign(b, mais)); } return b; };
  equipe.forEach((p, k) => fica(p, k, { canta: true }));
  const rec = R.naArea(s, 'recepcao'); rec.forEach((p, k) => { const ry = k % 2 ? 2.2 : -2.2; gente.push(Object.assign(criar(apDe(p), k % 2 ? 1.25 : -1.25, P.z - 1.3 - (k >> 1) * .8, ry), { recebe: true, quem: p, giro: ry })); usados.push([gente.at(-1).g.position.x, gente.at(-1).g.position.z]); });
  const outros = s.pessoas.filter(p => p.serve && p !== dir && p.area !== 'louvor' && p.area !== 'recepcao' && p.area !== 'midia'); R.naArea(s, 'midia').forEach((p, k) => fica(p, k)); const nReg = Math.max(0, povo.regulares - povo.emPe); outros.splice(nReg).forEach((p, k) => fica(p, k)); // ninguém que serve fica de fora
  const voltam = L.embaralhar(L.donos(s).filter(() => Math.random() < .8));
  for (let k = 0; k < nReg + povo.visitantes; k++) { const vis = k >= nReg, dono = !vis && !outros[k] && voltam.pop(); culto.fila.push({ ap: !vis && outros[k] ? apDe(outros[k]) : dono ? rostoDe(dono) : aparencia(), quem: vis ? null : outros[k], vis, lugar: lugares[k] }); }
  culto.fila.sort((a, b) => Math.round((a.lugar.z - b.lugar.z) / .4) || Math.abs(b.lugar.x) - Math.abs(a.lugar.x)); culto.total = culto.fila.length; culto.passo = Math.min(2, 30 / Math.max(1, culto.total));
  if (dir || C.etapas[0] !== 'acolhida') { // vigília: todos já estão no lugar
    for (const f of culto.fila) { const a = f.lugar, p = criar(f.ap, a.x, a.z, -a.r * Math.PI / 2); Object.assign(p, { vis: f.vis, quem: f.quem, sentar: a, giro: p.g.rotation.y, modo: 'sentado' }); gente.push(p); } culto.fila = [];
    if (!dir) gente.forEach(p => { if (p.toca || p.posto) p.modo = 'orar'; }); }
  seguir_();
}
function comecarAcolhida() {
  const P = M.plantaAtual();
  ir(.9, P.z - 2.1); heroi.g.rotation.y = Math.PI; cam.yaw = Math.PI; cam.pitch = .42; M.telas('Bem-vindos'); modo('acolhida'); Som.fx.festa();
}
const OLAS = ['Que alegria!', 'Que bom ter você aqui', 'A paz!', 'Fique à vontade', 'Como foi a semana?'];
function passoAcolhida(dt) {
  const c = culto, P = M.plantaAtual(); c.t += dt;
  if (c.fila.length && c.t > c.passo && !gente.some(p => p.chega && !p.sentou && p.g.position.z > P.z + .5)) { c.t = 0; const f = c.fila.shift(), a = f.lugar, p = criar(f.ap, (Math.random() - .5) * .8, P.z + 1.2); const r = a.r * Math.PI / 2; Object.assign(p, { vis: f.vis, quem: f.quem, chega: true, sentar: a, ...(c.mapa ??= R.mapaChegada(s))(a), giro: -r }); gente.push(p); }
  for (const p of gente) { if (p.cumpre > 0) { apertar(p, dt); continue; } if (p.chega && !p.sentou && seguirGente(p, dt, 1.75)) { p.sentou = true; p.modo = 'sentado'; p.g.rotation.y = p.giro; } if (p.recebe) receber(p, dt); }
  if (!c.fila.length && gente.every(p => !p.chega || p.sentou)) { c.n.acolhida = c.saudados / Math.max(1, c.total); seguir_(); }
}
// quem serve na recepção aperta a mão de quem entra, sem tirar a vez de quem joga
function receber(p, dt) {
  if (p.com) { if (p.com.cumpre > 0 && p.com.por === p) return; p.com = null; p.folga = .25; }
  virar(p, p.giro, dt); p.modo = 'parado'; if ((p.folga = Math.max(0, (p.folga || 0) - dt)) > 0) return; const g = p.g.position, h = heroi.g.position;
  const q = gente.find(q => q.chega && !q.sentou && !q.ola && !q.rec && !(q.cumpre > 0) && q.g.position.distanceTo(g) < 1.55 && q.g.position.distanceTo(h) > 1.7); if (!q) return;
  q.rec = true; q.por = p; p.com = q; q.cumpre = 1.7; q.longe = false; if (Math.random() < .5) balao(p, ['Bem-vindo!', 'A paz!', 'Que alegria!'][Math.floor(Math.random() * 3)].replace('Bem-vindo', q.ap.mulher ? 'Bem-vinda' : 'Bem-vindo'));
}
function pertoParaSaudar() { let m = null, d = 2; for (const p of gente) if (p.chega && !p.ola) { const q = p.g.position.distanceTo(heroi.g.position); if (q < d) { d = q; m = p; } } return m; }
function saudar(p) { p.ola = true; p.por = null; culto.saudados++; balao(p, OLAS[culto.saudados % OLAS.length]); Som.fx.toque(); p.longe = gente.some(q => q !== p && q.cumpre > 0); p.cumpre = p.longe ? .8 : 1.9; if (!p.longe) virar(heroi, Math.atan2(heroi.g.position.x - p.g.position.x, heroi.g.position.z - p.g.position.z), 1); if (navigator.vibrate) try { navigator.vibrate(12); } catch {} }

// a pessoa chega perto, os dois apertam as mãos e ela segue para o lugar
function apertar(p, dt) {
  const q0 = p.por || heroi, g = p.g.position, h = q0.g.position, dx = h.x - g.x, dz = h.z - g.z, d = Math.hypot(dx, dz) || 1; p.cumpre -= dt; if (d > 2.3) { p.cumpre = 0; return; } virar(p, Math.atan2(-dx, -dz), dt); if (p.longe) { p.modo = 'acenar'; return; } // já há alguém na frente: acena e segue
  if (!p.por && olhos()) { let v = (Math.atan2(dx, dz) - cam.yaw) % (Math.PI * 2); if (v > Math.PI) v -= Math.PI * 2; if (v < -Math.PI) v += Math.PI * 2; cam.yaw += v * Math.min(1, dt * 7); cam.baixo += (((p.ap.escala || 1) < .8 ? .42 : .06) - (cam.baixo)) * Math.min(1, dt * 5); } // em primeira pessoa, olha para quem cumprimenta
  const eu = q0.ap.escala || 1, ele = p.ap.escala || 1, junto = .84 - Math.min(.14, Math.abs(eu - ele) * .5); q0.outro = ele; p.outro = eu; q0.dist = p.dist = Math.max(.6, Math.min(.95, d));
  if (d > junto + .02 && p.cumpre > .7) { const k = Math.min(d - junto, 1.7 * dt) / d, nx = g.x + dx * k, nz = g.z + dz * k; if (gente.some(q => q !== p && !sentadoEm(q) && Math.hypot(q.g.position.x - nx, q.g.position.z - nz) < .5)) { p.longe = true; p.cumpre = .8; return; } g.x += dx * k; g.z += dz * k; p.modo = 'andar'; p.vel = 1.5; return; }
  p.cumpre = Math.min(p.cumpre, .95); p.modo = 'apertar'; if (p.por) { q0.modo = 'apertar'; virar(q0, Math.atan2(dx, dz), dt); return; } if (heroi.modo !== 'andar') { heroi.acena = .12; heroi.gesto = heroi.modo = 'apertar'; virar(heroi, Math.atan2(dx, dz), dt); }
}

function comecarLouvor() {
  modo('louvor'); ir(...culto.rege); culto.quadro = enquadrar(); heroi.g.rotation.y = Math.PI; heroi.modo = 'parado'; M.telas('Louvor');
  const pede = CULTOS[culto.tipo].musica, l = R.rodizio(s, CANCOES, pede), rec = `${culto.saudados} de ${culto.total} pessoas cumprimentadas por você.${R.forcaArea(s, 'recepcao') && culto.saudados < culto.total ? ' A recepção ajudou com as outras.' : ''}`;
  if (l[0]) Som.baixar('musicas/' + l[0] + '.mp3');
  folha('pre', topo('Qual música?', false) + `<p class="sub">${formacao()} ${rec} Toque quando o círculo chegar ao anel dourado.</p><div class="lista">${l.map((id, i) => `<div class="item"><span><b>${CANCOES[id].nome}</b><small>${i ? '' : 'É a vez dela. '}${MUSICAS[CANCOES[id].estilo].sobre}${CANCOES[id].estilo === pede ? '. Combina com este culto' : ''}</small></span><button data-f="louvar" data-v="${id}">Tocar</button></div>`).join('')}</div>`);
}
// de onde a onde vai quem está no altar, com os braços e o instrumento: [meio, metade da largura]
function enquadrar() {
  const z = M.plantaAtual().palcoZ, l = gente.filter(p => p.posto && p.quem.area === 'louvor' && p.g.position.z < z).map(p => [p.g.position.x, { teclar: .65, bater: .8 }[p.gesto] || .4]); l.push([heroi.g.position.x, .45], [0, .4]);
  const a = Math.min(...l.map(([x, m]) => x - m)), b = Math.max(...l.map(([x, m]) => x + m)); return [(a + b) / 2, (b - a) / 2];
}
// quem está na banda hoje e o que falta para ela crescer
function formacao() {
  const b = culto.banda, nome = x => esc(x.p.nome), toca = b.tocam.map(x => `${nome(x)} (${ITENS[x.item.t].nome.toLowerCase()}${x.bom ? '' : ', aprendendo'})`), canta = b.cantam.map(nome), l = [canta.length && `${canta.join(', ')} na voz${b.cantam[0].item ? '' : ', sem microfone'}`, ...toca].filter(Boolean);
  const falta = !l.length ? 'Ninguém serve no Louvor: escolha alguém em Equipe.' : !s.itens.some(i => i.t === 'microfone') ? 'Falta o microfone: compre um em Comprar.' : b.livres.length && R.naArea(s, 'louvor').length >= R.vagasArea(s, 'louvor') ? (s.espaco === 'sala' ? 'A equipe do Louvor está completa. No salão cabe a banda inteira.' : 'A equipe do Louvor está completa.') : b.livres.length ? `${b.livres[0].t === 'bateria' ? 'A' : 'O'} ${ITENS[b.livres[0].t].nome.toLowerCase()} está sem ninguém: chame mais alguém para o Louvor.` : !b.tocam.length ? 'Para ter banda, compre um violão em Comprar e chame mais alguém para o Louvor.' : '';
  return `${l.length ? `<b>Louvor de hoje:</b> ${l.join(', ')}. ` : ''}${falta}`;
}
F.louvar = async id => {
  const c = culto, n = CANCOES[id], m = MUSICAS[n.estilo]; if (c.escolheu) return; c.escolheu = true; document.querySelectorAll('#folha [data-f=louvar]').forEach(b => { b.disabled = true; if (b.dataset.v === id) b.textContent = 'Carregando'; });
  const disco = await Promise.race([Som.baixar('musicas/' + id + '.mp3'), new Promise(r => setTimeout(r, 7000, null))]); if (culto !== c || fase !== 'louvor') return; // sem internet, toca a melodia simples do mesmo estilo
  const tp = 60 / (disco ? n : m).bpm; c.musica = m; c.combina = n.estilo === CULTOS[c.tipo].musica; R.tocou(s, id); c.acertos = 0; c.janela = Math.min(R.janelaDoRitmo(s), tp * .42); c.pulso = tp; c.letra = null;
  const tem = k => s.itens.some(i => i.t === k) && c.tot.musicos > 0; let atraso = 0;
  if (disco) { const cada = tp < .62 ? 2 : 1, fim = disco.duration - 1.6, r = []; for (let b = 0, t = n.inicio; t < fim; b++, t = n.inicio + b * tp * cada) if (t > 2.4 && (tp * cada > 1 || b % 4 !== 3)) r.push({ t }); c.ritmo = r; c.letra = n.letra; c.fim = disco.duration; atraso = Som.tocarDisco(disco); }
  else { c.ritmo = m.notas.map(b => ({ t: (4 + b) * tp + .05 })); c.fim = c.ritmo.at(-1).t + 1.6; Som.louvor(m, 4 + m.notas.at(-1) + 3, { violao: tem('violao'), teclado: tem('teclado'), bateria: tem('bateria') }); }
  c.t0 = performance.now() + atraso * 1000;
  gente.forEach(p => { p.modo = p.gesto || 'louvar'; naCadeira(p, .36); }); heroi.modo = 'louvar'; M.telas(n.nome);
  folha('louvor', `${c.letra ? '<p id="letra"></p>' : ''}<div class="pista"><em></em>${c.ritmo.map(() => '<i></i>').join('')}</div><button class="grande forte" id="bate">Agora</button><p class="sub" id="ritmo" style="text-align:center">Prepare-se</p>`);
  c.els = [...$('folha').querySelectorAll('.pista i')]; $('bate').onpointerdown = e => { e.preventDefault(); bater(); };
};
function bater() { const c = culto; if (!c?.ritmo) return; const t = (performance.now() - c.t0) / 1000; let m = null; for (const n of c.ritmo) if (!n.feito && (!m || Math.abs(n.t - t) < Math.abs(m.t - t))) m = n; if (!m || Math.abs(m.t - t) > Math.max(.3, c.pulso * .8)) return;
  const d = Math.abs(m.t - t), v = d < c.janela ? 1 : d < c.janela * 1.7 ? .5 : 0; m.feito = true; c.acertos += v; c.els[c.ritmo.indexOf(m)].className = v ? 'ok' : 'nao'; $('ritmo').textContent = v === 1 ? 'No tempo!' : v ? 'Quase' : t < m.t ? 'Cedo demais' : 'Tarde demais'; }
function passoLouvor() {
  const c = culto; if (!c.ritmo) return; const t = (performance.now() - c.t0) / 1000, larg = c.els[0].parentNode.clientWidth;
  c.ritmo.forEach((n, i) => { if (!n.feito && t - n.t > c.janela * 1.7) { n.feito = true; c.els[i].className = 'nao'; } c.els[i].style.transform = `translateX(${(n.t - t) * Math.max(120, larg * .38)}px)`; });
  if (c.letra) { const v = c.letra.findLast?.(l => l[0] - .25 <= t)?.[1] ?? ''; if ($('letra') && $('letra').textContent !== v) $('letra').textContent = v; }
  if (t > c.fim) { c.n.louvor = Math.min(1, c.acertos / c.ritmo.length * (1 + (c.musica.bonus || 0)) + (c.combina ? .1 : 0)); c.ritmo = null; Som.calar(); sentar(); seguir_(); }
}
const naCadeira = (p, k) => { if (p.sentar) { p.g.position.x = p.sentar.x - k * Math.sin(p.giro); p.g.position.z = p.sentar.z - k * Math.cos(p.giro); } };
function sentar() { gente.forEach(p => { p.modo = p.toca || p.recebe || p.posto ? 'parado' : 'sentado'; naCadeira(p, 0); }); heroi.modo = 'parado'; }
function levantar(modo = 'louvar') { gente.forEach(p => { if (p.sentar) { p.modo = modo; naCadeira(p, .36); } }); } // um passo à frente da cadeira

// ---------- vigília e ceia ----------
function comecarVisita(tipo) {
  const P = M.plantaAtual(); sentar(); fechar(); M.telas(tipo === 'ceia' ? 'Santa Ceia' : 'Vigília de oração'); ir(0, P.palcoZ + .5); heroi.g.rotation.y = Math.PI; cam.yaw = Math.PI + .42; cam.pitch = .42;
  culto.visita = E.visita(tipo, gente, R.forcaArea(s, 'social') * 2, n => { culto.n.especial = n; culto.visita = null; heroi.modo = 'parado'; seguir_(); }); culto.seg = -1; alcances(); modo('visita'); aviso(tipo === 'ceia' ? 'Passe perto das fileiras e sirva.' : 'Vá até as pessoas e ore junto.');
}
function passoVisita(dt, t) { const v = culto.visita; v.passo(dt, t); if (culto?.visita && Math.ceil(v.tempo) !== culto.seg) { culto.seg = Math.ceil(v.tempo); placar(); } }

// ---------- batismo ----------
function comecarBatismo() {
  modo('batismo'); sentar(); M.telas('Batismo'); const l = R.paraBatizar(s).slice(0, 3); culto.n.batizados = l.map(p => p.id);
  culto.bat = E.batismo(l, criar, apDe, n => { culto.n.especial = n; culto.bat = null; heroi.modo = 'parado'; seguir_(); }); telaBatismo();
}
function telaBatismo() {
  const b = culto.bat, p = b.entrar(heroi);
  folha('batismo', topo(`${esc(p.nome)} vai ser ${p.mulher ? 'batizada' : 'batizado'}`, false) + `<p class="sub">Segure para mergulhar e solte na faixa dourada.</p><div class="nivel"><u style="left:${(b.alvo - .1) * 100}%;width:20%"></u><i id="nivel"></i></div><button class="grande forte" id="mergulha">Segure</button>`);
  const q = $('mergulha'), solta = () => { const v = culto?.bat?.soltar(); if (!v) return; q.disabled = true; q.textContent = v === 1 ? 'Amém!' : 'Nova vida!'; Som.fx.festa(); levantar(); balao(b.quem, 'Aleluia!'); setTimeout(() => { if (!culto?.bat) return; sentar(); if (b.proximo()) telaBatismo(); }, 1900); };
  q.onpointerdown = e => { e.preventDefault(); q.setPointerCapture?.(e.pointerId); b.pegar(); }; q.onpointerup = q.onpointercancel = solta;
  q.onkeydown = e => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); b.pegar(); } }; q.onkeyup = e => { if (e.key === ' ' || e.key === 'Enter') solta(); };
}

// ---------- outro pastor dirige: você assiste ----------
function comecarAssistir() {
  const c = culto, P = M.plantaAtual(), p = c.dir; modo('assistir'); sentar(); c.n = { ...PA.notas(s, p, CULTOS[c.tipo].pesos), dirigiu: p.id }; if (c.tipo === 'batismo') c.n.batizados = R.paraBatizar(s).slice(0, 3).map(x => x.id);
  c.pastor = criar(apDe(p), P.prega.x, P.prega.z, Math.PI); c.pastor.quem = p; c.pastor.posto = true; c.pastor.modo = 'pregar'; gente.push(c.pastor); ir(P.x - .8, P.z - 1.6); heroi.g.rotation.y = .5; M.telas(CULTOS[c.tipo].nome);
  folha('assistir', topo(`${PA.titulo(p)} ${esc(p.nome)} dirige hoje`, false) + `<p>Você acompanha do fundo da igreja e descansa um pouco.</p><div class="botoes"><button class="forte grande" data-f="resultado">Ver o resultado</button></div>`); c.t = 0; c.ditos = 0;
}
function passoAssistir(dt) { const c = culto; c.t += dt; if (c.t > 1.5 + c.ditos * 2 && c.ditos < 4) { const l = gente.filter(p => p.sentar), p = l[(c.ditos * 3 + 1) % Math.max(1, l.length)]; if (p) balao(p, ['Amém', 'Que palavra boa', 'Glória a Deus', 'É verdade'][c.ditos]); c.ditos++; } }
F.resultado = () => { if (culto?.dir && fase === 'assistir') seguir_(); };

// ---------- consagração ----------
function comecarConsagra() {
  modo('consagra'); sentar(); const P = M.plantaAtual(), q = PA.pronto(s), z = P.palcoZ + .6; M.telas('Consagração'); culto.cons = q;
  let b = gente.find(p => p.quem === q); if (!b) gente.push(b = criar(apDe(q), 0, z)); b.larga?.(); b.sentar = null; b.toca = false; b.posto = true; b.g.position.set(-.45, M.altura(z), z); b.g.rotation.y = -Math.PI / 2; b.modo = 'parado'; culto.bcons = b; ir(.45, z); heroi.g.rotation.y = Math.PI / 2;
  const op = PA.CONSELHOS.map((o, i) => i).sort(() => Math.random() - .5); folha('consagra', topo(`Consagração de ${esc(q.nome)}`, false) + `<p>A igreja está de pé. Que palavra você deixa antes da oração?</p><div class="opcoes">${op.map(i => `<button data-f="aconselhar" data-v="${i}">${PA.CONSELHOS[i].t}</button>`).join('')}</div>`);
  levantar();
}
F.aconselhar = i => { const o = PA.CONSELHOS[i], q = culto.cons; if (culto.n.especial !== undefined) return; culto.n.especial = o.v; o.v > .6 ? Som.fx.festa() : Som.fx.ruim(); heroi.modo = culto.bcons.modo = 'orar'; levantar('orar'); M.telas(`${PA.titulo(q)} ${q.nome}`); folha('consagrado', topo(`${PA.titulo(q)} ${esc(q.nome)}`, false) + `<p>${o.r} Vocês oram juntos.</p><div class="botoes"><button class="forte grande" data-f="amem">Amém</button></div>`); };
F.amem = () => { if (fase === 'consagra') seguir_(); };

// ---------- casamento ----------
function comecarCerimonia() {
  modo('cerimonia'); sentar(); const P = M.plantaAtual(), [a, b] = s.noivos.map(i => s.pessoas.find(p => p.id === i)); M.telas(`${a.nome} e ${b.nome}`); ir(0, P.palcoZ - .35); heroi.g.rotation.y = Math.PI;
  culto.cas = E.casamento(a, b, criar, apDe, n => { culto.n.especial = n; culto.cas = null; heroi.modo = 'parado'; seguir_(); }); telaCerimonia();
}
function telaCerimonia(erro) {
  const c = culto.cas, FALA = ['Todos esperam. O que vem primeiro?', 'A noiva chegou ao altar. E agora?', 'Todos foram recebidos. E agora?', 'Os dois disseram sim. E agora?', 'As alianças estão nos dedos. Para terminar?'];
  c.op = c.opcoes(); folha('cerimonia', topo('Casamento', false) + `<p>${erro ? 'Ainda não é a hora disso. ' : ''}${FALA[c.k]}</p><div class="opcoes">${c.op.map((t, i) => `<button data-f="cerimonia" data-v="${i}">${t}</button>`).join('')}</div>`);
}
F.cerimonia = i => {
  const c = culto.cas, k = c.k; if (c.pausa) return; if (!c.escolher(c.op[i])) { Som.fx.ruim(); return telaCerimonia(true); }
  c.pausa = true; Som.fx.bom(); heroi.modo = k === 0 ? 'parado' : 'pregar'; folha('cena', topo(c.ordem[k], false) + `<p>${['A música toca e todos se levantam.', '“Estamos aqui para celebrar o amor.”', '“Prometo amar e cuidar, todos os dias.”', '“Receba esta aliança.”', '“Que Deus abençoe esta casa.”'][k]}</p>`);
  gente.forEach(p => { if (p.sentar) { p.modo = 'sentado'; naCadeira(p, 0); } }); if (k === 0 || k === 4) levantar(); if (k === 4) Som.fx.festa();
  if (k) setTimeout(() => { c.pausa = false; k === 4 ? c.fim() : telaCerimonia(); }, k === 4 ? 4200 : 1900);
};
function passoCerimonia(dt, t) { const c = culto.cas; c.passo(dt, t); if (c.noiva.rota?.length && seguir(c.noiva, dt, 1.7)) { c.chegou(); sentar(); c.noiva.modo = 'servir'; c.pausa = false; telaCerimonia(); } }

function comecarMensagem(k) {
  if (!k) { modo('mensagem'); const P = M.plantaAtual(); ir(0, P.prega.z); heroi.g.rotation.y = Math.PI; sentar(); M.telas('Mensagem'); }
  heroi.modo = 'parado'; const tm = culto.temas[k]; let op = tm.op.map((t, i) => ({ t, ok: !i })); if (s.preparo) op.splice(1 + Math.floor(Math.random() * 2), 1); op.sort(() => Math.random() - .5);
  culto.k = k; culto.op = op;
  folha('msg', topo('Mensagem', false) + `<p>${tm.caso}</p><p class="sub">O que falar hoje?${s.preparo ? ' Você se preparou: uma opção errada saiu.' : ''}</p><div class="opcoes">${op.map((o, i) => `<button data-f="pregar" data-v="${i}"><i>${PALAVRA[o.t][0]}</i><b>${o.t.replace(/ \(.*/, '')}</b><q>${PALAVRA[o.t][1]}</q><small>Fala sobre ${PALAVRA[o.t][3]}</small></button>`).join('')}</div>`);
}
// o trecho completo fica na tela até tocar em Continuar
const trecho = t => { const [ref, , todo, fala] = PALAVRA[t]; return `<blockquote class="biblia"><b>${ref}</b><p>${todo}</p><small>Fala sobre ${fala}.</small></blockquote>`; };
F.pregar = i => {
  const o = culto.op[i]; if (!o || culto.respondeu) return; culto.respondeu = true; culto.n.mensagem += (o.ok ? 1 : .24) / culto.temas.length; (culto.n.palavras ||= []).push(o.t, ...(o.ok ? [] : [culto.temas[culto.k].op[0]])); culto.n.certas = (culto.n.certas || 0) + o.ok;
  heroi.modo = 'pregar'; M.telas(PALAVRA[o.t][0]); o.ok ? Som.fx.bom() : Som.fx.ruim(); gente.filter(p => p.sentar).slice(0, 4).forEach((p, k) => setTimeout(() => culto && balao(p, o.ok ? ['Amém', 'Eu precisava ouvir isso', 'Glória a Deus', 'É verdade'][k] : ['Hum…', 'Preciso pensar nisso', '…', 'Hum…'][k]), 300 + k * 350));
  const certa = culto.temas[culto.k].op[0];
  folha('palavra', topo(o.ok ? 'A palavra certa para hoje' : 'Uma boa palavra, para outro dia', false) + trecho(o.t) + (o.ok ? '' : `<p>Para o que a igreja vive hoje, esta ajudaria mais:</p>${trecho(certa)}`) + '<div class="botoes"><button class="leve" id="voz" data-f="ouvir">Ouvir</button><button class="forte grande" data-f="amemPalavra">Continuar</button></div>');
  lendo = o.t; if (s.voz !== false) ouvir();
};
// quem prega lê o trecho: voz de homem ou de mulher, conforme a personagem
let lendo = ''; const arquivoVoz = t => `voz/${slug(PALAVRA[t][0])}-${s.personagem % 2 ? 'm' : 'h'}.mp3`, botaoVoz = t => { const b = $('voz'); if (b) b.textContent = t; };
function ouvir() { botaoVoz('Parar'); tocando = true; Som.ler(arquivoVoz(lendo), PALAVRA[lendo][2], () => { tocando = false; botaoVoz('Ouvir de novo'); }); }
let tocando = false; F.ouvir = () => { if (!tocando) return ouvir(); Som.silencio(); tocando = false; botaoVoz('Ouvir'); };
F.voz = () => { s.voz = s.voz === false; salvar(); menu(); aviso(s.voz ? 'A voz lê o trecho na hora da mensagem.' : 'A voz só lê quando você tocar em Ouvir.'); };
F.amemPalavra = () => { if (fase !== 'mensagem' || !culto?.respondeu) return; culto.respondeu = false; Som.silencio(); tocando = false; if (culto.k + 1 < culto.temas.length) comecarMensagem(culto.k + 1); else seguir_(); };
const maiuscula = t => t[0].toUpperCase() + t.slice(1);
function encerrar() {
  const pronta = R.metaCumprida(s); gente.forEach(p => { if (p.sentar) { p.modo = 'sentado'; naCadeira(p, 0); } }); heroi.modo = 'orar';
  const f = R.fecharCulto(s, culto.povo, culto.n), levou = (culto.dia = f.semana, L.entregar(s, f.loja.itens, gente.filter(p => (p.sentar || p.quem) && !p.ap.crianca && !p.quem?.pastor && (p.quem || p.ap.semente)).map(p => ({ semente: p.ap.semente, pessoa: p.quem, corpo: p, preso: preso(p) }))));
  salvar(); M.telas(s.igreja); levou.length && comecarCompras(levou, () => resultado(f, pronta)) || resultado(f, pronta);
}
// há gente sentada entre a pessoa e o corredor do meio?
const preso = p => !!p.sentar && gente.some(q => q !== p && q.sentar && Math.abs(q.sentar.z - p.sentar.z) < .5 && q.sentar.x * p.sentar.x > 0 && Math.abs(q.sentar.x) < Math.abs(p.sentar.x));
// depois do culto: quem comprou passa no balcão, leva o produto e vai para a porta
function comecarCompras(levou, fim) {
  const b = s.itens.find(i => i.t === 'lojinha'), l = [...new Map(levou.filter(x => x.g.corpo.gesto !== 'bater' && x.g.pessoa?.area !== 'lojinha').map(x => [x.g.corpo, x])).values()].slice(0, 6); if (!b || !l.length) return false;
  modo('compras'); const vende = gente.find(p => p.quem?.area === 'lojinha'); if (vende) { const q = R.vagaEmPe(s, ...R.postoDe(s, 'lojinha'), gente.filter(p => p !== vende && !p.sentar).map(p => [p.g.position.x, p.g.position.z])); if (q) { vende.sentar = null; vende.posto = true; vende.g.position.set(q[0], M.altura(q[1]), q[1]); vende.modo = 'parado'; } }
  const a = -b.r * Math.PI / 2, P = M.plantaAtual(), ponto = (x, z) => [b.x + x * Math.cos(a) + z * Math.sin(a), b.z - x * Math.sin(a) + z * Math.cos(a)]; culto.compra = { t: 0, l: l.map((x, k) => ({ id: x.id, p: x.g.corpo, sai: .3 + k * .7, lugar: [0, -.52, .52][k % 3], est: 'espera' })), pontos: {}, fim, ponto, a, b, P, vende }; if (vende) { const [x, z] = ponto(0, .75); vende.g.rotation.y = Math.atan2(vende.g.position.x - x, vende.g.position.z - z); }
  folha('compras', topo('Loja da igreja', false) + `<p class="sub" id="vendas">${culto.compra.vende ? `${esc(culto.compra.vende.quem.nome)} está atendendo.` : 'Ninguém cuida da loja hoje. Escolha alguém em Equipe para vender mais.'}</p><div class="botoes"><button class="forte grande" data-f="verResultado">Ver o resultado</button></div>`); filmar(0, 0, true); return true;
}
// onde a pessoa para na frente do balcão; se houver cadeira ali, no ponto livre mais perto
function pontoNoBalcao(c, lado) { const [x, z] = c.ponto(lado, .72); return moveis().some(f => Math.abs(x - f.x) < f.w / 2 + .18 && Math.abs(z - f.z) < f.d / 2 + .18) ? R.vagaEmPe(s, x, z, Object.values(c.pontos)) || [x, z] : [x, z]; }
function passoCompras(dt) {
  const c = culto.compra; if (!c) return; c.t += dt; let atende = false;
  for (const x of c.l) { const p = x.p, g = p.g.position;
    if (x.est === 'espera') { if (c.t > x.sai && !c.l.some(y => y !== x && y.lugar === x.lugar && (y.est === 'vai' || y.est === 'compra'))) { const de = p.sentar ? frente(p.sentar) : [g.x, g.z], ir_ = c.pontos[x.lugar] ||= pontoNoBalcao(c, x.lugar), m = R.mapaChegada(s, de)({ x: ir_[0], z: ir_[1] + .45, r: 0 }); p.sentar = null; p.posto = false; p.larga?.(); p.chega = true; g.x = de[0]; g.z = de[1]; p.rota = m.rota.slice(1, -1); p.desvio = true; x.est = 'vai'; x.desde = c.t; } }
    else if (x.est === 'vai') { if (seguirGente(p, dt, 2.5) || c.t - x.desde > 7) { x.est = 'compra'; x.ate = c.t + 1.3; p.rota = []; p.modo = 'servir'; } }
    else if (x.est === 'compra') { atende = true; virar(p, c.a, dt); if (c.t > x.ate - .6 && !x.leva) { x.leva = MOVEIS.compra(x.id); p.ossos[AE].add(x.leva); balao(p, `${rs(L.precoDe(s, x.id))}`); Som.fx.moeda(); }
      if (c.t > x.ate) { p.rota = R.mapaChegada(s, [g.x, g.z])({ x: 0, z: c.P.z - .15, r: 0 }).rota.slice(1, -1).concat([[0, c.P.z + .8]]); x.est = 'sai'; } }
    else if (x.est === 'sai' && seguirGente(p, dt, 2.3)) { x.est = 'foi'; p.g.visible = false; gente.splice(gente.indexOf(p), 1); x.leva?.geometry.dispose(); p.some(); } }
  if (c.vende) c.vende.modo = atende ? 'servir' : 'parado';
  if (c.l.every(x => x.est === 'foi' || x.est === 'sai') && (c.fica = (c.fica || 0) + dt) > 1.6 || c.t > 20) F.verResultado();
}
F.verResultado = () => { const c = culto?.compra; if (!c || fase !== 'compras') return; culto.compra = null; c.l.forEach(x => x.leva?.geometry.dispose()); c.fim(); };
function resultado(f, pronta) {
  fase = 'fim'; vitrineNova(); placar(); Som.fx.festa();
  const n = v => ['Precisa melhorar', 'Bom', 'Muito bom'][v < .45 ? 0 : v < .75 ? 1 : 2], dif = (a, b) => b + (b - a ? ` (${b > a ? '+' : '−'}${Math.abs(b - a)})` : '');
  const caros = Object.keys(f.loja.caros), notas = [f.dirigiu && `${f.dirigiu} dirigiu o culto e ganhou experiência. Você descansou.`, f.consagrado && `${f.consagrado} já pode dirigir cultos.`, caros.length && `Acharam caro: ${caros.map(L.falar).join(', ')}.`, f.loja.n && `Na loja: ${L.resumo(f.loja)}.${f.loja.modelo ? ' O modelo que você vestiu chamou atenção.' : ''}${f.loja.acabou.length ? ` Para repor: ${f.loja.acabou.map(L.falar).join(', ')}.` : ''}`, L.temLojinha(s) && !f.extra && L.emEstoque(s) && !L.equipeDaLoja(s).length && 'Ninguém cuida da loja: com alguém no balcão, ela vende mais.', f.tipo === 'batismo' && `${culto.n.batizados.length} pessoas foram batizadas.`, f.tipo === 'casamento' && 'O bairro inteiro comentou a festa.', f.noivos && `${f.noivos.join(' e ')} querem se casar na igreja!`, f.rotina && `Foram ${s.seguidos.n} domingos iguais, e a comunhão esfriou um pouco.`, f.tarde.chave && (s.espaco === 'sala' ? 'A cantina cumpriu a missão: a chave do salão é de vocês! Abra o Mapa.' : 'A cantina cumpriu a missão. Comunhão e confiança subiram 10.'), f.ficaram && `${f.ficaram} ${f.ficaram > 1 ? 'visitantes decidiram' : 'visitante decidiu'} ficar.`, f.novos.length && `Conheça na Equipe: ${f.novos.join(', ')}.`, f.semLugar && `${f.semLugar} ${f.semLugar > 1 ? 'pessoas ficaram' : 'pessoa ficou'} sem lugar.`, f.pausas.length && `${f.pausas.join(', ')} pediu uma pausa para descansar.`, f.sairam && 'Uma pessoa se afastou. Cuide da comunhão e do seu cansaço.', s.caixa < 0 && 'O caixa está negativo. Um bazar pode ajudar.', !pronta && R.metaCumprida(s) && (R.proximo(s) ? 'A igreja está pronta para um espaço maior. Abra o Mapa!' : 'Você chegou ao fim deste protótipo. Parabéns!')].filter(Boolean);
  folha('fim', topo(CULTOS[f.tipo].nome, false) + `<p class="sub" id="data">${f.extra ? `${CULTOS[f.tipo].dia}, antes do ${domingoDe(f.semana)}º domingo do mês ${mesDe(f.semana)}` : maiuscula(dataDe(f.semana))}</p>${f.fecha ? `<h3>O mês ${mesDe(f.semana)} inteiro</h3>${somaDoMes(R.doMes(s, mesDe(f.semana)))}<h3>Este domingo</h3>` : ''}<div class="res"><span>Presentes</span><b>${f.presentes}</b>${Object.keys(CULTOS[f.tipo].pesos).map(k => `<span>${{ acolhida: 'Acolhida', louvor: 'Louvor', mensagem: 'Mensagem', especial: { oracao: 'Oração', ceia: 'Ceia', batismo: 'Batismo', casamento: 'Cerimônia', consagracao: 'Consagração' }[f.tipo] }[k]}</span><b>${n(f.notas[k])}</b>`).join('')}${f.extra ? '' : `<span class="total">Dízimos</span><b class="total">${rs(f.dizimos)}</b>`}<span${f.extra ? ' class="total"' : ''}>Ofertas</span><b${f.extra ? ' class="total"' : ''}>${rs(f.ofertas)}</b>${f.obra ? `<span>Ofertas para a obra</span><b>${rs(f.obra)}</b>` : ''}${L.temLojinha(s) && !f.extra ? `<span>Loja da igreja</span><b>${rs(f.loja.valor)}</b>` : ''}${f.tarde.v ? `<span>Cantina, aberta pela equipe</span><b>${rs(f.tarde.v)}</b>` : ''}${f.fecha ? `<span>Contas do mês</span><b>${rs(-f.contas)}</b>` : ''}<span>${f.saldo < 0 ? 'Faltou neste domingo' : f.fecha ? 'Sobrou neste domingo' : 'Entrou no caixa'}</span><b>${rs(f.saldo)}</b>${f.talentos ? `<span>Talentos</span><b>+${f.talentos}</b>` : ''}<span>Comunhão</span><b>${dif(f.antes.comunhao, s.comunhao)}</b><span>Confiança</span><b>${dif(f.antes.confianca, s.confianca)}</b><span>Cansaço</span><b>${dif(f.antes.cansaco, s.cansaco)}</b></div>${notas.map(t => `<p>${esc(t)}</p>`).join('')}${f.fecha ? '' : `<p class="sub">Contas do mês: ${rs(R.contasDe(s).total)}, ${fechaMes(s.semana) ? f.extra ? 'neste domingo' : 'no próximo domingo' : `no ${DOMINGOS}º domingo`}. Em caixa: ${rs(s.caixa)}.</p>`}<div class="botoes"><button class="forte grande" data-f="semana">${f.extra ? 'Voltar à semana' : f.fecha ? `Começar o mês ${mesDe(s.semana)}` : `Ir para o ${domingoDe(s.semana)}º domingo`}</button></div>`);
}
F.semana = () => { M.clima(); gente.forEach(p => p.some()); gente = []; culto = null; heroi.modo = 'parado'; ir(0, M.plantaAtual().palcoZ + 1.2); heroi.g.rotation.y = 0; cam.yaw = 0; modo('livre'); fechar(); salvar(); };

// ---------- ação do contexto ----------
function contexto() {
  if (folhaAtual) return null; if (fase === 'acolhida') { const p = pertoParaSaudar(); return p && ['Cumprimentar', () => saudar(p)]; }
  if (fase === 'visita') { const v = culto.visita; return v.ocupado <= 0 && v.perto(heroi.g.position).length ? [v.tipo === 'ceia' ? 'Servir' : 'Orar junto', () => { if (v.agir(heroi, balao)) { Som.fx.toque(); placar(); } }] : null; }
  if (fase === 'cantina') { const a = turno.contexto(heroi.g.position); return a && [a[0], () => { const m = a[1](); if (m) aviso(m); placar(); }]; }
  if (fase === 'rua') { const a = rua.contexto(heroi.g.position); return a && [a[0], () => { if (a[2]) return irPara(a[2]); const m = a[1](); if (m) aviso(m); placar(); }]; }
  if (fase !== 'livre') return null; const P = M.plantaAtual(), g = heroi.g.position, d = (a, r) => Math.hypot(a.x - g.x, a.z - g.z) < r;
  if (d(P.pulpito, 1.5)) return ['Começar o culto', escolherCulto];
  if (d(P.mesa, 1.6)) return ['Mesa de estudo', () => folhaAcoes('Mesa de estudo', ['preparar', 'bazar', 'campanha', 'descansar'])];
  if (d({ x: 0, z: P.z }, 1.7)) return ['Sair para a rua', () => entrarRua()];
  const b = s.itens.find(i => i.t === 'lojinha'); if (b && d(b, 1.5)) return ['Loja da igreja', lojinha];
  if (d(P.armario, 1.5)) return ['Trocar de roupa', armario];
  return null;
}
let ctx = null;
$('acao').onpointerdown = e => { e.preventDefault(); Som.acordar(); ctx?.[1](); };

// ---------- entrada ----------
const teclas = new Set(), dedos = new Map(), vetor = { x: 0, y: 0 }, cam = { baixo: .1, yaw: 0, pitch: .42, dist: 5, pos: new T.Vector3(0, 4, 9), olha: new T.Vector3(0, 1, 0), desloca: 0 };
addEventListener('keydown', e => { if (e.target.tagName === 'INPUT') return; const k = e.key.toLowerCase(); if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(k) && e.target.tagName !== 'BUTTON') e.preventDefault(); if (e.repeat) return; teclas.add(k); if (k === 'e' || (k === ' ' && fase === 'louvor')) { Som.acordar(); if (fase === 'louvor') { e.preventDefault(); bater(); } else ctx?.[1](); } if (k === 'escape' && folhaAtual && solto() && !presa()) fechar(); });
addEventListener('keyup', e => teclas.delete(e.key.toLowerCase())); addEventListener('blur', () => teclas.clear());
const tela = $('tela');
tela.addEventListener('contextmenu', e => e.preventDefault());
tela.addEventListener('pointerdown', e => { Som.acordar(); document.activeElement?.blur?.(); tela.setPointerCapture(e.pointerId); const d = { x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY };
  if (fase === 'arrumar') { d.tipo = 'obra'; if (obra) arrastarObra(e.clientX, e.clientY); else { const i = M.itemEm(e.clientX, e.clientY); if (i) { Som.fx.toque(); posicionar(i, false); } } }
  else if (e.pointerType !== 'mouse' && e.clientX < innerWidth / 2 && ![...dedos.values()].some(q => q.tipo === 'anda')) { d.tipo = 'anda'; if (folhaAtual && solto() && !presa()) fechar(); $('manche').hidden = false; $('manche').style.left = d.x0 + 'px'; $('manche').style.top = d.y0 + 'px'; $('manche').firstChild.style.transform = ''; }
  else { d.tipo = 'gira'; if (folhaAtual && solto() && !presa() && folhaAtual !== 'roupas') fechar(); } dedos.set(e.pointerId, d); });
tela.addEventListener('pointermove', e => { const d = dedos.get(e.pointerId); if (!d) return; if (d.tipo === 'obra') { if (obra && Math.hypot(e.clientX - d.x0, e.clientY - d.y0) > 6) arrastarObra(e.clientX, e.clientY); return; }
  if (d.tipo === 'anda') { let x = (e.clientX - d.x0) / 46, y = (e.clientY - d.y0) / 46; const m = Math.hypot(x, y); if (m > 1) { x /= m; y /= m; } vetor.x = x; vetor.y = y; $('manche').firstChild.style.transform = `translate(${x * 40}px,${y * 40}px)`; }
  else { cam.yaw -= (e.clientX - d.x) * .007; cam.pitch = Math.max(.12, Math.min(1.15, cam.pitch + (e.clientY - d.y) * .005)); cam.baixo = Math.max(-.7, Math.min(1.1, (cam.baixo ?? .1) + (e.clientY - d.y) * .005)); } d.x = e.clientX; d.y = e.clientY; });
const solta = e => { const d = dedos.get(e.pointerId); dedos.delete(e.pointerId); if (d?.tipo === 'anda') { vetor.x = vetor.y = 0; $('manche').hidden = true; } };
tela.addEventListener('pointerup', solta); tela.addEventListener('pointercancel', solta);
tela.addEventListener('wheel', e => { e.preventDefault(); cam.dist = Math.max(2.6, Math.min(8, cam.dist + e.deltaY * .004)); }, { passive: false });

// móveis e paredes que seguram quem joga
const moveis = () => [...R.fixos(s), ...s.itens.filter(i => ITENS[i.t].camada !== 'chao').map(R.caixaDe)];
const barreiras = () => (rua ? rua.obstaculos() : turno ? turno.obstaculos() : [...moveis(), ...gente.filter(p => p.sentar && sentadoEm(p)).map(p => { const [x, z] = frente(p.sentar, .28), g = p.sentar.r % 2; return { x, z, w: g ? .56 : .36, d: g ? .36 : .56 }; })]);
function barrar() {
  const g = heroi.g.position, P = M.plantaAtual(), L = barreiras();
  for (let v = 0; v < 2; v++) {
    for (const p of [...gente, ...((rua || turno)?.pes || [])]) { if (sentadoEm(p)) continue; const x = g.x - p.g.position.x - p.fx, z = g.z - p.g.position.z - p.fz, d = Math.hypot(x, z); if (d < CORPO) { if (d < .01) g.x += CORPO; else { g.x += x / d * (CORPO - d); g.z += z / d * (CORPO - d); } } }
    for (const f of L) { const px = (f.w / 2 + .2) - Math.abs(g.x - f.x), pz = (f.d / 2 + .2) - Math.abs(g.z - f.z); if (px > 0 && pz > 0) { if (px < pz) g.x += px * (g.x < f.x ? -1 : 1); else g.z += pz * (g.z < f.z ? -1 : 1); } }
    const [x0, x1, z0, z1] = P.lim || [-P.x + .3, P.x - .3, -P.z + .3, P.z - .3]; g.x = Math.max(x0, Math.min(x1, g.x)); g.z = Math.max(z0, Math.min(z1, g.z));
  }
}
// até onde dá para andar na vigília e na ceia: quem ficou no meio da fileira é alcançado de mais longe
function alcances() {
  const P = M.plantaAtual(), L = [...barreiras(), ...gente.filter(p => !sentadoEm(p)).map(p => ({ x: p.g.position.x, z: p.g.position.z, w: .5, d: .5 }))], e = .2, h = heroi.g.position, k = (a, b) => a + ',' + b, visto = new Set(), fila = [[Math.round(h.x / e), Math.round(h.z / e)]], chao = [];
  while (fila.length) { const [a, b] = fila.pop(), x = a * e, z = b * e; if (visto.has(k(a, b))) continue; visto.add(k(a, b)); if (chao.length && (Math.abs(x) > P.x - .3 || Math.abs(z) > P.z - .3 || L.some(f => Math.abs(x - f.x) < f.w / 2 + .2 && Math.abs(z - f.z) < f.d / 2 + .2))) continue; chao.push([x, z]); fila.push([a + 1, b], [a - 1, b], [a, b + 1], [a, b - 1]); }
  for (const p of gente) if (p.sentar) p.alcance = .2 + Math.min(...chao.map(([x, z]) => Math.hypot(x - p.g.position.x, z - p.g.position.z)));
}
let passada = .5, canto = 2;
function andar(dt) {
  let x = vetor.x, y = vetor.y; const k = (...a) => a.some(t => teclas.has(t)); if (k('a', 'arrowleft')) x--; if (k('d', 'arrowright')) x++; if (k('w', 'arrowup')) y--; if (k('s', 'arrowdown')) y++;
  const m = Math.hypot(x, y); heroi.acena = Math.max(0, (heroi.acena || 0) - dt); if (m < .12 || (folhaAtual && solto())) { heroi.modo = heroi.acena ? heroi.gesto || 'acenar' : 'parado'; barrar(); return; }
  if (m > 1) { x /= m; y /= m; } const c = Math.cos(cam.yaw), n = Math.sin(cam.yaw), vx = x * c + y * n, vz = -x * n + y * c, vel = 3.1, g = heroi.g.position, P = M.plantaAtual();
  g.x += vx * vel * dt; g.z += vz * vel * dt; heroi.modo = 'andar'; heroi.vel = vel * Math.min(1, m) * .75; virar(heroi, Math.atan2(-vx, -vz), dt);
  const ax = g.x, az = g.z; barrar(); passada += Math.max(0, vel * m * dt - Math.hypot(g.x - ax, g.z - az)); if (passada > .74) { passada = 0; Som.fx.passo(!!rua); }
  g.y += (M.altura(g.z) - g.y) * Math.min(1, dt * 16);
}

// ---------- câmera ----------
const qp = new T.Vector3(), ql = new T.Vector3();
// a câmera encosta na parede em vez de atravessar; muito perto, sobe para não tapar a visão
function dentro(P) { let k = 1; for (const [e, m] of [['x', P.x - .22], ['z', P.z - .22]]) { const d = qp[e] - ql[e]; if (Math.abs(qp[e]) > m && Math.abs(d) > .01) k = Math.min(k, Math.max(0, (Math.sign(d) * m - ql[e]) / d)); } if (k < 1) { const y = qp.y; qp.lerpVectors(ql, qp, Math.max(k, .12)); qp.y = Math.min(3.3, Math.max(qp.y, y - .2) + (1 - k) * .5); } }
// primeira pessoa: só nas partes em que se anda; nos momentos com câmera própria nada muda
const olhos = () => s?.visao === 1 && !cam.fixa && folhaAtual !== 'roupas' && ['livre', 'rua', 'cantina', 'acolhida', 'visita'].includes(fase);
function filmar(dt, t, salto) {
  const P = M.plantaAtual(), g = heroi?.g.position, vertical = innerHeight > innerWidth, estreito = Math.min(1, innerWidth / innerHeight); let k = dt * 5, perto = 0;
  if (cam.fixa) { qp.set(...cam.fixa[0]); ql.set(...cam.fixa[1]); k = 1; }
  else if (fase === 'inicio') { const a = calmo ? .5 : Math.sin(t * .12) * .55 + .2; qp.set(Math.sin(a) * 3.2, 2.5, P.z - .7); ql.set(0, 1, -P.z + 2.4); }
  else if (fase === 'arrumar') { const d = Math.max((P.z * 2 + 1) * .95, (P.x * 2 + 1) / estreito * .98); qp.set(0, d * .93, d * .42); ql.set(0, 0, .2); }
  else if (fase === 'louvor') { // a banda e quem conduz cabem inteiros na parte livre da tela
    const [meio, meia] = culto?.quadro || [0, 2], livre = innerWidth - (innerWidth >= 900 ? $('folha').offsetWidth + 16 : 0), d = Math.max(vertical ? 7.6 : 6.6, (meia + .15) / (Math.tan(camera.fov * Math.PI / 360) * livre / innerHeight));
    qp.set(meio * 1.15 + (calmo ? 0 : Math.sin(t * .25)) * (vertical ? .5 : .9), vertical ? 2.7 : 2.9, Math.min(P.z - .3, P.palcoZ - 1 + d)); ql.set(meio, 1, P.palcoZ - 1); }
  else if (fase === 'consagra') { qp.set(.6, 2.3, P.palcoZ + 4.1); ql.set(0, .75, P.palcoZ + .5); }
  else if (fase === 'assistir' || (fase === 'fim' && culto?.dir)) { const k = Math.floor((culto?.t || 0) / 5) % 2; qp.set(k ? -1.5 : 1.5, k ? 2.6 : 2.9, P.pulpito.z + (k ? 4 : 6.8)); ql.set(0, k ? 1.15 : .9, P.pulpito.z); }
  else if (fase === 'batismo') { qp.set(.9, 3.5, P.palcoZ + 3.1); ql.set(-.05, .6, P.palcoZ + .5); }
  else if (fase === 'cerimonia') { const longe = culto?.cas?.k < 2; qp.set(longe ? .9 : 0, longe ? 3.4 : 2.9, P.palcoZ + (longe ? 6.4 : 3.9)); ql.set(0, .95, P.palcoZ + .3); }
  else if (fase === 'compras' && culto?.compra) { const { ponto } = culto.compra, e = Math.abs(ponto(1, 3)[1]) > Math.abs(ponto(-1, 3)[1]) ? -1 : 1, [x, z] = ponto(e * 2, vertical ? 4 : 3.3), [u, v] = ponto(0, .2); qp.set(x, 2.15, z); ql.set(u, vertical ? 1.3 : 1.25, v); dentro(P); }
  else if (fase === 'imprevisto') { qp.set(2.4, 3.2, -P.z + 1); ql.set(0, .7, P.palcoZ + 2.8); }
  else if (fase === 'mensagem') { qp.set(culto?.k ? -1.7 : 1.7, 2.5, P.pulpito.z + 3.9); ql.set(0, 1.15, P.pulpito.z); }
  else if (fase === 'fim') { qp.set(2.4, 3.1, -P.z + .6); ql.set(0, .7, P.palcoZ + 2.6); }
  else if (folhaAtual === 'roupas') { const a = frenteArmario; virar(heroi, a + (deCostas ? Math.PI : 0), dt || 1); const l = ROUPAS[prova || s.roupa]?.arte ? 2.5 : 3.3; qp.set(g.x - Math.sin(a + .35) * l, g.y + 1.35, g.z - Math.cos(a + .35) * l); ql.set(g.x, g.y + (l < 3 ? 1.12 : .98), g.z); dentro(P);  M.sumirNaFrente('lojinha', g, qp); }
  else if (olhos()) { const a = cam.yaw, b = cam.baixo ?? .1, c = Math.cos(b), h = 1.6 * (heroi.ap.escala || 1); heroi.g.rotation.y = a; qp.set(g.x - Math.sin(a) * .09, g.y + h, g.z - Math.cos(a) * .09); ql.set(qp.x - Math.sin(a) * c, qp.y - Math.sin(b), qp.z - Math.cos(a) * c); k = 1; perto = .3; }
  else { const d = cam.dist * (vertical ? 1.12 : 1), c = Math.cos(cam.pitch); ql.set(g.x, g.y + 1.25, g.z); qp.set(g.x + Math.sin(cam.yaw) * c * d, g.y + 1.25 + Math.sin(cam.pitch) * d, g.z + Math.cos(cam.yaw) * c * d); k = dt * 14; if (fase === 'acolhida') { const l = vertical ? .42 : .6, x = Math.cos(cam.yaw) * l, z = -Math.sin(cam.yaw) * l; ql.x += x; qp.x += x; ql.z += z; qp.z += z; } rua ? rua.camera(ql, qp) : dentro(P); perto = .95; } // na recepção a câmera olha por cima do ombro
  if (folhaAtual !== 'roupas') M.sumirNaFrente('lojinha');
  if (fase !== 'arrumar' && !rua) qp.y = Math.min(qp.y, 3.05); // abaixo das vigas
  k = salto ? 1 : Math.min(1, k); cam.pos.lerp(qp, k); cam.olha.lerp(ql, k); camera.position.copy(cam.pos); camera.lookAt(cam.olha); M.vigiarLuzes(cam.pos, cam.olha);
  // ninguém fica colado na lente: quem está perto demais some até se afastar
  for (const p of [...gente, ...((rua || turno)?.pes || [])]) { const q = p.g.position; p.g.visible = !(perto && Math.hypot(q.x - cam.pos.x, q.z - cam.pos.z) < perto && cam.pos.y < 2.5 + q.y); } if (g) { heroi.malha.visible = !olhos(); if (heroi.arte) heroi.arte.visible = !olhos(); } if (g) heroi.g.visible = olhos() || !(perto && Math.hypot(g.x - cam.pos.x, g.z - cam.pos.z) < .5);
  // a cena sobe ou vai para o lado para não ficar atrás da folha
  const f = $('folha'), lateral = innerWidth >= 900, ab = !f.hidden && fase !== 'livre' || folhaAtual === 'roupas' || fase === 'inicio', el = fase === 'inicio' ? $('comeco') : f;
  const ay = ab && !lateral ? el.offsetHeight / 2 : 0, ax = ab && lateral ? el.offsetWidth / 2 : 0; cam.desloca += (ay - cam.desloca) * k; cam.lado = (cam.lado || 0) + (ax - (cam.lado || 0)) * k;
  M.portaVisivel(); camera.setViewOffset(innerWidth, innerHeight, cam.lado, cam.desloca, innerWidth, innerHeight);
}
function medir() { M.tamanho(innerWidth, innerHeight); camera.aspect = innerWidth / innerHeight; camera.fov = (innerWidth < innerHeight ? 60 : 48) + (s?.visao === 1 ? 12 : 0); camera.updateProjectionMatrix(); }
addEventListener('resize', medir);

// ---------- laço ----------
let ult = performance.now();
function quadro(agora) {
  requestAnimationFrame(quadro); const real = (agora - ult) / 1000, dt = Math.min(.05, Math.max(0, real)), t = agora / 1000; ult = agora;
  if (heroi && fase !== 'inicio') {
    if (solto() || fase === 'acolhida' || (fase === 'visita' && culto.visita.ocupado <= 0)) andar(dt); if (fase === 'visita') passoVisita(dt, t); if (culto?.bat) { culto.bat.passo(dt, t); const b = $('nivel'); if (b) b.style.width = culto.bat.nivel * 100 + '%'; } if (culto?.cas) passoCerimonia(dt, t); if (fase === 'acolhida') passoAcolhida(dt); if (fase === 'louvor') passoLouvor(); if (fase === 'assistir') passoAssistir(dt); if (fase === 'compras') passoCompras(dt);
    if (fase === 'cantina' && !folhaAtual) { turno.passo(dt * (window.__jogo?.pressa || 1)); const k = Math.floor(turno.E.t); if (turno.E.aberto && k !== turno.seg) { turno.seg = k; placar(); } }
    if (rua) rua.passo(folhaAtual ? 0 : dt, t);
    const c = contexto(); if (c?.[0] !== ctx?.[0] || !c !== $('acao').hidden) { $('acao').hidden = !c; if (c) $('acao').textContent = c[0]; } ctx = c;
    const [, a] = objetivo(); M.seta.visible = !!a && solto() && !folhaAtual && Math.hypot(a.x - camera.position.x, a.z - camera.position.z) > 1.7; if (a) { M.seta.position.set(a.x, (fase === 'cantina' ? 1.65 : 2.15) + (a.y || 0) + Math.sin(t * 4) * .08, a.z); M.seta.rotation.y = t * 1.5; }
  }
  if (heroi && fase === 'livre') passoEquipe(dt); if (heroi) etiqueta();
  if (rua && (canto -= dt) < 0) { canto = 3 + Math.random() * 6; Som.fx.passaro(); }
  folgas(dt); heroi?.anima(t, dt); gente.forEach(p => p.anima(t, dt)); (rua || turno)?.pes.forEach(p => p.anima(t, folhaAtual ? 0 : dt)); if (culto?.bat) { culto.bat.quem?.anima(t, dt); culto.bat.pose(); } if (culto?.cas) { culto.cas.noiva.anima(t, dt); culto.cas.noivo.anima(t, dt); } M.malhas.forEach(m => { if (m.userData.gira && !calmo) m.userData.gira.rotation.z += dt * 14; });
  filmar(dt, t); if (!window.__jogo?.cego) M.desenhar(dt, real);
}

// ---------- início ----------
let quem = 0;
function plateia() { gente.forEach(p => p.some()); gente = s.itens.slice(0, 4).map((i, k) => Object.assign(criar(aparencia(k * 91 + 7, k % 2 > 0), i.x, i.z), { modo: 'sentado' })); }
function trocarQuem(i) { quem = i; [...$('quem').children].forEach((b, k) => b.setAttribute('aria-pressed', k === i)); heroi?.some(); heroi = criar({ ...PERSONAGENS[i], fino: true, mulher: i % 2 > 0, roupa: ROUPAS.camisa }, 0, M.plantaAtual().prega.z, Math.PI); heroi.modo = 'pregar'; }
function abrirInicio() { M.marcaNaTela(null); M.clima(); s = R.novoJogo($('nome').value.trim() || 'Casa Cheia'); modo('inicio'); M.seta.visible = false; $('acao').hidden = true; M.montarSala(s); plateia(); trocarQuem(quem); filmar(0, 0, true); }
$('quem').innerHTML = PERSONAGENS.map((p, i) => `<button type="button" data-q="${i}">${p.nome}</button>`).join('');
$('quem').onclick = e => { if (e.target.dataset.q) trocarQuem(+e.target.dataset.q); };
// sem envio de formulário: quadros isolados bloqueiam
$('comeco').onsubmit = e => e.preventDefault();
$('nome').onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); $('jogar').click(); } };
$('jogar').onclick = () => { Som.acordar(); document.activeElement?.blur(); s = R.novoJogo($('nome').value.trim() || 'Casa Cheia', quem); entrar(); aviso('Esta é a Salinha da Rua das Flores!'); };
function entrar() { vestirMarca(); arrumarVitrine(s.lojinha?.estoque); camisetasDoPovo(L.noCorpo(s)); medir(); gente.forEach(p => p.some()); gente = []; M.montarSala(s); M.telas(s.igreja); heroi?.some(); heroi = criar({ ...PERSONAGENS[s.personagem], fino: true, mulher: s.personagem % 2 > 0, roupa: ROUPAS[s.roupa] || ROUPAS.camisa }, 0, M.plantaAtual().z - 3); cam.yaw = 0; cam.pitch = .42; modo('livre'); filmar(0, 0, true); salvar(); const v = BR.conversaAberta(s); if (v) conversa(v, fimVisita); }

medir();
const guardado = carregar(); abrirInicio(); if (guardado) { s = guardado; entrar(); if (s.avisoEconomia || s.avisoDomingo) { const real = s.avisoEconomia; delete s.avisoEconomia; delete s.avisoDomingo; salvar(); folha('economia', topo('Agora tem culto todo domingo', false) + `<p>Cada culto é um domingo, e quatro domingos fecham o mês. Vocês estão no <b>1º domingo do mês ${mesDe(s.semana)}</b>.</p><p>Dízimos e ofertas entram em todo domingo. As contas, hoje ${rs(R.contasDe(s).total)}, vencem só no 4º.</p>${real ? `<p>Os preços ficaram parecidos com os de verdade, e o caixa foi convertido: <b>${rs(s.caixa)}</b>.</p>` : ''}<p>Tudo o que vocês já têm continua com vocês.</p><div class="botoes"><button class="forte grande" data-f="fechar">Continuar</button></div>`); } }
if (s.avisoBanda) { delete s.avisoBanda; if (guardado) { salvar(); aviso('A banda ganhou lugares melhores no altar.'); } }
$('jogar').disabled = false; $('jogar').textContent = 'Abrir as portas'; requestAnimationFrame(quadro);
document.fonts?.load('800 40px "Baloo 2"').then(f => { if (f.length) redesenhar(); if (f.length && !rua) { M.montarSala(s, !!turno); M.telas(s.igreja); } }).catch(() => {});
window.__jogo = { R, fimJa: () => encerrar(), vitrineNova, reequipe: equipeEmCena, perto() { fase = 'foto'; camera.position.set(0, 0, 0); heroi.modo = 'parado'; gente.slice(0, 5).forEach((p, i) => { p.modo = 'parado'; p.sentar = null; p.g.position.set(-1 + i * .5, 0, 1 + (i % 2) * .15); p.g.rotation.y = Math.PI + (i - 2) * .12; }); ir(0, 2.2); heroi.g.position.x = 5; cam.fixa = [[0, 1.5, 3.1], [0, 1.12, 1]]; }, rostos() { this.perto(); gente.slice(0, 5).forEach((p, i) => p.g.position.set(-.5 + i * .5, 0, 1)); cam.fixa = [[0, 1.62, 2.15], [0, 1.56, 1]]; },
  nivel: n => M.fixarNivel(n), cena(k) { // quadros prontos para conferir a imagem
  s.itens.filter(i => ITENS[i.t].lugar).forEach((i, n) => gente.push(Object.assign(criar(aparencia(n * 91 + 7), i.x, i.z), { sentar: i, modo: 'sentado' }))); M.clima({ noite: 'noite', jovem: 'jovem' }[k] || 'dia'); ir(0, M.plantaAtual().prega.z); heroi.g.rotation.y = Math.PI; heroi.modo = k === 'mensagem' ? 'pregar' : 'louvar'; if (k !== 'mensagem') gente.forEach(p => { p.modo = 'louvar'; p.g.position.z -= .36; }); const z = M.plantaAtual().palcoZ; fase = 'foto'; cam.fixa = k === 'mensagem' ? [[1.7, 2.5, z + 3.1], [0, 1.15, z - .8]] : [[1.2, 2.7, z + 6.4], [0, 1, z - .8]]; },
  get s() { return s; }, get fase() { return fase; }, get heroi() { return heroi; }, get culto() { return culto; }, get gente() { return gente; }, cam, ir, info: () => M.render.info.render, mem: () => M.render.info.memory, placar, montar: () => M.montarSala(s), bater, get turno() { return turno; }, get rua() { return rua; }, PORTAS, entrarRua, irPara, entrarCantina, abrirTurno, agir: () => ctx?.[1](), get ctx() { return ctx?.[0]; } };
