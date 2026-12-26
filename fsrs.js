'use strict';

/* ============================================================
   REPETIÇÃO ESPAÇADA (FSRS-5, com os pesos padrão)
   Cada palavra tem estabilidade (s, em dias) e dificuldade (d, de 1 a 10).
   O app mostra a palavra de novo quando a chance de lembrar cai para 90%.
   Notas: 1 = errei, 2 = difícil, 3 = bom, 4 = fácil.
   Card: st 1 = aprendendo, 2 = revisão, 3 = reaprendendo · p = passo · u = última vez
         v = próximo dia · t = próxima hora (aprendendo) · n = respostas · e = erros · i = primeiro dia
   ============================================================ */
const W = [0.40255, 1.18385, 3.173, 15.69105, 7.1949, 0.5345, 1.4604, 0.0046, 1.54575, 0.1192, 1.01925, 1.9395, 0.11, 0.29605, 2.2698, 0.2315, 2.9898, 0.51655, 0.6621];
const FATOR = 19 / 81, RETER = 0.9;
const lembrar = (dias, s) => Math.pow(1 + (FATOR * dias) / s, -0.5);
const intervalo = (s) => limita(Math.round((s / FATOR) * (Math.pow(RETER, -2) - 1)), 1, 36500);
const difInicial = (g) => W[4] - Math.exp(W[5] * (g - 1)) + 1;

function memoria(c, g, dias) { // nova estabilidade e dificuldade depois da nota g
  if (!c) return { s: W[g - 1], d: limita(difInicial(g), 1, 10) };
  const { s, d } = c;
  let ns;
  if (dias < 1) ns = s * Math.exp(W[17] * (g - 3 + W[18])); // de novo no mesmo dia
  else {
    const r = lembrar(dias, s);
    if (g === 1) ns = Math.min(W[11] * Math.pow(d, -W[12]) * (Math.pow(s + 1, W[13]) - 1) * Math.exp(W[14] * (1 - r)), s / Math.exp(W[17] * W[18]));
    else ns = s * (1 + Math.exp(W[8]) * (11 - d) * Math.pow(s, -W[9]) * (Math.exp(W[10] * (1 - r)) - 1) * (g === 2 ? W[15] : 1) * (g === 4 ? W[16] : 1));
  }
  const nd = d + (-W[6] * (g - 3) * (10 - d)) / 9;
  return { s: limita(ns, 0.01, 36500), d: limita(W[7] * difInicial(4) + (1 - W[7]) * nd, 1, 10) };
}

const MINUTO = 60000;
// Devolve o card depois da resposta, sem mudar o original
function responder(c, g, agora = Date.now()) {
  const hoje = iso(new Date(agora)), dias = c ? Math.max(0, diasEntre(c.u, hoje)) : 0;
  const r = { ...memoria(c, g, dias), st: c?.st || 1, p: c?.p || 0, u: hoje, v: hoje, t: 0, n: (c?.n || 0) + 1, e: c?.e || 0, i: c?.i || hoje };
  const formar = () => { r.st = 2; r.p = 0; r.v = somaDias(hoje, intervalo(r.s)); };
  const esperar = (min, passo) => { r.p = passo; r.t = agora + min * MINUTO; };
  if (r.st === 2) {
    if (g === 1) { r.st = 3; r.e++; esperar(10, 0); } else formar();
  } else if (g === 1) esperar(1, 0);
  else if (g === 2) esperar(r.st === 3 ? 10 : r.p ? 10 : 6, r.p);
  else if (g === 3 && r.st === 1 && r.p === 0) esperar(10, 1); // primeiro "bom": confirma mais uma vez hoje
  else formar();
  // aprendendo de novo, mas lembrou no dia seguinte: o passo curto já não ajuda
  if (r.st !== 2 && dias >= 1 && g >= 3) { r.t = 0; formar(); }
  return r;
}
function prazo(c, agora = Date.now()) {
  if (c.st !== 2) return `${Math.max(1, Math.round((c.t - agora) / MINUTO))} min`;
  const d = diasEntre(iso(new Date(agora)), c.v);
  return d < 31 ? `${d} ${d === 1 ? 'dia' : 'dias'}` : d < 365 ? `${Math.round(d / 30.4)} ${Math.round(d / 30.4) === 1 ? 'mês' : 'meses'}` : `${(d / 365).toLocaleString('pt-BR', { maximumFractionDigits: 1 })} ano${d >= 730 ? 's' : ''}`;
}

/* ---------- Qual card vem agora ---------- */
function fila(agora = Date.now()) {
  const hoje = iso(new Date(agora)), aprendendo = [], revisar = [];
  let comecei = 0;
  for (const h in D.cards) {
    const c = D.cards[h];
    if (!palavra(h)) continue;
    if (c.i === hoje) comecei++;
    if (c.st !== 2) aprendendo.push(h); else if (c.v <= hoje) revisar.push(h);
  }
  const vagas = Math.max(0, NOVOS_POR_DIA - comecei), novos = [];
  if (vagas) for (const h of ordemEstudo()) { if (!D.cards[h]) { novos.push(h); if (novos.length === vagas) break; } }
  aprendendo.sort((a, b) => D.cards[a].t - D.cards[b].t);
  revisar.sort((a, b) => D.cards[a].v.localeCompare(D.cards[b].v) || D.cards[a].s - D.cards[b].s);
  return { aprendendo, revisar, novos };
}
function contaFila() {
  const f = fila();
  return { novos: f.novos.length, aprendendo: f.aprendendo.length, revisar: f.revisar.length, total: f.novos.length + f.aprendendo.length + f.revisar.length };
}
function proximoCard(anterior, agora = Date.now()) {
  const f = fila(agora), prontos = f.aprendendo.filter((h) => D.cards[h].t <= agora);
  const l = [...prontos, ...f.revisar, ...f.novos, ...f.aprendendo]; // sem mais nada, adianta os que estão esperando
  return l.find((h) => h !== anterior) || l[0] || null;
}
