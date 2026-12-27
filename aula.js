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
const silaba = ([txt, t]) => `<span class="sil t${t}">${curva(t)}<b>${txt}</b></span>`;
const pinyin = (f, cls = '') => `<p class="pinyin ${cls} ${f.junto ? 'junto' : ''}" lang="zh-Latn-pinyin">${f.s.map(silaba).join('')}</p>`;
const escrito = (f) => f.s.map((x) => x[0]).join(f.junto ? '' : ' ');
const maiuscula = (s) => s.charAt(0).toUpperCase() + s.slice(1);
const colorido = (f, fala) => f.s.map(([x, t], i) => `<span class="t${t}">${fala && !i ? maiuscula(x) : x}</span>`).join(f.junto ? "" : " ") + (fala ? "!" : ""); // pinyin em linha, com a cor de cada tom
const ICO = {
  som: '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.5v5h3.5L12 18.5v-13L7.500 9.5zM15.500 9a4.200 4.200 0 0 1 0 6M18 6.500a7.800 7.800 0 0 1 0 11"/></svg>',
  x: '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>',
  ok: '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.500l4.500 4.500L19 7.500"/></svg>',
  cadeado: '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><rect x="5.500" y="11" width="13" height="9" rx="2.500"/><path d="M8.500 11V8a3.500 3.500 0 0 1 7 0v3"/></svg>',
  fogo: '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3c.5 3.500 5.500 5.500 5.500 11a5.500 5.500 0 0 1-11 0c0-2.200 1-3.700 2.200-4.800.3 1.600 1 2.300 1.800 2.600C10 8.500 10.500 5.500 12 3z"/></svg>',
  ajustes: '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/></svg>',
  volta: '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M14.500 5.500L8 12l6.500 6.500"/></svg>',
};
const CENA_LOJA = `<svg class="cena" viewBox="0 0 340 210" aria-hidden="true">
  <path class="c-chao" d="M14 192H326"/><rect class="c-parede" x="52" y="62" width="236" height="130" rx="6"/>
  <rect class="c-vidro" x="72" y="104" width="116" height="60" rx="5"/><path class="c-linha" d="M72 164H188"/>
  <g class="c-garrafa"><path d="M88 163v-26q0-5 4-7v-7h8v7q4 2 4 7v26z"/><path d="M118 163v-26q0-5 4-7v-7h8v7q4 2 4 7v26z"/><path d="M148 163v-26q0-5 4-7v-7h8v7q4 2 4 7v26z"/></g>
  <path class="c-rotulo" d="M88 144h16v9H88zM118 144h16v9h-16zM148 144h16v9h-16z"/>
  <rect class="c-porta" x="212" y="104" width="54" height="88" rx="5"/><rect class="c-vidro" x="220" y="112" width="38" height="42" rx="3"/><circle class="c-macaneta" cx="256" cy="166" r="3"/>
  <path class="c-toldo" d="M44 50H296L306 84H34z"/><path class="c-faixa" d="M79 50h36l-3 34H72zM151 50h36l5 34h-44zM223 50h36l12 34h-41z"/>
  <path class="c-toldo" d="M34 84h38.900a19.400 14 0 0 1-38.900 0zM111.700 84h38.900a19.400 14 0 0 1-38.900 0zM189.400 84h38.900a19.400 14 0 0 1-38.900 0zM267 84h39a19.400 14 0 0 1-39 0z"/><path class="c-faixa" d="M72.900 84h38.800a19.400 14 0 0 1-38.800 0zM150.600 84h38.800a19.400 14 0 0 1-38.800 0zM228.300 84h38.700a19.400 14 0 0 1-38.700 0z"/>
  <g class="c-lanterna"><path class="c-linha" d="M200 98v8"/><ellipse cx="200" cy="117" rx="9" ry="11"/><path class="c-linha" d="M200 128v7"/></g></svg>`;

const botao = (txt, a, cls = '', extra = '') => `<button class="btn ${cls}" data-a="${a}" ${extra}>${txt}</button>`;
const botaoSom = (a, rotulo, cls = '', extra = '') => `<button class="som ${cls}" data-a="${a}" ${extra} aria-label="${rotulo}">${ICO.som}</button>`;
const doisSons = (id) => `<div class="dois-sons">${botao(`${ICO.som}normal`, 'frase', 'claro', `data-f="${id}"`)}${botao(`${ICO.som}devagar`, 'frase', 'claro', `data-f="${id}" data-lento="1"`)}</div>`;

/* ---------- Os passos ---------- */
function montarPassosDaAula(aula) {
  return [
    { t: 'abertura' },
    ...aula.frases.flatMap((f) => [{ t: 'ouvir', f }, { t: 'entender', f }, { t: 'falar', f }]),
    { t: 'pratica', peso: aula.exercicios.length },
    ...aula.tom.par.map((p) => ({ t: 'mostrar', p })),
    { t: 'na-aula' },
    { t: 'treino', peso: aula.tom.perguntas },
    { t: 'dialogo' },
    { t: 'papel', peso: aula.dialogo.length },
    { t: 'fim' },
  ];
}
const frase = (id) => A.aula.frases.find((f) => f.id === id);
const parte = (som) => A.aula.frases.flatMap((f) => f.partes).find((p) => p.som === som);
const baguncar = (l) => { const r = [...l]; for (let i = r.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [r[i], r[j]] = [r[j], r[i]]; } return r; };
function sequenciaDeTons(n) { // metade de cada, nunca três iguais seguidos
  for (;;) { const s = baguncar(Array.from({ length: n }, (_, i) => i % 2)); if (!s.some((x, i) => i > 1 && x === s[i - 1] && x === s[i - 2])) return s; }
}

function abrirAula(n, doComeco) {
  const aula = AULAS.find((a) => a.n === n), salvo = !doComeco && D.andamento[n];
  liberarSom();
  A = { aula, passos: montarPassosDaAula(aula), i: 0, fila: aula.exercicios.map((_, i) => i), certas: 0, erradas: [], tom: sequenciaDeTons(aula.tom.perguntas), tomI: 0, linha: 0, q: null };
  if (salvo) {
    A.i = Math.min(salvo.i, A.passos.length - 2);
    const boa = salvo.fila?.filter((x) => aula.exercicios[x]);
    if (boa) A.fila = boa;
    if (salvo.tom?.length === aula.tom.perguntas && salvo.tom.every((x) => aula.tom.par[x])) { A.tom = salvo.tom; A.tomI = Math.min(salvo.tomI, A.tom.length - 1); }
    A.erradas = salvo.erradas; A.certas = Math.min(salvo.certas, aula.exercicios.length); A.linha = Math.min(salvo.linha, aula.dialogo.length);
  }
  if (history.state?.aula !== n) history.pushState({ aula: n }, '');
  document.body.classList.add('em-aula');
  mostrarPasso();
}
function guardarAndamento() {
  D.andamento[A.aula.n] = { i: A.i, fila: A.fila, certas: A.certas, erradas: A.erradas, tom: A.tom, tomI: A.tomI, linha: A.linha };
  salvar();
}
function fecharAula() {
  pararSom();
  A = null;
  document.body.classList.remove('em-aula');
  desenhar(true);
}
const sairDaAula = () => { if (history.state?.aula) history.back(); else fecharAula(); }; // o "voltar" do Android passa pelo mesmo caminho

function fracao() {
  const peso = (p) => p.peso || 1, total = A.passos.slice(0, -1).reduce((s, p) => s + peso(p), 0), p = A.passos[A.i];
  let feito = A.passos.slice(0, A.i).reduce((s, x) => s + peso(x), 0);
  if (p.t === 'pratica') feito += A.aula.exercicios.length - new Set(A.fila).size;
  if (p.t === 'treino') feito += A.tomI;
  if (p.t === 'papel') feito += A.linha;
  return Math.min(1, feito / total);
}
function tela(meio, pe, cls = '') {
  const app = $('#app');
  if (!app.querySelector('.aula')) app.innerHTML = `<div class="aula"><header class="aula-topo"><button class="so-ico" data-a="sair-aula" aria-label="Sair da aula">${ICO.x}</button><div class="progresso" role="progressbar" aria-label="Progresso da aula" aria-valuemin="0" aria-valuemax="100"><i></i></div></header><main class="palco"></main><footer class="pe"></footer></div>`;
  const p = app.querySelector('.palco'), v = Math.round(100 * fracao());
  app.querySelector('.progresso').setAttribute('aria-valuenow', v);
  app.querySelector('.progresso i').style.transform = `scaleX(${v / 100})`;
  p.className = `palco ${cls}`;
  p.innerHTML = `<div class="entra">${meio}</div>`;
  p.scrollTop = 0;
  pe_(pe);
}
function pe_(html, cls = '') { const p = $('.pe'); p.className = `pe ${cls}`; p.innerHTML = html; }
function avancar() {
  pararSom();
  A.i++; A.q = null;
  if (A.passos[A.i].t === 'fim') return terminarAula();
  guardarAndamento();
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

const TELA_PASSO = {
  abertura() {
    const a = A.aula;
    tela(`${CENA_LOJA}<p class="rotulo">Aula ${a.n}</p><h1>${a.titulo}</h1><p class="texto"><b>Cena:</b> ${a.cena}</p><p class="texto"><b>No fim tu consegue:</b> ${a.fim}</p>`, botao('Começar', 'avancar', 'forte'), 'abertura');
  },
  ouvir({ f }) {
    tela(`${pinyin(f, 'enorme toca')}<p class="traducao">${f.pt}</p><p class="hanzi" lang="zh-CN">${f.h}</p>${botaoSom('frase', 'Ouvir', 'grande', `data-f="${f.id}"`)}`, botao('Continuar', 'avancar', 'forte'), 'centro');
    ouvirFrase(f.id, false, $('.som.grande'));
  },
  entender({ f }) {
    tela(`<div class="cabeca">${pinyin(f, 'media')}<p class="traducao">${f.pt}</p></div>
      <div class="partes">${f.partes.map((p) => `<button class="parte" data-a="gravacao" data-s="${p.som}">${silaba(p.s)}<span class="igual">${p.pt}</span>${ICO.som}</button>`).join('')}</div>
      <div class="sacada"><h2>Sacada</h2><p>${maiuscula(f.sacada)}</p></div>
      ${f.detalhe ? `<div class="detalhe"><h2>Detalhe do som</h2><p>${maiuscula(f.detalhe)}</p></div>` : ''}`, botao('Continuar', 'avancar', 'forte'));
  },
  falar({ f }) {
    tela(`${pinyin(f, 'media toca')}<p class="rotulo">Como se fala</p><p class="fala">"${f.fala}"</p>${f.falaNota ? `<p class="texto suave">${f.falaNota}</p>` : ''}${doisSons(f.id)}`, botao('Já falei em voz alta', 'avancar', 'forte'), 'centro');
  },
  pratica() {
    if (!A.fila.length) return avancar();
    const x = A.aula.exercicios[A.fila[0]];
    A.q = { x, sel: null, montada: [], respondida: false, op: baguncar(x.op || x.pecas) };
    TELA_EX[x.t](x);
  },
  mostrar({ p }) {
    const [, t] = p.s;
    tela(`<div class="quadro t${t}">${curva(t)}</div><p class="pinyin enorme so"><b class="t${t}">${p.s[0]}</b></p><p class="texto">${TONS[t].texto}</p><div class="pontos" aria-hidden="true"><i></i><i></i><i></i></div>`,
      `${botao(`${ICO.som}Ouvir de novo`, 'mostrar-tom', 'claro')}${botao('Continuar', 'avancar', 'forte')}`, 'centro');
    mostrarTom();
  },
  'na-aula'() {
    const { exemplos, naAula } = A.aula.tom;
    tela(`<h1 class="media">${naAula}</h1><div class="exemplos">${exemplos.map((p) => `<button class="exemplo" data-a="gravacao" data-s="${p.som}">${silaba(p.s)}${ICO.som}</button>`).join('')}</div>`, botao('Continuar', 'avancar', 'forte'), 'centro');
  },
  treino() {
    const { par } = A.aula.tom;
    A.q = { certa: A.tom[A.tomI], respondida: false };
    tela(`<h1 class="media">Qual tu ouviu?</h1>${botaoSom('ouvir-tom', 'Ouvir de novo', 'grande')}<p class="veredito" role="status"></p>
      <div class="tons">${par.map((p, k) => `<button class="tom t${p.s[1]}" data-a="tom" data-k="${k}">${curva(p.s[1])}<b>${p.s[0]}</b><span>${TONS[p.s[1]].faz}</span></button>`).join('')}</div>`, '', 'centro treino');
    ouvirTomDaVez();
  },
  dialogo() {
    tela(`<h1 class="media">Na lojinha</h1><div class="conversa"></div>`, `${botao(`${ICO.som}Ouvir de novo`, 'dialogo', 'claro')}${botao('Continuar', 'avancar', 'forte')}`);
    tocarDialogo();
  },
  papel() {
    tela(`<h1 class="media">Agora tu é o Dário</h1><div class="conversa">${A.aula.dialogo.slice(0, A.linha).map((l) => balao(l)).join('')}</div>`, '');
    vezNoPapel();
  },
};

/* ---------- Prática ---------- */
const opcoes = (html) => `<div class="opcoes" role="group">${html}</div>`;
const conferirBtn = (ligado) => botao('Conferir', 'conferir', 'forte', ligado ? '' : 'disabled');
const TELA_EX = {
  ouvir(x) {
    tela(`<h1 class="media">O que tu ouviu?</h1>${doisSons(x.f)}${opcoes(A.q.op.map((id) => `<button class="opcao" data-a="opcao" data-v="${id}">${frase(id).pt}</button>`).join(''))}`, conferirBtn(), 'exercicio');
    ouvirFrase(x.f, false, $('.dois-sons .btn'));
  },
  audio(x) {
    tela(`<h1 class="media">Qual som é "${frase(x.f).pt}"?</h1>${opcoes(A.q.op.map((id, i) => `<button class="opcao de-som" data-a="opcao" data-v="${id}" data-toca="1" aria-label="Som ${i + 1}">${ICO.som}<span class="ondas" aria-hidden="true">${[10, 18, 26, 16, 22, 12, 20, 14, 8].map((h) => `<i style="height:${h}px"></i>`).join('')}</span><span class="revela"></span></button>`).join(''))}`, conferirBtn(), 'exercicio so-som');
  },
  montar(x) {
    tela(`<h1 class="media">Monta "${frase(x.f).pt}"</h1><div class="montagem" aria-live="polite"></div><div class="pecas ${A.q.op.length === 4 ? "duas" : ""}">${A.q.op.map((s) => `<button class="peca" data-a="peca" data-s="${s}">${silaba(parte(s).s)}</button>`).join('')}</div>`, conferirBtn(), 'exercicio');
    desenharMontagem();
  },
  dialogo(x) {
    const d = A.aula.dialogo, l = d[x.linha];
    tela(`<h1 class="media">O que o ${l.q} responde?</h1><div class="conversa curta">${d.slice(Math.max(0, x.linha - 1), x.linha).map((y) => balao(y)).join('')}<div class="balao eu vazio"><p class="quem">${l.q}</p><p class="bpy" id="lacuna">&nbsp;</p></div></div>
      ${opcoes(A.q.op.map((id) => `<button class="opcao" data-a="opcao" data-v="${id}" data-toca="1" data-lacuna="1"><span>${colorido(frase(id))}</span></button>`).join(''))}`, conferirBtn(), 'exercicio');
  },
};
function desenharMontagem() {
  const { x, montada } = A.q, vagas = frase(x.f).partes.length;
  $('.montagem').innerHTML = Array.from({ length: Math.max(vagas, montada.length) }, (_, i) => (montada[i] ? `<button class="peca posta" data-a="tirar-peca" data-i="${i}" ${A.q.respondida ? 'disabled' : ''}>${silaba(parte(montada[i]).s)}</button>` : '<span class="vaga"></span>')).join('');
  for (const b of document.querySelectorAll('.pecas .peca')) b.disabled = montada.includes(b.dataset.s) || montada.length >= vagas || A.q.respondida;
  if (!A.q.respondida) pe_(conferirBtn(montada.length === vagas));
}
function escolherOpcao(b) {
  const q = A.q;
  if (q.respondida) { if (b.dataset.toca) ouvirFrase(b.dataset.v, false, b); return; }
  q.sel = b.dataset.v;
  for (const o of document.querySelectorAll('.opcao')) o.setAttribute('aria-pressed', o === b);
  if (b.dataset.lacuna) $('#lacuna').innerHTML = colorido(frase(q.sel), true);
  if (b.dataset.toca) ouvirFrase(q.sel, false, b);
  pe_(conferirBtn(true));
}
// Uma linha com a diferença entre o que ele escolheu e a resposta. Só usa os significados da aula.
function diferenca(q) {
  const certa = frase(q.x.f);
  if (q.x.t !== 'montar') { const outra = frase(q.sel); return `${maiuscula(escrito(outra))} é "${outra.pt}". ${maiuscula(escrito(certa))} é "${certa.pt}".`; }
  const ordem = certa.partes.map((p) => p.som), intruso = q.montada.find((s) => !ordem.includes(s));
  if (!intruso) return `Primeiro ${certa.partes[0].s[0]}, depois ${certa.partes[1].s[0]}.`;
  const faltou = parte(ordem.find((s) => !q.montada.includes(s))), sobra = parte(intruso);
  return `${maiuscula(sobra.s[0])} é "${sobra.pt}". ${maiuscula(faltou.s[0])} é "${faltou.pt}".`;
}
async function conferirResposta() {
  const q = A.q, x = q.x, certa = frase(x.f);
  if (!q || q.respondida) return;
  q.respondida = true;
  const acertou = x.t === 'montar' ? q.montada.join() === certa.partes.map((p) => p.som).join() : q.sel === x.f;
  for (const o of document.querySelectorAll('.opcao')) {
    if (o.dataset.v === x.f) o.classList.add('certa'); else if (o.dataset.v === q.sel) o.classList.add('outra');
    const r = o.querySelector('.revela'); if (r) r.innerHTML = colorido(frase(o.dataset.v));
    if (!o.dataset.toca) o.disabled = true;
  }
  if (x.t === 'montar') { desenharMontagem(); $('.montagem').classList.add(acertou ? 'certa' : 'outra'); }
  if (x.t === 'dialogo' && !acertou) $('#lacuna').innerHTML = colorido(certa, true);
  // conta só a primeira tentativa de cada exercício; o que errou volta no fim
  const id = A.fila.shift();
  if (!acertou) { A.fila.push(id); if (!A.erradas.includes(id)) A.erradas.push(id); } else if (!A.erradas.includes(id)) A.certas++;
  guardarAndamento();
  $('.progresso i').style.transform = `scaleX(${fracao()})`;
  tocarEfeito(acertou ? 'certo' : 'erro');
  pe_(`<div class="retorno" role="status"><p class="r-titulo">${acertou ? `${ICO.ok}Isso!` : `<span>É ${colorido(certa)}</span>`}</p><p>${acertou ? `${maiuscula(escrito(certa))} é "${certa.pt}".` : esc(diferenca(q))}</p></div>${botao('Continuar', 'avancar-pratica', 'forte')}`, acertou ? 'certo' : 'quase');
  if (await espera(450) && A?.q === q) tocarFrase(x.f);
}
function avancarPratica() { pararSom(); if (A.fila.length) TELA_PASSO.pratica(); else avancar(); }

/* ---------- Tons ---------- */
async function mostrarTom() { // 3 vezes, com o desenho traçado junto
  const p = A.passos[A.i].p, pts = document.querySelectorAll('.pontos i');
  pts.forEach((i) => i.classList.remove('feito'));
  for (let k = 0; k < 3; k++) {
    if (!(await tocarGravacao(p.som, { aoTocar: (d) => { tracar($('.quadro .curva'), d); pts[k]?.classList.add('feito'); } }))) return;
    if (!(await espera(550))) return;
  }
}
const somDoPar = (k) => A.aula.tom.par[k].som;
const ouvirTomDaVez = () => tocarBotao($('.som.grande'), () => tocarGravacao(somDoPar(A.q.certa)));
async function escolherTom(k) {
  const q = A.q, bs = [...document.querySelectorAll('.tom')];
  const tocarUm = (i) => tocarBotao(bs[i], () => tocarGravacao(somDoPar(i), { aoTocar: (d) => tracar(bs[i].querySelector('.curva'), d) }));
  if (q.respondida) return tocarUm(k); // depois de responder, cada botão toca o seu
  q.respondida = true;
  const acertou = k === q.certa, tomCerto = A.aula.tom.par[q.certa].s[1], semana = `${segundaDe(iso())}|${APARELHO}`;
  const o = (D.ouvido[semana] ??= [0, 0]); o[1]++; if (acertou) o[0]++;
  bs[q.certa].classList.add('certa'); if (!acertou) bs[k].classList.add('outra');
  const v = $('.veredito');
  v.innerHTML = acertou ? 'Isso!' : tomCerto === 4 ? 'Esse cai, o outro fica reto.' : 'Esse fica reto, o outro cai.';
  v.classList.add('ver');
  A.tomI++;
  const ultima = A.tomI >= A.tom.length;
  if (ultima) { A.tomI = A.tom.length - 1; } // se sair agora, volta na última pergunta
  guardarAndamento();
  pe_(botao('Continuar', ultima ? 'avancar' : 'proximo-tom', 'forte'));
  $('.progresso i').style.transform = `scaleX(${fracao()})`;
  tocarEfeito(acertou ? 'certo' : 'erro');
  if (acertou) return;
  if (!(await espera(500))) return;
  if (!(await tocarUm(q.certa)) || !(await espera(350))) return;
  await tocarUm(q.certa ? 0 : 1);
}

/* ---------- Diálogo ---------- */
function balao(l, cls = '') {
  return `<button class="balao ${l.q === 'Dário' ? 'eu' : ''} ${cls}" data-a="frase" data-f="${l.f}"><span class="quem">${l.q}</span><span class="bpy">${colorido(frase(l.f), true)}</span><span class="bpt">${l.pt} <span class="bh" lang="zh-CN">${l.h}</span></span></button>`;
}
function porBalao(l, cls) {
  const c = $('.conversa');
  c.insertAdjacentHTML('beforeend', balao(l, `novo ${cls || ''}`));
  const p = $('.palco'); p.scrollTo({ top: p.scrollHeight, behavior: 'smooth' });
  return c.lastElementChild;
}
async function tocarDialogo() {
  pararSom();
  $('.conversa').innerHTML = '';
  if (!(await espera(250))) return;
  for (const l of A.aula.dialogo) {
    const b = porBalao(l);
    if (!(await tocarBotao(b, () => tocarFrase(l.f))) || !(await espera(450))) return;
  }
}
async function vezNoPapel() {
  const d = A.aula.dialogo;
  while (A && A.linha < d.length && d[A.linha].q !== 'Dário') {
    pe_(botao('Já falei em voz alta', 'falei', 'forte', 'disabled'));
    if (!(await espera(300))) return;
    const b = porBalao(d[A.linha]);
    if (!(await tocarBotao(b, () => tocarFrase(d[A.linha].f)))) return;
    A.linha++; guardarAndamento();
  }
  if (!A) return;
  if (A.linha >= d.length) return pe_(botao('Continuar', 'avancar', 'forte'));
  porBalao(d[A.linha], 'vez');
  pe_(botao('Já falei em voz alta', 'falei', 'forte'));
}
async function jaFalei() { // agora ele ouve a própria fala, para comparar
  const l = A.aula.dialogo[A.linha], b = $('.balao.vez');
  if (!b) return;
  b.classList.remove('vez');
  A.linha++; guardarAndamento();
  $('.progresso i').style.transform = `scaleX(${fracao()})`;
  pe_(botao('Já falei em voz alta', 'falei', 'forte', 'disabled'));
  if (await tocarBotao(b, () => tocarFrase(l.f))) vezNoPapel();
}

/* ---------- Fim ---------- */
function terminarAula() {
  const n = A.aula.n, t = A.aula.exercicios.length, antes = D.aulas[n];
  D.aulas[n] = { c: Math.max(A.certas, antes ? Math.round((antes.c / antes.t) * t) : 0), t, d: iso(), v: (antes?.v || 0) + 1 };
  D.dias[iso()] = 1;
  delete D.andamento[n];
  salvar();
  const l = frasesSabidas(), dias = streak(), falta = A.certas / t < META && !passou(n);
  tela(`<div class="selo">${ICO.ok}</div><h1>Aula ${n} feita</h1>
    <div class="numeros"><div><b>${A.certas} de ${t}</b><span>na prática</span></div><div><b>${dias}</b><span>${dias === 1 ? 'dia seguido' : 'dias seguidos'}</span></div></div>
    <h2 class="sei">Tu já sabe falar ${l.length} frases</h2>
    <div class="lista-frases">${l.map((f) => `<button class="linha-frase" data-a="frase" data-f="${f.id}"><b>${colorido(f)}</b><span>${f.pt}</span>${ICO.som}</button>`).join('')}</div>
    ${falta ? `<p class="texto suave">A aula ${n + 1} abre com ${Math.ceil(META * t)} de ${t}.</p>` : ''}`,
  falta ? `${botao('Agora não', 'sair-aula', 'claro')}${botao('Refazer a prática', 'refazer-pratica', 'forte')}` : botao('Concluir', 'sair-aula', 'forte'), 'final');
  tocarEfeito('certo');
}
function refazerPratica() {
  A.i = A.passos.findIndex((p) => p.t === 'pratica'); A.fila = A.aula.exercicios.map((_, i) => i); A.certas = 0; A.erradas = [];
  A.soPratica = true; // refez só a prática: ao acabar, vai direto para o fim
  mostrarPasso();
}

const ACOES_AULA = {
  avancar: () => { if (A.soPratica) { A.soPratica = false; A.i = A.passos.length - 2; } avancar(); },
  'sair-aula': sairDaAula,
  frase: (d, b) => ouvirFrase(d.f, !!d.lento, b),
  gravacao: (d, b) => tocarBotao(b, () => tocarGravacao(d.s, { aoTocar: (x) => tracar(b.querySelector('.curva'), x) })),
  opcao: (d, b) => escolherOpcao(b),
  peca: (d) => { A.q.montada.push(d.s); desenharMontagem(); tocarGravacao(d.s); },
  'tirar-peca': (d) => { A.q.montada.splice(+d.i, 1); desenharMontagem(); },
  conferir: conferirResposta,
  'avancar-pratica': () => { if (!A.fila.length && A.soPratica) { A.soPratica = false; A.i = A.passos.length - 2; avancar(); } else avancarPratica(); },
  'mostrar-tom': () => { pararSom(); mostrarTom(); },
  'ouvir-tom': ouvirTomDaVez,
  tom: (d) => escolherTom(+d.k),
  'proximo-tom': () => { pararSom(); TELA_PASSO.treino(); },
  dialogo: tocarDialogo,
  falei: jaFalei,
  'refazer-pratica': refazerPratica,
};
