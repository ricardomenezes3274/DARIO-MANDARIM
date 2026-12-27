'use strict';

/* ============================================================
   CARDS
   ============================================================ */
let cardAtual = null, virado = false, ultimoCard = null, seguirProva = false;
const caracteres = (h) => `<p class="hanzi t${Math.min(h.length, 5)}" lang="zh-CN">${esc(h)}</p>`;

function telaCards() {
  const q = contaFila(), aprendidas = Object.values(D.cards).filter((c) => c.st === 2).length;
  const topo = `<header class="topo"><h1>Cards</h1><p class="suave">${q.novos} ${q.novos === 1 ? 'nova' : 'novas'} · ${q.aprendendo} aprendendo · ${q.revisar} para revisar</p></header>`;
  const provaFeita = D.prova && !seguirProva && usoDe(iso()).cards >= 300;
  if (!q.total || provaFeita) {
    cardAtual = null;
    return `${topo}<section class="card bom centro"><p class="festinha">🎉</p><h2>${provaFeita ? '5 minutos feitos!' : 'Cards de hoje prontos!'}</h2>
      <p class="suave">${provaFeita ? 'Modo prova cumprido. Seu streak está garantido.' : 'Amanhã tem mais. A memória fixa melhor com pausa.'}</p>
      ${D.prova ? (q.total ? '<button class="btn" data-a="seguir-prova">Continuar mais um pouco</button>' : '') : '<button class="btn forte" data-a="aba" data-v="tons">🎵 Agora os tons</button>'}
      <button class="btn" data-a="aba" data-v="hoje">Voltar para Hoje</button></section>${cartaoPalavras(aprendidas)}`;
  }
  if (!cardAtual || !palavra(cardAtual)) { cardAtual = proximoCard(ultimoCard); virado = false; }
  const w = palavra(cardAtual), c = D.cards[cardAtual], agora = Date.now();
  const nota = (g, nome, cls) => `<button class="nota ${cls}" data-a="nota" data-g="${g}">${nome}<small>${prazo(responder(c, g, agora), agora)}</small></button>`;
  return `${topo}${avisoVoz()}<section class="card flash">
      <p class="etiqueta ${!c ? 'nova' : c.st === 2 ? 'rev' : 'apr'}">${!c ? 'Palavra nova' : c.st === 2 ? 'Revisão' : 'Aprendendo'}</p>
      ${caracteres(w.h)}
      ${virado ? `<p class="py">${esc(pinyinPalavra(w.p))}</p><p class="pt">${esc(w.pt)}</p>
        <button class="som" data-a="falar" data-t="${esc(w.h)}" aria-label="Ouvir a palavra">🔊</button>
        ${w.f ? `<div class="frase"><button data-a="falar" data-t="${esc(w.f)}" aria-label="Ouvir a frase"><b lang="zh-CN">${esc(w.f)}</b> 🔊</button>
          <p class="py">${esc(pinyinFrase(w.fp))}</p><p>${esc(w.ft)}</p></div>` : ''}`
    : '<p class="suave dica">Tente lembrar o som e o significado.</p>'}
    </section>
    ${virado ? `<div class="notas">${nota(1, 'Errei', 'ruim')}${nota(2, 'Difícil', 'atencao')}${nota(3, 'Bom', 'bom')}${nota(4, 'Fácil', 'azul')}</div>`
    : '<button class="btn forte" data-a="virar">Mostrar resposta</button>'}${cartaoPalavras(aprendidas)}`;
}
function virarCard() { virado = true; desenhar(); falar(cardAtual); }
function darNota(g) {
  if (!cardAtual || !virado) return;
  const h = cardAtual, antes = D.cards[h], u = meuUso(), era = { rev: u.rev, novos: u.novos };
  D.cards[h] = responder(antes, g);
  u.rev++; if (!antes) u.novos++;
  ultimoCard = h; cardAtual = null; virado = false;
  depoisDoEstudo();
  avisar(D.cards[h].st === 2 ? `Volta em ${prazo(D.cards[h])}` : 'Volta daqui a pouco', '', () => {
    if (antes) D.cards[h] = antes; else delete D.cards[h];
    Object.assign(meuUso(), era);
    cardAtual = h; virado = true; salvar(); desenhar();
  });
}

function cartaoPalavras(aprendidas) {
  const total = ordemEstudo().length, vistas = Object.keys(D.cards).length;
  return `<section class="card"><h2>📚 Minhas palavras</h2><p class="suave">${vistas} vistas de ${total.toLocaleString('pt-BR')} · ${aprendidas} já em revisão</p>
    <div class="barra"><i style="width:${(100 * vistas) / total}%"></i></div>
    <button class="btn" data-a="aba" data-v="pacote" style="margin-top:14px">📋 Colar palavras novas</button></section>`;
}

/* ============================================================
   COLAR PACOTE DE PALAVRAS (JSON)
   ============================================================ */
let textoPacote = '', previa = null, nomePacote = '', erroPacote = '', paraJa = true;
const EXEMPLO_PACOTE = '{"pacote":"Comida","cards":[{"hanzi":"水","pinyin":"shuǐ","pt":"água","exemplo_hanzi":"我要水。","exemplo_pinyin":"Wǒ yào shuǐ.","exemplo_pt":"Quero água."}]}';
const PEDIDO_PACOTE = `Crie um pacote de 20 palavras em mandarim (chinês simplificado) sobre o tema: [ESCREVA O TEMA AQUI].
Responda só com um bloco de código JSON, exatamente neste formato, com todos os cards dentro de "cards":
${EXEMPLO_PACOTE}
Regras: pinyin com acento de tom em todas as sílabas (menos as neutras). Frases curtas, para iniciante. Português do Brasil.`;

// Formato do pacote: o de EXEMPLO_PACOTE. Aceita texto em volta, como na resposta inteira da IA.
function lerPacote(txt) {
  const a = txt.indexOf('{'), b = txt.lastIndexOf('}');
  if (a < 0 || b <= a) throw new Error('Não achei um pacote aqui. Ele começa com { e termina com }.');
  const json = txt.slice(a, b + 1);
  let j;
  try { j = JSON.parse(json); } catch (e) {
    try { j = JSON.parse(json.replace(/[“”]/g, '"')); } catch (e2) { throw new Error('O JSON está incompleto ou com um erro de digitação. Copie a resposta inteira de novo.'); } // o teclado do iPhone troca as aspas
  }
  const l = j.cards;
  if (!Array.isArray(l) || !l.length) throw new Error('O pacote precisa ter uma lista "cards" com pelo menos uma palavra.');
  if (l.length > 1000) throw new Error('Pacote grande demais. Cole até 1.000 palavras por vez.');
  nomePacote = typeof j.pacote === 'string' ? j.pacote.trim().slice(0, 60) : '';
  const vistas = new Set();
  return l.map((x) => {
    const campo = (k, max) => (typeof x?.[k] === 'string' ? x[k].trim().slice(0, max) : '');
    const h = campo('hanzi', 40).replace(/\s/g, ''), bruto = campo('pinyin', 80), pf = campo('exemplo_pinyin', 390);
    // "=" marca um pinyin já pronto, para mostrar como veio
    const r = { h, p: '', pt: campo('pt', 200), f: campo('exemplo_hanzi', 200), fp: pf && `=${pf}`, ft: campo('exemplo_pt', 200), erro: '', repetida: false };
    r.p = temHanzi(h) ? lerPinyin(bruto, h.length) || '' : '';
    if (!temHanzi(h)) r.erro = 'sem caractere chinês válido';
    else if (!r.pt) r.erro = 'falta o português';
    else if (!r.p) r.erro = `pinyin não bate com ${h.length} ${h.length === 1 ? 'caractere' : 'caracteres'}`;
    else if (palavra(h) || vistas.has(h)) r.repetida = true;
    vistas.add(h);
    return r;
  });
}
function telaPacote() {
  const topo = '<header class="topo"><button class="voltar" data-a="aba" data-v="cards">‹ Cards</button><h1>Colar palavras</h1></header>';
  if (!previa) {
    return `${topo}<section class="card"><h2>1. Peça a lista</h2><p class="suave">Copie o pedido, troque o tema e cole no Claude ou em outra IA.</p><button class="btn" data-a="copiar-pedido" style="margin-top:12px">📋 Copiar pedido pronto</button></section>
      <section class="card"><h2>2. Cole a resposta</h2><textarea id="pacote" rows="7" data-c="pacote" placeholder="${esc(EXEMPLO_PACOTE)}" aria-label="Pacote em JSON">${esc(textoPacote)}</textarea>
      <button class="btn forte" data-a="ler-pacote">Ver prévia</button>${erroPacote ? `<div class="erro" role="alert"><b>Não deu para ler</b><p>${esc(erroPacote)}</p></div>` : ''}</section>`;
  }
  const boas = previa.filter((x) => !x.erro && !x.repetida), rep = previa.filter((x) => x.repetida), ruins = previa.filter((x) => x.erro);
  const linha = (x) => `<div class="linha-pal"><b lang="zh-CN">${esc(x.h || '?')}</b><span>${esc(x.p ? pinyinPalavra(x.p) : '')}<small>${esc(x.erro || x.pt)}</small></span></div>`;
  const bloco = (t, l, cls) => (l.length ? `<section class="card ${cls}"><h2>${t}</h2>${l.map(linha).join('')}</section>` : '');
  return `${topo}<section class="card">${nomePacote ? `<p class="etiqueta rev">📦 ${esc(nomePacote)}</p>` : ''}<h2>${boas.length} ${boas.length === 1 ? 'palavra nova' : 'palavras novas'}</h2><p class="suave">${rep.length} ${rep.length === 1 ? 'repetida' : 'repetidas'} · ${ruins.length} com problema</p>
      ${boas.length ? `<label class="marca"><input type="checkbox" data-c="para-ja" ${paraJa ? 'checked' : ''}> Estudar estas antes das que faltam</label><button class="btn ok forte" data-a="salvar-pacote">Adicionar ${boas.length}</button>` : ''}
      <button class="btn" data-a="cancelar-pacote">Voltar e corrigir</button></section>
    ${bloco('✅ Entram', boas, '')}${bloco('🔁 Repetidas (ficam de fora)', rep, 'alerta')}${bloco('⚠️ Com problema (ficam de fora)', ruins, 'ruim')}`;
}
function salvarPacote() {
  const boas = previa.filter((x) => !x.erro && !x.repetida), t = Date.now();
  boas.forEach((x, i) => { D.extras[x.h] = { p: x.p, pt: x.pt, f: x.f, fp: x.fp, ft: x.ft, o: t + i, ...(paraJa ? { ja: 1 } : {}) }; });
  if (!salvar()) { for (const x of boas) delete D.extras[x.h]; return; }
  previa = null; textoPacote = ''; aba = 'cards'; cardAtual = null;
  desenhar(true);
  avisar(`${boas.length} ${boas.length === 1 ? 'palavra adicionada' : 'palavras adicionadas'}!`, 'bom');
}
