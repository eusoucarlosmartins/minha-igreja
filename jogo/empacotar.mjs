// Junta tudo em um único arquivo: dist/index.html. Uso: npm run empacotar
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
const js = execFileSync('npx', ['--yes', 'esbuild@0.28.2', 'src/jogo.js', '--bundle', '--format=iife', '--target=safari15', '--minify-whitespace', '--charset=utf8'], { maxBuffer: 1 << 26 }).toString().replace(/<\/script/gi, '<\\/script');
const css = readFileSync('estilo.css', 'utf8');
const html = readFileSync('index.html', 'utf8')
  .replace('<link rel="stylesheet" href="estilo.css">', () => `<style>\n${css}</style>`)
  .replace('<script type="module" src="src/jogo.js"></script>', () => `<script>\n${js}</script>`);
mkdirSync('dist', { recursive: true }); writeFileSync('dist/index.html', html); console.log('dist/index.html', Math.round(html.length / 1024), 'KB');
