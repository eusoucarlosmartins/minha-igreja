// Pessoas em proporção real: uma malha só por pessoa, com ossos que dobram joelho, cotovelo e cintura. A frente é -z.
import * as T from '../vendor/three.js';
import { materia } from './visual.js';
import { estampa } from './estampas.js';
import { ROUPAS } from './dados.js';

const PELES = ['#e8b894', '#d29f78', '#b98158', '#9a6340', '#7c4d31', '#5f3a25', '#472a1b'];
const CABELOS = ['#15100e', '#1b1410', '#2b1c14', '#443022', '#7a5232', '#8b8783'];
const TONS = ['#a9503c', '#2f6a62', '#b98a3a', '#4a6f99', '#77527f', '#dcd5c4', '#4a7a52', '#b8788a', '#2f3f58', '#8a8f96'];
// mesma semente, mesma pessoa: quem serve é reconhecível de um culto para o outro
const FRASES = Object.values(ROUPAS).filter(r => r.tipo === 'camiseta'); let vendidas = [];
export function camisetasDoPovo(ids) { vendidas = ids.map(id => ROUPAS[id]); } // quanto mais a loja vende, mais gente aparece com elas
export function aparencia(semente = Math.floor(Math.random() * 1e6) + 1, mulher) {
  let n = semente; const r = () => (n = (n * 16807) % 2147483647) / 2147483647, um = a => a[Math.floor(r() * a.length)]; r(); r();
  const fixa = mulher !== undefined; mulher ??= r() < .55; const crianca = !fixa && r() < .14;
  const ap = { semente, mulher, crianca, pele: um(PELES), corCabelo: um(CABELOS), cabelo: mulher ? um(['longo', 'crespo', 'coque']) : um(['curto', 'curto', 'crespo', 'careca']), barba: !mulher && !crianca && r() < .4, oculos: !crianca && r() < .22, escala: crianca ? .68 : (mulher ? .93 : .98) + r() * .07, corpo: .94 + r() * .22,
    roupa: mulher && r() < .6 ? { tipo: 'vestido', a: um(TONS), b: '#fff', calca: um(TONS) } : { tipo: um(['camisa', 'polo', 'polo', 'xadrez']), a: um(TONS), b: '#e6ddcb', calca: um(['#3b4250', '#2f4a6d', '#57493c', '#25232b']) } };
  if (!fixa && ap.roupa.tipo !== 'vestido' && r() < .08 + Math.min(.32, vendidas.length * .015)) ap.roupa = { ...um(vendidas.length ? vendidas : FRASES), calca: ap.roupa.calca }; // algumas pessoas vêm de camiseta com frase
  return ap;
}

// o que a pessoa comprou na loja: camiseta no corpo, boné na cabeça, Bíblia ou livro na mão
export function vestir(ap, usa) {
  if (!usa) return ap; const q = { ...ap }, escuro = ['#3b4250', '#2f4a6d', '#57493c', '#25232b'];
  if (usa.roupa && ROUPAS[usa.roupa]) q.roupa = { ...ROUPAS[usa.roupa], calca: ap.roupa.tipo === 'vestido' ? escuro[(ap.semente || 0) % 4] : ap.roupa.calca };
  if (usa.bone) q.bone = (ap.semente || 0) % 2 ? '#22335c' : '#1b1b1e'; if (usa.biblia || usa.livro) q.leva = usa.biblia ? 'biblia' : 'livro'; return q;
}

const mat = materia({ side: T.DoubleSide });
export const [CORPO, CAB, BD, AD, BE, AE, PD, JD, PE, JE, PEITO] = Array(11).keys();
const sm = (a, b, x) => { const k = Math.max(0, Math.min(1, (x - a) / (b - a))); return k * k * (3 - 2 * k); };
const PELE = [.56, 0, 3], PANO = [.9, 0, 2], LA = [.82, 0, 2], COURO = [.38, 0, 0], FIO = [.5, 0, 4];

// tubo com anéis elípticos: [y, raio x, raio z, centro x, centro z]; em ponta, fecha sozinho
let Q = 1; // detalhe: 1 para quem está em destaque, menos para a plateia
function tubo(aneis, n = 14, fechado = true) { n = Math.max(6, Math.round(n * Q));
  const P = [], I = [], m = aneis.length; for (const [y, a, b, x = 0, z = 0] of aneis) for (let i = 0; i < n; i++) { const t = i / n * Math.PI * 2; P.push(x + Math.sin(t) * a, y, z + Math.cos(t) * b); }
  for (let j = 0; j < m - 1; j++) for (let i = 0; i < n; i++) { const a = j * n + i, b = j * n + (i + 1) % n; I.push(a, a + n, b, b, a + n, b + n); }
  if (fechado) for (const [j, s] of [[0, 1], [m - 1, -1]]) { const [y, , , x = 0, z = 0] = aneis[j], c = P.length / 3; P.push(x, y, z); for (let i = 0; i < n; i++) { const a = j * n + i, b = j * n + (i + 1) % n; s > 0 ? I.push(c, a, b) : I.push(c, b, a); } }
  if (aneis[0][0] < aneis[m - 1][0]) for (let i = 0; i < I.length; i += 3) [I[i + 1], I[i + 2]] = [I[i + 2], I[i + 1]];
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); return g;
}
const bola = (rx, ry, rz, x, y, z, a = 10, b = 8) => new T.SphereGeometry(1, Math.max(6, Math.round(a * Q)), Math.max(4, Math.round(b * Q))).scale(rx, ry, rz).translate(x, y, z);
const inter = (t, y) => { for (let i = 0; i < t.length - 1; i++) { const a = t[i], b = t[i + 1]; if ((y - a[0]) * (y - b[0]) <= 0) { const k = (y - a[0]) / (b[0] - a[0] || 1); return a.map((v, j) => v + ((b[j] ?? 0) - v) * k); } } return y > Math.max(t[0][0], t.at(-1)[0]) === t[0][0] > t.at(-1)[0] ? t[0] : t.at(-1); };

// superfície do tronco: as peças da frente (gravata, lapela, botões, crachá) acompanham a curva
const TRONCO = f => { const q = f.mulher, k = f.corpo || 1; return [[1.475, .05, .052, 0, .012], [1.462, .085, .068, 0, .012], [1.44, .122, .074, 0, .01], [1.41, .158, .086, 0, .006], [1.35, .178, .106, 0, -.002], [1.27, .17 + (q ? 0 : .006), q ? .128 : .12, 0, -.008], [1.18, .152, .112, 0, -.002], [1.1, q ? .134 * k : .148 * k, .102 * k, 0, 0], [1.02, q ? .146 * k : .15 * k, .108 * k, 0, 0], [.94, .162, .112, 0, .004], [.88, .158, .11, 0, .006]]; };
function remendo(t, larg, y0, y1, folga, desvio = () => 0) { const P = [], I = [], nx = Q < 1 ? 3 : 6, ny = Q < 1 ? 6 : 12; for (let j = 0; j <= ny; j++) { const y = y0 + (y1 - y0) * j / ny, [, a, b, , z] = inter(t, y), w = larg(j / ny), d = desvio(j / ny); for (let i = 0; i <= nx; i++) { const x = d + (i / nx - .5) * w, s = Math.max(-.98, Math.min(.98, x / a)); P.push(x, y, z - b * Math.sqrt(1 - s * s) - folga); if (i < nx && j < ny) { const k = j * (nx + 1) + i; I.push(k, k + nx + 1, k + 1, k + 1, k + nx + 1, k + nx + 2); } } }
  if (y1 > y0) for (let i = 0; i < I.length; i += 3) [I[i + 1], I[i + 2]] = [I[i + 2], I[i + 1]]; for (let i = 0; i < I.length; i += 3) [I[i + 1], I[i + 2]] = [I[i + 2], I[i + 1]];
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); return g; }

const CY = 1.605; // centro da cabeça
function rosto(a, b) { const g = new T.SphereGeometry(1, a, b), p = g.attributes.position; for (let i = 0; i < p.count; i++) { let x = p.getX(i), y = p.getY(i), z = p.getZ(i); const f = Math.max(0, -z), baixo = Math.max(0, -y);
    let X = x * .079 * (1 - .3 * baixo * baixo), Y = y * .118, Z = z * .098 + .006; Z -= f * baixo * .012; X *= 1 - .05 * f * (1 - baixo);
    const em = (cx, cy, rx, ry) => Math.exp(-(((x - cx) / rx) ** 2) - ((y - cy) / ry) ** 2) * (z < 0 ? 1 : 0);
    Z -= em(0, -.13, .13, .1) * .017 + em(0, .05, .09, .2) * .008 + em(0, -.44, .3, .09) * .007 + em(0, -.85, .3, .15) * .008; Z -= (em(.4, .2, .3, .07) + em(-.4, .2, .3, .07)) * .004; Z += (em(.38, .06, .2, .1) + em(-.38, .06, .2, .1)) * .009; Z += em(0, -.33, .2, .05) * .004;
    p.setXYZ(i, X, Y + CY, Z); } g.computeVertexNormals(); return g; }
const ROSTOS = [rosto(22, 18), rosto(44, 36)];
function corRosto(ap) { const s = new T.Color(ap.pele), l = s.clone().lerp(new T.Color('#9c3b3b'), ap.mulher ? .5 : .28), b = s.clone().lerp(new T.Color(ap.corCabelo), .5), mis = new T.Color(), bl = s.clone().lerp(new T.Color('#b8604c'), .07); return (x, y, z) => { y -= CY; if (z > -.03) return s; const boca = Math.abs(x) < .027 && Math.abs(y + .052) < .0085 - Math.abs(x) * .12; if (boca) return l; if (ap.barba) { const k = sm(-.018 + Math.abs(x) * .3, -.05 + Math.abs(x) * .3, y) * (1 - .8 * Math.exp(-((x / .02) ** 2) - ((y + .052) / .008) ** 2)) * sm(-.02, -.05, z); if (k > .01) return mis.copy(s).lerp(b, k); } return Math.abs(Math.abs(x) - .045) < .018 && Math.abs(y + .02) < .018 ? bl : s; }; }
function cabelo(ap) {
  const t = ap.cabelo; if (t === 'careca') return [];
  const vol = t === 'crespo' ? .042 : t === 'longo' ? .016 : .011, g = new T.SphereGeometry(1, Math.round(30 * Q), Math.round(22 * Q)), p = g.attributes.position, sai = [];
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), fr = -z; // linha do cabelo: alta na testa, contorna a orelha, desce na nuca
    const linha = fr > .25 ? .5 - Math.abs(x) * .22 : fr > -.2 ? (t === 'curto' ? .1 : -.05) + (fr + .2) * .7 : -.55, k = sm(linha - .12, linha + .1, y); const ond = t === 'crespo' ? (Math.sin(x * 23 + y * 9) * Math.sin(y * 21 + z * 7) * Math.sin(z * 22 + x * 5)) * .014 : Math.sin(x * 15 + z * 6) * .0025, v = -.014 + k * (.014 + vol + ond + (t === 'curto' ? Math.max(0, y) * .008 : 0));
    p.setXYZ(i, x * (.079 + v) * (y < 0 ? 1 - .12 * y * y : 1), y * (.118 + v) + CY, z * (.098 + v) + .009); } g.computeVertexNormals(); sai.push([g, ap.corCabelo, CAB, FIO]);
  if (t === 'longo') sai.push([tubo([[1.68, .05, .03, 0, .075], [1.62, .086, .05, 0, .062], [1.52, .092, .052, 0, .07], [1.42, .098, .045, 0, .09], [1.34, .085, .036, 0, .105], [1.28, .05, .02, 0, .108]], 16), ap.corCabelo, (x, y) => [CAB, PEITO, sm(1.46, 1.34, y)], FIO], ...[-1, 1].map(l => [tubo([[1.66, .012, .03, l * .078, .01], [1.58, .019, .036, l * .086, .012], [1.48, .02, .034, l * .088, .02], [1.4, .012, .02, l * .084, .03]], 8), ap.corCabelo, CAB, FIO]));
  if (t === 'coque') sai.push([bola(.05, .048, .046, 0, CY + .075, .115, 12, 10), ap.corCabelo, CAB, FIO]);
  return sai;
}

// emblema bordado na frente do boné
const remendoBone = (a, b, y) => new T.SphereGeometry(1, 8, 4, 4.45, .53, .95, .22).scale(a * 1.03, .15, b * 1.03).translate(0, y - .035, .007);
function pecas(ap, r) {
  const s = ap.pele, k = ap.corpo || 1, saia = ['vestido', 'tunica', 'noiva'].includes(r.tipo), terno = r.tipo === 'terno' || r.tipo === 'jaqueta', t0 = TRONCO(ap), folga = terno ? .014 : r.tipo === 'camiseta' ? .012 : .004, t = t0.map(a => [a[0], a[1] + folga, a[2] + folga, 0, a[4]]), L = [], pano = r.tipo === 'xadrez' ? [.9, 0, 6] : terno ? LA : PANO;
  const tor = (x, y) => [CORPO, PEITO, sm(.98, 1.14, y)];
  // tronco: sobre a calça, e a camisa termina em barra solta
  const solta = r.tipo === 'polo' || r.tipo === 'camiseta' || r.tipo === 'xadrez' || terno, barra = solta ? [[.95, .174 + folga, .124 + folga, 0, .005], [.86, .194 + folga, .136 + folga, 0, .006], [.85, .186, .128, 0, .006]] : [[.99, .15 * k, .106 * k, 0, 0]]; L.push([tubo([...t.slice(0, 9), ...barra], 26), r.a, tor, pano]);
  L.push([tubo([[1.53, .045 * (ap.mulher ? .88 : 1), .048 * (ap.mulher ? .9 : 1), 0, .016], [1.49, .049, .051, 0, .014], [1.45, .062, .06, 0, .01]], 14), s, (x, y) => [PEITO, CAB, sm(1.46, 1.54, y)], PELE]);
  if (r.tipo === 'terno') L.push([remendo(t, q => .13 * (1 - q) + .012, 1.452, 1.14, .003), r.b, PEITO, PANO], [remendo(t, q => .022 + q * .022 - (q > .9 ? (q - .9) * .4 : 0), 1.43, 1.15, .007), r.c, PEITO, LA], [bola(.016, .014, .01, 0, 1.436, -.09, 8, 6), r.c, PEITO, LA]);
  if (r.tipo === 'jaqueta') L.push([remendo(t, q => .12 - q * .03, 1.452, .88, .003), r.b, tor, PANO]);
  if (terno) for (const l of [-1, 1]) L.push([remendo(t, q => .012 + Math.sin(q * 2.9) * .03, 1.45, r.tipo === 'terno' ? 1.14 : 1.2, .009, q => l * (r.tipo === 'terno' ? .07 * (1 - q) + .012 : .068)), new T.Color(r.a).multiplyScalar(.82).getStyle(), PEITO, LA]);
  if (r.tipo === 'terno') for (const y of [1.11, 1.03]) L.push([bola(.008, .008, .004, .006, y, inter(t, y)[4] - inter(t, y)[2] - .004, 8, 6), '#1c1c20', tor, COURO]);
  if (['camisa', 'polo', 'xadrez', 'terno'].includes(r.tipo)) { const c = r.tipo === 'terno' ? r.b : r.tipo === 'polo' ? r.b : r.a; L.push([tubo([[1.492, .057, .06, 0, .012], [1.478, .068, .07, 0, .01], [1.452, .078, .078, 0, .006], [1.452, .07, .07, 0, .006]], 18, false), c, PEITO, PANO]); if (r.tipo !== 'terno') for (const l of [-1, 1]) L.push([remendo(t, q => .034 * (1 - q) + .006, 1.458, 1.405, .007, q => l * (.03 + q * .018)), c, PEITO, PANO]); }
  if (r.tipo === 'camisa' || r.tipo === 'xadrez') { L.push([remendo(t, () => .026, 1.44, r.tipo === 'camisa' ? 1.0 : .87, .003), new T.Color(r.a).multiplyScalar(.9).getStyle(), tor, PANO]); for (let y = 1.39; y > 1.02; y -= .085) L.push([bola(.0055, .0055, .003, 0, y, inter(t, y)[4] - inter(t, y)[2] - .004, 6, 5), '#efe9dc', tor, COURO]); }
  if (r.tipo === 'camiseta') L.push([tubo([[1.474, .064, .066, 0, .011], [1.466, .08, .076, 0, .01], [1.45, .084, .08, 0, .008]], 18, false), new T.Color(r.a).multiplyScalar(.86).getStyle(), PEITO, PANO]); // gola
  if (r.tipo === 'polo') { L.push([remendo(t, () => .03, 1.44, 1.32, .003), r.b, PEITO, PANO]); }
  if (ap.cracha) { L.push([remendo(t, () => .075, 1.235, 1.135, .012), ap.cracha, PEITO, [.35, 0, 5]], [remendo(t, () => .055, 1.205, 1.175, .0145), '#ffffff', PEITO, [.35, 0, 5]]); for (const l of [-1, 1]) L.push([remendo(t, () => .011, 1.45, 1.23, .009, q => l * .066 * (1 - q)), ap.cracha, PEITO, PANO]); }
  // saia acompanha as pernas quando senta
  if (saia) { const noiva = r.tipo === 'noiva', vest = r.tipo === 'vestido', q = noiva ? .28 : vest ? 1 : .35, fim = vest ? .44 : .045, an = []; for (let i = 0; i <= 9; i++) { const u = i / 9, y = .99 - u * (.99 - fim), a = vest ? .158 + Math.sin(u * 1.5) * .038 : noiva ? .155 + u ** 1.25 * .34 : .165 + u * .09; an.push([y, a, (vest ? .115 + u * .05 : a * .88), 0, .005]); }
    L.push([tubo(an, 28, false), r.a, (x, y) => { const d = x > 0 ? 1 : 0, lado = Math.min(1, Math.abs(x) / .07), perna = q * sm(.95, .78, y) * (vest ? .55 + .45 * lado : 1); return y > .47 || !vest ? [CORPO, d ? PD : PE, perna] : [d ? PD : PE, d ? JD : JE, sm(.52, .4, y)]; }, noiva ? [.45, 0, 2] : PANO]);
    if (vest) L.push([tubo([[1.055, .152 * k, .114 * k], [1.02, .158 * k, .118 * k], [1.0, .158 * k, .118 * k]], 24, false), new T.Color(r.a).multiplyScalar(.62).getStyle(), CORPO, COURO]); }
  else L.push([tubo([...(solta ? [[.95, .14, .1, 0, .004], [.93, .158, .11, 0, .004]] : [[1.0, .15 * k, .108 * k], [.95, .164, .114, 0, .004]]), [.88, .152, .1, 0, .006], [.83, .1, .076, 0, .006], [.79, .03, .05, 0, .006]], 22), r.calca, CORPO, PANO], ...(solta && !terno ? [] : [[tubo([[1.005, .156 * k, .114 * k], [.965, .164 * k, .117 * k]], 22, false), '#2a1d15', CORPO, COURO]]), ...(solta ? [] : [[bola(.018, .014, .004, 0, .985, -.116 * k, 8, 6), '#c9a45a', CORPO, [.3, 1, 0]]]));
  for (const l of [1, -1]) {
    const B = l > 0 ? BD : BE, A = l > 0 ? AD : AE, P = l > 0 ? PD : PE, J = l > 0 ? JD : JE, larga = r.tipo === 'camiseta', curta = larga || r.tipo === 'polo' || r.tipo === 'vestido', pb = (x, y) => y > 1.2 ? [B, PEITO, .55 * sm(1.37, 1.45, y)] : [B, A, sm(1.2, 1.09, y)], bx = l * .177, f = terno ? 1.14 : 1.03, mag = ap.mulher ? .8 : .92;
    const braco = [[1.428, .012, .02, l * .142], [1.415, .03, .038, l * .154], [1.385, .036 * mag, .043, l * .155], [1.34, .042 * mag, .048, l * .168], [1.32, .049 * mag, .052 * mag, bx], [1.22, .042 * mag, .045 * mag, bx], [1.14, .039 * mag, .042 * mag, bx], [1.08, .039 * mag, .041 * mag, bx], [1.0, .032 * mag, .034 * mag, bx], [.91, .025, .028, bx]], m = (a, e) => a.map(x => [x[0], x[1] * e, x[2] * e, x[3], 0]);
    if (curta) L.push([tubo(larga ? [...m(braco.slice(0, 5), 1.16), [1.2, .063, .066, bx], [1.192, .05, .054, bx]] : [...m(braco.slice(0, 5), 1.08), [1.255, .053, .056, bx], [1.25, .046, .049, bx]], 14), r.a, pb, pano], [tubo(m(braco.slice(4), 1), 12), s, pb, PELE]); else L.push([tubo([...m(braco.slice(0, 9), f), [.925, .035 * f, .037 * f, bx], [.915, .027, .03, bx]], 14), r.a, pb, pano], ...(terno ? [[tubo([[.93, .033, .036, bx], [.902, .033, .036, bx]], 12), r.b, A, PANO]] : []));
    if (r.tipo === 'polo') L.push([tubo([[1.272, .056, .059, bx], [1.248, .056, .059, bx]], 14, false), r.b, pb, PANO]);
    L.push([tubo([[.93, .024, .026, bx], [.9, .023, .029, bx], [.87, .019, .039, bx, -.002], [.83, .018, .042, bx, -.003], [.81, .014, .037, bx, -.003]], 10), s, A, PELE]); if (Q < 1) L.push([tubo([[.825, .0125, .038, bx, -.003], [.79, .012, .037, bx - l * .006, -.003], [.765, .007, .028, bx - l * .012, -.003]], 9), s, A, PELE]); else for (let d = 0; d < 4; d++) { const z = -.033 + d * .02, c = [.052, .062, .058, .044][d]; L.push([tubo([[.82, .0095, .0098, bx, z], [.82 - c * .6, .0088, .009, bx - l * .004, z], [.82 - c, .006, .006, bx - l * .012, z]], 6), s, A, PELE]); } L.push([tubo([[.885, .011, .012, bx, -.026], [.85, .011, .012, bx - l * .006, -.05], [.822, .007, .008, bx - l * .01, -.057]], 6), s, A, PELE]);
    const px = l * .092, pp = (x, y) => y > .6 ? [P, CORPO, .6 * sm(.84, .95, y)] : [P, J, sm(.53, .41, y)], nua = r.tipo === 'vestido';
    const perna = nua ? [[.9, .056, .07, px], [.7, .06, .067, px], [.55, .054, .058, px], [.47, .05, .054, px, -.002], [.4, .049, .054, px, .006], [.33, .05, .056, px, .012], [.2, .035, .04, px, .008], [.1, .03, .035, px, .008], [.05, .032, .04, px, 0]] : [[.94, .07, .09, px], [.88, .088, .104, px, .006], [.78, .087 * k, .098, px], [.66, .078, .086, px], [.54, .068, .074, px], [.47, .065, .071, px, -.002], [.38, .062, .07, px, .006], [.24, .057, .065, px, .006], [.1, .056, .068, px, .004], [.065, .056, .069, px, .002], [.065, .045, .055, px, .002]];
    L.push([tubo(perna, 16), nua ? s : r.calca, pp, nua ? PELE : PANO]);
    const sap = r.sapato || (nua ? '#5c3a2e' : '#241a15'), g = new T.SphereGeometry(1, Math.round(16 * Q), Math.round(12 * Q)), q = g.attributes.position; for (let i = 0; i < q.count; i++) { const x = q.getX(i), y = q.getY(i), z = q.getZ(i), fr = -z; q.setXYZ(i, px + l * .004 * fr + x * .043 * (1 - Math.max(0, fr) * .12), Math.max(.014, .05 + y * (.045 - Math.max(0, fr) * .012) + (fr < 0 ? .012 : 0)), z * .13 - .04); } g.computeVertexNormals(); L.push([g, sap, J, COURO], [tubo([[.022, .047, .125, px + l * .002, -.042], [0, .047, .125, px + l * .002, -.042]], 16), r.sapato ? '#f2efe8' : '#15110f', J, [.8, 0, 0]]);
  }
  // cabeça
  { const c = '#' + new T.Color(s).lerp(new T.Color(ap.mulher ? '#98403f' : '#7c4038'), ap.mulher ? .45 : .22).getHexString(); for (const [y, h, w] of [[-.0475, .0042, .021], [-.0555, .0052, .018]]) L.push([bola(w, h, .006, 0, CY + y, -.0935, 12, 8), c, CAB, [.42, 0, 3]]); L.push([bola(.019, .0012, .004, 0, CY - .0515, -.0965, 10, 6), '#3a1a16', CAB, [.6, 0, 0]]); }
  L.push([ROSTOS[Q === 1 ? 1 : 0].clone(), corRosto(ap), CAB, PELE]);
  for (const l of [-1, 1]) { L.push([bola(.0128, .0098, .0095, l * .031, CY + .007, -.0785, 12, 10), '#d8d0c6', CAB, [.15, 0, 0]], [bola(.0066, .0068, .003, l * .0303, CY + .0075, -.0872, 12, 8), '#22140d', CAB, [.08, 0, 0]]);
    const cap = new T.SphereGeometry(1, 14, 8, 0, 6.283, 0, 1.2).scale(.0146, .0118, .0118).rotateX(-.05).translate(l * .031, CY + .0068, -.0785); L.push([cap, new T.Color(s).multiplyScalar(.88).getStyle(), CAB, PELE]); const baixo = new T.SphereGeometry(1, 14, 5, 0, 6.283, 2.5, .64).scale(.0145, .0118, .0112).translate(l * .031, CY + .007, -.0785); L.push([baixo, new T.Color(s).multiplyScalar(.9).getStyle(), CAB, PELE]); if (ap.mulher) L.push([new T.TorusGeometry(.0128, .0009, 4, 12, 2.6).rotateZ(.27).translate(l * .031, CY + .0035, -.0895), '#15100e', CAB, FIO]);
    L.push([bola(.011, .025, .017, l * .079, CY - .004, .012, 8, 8), s, CAB, PELE], [bola(.0165, ap.mulher ? .0026 : .0038, .004, 0, 0, 0, 12, 6).rotateZ(l * -.14).rotateY(l * -.34).translate(l * .0325, CY + .0275, -.0895), ap.cabelo === 'careca' ? '#2b1c14' : ap.corCabelo, CAB, FIO]);
    if (ap.oculos) L.push([new T.TorusGeometry(.0185, .0018, 5, 18).translate(l * .031, CY + .006, -.1065), '#1b1b20', CAB, [.3, .4, 0]], [new T.BoxGeometry(.002, .003, .09).translate(l * .068, CY + .01, -.05), '#1b1b20', CAB, [.3, .4, 0]]); }
  if (ap.mulher) for (const l of [-1, 1]) L.push([bola(.0045, .0045, .0045, l * .083, CY - .032, .006, 6, 5), '#c9a45a', CAB, [.25, 1, 0]]);
  L.push(...cabelo(ap));
  if (ap.bone) { const v = { careca: .012, crespo: .05, longo: .027 }[ap.cabelo] || .022, a = .079 + v, b = .098 + v, h = .118 + v * .75, c = new T.SphereGeometry(1, Math.round(26 * Q), Math.round(12 * Q), 0, 6.2832, 0, 1.3).scale(a, h, b).rotateX(.05).translate(0, CY + .012, .007), y = CY + .042;
    L.push([c, ap.bone, CAB, PANO], [bola(.009, .005, .009, 0, CY + .012 + h, .007, 8, 6), ap.bone, CAB, PANO], [new T.SphereGeometry(1, 20, 5, Math.PI, Math.PI, 0, 1.5708).scale(.082, .012, .1).rotateX(-.12).translate(0, y, -b * .72), new T.Color(ap.bone).multiplyScalar(.8).getStyle(), CAB, PANO], [remendoBone(a, b, y), '#e9dfc6', CAB, PANO]); }
  if (ap.leva && !ap.cracha) { const c = ap.leva === 'biblia' ? '#241a17' : ['#b5532f', '#c98a2e', '#2f6a62'][(ap.semente || 0) % 3], x = -.177 + .034; L.push([new T.BoxGeometry(.034, .2, .145).translate(x, .8, -.02), c, AE, COURO], [new T.BoxGeometry(.026, .204, .138).translate(x, .8, -.024), '#e6d6a4', AE, PANO]); }
  if (r.tipo === 'noiva') L.push([tubo([[CY + .13, .03, .03, 0, .02], [CY + .1, .1, .09, 0, .05], [CY - .02, .14, .07, 0, .11], [1.35, .2, .07, 0, .17], [1.0, .27, .07, 0, .23]], 20, false), '#fdfbf5', (x, y) => [CAB, PEITO, sm(1.5, 1.3, y)], [.7, 0, 2]], [new T.TorusGeometry(.088, .006, 6, 26).rotateX(1.45).translate(0, CY + .085, .0), '#c9a45a', CAB, [.25, 1, 0]]);
  return L;
}

// pedaço do tronco com a estampa: lado -1 no peito, 1 nas costas
function pedaco(ap, lado, larg, y0, y1) {
  const t = TRONCO(ap).map(a => [a[0], a[1] + .012, a[2] + .012, 0, a[4]]), P = [], U = [], I = [], SI = [], SW = [], nx = 10, ny = 10;
  for (let j = 0; j <= ny; j++) { const y = y0 + (y1 - y0) * j / ny, [, a, b, , z] = inter(t, y); for (let i = 0; i <= nx; i++) { const x = (i / nx - .5) * larg, s = Math.max(-.98, Math.min(.98, x / a)), w = sm(.98, 1.14, y); P.push(x, y, z + lado * (b * Math.sqrt(1 - s * s) + .004)); U.push(lado > 0 ? i / nx : 1 - i / nx, j / ny); SI.push(CORPO, PEITO, 0, 0); SW.push(1 - w, w, 0, 0); } }
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const a = j * (nx + 1) + i, b = a + 1, c = a + nx + 1, d = c + 1; lado > 0 ? I.push(a, b, d, a, d, c) : I.push(a, d, b, a, c, d); }
  return { P, U, I, SI, SW };
}
function geoEstampa(ap) {
  const a = pedaco(ap, 1, .292, 1.085, 1.4), b = pedaco(ap, -1, .225, 1.12, 1.365), n = a.P.length / 3, g = new T.BufferGeometry(); for (const k of ['P', 'U', 'SI', 'SW']) a[k].push(...b[k]); a.I.push(...b.I.map(i => i + n));
  g.setAttribute('position', new T.Float32BufferAttribute(a.P, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(a.U, 2)); g.setAttribute('skinIndex', new T.Uint16BufferAttribute(a.SI, 4)); g.setAttribute('skinWeight', new T.Float32BufferAttribute(a.SW, 4)); g.setIndex(a.I); g.computeVertexNormals(); return g;
}
const cor = new T.Color();
function costurar(L) { // junta as peças numa malha só, com os pesos dos ossos
  let n = 0; L.forEach(p => { n += p[0].attributes.position.count; }); const P = new Float32Array(n * 3), N = new Float32Array(n * 3), C = new Float32Array(n * 3), S = new Float32Array(n * 3), SI = new Uint16Array(n * 4), SW = new Float32Array(n * 4), I = []; let o = 0;
  for (const [g, c, osso, sup] of L) { const p = g.attributes.position, m = g.attributes.normal, f = typeof c === 'function'; if (!f) cor.set(c); P.set(p.array, o * 3); N.set(m.array, o * 3);
    for (let i = 0; i < p.count; i++) { const k = o + i, x = p.getX(i), y = p.getY(i), z = p.getZ(i); const q = f ? c(x, y, z) : cor; C[k * 3] = q.r; C[k * 3 + 1] = q.g; C[k * 3 + 2] = q.b; S.set(sup, k * 3); if (typeof osso === 'number') { SI[k * 4] = osso; SW[k * 4] = 1; } else { const [a, b, w] = osso(x, y, z); SI[k * 4] = a; SI[k * 4 + 1] = b; SW[k * 4] = 1 - w; SW[k * 4 + 1] = w; } }
    const ix = g.index; for (let i = 0; i < ix.count; i++) I.push(o + ix.getX(i)); o += p.count; g.dispose(); }
  const g = new T.BufferGeometry(), A = (a, k) => new T.BufferAttribute(a, k); g.setAttribute('position', A(P, 3)); g.setAttribute('normal', A(N, 3)); g.setAttribute('color', A(C, 3)); g.setAttribute('sup', A(S, 3)); g.setAttribute('pl', A(P.slice(), 3)); g.setAttribute('skinIndex', A(SI, 4)); g.setAttribute('skinWeight', A(SW, 4)); g.setIndex(I); return g;
}

const SOMBRA = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), d = g.createRadialGradient(32, 32, 2, 32, 32, 32); d.addColorStop(0, 'rgba(20,12,8,.75)'); d.addColorStop(.5, 'rgba(20,12,8,.32)'); d.addColorStop(1, 'rgba(20,12,8,0)'); g.fillStyle = d; g.fillRect(0, 0, 64, 64); return new T.MeshBasicMaterial({ map: new T.CanvasTexture(c), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4 }); })();
const sombraG = new T.PlaneGeometry(.78, .66).rotateX(-Math.PI / 2);
export class Pessoa {
  constructor(ap) {
    this.g = new T.Group(); this.ap = ap; this.g.scale.setScalar(ap.escala || 1);
    const o = this.ossos = Array.from({ length: 11 }, () => new T.Bone()), liga = (f, p, x, y) => { o[p].add(o[f]); const q = new T.Vector3(x, y, 0); for (let a = o[p]; a && a !== this.g; a = a.parent) q.sub(a.position); o[f].position.copy(q); };
    this.g.add(o[CORPO]); liga(PEITO, CORPO, 0, 1.02); liga(CAB, PEITO, 0, 1.49); for (const [b, a, p, j, l] of [[BD, AD, PD, JD, 1], [BE, AE, PE, JE, -1]]) { liga(b, PEITO, l * .165, 1.4); liga(a, b, l * .186, 1.145); liga(p, CORPO, l * .092, .9); liga(j, p, l * .092, .47); }
    this.corpo = o[CORPO]; this.esq = new T.Skeleton(o); this.g.updateMatrixWorld(true); this.esq.calculateInverses(); this.base = this.g.matrixWorld.clone(); if (ap.crianca) o[CAB].scale.setScalar(1.3);
    this.sombra = new T.Mesh(sombraG, SOMBRA); this.sombra.position.y = .012; this.sombra.renderOrder = 1; this.g.add(this.sombra); this.mao = new T.Group(); this.g.add(this.mao);
    this.fx = this.fz = 0; this.modo = 'parado'; this.fase = Math.random() * 9; this.montar(ap.roupa);
  }
  montar(r) {
    this.malha?.geometry.dispose(); this.malha?.removeFromParent(); this.arte?.geometry.dispose(); this.arte?.removeFromParent(); this.arte = null;
    this.saia = ['vestido', 'tunica', 'noiva'].includes(r.tipo); Q = this.ap.fino || r.tipo === 'noiva' || r.tipo === 'tunica' ? 1 : .58;
    const m = this.malha = new T.SkinnedMesh(costurar(pecas(this.ap, r)), mat); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; this.g.add(m); m.bind(this.esq, this.base);
    if (r.arte) { const e = this.arte = new T.SkinnedMesh(geoEstampa(this.ap), estampa(r.arte, r.b)); e.receiveShadow = true; e.frustumCulled = false; this.g.add(e); e.bind(this.esq, this.base); }
  }
  anima(t, dt) {
    const f = t + this.fase, k = Math.min(1, dt * 10), m = this.modo, o = this.ossos, esc = this.ap.escala || 1; if (!this.pronto) { this.pronto = true; return this.anima(t, 1); }
    let aD = 0, aE = 0, jD = -.04, jE = -.04, bD = .04 + Math.sin(f * 1.4) * .02, bE = .04 - Math.sin(f * 1.4) * .02, eD = .2, eE = .2, zD = this.saia ? .17 : .1, zE = -zD, y = 0, cx = 0, cz = Math.sin(f * .43) * .12, px = Math.sin(f * 1.7) * .008, py = 0, rz = Math.sin(f * .6) * .012;
    const sentar = () => { aD = 1.48; aE = 1.52; jD = -1.46; jE = -1.5; y = .475 / esc - .815; px = .05; rz = 0; };
    if (m === 'andar') { const w = (this.passo = (this.passo || 0) + dt * (this.vel || 1.6) * 3.7), a = Math.sin(w), c = Math.cos(w); aD = a * .5; aE = -a * .5; jD = -(.12 + Math.max(0, c) * .85); jE = -(.12 + Math.max(0, -c) * .85); bD = -a * .42; bE = a * .42; eD = .45 + Math.max(0, -a) * .2; eE = .45 + Math.max(0, a) * .2; y = -.02 + Math.abs(c) * .025; py = a * .1; px = -.05; cz = -a * .05; rz = 0; }
    if (m === 'sentado') { sentar(); bD = bE = .3; eD = eE = .95; zD = -.04; zE = .04; cx = -.05 + Math.sin(f * .7) * .05; }
    if (m === 'louvar') { const a = Math.sin(t * 4.2) * .5 + .5; rz = Math.sin(t * 2.1) * .03; y = a * .008; const g = this.fase; if (g > 5) { bD = bE = 2.55 + a * .1; eD = eE = .35; zD = .3; zE = -.3; cx = .2; px = .05; } else if (g > 2) { bD = bE = .55 + a * .06; eD = eE = 1.75; zD = .32; zE = -.32; cx = .06; } else { bD = bE = .72; eD = eE = 1.15 + a * .2; zD = -.3 + a * .06; zE = .3 - a * .06; } }
    if (m === 'orar') { bD = bE = .62; eD = eE = 1.62; zD = -.34; zE = .34; cx = -.42; px = -.05; }
    if (m === 'servir') { bD = bE = .5; eD = eE = 1.02; zD = -.16; zE = .16; cx = -.2; }
    if (m === 'orarSentado') { sentar(); bD = bE = .75; eD = eE = 1.35; zD = -.3; zE = .3; cx = -.42; px = -.3; }
    if (m === 'pregar') { const a = Math.sin(f * 2.1), b = Math.sin(f * 1.3 + 2); bD = .7 + a * .32; eD = 1.1 - a * .35; zD = .2 + b * .15; bE = .5 + b * .2; eE = 1.15 + b * .25; zE = -.12; cz = Math.sin(f * .8) * .3; py = Math.sin(f * .8) * .12; px = -.03 + a * .02; }
    if (m === 'tocar') { bD = .55 + Math.sin(t * 8.4) * .07; eD = 1.3 + Math.sin(t * 8.4) * .12; bE = .75; eE = 1.25; zD = -.22; zE = .05; cx = -.25; rz = Math.sin(t * 2.1) * .02; }
    if (m === 'violao') { const a = Math.sin(t * 8.4); bD = .32 + a * .05; eD = 1.5 + a * .14; zD = -.42; bE = .62; eE = 1.35; zE = -.5; cx = -.12; cz = -.2 + Math.sin(t * 1.05) * .08; rz = Math.sin(t * 2.1) * .025; }
    if (m === 'teclar') { const a = Math.sin(t * 8.4), b = Math.sin(t * 6.3 + 1); bD = .5 + a * .04; eD = 1.02 + a * .07; zD = .02 + b * .06; bE = .5 - b * .04; eE = 1.02 + b * .07; zE = -.02 + a * .06; cx = -.22; rz = Math.sin(t * 2.1) * .02; }
    if (m === 'bater') { sentar(); y += .065 / esc; const a = Math.sin(t * 8.4), b = Math.sin(t * 8.4 + 2.4); bD = .55 + a * .16; eD = 1.02 + a * .3; zD = .1; bE = .55 + b * .16; eE = 1.02 + b * .3; zE = -.1; cx = -.1 + Math.abs(a) * .05; cz = Math.sin(t * 2.1) * .18; }
    if (m === 'cantar') { const a = Math.sin(t * 2.1); bD = .92; eD = 1.5; zD = -.3; bE = .5 + a * .22; eE = 1.15 - a * .3; zE = -.28 - a * .12; cx = .08 + a * .04; cz = Math.sin(t * .9) * .08; rz = a * .025; y = Math.abs(a) * .006; }
    if (m === 'acenar') { bD = .38; eD = 1.95; zD = .34 + Math.sin(t * 8) * .12; cx = .04; } // mão na altura do ombro
    if (m === 'apertar') { // as duas mãos se encontram no meio, na altura média dos dois
      const h = 1.1 * (esc + (this.outro || 1)) / 2, v = 1.4 - h / esc, fr = (this.dist || .84) / 2 / esc, A = .256, B = .33, D = Math.min(.575, Math.hypot(v, fr)), e = Math.acos(Math.max(-1, Math.min(1, (D * D - A * A - B * B) / (2 * A * B))));
      const a = Math.sin(t * 9) * .05; bD = Math.atan2(fr, v) - Math.atan2(B * Math.sin(e), A + B * Math.cos(e)) + a; eD = e; zD = -.28; cx = -.06 + (esc - (this.outro || 1)) * -.5; px = -.05; }
    const ux = this.fx - (this.ax0 ?? this.fx), uz = this.fz - (this.az0 ?? this.fz); this.ax0 = this.fx; this.az0 = this.fz; this.arrasto = (this.arrasto || 0) * .8 + Math.min(2, Math.hypot(ux, uz) / Math.max(dt, .004)) * .2;
    if (this.arrasto > .12 && aD === 0 && m !== 'andar') { const w = (this.passo = (this.passo || 0) + dt * (2.5 + this.arrasto * 3)), a = Math.sin(w), c = Math.cos(w), g = Math.min(1, this.arrasto * 2.2); aD = a * .26 * g; aE = -aD; jD = -.05 - Math.max(0, c) * .6 * g; jE = -.05 - Math.max(0, -c) * .6 * g; } // dá passos em vez de deslizar
    if (this.leva) { bD = bE = .78; eD = eE = .95; zD = this.leva === 'copo' ? -.3 : .13; zE = -zD; } // mãos ocupadas
    const q = (i, e, v) => { const r = o[i].rotation; r[e] += (v - r[e]) * k; };
    q(PD, 'x', aD); q(PE, 'x', aE); q(JD, 'x', jD); q(JE, 'x', jE); q(BD, 'x', bD); q(BE, 'x', bE); q(AD, 'x', eD); q(AE, 'x', eE); q(BD, 'z', zD); q(BE, 'z', zE); q(PD, 'z', aD > 1.2 ? .07 : 0); q(PE, 'z', aE > 1.2 ? -.07 : 0);
    o[CORPO].position.y += (y - o[CORPO].position.y) * k; q(CORPO, 'z', rz); q(PEITO, 'x', px); q(PEITO, 'y', py); q(CAB, 'x', cx); q(CAB, 'y', cz);
    this.sombra.visible = aD < 1.2;
    // folga: o corpo se afasta um pouco do caminho para não encostar em quem passa
    const c = Math.cos(this.g.rotation.y), n = Math.sin(this.g.rotation.y), lx = (this.fx * c - this.fz * n) / esc, lz = (this.fx * n + this.fz * c) / esc; o[CORPO].position.x = this.sombra.position.x = this.mao.position.x = lx; o[CORPO].position.z = this.sombra.position.z = this.mao.position.z = lz;
  }
  some() { this.g.removeFromParent(); this.malha.geometry.dispose(); this.arte?.geometry.dispose(); this.esq.dispose(); }
}
