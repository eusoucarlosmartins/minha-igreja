# minha-igreja

Jogo em terceira pessoa de gestão de uma igreja fictícia. Nome provisório: **Casa Cheia**.

- `jogo/`: protótipo jogável (HTML, JavaScript e three.js, sem etapa de build)
  - `src/dados.js`: preços, itens, roupas, áreas, qualidades, cidades e metas. É aqui que se ajusta o equilíbrio
  - `src/regras.js`: regras da simulação, sem tela
  - `src/modelos.js`, `src/mundo.js`: personagens, móveis, sala e câmera
  - `src/etapas.js`: vigília, ceia, batismo e casamento
  - `src/jogo.js`: controles, culto e telas
  - `npm run empacotar` gera `dist/index.html`, o arquivo único que vai para o link
- `reports/`, `research_notes/`: pesquisa sobre como funcionam as igrejas no Brasil

Para rodar: `cd jogo && npm start` e abra http://localhost:8080. Para testar as regras: `npm test`.

## Créditos
- Bíblia: Bíblia Portuguesa Mundial, domínio público.
- Canto e instrumentos das músicas: letras próprias, gerados com ACE-Step 1.5 (MIT).
- Voz que lê a Bíblia: gerada com Kokoro-82M (Apache 2.0).
- Árvores: EZ-Tree (MIT). Cena 3D: three.js (MIT).
