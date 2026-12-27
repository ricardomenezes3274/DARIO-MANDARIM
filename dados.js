'use strict';

/* ============================================================
   DADOS: o que fica salvo no celular, streak e progresso
   ============================================================ */
const $ = (s) => document.querySelector(s);
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

/* ---------- Datas (AAAA-MM-DD, no horário do celular) ---------- */
function iso(d = new Date()) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}
const meioDia = (s) => new Date(s + 'T12:00:00');
const somaDias = (s, n) => { const d = meioDia(s); d.setDate(d.getDate() + n); return iso(d); };
const dataBR = (s) => `${s.slice(8, 10)}/${s.slice(5, 7)}/${s.slice(0, 4)}`;
const dataValida = (s) => typeof s === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s) && !isNaN(meioDia(s)) && iso(meioDia(s)) === s;
const segundaDe = (s) => somaDias(s, -((meioDia(s).getDay() + 6) % 7));

/* ---------- O que é salvo ----------
   aulas:     { n: { c, t, d, v } }     melhor prática (c certas de t), dia da última vez, vezes feitas
   andamento: { n: {...} }              onde parou dentro de cada aula (ver aula.js)
   dias:      { dia: 1 }                dias com aula terminada (streak)
   ouvido:    { 'segunda|aparelho': [certas, total] }   treino de tom por semana
   revisao:   { frase: [caixa, dia] }   cards: quanto mais alta a caixa, mais demora para voltar
   O progresso da primeira versão do app fica em outra chave e não é lido aqui.
   ---------------------------------------- */
const CHAVE = 'dario-mandarim-curso';
const dadosPadrao = () => ({ versao: 2, aulas: {}, andamento: {}, dias: {}, ouvido: {}, revisao: {} });
const inteiro = (v, a, b, padrao) => (Number.isFinite(v) ? Math.min(b, Math.max(a, Math.round(v))) : padrao);
const mapa = (m, pode, arruma) => Object.fromEntries(Object.entries(m && typeof m === 'object' && !Array.isArray(m) ? m : {}).filter(([k, v]) => pode(k, v)).map(([k, v]) => [k, arruma(v)]));
const ehAula = (k) => AULAS.some((a) => String(a.n) === k);

// Deixa os dados no formato certo, venham do celular, da nuvem ou de um backup
function conferir(d) {
  if (!d || typeof d !== 'object' || !d.aulas || typeof d.aulas !== 'object') throw new Error('formato');
  const lista = (l, max) => (Array.isArray(l) ? l.filter((x) => Number.isInteger(x) && x >= 0 && x < 100).slice(0, max) : []);
  return {
    versao: 2,
    aulas: mapa(d.aulas, (k, x) => ehAula(k) && x && dataValida(x.d), (x) => { const t = inteiro(x.t, 1, 99, 1); return { c: inteiro(x.c, 0, t, 0), t, d: x.d, v: inteiro(x.v, 1, 9999, 1) }; }),
    andamento: mapa(d.andamento, (k, x) => ehAula(k) && x && typeof x === 'object', (x) => ({
      i: inteiro(x.i, 0, 99, 0), fila: Array.isArray(x.fila) ? lista(x.fila, 99) : null, certas: inteiro(x.certas, 0, 99, 0), erradas: lista(x.erradas, 99), tom: Array.isArray(x.tom) ? lista(x.tom, 99) : null, tomI: inteiro(x.tomI, 0, 99, 0), linha: inteiro(x.linha, 0, 99, 0),
      rev: Array.isArray(x.rev) ? x.rev.filter((k) => ITENS[k]).slice(0, 30) : null,
    })),
    dias: mapa(d.dias, (k) => dataValida(k), () => 1),
    ouvido: mapa(d.ouvido, (k, x) => dataValida(k.slice(0, 10)) && k[10] === '|' && Array.isArray(x), (x) => { const n = inteiro(x[1], 0, 1e6, 0); return [inteiro(x[0], 0, n, 0), n]; }),
    revisao: mapa(d.revisao, (k, x) => !!ITENS[k] && Array.isArray(x) && dataValida(x[1]), (x) => [inteiro(x[0], 0, 5, 0), x[1]]),
  };
}
function carregar() {
  const t = localStorage.getItem(CHAVE);
  if (!t) return dadosPadrao();
  try { return conferir(JSON.parse(t)); } catch (e) {
    localStorage.setItem(`${CHAVE}-estragado`, t); // guarda uma cópia antes de recomeçar
    return dadosPadrao();
  }
}
function salvar() {
  try { localStorage.setItem(CHAVE, JSON.stringify(D)); } catch (e) { avisar('Não consegui salvar: a memória do navegador está cheia.'); return false; }
  depoisDeSalvar();
  return true;
}
let D = carregar();

const APARELHO = (() => {
  let a = localStorage.getItem('dario-mandarim-aparelho');
  if (!a) { a = Math.random().toString(36).slice(2, 8); localStorage.setItem('dario-mandarim-aparelho', a); }
  return a;
})();

/* ---------- Progresso ---------- */
const META = 0.8;
const passou = (n) => { const x = D.aulas[n]; return !!x && x.c / x.t >= META; };
// A aula de agora: a primeira que ainda não passou
const aulaAtual = () => AULAS.find((a) => !passou(a.n)) || AULAS.at(-1);
const frasesSabidas = () => AULAS.filter((a) => D.aulas[a.n]).flatMap((a) => a.frases);
// Cards de aulas já feitas antes desta, os vencidos há mais tempo primeiro
const ESPERA = [1, 2, 4, 8, 16, 32];
function cardsDaRevisao(n) {
  const quando = (f) => D.revisao[f.id]?.[1] || '';
  return AULAS.filter((a) => a.n < n && D.aulas[a.n]).flatMap((a) => a.frases).filter((f) => quando(f) <= iso()).sort((a, b) => quando(a).localeCompare(quando(b))).slice(0, 10).map((f) => f.id);
}
function anotarRevisao(id, sabia) {
  const caixa = sabia ? Math.min(5, (D.revisao[id]?.[0] ?? -1) + 1) : 0;
  D.revisao[id] = [caixa, somaDias(iso(), ESPERA[caixa])];
}
function streak() {
  let n = 0, d = iso();
  if (!D.dias[d]) d = somaDias(d, -1); // hoje ainda dá tempo
  while (D.dias[d]) { n++; d = somaDias(d, -1); }
  return n;
}
function ouvidoPorSemana() { // soma os aparelhos
  const s = {};
  for (const k in D.ouvido) { const x = (s[k.slice(0, 10)] ??= [0, 0]); x[0] += D.ouvido[k][0]; x[1] += D.ouvido[k][1]; }
  return Object.entries(s).filter(([, x]) => x[1]).sort(([a], [b]) => a.localeCompare(b)).slice(-6);
}
