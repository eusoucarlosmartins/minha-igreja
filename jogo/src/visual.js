// Acabamento: materiais com textura, reflexos, céu, cor de cinema e qualidade automática.
import * as T from '../vendor/three.js';

export const tempo = { value: 0 };
const RUIDO = `
float h3(vec3 p){ p = fract(p * .1031); p += dot(p, p.zyx + 31.32); return fract((p.x + p.y) * p.z); }
float rn(vec3 p){ vec3 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
  return mix(mix(mix(h3(i), h3(i + vec3(1,0,0)), f.x), mix(h3(i + vec3(0,1,0)), h3(i + vec3(1,1,0)), f.x), f.y),
             mix(mix(h3(i + vec3(0,0,1)), h3(i + vec3(1,0,1)), f.x), mix(h3(i + vec3(0,1,1)), h3(i + vec3(1,1,1)), f.x), f.y), f.z); }`;

// tipos de superfície: 0 liso, 1 madeira, 2 tecido, 3 pele, 4 cabelo, 5 plástico, 6 xadrez, 7 folha
// um só material para tudo: cada vértice diz brilho, metal e tipo (sup) e onde está na peça (pl)
export function materia(extra = {}) {
  const m = new T.MeshStandardMaterial({ vertexColors: true, ...extra });
  m.onBeforeCompile = s => {
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 sup, pl; varying vec3 vSup, vPl;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvSup = sup; vPl = pl;');
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', `#include <common>\nvarying vec3 vSup, vPl; float gAlt = 0., gBr = 0.;${RUIDO}
        vec3 relevo(vec3 N, vec3 P, float a){ vec3 X = dFdx(P), Y = dFdy(P), r1 = cross(Y, N), r2 = cross(N, X); float d = dot(X, r1); vec3 g = sign(d) * (dFdx(a) * r1 + dFdy(a) * r2); return normalize(abs(d) * N - g + N * 1e-9); }`)
      .replace('#include <color_fragment>', `#include <color_fragment>
        { float tp = floor(vSup.z + .5), longe = smoothstep(9., 2.5, length(vViewPosition)); vec3 q = vPl;
          if (tp == 1.) { float a = rn(vec3(q.x * 26., q.y * 1.7, q.z * 26.)), v = rn(vec3(q.x * 140., q.y * 5., q.z * 140.)), an = sin((q.x * 30. + a * 5. + q.z * 14.)) * .5 + .5;
            diffuseColor.rgb *= mix(.68, 1.16, a * .55 + an * .45) * mix(1., .84 + .3 * v, longe); gAlt = v * .0007 * longe; gBr = (v - .5) * .22; }
          else if (tp == 2. || tp == 6.) {
            if (tp == 6.) { vec2 k = vec2(atan(q.x, -q.z) * 3.2, q.y * 17.); vec2 f = smoothstep(.42, .5, abs(fract(k) - .5)) ; vec2 l = step(.47, abs(fract(k + .27) - .5)); diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * .28, (step(.5, fract(k.x)) + step(.5, fract(k.y))) * .42); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.75, .68, .56), max(l.x, l.y) * .55); }
            float d = rn(q * vec3(13., 6., 13.)), e = rn(q * 48.);
            diffuseColor.rgb *= .9 + .2 * e; diffuseColor.rgb *= mix(.9, 1.06, d); gAlt = d * .009 + e * .0012 * longe; }
          else if (tp == 3.) { float a = rn(q * 21.), b = rn(q * 160.); diffuseColor.rgb *= mix(vec3(.95, .93, .92), vec3(1.05, 1.02, 1.01), a); gAlt = b * .00025 * longe; gBr = (b - .5) * .12; }
          else if (tp == 4.) { float a = rn(vec3(q.x * 170., q.y * 24., q.z * 170.)), b = rn(q * 30.); diffuseColor.rgb *= mix(.55, 1.5, a * .6 + b * .4); gAlt = (a * .002 + b * .004); gBr = (a - .5) * .3; }
          else if (tp == 5.) { float a = rn(q * 9.), b = rn(q * 210.); diffuseColor.rgb *= .95 + .07 * a; gAlt = b * .00018 * longe; gBr = (a - .5) * .16; }
          else if (tp == 7.) { diffuseColor.rgb *= .7 + .6 * rn(q * 15.); }
          else { float a = rn(q * 7.); diffuseColor.rgb *= .95 + .09 * a; gBr = (a - .5) * .14; } }`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = clamp(vSup.x + gBr, .06, 1.);')
      .replace('#include <metalnessmap_fragment>', 'float metalnessFactor = vSup.y;')
      .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\nif (gAlt != 0.) normal = relevo(normal, -vViewPosition, gAlt);');
  };
  m.customProgramCacheKey = () => 'materia' + (extra.side ?? '');
  return m;
}

// que superfície cada cor do jogo representa: [aspereza, metal, tipo]
const SUP = { '#9a6236': [.5, 0, 1], '#6d4223': [.46, 0, 1], '#b57a48': [.5, 0, 1], '#c98d58': [.5, 0, 1], '#7a5030': [.5, 0, 1], '#d9913f': [.22, 0, 1], '#3a2314': [.4, 0, 1],
  '#2c2f36': [.42, .75, 0], '#c9ced6': [.24, 1, 0], '#8e96a3': [.35, .9, 0], '#e0b04a': [.26, 1, 0], '#a8b0b5': [.45, .8, 0], '#7c868c': [.5, .7, 0], '#c9a45a': [.3, 1, 0],
  '#fbfbf7': [.42, 0, 5], '#eef0ec': [.42, 0, 5], '#e6e9e4': [.42, 0, 5], '#23262c': [.6, 0, 5], '#22252b': [.45, 0, 5], '#4a4f59': [.8, 0, 5], '#15171b': [.3, 0, 5],
  '#c8472f': [.92, 0, 2], '#b53d27': [.92, 0, 2], '#8f2f33': [1, 0, 2], '#e3b96a': [1, 0, 2], '#a83b3a': [1, 0, 2], '#d9543a': [.9, 0, 2], '#7a4a35': [1, 0, 2], '#b32e35': [.2, .1, 0], '#3f8f4c': [.55, 0, 7], '#2f7a40': [.55, 0, 7], '#57a862': [.55, 0, 7], '#c2622f': [.85, 0, 0], '#d0713b': [.85, 0, 0] };
export const supDe = c => SUP[c] || [.62, 0, 0];

// ---------- texturas ----------
export const tex = (w, h, f, dado) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); if (!dado) t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t; };
function manchas(n, seed) { // ruído em camadas que emenda nas bordas, 0 a 1
  const o = new Float32Array(n * n), r = (x, y, s) => { let h = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(s, 1274126177); h = Math.imul(h ^ (h >>> 13), 1103515245); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; }; let soma = 0;
  for (let k = 0, a = 1, c = 4; k < 6; k++, a *= .55, c *= 2) { soma += a; for (let y = 0; y < n; y++) { const fy = y / n * c, y0 = fy | 0, ty = fy - y0, sy = ty * ty * (3 - 2 * ty), y1 = (y0 + 1) % c; for (let x = 0; x < n; x++) { const fx = x / n * c, x0 = fx | 0, tx = fx - x0, sx = tx * tx * (3 - 2 * tx), x1 = (x0 + 1) % c, p = r(x0, y0, seed + k), q = r(x0, y1, seed + k); o[y * n + x] += a * (p + (r(x1, y0, seed + k) - p) * sx + ((q + (r(x1, y1, seed + k) - q) * sx) - (p + (r(x1, y0, seed + k) - p) * sx)) * sy); } } }
  return o.map(v => v / soma);
}
const M1 = manchas(256, 3);
export const reboco = tex(256, 256, (g, w) => { const d = g.createImageData(w, w); for (let i = 0; i < w * w; i++) { const v = 90 + M1[i] * 130 + (i * 7919 % 17) * .7; d.data.set([v, v, v, 255], i * 4); } g.putImageData(d, 0, 0); }, true); reboco.wrapS = reboco.wrapT = T.RepeatWrapping;
// passa manchas de uso por cima de um desenho
export function gastar(g, w, h, forca = .16) { const d = g.getImageData(0, 0, w, h), p = d.data; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = (y * w + x) * 4, v = 1 - forca / 2 + (M1[(y % 256) * 256 + x % 256] - .5) * forca * 2; p[i] *= v; p[i + 1] *= v; p[i + 2] *= v; } g.putImageData(d, 0, 0); }

// ---------- céu e reflexos ----------
export function criarCeu() {
  const m = new T.Mesh(new T.SphereGeometry(70, 24, 16), new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, fog: false, uniforms: { alto: { value: new T.Color() }, baixo: { value: new T.Color() }, sol: { value: new T.Vector3(0, 1, 0) }, corSol: { value: new T.Color() } },
    vertexShader: 'varying vec3 d; void main(){ d = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `varying vec3 d; uniform vec3 alto, baixo, sol, corSol; ${RUIDO} void main(){ vec3 v = normalize(d); float y = max(v.y, 0.), s = max(dot(v, sol), 0.); vec3 c = mix(baixo, alto, smoothstep(0., .5, y)); float n = rn(vec3(v.xz / (v.y + .2) * 2.2, 1.)) * .6 + rn(vec3(v.xz / (v.y + .2) * 5.5, 4.)) * .4; c = mix(c, mix(baixo, corSol, .5) * 1.25, smoothstep(.5, .78, n) * smoothstep(.02, .25, v.y) * .5); c += corSol * (pow(s, 30.) * .5 + pow(s, 500.) * 4.); gl_FragColor = vec4(c, 1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }` })); m.frustumCulled = false; m.renderOrder = -5; return m;
}
// sala simples só para gerar os reflexos: janelas claras, lâmpadas e paredes
export function reflexos(render, { janela, lampada, parede, chao }) {
  const sc = new T.Scene(), add = (w, h, d, x, y, z, c, k = 1) => { const m = new T.Mesh(new T.BoxGeometry(w, h, d), new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(k), side: T.DoubleSide })); m.position.set(x, y, z); sc.add(m); };
  add(10, 5, 14, 0, 1, 0, parede, .5); add(9.9, .1, 13.9, 0, -1.4, 0, chao, .4); add(9.9, .1, 13.9, 0, 3.4, 0, parede, .32);
  for (const z of [-4, 0, 4]) { add(.1, 1.9, 1.3, 4.9, 1.3, z, janela, 7); add(.1, 1.9, 1.3, -4.9, 1.3, z, janela, 3); } for (const z of [-3, 1, 4]) for (const x of [-2, 2]) add(.5, .1, .5, x, 2.9, z, lampada, 9);
  const g = new T.PMREMGenerator(render), rt = g.fromScene(sc, .02); g.dispose(); sc.traverse(o => { o.geometry?.dispose(); o.material?.dispose(); }); return rt.texture;
}

// ---------- acabamento da imagem ----------
export function acabamento(render) {
  const alvo = new T.WebGLRenderTarget(4, 4, { type: T.HalfFloatType, samples: 4, generateMipmaps: true, minFilter: T.LinearMipmapLinearFilter });
  const m = new T.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: { t: { value: alvo.texture }, luz: { value: new T.Vector3(1.05, 1, .94) }, som: { value: new T.Vector3(.93, .99, 1.08) }, sat: { value: 1.1 }, brilho: { value: .5 } },
    vertexShader: 'varying vec2 u; void main(){ u = uv; gl_Position = vec4(position.xy, 0., 1.); }',
    fragmentShader: `uniform sampler2D t; uniform vec3 luz, som; uniform float sat, brilho; varying vec2 u;
      vec3 ok(vec3 c){ return vec3(c.r >= 0. ? min(c.r, 12.) : 0., c.g >= 0. ? min(c.g, 12.) : 0., c.b >= 0. ? min(c.b, 12.) : 0.); }
      vec3 halo(float n){ vec2 p = exp2(n) / vec2(textureSize(t, 0)); vec3 c = vec3(0.); for (int i = 0; i < 8; i++) { float a = float(i) * .785 + n; c += max(ok(textureLod(t, u + vec2(cos(a), sin(a)) * p * (i % 2 == 0 ? 1. : .55), n).rgb) - .95, 0.); } return c / 8.; }
      void main(){ vec3 c = ok(textureLod(t, u, 0.).rgb); c += (halo(3.) * .5 + halo(4.5) * .35 + halo(6.) * .25) * brilho;
        float l = dot(c, vec3(.2126, .7152, .0722)); c = mix(vec3(l), c, sat) * mix(som, luz, smoothstep(.03, .5, l));
        vec2 d = u - .5; c *= 1. - .38 * smoothstep(.38, .82, length(d)); gl_FragColor = vec4(max(c, 0.), 1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
        gl_FragColor.rgb += (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - .5) / 160.; }` });
  const q = new T.Mesh(new T.PlaneGeometry(2, 2), m), sc = new T.Scene(), cam = new T.Camera(); q.frustumCulled = false; sc.add(q);
  return { u: m.uniforms, tamanho(w, h) { alvo.setSize(w, h); }, desenhar(cena, camera) { render.setRenderTarget(alvo); render.render(cena, camera); render.setRenderTarget(null); render.render(sc, cam); } };
}
// mede os quadros o tempo todo e baixa um nível se o aparelho não acompanha. Se baixar não adiantou
// (iPhone em pouca energia trava em 30 por segundo), volta e só baixa de novo se piorar bem mais
export function autoNivel(nivel) { let n = -30, soma = 0, antes = 0, piso = .029, bons = 0, tentativas = 2; const max = nivel; return { get nivel() { return nivel; }, quadro(dt) {
  if (dt > .5 || ++n <= 0) return false; soma += dt; if (n < 75) return false; const m = soma / n; n = -20; soma = 0;
  if (antes) { const a = antes; antes = 0; if (m < .04 && m > a * .88) { piso = Math.max(piso, m * 1.25); nivel++; return true; } }
  if (m > piso && nivel > 0) { antes = m; nivel--; bons = 0; return true; }
  // ficou liso por uns 20 segundos: tenta subir de novo, poucas vezes
  if (m < .019 && nivel < max && tentativas && ++bons > 14) { bons = 0; tentativas--; nivel++; return true; } return false; } }; }

// poeira que aparece na luz
export function poeira(n, X, Y, Z) { const p = new Float32Array(n * 3), g = new T.BufferGeometry(); for (let i = 0; i < n; i++) p.set([(Math.random() * 2 - 1) * X, Math.random() * Y, (Math.random() * 2 - 1) * Z], i * 3); g.setAttribute('position', new T.BufferAttribute(p, 3));
  const m = new T.Points(g, new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: { t: tempo, cor: { value: new T.Color('#ffdca8') } }, vertexShader: 'uniform float t; varying float a; void main(){ vec3 p = position; p.x += sin(t * .13 + position.y * 9.) * .35; p.y += sin(t * .17 + position.x * 7.) * .22; p.z += cos(t * .11 + position.y * 5.) * .3; vec4 v = modelViewMatrix * vec4(p, 1.); a = (.35 + .65 * sin(t * .6 + position.x * 40.)) * smoothstep(.6, 1.6, -v.z); gl_PointSize = clamp(13. / -v.z, 1., 5.); gl_Position = projectionMatrix * v; }', fragmentShader: 'varying float a; uniform vec3 cor; void main(){ float d = length(gl_PointCoord - .5); gl_FragColor = vec4(cor, max(a, 0.) * smoothstep(.5, .1, d) * .3); }' })); m.frustumCulled = false; return m; }
