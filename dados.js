'use strict';

/* ============================================================
   DADOS: o que fica salvo no celular e as contas do dia
   ============================================================ */
const $ = (s) => document.querySelector(s);
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const limita = (n, a, b) => Math.min(b, Math.max(a, n));

/* ---------- Datas (sempre AAAA-MM-DD, no horário do celular) ---------- */
const DIAS = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'];
function iso(d = new Date()) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}
const meioDia = (s) => new Date(s + 'T12:00:00');
const somaDias = (s, n) => { const d = meioDia(s); d.setDate(d.getDate() + n); return iso(d); };
const diasEntre = (a, b) => Math.round((meioDia(b) - meioDia(a)) / 86400000);
const diaSemana = (s) => meioDia(s).getDay();
const dataBR = (s) => `${s.slice(8, 10)}/${s.slice(5, 7)}/${s.slice(0, 4)}`;
const dataValida = (s) => typeof s === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s) && !isNaN(meioDia(s)) && iso(meioDia(s)) === s;

/* ---------- O que é salvo ----------
   cards:   { 你: { s, d, st, p, u, v, t, n, e, i } }   memória de cada palavra (ver fsrs.js)
   uso:     { 'dia|aparelho': { cards, tons, video (segundos), rev, novos, tom: {1:[certas,total]..}, n1:[..], n2:[..] } }
   feitos:  { dia: 1 }          dias com todas as tarefas cumpridas
   videos:  { passo: dia }      vídeos já vistos
   repetir: { dia: passo }      "muito difícil, repetir amanhã"
   extras:  { palavra: {...} }  palavras dos pacotes colados
   ---------------------------------------- */
const CHAVE = 'dario-mandarim-dados';
const NOVOS_POR_DIA = 10;
const dadosPadrao = () => ({ versao: 1, cards: {}, uso: {}, feitos: {}, videos: {}, repetir: {}, extras: {}, prova: false, ultimoBackup: '' });

const numero = (v, a, b, padrao) => (Number.isFinite(v) ? limita(v, a, b) : padrao);
const mapa = (m, pode, arruma) => Object.fromEntries(Object.entries(m && typeof m === 'object' && !Array.isArray(m) ? m : {}).filter(([k, v]) => pode(k, v)).map(([k, v]) => [k, arruma ? arruma(v) : v]));
const par = (x) => { const n = Math.round(numero(x?.[1], 0, 1e6, 0)); return [Math.round(numero(x?.[0], 0, n, 0)), n]; };
const temHanzi = (s) => typeof s === 'string' && s.length <= 20 && /^[\u3400-\u9fff]+$/.test(s);
const texto = (s, max = 200) => (typeof s === 'string' ? s.slice(0, max) : '');

// Deixa os dados no formato certo, venham do celular, da nuvem ou de um backup
function conferir(d) {
  if (!d || typeof d !== 'object' || !d.cards || typeof d.cards !== 'object') throw new Error('formato');
  return {
    versao: 1,
    cards: mapa(d.cards, (k, c) => temHanzi(k) && c && dataValida(c.u) && dataValida(c.v), (c) => ({
      s: numero(c.s, 0.01, 36500, 1), d: numero(c.d, 1, 10, 5), st: [1, 2, 3].includes(c.st) ? c.st : 2, p: c.p === 1 ? 1 : 0,
      u: c.u, v: c.v, t: numero(c.t, 0, 1e14, 0), n: numero(c.n, 0, 1e6, 1), e: numero(c.e, 0, 1e6, 0), i: dataValida(c.i) ? c.i : c.u,
    })),
    uso: mapa(d.uso, (k, u) => dataValida(k.slice(0, 10)) && k[10] === '|' && u && typeof u === 'object', (u) => ({
      cards: numero(u.cards, 0, 86400, 0), tons: numero(u.tons, 0, 86400, 0), video: numero(u.video, 0, 86400, 0), rev: numero(u.rev, 0, 1e5, 0), novos: numero(u.novos, 0, 1e4, 0),
      tom: Object.fromEntries(['1', '2', '3', '4', '5'].map((t) => [t, par(u.tom?.[t])])), n1: par(u.n1), n2: par(u.n2),
    })),
    feitos: mapa(d.feitos, (k) => dataValida(k), () => 1),
    videos: mapa(d.videos, (k, v) => k.length < 80 && dataValida(v)),
    repetir: mapa(d.repetir, (k, v) => dataValida(k) && typeof v === 'string' && v.length < 80),
    extras: mapa(d.extras, (k, x) => temHanzi(k) && x && typeof x.p === 'string' && typeof x.pt === 'string', (x) => ({
      p: texto(x.p, 80), pt: texto(x.pt), f: texto(x.f), fp: texto(x.fp, 400), ft: texto(x.ft), o: numero(x.o, 0, 1e14, 0), ...(x.ja ? { ja: 1 } : {}),
    })),
    prova: d.prova === true,
    ultimoBackup: dataValida(d.ultimoBackup) ? d.ultimoBackup : '',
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
  try { localStorage.setItem(CHAVE, JSON.stringify(D)); } catch (e) { avisar('Não consegui salvar: a memória do navegador está cheia.', 'ruim'); return false; }
  depoisDeSalvar();
  return true;
}
let D = carregar();

/* ---------- Palavras: as 1.000 do arquivo + as coladas ---------- */
const BASE = self.PALAVRAS.map(([h, p, pt, f, fp, ft, tom]) => ({ h, p, pt, f, fp, ft, tom }));
const DA_BASE = new Map(BASE.map((w) => [w.h, w]));
function palavra(h) {
  if (DA_BASE.has(h)) return DA_BASE.get(h);
  const x = D.extras[h];
  return x ? { h, p: x.p, pt: x.pt, f: x.f, fp: x.fp, ft: x.ft } : null;
}
// Ordem de estudo: coladas "para já", depois as mais comuns, depois as outras coladas
function ordemEstudo() {
  const x = Object.keys(D.extras).filter((h) => !DA_BASE.has(h)).sort((a, b) => D.extras[a].o - D.extras[b].o);
  return [...x.filter((h) => D.extras[h].ja), ...BASE.map((w) => w.h), ...x.filter((h) => !D.extras[h].ja)];
}

/* ---------- Uso do dia (cada aparelho tem o seu registro, para um não apagar o outro) ---------- */
const APARELHO = (() => {
  let a = localStorage.getItem('dario-mandarim-aparelho');
  if (!a) { a = Math.random().toString(36).slice(2, 8); localStorage.setItem('dario-mandarim-aparelho', a); }
  return a;
})();
const usoNovo = () => ({ cards: 0, tons: 0, video: 0, rev: 0, novos: 0, tom: { 1: [0, 0], 2: [0, 0], 3: [0, 0], 4: [0, 0], 5: [0, 0] }, n1: [0, 0], n2: [0, 0] });
const meuUso = () => (D.uso[`${iso()}|${APARELHO}`] ??= usoNovo());
function somaUso(pode) { // soma os aparelhos nos dias escolhidos
  const t = usoNovo(), junta = (a, b) => { a[0] += b[0]; a[1] += b[1]; };
  for (const k in D.uso) {
    if (!pode(k.slice(0, 10))) continue;
    const u = D.uso[k];
    for (const c of ['cards', 'tons', 'video', 'rev', 'novos']) t[c] += u[c];
    for (const c in t.tom) junta(t.tom[c], u.tom[c]);
    junta(t.n1, u.n1); junta(t.n2, u.n2);
  }
  return t;
}
const usoDe = (dia) => somaUso((d) => d === dia);

/* ---------- Tarefas do dia e streak ---------- */
const MIN_TONS = 20; // sem mais cards, 20 tons fecham a tarefa
function tarefas(dia = iso()) {
  const u = usoDe(dia), semana = diaSemana(dia), acabou = dia === iso() && !contaFila().total;
  if (D.prova) return [{ id: 'cards', ico: '🃏', nome: 'Cards', min: 5, seg: u.cards, feito: u.cards >= 300 || (acabou && u.rev > 0), aba: 'cards' }];
  if (semana === 0) return [];
  if (semana === 6) return [{ id: 'video', ico: '🎬', nome: 'História animada', min: 30, seg: u.video, feito: videoFeito(dia), aba: 'video' }];
  return [
    { id: 'cards', ico: '🃏', nome: 'Cards e tons', min: 10, seg: u.cards + u.tons, feito: u.cards + u.tons >= 600 || (acabou && u.rev > 0 && u.n1[1] + u.n2[1] >= MIN_TONS), aba: acabou ? 'tons' : 'cards' },
    { id: 'video', ico: '📺', nome: 'Vídeo do dia', min: 15, seg: u.video, feito: videoFeito(dia), aba: 'video' },
  ];
}
function streak() {
  let n = 0;
  for (let d = iso(), i = 0; i < 5000; i++, d = somaDias(d, -1)) {
    if (D.feitos[d]) n++;
    else if (i > 0 && diaSemana(d) !== 0) break; // hoje ainda dá tempo; domingo por enquanto é livre
  }
  return n;
}
function recorde() {
  let melhor = 0, n = 0, antes = null;
  for (const d of Object.keys(D.feitos).sort()) {
    let seguido = false;
    if (antes) { let x = somaDias(antes, 1); if (diaSemana(x) === 0 && x !== d) x = somaDias(x, 1); seguido = x === d; }
    n = seguido ? n + 1 : 1; antes = d; melhor = Math.max(melhor, n);
  }
  return melhor;
}
// Fecha o dia quando todas as tarefas estão cumpridas. O dia fechado não reabre se as regras mudarem.
function fecharDia() {
  const l = tarefas();
  if (D.feitos[iso()] || !l.length || !l.every((t) => t.feito)) return false;
  D.feitos[iso()] = 1;
  return true;
}
