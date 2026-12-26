'use strict';

/* ============================================================
   TELAS: HOJE E AJUSTES, AVISOS E BOTÕES
   ============================================================ */
let aba = 'hoje'; // hoje | cards | pacote | tons | video | ajustes
let hojeVisto = iso();

function telaHoje() {
  const hoje = iso(), l = tarefas(), n = streak(), feito = D.feitos[hoje], sem = diaSemana(hoje);
  const seg = somaDias(hoje, -((sem + 6) % 7));
  const bolinhas = Array.from({ length: 7 }, (_, i) => {
    const d = somaDias(seg, i), livre = diaSemana(d) === 0, comecou = Object.keys(D.feitos).sort()[0];
    const cls = D.feitos[d] ? 'ok' : d === hoje ? 'hoje' : d < hoje && !livre && comecou && d > comecou ? 'perdeu' : '';
    return `<div class="${cls}"><i>${D.feitos[d] ? '✓' : ''}</i>${'DSTQQSS'[diaSemana(d)]}</div>`;
  }).join('');
  const depois = !D.prova && { 0: ['📊', 'Wrapped da semana'], 2: ['🗣️', 'Conversa de 20 min'], 4: ['🗣️', 'Conversa de 10 min'] }[sem];
  const prox = l.find((t) => !t.feito);
  return `<header class="topo"><p class="suave">${DIAS[sem]}, ${dataBR(hoje).slice(0, 5)}</p><h1>你好, Dario!</h1></header>
    <section class="card painel streak-card ${n ? '' : 'apagado'}"><span class="chama" aria-hidden="true">🔥</span><div><b>${n}</b><span>${n === 1 ? 'dia seguido' : 'dias seguidos'}</span></div><p class="suave">Recorde: ${recorde()}</p><div class="semana">${bolinhas}</div></section>
    ${feito ? '<section class="card bom centro"><h2>🎉 Dia completo!</h2><p class="suave">Streak garantido. Descanse ou continue se quiser.</p></section>' : ''}
    <h2 class="sep">Tarefas de hoje</h2>
    ${l.map((t, i) => `<section class="card tarefa ${t.feito ? 'feito' : ''}"><div class="t-cab"><span class="ico">${t.feito ? '✅' : t.ico}</span><div><h2>${i + 1}. ${t.nome}</h2><p class="suave">${t.feito ? 'Feito' : `${Math.floor(t.seg / 60)} de ${t.min} min`}</p></div></div>
      ${t.feito ? '' : `<div class="barra"><i style="width:${Math.min(100, (100 * t.seg) / (t.min * 60))}%"></i></div>`}
      <button class="btn ${t === prox ? 'forte' : ''}" data-a="aba" data-v="${t.aba}">${t.feito ? 'Fazer mais' : t.seg > 5 ? 'Continuar' : 'Começar'}</button></section>`).join('')}
    ${sem === 0 && !D.prova ? '<section class="card centro"><h2>Domingo livre</h2><p class="suave">Seu streak não quebra hoje. Se quiser, revise uns cards.</p><button class="btn" data-a="aba" data-v="cards">Revisar cards</button></section>' : ''}
    ${depois ? `<section class="card em-breve"><div class="t-cab"><span class="ico">${depois[0]}</span><div><h2>${depois[1]}</h2><p class="suave">Chega na próxima etapa. Ainda não conta no streak.</p></div></div></section>` : ''}
    <section class="card ${D.prova ? 'alerta' : ''}"><div class="t-cab"><span class="ico">📚</span><div><h2>Modo prova</h2><p class="suave">${D.prova ? 'Ligado: só 5 min de cards por dia.' : 'Semana corrida? Só 5 min de cards mantêm o streak.'}</p></div></div>
      <button class="btn" data-a="prova">${D.prova ? 'Desligar' : 'Ligar modo prova'}</button></section>`;
}

function telaAjustes() {
  const v = estadoVoz();
  return `<header class="topo"><h1>Ajustes</h1></header>
    <section class="card ${v === 'falta' ? 'alerta' : ''}"><h2>🔊 Voz chinesa</h2><p class="suave">${v === 'ok' ? `Encontrei: ${esc(vozChinesa.name)}.` : v === 'talvez' ? 'O navegador não informou as vozes. Toque em testar.' : 'Não encontrei a voz zh-CN neste aparelho.'}</p>
      <button class="btn" data-a="falar" data-t="你好！我在学中文。" style="margin-top:12px">Testar a voz</button>
      <details ${v === 'falta' ? 'open' : ''}><summary><strong>Como baixar a voz</strong><span>▾</span></summary>${ajudaVoz()}</details></section>
    ${cartaoConta()}
    <section class="card"><h2>💾 Backup</h2><p class="suave" style="margin:6px 0 14px">${lerConta() ? 'Com a conta conectada, seus dados já ficam na nuvem. O backup é uma segurança extra.' : 'Sem a conta, seus dados ficam só neste celular. Exporte de vez em quando.'}</p>
      <p style="margin-bottom:12px">Último backup: ${D.ultimoBackup ? dataBR(D.ultimoBackup) : 'nunca'}</p>
      <button class="btn forte" data-a="exportar">Exportar dados</button><button class="btn" data-a="importar">Importar backup</button><input id="arquivo" type="file" accept=".json,application/json" hidden></section>
    <section class="card"><h2>📲 Instalar no celular</h2>${instalado() ? '<p class="suave">O app já está instalado neste aparelho.</p>' : pedidoInstalar ? '<button class="btn forte" data-a="instalar" style="margin-top:12px">Instalar app</button>' : TEXTO_INSTALAR}</section>
    <p class="suave" style="text-align:center;margin-bottom:10px">Dario Mandarim, versão ${self.VERSAO}<br>Pinyin conferido com o <a href="https://cc-cedict.org" target="_blank" rel="noopener">CC-CEDICT</a> (CC BY-SA 4.0)</p>
    <button class="btn" data-a="procurar-versao">🔄 Procurar atualização</button>`;
}

/* ---------- Tempo de estudo: conta só com a tela aberta e você usando ---------- */
// guardarPendente: a sincronização lê do que está salvo, então os últimos segundos precisam estar lá.
let mexeu = Date.now(), pendente = 0;
function guardarPendente() { if (pendente) { pendente = 0; try { localStorage.setItem(CHAVE, JSON.stringify(D)); } catch (e) { /* salvar() avisa */ } } }
for (const e of ['pointerdown', 'keydown', 'scroll']) addEventListener(e, () => { mexeu = Date.now(); }, { passive: true });
setInterval(() => {
  if (document.hidden || $('#dialogo').open) return;
  const c = aba === 'cards' ? (cardAtual ? 'cards' : '') : aba === 'tons' ? (pergunta ? 'tons' : '') : aba === 'video' ? (passoDaTela() ? 'video' : '') : '';
  if (!c || (c !== 'video' && Date.now() - mexeu > 60000)) return; // no vídeo você não toca na tela
  meuUso()[c]++;
  if (++pendente >= 30) { pendente = 0; salvar(); }
  if (c !== 'video' && !D.feitos[iso()]) { if (fecharDia()) { salvar(); festa(); } }
}, 1000);

// Depois de cada resposta: salva, vê se o dia fechou e redesenha
function depoisDoEstudo(forcar) {
  const fechou = fecharDia();
  pendente = 0;
  salvar();
  desenhar(false, forcar);
  if (fechou) festa();
}
function festa() {
  const n = streak();
  abrirDialogo(`<div class="festa"><p style="font-size:64px;margin:0">🔥</p><h2>${n} ${n === 1 ? 'dia seguido' : 'dias seguidos'}!</h2><p>Você cumpriu tudo de hoje. 太棒了！</p><button class="btn forte" data-r="ok">Boa!</button></div>`).then(() => desenhar(false, true));
}

/* ---------- Instalar e backup ---------- */
let pedidoInstalar = null;
const instalado = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); pedidoInstalar = e; if (aba === 'ajustes') desenhar(); });
addEventListener('appinstalled', () => { pedidoInstalar = null; avisar('App instalado!', 'bom'); if (aba === 'ajustes') desenhar(); });
function exportar() {
  D.ultimoBackup = iso(); salvar();
  guardarArquivo(`dario-mandarim-${iso()}.json`, JSON.stringify(D, null, 1));
  desenhar(); avisar('Backup pronto. Guarde no Google Drive!', 'bom');
}
async function importar(arquivo) {
  let novo;
  try { novo = conferir(JSON.parse(await arquivo.text())); } catch (e) { return avisar('Este arquivo não é um backup do Dario Mandarim. Nada foi alterado.', 'ruim'); }
  if (!(await perguntar('Substituir seus dados?', `O backup tem ${Object.keys(novo.cards).length} palavras estudadas e ${Object.keys(novo.feitos).length} dias completos.\nTudo que está no app agora será trocado por ele${lerConta() ? ', também nos seus outros celulares' : ''}.`, 'Importar'))) return;
  const antes = D; D = novo;
  if (!salvar()) { D = antes; return; }
  cardAtual = null; pergunta = null;
  desenhar(true); avisar('Backup importado!', 'bom');
}

/* ---------- Avisos e janelas ---------- */
let relogioAviso, desfazer = null;
function avisar(txt, tipo = '', volta = null) {
  const a = $('#aviso');
  desfazer = volta;
  a.innerHTML = `<span>${esc(txt)}</span>${volta ? '<button data-a="desfazer">Desfazer</button>' : ''}`;
  a.className = `ver ${tipo} ${volta ? 'acao' : ''}`;
  ($('#dialogo').open ? $('#dialogo') : document.body).append(a);
  clearTimeout(relogioAviso);
  relogioAviso = setTimeout(() => { a.className = ''; }, volta ? 4000 : 2800);
}
function abrirDialogo(html) { // devolve o valor do botão tocado ('' se fechar)
  const d = $('#dialogo');
  document.body.append($('#aviso'));
  d.innerHTML = html;
  return new Promise((ok) => {
    d.onclick = (ev) => { const b = ev.target.closest('[data-r]'); if (b) d.close(b.dataset.r); };
    d.onclose = () => { document.body.append($('#aviso')); ok(d.returnValue); d.returnValue = ''; };
    d.returnValue = '';
    d.showModal();
  });
}
const perguntar = async (titulo, txt, sim) => (await abrirDialogo(`<h2>${esc(titulo)}</h2><p>${esc(txt)}</p><button class="btn forte centro" data-r="sim">${esc(sim)}</button><button class="btn centro" data-r="">Cancelar</button>`)) === 'sim';

/* ---------- Desenho da tela ---------- */
const TELAS = { hoje: telaHoje, cards: telaCards, pacote: telaPacote, tons: telaTons, video: telaVideo, ajustes: telaAjustes };
function desenhar(proTopo, forcar) {
  if (aba === 'video' && !proTopo && !forcar && $('.player') && chaveVideo === chaveDoVideo()) return; // não reinicia o vídeo
  $('#app').innerHTML = TELAS[aba]();
  for (const b of document.querySelectorAll('#nav button')) b.toggleAttribute('aria-current', false), b.dataset.v === (aba === 'pacote' ? 'cards' : aba) && b.setAttribute('aria-current', 'page');
  if (proTopo) scrollTo(0, 0);
}

const ACOES = {
  aba: (d) => { if (temFala) speechSynthesis.cancel(); if (pendente) { pendente = 0; salvar(); } aba = d.v; adiantar = false; desenhar(true); },
  falar: (d) => falar(d.t),
  virar: virarCard,
  nota: (d) => darNota(+d.g),
  'seguir-prova': () => { seguirProva = true; desenhar(true); },
  prova: () => { D.prova = !D.prova; seguirProva = false; const f = fecharDia(); salvar(); desenhar(); avisar(D.prova ? 'Modo prova ligado. Boa sorte!' : 'Modo prova desligado.', 'bom'); if (f) festa(); },
  nivel: (d) => { nivelTom = +d.v; pergunta = null; desenhar(); },
  'proxima-tom': proximaTom,
  tom: (d) => escolherTom(+d.i, +d.v),
  'ja-vi': jaVi,
  dificil,
  adiantar: () => { adiantar = true; desenhar(true, true); },
  'qual-video': (d) => { qualVideo = +d.v; desenhar(false, true); },
  'copiar-pedido': async () => { try { await navigator.clipboard.writeText(PEDIDO_PACOTE); avisar('Copiado! Troque o tema antes de enviar.', 'bom'); } catch (e) { avisar('Não consegui copiar neste navegador.', 'ruim'); } },
  'ler-pacote': () => { erroPacote = ''; try { previa = lerPacote(textoPacote); } catch (e) { erroPacote = e.message; previa = null; } desenhar(!!previa); },
  'salvar-pacote': salvarPacote,
  'cancelar-pacote': () => { previa = null; desenhar(true); },
  desfazer: () => { const f = desfazer; desfazer = null; f?.(); avisar('Desfeito.'); },
  'sync-agora': () => sincronizar(),
  'sair-conta': sairConta,
  exportar,
  importar: () => $('#arquivo').click(),
  instalar: async () => { const p = pedidoInstalar; pedidoInstalar = null; await p?.prompt(); desenhar(); },
  'procurar-versao': procurarVersao,
  'trocar-versao': () => registro?.waiting?.postMessage('trocar'),
};
document.addEventListener('click', (ev) => { const b = ev.target.closest('[data-a]'); if (b) ACOES[b.dataset.a](b.dataset, b); });
document.addEventListener('input', (ev) => { if (ev.target.dataset.c === 'pacote') textoPacote = ev.target.value; });
document.addEventListener('change', (ev) => {
  const c = ev.target;
  if (c.id === 'arquivo') { const f = c.files[0]; c.value = ''; if (f) importar(f); } else if (c.dataset.c === 'para-ja') paraJa = c.checked;
});
// Saiu do app: guarda o tempo. Voltou: se virou o dia, a tela vai para o dia novo
document.addEventListener('visibilitychange', () => {
  if (document.hidden) { if (pendente) { pendente = 0; salvar(); } return; }
  mexeu = Date.now();
  if (hojeVisto !== iso()) { hojeVisto = iso(); aba = 'hoje'; cardAtual = null; pergunta = null; adiantar = false; seguirProva = false; if (!$('#dialogo').open) desenhar(true); }
});

/* ---------- Versão nova do app (seus dados não são tocados) ---------- */
let registro = null;
const mostrarVersaoNova = () => { $('#nova').hidden = false; };
function acompanhar(w) { w?.addEventListener('statechange', () => { if (w.state === 'installed' && navigator.serviceWorker.controller) mostrarVersaoNova(); }); }
async function procurarVersao() {
  if (!registro) return avisar('Abra o app pelo endereço dele para atualizar.');
  avisar('Procurando...');
  try { await registro.update(); } catch (e) { return avisar('Sem internet agora. Tente de novo depois.'); }
  if (registro.waiting) return mostrarVersaoNova();
  avisar(registro.installing ? 'Baixando a versão nova...' : `Você já está na mais nova (${self.VERSAO}).`, 'bom');
}
desenhar(true);
navigator.storage?.persist?.().catch(() => {});
if ('serviceWorker' in navigator) {
  let tinha = !!navigator.serviceWorker.controller, recarregando = false;
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (!tinha) { tinha = true; return; }
    if (recarregando) return;
    recarregando = true;
    const d = document.querySelector('dialog[open]');
    if (d) d.addEventListener('close', () => location.reload(), { once: true }); else location.reload();
  });
  navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).then((r) => {
    registro = r;
    if (r.waiting) r.waiting.postMessage('trocar');
    acompanhar(r.installing);
    r.addEventListener('updatefound', () => acompanhar(r.installing));
  }).catch(() => {});
}
