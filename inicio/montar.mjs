// Monta o site inteiro: página inicial, 3d/ e 2d/. Uso: node inicio/montar.mjs [pasta]. Sem pasta, gera site-teste/. Para publicar (só com o ok do Carlos): node inicio/montar.mjs docs
import { execFileSync } from 'node:child_process';
import { cpSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
process.chdir(join(dirname(fileURLToPath(import.meta.url)), '..'));
const para = process.argv[2] || 'site-teste'; if (!['docs', 'site-teste'].includes(para)) throw new Error('Use docs ou nada.');
execFileSync('node', ['empacotar.mjs'], { cwd: 'jogo', stdio: 'inherit' }); execFileSync('node', ['empacotar.mjs'], { cwd: 'jogo2d', stdio: 'inherit' });
rmSync(para, { recursive: true, force: true }); mkdirSync(para);
for (const f of ['index.html', 'icone.png', 'app.webmanifest', 'capa3d.jpg', 'capa2d.jpg', 'baloo2-latin.woff2', 'OFL.txt']) cpSync('inicio/' + f, join(para, f));
const casa = readFileSync('inicio/index.html', 'utf8'), trava = readFileSync('jogo2d/src/trava.js', 'utf8').replace('export function', 'function'); if (!casa.includes('/*TRAVA*/')) throw new Error('A página inicial está sem a trava do zoom.'); writeFileSync(join(para, 'index.html'), casa.replace('/*TRAVA*/', () => trava.trim()));
cpSync('jogo/dist', join(para, '3d'), { recursive: true }); const tres = join(para, '3d/index.html'), h3 = readFileSync(tres, 'utf8'); if (!/<head[^>]*>/i.test(h3)) throw new Error('3D sem <head>'); writeFileSync(tres, h3.replace(/<head[^>]*>/i, h => h + `<script>${trava.trim()}\ntrava(document);</script>`)); // quem abre o 3D pelo endereço direto também tem a trava
cpSync('jogo2d/dist', join(para, '2d'), { recursive: true }); cpSync('inicio/icone.png', join(para, '3d/icone.png'));
const versao = JSON.parse(readFileSync('jogo/package.json', 'utf8')).version; // na raiz, avisa quem ainda tem aberta a versão antiga, que morava ali
for (const p of ['', '3d']) writeFileSync(join(para, p, 'versao.json'), JSON.stringify({ versao }) + '\n');
console.log('site montado em ' + para);
