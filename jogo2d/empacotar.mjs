// Gera jogo2d/dist/: index.html (tudo em um arquivo), fonte, músicas e voz. Não mexe em ../docs (o site). Uso: npm run empacotar
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync, mkdirSync, cpSync, rmSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
process.chdir(dirname(fileURLToPath(import.meta.url)));
const versao = JSON.parse(readFileSync('package.json', 'utf8')).version, local = join('..', 'jogo', 'node_modules', '.bin', 'esbuild'), args = ['src/jogo.js', '--bundle', `--define:__VERSAO__="${versao}"`, '--format=iife', '--target=safari15', '--minify', '--charset=utf8'];
const js = (existsSync(local) ? execFileSync(local, args, { maxBuffer: 1 << 26 }) : execFileSync('npx', ['--yes', 'esbuild@0.28.2', ...args], { maxBuffer: 1 << 26 })).toString().replace(/<\/script/gi, '<\\/script');
const html = readFileSync('index.html', 'utf8').replace('<link rel="stylesheet" href="estilo.css">', () => `<style>\n${readFileSync('estilo.css', 'utf8')}</style>`).replace('<script type="module" src="src/jogo.js"></script>', () => `<script>\n${js}</script>`);
rmSync('dist', { recursive: true, force: true }); mkdirSync('dist'); writeFileSync('dist/index.html', html); writeFileSync('dist/versao.json', JSON.stringify({ versao }) + '\n'); cpSync('icone.png', 'dist/icone.png'); cpSync('fonte', 'dist', { recursive: true }); cpSync('../jogo/musicas', 'dist/musicas', { recursive: true }); cpSync('../jogo/voz', 'dist/voz', { recursive: true });
console.log('jogo2d/dist/index.html', Math.round(html.length / 1024), 'KB');
