# Casa Cheia: como trabalhar neste projeto

Jogo em terceira pessoa de gestão de uma igreja evangélica fictícia. Celular primeiro, depois computador. Responda em português, curto e sem termos técnicos. Regras adaptadas do projeto de jogos do Carlos.

## Regras que não mudam
- **Publicar só com o ok do Carlos, a cada versão.** O site sai da pasta `docs/` da `main`. Publicar é rodar `npm run site` e levar só a pasta `docs/` para a `main`. O ok de uma versão não vale para a próxima.
- Nada é pago, apagado ou enviado para fora sem aprovação. Senhas e chaves nunca no chat nem no repositório, que é público.
- **O jogo existe para ensinar e transmitir a Palavra.** Mensagens mostram o trecho da Bíblia (`palavra.js`, Bíblia Portuguesa Mundial, domínio público), copiado sem mudar as palavras.
- Tom respeitoso com a fé. Não vender bênção, milagre ou oração. Sem caixa-surpresa paga.
- Sem marcas, igrejas ou pessoas reais. Código de terceiros só depois de revisado.
- Diga sempre o que não foi testado.

## Onde fica cada coisa
- `jogo/src/`: `calendario.js` (cada rodada é um domingo; quatro fecham o mês), `dados.js` (textos e números), `regras.js` (regras sem tela, testadas), `visual.js` (materiais, luz, acabamento), `mundo.js` (sala), `modelos.js` (móveis), `gente.js` (pessoas), `estampas.js` (camisetas com frases), `etapas.js` (cultos especiais), `jogo.js` (controles e telas), `som.js`. Músicas: `cancoes.js` (letra e batida) e `jogo/musicas/` (arquivos). Cantina: `cantina.js` (regras testadas) e `turno.js` (salão, caixas e pessoas). Loja da igreja: `lojinha.js` (regras testadas). Logo: `marca.js`. Pastores auxiliares: `pastores.js` (regras testadas). Talentos: `talentos.js` (regras testadas). Preços reais e conversão de jogos salvos: `economia.js`. Estacionamento: `patio.js`. Vozes que leem a Bíblia: `jogo/voz/`. Bairro: `bairro.js` (regras testadas) e `rua.js` (rua, casas, praça e quem passa); `arvores.js` (galhos gerados com EZ-Tree, licença MIT).
- `jogo2d/`: versão 2D, visto de cima (usa textos, músicas e vozes de `jogo/`). `inicio/`: página inicial onde se escolhe 3D ou 2D; `inicio/montar.mjs` monta o site inteiro (em `site-teste/`, ou em `docs/` ao publicar).
- `docs/`: o site publicado. `reports/`: pesquisa sobre igrejas.

## Padrão visual
- Realista, como `tempestade/` no repositório `game`. Referência de clima e de mundo: Cash is King Business Simulator.
- Luz do sol com sombra suave, reflexos, poeira no ar e ajuste de cor no final. Materiais que pareçam reais. Pessoas em proporção real.
- Nada atravessa parede nem entra em outro objeto, nem a câmera.
- Qualidade automática para rodar liso no iPhone XR. Botões grandes, sem zoom acidental. Progresso salvo no aparelho.

## Rotina de cada atualização
1. Programar e testar as regras novas: `cd jogo && npm test`.
2. Fotos em tela de celular e de computador, listar os defeitos e corrigir. Em visual novo, pelo menos 3 rodadas.
3. Jogar um culto de cada tipo até o fim, no Chrome e no motor do Safari (WebKit).
4. Revisão por um agente separado de quem fez. Nota mínima 8 de 10.
5. Subir a versão em `jogo/package.json` e em `VERSOES.md`, resumir para o Carlos e pedir o ok.
6. Depois de publicar, conferir a página no ar.
