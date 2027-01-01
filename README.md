# minha-igreja

Jogo em terceira pessoa de gestão de uma igreja fictícia. Nome provisório: **Casa Cheia**.

- `jogo/`: protótipo jogável (HTML, JavaScript e three.js, sem etapa de build)
  - `src/dados.js`: preços, itens, roupas, áreas, qualidades, cidades e metas. É aqui que se ajusta o equilíbrio
  - `src/regras.js`: regras da simulação, sem tela
  - `src/modelos.js`, `src/mundo.js`: personagens, móveis, sala e câmera
  - `src/jogo.js`: controles, culto e telas
- `reports/`, `research_notes/`: pesquisa sobre como funcionam as igrejas no Brasil

Para rodar: `cd jogo && npm start` e abra http://localhost:8080. Para testar as regras: `npm test`.
