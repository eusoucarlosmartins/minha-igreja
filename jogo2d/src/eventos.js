// Dias de evento: um por semana, com muito mais gente do que lugares. Quem chega depois fica em pé. Sem tela, testado em Node.
export const EVENTOS = [
  { nome: 'Noite de Louvor', sobre: 'O bairro inteiro foi chamado para cantar.', ref: 'Salmo 150:6' },
  { nome: 'Culto da Família', sobre: 'Cada pessoa traz alguém de casa.', ref: 'Salmo 133:1' },
  { nome: 'Culto de Gratidão', sobre: 'Noite de agradecer pelo que Deus fez.', ref: 'Salmo 100:4-5' },
  { nome: 'Noite de Oração', sobre: 'O bairro vem orar junto.', ref: 'Salmo 145:18' },
  { nome: 'Festa da Igreja', sobre: 'Um dia para celebrar com todos.', ref: 'Salmo 118:24' },
];
export const A_CADA = 7;
export const eventoDe = dia => (dia >= A_CADA && dia % A_CADA === 0 ? EVENTOS[(dia / A_CADA - 1) % EVENTOS.length] : null);
