'use strict';

/* ============================================================
   HISTÓRIA DE SÁBADO, em 4 passos
   Palavras e resumos conferidos no texto que aparece em cada vídeo.
   Aqui podem aparecer palavras que as aulas ainda não ensinaram: o passo "Antes" ensina.
   ============================================================ */
const HISTORIAS = [
  { id: 'QXQJ23hRAfM', titulo: 'O coelho e a tartaruga',
    resumo: 'O coelho e a tartaruga apostam corrida. O coelho abre muita vantagem e resolve dormir no caminho.',
    palavras: [['兔子', 'tù|zi', 'coelho'], ['乌龟', 'wū|guī', 'tartaruga'], ['跑', 'pǎo', 'correr'], ['快', 'kuài', 'rápido'], ['慢', 'màn', 'devagar'], ['睡觉', 'shuì|jiào', 'dormir'], ['第一', 'dì|yī', 'primeiro']],
    perguntas: [['Quem saiu na frente?', 'O coelho', 'A tartaruga'], ['Por que o coelho parou?', 'Para dormir', 'Para comer', 'Porque se machucou'], ['Quem chegou primeiro?', 'A tartaruga', 'O coelho', 'Os dois juntos']] },
  { id: 'mcEWp_o6nuk', titulo: 'O gatinho vai pescar',
    resumo: 'O gatinho vai pescar com a mãe na beira do rio. Só que toda hora aparece um bicho voando, e ele se distrai.',
    palavras: [['猫', 'māo', 'gato'], ['妈妈', 'mā|ma', 'mãe'], ['鱼', 'yú', 'peixe'], ['钓鱼', 'diào|yú', 'pescar'], ['蝴蝶', 'hú|dié', 'borboleta'], ['大', 'dà', 'grande']],
    perguntas: [['O que o gatinho foi fazer com a mãe?', 'Pescar', 'Nadar', 'Dormir'], ['Por que ele não pegava nada?', 'Ficava correndo atrás dos bichos', 'O rio estava seco'], ['Como termina?', 'Ele pega um peixe grande', 'Ele volta sem nada', 'Ele cai no rio']] },
  { id: 'rBd-dZqF3RI', titulo: 'O lobo vem aí',
    resumo: 'Um menino cuida das ovelhas na montanha e, para brincar, grita que o lobo vem vindo. Todo mundo corre para ajudar.',
    palavras: [['狼', 'láng', 'lobo'], ['来', 'lái', 'vir'], ['山', 'shān', 'montanha'], ['羊', 'yáng', 'ovelha'], ['孩子', 'hái|zi', 'criança'], ['没有', 'méi|yǒu', 'não tem']],
    perguntas: [['O que o menino gritava de mentira?', 'Que o lobo vinha', 'Que estava perdido', 'Que tinha fogo'], ['O que as pessoas acharam lá em cima?', 'Nenhum lobo', 'Um lobo dormindo'], ['E quando o lobo veio de verdade?', 'Ninguém foi ajudar', 'Todo mundo correu para lá', 'O lobo fugiu']] },
  { id: 'I4GnKsBpB4E', titulo: 'O cavalinho atravessa o rio',
    resumo: 'O cavalinho precisa atravessar um rio e pergunta se a água é funda. Cada bicho responde uma coisa.',
    palavras: [['马', 'mǎ', 'cavalo'], ['河', 'hé', 'rio'], ['过', 'guò', 'atravessar'], ['水', 'shuǐ', 'água'], ['牛', 'niú', 'boi'], ['深', 'shēn', 'fundo'], ['浅', 'qiǎn', 'raso']],
    perguntas: [['O que o boi disse do rio?', 'Que era raso', 'Que era fundo'], ['E o esquilo?', 'Que era fundo', 'Que era raso', 'Que não sabia'], ['Qual foi o conselho da mãe?', 'Ir lá e testar', 'Voltar para casa', 'Procurar uma ponte']] },
];
for (const x of HISTORIAS) x.palavras = x.palavras.map(([h, p, pt]) => (ITENS[`h:${h}`] = { id: `h:${h}`, h, p, pt, w: lerPinyin(p) }));

const proximaHistoria = () => HISTORIAS.find((x) => D.vistos[x.id] === iso()) || HISTORIAS.find((x) => !D.vistos[x.id]) || null; // a de hoje continua sendo a de hoje
const ONDE_HISTORIA = `${CHAVE}-historia`; // em que passo parou, só neste aparelho
const lerOnde = () => { try { return JSON.parse(localStorage.getItem(ONDE_HISTORIA)) || {}; } catch (e) { return {}; } };
const guardarOnde = () => localStorage.setItem(ONDE_HISTORIA, JSON.stringify({ id: A.hist.id, i: A.i, conta: A.conta, certas: A.certasHist }));
function abrirHistoria(id) {
  const hist = HISTORIAS.find((x) => x.id === id), onde = lerOnde(), volta = onde.id === id ? onde : {};
  const passos = [{ t: 'hist-antes' }, { t: 'hist-ver', vez: 1 }, { t: 'hist-ver', vez: 2 }, ...hist.perguntas.map((x) => ({ t: 'hist-pergunta', x })), { t: 'hist-cards' }, { t: 'fim-sessao' }];
  abrirSessao(passos, { hist, i: Math.min(volta.i || 0, passos.length - 2), conta: volta.conta || 0, certasHist: volta.certas || 0, titulo: 'História vista', aoFim: () => {
    A.sub = `${A.certasHist} de ${hist.perguntas.length} perguntas`;
    D.vistos[id] = iso(); meuDia().v = 1; localStorage.removeItem(ONDE_HISTORIA); aba = 'hoje';
  } });
}
const tocador_ = (id, titulo, legenda) => `<div class="player"><iframe src="https://www.youtube-nocookie.com/embed/${id}?playsinline=1&rel=0&hl=pt${legenda ? '&cc_load_policy=1&cc_lang_pref=en' : ''}" title="${esc(titulo)}" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe></div>`;
const linkVideo = (id) => `<a class="link" href="https://www.youtube.com/watch?v=${id}" target="_blank" rel="noopener">Abrir no YouTube</a>`;

Object.assign(TELA_PASSO, {
  'hist-antes'() {
    const { hist } = A; guardarOnde();
    tela(`<p class="rotulo">História de sábado</p><h1 class="media">${hist.titulo}</h1><p class="texto">${hist.resumo}</p><div class="lista-frases">${hist.palavras.map((f) => `<button class="linha-frase" data-a="frase" data-f="${f.id}"><b>${colorido(f)}</b><span>${f.pt}</span>${ICO.som}</button>`).join('')}</div>`, `${botao(`${ICO.som}Ouvir todas`, 'hist-ouvir', 'claro')}${botao('Continuar', 'avancar', 'forte')}`);
  },
  'hist-ver'({ vez }) {
    const { hist } = A; guardarOnde();
    tela(`<h1 class="media">${vez === 1 ? 'Primeira vez' : 'Segunda vez, caça as palavras'}</h1>${tocador_(hist.id, hist.titulo, vez === 1)}${vez === 2 ? `<p class="cacar">${hist.palavras.map((f) => `<span><b>${colorido(f)}</b> ${f.pt}</span>`).join('')}</p>` : ''}${linkVideo(hist.id)}`,
      `${vez === 2 ? botao(`Ouvi uma <b id="conta">${A.conta || ''}</b>`, 'hist-conta', 'claro') : ''}${botao('Já vi', 'avancar', 'forte')}`, 'com-video');
  },
  'hist-pergunta'({ x }) {
    const [q, ...op] = x; guardarOnde();
    A.q = { certa: op[0], respondida: false };
    tela(`<h1 class="media">${q}</h1>${opcoes(baguncar(op).map((o) => `<button class="opcao" data-a="hist-resposta" data-v="${esc(o)}">${o}</button>`).join(''))}`, '', 'exercicio de-situacao');
  },
  'hist-cards'() {
    const ja = new Set(itensLiberados().map((id) => item(id).h)), l = A.hist.palavras.filter((f) => !ja.has(f.h)); guardarOnde();
    if (!l.length) return avancar();
    A.q = { l, sel: new Set() };
    tela(`<h1 class="media">Quais viram card?</h1><div class="opcoes juntas" role="group">${l.map((f) => `<button class="opcao de-ordem" data-a="hist-escolher" data-v="${f.id}" aria-pressed="false"><span class="vez-n"></span><span><b>${colorido(f)}</b><small>${f.pt}</small></span></button>`).join('')}</div>`, botao('Nenhuma', 'hist-guardar', 'claro'));
  },
});
const ACOES_HISTORIA = {
  historia: (d) => abrirHistoria(d.v),
  'hist-ouvir': async () => { pararSom(); for (const b of document.querySelectorAll('.lista-frases .linha-frase')) if (!(await tocarBotao(b, () => tocarFrase(b.dataset.f))) || !(await espera(700))) return; },
  'hist-conta': () => { A.conta++; $('#conta').textContent = A.conta; guardarOnde(); navigator.vibrate?.(15); },
  'hist-resposta': (d, b) => {
    const q = A.q;
    if (q.respondida) return;
    q.respondida = true;
    const acertou = d.v === q.certa;
    if (acertou) A.certasHist++;
    for (const o of document.querySelectorAll('.opcao')) { if (o.dataset.v === q.certa) o.classList.add('certa'); else if (o === b) o.classList.add('outra'); o.disabled = true; }
    tocarEfeito(acertou ? 'certo' : 'erro');
    pe_(`<div class="retorno" role="status"><p class="r-titulo">${acertou ? `${ICO.ok}Isso!` : esc(q.certa)}</p></div>${botao('Continuar', 'avancar', 'forte')}`, acertou ? 'certo' : 'quase');
  },
  'hist-escolher': (d, b) => {
    const { sel } = A.q;
    if (sel.has(d.v)) sel.delete(d.v); else { sel.add(d.v); ouvirFrase(d.v, false, b); }
    b.setAttribute('aria-pressed', sel.has(d.v)); b.querySelector('.vez-n').innerHTML = sel.has(d.v) ? ICO.ok : '';
    pe_(sel.size ? botao(`Guardar ${sel.size} ${sel.size === 1 ? 'card' : 'cards'}`, 'hist-guardar', 'forte') : botao('Nenhuma', 'hist-guardar', 'claro'));
  },
  'hist-guardar': () => { const l = A.q.l.filter((f) => A.q.sel.has(f.id)); if (l.length) guardarMeus(l.map((f) => ({ h: f.h, p: f.p, pt: f.pt, f: '', fp: '', ft: '' }))); avancar(); },
};
