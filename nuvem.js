'use strict';

// O mesmo projeto do Firebase dos outros apps. Estes dois valores são públicos por natureza:
// quem protege os dados é o seu login, junto com as regras do banco.
const NUVEM = { projeto: 'dario-apps-daf0b', chave: 'AIzaSyBx_gF8eLXoqD8bF3-4QpHI_EMjqnAo9Hw' };

// Como os dados deste app viram registros na nuvem (usado por sync.js)
const MOLDE = {
  nome: 'mandarim',
  chave: 'dario-mandarim-curso', // o mesmo valor de CHAVE
  listas: {},
  mapas: ['aulas', 'andamento', 'dias', 'ouvido', 'revisao', 'partes', 'memoria', 'diario', 'niveis', 'vistos', 'meus'],
  conjuntos: [],
  campos: [],
};