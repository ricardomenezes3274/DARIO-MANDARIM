'use strict';

/* ============================================================
   CARDS: o que cada aula ensinou vira card quando a parte termina
   Dois lados por item: "o" = ouvir e lembrar o significado,
                        "f" = ver o português e falar em chinês.
   ============================================================ */
const NOVOS_POR_DIA = 12, LADOS = ['o', 'f'];
const itensLiberados = ({ antes = false } = {}) => [
  ...BARALHO.filter((x) => feita(x.parte) && !(antes && liberadaHoje(x.parte))).map((x) => x.id),
  ...Object.keys(D.meus).sort((a, b) => D.meus[a].o - D.meus[b].o),
];
// A memória de um lado. Quem já revisou na versão 2 continua de onde estava.
function memo(id, lado) {
  const m = D.memoria[`${id}|${lado}`];
  if (m || lado === 'o' || !D.revisao[id]) return m;
  const [caixa, dia] = D.revisao[id], u = somaDias(dia, -ESPERA[caixa]);
  return { s: ESPERA[caixa], d: 5, st: 2, p: 0, u, v: dia, t: 0, n: 1, e: 0, i: u, x: 0 };
}
function avaliar(id, lado, g) { return (D.memoria[`${id}|${lado}`] = responder(memo(id, lado), g)); }

function filaCards(op) {
  const hoje = iso(), ids = itensLiberados(op), aprendendo = [], revisar = [], novos = [];
  let vagas = NOVOS_POR_DIA - ids.filter((id) => D.memoria[`${id}|o`]?.i === hoje).length;
  for (const id of ids) {
    for (const lado of LADOS) {
      const c = memo(id, lado), k = `${id}|${lado}`;
      if (c) { if (c.st !== 2) aprendendo.push(k); else if (c.v <= hoje) revisar.push(k); }
      else if (lado === 'o') { if (vagas > 0) { vagas--; novos.push(k); } }
      else if (memo(id, 'o') && memo(id, 'o').i < hoje) novos.push(k); // falar só entra um dia depois de ouvir
    }
  }
  const de = (k) => memo(k.slice(0, -2), k.slice(-1));
  aprendendo.sort((a, b) => de(a).t - de(b).t);
  revisar.sort((a, b) => de(a).v.localeCompare(de(b).v) || de(a).s - de(b).s);
  return { aprendendo, revisar, novos, total: aprendendo.length + revisar.length + novos.length };
}
function proximoCard(anterior, op) {
  const f = filaCards(op), agora = Date.now(), prontos = f.aprendendo.filter((k) => memo(k.slice(0, -2), k.slice(-1)).t <= agora);
  const l = [...prontos, ...f.revisar, ...f.novos, ...f.aprendendo]; // sem mais nada, adianta os que estão esperando
  return l.find((k) => k.slice(0, -2) !== anterior) || l[0] || null;
}

/* ---------- A sessão de cards ---------- */
function abrirCards({ antes = false, ids = null, volta = 'cards' } = {}) {
  const op = { antes };
  if (ids) ids = baguncar(ids.flatMap((id) => LADOS.map((l) => `${id}|${l}`)));
  if (!(ids || filaCards(op).total)) return avisar('Nenhum card para agora.');
  abrirSessao([{ t: 'cards' }, { t: 'fim-sessao' }], { op, treino: ids, feitos: 0, volta, fr: () => { const falta = A.treino ? A.treino.length : filaCards(A.op).total; return A.feitos / Math.max(1, A.feitos + falta); } });
}
TELA_PASSO.cards = () => {
  const k = A.k = A.treino ? A.treino[0] : proximoCard(A.anterior, A.op);
  if (!k) { A.titulo = A.treino ? 'Treino feito' : 'Cards feitos'; A.sub = `${A.feitos} ${A.feitos === 1 ? 'resposta' : 'respostas'}`; fecharDia(); return avancar(); }
  const id = k.slice(0, -2), lado = k.slice(-1), c = memo(id, lado);
  if (!A.treino && c && c.e >= 4 && c.e % 4 === 0 && c.x !== c.e) { // errou 4 vezes: a explicação volta antes do teste
    tela(`<h1 class="media">Vamos ver de novo</h1>${explicacao(id)}`, botao('Continuar', 'card-explicado', 'forte'));
    return ouvirFrase(id);
  }
  const f = item(id);
  A.q = { f, lado, virado: false };
  tela(`<p class="rotulo">${lado === 'o' ? 'O que significa?' : 'Fala em chinês'}</p>
    <div class="card" data-a="virar-card"><div class="frente">${lado === 'o' ? botaoSom('ouvir-card', 'Ouvir de novo', 'grande') : `<b>${esc(maiuscula(f.pt))}</b>`}</div>
    <div class="verso">${pinyin(f)}${botaoSom('ouvir-card', 'Ouvir')}<p class="traducao">${esc(f.pt)}</p><p class="hanzi" lang="zh-CN">${esc(f.h)}</p>${f.fala ? `<p class="suave como">Como se fala: "${f.fala}"</p>` : f.meu && f.ft ? `<p class="suave como">${esc(f.fp)}<br>${esc(f.ft)}</p>` : ''}${f.meu ? '' : `<button class="link" data-a="ver-aula" data-id="${id}">Ver na aula</button>`}</div></div>`, botao('Mostrar a resposta', 'virar-card', 'forte'), 'revisao de-card');
  if (lado === 'o') ouvirCard();
};
// Palavra sozinha: gravação de gente quando existe. Frase: voz chinesa.
function somDoItem(id, b) {
  const f = item(id), g = f.w.length === 1 && gravacoesDe(f.w);
  return g && pegarSom(g) ? tocarBotao(b, () => tocarGravacao(g, { aoTocar: (d) => document.querySelectorAll('.virado .curva').forEach((c) => tracar(c, d)) })) : ouvirFrase(id, false, b);
}
const ouvirCard = () => somDoItem(A.q.f.id, $(A.q.virado ? '.verso .som' : '.frente .som'));
function virarFsrs() {
  const q = A.q;
  if (!q?.f || q.virado) return;
  q.virado = true;
  $('.card').classList.add('virado');
  const c = memo(q.f.id, q.lado), agora = Date.now();
  pe_(A.treino ? `<div class="lado">${botao('Ainda não', 'nota-card', 'claro', 'data-g="1"')}${botao('Sabia', 'nota-card', 'forte', 'data-g="3"')}</div>`
    : `<div class="notas">${[[1, 'Errei'], [2, 'Difícil'], [3, 'Bom'], [4, 'Fácil']].map(([g, nome]) => `<button class="nota n${g}" data-a="nota-card" data-g="${g}"><b>${nome}</b><small>${prazo(responder(c, g, agora), agora)}</small></button>`).join('')}</div>`);
  ouvirCard();
}
function darNota(g) {
  const { f, lado } = A.q, k = A.k;
  pararSom();
  A.feitos++; A.anterior = f.id;
  if (A.treino) { A.treino.shift(); if (g === 1) A.treino.push(k); return TELA_PASSO.cards(); }
  const antes = D.memoria[k], sessao = A;
  avaliar(f.id, lado, g); meuDia().r++;
  salvar();
  TELA_PASSO.cards();
  avisar(D.memoria[k].st === 2 ? `Volta em ${prazo(D.memoria[k])}` : 'Volta daqui a pouco', () => {
    if (antes) D.memoria[k] = antes; else delete D.memoria[k];
    meuDia().r--; salvar();
    if (A === sessao && A.passos[A.i].t === 'cards') { A.feitos--; A.anterior = null; mostrarPasso(); }
  });
}

/* ---------- A explicação da aula, dentro do card ---------- */
function explicacao(id) {
  const x = BARALHO.find((y) => y.id === id), f = item(x?.de || id);
  return `<div class="cabeca">${pinyin(f, 'media')}<p class="traducao">${f.pt}</p></div>
    <div class="partes">${f.partes.map((p) => `<button class="parte" data-a="gravacao" data-s="${gravacoesDe(p.w)}"><span class="lado-a">${p.w.map((y) => palavraCom(y, true)).join('')}</span><span class="igual">${p.pt}</span>${ICO.som}</button>`).join('')}</div>
    ${f.fala ? `<div class="sacada"><h2>Como se fala</h2><p>"${f.fala}"</p>${f.falaNota ? `<p class="menor">${maiuscula(f.falaNota)}</p>` : ''}</div>` : ''}
    ${f.sacada ? `<div class="detalhe"><h2>Sacada</h2><p>${maiuscula(f.sacada)}</p></div>` : ''}${f.detalhe ? `<div class="detalhe"><h2>Detalhe do som</h2><p>${maiuscula(f.detalhe)}</p></div>` : ''}
    ${f.exemplo ? `<div class="detalhe"><h2>Exemplo</h2><div class="conversa curta">${f.exemplo.map((l) => balao(l)).join('')}</div></div>` : ''}`;
}
function verNaAula(id) {
  const x = BARALHO.find((y) => y.id === id), p = parteDe(x.parte);
  abrirDialogo(`<p class="rotulo">Aula ${p.n}${p.base ? ', parte 2' : ''}</p>${explicacao(id)}<button class="btn forte" data-r="">Fechar</button>`);
}

/* ---------- Aba Cards ---------- */
let buscaCards = '';
const semAcento = (s) => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const errosDe = (id) => LADOS.reduce((s, l) => s + (memo(id, l)?.e || 0), 0);
const maisErrados = (n) => itensLiberados().filter((id) => ITENS[id] && errosDe(id)).sort((a, b) => errosDe(b) - errosDe(a)).slice(0, n);
const linhaCard = (id, extra = '') => { const f = item(id); return `<button class="linha-frase" data-a="ver-card" data-id="${esc(id)}"><b>${colorido(f)}</b><span>${esc(f.pt)}${extra}</span>${ICO.som}</button>`; };
function resultadoBusca() {
  const q = semAcento(buscaCards.trim()).replace(/\s+/g, '');
  if (!q) return '';
  const l = itensLiberados().filter((id) => { const f = item(id); return semAcento(f.pt).replace(/\s+/g, '').includes(q) || semAcento(escrito(f)).replace(/\s+/g, '').includes(q) || f.h.includes(buscaCards.trim()); });
  return l.length ? `<div class="lista-frases">${l.slice(0, 30).map((id) => linhaCard(id)).join('')}</div>` : '<p class="suave vazio-busca">Nada com isso nas aulas que tu já fez.</p>';
}
function telaCards() {
  const f = filaCards(), partes = PARTES.filter((p) => feita(p.k)).reverse(), meus = Object.keys(D.meus), dificeis = itensLiberados().filter(errosDe).sort((a, b) => errosDe(b) - errosDe(a)).slice(0, 5);
  const topo = cabecalho('Cards');
  const criar = `<section class="grupo"><h2>Teus cards</h2>${meus.length ? `<div class="lista-frases">${meus.map((id) => linhaCard(id)).join('')}</div>` : ''}<div class="lado">${botao('Criar card', 'criar-card', 'claro')}${botao('Colar pacote', 'colar-pacote', 'claro')}</div></section>`;
  if (!partes.length && !meus.length) return `<div class="pagina">${topo}<section class="agora"><h1>Ainda sem cards</h1><p class="texto">A aula 1 libera os primeiros.</p>${botao('Ir para a aula 1', 'aula', 'forte', 'data-n="1"')}</section>${criar}</div>`;
  return `<div class="pagina">${topo}<section class="agora"><h1>${f.total ? `${f.total} para agora` : 'Tudo em dia'}</h1><p class="texto suave">${f.revisar.length + f.aprendendo.length} para rever, ${f.novos.length} ${f.novos.length === 1 ? 'novo' : 'novos'}</p>${f.total ? botao('Revisar', 'cards', 'forte') : ''}</section>
    <input type="search" id="busca" data-c="busca" placeholder="Buscar" aria-label="Buscar nos cards" autocomplete="off" value="${esc(buscaCards)}"><div id="achados">${resultadoBusca()}</div>
    ${dificeis.length ? `<section class="grupo"><h2>Os que mais erro</h2><div class="lista-frases">${dificeis.map((id) => linhaCard(id, `<small>${errosDe(id)} ${errosDe(id) === 1 ? 'erro' : 'erros'}</small>`)).join('')}</div>${botao('Praticar estes', 'treinar-dificeis', 'claro')}</section>` : ''}
    <section class="grupo"><h2>Por aula</h2>${partes.map((p) => { const l = BARALHO.filter((x) => x.parte === p.k); return l.length ? `<details class="por-aula"><summary><b>Aula ${p.n}${p.base ? ', parte 2' : ''}</b><span>${l.length} ${l.length === 1 ? 'card' : 'cards'}</span></summary><div class="lista-frases">${l.map((x) => linhaCard(x.id)).join('')}</div>${botao('Praticar esta aula', 'treinar-aula', 'claro', `data-k="${p.k}"`)}${p.shadow ? botao('Shadowing', 'shadow', 'claro', `data-k="${p.k}"`) : ''}</details>` : ''; }).join('')}</section>${criar}</div>`;
}
async function verCard(id) {
  const f = item(id), quando = (l) => { const c = memo(id, l); return !c ? 'ainda não apareceu' : c.st !== 2 ? 'aprendendo' : c.v <= iso() ? 'para agora' : `volta em ${prazo(c)}`; };
  somDoItem(id);
  const r = await abrirDialogo(`${f.meu ? `<div class="cabeca">${pinyin(f, 'media')}<p class="traducao">${esc(f.pt)}</p><p class="hanzi" lang="zh-CN">${esc(f.h)}</p></div>` : explicacao(id)}<p class="suave quando">Ouvir: ${quando('o')}<br>Falar: ${quando('f')}</p><button class="btn forte" data-r="">Fechar</button>${f.meu ? '<button class="btn claro" data-r="apagar">Apagar este card</button>' : ''}`);
  if (r === 'apagar' && await perguntar('Apagar este card?', `${f.h}, ${f.pt}. A memória dele também sai.`, 'Apagar')) {
    delete D.meus[id]; for (const l of LADOS) delete D.memoria[`${id}|${l}`];
    salvar(); desenhar();
  }
}

/* ---------- Criar card e colar pacote ---------- */
const EXEMPLO_PACOTE = '{"pacote":"Comida","cards":[{"hanzi":"水","pinyin":"shuǐ","pt":"água","exemplo_hanzi":"我要水。","exemplo_pinyin":"Wǒ yào shuǐ.","exemplo_pt":"Quero água."}]}';
const PEDIDO_PACOTE = `Crie um pacote de 20 palavras em mandarim (chinês simplificado) sobre o tema: [ESCREVA O TEMA AQUI].
Responda só com um bloco de código JSON, exatamente neste formato, com todos os cards dentro de "cards":
${EXEMPLO_PACOTE}
Regras: pinyin com acento de tom em todas as sílabas (menos as neutras). Frases curtas, para iniciante. Português do Brasil.`;
function conferirCartao(x, vistas = new Set()) {
  const campo = (k, max) => (typeof x?.[k] === 'string' ? x[k].trim().slice(0, max) : '');
  const h = campo('hanzi', 40).replace(/\s/g, ''), num = temHanzi(h) ? numerarPinyin(campo('pinyin', 80), h.length) : null;
  const r = { h, p: num ? num.split(' ').map(comAcento).join('|') : '', pt: campo('pt', 200), f: campo('exemplo_hanzi', 200), fp: campo('exemplo_pinyin', 390), ft: campo('exemplo_pt', 200), erro: '', repetida: false };
  if (!temHanzi(h)) r.erro = 'sem caractere chinês válido';
  else if (!r.pt) r.erro = 'falta o português';
  else if (!r.p) r.erro = `o pinyin não bate com ${h.length} ${h.length === 1 ? 'caractere' : 'caracteres'}`;
  else if (D.meus[`m:${h}`] || vistas.has(h)) r.repetida = true;
  vistas.add(h);
  return r;
}
function lerPacote(txt) { // aceita texto em volta, como na resposta inteira da IA
  const a = txt.indexOf('{'), b = txt.lastIndexOf('}');
  if (a < 0 || b <= a) throw new Error('Não achei um pacote aqui. Ele começa com { e termina com }.');
  const json = txt.slice(a, b + 1);
  let j;
  try { j = JSON.parse(json); } catch (e) {
    try { j = JSON.parse(json.replace(/[“”]/g, '"')); } catch (e2) { throw new Error('O JSON está incompleto ou com erro. Copia a resposta inteira de novo.'); }
  }
  if (!Array.isArray(j.cards) || !j.cards.length) throw new Error('O pacote precisa ter uma lista "cards" com pelo menos uma palavra.');
  if (j.cards.length > 1000) throw new Error('Pacote grande demais. Cola até 1.000 palavras por vez.');
  const vistas = new Set();
  return j.cards.map((x) => conferirCartao(x, vistas));
}
function guardarMeus(l) {
  const t = Date.now();
  l.forEach((x, i) => { D.meus[`m:${x.h}`] = { h: x.h, p: x.p, pt: x.pt, f: x.f, fp: x.fp, ft: x.ft, o: t + i }; });
  if (!salvar()) { for (const x of l) delete D.meus[`m:${x.h}`]; return; }
  desenhar(); avisar(l.length === 1 ? 'Card criado.' : `${l.length} cards adicionados.`);
}
async function criarCard(valor = {}, erro = '') {
  const campo = (n, nome, dica) => `<label>${nome}<input name="${n}" value="${esc(valor[n] || '')}" placeholder="${dica}" autocomplete="off" autocapitalize="off"></label>`;
  const espera = abrirDialogo(`<h2>Criar card</h2>${campo('hanzi', 'Chinês', '水')}${campo('pinyin', 'Pinyin', 'shuǐ ou shui3')}${campo('pt', 'Português', 'água')}<p class="erro-form" role="alert">${esc(erro)}</p><button class="btn forte" data-r="ok">Criar</button><button class="btn claro" data-r="">Cancelar</button>`);
  if (await espera !== 'ok') return;
  const v = Object.fromEntries([...document.querySelectorAll('#dialogo input')].map((i) => [i.name, i.value])), x = conferirCartao(v);
  if (x.erro || x.repetida) return criarCard(v, x.erro ? `${maiuscula(x.erro)}.` : 'Esse card já existe.');
  guardarMeus([x]);
}
async function colarPacote(texto = '', erro = '') {
  const r = await abrirDialogo(`<h2>Colar pacote</h2><button class="btn claro" data-a="copiar-pedido">Copiar o pedido para a IA</button><label class="colar">Resposta em JSON<textarea rows="6">${esc(texto)}</textarea></label><p class="erro-form" role="alert">${esc(erro)}</p><button class="btn forte" data-r="ok">Ver o que entra</button><button class="btn claro" data-r="">Cancelar</button>`);
  if (r !== 'ok') return;
  const txt = $('#dialogo textarea').value;
  let l;
  try { l = lerPacote(txt); } catch (e) { return colarPacote(txt, e.message); }
  const boas = l.filter((x) => !x.erro && !x.repetida), fora = l.filter((x) => x.erro || x.repetida);
  const linha = (x, m) => `<li><b>${esc(x.h || '?')}</b> ${esc(m)}</li>`;
  const ok = await abrirDialogo(`<h2>${boas.length} ${boas.length === 1 ? 'card entra' : 'cards entram'}</h2><ul class="previa">${boas.map((x) => linha(x, `${x.p.replaceAll('|', '')}, ${x.pt}`)).join('')}</ul>${fora.length ? `<p><b>${fora.length} de fora</b></p><ul class="previa">${fora.map((x) => linha(x, x.erro || 'já existe')).join('')}</ul>` : ''}${boas.length ? `<button class="btn forte" data-r="ok">Adicionar</button>` : ''}<button class="btn claro" data-r="volta">Voltar</button>`);
  if (ok === 'ok') guardarMeus(boas); else if (ok === 'volta') colarPacote(txt);
}

const ACOES_CARDS = {
  cards: (d) => abrirCards({ antes: d.antes === '1' }),
  'virar-card': virarFsrs,
  'ouvir-card': ouvirCard,
  'nota-card': (d) => darNota(+d.g),
  'card-explicado': () => { const k = A.k, c = memo(k.slice(0, -2), k.slice(-1)); D.memoria[k] = { ...c, x: c.e }; salvar(); TELA_PASSO.cards(); },
  'ver-aula': (d) => verNaAula(d.id),
  'ver-card': (d) => { liberarSom(); verCard(d.id); },
  'treinar-aula': (d) => abrirCards({ ids: BARALHO.filter((x) => x.parte === d.k).map((x) => x.id) }),
  'treinar-dificeis': () => abrirCards({ ids: itensLiberados().filter(errosDe).sort((a, b) => errosDe(b) - errosDe(a)).slice(0, 5) }),
  shadow: (d) => abrirSessao([{ t: 'shadow', linhas: parteDe(d.k).shadow, peso: 6 }, { t: 'fim-sessao' }], { titulo: 'Shadowing feito', sub: '' }),
  'criar-card': () => criarCard(),
  'colar-pacote': () => colarPacote(),
  'copiar-pedido': async () => { try { await navigator.clipboard.writeText(PEDIDO_PACOTE); avisar('Copiado. Troca o tema antes de enviar.'); } catch (e) { avisar('Não consegui copiar neste navegador.'); } },
};
