// Junta tudo em um único arquivo: dist/index.html. Uso: npm run empacotar. O site (docs/) só muda com: npm run site
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync, mkdirSync, cpSync, rmSync } from 'node:fs';
const versao = JSON.parse(readFileSync('package.json', 'utf8')).version;
const js = execFileSync('npx', ['--yes', 'esbuild@0.28.2', 'src/jogo.js', '--bundle', `--define:__VERSAO__="${versao}"`, '--format=iife', '--target=safari15', '--minify-whitespace', '--charset=utf8'], { maxBuffer: 1 << 26 }).toString().replace(/<\/script/gi, '<\\/script');
const css = readFileSync('estilo.css', 'utf8');
const html = readFileSync('index.html', 'utf8')
  .replace('<link rel="stylesheet" href="estilo.css">', () => `<style>\n${css}</style>`)
  .replace('<script type="module" src="src/jogo.js"></script>', () => `<script>\n${js}</script>`);
// site público (GitHub Pages): mesmo jogo, com ícone para a tela inicial
const site = html.replace('<link rel="stylesheet" href="https://fonts', () => `<link rel="apple-touch-icon" href="icone.png"><link rel="icon" href="icone.png">
<meta name="apple-mobile-web-app-capable" content="yes"><meta name="mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-title" content="Casa Cheia"><meta name="theme-color" content="#0e3f3b">
<link rel="stylesheet" href="https://fonts`);
if (process.argv.includes('--site')) { writeFileSync('../docs/index.html', site); writeFileSync('../docs/versao.json', JSON.stringify({ versao }) + '\n'); console.log('site atualizado: só com o ok do Carlos'); }
for (const d of ['dist', ...(process.argv.includes('--site') ? ['../docs'] : [])]) { mkdirSync(d, { recursive: true }); rmSync(d + '/musicas', { recursive: true, force: true }); cpSync('musicas', d + '/musicas', { recursive: true }); rmSync(d + '/voz', { recursive: true, force: true }); cpSync('voz', d + '/voz', { recursive: true }); } // as músicas ficam à parte e só baixam na hora
 writeFileSync('dist/index.html', html); console.log('dist/index.html', Math.round(html.length / 1024), 'KB');
