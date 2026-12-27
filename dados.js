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
   partes:    { '1.2': { c, t, d, v } } o mesmo de aulas, para a parte 2
   memoria:   { 'item|lado': {...} }    repetição espaçada de cada lado do card (ver fsrs.js e cards.js)
   diario:    { 'dia|aparelho': { r cards, a aula, m metade, t tons, v vídeo, c dia corrido } }
   niveis:    { n: [certas, total] }    melhor resultado em cada nível de tom
   vistos:    { video: dia }            vídeos vistos
   meus:      { 'm:汉字': {...} }        cards criados ou colados por ele
   O progresso da primeira versão do app fica em outra chave e não é lido aqui.
   ---------------------------------------- */
const CHAVE = 'dario-mandarim-curso';
const dadosPadrao = () => ({ versao: 2, aulas: {}, andamento: {}, dias: {}, ouvido: {}, revisao: {}, partes: {}, memoria: {}, diario: {}, niveis: {}, vistos: {}, meus: {} });
const inteiro = (v, a, b, padrao) => (Number.isFinite(v) ? Math.min(b, Math.max(a, Math.round(v))) : padrao);
const mapa = (m, pode, arruma) => Object.fromEntries(Object.entries(m && typeof m === 'object' && !Array.isArray(m) ? m : {}).filter(([k, v]) => pode(k, v)).map(([k, v]) => [k, arruma(v)]));
const ehAula = (k) => AULAS.some((a) => String(a.n) === k), ehParte = (k) => PARTES.some((p) => p.k === k);
const limita = (n, a, b) => Math.min(b, Math.max(a, n)), numero = (v, a, b, padrao) => (Number.isFinite(v) ? limita(v, a, b) : padrao);
const diasEntre = (a, b) => Math.round((meioDia(b) - meioDia(a)) / 86400000);
const temHanzi = (s) => typeof s === 'string' && s.length <= 20 && /^[\u3400-\u9fff]+$/.test(s);
const DIA_VAZIO = { r: 0, a: 0, m: 0, t: 0, v: 0, c: 0 };

// Deixa os dados no formato certo, venham do celular, da nuvem ou de um backup
function conferir(d) {
  if (!d || typeof d !== 'object' || !d.aulas || typeof d.aulas !== 'object') throw new Error('formato');
  const nota = (x) => { const t = inteiro(x.t, 1, 99, 1); return { c: inteiro(x.c, 0, t, 0), t, d: x.d, v: inteiro(x.v, 1, 9999, 1) }; }, txt = (s, max) => (typeof s === 'string' ? s.slice(0, max) : '');
  const meus = mapa(d.meus, (k, x) => k.startsWith('m:') && temHanzi(k.slice(2)) && x && typeof x.p === 'string' && typeof x.pt === 'string', (x) => ({ h: txt(x.h, 20), p: txt(x.p, 80), pt: txt(x.pt, 200), f: txt(x.f, 200), fp: txt(x.fp, 400), ft: txt(x.ft, 200), o: numero(x.o, 0, 1e14, 0) }));
  const lista = (l, max) => (Array.isArray(l) ? l.filter((x) => Number.isInteger(x) && x >= 0 && x < 100).slice(0, max) : []);
  return {
    versao: 2,
    aulas: mapa(d.aulas, (k, x) => ehAula(k) && x && dataValida(x.d), nota),
    partes: mapa(d.partes, (k, x) => ehParte(k) && !ehAula(k) && x && dataValida(x.d), nota),
    andamento: mapa(d.andamento, (k, x) => ehParte(k) && x && typeof x === 'object', (x) => ({
      f: inteiro(x.f, 0, 9, 0), i: inteiro(x.i, 0, 99, 0), fila: Array.isArray(x.fila) ? lista(x.fila, 99) : null, certas: inteiro(x.certas, 0, 99, 0), erradas: lista(x.erradas, 99), tom: Array.isArray(x.tom) ? lista(x.tom, 99) : null, tomI: inteiro(x.tomI, 0, 99, 0), linha: inteiro(x.linha, 0, 99, 0),
      rev: Array.isArray(x.rev) ? x.rev.filter((k) => ITENS[k]).slice(0, 30) : null,
    })),
    dias: mapa(d.dias, (k) => dataValida(k), () => 1),
    ouvido: mapa(d.ouvido, (k, x) => dataValida(k.slice(0, 10)) && k[10] === '|' && Array.isArray(x), (x) => { const n = inteiro(x[1], 0, 1e6, 0); return [inteiro(x[0], 0, n, 0), n]; }),
    revisao: mapa(d.revisao, (k, x) => !!ITENS[k] && Array.isArray(x) && dataValida(x[1]), (x) => [inteiro(x[0], 0, 5, 0), x[1]]),
    meus,
    memoria: mapa(d.memoria, (k, c) => /\|[of]$/.test(k) && (ITENS[k.slice(0, -2)] || meus[k.slice(0, -2)]) && c && dataValida(c.u) && dataValida(c.v), (c) => ({
      s: numero(c.s, 0.01, 36500, 1), d: numero(c.d, 1, 10, 5), st: [1, 2, 3].includes(c.st) ? c.st : 2, p: c.p === 1 ? 1 : 0, u: c.u, v: c.v, t: numero(c.t, 0, 1e14, 0), n: inteiro(c.n, 0, 1e6, 1), e: inteiro(c.e, 0, 1e6, 0), x: inteiro(c.x, 0, 1e6, 0), i: dataValida(c.i) ? c.i : c.u,
    })),
    diario: mapa(d.diario, (k, x) => dataValida(k.slice(0, 10)) && k[10] === '|' && x && typeof x === 'object', (x) => Object.fromEntries(Object.keys(DIA_VAZIO).map((c) => [c, inteiro(x[c], 0, 1e5, 0)]))),
    niveis: mapa(d.niveis, (k, x) => /^[1-6]$/.test(k) && Array.isArray(x), (x) => { const n = inteiro(x[1], 1, 99, 20); return [inteiro(x[0], 0, n, 0), n]; }),
    vistos: mapa(d.vistos, (k, v) => k.length < 30 && dataValida(v), (v) => v),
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
// Um item pelo id: do curso ou dos cards dele
const item = (id) => ITENS[id] || (D.meus[id] && { ...D.meus[id], id, w: lerPinyin(D.meus[id].p), meu: true });

const APARELHO = (() => {
  let a = localStorage.getItem('dario-mandarim-aparelho');
  if (!a) { a = Math.random().toString(36).slice(2, 8); localStorage.setItem('dario-mandarim-aparelho', a); }
  return a;
})();

/* ---------- Progresso ---------- */
const META = 0.8;
const registro_ = (k) => (String(k).includes('.') ? D.partes : D.aulas)[k];
const feita = (k) => !!registro_(k); // terminou, com qualquer nota: já libera cards, tons e shadowing
const liberadaHoje = (k) => { const x = registro_(k); return !!x && x.d === iso() && x.v === 1; };
const passou = (k) => { const x = registro_(k); return !!x && x.c / x.t >= META; };
const parteAtual = () => PARTES.find((p) => !passou(p.k)) || null;
const diaDe = (dia) => Object.entries(D.diario).filter(([k]) => k.startsWith(dia)).reduce((s, [, x]) => { for (const c in s) s[c] += x[c]; return s; }, { ...DIA_VAZIO });
const meuDia = () => (D.diario[`${iso()}|${APARELHO}`] ??= { ...DIA_VAZIO });
const frasesSabidas = () => PARTES.filter((a) => feita(a.k)).flatMap((a) => a.frases);
// Cards de aulas já feitas antes desta, os vencidos há mais tempo primeiro
const ESPERA = [1, 2, 4, 8, 16, 32];
function cardsDaRevisao(n) {
  const quando = (f) => memo(f.id, 'f')?.v || '';
  return AULAS.filter((a) => a.n < n && D.aulas[a.n]).flatMap((a) => a.frases).filter((f) => quando(f) <= iso()).sort((a, b) => quando(a).localeCompare(quando(b))).slice(0, 10).map((f) => f.id);
}
function anotarRevisao(id, sabia) {
  avaliar(id, 'f', sabia ? 3 : 1);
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
