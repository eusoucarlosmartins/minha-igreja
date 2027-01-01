// O calendário, em um lugar só. Cada rodada é um domingo; quatro domingos fecham um mês.
// No jogo salvo, o campo "semana" conta os domingos desde o começo (1, 2, 3...).
export const DOMINGOS = 4;
export const mesDe = n => Math.floor((n - 1) / DOMINGOS) + 1;
export const domingoDe = n => (n - 1) % DOMINGOS + 1;
export const fechaMes = n => domingoDe(n) === DOMINGOS; // no último domingo vencem as contas
export const primeiroDo = mes => (mes - 1) * DOMINGOS + 1;
export const dataDe = n => `mês ${mesDe(n)}, ${domingoDe(n)}º domingo`;
export const esperar = n => `Disponível em ${n} ${n > 1 ? 'semanas' : 'semana'}`;
