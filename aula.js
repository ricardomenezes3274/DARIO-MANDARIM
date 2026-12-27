'use strict';

/* ============================================================
   AULA: uma ideia por tela, botão grande embaixo
   A = aula aberta. A.i diz o passo. Tudo que é preciso para voltar
   ao mesmo ponto vai para D.andamento a cada passo.
   ============================================================ */
let A = null;

/* ---------- Peças de tela ---------- */
const CURVA = { 1: 'M8 10H52', 2: 'M8 32C24 30 42 22 52 8', 3: 'M8 18C13 33 32 38 40 30S50 19 52 16', 4: 'M10 7C22 11 38 22 50 34', 0: 'M30 22h.01' };
const curva = (t) => `<svg class="curva" viewBox="0 0 60 40" aria-hidden="true"><path pathLength="1" d="${CURVA[t]}"/></svg>`;
const silaba = ([txt, t]) => (t === null ? `<span class="sil nome-proprio"><b>${txt}</b></span>` : `<span class="sil t${t}">${curva(t)}<b>${txt}</b></span>`);
const palavraCom = (x, pont) => `<span class="palavra">${x.sil.map(silaba).join('')}${pont && x.pont ? `<b class="pont">${x.pont}</b>` : ''}</span>`;
const silabasDe = (f) => f.w.reduce((s, x) => s + x.sil.length + (x.nome ? 1 : 0), 0);
const pinyin = (f, cls = '') => `<p class="pinyin ${cls === 'media' ? 'media' : silabasDe(f) <= 2 ? 'enorme' : silabasDe(f) <= 3 ? 'grande' : 'longa'} ${cls}" lang="zh-Latn-pinyin">${f.w.map((x) => palavraCom(x, true)).join('')}</p>`;
const semPonto = (x) => x.sil.map((s) => s[0]).join('');
const escrito = (f) => f.w.map((x) => semPonto(x) + x.pont).join(' ');
const maiuscula = (s) => s.charAt(0).toUpperCase() + s.slice(1);
const colorirPalavra = (x) => x.sil.map(([s, t]) => (t === null ? s : `<span class="t${t}">${s}</span>`)).join('');
const colorido = (f) => f.w.map((x) => colorirPalavra(x) + x.pont).join(' '); // pinyin em linha, com a cor de cada tom
const ICO = {
  som: '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.5v5h3.5L12 18.5v-13L7.500 9.5zM15.500 9a4.200 4.200 0 0 1 0 6M18 6.500a7.800 7.800 0 0 1 0 11"/></svg>',
  x: '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>',
  ok: '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.500l4.500 4.500L19 7.500"/></svg>',
  cadeado: '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><rect x="5.500" y="11" width="13" height="9" rx="2.500"/><path d="M8.500 11V8a3.500 3.500 0 0 1 7 0v3"/></svg>',
  fogo: '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3c.5 3.500 5.500 5.500 5.500 11a5.500 5.500 0 0 1-11 0c0-2.200 1-3.700 2.200-4.800.3 1.600 1 2.300 1.800 2.600C10 8.500 10.500 5.500 12 3z"/></svg>',
  ajustes: '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/></svg>',
  mic: '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><rect x="9" y="3.500" width="6" height="11" rx="3"/><path d="M5.500 11.500a6.500 6.500 0 0 0 13 0M12 18v3"/></svg>',
  volta: '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M14.500 5.500L8 12l6.500 6.500"/></svg>',
};
const botao = (txt, a, cls = '', extra = '') => `<button class="btn ${cls}" data-a="${a}" ${extra}>${txt}</button>`;
const botaoSom = (a, rotulo, cls = '', extra = '') => `<button class="som ${cls}" data-a="${a}" ${extra} aria-label="${rotulo}">${ICO.som}</button>`;
const doisSons = (id) => `<div class="dois-sons">${botao(`${ICO.som}normal`, 'frase', 'claro', `data-f="${id}"`)}${botao(`${ICO.som}devagar`, 'frase', 'claro', `data-f="${id}" data-lento="1"`)}</div>`;
const gravacaoDe = (x) => `data-a="gravacao" data-s="${gravacoesDe(x.w || [x])}"`;

/* ---------- Os passos ---------- */
function passosDaParte2(p) {
  return [
    { t: 'abertura' }, { t: 'rever' },
    ...p.frases.flatMap((f) => [{ t: 'palavra', f }, ...(f.exemplo ? [{ t: 'exemplo', f }] : [])]),
    ...(p.notas || []).map((x) => ({ t: 'nota', x })),
    ...(p.troca ? [{ t: 'troca' }] : []),
    { t: 'pratica', peso: p.exercicios.length },
    ...(p.erroComum ? [{ t: 'erro-comum' }] : []),
    { t: 'dialogo' }, { t: 'shadow', linhas: p.shadow, peso: p.shadow.length },
    { t: 'fim' },
  ];
}
// Nunca três exercícios do mesmo tipo seguidos: pega o primeiro da fila que respeita isso e não deixa o resto sem saída
let ultimosTipos = [];
function proximoTipo(fila) {
  const [a, b] = ultimosTipos.slice(-2);
  const serve = (t, j) => {
    if (t === a && t === b) return false;
    const resto = fila.filter((_, i) => i !== j);
    return resto.every((r) => { const n = resto.filter((x) => x === r).length, ja = r !== t ? 0 : b === t ? 2 : 1; return n <= 2 * (resto.length - n) + 2 - ja; });
  };
  const j = fila.findIndex(serve);
  return j >= 0 ? j : Math.max(0, fila.findIndex((t) => !(t === a && t === b)));
}
function montarPassosDaAula(aula) {
  if (aula.base) return passosDaParte2(aula);
  // novo: em que formato de andamento o passo apareceu. É assim que quem parou no meio volta ao mesmo ponto.
  const t = aula.tom, papeis = aula.papeis, dNovo = aula.novas === 'dialogo' ? 4 : 0, aNova = aula.novas === 'apresentacao' ? 4 : 0, bNova = aula.n === 1 ? 3 : 4;
  return [
    { t: 'abertura' },
    ...(papeis ? [{ t: 'dificeis', novo: 4, peso: 3 }] : []),
    ...(aula.boca ? [{ t: 'boca', novo: bNova }, { t: 'boca-palavra', novo: bNova }] : []),
    ...(aula.ouvirVezes ? [{ t: 'escutar' }] : []),
    ...(aula.erro ? [{ t: 'erro' }] : []),
    ...(papeis ? [{ t: 'dialogo', novo: dNovo }] : []),
    ...aula.frases.flatMap((f) => (f.numero ? [{ t: 'numero', f }] : [{ t: 'ouvir', f }, { t: 'entender', f }, { t: 'falar', f }])),
    ...(aula.notas || []).map((x) => ({ t: 'nota', x })),
    { t: 'pratica', peso: aula.exercicios.length },
    ...(aula.serie ? [{ t: 'serie' }] : []),
    ...(papeis || []).map((nivel) => ({ t: 'papel', nivel, novo: dNovo, peso: aula.dialogo.length })),
    ...(aula.rodadas || []).map((x) => ({ t: 'rodada', x, novo: aNova, peso: 2 })),
    ...(t.quatro ? [{ t: 'quatro' }] : []),
    ...t.mostrar.map((p) => ({ t: 'mostrar', p })),
    ...(t.naAula ? [{ t: 'na-aula' }] : []),
    { t: 'treino', peso: t.perguntas },
    ...(aula.dialogo && !papeis ? [{ t: 'dialogo' }, { t: 'papel', nivel: 0, peso: aula.dialogo.length }] : []),
    ...(aula.n > 1 ? [{ t: 'revisao', peso: 3 }] : []),
    ...(papeis ? [{ t: 'cenas', novo: 4 }] : []),
    { t: 'fim' },
  ];
}
const frase = (id) => item(id);
const baguncar = (l) => { const r = [...l]; for (let i = r.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [r[i], r[j]] = [r[j], r[i]]; } return r; };
// Cada pergunta é um código: par * 2 + qual dos dois toca. Equilibrado, e nunca o mesmo tom três vezes seguidas.
function sequenciaDeTons({ pares, perguntas }) {
  const tom = (c) => pares[c >> 1][c & 1].sil[0][1];
  for (;;) {
    let s = [];
    while (s.length < perguntas) s.push(...baguncar(Array.from({ length: pares.length * 2 }, (_, i) => i)));
    s = baguncar(s.slice(0, perguntas));
    if (!s.some((c, i) => i > 1 && tom(c) === tom(s[i - 1]) && tom(c) === tom(s[i - 2]))) return s;
  }
}

function abrirAula(k, doComeco) {
  const aula = parteDe(k), n = aula.k, salvo = !doComeco && D.andamento[n], tom = aula.tom;
  liberarSom();
  A = { aula, passos: montarPassosDaAula(aula), i: 0, fila: aula.exercicios.map((_, i) => i), certas: 0, erradas: [], tom: tom ? sequenciaDeTons(tom) : [], tomI: 0, linha: 0, rev: null, q: null };
  if (salvo) {
    // Andamento de uma versão mais velha: acha o mesmo passo no meio dos novos e põe na fila os exercícios que faltam
    const antigos = A.passos.filter((p) => (p.novo || 0) <= salvo.f), pratica = A.passos.findIndex((p) => p.t === 'pratica'), total = aula.exercicios.length;
    const tinha = aula.base || salvo.f >= (aula.n === 1 ? 3 : 4) ? total : 8, cresceu = total > tinha;
    A.i = A.passos.indexOf(antigos[Math.min(salvo.i, antigos.length - 2)]);
    const boa = salvo.fila?.filter((x) => aula.exercicios[x]);
    if (boa) A.fila = boa;
    if (cresceu && A.i <= pratica) A.fila = [...A.fila.filter((x) => x < tinha), ...aula.exercicios.map((_, i) => i).slice(tinha)];
    if (tom && salvo.tom?.length === tom.perguntas && salvo.tom.every((x) => tom.pares[x >> 1])) { A.tom = salvo.tom; A.tomI = Math.min(salvo.tomI, A.tom.length - 1); }
    A.erradas = salvo.erradas; A.certas = Math.min(cresceu && A.i > pratica ? Math.round((salvo.certas * total) / tinha) : salvo.certas, total); A.linha = Math.min(salvo.linha, aula.dialogo?.length || 0); A.rev = salvo.rev;
  }
  A.de = fracao();
  if (history.state?.aula !== n) history.pushState({ aula: n }, '');
  document.body.classList.add('em-aula');
  mostrarPasso();
}
function guardarAndamento() {
  if (A.sessao) return;
  D.andamento[A.aula.k] = { f: 4, i: A.i, fila: A.fila, certas: A.certas, erradas: A.erradas, tom: A.tom, tomI: A.tomI, linha: A.linha, rev: A.rev };
  salvar();
}
function fecharAula() {
  pararSom(); pararSerie(); pararGravacao();
  A = null;
  document.body.classList.remove('em-aula');
  desenhar(true);
}
const sairDaAula = () => { if (history.state?.aula) history.back(); else fecharAula(); }; // o "voltar" do Android passa pelo mesmo caminho

function fracao() {
  if (A.fr) return A.fr();
  const peso = (p) => p.peso || 1, total = A.passos.slice(0, -1).reduce((s, p) => s + peso(p), 0), p = A.passos[A.i];
  let feito = A.passos.slice(0, A.i).reduce((s, x) => s + peso(x), 0);
  if (p.t === 'pratica') feito += A.aula.exercicios.length - new Set(A.fila).size;
  if (p.t === 'treino') feito += A.tomI;
  if (p.t === 'papel' || p.t === 'shadow') feito += A.linha;
  return Math.min(1, feito / total);
}
const moverBarra = () => { $('.progresso i').style.transform = `scaleX(${fracao()})`; };
function tela(meio, pe, cls = '') {
  const app = $('#app');
  if (!app.querySelector('.aula')) app.innerHTML = `<div class="aula"><header class="aula-topo"><button class="so-ico" data-a="sair-aula" aria-label="Sair da aula">${ICO.x}</button><div class="progresso" role="progressbar" aria-label="Progresso da aula" aria-valuemin="0" aria-valuemax="100"><i></i></div></header><main class="palco"></main><footer class="pe"></footer></div>`;
  const p = app.querySelector('.palco');
  app.querySelector('.progresso').setAttribute('aria-valuenow', Math.round(100 * fracao()));
  moverBarra();
  p.className = `palco ${cls}`;
  p.innerHTML = `<div class="entra">${meio}</div>`;
  p.scrollTop = 0;
  pe_(pe);
}
function pe_(html, cls = '') { const p = $('.pe'); p.className = `pe ${cls}`; p.innerHTML = html; }
function avancar() {
  pararSom(); pararSerie();
  A.i++; A.q = null;
  const p = A.passos[A.i];
  if (p.t === 'papel' || p.t === 'shadow') A.linha = 0;
  if (p.t === 'revisao' || p.t === 'dificeis') { A.rev = p.t === 'dificeis' ? maisErrados(10) : cardsDaRevisao(A.aula.n); A.revErradas = null; if (!A.rev.length) return avancar(); }
  if (p.t === 'fim') return terminarAula();
  guardarAndamento();
  if (passouDaMetade()) return;
  mostrarPasso();
}
function mostrarPasso() { const p = A.passos[A.i]; TELA_PASSO[p.t](p); }

/* ---------- Tocar com o desenho andando junto ---------- */
function tracar(el, dur) {
  if (!el) return;
  el.classList.remove('tracando');
  void el.getBoundingClientRect(); // recomeça a animação
  el.style.setProperty('--dur', `${Math.max(0.25, dur * 0.9)}s`);
  el.classList.add('tracando');
}
// Todas as curvas de um lugar, uma depois da outra
function tracarEm(el, dur) {
  const cs = el ? [...el.querySelectorAll('.curva')] : [];
  cs.forEach((c, i) => { c.style.setProperty('--espera', `${(dur / cs.length) * i}s`); tracar(c, dur / cs.length); });
}
async function tocarBotao(b, tocar) { // marca o botão enquanto o som dele toca
  const p = tocar();
  b?.classList.add('tocando');
  const ok = await p;
  b?.classList.remove('tocando');
  return ok;
}
const espera = (ms) => { const v = vezSom; return new Promise((ok) => setTimeout(() => ok(v === vezSom), ms)); };
function ouvirFrase(id, lento, b) {
  const pin = $('.palco .pinyin.toca');
  return tocarBotao(b, () => tocarFrase(id, lento, (dur) => { if (pin) pin.querySelectorAll('.curva').forEach((c) => tracar(c, dur)); }));
}

const comoSeFala = (f) => (f.fala || f.falaNota ? `<p class="rotulo">Como se fala</p>${f.fala ? `<p class="fala">"${f.fala}"</p>` : ''}${f.falaNota ? `<p class="${f.fala ? 'texto suave' : 'fala nota'}">${maiuscula(f.falaNota)}</p>` : ''}` : '');
const JA_FALEI = 'Já falei em voz alta';

const TELA_PASSO = {
  abertura() {
    const a = A.aula;
    tela(`${cena(a.n)}<p class="rotulo">Aula ${a.n}${a.base ? ', parte 2' : a.p2 ? ', parte 1' : ''}</p><h1>${a.titulo}</h1>${a.base ? `<p class="texto"><b>Palavras novas:</b> ${a.frases.map((f) => f.pt).join(', ')}</p>` : `<p class="texto"><b>Cena:</b> ${a.cena}</p>`}${a.fim ? `<p class="texto"><b>No fim tu consegue:</b> ${a.fim}</p>` : ''}`, botao('Começar', 'avancar', 'forte'), 'abertura');
  },
  ouvir({ f }) {
    tela(`${pinyin(f, 'toca')}<p class="traducao">${f.pt}</p><p class="hanzi" lang="zh-CN">${f.h}</p>${botaoSom('frase', 'Ouvir', 'grande', `data-f="${f.id}"`)}`, botao('Continuar', 'avancar', 'forte'), 'centro');
    ouvirFrase(f.id, false, $('.som.grande'));
  },
  entender({ f }) {
    tela(`<div class="cabeca">${pinyin(f, 'media')}<p class="traducao">${f.pt}</p></div>
      <div class="partes">${f.partes.map((p) => `<button class="parte" ${gravacaoDe(p)}><span class="lado-a">${p.w.map((x) => palavraCom(x, true)).join('')}</span><span class="igual">${p.pt}</span>${ICO.som}</button>`).join('')}</div>
      <div class="sacada"><h2>Sacada</h2><p>${maiuscula(f.sacada)}</p></div>
      ${f.detalhe ? `<div class="detalhe"><h2>Detalhe do som</h2><p>${maiuscula(f.detalhe)}</p></div>` : ''}`, botao('Continuar', 'avancar', 'forte'));
  },
  falar({ f }) {
    tela(`${pinyin(f, 'media toca')}${comoSeFala(f)}${doisSons(f.id)}`, botao(JA_FALEI, 'avancar', 'forte'), 'centro');
  },
  numero({ f }) {
    tela(`<p class="algarismo">${f.pt}</p>${pinyin(f, 'toca')}<p class="hanzi" lang="zh-CN">${f.h}</p>${comoSeFala(f)}${doisSons(f.id)}`, botao(JA_FALEI, 'avancar', 'forte'), 'centro');
    ouvirFrase(f.id, false, $('.dois-sons .btn'));
  },
  nota({ x }) {
    tela(`<div class="mostra">${x.mostra.map((id) => { const f = frase(id); return `<button class="exemplo" data-a="frase" data-f="${id}"><span class="hanzi-grande ${f.h.length > 1 ? 'curto' : ''}" lang="zh-CN">${f.h}</span><span class="lado-a">${f.w.map((y) => palavraCom(y)).join('')}</span>${ICO.som}</button>`; }).join('')}</div><div class="sacada"><h2>${x.titulo}</h2><p>${x.texto}</p></div>`, botao('Continuar', 'avancar', 'forte'), 'centro');
  },
  erro() {
    const { texto, certo, errado } = A.aula.erro, linha = (id, cls) => { const f = frase(id); return `<button class="parte ${cls}" data-a="frase" data-f="${id}"><span class="igual"><b>${colorido(f)}</b><br>${f.pt}</span>${ICO.som}</button>`; };
    tela(`<h1 class="media">Erro comum</h1><p class="texto">${maiuscula(texto)}</p><div class="partes">${linha(certo, 'boa')}${linha(errado, 'ruim')}</div>`, botao('Continuar', 'avancar', 'forte'), 'centro');
  },
  escutar() {
    tela(`<h1 class="media">${A.aula.titulo.replace('Revisão, t', 'T')}</h1><div class="conversa"></div>`, `${botao(`${ICO.som}Ouvir de novo`, 'escutar', 'claro')}${botao('Continuar', 'avancar', 'forte')}`);
    tocarLinhas(A.aula.apresentacao.map((l) => ({ ...l, q: 'Dário' })), A.aula.ouvirVezes);
  },
  pratica() {
    if (!A.fila.length) return avancar();
    const j = proximoTipo(A.fila.map((i) => A.aula.exercicios[i].t));
    if (j > 0) A.fila.unshift(A.fila.splice(j, 1)[0]);
    const x = A.aula.exercicios[A.fila[0]];
    A.q = { x, sel: null, montada: [], respondida: false, op: [] };
    TELA_EX[x.t](x);
  },
  quatro() {
    const { quatro } = A.aula.tom;
    tela(`<div class="tons lado-a-lado">${quatro.map((p) => { const t = p.sil[0][1]; return `<button class="tom t${t}" ${gravacaoDe(p)}>${curva(t)}<b>${p.sil[0][0]}</b><span>${TONS[t].faz}</span></button>`; }).join('')}</div><div class="pontos" aria-hidden="true"><i></i><i></i><i></i></div>`,
      `${botao(`${ICO.som}Ouvir de novo`, 'quatro-tons', 'claro')}${botao('Continuar', 'avancar', 'forte')}`, 'centro');
    mostrarQuatro();
  },
  mostrar({ p }) {
    const duas = p.sil.length > 1;
    tela(`<div class="quadro ${duas ? 'duplo' : ''}">${p.sil.map(([, t]) => `<div class="t${t}">${curva(t)}</div>`).join('')}</div><p class="pinyin ${duas ? 'grande' : 'enorme'} so"><b>${colorirPalavra(p)}</b></p><p class="texto">${duas ? `${maiuscula(p.sil.map(([, t]) => TONS[t].faz).join(', depois '))}.` : TONS[p.sil[0][1]].texto}</p><div class="pontos" aria-hidden="true"><i></i><i></i><i></i></div>`,
      `${botao(`${ICO.som}Ouvir de novo`, 'mostrar-tom', 'claro')}${botao('Continuar', 'avancar', 'forte')}`, 'centro');
    mostrarTom();
  },
  'na-aula'() {
    const { exemplos, naAula } = A.aula.tom;
    tela(`<h1 class="media">${naAula}</h1><div class="exemplos">${exemplos.map((p) => `<button class="exemplo" ${gravacaoDe(p)}>${palavraCom(p)}${ICO.som}</button>`).join('')}</div>`, botao('Continuar', 'avancar', 'forte'), 'centro');
  },
  treino() {
    const { pares, soDesenho, rotulos } = A.aula.tom, c = A.tom[A.tomI], par = pares[c >> 1];
    A.q = { par, certa: c & 1, respondida: false };
    tela(`<h1 class="media">Qual tu ouviu?</h1>${botaoSom('ouvir-tom', 'Ouvir de novo', 'grande')}<p class="veredito" role="status"></p>
      <div class="tons">${par.map((p, k) => { const [txt, t] = p.sil[0]; return p.sil.length > 1 ? `<button class="tom" data-a="tom" data-k="${k}"><i class="par">${p.sil.map(([, x]) => `<i class="t${x}">${curva(x)}</i>`).join('')}</i><span>${p.sil.map(([, x]) => TONS[x].faz).join(', ')}</span></button>` : `<button class="tom t${t}" data-a="tom" data-k="${k}">${curva(t)}${soDesenho ? '' : `<b>${txt}</b>`}<span>${rotulos ? rotulos[k] : TONS[t].faz}</span></button>`; }).join('')}</div>${botao(`${ICO.som}Ouvir os dois lado a lado`, 'ouvir-dois', 'claro ouvir-dois')}`, '', 'centro treino');
    ouvirTomDaVez();
  },
  dialogo() {
    tela(`<h1 class="media">${A.aula.lugar || 'Diálogo'}</h1><div class="conversa"></div>`, `${botao(`${ICO.som}Ouvir de novo`, 'dialogo', 'claro')}${botao('Continuar', 'avancar', 'forte')}`);
    tocarLinhas(A.aula.dialogo);
  },
  papel({ nivel }) {
    tela(`<h1 class="media">${['Agora tu é o Dário', 'Só com a tradução', 'Agora sem nada'][nivel]}</h1><div class="conversa">${A.aula.dialogo.slice(0, A.linha).map((l) => balao(l)).join('')}</div>`, '');
    vezNoPapel();
  },
  serie() {
    tela(`<h1 class="media">Conta 5 repetições</h1><div class="ritmo"><b>&nbsp;</b></div><div class="pontos">${A.aula.serie.map(() => '<i></i>').join('')}</div>`, botao('Começar a série', 'serie', 'forte'), 'centro');
  },
  rodada({ x }) {
    const l = A.aula.apresentacao, nivel = x.nivel;
    A.q = { blob: null, antes: vozesGuardadas.find((v) => v.id !== `${A.aula.n}|${iso()}`) };
    const linhas = nivel === 3 ? `<div class="mic">${ICO.mic}</div>` : `<div class="roteiro">${l.map((y) => `<button class="fala-linha" data-a="frase" data-f="${y.id}">${nivel < 2 ? `<b>${colorido(y)}</b>` : `<b>${y.pt}</b>`}${nivel === 0 ? `<span>${y.pt}</span>` : ''}</button>`).join('')}</div>`;
    tela(`<h1 class="media">${['Fala tudo em voz alta', 'Lendo o pinyin', 'Vendo só o português', 'Sem nada'][nivel]}</h1>${linhas}<p class="tempo" role="timer"></p>`, '', nivel === 3 ? 'centro' : '');
    peDaRodada();
  },
  revisao() {
    if (!A.rev?.length) return avancar();
    const f = frase(A.rev[0]);
    A.q = { f };
    tela(`<h1 class="media">${A.passos[A.i].t === 'dificeis' ? 'Os que mais erro' : 'Revisão'}</h1><button class="card" data-a="virar" aria-live="polite"><span class="frente"><b>${f.pt}</b></span><span class="verso">${pinyin(f)}<span class="traducao">${f.pt}</span><span class="hanzi" lang="zh-CN">${f.h}</span></span></button>`, botao('Virar', 'virar', 'forte'), 'revisao');
  },
};

/* ---------- Prática ---------- */
const opcoes = (html, cls = '') => `<div class="opcoes ${cls}" role="group">${html}</div>`;
const conferirBtn = (ligado) => botao('Conferir', 'conferir', 'forte', ligado ? '' : 'disabled');
const pecasDe = (f) => (f.w.length > 1 ? f.w : f.w[0].sil.map(([s]) => palavra(s)));
const minuscula = (x) => (x.nome ? x : { ...x, sil: x.sil.map(([s, t]) => [s.toLowerCase(), t]) });
const TELA_EX = {
  ouvir(x) {
    const op = baguncar(x.op), curtas = op.every((id) => frase(id).pt.length < 3);
    tela(`<h1 class="media">O que tu ouviu?</h1>${doisSons(x.f)}${opcoes(op.map((id) => `<button class="opcao" data-a="opcao" data-v="${id}">${maiuscula(frase(id).pt)}</button>`).join(''), curtas ? 'numeros-op' : '')}`, conferirBtn(), 'exercicio');
    ouvirFrase(x.f, false, $('.dois-sons .btn'));
  },
  audio(x) {
    tela(`<h1 class="media">Qual som é "${frase(x.f).pt}"?</h1>${opcoes(baguncar(x.op).map((id, i) => `<button class="opcao de-som" data-a="opcao" data-v="${id}" data-toca="1" aria-label="Som ${i + 1}">${ICO.som}<span class="ondas" aria-hidden="true">${[10, 18, 26, 16, 22, 12, 20, 14, 8].map((h) => `<i style="height:${h}px"></i>`).join('')}</span><span class="revela"></span></button>`).join(''))}`, conferirBtn(), 'exercicio so-som');
  },
  montar(x) {
    const f = frase(x.f), certas = pecasDe(f).map(minuscula);
    if (x.emPt) setTimeout(() => { if (A?.q?.x === x && !A.q.montada.length) falarPt(f.pt); }, 250);
    A.q.certas = certas; A.q.op = baguncar([...certas, ...x.mais.map((p) => palavra(p))]);
    tela(`<h1 class="media">Monta "${f.pt}"</h1>${x.emPt ? `<div class="em-pt">${botaoSom('falar-pt', 'Ouvir em português')}</div>` : ''}<div class="montagem" aria-live="polite"></div><div class="pecas ${A.q.op.length === 4 && certas.length < 4 ? 'duas' : ''}">${A.q.op.map((p, i) => `<button class="peca ${semPonto(p).length > 7 ? 'comprida' : ''}" data-a="peca" data-i="${i}">${palavraCom(p)}</button>`).join('')}</div>`, conferirBtn(), `exercicio ${A.q.op.length > 4 ? 'muitas' : ''}`);
    desenharMontagem();
  },
  falta(x) {
    const f = frase(x.f), certa = palavra(x.certa).k;
    tela(`<h1 class="media">Completa "${f.pt}"</h1><p class="com-falta" lang="zh-Latn-pinyin">${f.w.map((p) => (p.k === certa ? `<span class="lacuna-palavra" id="lacuna">&nbsp;</span>${p.pont}` : colorirPalavra(p) + p.pont)).join(' ')}</p>${opcoes(baguncar(x.op).map((p) => { const w = palavra(p); return `<button class="opcao" data-a="opcao" data-v="${w.k}" data-s="${gravacoesDe([w])}"><span>${colorirPalavra(w)}</span></button>`; }).join(''))}`, conferirBtn(), 'exercicio');
  },
  dialogo(x) {
    const d = A.aula.dialogo, l = d[x.linha], antes = d[x.linha - 1];
    tela(`<h1 class="media">O que o ${l.q} ${antes ? 'responde' : 'fala'}?</h1><div class="conversa curta">${antes ? balao(antes) : ''}<div class="balao eu vazio"><p class="quem">${l.q}</p><p class="bpy" id="lacuna">&nbsp;</p>${antes ? '' : `<p class="bpt">${l.pt}</p>`}</div></div>
      ${opcoes(baguncar(x.op).map((id) => `<button class="opcao de-fala" data-a="opcao" data-v="${id}" data-toca="1" data-lacuna="1"><span>${colorido(frase(id))}</span></button>`).join(''))}`, conferirBtn(), 'exercicio');
  },
  som(x) {
    tela(`<h1 class="media">Qual tu ouviu?</h1>${botaoSom('som-do-ex', 'Ouvir de novo', 'grande')}${opcoes(baguncar(x.op).map((p) => { const w = palavra(p); return `<button class="opcao de-silaba" data-a="opcao" data-v="${w.k}"><span class="t${w.sil[0][1]}">${w.sil[0][0]}</span></button>`; }).join(''), 'numeros-op')}`, conferirBtn(), 'exercicio de-ouvido');
    tocarBotao($('.som.grande'), () => tocarGravacao(gravacoesDe([palavra(x.p)])));
  },
  situacao(x) {
    tela(`<h1 class="media">${x.texto}<br>O que tu diz?</h1>${opcoes(baguncar(x.op).map((id) => `<button class="opcao de-fala" data-a="opcao" data-v="${id}" data-toca="1"><span>${colorido(frase(id))}</span></button>`).join(''))}`, conferirBtn(), 'exercicio de-situacao');
  },
  preco(x) {
    tela(`<h1 class="media">Quanto custa?</h1><div class="caixa">${botaoSom('ouvir-preco', 'Ouvir de novo', '')}<p class="visor" aria-live="polite">&nbsp;</p></div><div class="teclado">${[1, 2, 3, 4, 5, 6, 7, 8, 9, 'x', 0].map((n) => `<button class="tecla" data-a="tecla" data-v="${n}" ${n === 'x' ? 'aria-label="Apagar"' : ''}>${n === 'x' ? ICO.volta : n}</button>`).join('')}</div>`, conferirBtn(), 'exercicio de-preco');
    ouvirFrase(x.f, false, $('.caixa .som'));
  },
  ordem(x) {
    tela(`<h1 class="media">Põe na ordem</h1>${opcoes(baguncar(x.lista).map((id) => { const f = frase(id); return `<button class="opcao de-ordem" data-a="ordenar" data-v="${id}"><span class="vez-n"></span><span><b>${colorido(f)}</b><small>${f.pt}</small></span></button>`; }).join(''))}`, conferirBtn(), 'exercicio');
  },
};
function desenharMontagem() {
  const { certas, op, montada, respondida } = A.q, vagas = certas.length;
  $('.montagem').innerHTML = Array.from({ length: vagas }, (_, i) => (montada[i] !== undefined ? `<button class="peca posta ${semPonto(op[montada[i]]).length > 7 ? 'comprida' : ''}" data-a="tirar-peca" data-i="${i}" ${respondida ? 'disabled' : ''}>${palavraCom(op[montada[i]])}</button>` : '<span class="vaga"></span>')).join('');
  for (const b of document.querySelectorAll('.pecas .peca')) b.disabled = montada.includes(+b.dataset.i) || montada.length >= vagas || respondida;
  if (!respondida) pe_(conferirBtn(montada.length === vagas));
}
function ordenar(b) {
  const q = A.q, id = b.dataset.v;
  if (q.respondida) return ouvirFrase(id, false, b);
  if (q.montada.includes(id)) q.montada = q.montada.filter((x) => x !== id); else { q.montada.push(id); ouvirFrase(id, false, b); }
  numerar(q.montada);
  pe_(conferirBtn(q.montada.length === q.x.lista.length));
}
function numerar(lista) { for (const o of document.querySelectorAll('.de-ordem')) { const i = lista.indexOf(o.dataset.v); o.setAttribute('aria-pressed', i >= 0); o.querySelector('.vez-n').textContent = i < 0 ? '' : i + 1; } }
function escolherOpcao(b) {
  const q = A.q, { v, toca, s, lacuna } = b.dataset, soar = () => { if (toca) ouvirFrase(v, false, b); else if (s) tocarBotao(b, () => tocarGravacao(s)); };
  if (q.respondida) return soar();
  q.sel = v;
  for (const o of document.querySelectorAll('.opcao')) o.setAttribute('aria-pressed', o === b);
  if (lacuna) $('#lacuna').innerHTML = colorido(frase(v)); else if (s) $('#lacuna').innerHTML = b.innerHTML;
  soar();
  pe_(conferirBtn(true));
}
// Uma linha com a diferença entre o que ele escolheu e a resposta. Só usa os significados das aulas.
const significa = (k, txt) => (k === 'ma0' ? `${maiuscula(txt)} ${GLOSSARIO[k]}.` : `${maiuscula(txt)} é "${GLOSSARIO[k]}".`);
function diferenca(q) {
  const x = q.x, certa = x.f && frase(x.f);
  if (x.t === 'som') return x.dica;
  if (x.t === 'preco') return certa.pt;
  if (x.t === 'falta') {
    const c = palavra(x.certa), o = palavra(x.op.find((p) => palavra(p).k === q.sel));
    return GLOSSARIO[c.k] && GLOSSARIO[o.k] ? `${significa(o.k, semPonto(o))} ${significa(c.k, semPonto(c))}` : `Aqui vai ${semPonto(c)}.`;
  }
  if (x.t === 'montar' || x.t === 'ordem') {
    const nome = x.t === 'ordem' ? (id) => `"${frase(id).pt.replace(/\.$/, '')}"` : (p) => semPonto(p), certas = q.certas || x.lista, postas = q.certas ? q.montada.map((i) => q.op[i]) : q.montada, igual = (a, b) => (q.certas ? a.k === b.k : a === b);
    const sobra = q.certas && postas.find((p) => !certas.some((c) => c.k === p.k)), faltou = sobra && certas.find((c) => !postas.some((p) => p.k === c.k));
    if (sobra && GLOSSARIO[sobra.k] && GLOSSARIO[faltou.k]) return `${significa(sobra.k, semPonto(sobra))} ${significa(faltou.k, semPonto(faltou))}`;
    const i = certas.findIndex((c, k) => !igual(c, postas[k]));
    return i ? `Depois de ${nome(certas[i - 1])} vem ${nome(certas[i])}.` : `Primeiro ${nome(certas[0])}, depois ${nome(certas[1])}.`;
  }
  const outra = frase(q.sel);
  return outra.linha || certa.linha ? `Esse é "${outra.pt}" O certo é "${certa.pt}"`.replace(/([^.!?])" O/, '$1". O') : `${maiuscula(escrito(outra))} é "${outra.pt}". ${maiuscula(escrito(certa))} é "${certa.pt}".`;
}
async function conferirResposta() {
  const q = A.q, x = q?.x;
  if (!x || q.respondida) return;
  q.respondida = true;
  const certa = x.f && frase(x.f), resposta = x.t === 'falta' ? palavra(x.certa).k : x.t === 'som' ? palavra(x.p).k : x.f;
  ultimosTipos.push(x.t);
  const acertou = x.t === 'montar' ? q.montada.map((i) => q.op[i].k).join() === q.certas.map((p) => p.k).join() : x.t === 'ordem' ? q.montada.join() === x.lista.join() : x.t === 'preco' ? +q.sel === x.valor : q.sel === resposta;
  for (const o of document.querySelectorAll('.opcao')) {
    if (x.t === 'ordem') { o.classList.add(x.lista.indexOf(o.dataset.v) === q.montada.indexOf(o.dataset.v) ? 'certa' : 'outra'); continue; }
    if (o.dataset.v === resposta) o.classList.add('certa'); else if (o.dataset.v === q.sel) o.classList.add('outra');
    const r = o.querySelector('.revela'); if (r) r.innerHTML = colorido(frase(o.dataset.v));
    if (!o.dataset.toca && !o.dataset.s) o.disabled = true;
  }
  if (x.t === 'ordem') numerar(x.lista);
  if (x.t === 'montar') { desenharMontagem(); $('.montagem').classList.add(acertou ? 'certa' : 'outra'); }
  if (x.t === 'dialogo' && !acertou) $('#lacuna').innerHTML = colorido(certa);
  if (x.t === 'falta' && !acertou) $('#lacuna').innerHTML = colorirPalavra(palavra(x.certa));
  // conta só a primeira tentativa de cada exercício; o que errou volta no fim
  const id = A.fila.shift();
  if (!acertou) { A.fila.push(id); if (!A.erradas.includes(id)) A.erradas.push(id); } else if (!A.erradas.includes(id)) A.certas++;
  guardarAndamento();
  moverBarra();
  tocarEfeito(acertou ? 'certo' : 'erro');
  const titulo = acertou ? `${ICO.ok}Isso!` : x.t === 'ordem' ? 'A ordem é esta' : x.t === 'som' ? `<span>É <b class="t${palavra(x.p).sil[0][1]}">${x.p}</b></span>` : `<span>É ${colorido(certa)}</span>`;
  const texto = !acertou ? esc(diferenca(q)) : !certa ? '' : certa.linha ? esc(certa.pt) : `${maiuscula(escrito(certa))} é "${certa.pt}".`;
  pe_(`<div class="retorno" role="status"><p class="r-titulo ${titulo.length > 260 ? 'comprido' : ''}">${titulo}</p>${texto ? `<p>${texto}</p>` : ''}</div>${botao('Continuar', 'avancar-pratica', 'forte')}`, acertou ? 'certo' : 'quase');
  if (certa && await espera(450) && A?.q === q) tocarFrase(x.f);
}
function avancarPratica() { pararSom(); if (A.fila.length && passouDaMetade()) return; if (A.fila.length) TELA_PASSO.pratica(); else avancar(); }

/* ---------- Tons ---------- */
async function mostrarTom() { // 3 vezes, com o desenho traçado junto
  const som = gravacoesDe([A.passos[A.i].p]), pts = document.querySelectorAll('.pontos i');
  pts.forEach((i) => i.classList.remove('feito'));
  for (let k = 0; k < 3; k++) {
    if (!(await tocarGravacao(som, { aoTocar: (d) => { tracarEm($('.quadro'), d); pts[k]?.classList.add('feito'); } }))) return;
    if (!(await espera(550))) return;
  }
}
async function mostrarQuatro() { // os quatro lado a lado, 3 voltas
  const bs = [...document.querySelectorAll('.tom')], pts = document.querySelectorAll('.pontos i');
  pts.forEach((i) => i.classList.remove('feito'));
  for (let k = 0; k < 3; k++) {
    pts[k].classList.add('feito');
    for (const b of bs) if (!(await tocarBotao(b, () => tocarGravacao(b.dataset.s, { aoTocar: (d) => tracarEm(b, d) }))) || !(await espera(350))) return;
  }
}
const somDoPar = (k) => gravacoesDe([A.q.par[k]]);
const ouvirTomDaVez = () => tocarBotao($('.som.grande'), () => tocarGravacao(somDoPar(A.q.certa)));
async function escolherTom(k) {
  const q = A.q, bs = [...document.querySelectorAll('.tom')];
  const tocarUm = (i) => tocarBotao(bs[i], () => tocarGravacao(somDoPar(i), { aoTocar: (d) => tracarEm(bs[i], d) }));
  if (q.respondida) return tocarUm(k); // depois de responder, cada botão toca o seu
  q.respondida = true;
  const acertou = k === q.certa, duas = q.par[0].sil.length > 1, ouve = (i) => q.par[i].sil.map(([, t]) => TONS[t].ouve).join(' e depois '), semana = `${segundaDe(iso())}|${APARELHO}`;
  const o = (D.ouvido[semana] ??= [0, 0]); o[1]++; if (acertou) o[0]++;
  bs[q.certa].classList.add('certa'); if (!acertou) bs[k].classList.add('outra');
  const v = $('.veredito');
  v.innerHTML = duas ? `${acertou ? 'Isso!' : 'É'} ${colorirPalavra(q.par[q.certa])}${acertou ? '' : `. ${maiuscula(ouve(q.certa))}.`}` : acertou ? 'Isso!' : `Esse ${ouve(q.certa)}, o outro ${ouve(1 - q.certa)}.`;
  v.classList.add('ver');
  if (acertou && A.certasTom !== undefined) A.certasTom++;
  A.tomI++;
  const ultima = A.tomI >= A.tom.length;
  if (ultima) { A.tomI = A.tom.length - 1; } // se sair agora, volta na última pergunta
  guardarAndamento();
  pe_(botao('Continuar', ultima ? 'avancar' : 'proximo-tom', 'forte'));
  moverBarra();
  tocarEfeito(acertou ? 'certo' : 'erro');
  if (acertou) return;
  if (!(await espera(500))) return;
  if (!(await tocarUm(q.certa)) || !(await espera(350))) return;
  await tocarUm(1 - q.certa);
}

/* ---------- Diálogo ---------- */
// nivel 0: tudo · 1: só a tradução · 2: nada
function balao(l, cls = '', nivel = 0) {
  const dentro = nivel === 0 ? `<span class="bpy">${colorido(l)}</span><span class="bpt">${l.pt} ${l.rapida ? '' : `<span class="bh" lang="zh-CN">${l.h}</span>`}</span>` : nivel === 1 ? `<span class="bpy pt">${l.pt}</span>` : '<span class="bpy">…</span>';
  return `<button class="balao ${l.q === 'Dário' ? 'eu' : ''} ${cls}" data-a="frase" data-f="${l.id}" ${nivel ? 'disabled' : ''}><span class="quem">${l.q}</span>${dentro}</button>${l.nota && !nivel ? `<p class="nota-fala">${l.nota}</p>` : ''}`;
}
function porBalao(l, cls, nivel) {
  const c = $('.conversa');
  c.insertAdjacentHTML('beforeend', balao(l, `novo ${cls || ''}`, nivel));
  const p = $('.palco'); p.scrollTo({ top: p.scrollHeight, behavior: 'smooth' });
  return [...c.querySelectorAll('.balao')].at(-1);
}
async function tocarLinhas(linhas, vezes = 1) {
  pararSom();
  if (!(await espera(250))) return;
  for (let v = 0; v < vezes; v++) {
    if (v && !(await espera(700))) return;
    $('.conversa').innerHTML = '';
    for (const l of linhas) {
      const b = porBalao(l);
      if (!(await tocarBotao(b, () => tocarFrase(l.id))) || !(await espera(450))) return;
    }
  }
}
async function vezNoPapel() {
  const d = A.aula.dialogo, nivel = A.passos[A.i].nivel;
  while (A && A.linha < d.length && d[A.linha].q !== 'Dário') {
    pe_(botao(JA_FALEI, 'falei', 'forte', 'disabled'));
    if (!(await espera(300))) return;
    const l = d[A.linha], b = porBalao(l);
    if (!(await tocarBotao(b, () => tocarFrase(l.id)))) return;
    A.linha++; guardarAndamento();
  }
  if (!A) return;
  if (A.linha >= d.length) return pe_(botao('Continuar', 'avancar', 'forte'));
  porBalao(d[A.linha], 'vez', nivel);
  pe_(botao(JA_FALEI, 'falei', 'forte'));
}
async function jaFalei() { // agora ele ouve a própria fala, para comparar
  const l = A.aula.dialogo[A.linha], b = $('.balao.vez');
  if (!b) return;
  b.outerHTML = balao(l);
  const novo = [...document.querySelectorAll('.balao')].at(-1);
  A.linha++; guardarAndamento();
  moverBarra();
  pe_(botao(JA_FALEI, 'falei', 'forte', 'disabled'));
  if (await tocarBotao(novo, () => tocarFrase(l.id))) vezNoPapel();
}

/* ---------- Série contada no ritmo (uma com a voz, uma só com a batida) ---------- */
let relogioSerie = null;
function pararSerie() { clearTimeout(relogioSerie); relogioSerie = null; }
function fazerSerie() {
  pararSerie(); pararSom();
  const ids = A.aula.serie, titulo = $('.palco h1'), meio = $('.ritmo'), pts = document.querySelectorAll('.pontos i');
  pe_(botao('Continuar', 'avancar', 'forte', 'disabled'));
  let k = 0;
  const bater = () => {
    const volta = Math.floor(k / ids.length), i = k % ids.length;
    if (volta > 1) { titulo.textContent = 'Série feita'; return pe_(`${botao('De novo', 'serie', 'claro')}${botao('Continuar', 'avancar', 'forte')}`); }
    const f = frase(ids[i]);
    if (!i) { titulo.textContent = volta ? 'Agora só tu' : 'Junto com a voz'; pts.forEach((p) => p.classList.remove('feito')); }
    pts[i].classList.add('feito');
    meio.innerHTML = `<b>${volta ? f.pt : colorido(f)}</b>`;
    meio.classList.remove('bate'); void meio.offsetWidth; meio.classList.add('bate');
    if (volta) { tocarEfeito('batida'); navigator.vibrate?.(20); } else tocarFrase(f.id);
    k++;
    relogioSerie = setTimeout(bater, k % ids.length ? 1700 : 2600);
  };
  bater();
}

/* ---------- Falar tudo, gravando ---------- */
let relogioTempo = null;
function peDaRodada() {
  const { x } = A.passos[A.i], q = A.q;
  clearInterval(relogioTempo); $('.tempo').textContent = '';
  if (!x.gravar || !podeGravar()) return pe_(`${botao(`${ICO.som}Ouvir`, 'ouvir-rodada', 'claro')}${botao(JA_FALEI, 'avancar', 'forte')}`);
  if (gravador) {
    const inicio = Date.now(), contar = () => { const s = Math.floor((Date.now() - inicio) / 1000); $('.tempo').textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; if (s >= 180) acabarGravacao(); };
    contar(); relogioTempo = setInterval(contar, 500);
    return pe_(botao('Parar', 'parar-gravacao', 'forte'), 'gravando');
  }
  if (q.blob) return pe_(`${q.antes ? botao(`${ICO.som}Comparar com a de ${dataBR(q.antes.id.split('|')[1]).slice(0, 5)}`, 'comparar-voz', 'claro') : ''}<div class="lado">${botao(`${ICO.som}Ouvir`, 'ouvir-gravacao', 'claro')}${botao('Gravar de novo', 'gravar', 'claro')}</div>${botao('Continuar', 'avancar', 'forte')}`);
  pe_(`${botao('Falar sem gravar', 'avancar', 'claro')}${botao(`${ICO.mic}Gravar`, 'gravar', 'forte')}`);
}
async function gravar() {
  const q = A.q;
  try { await comecarGravacao(); } catch (e) { return avisar(e.name === 'NotAllowedError' ? 'O microfone está bloqueado. Libera nas permissões do site e tenta de novo.' : 'Não consegui usar o microfone deste aparelho.'); }
  if (A?.q !== q) return pararGravacao(); // saiu enquanto o celular pedia a permissão
  peDaRodada();
}
async function acabarGravacao() {
  clearInterval(relogioTempo);
  const q = A.q, n = A.aula.n, blob = await pararGravacao();
  if (!blob) { if (A?.q === q) peDaRodada(); return avisar('A gravação saiu vazia. Tenta de novo.'); }
  try { await guardarVoz(n, blob); } catch (e) { avisar('Dá para ouvir agora, mas não consegui guardar.'); }
  if (A?.q !== q) return;
  q.blob = blob;
  peDaRodada();
  tocarBlob(blob);
}
async function ouvirRodada() {
  pararSom();
  for (const l of A.aula.apresentacao) if (!(await tocarFrase(l.id)) || !(await espera(350))) return;
}

/* ---------- Revisão: cards das aulas já feitas ---------- */
function virarCard() {
  if ($('.card').classList.contains('virado')) return ouvirFrase(A.q.f.id);
  $('.card').classList.add('virado');
  pe_(`<div class="lado">${botao('Ainda não', 'card', 'claro', 'data-v="0"')}${botao('Sabia', 'card', 'forte', 'data-v="1"')}</div>`);
  ouvirFrase(A.q.f.id);
}
function responderCard(sabia) {
  const id = A.rev.shift(), jaErrou = A.revErradas?.has(id);
  if (!jaErrou) anotarRevisao(id, sabia); // a segunda chance é só treino
  if (!sabia && !jaErrou) { (A.revErradas ??= new Set()).add(id); A.rev.push(id); }
  pararSom(); guardarAndamento();
  if (A.rev.length) mostrarPasso(); else avancar();
}

/* ---------- Fim ---------- */
function terminarAula() {
  const n = A.aula.k, t = A.aula.exercicios.length, livro = A.aula.base ? D.partes : D.aulas, antes = livro[n], cards = antes ? 0 : BARALHO.filter((x) => x.parte === n).length;
  livro[n] = { c: Math.max(A.certas, antes ? Math.round((antes.c / antes.t) * t) : 0), t, d: iso(), v: (antes?.v || 0) + 1 };
  D.dias[iso()] = 1;
  meuDia().a = 1;
  delete D.andamento[n];
  salvar();
  const l = frasesSabidas().reverse(), dias = streak(), falta = A.certas / t < META && !passou(n), ultima = n === PARTES.at(-1).k, depois = PARTES[PARTES.indexOf(A.aula) + 1];
  tela(`<div class="selo">${ICO.ok}</div><h1>Aula ${A.aula.n}${A.aula.base ? ', parte 2,' : A.aula.p2 ? ', parte 1,' : ''} feita</h1>
    <div class="numeros"><div><b>${A.certas} de ${t}</b><span>na prática</span></div><div><b>${dias}</b><span>${dias === 1 ? 'dia seguido' : 'dias seguidos'}</span></div></div>
    ${falta && !ultima ? `<p class="texto suave">A ${depois.base ? 'parte 2' : `aula ${depois.n}`} abre com ${Math.ceil(META * t)} de ${t}.</p>` : ''}${cards ? `<p class="texto">${cards} cards novos no teu baralho.</p>` : ''}
    <h2 class="sei">Tu já sabe falar ${l.length} frases</h2>
    <div class="lista-frases">${l.map((f) => `<button class="linha-frase" data-a="frase" data-f="${f.id}"><b>${colorido(f)}</b><span>${f.pt}</span>${ICO.som}</button>`).join('')}</div>`,
  falta ? `${botao('Agora não', 'sair-aula', 'claro')}${botao('Refazer a prática', 'refazer-pratica', 'forte')}` : `${ultima ? botao('Conversar com o Claude', 'claude', 'claro') : ''}${botao('Concluir', 'sair-aula', 'forte')}`, 'final');
  tocarEfeito('certo');
}
function refazerPratica() {
  A.i = A.passos.findIndex((p) => p.t === 'pratica'); A.fila = A.aula.exercicios.map((_, i) => i); A.certas = 0; A.erradas = [];
  A.soPratica = true; // refez só a prática: ao acabar, vai direto para o fim
  mostrarPasso();
}
// Conversa com o Claude: a cena da última aula e só o que ele já aprendeu
function textoClaude(min) {
  const a = AULAS.filter((x) => feita(x.k) && x.fim).at(-1), sei = itensLiberados().map(item).filter((f) => !f.meu).map((f) => `${f.h.replace(/[？。！]/g, '')} (${escrito(f).replace(/[.,!?]/g, '')})`);
  return `Sou iniciante em mandarim. Converse comigo por voz durante uns ${min} minutos, com frases curtas e devagar.\nA cena, em que "tu" sou eu: ${a.cena}\nUse só o que eu já aprendi: ${[...new Set(sei)].join(', ')}.\nSe eu errar, repita minha frase do jeito certo e continue. No fim, me diga em português o que eu mais errei.`;
}
const conversarComClaude = () => abrirDialogo(`<h2>Conversa com o Claude</h2><p>${AULAS.filter((x) => feita(x.k) && x.fim).at(-1).cena.replace(/^./, (c) => c.toUpperCase())}</p><button class="btn forte" data-a="copiar-claude" data-v="10">Copiar para 10 min</button><button class="btn forte" data-a="copiar-claude" data-v="20">Copiar para 20 min</button><button class="btn claro" data-r="">Agora não</button>`);
async function copiarParaClaude(min) {
  const t = textoClaude(min);
  try { await navigator.clipboard.writeText(t); $('#dialogo').close(); avisar('Texto copiado. Abre o Claude e cola lá.'); } catch (e) { $('#dialogo').close(); setTimeout(() => abrirDialogo(`<h2>Copia este texto</h2><p class="copiar">${esc(t)}</p><button class="btn forte" data-r="">Pronto</button>`), 50); }
}

const ACOES_AULA = {
  avancar: () => { if (A.soPratica) { A.soPratica = false; A.i = A.passos.length - 2; } avancar(); },
  'sair-aula': sairDaAula,
  frase: (d, b) => ouvirFrase(d.f, !!d.lento, b),
  gravacao: (d, b) => tocarBotao(b, () => tocarGravacao(d.s, { aoTocar: (x) => b.querySelectorAll('.curva').forEach((c) => tracar(c, x)) })),
  opcao: (d, b) => escolherOpcao(b),
  ordenar: (d, b) => ordenar(b),
  peca: (d) => { A.q.montada.push(+d.i); desenharMontagem(); const s = gravacoesDe([A.q.op[d.i]]); if (s) tocarGravacao(s); },
  'tirar-peca': (d) => { A.q.montada.splice(+d.i, 1); desenharMontagem(); },
  conferir: conferirResposta,
  'avancar-pratica': () => { if (!A.fila.length && A.soPratica) { A.soPratica = false; A.i = A.passos.length - 2; avancar(); } else avancarPratica(); },
  'mostrar-tom': () => { pararSom(); mostrarTom(); },
  'quatro-tons': () => { pararSom(); mostrarQuatro(); },
  'ouvir-tom': ouvirTomDaVez,
  tom: (d) => escolherTom(+d.k),
  'proximo-tom': () => { pararSom(); TELA_PASSO.treino(); },
  dialogo: () => tocarLinhas(A.aula.dialogo),
  escutar: () => tocarLinhas(A.aula.apresentacao.map((l) => ({ ...l, q: 'Dário' }))),
  falei: jaFalei,
  serie: fazerSerie,
  gravar,
  'parar-gravacao': acabarGravacao,
  'ouvir-gravacao': (d, b) => tocarBotao(b, () => tocarBlob(A.q.blob)),
  'ouvir-rodada': (d, b) => tocarBotao(b, ouvirRodada),
  virar: virarCard,
  card: (d) => responderCard(d.v === '1'),
  'refazer-pratica': refazerPratica,
  claude: () => conversarComClaude(),
  'copiar-claude': (d) => copiarParaClaude(d.v),
  'ouvir-preco': (d, b) => ouvirFrase(A.q.x.f, false, b),
  tecla: (d) => {
    const q = A.q;
    if (q.respondida) return;
    q.sel = d.v === 'x' ? (q.sel || '').slice(0, -1) : `${q.sel || ''}${d.v}`.slice(0, 3);
    $('.visor').textContent = q.sel || '\u00a0';
    pe_(conferirBtn(!!q.sel));
  },
  'comparar-voz': async (d, b) => { // primeiro a gravação antiga, depois a de agora
    const { antes, blob } = A.q, t = $('.tempo');
    t.textContent = 'Antes';
    if (!(await tocarBotao(b, () => tocarBlob(new Blob([antes.som], { type: antes.tipo })))) || !(await espera(300))) return;
    t.textContent = 'Agora';
    if (await tocarBotao(b, () => tocarBlob(blob))) t.textContent = '';
  },
};

/* ============================================================
   PARTE 2, "A BOCA" E SESSÕES SOLTAS (cards, tons, shadowing)
   ============================================================ */
function abrirSessao(passos, extra) {
  liberarSom();
  A = { sessao: true, aula: { n: 0 }, passos, i: 0, fila: [], tomI: 0, linha: 0, q: null, ...extra };
  if (!history.state?.aula) history.pushState({ aula: 'sessao' }, '');
  document.body.classList.add('em-aula');
  mostrarPasso();
}
// Desenhos da boca. De perfil, virada para a esquerda: muda a língua (caminho), a ponta marcada e o ar.
const LINGUAS = {
  xj: ['M112 140q-4-14 10-24 34-52 82-50 62 4 80 66l2 74H170q-46-18-58-66z', 115, 134], // atrás dos dentes de baixo
  sh: ['M150 176q-30-34-26-84 2-22 16-24 14 0 22 16 14 20 44 18 64-2 78 44l2 60H190q-26-6-40-30z', 139, 78], // para cima, sem encostar
  s: ['M108 122q4-16 26-18 26-6 56-4 78 2 94 46l2 60H170q-50-20-62-84z', 114, 116], // atrás dos dentes, no meio
  n: ['M108 84q6-12 22-4 20 16 66 18 74 4 88 48l2 60H180q-60-20-72-122z', 114, 84], // toca atrás dos dentes de cima
  ng: ['M116 150q10-20 40-30 30-10 44-44 12-28 40-26 36 6 44 58l2 98H180q-50-10-64-56z', 236, 56], // o fundo sobe
};
const AR = '<path class="b-ar" d="M236 64Q160 34 122 92q-10 12-34 16H22m13-11-13 11 13 11"/>', AR_FORTE = '<path class="b-ar forte" d="M42 78 10 66M46 104H2M42 130 10 142"/>';
const perfil = (l, ar = '') => { const [d, x, y] = LINGUAS[l]; return `<path class="b-pele" d="M78 14Q56 40 50 62q-4 12 12 14 14 2 26-6l6-12q14-14 58-18 92-6 120 44 14 26 12 60h42V14zM62 128q-16 2-14 16 2 10 16 12-4 22 14 38 10 10 34 12h214v-62h-36z"/><path class="b-lingua" d="${d}"/><path class="b-dente" d="M90 66h15l-3 28q-5 6-9 0zM92 154h16l-2-27q-6-6-11 0z"/>${ar}<circle class="b-ponta" cx="${x}" cy="${y}" r="15"/>`; };
const desenhoBoca = (rotulo, dentro, h = 210) => `<svg class="cena boca" viewBox="0 0 340 ${h}" role="img" aria-label="${rotulo}">${dentro}</svg>`;
const letraBoca = (x, y, t) => `<text class="b-letra" x="${x}" y="${y}">${t}</text>`;
const lado = (l, x, escala, txt) => `<g transform="translate(${x} 8) scale(${escala})">${perfil(l)}</g>${letraBoca(x + 180 * escala, 8 + 210 * escala + 32, txt)}`;
// Boca de frente: larga no "i", aberta no "a", redonda no "o", fechadinha no "u"
const ABERTURA = { i: [37, 14], a: [36, 36], o: [28, 29], u: [18, 18], ü: [18, 18] };
const deFrente = (letras) => letras.map((v, k) => { const x = (340 / letras.length) * (k + 0.5), [a, b] = ABERTURA[v]; return `<ellipse class="b-lingua" cx="${x}" cy="62" rx="${a}" ry="${b}"/><ellipse class="b-dentro" cx="${x}" cy="62" rx="${a - 10}" ry="${Math.max(4, b - 10)}"/>${letraBoca(x, 142, v)}${k ? `<path class="b-seta" d="m${x - 170 / letras.length - 5} 52 10 10-10 10"/>` : ''}`; }).join('');
const labios = (x, ar) => `<g transform="translate(${x + 44} 34) scale(.36)">${perfil('s', '').replace(/<circle.*$/, '')}</g><path class="c-pele" d="M${x + 14} 62q7-7 12 0v64q-1 14-13 14T${x} 126V98q0-7 6-7 5 0 5 7V68q0-4 3-6z"/>${ar ? `<path class="b-ar forte" d="M${x + 58} 64 ${x + 36} 58M${x + 58} 76H${x + 34}M${x + 58} 88 ${x + 36} 94"/>` : ''}`;
const BOCAS = {
  xj: desenhoBoca('Boca de perfil: a ponta da língua encosta atrás dos dentes de baixo', perfil('xj', AR)),
  sh: desenhoBoca('Boca de perfil: a ponta da língua sobe para o céu da boca, sem encostar', perfil('sh')),
  q: desenhoBoca('Boca de perfil: a língua fica como no J, e sai um sopro forte', perfil('xj', AR_FORTE)),
  sopro: desenhoBoca('Duas bocas com a mão na frente: em uma não sai ar, na outra sai um sopro forte', labios(4, false) + labios(178, true), 150),
  iau: desenhoBoca('A boca vai do i ao a e fecha no o, sem parar', deFrente(['i', 'a', 'o']), 156),
  iou: desenhoBoca('A boca vai do i ao o e fecha no u, sem parar', deFrente(['i', 'o', 'u']), 156),
  iu: desenhoBoca('A boca vai do i ao ü: só os lábios fecham', deFrente(['i', 'ü']), 156),
  tres: desenhoBoca('Três bocas: no S a ponta da língua fica no meio, no SH sobe, no X fica embaixo', lado('s', -4, 0.32, 'S') + lado('sh', 112, 0.32, 'SH') + lado('xj', 228, 0.32, 'X'), 116),
  nng: desenhoBoca('Duas bocas: no N a ponta da língua toca atrás dos dentes, no NG o fundo da língua sobe', lado('n', -6, 0.48, 'N') + lado('ng', 172, 0.48, 'NG'), 150),
};
Object.assign(TELA_PASSO, {
  boca() {
    const b = A.aula.boca;
    tela(`${BOCAS[b.desenho]}<p class="rotulo">A boca</p><h1 class="media">${b.titulo}</h1><p class="texto">${b.texto}</p>${b.sons.length ? `<div class="exemplos dois n${b.sons.length}">${b.sons.map((p) => exemploSom(p)).join('')}</div>` : ''}`, botao('Continuar', 'avancar', 'forte'), 'abertura');
  },
  'boca-palavra'() {
    const b = A.aula.boca, [c1, c2] = b.cabecas || ['Parece com', 'Não é'], nao = b.cabecas ? '' : 'nao';
    tela(`<h1 class="media">Na palavra</h1><div class="exemplos dois juntos n${b.palavras.length}">${b.palavras.map((p) => exemploSom(p)).join('')}</div>
      ${b.trio ? `<div class="compara trio">${b.trio.map(([p, t]) => exemploSom(p, t)).join('')}</div>` : `<div class="compara"><h2>${c1}</h2><h2>${c2}</h2>${b.compara.map((c) => exemploSom(c.e, c.eTxt) + exemploSom(c.nao, c.naoTxt, nao)).join('')}</div>`}`, botao('Continuar', 'avancar', 'forte'));
  },
  rever() {
    tela(`<h1 class="media">Ouve e repete</h1><div class="roteiro">${A.aula.base.frases.map((f) => `<button class="fala-linha" data-a="frase" data-f="${f.id}"><b>${colorido(f)}</b><span>${f.pt}</span></button>`).join('')}</div>`, `${botao(`${ICO.som}Ouvir de novo`, 'rever', 'claro')}${botao('Continuar', 'avancar', 'forte')}`);
    tocarRoteiro();
  },
  palavra({ f }) {
    tela(`${pinyin(f, 'toca')}<p class="traducao">${f.pt}</p><p class="hanzi" lang="zh-CN">${f.h}</p>${comoSeFala(f)}${doisSons(f.id)}`, botao(JA_FALEI, 'avancar', 'forte'), 'centro');
    ouvirFrase(f.id, false, $('.dois-sons .btn'));
  },
  exemplo({ f }) {
    tela(`<h1 class="media">${f.w.length < 3 ? `${maiuscula(f.w.map(semPonto).join(' '))}, na` : 'Na'} conversa</h1><div class="conversa"></div>`, `${botao(`${ICO.som}Ouvir de novo`, 'exemplo', 'claro')}${botao('Continuar', 'avancar', 'forte')}`);
    tocarLinhas(f.exemplo);
  },
  troca() {
    const { pecas, frase: molde } = A.aula.troca, [antes, depois] = molde.split('___').map((s) => (s.trim() ? colorido({ w: lerPinyin(s.trim()) }) : ''));
    A.q = { ouvidas: new Set() };
    tela(`<h1 class="media">Troca a peça</h1><p class="com-falta" lang="zh-Latn-pinyin">${antes ? `${antes} ` : ''}<span class="lacuna-palavra" id="lacuna">&nbsp;</span>${/^,/.test(molde.split('___')[1]) ? '' : ' '}${depois}</p><p class="traducao troca-pt">&nbsp;</p><div class="pecas ${pecas.length === 4 ? 'duas' : ''}">${pecas.map((f) => `<button class="peca ${f.x.map(semPonto).join(' ').length > 7 ? 'comprida' : ''}" data-a="trocar" data-f="${f.id}" aria-pressed="false"><span class="lado-peca">${f.x.map((y) => palavraCom(y, true)).join('')}</span></button>`).join('')}</div>`, botao('Continuar', 'avancar', 'forte', 'disabled'), 'exercicio');
  },
  'erro-comum'() {
    const e = A.aula.erroComum, grupo = (t, l, cls) => `<div class="grupo-erro ${cls}"><h2>${t}</h2><div class="conversa curta">${l.map((x) => balao(x)).join('')}</div></div>`;
    tela(`<h1 class="media">Erro comum</h1><p class="texto">${maiuscula(e.texto)}</p>${e.errado ? grupo('Errado', e.errado, 'ruim') : ''}${grupo('Certo', e.certo, 'boa')}`, botao('Continuar', 'avancar', 'forte'));
  },
  shadow({ linhas }) {
    A.linha = Math.min(A.linha, linhas.length - 1);
    const f = item(linhas[A.linha]);
    A.q = { f, blob: null };
    tela(`<p class="rotulo">Shadowing, ${A.linha + 1} de ${linhas.length}</p>${pinyin(f, 'toca')}<p class="traducao">${f.pt}</p>${doisSons(f.id)}<div class="junto">${botao('Falar junto', 'junto', 'claro')}</div><p class="tempo" role="status"></p>`, '', 'centro');
    peDoShadow();
    ouvirFrase(f.id, false, $('.dois-sons .btn'));
  },
  dificeis() { TELA_PASSO.revisao(); },
  cenas() {
    tela(`<h1 class="media">O que tu já sabe falar</h1><div class="cenas">${listaDeCenas()}</div>`, botao('Continuar', 'avancar', 'forte'));
  },
  'fim-sessao'() {
    A.aoFim?.(); salvar(); fecharDia();
    tela(`<div class="selo">${ICO.ok}</div><h1>${A.titulo}</h1>${A.certasTom !== undefined ? `<p class="texto"><b>${A.certasTom} de ${A.tom.length}</b> de primeira</p>` : ''}${A.sub ? `<p class="texto">${A.sub}</p>` : ''}`, botao('Continuar', 'sair-aula', 'forte'), 'final');
    tocarEfeito('certo');
  },
});
const exemploSom = (p, txt, cls = '') => `<button class="exemplo ${cls}" ${gravacaoDe(p)}><span class="lado-som">${p.w.map((x) => palavraCom(x)).join('')}</span>${txt ? `<span>${txt}</span>` : ''}${ICO.som}</button>`;
// O que ele já sabe, por cena: abre e mostra as frases daquela aula. A aula aberta conta.
const listaDeCenas = () => AULAS.filter((a) => a.fim && feita(a.k)).map((a) => `<details class="por-aula"><summary><b>${maiuscula(a.fim)}</b>${ICO.volta}</summary><div class="lista-frases">${[a, ...(a.p2 && feita(a.p2.k) ? [a.p2] : [])].flatMap((p) => p.frases).map((f) => `<button class="linha-frase" data-a="frase" data-f="${f.id}"><b>${colorido(f)}</b><span>${f.pt}</span>${ICO.som}</button>`).join('')}</div></details>`).join('');
async function tocarRoteiro() {
  pararSom();
  if (!(await espera(300))) return;
  for (const b of document.querySelectorAll('.roteiro .fala-linha')) if (!(await tocarBotao(b, () => tocarFrase(b.dataset.f))) || !(await espera(1600))) return; // a pausa é para repetir
}
function trocarPeca(b) {
  const f = item(b.dataset.f);
  for (const x of document.querySelectorAll('.pecas .peca')) x.setAttribute('aria-pressed', x === b);
  $('#lacuna').innerHTML = f.x.map((y) => colorirPalavra(y) + y.pont).join(' '); $('.troca-pt').textContent = f.pt;
  A.q.ouvidas.add(f.id);
  if (A.q.ouvidas.size > 1) pe_(botao('Continuar', 'avancar', 'forte'));
  ouvirFrase(f.id, false, b);
}
function peDoShadow() {
  $('.tempo').textContent = '';
  if (!podeGravar()) return pe_(botao(JA_FALEI, 'shadow-prox', 'forte'));
  if (gravador) { $('.tempo').textContent = 'Gravando'; return pe_(botao('Parar', 'shadow-parar', 'forte'), 'gravando'); }
  if (A.q.blob) return pe_(`<div class="lado">${botao(`${ICO.som}Comparar`, 'comparar', 'claro')}${botao('Gravar de novo', 'shadow-gravar', 'claro')}</div>${botao('Continuar', 'shadow-prox', 'forte')}`);
  pe_(`${botao('Seguir sem gravar', 'shadow-prox', 'claro')}${botao(`${ICO.mic}Gravar`, 'shadow-gravar', 'forte')}`);
}
async function falarJunto(b) { // uma batida para entrar no tempo, e a voz vem junto com a tua
  pararSom(); tocarEfeito('batida');
  if (await espera(550)) { tocarEfeito('batida'); if (await espera(550)) ouvirFrase(A.q.f.id, false, b); }
}
async function gravarShadow() {
  const q = A.q;
  try { await comecarGravacao(); } catch (e) { return avisar(e.name === 'NotAllowedError' ? 'O microfone está bloqueado. Libera nas permissões do site e tenta de novo.' : 'Não consegui usar o microfone deste aparelho.'); }
  if (A?.q !== q) return pararGravacao();
  peDoShadow();
}
async function pararShadow() {
  const q = A.q, blob = await pararGravacao();
  if (A?.q !== q) return;
  if (!blob) avisar('A gravação saiu vazia. Tenta de novo.');
  q.blob = blob; peDoShadow();
  if (blob) comparar();
}
async function comparar(b) { // primeiro a voz do app, depois a tua
  const { f, blob } = A.q, t = $('.tempo');
  t.textContent = 'A voz do app';
  if (!(await tocarFrase(f.id)) || !(await espera(300))) return;
  t.textContent = 'A tua voz';
  if (await tocarBotao(b, () => tocarBlob(blob))) t.textContent = '';
}
function proximaDoShadow() {
  pararSom();
  if (A.linha + 1 >= A.passos[A.i].linhas.length) return avancar();
  A.linha++; guardarAndamento(); mostrarPasso();
}
Object.assign(ACOES_AULA, {
  rever: tocarRoteiro,
  exemplo: () => tocarLinhas(A.passos[A.i].f.exemplo),
  trocar: (d, b) => trocarPeca(b),
  'falar-pt': (d, b) => tocarBotao(b, () => falarPt(frase(A.q.x.f).pt)),
  'ouvir-dois': async () => { pararSom(); for (const b of document.querySelectorAll('.tom')) if (!(await tocarBotao(b, () => tocarGravacao(somDoPar(+b.dataset.k), { aoTocar: (d) => tracarEm(b, d) }))) || !(await espera(350))) return; },
  'som-do-ex': (d, b) => tocarBotao(b, () => tocarGravacao(gravacoesDe([palavra(A.q.x.p)]))),
  junto: (d, b) => falarJunto(b),
  'shadow-gravar': gravarShadow,
  'shadow-parar': pararShadow,
  'shadow-prox': proximaDoShadow,
  comparar: (d, b) => comparar(b),
});
