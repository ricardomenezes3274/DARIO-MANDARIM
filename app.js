'use strict';

/* ============================================================
   ABAS, AJUSTES, AVISOS E BOTÕES
   ============================================================ */
let aba = 'hoje', abaAntes = 'hoje'; // hoje | cards | tons | assistir | progresso | ajustes (a aula tem a própria tela, em aula.js)
const TELAS = { hoje: telaHoje, cards: telaCards, tons: telaTons, assistir: telaAssistir, progresso: telaProgresso, ajustes: telaAjustes };

function telaAjustes() {
  const v = estadoVoz(), tema = localStorage.getItem('dario-mandarim-tema') || '';
  return `<div class="pagina"><header class="topo"><button class="so-ico" data-a="voltar" aria-label="Voltar">${ICO.volta}</button><h1 class="titulo">Ajustes</h1></header>
    <section class="bloco"><h2>Voz chinesa</h2><p class="suave">${v === 'ok' ? `Usando a voz ${esc(vozChinesa.name)}.` : v === 'talvez' ? 'O navegador não informou as vozes.' : 'Este aparelho não tem a voz chinesa. Por enquanto as frases tocam com uma gravação.'}</p>
      ${v === 'falta' ? ajudaVoz() : ''}${botao(`${ICO.som}Testar a voz`, 'frase-solta', 'claro')}</section>
    <section class="bloco"><h2>Aparência</h2><div class="segmentos" role="group">${[['', 'Automática'], ['claro', 'Clara'], ['escuro', 'Escura']].map(([k, n]) => `<button data-a="tema" data-v="${k}" aria-pressed="${tema === k}">${n}</button>`).join('')}</div></section>
    ${cartaoConta()}
    <section class="bloco"><h2>Backup</h2><div class="lado">${botao('Exportar', 'exportar', 'claro')}${botao('Importar', 'importar', 'claro')}</div><input id="arquivo" type="file" accept=".json,application/json" hidden></section>
    ${instalado() ? '' : `<section class="bloco"><h2>Instalar no celular</h2>${pedidoInstalar ? botao('Instalar', 'instalar', 'claro') : TEXTO_INSTALAR}</section>`}
    <section class="bloco"><h2>Créditos</h2><p class="suave">Gravações: <a href="https://github.com/hugolpz/audio-cmn" target="_blank" rel="noopener">Audio-CMN</a> (<a href="https://creativecommons.org/licenses/by-sa/4.0/deed.pt-br" target="_blank" rel="noopener">CC BY-SA 4.0</a>, 2015), Chen Wang, Yue Tan, Nicolas Vion, Hugo Pierre Lopez. O app junta os arquivos em sons.bin, corta o silêncio e iguala o volume.</p></section>
    <p class="versao">Versão ${self.VERSAO}</p>${botao('Procurar atualização', 'procurar-versao', 'claro')}</div>`;
}

/* ---------- Tema ---------- */
function aplicarTema() {
  const t = localStorage.getItem('dario-mandarim-tema') || '';
  if (t) document.documentElement.dataset.tema = t; else delete document.documentElement.dataset.tema;
  const escuro = t ? t === 'escuro' : matchMedia('(prefers-color-scheme: dark)').matches;
  $('meta[name=theme-color]').content = escuro ? '#101714' : '#f3f6f4';
}
matchMedia('(prefers-color-scheme: dark)').addEventListener?.('change', aplicarTema);

/* ---------- Instalar e backup ---------- */
let pedidoInstalar = null;
const instalado = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); pedidoInstalar = e; if (aba === 'ajustes') desenhar(); });
addEventListener('appinstalled', () => { pedidoInstalar = null; if (aba === 'ajustes') desenhar(); });
async function importar(arquivo) {
  let novo;
  try { novo = conferir(JSON.parse(await arquivo.text())); } catch (e) { return avisar('Este arquivo não é um backup do curso. Nada mudou.'); }
  if (!(await perguntar('Trocar teus dados?', `O backup tem ${Object.keys(novo.aulas).length} ${Object.keys(novo.aulas).length === 1 ? 'aula feita' : 'aulas feitas'}. O que está no app agora sai do lugar.`, 'Importar'))) return;
  const antes = D; D = novo;
  if (!salvar()) { D = antes; return; }
  desenhar(true); avisar('Backup importado.');
}

/* ---------- Avisos e janelas ---------- */
let relogioAviso, desfazer = null;
function avisar(txt, volta) { // volta: o que o botão Desfazer faz
  const a = $('#aviso');
  desfazer = typeof volta === 'function' ? volta : null;
  a.innerHTML = `<span>${esc(txt)}</span>${desfazer ? '<button data-a="desfazer">Desfazer</button>' : ''}`; a.className = `ver ${desfazer ? 'com-acao' : ''}`;
  ($('#dialogo').open ? $('#dialogo') : document.body).append(a);
  clearTimeout(relogioAviso);
  relogioAviso = setTimeout(() => { a.className = ''; }, 3500);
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
const perguntar = async (titulo, txt, sim) => (await abrirDialogo(`<h2>${esc(titulo)}</h2><p>${esc(txt)}</p><button class="btn forte" data-r="sim">${esc(sim)}</button><button class="btn claro" data-r="">Cancelar</button>`)) === 'sim';

/* ---------- Desenho e botões ---------- */
function desenhar(proTopo, forcar) {
  if (A) return; // no meio da aula, a sincronização não mexe na tela
  if (aba === 'assistir' && !forcar && $('.player')) return; // não reinicia o vídeo que está tocando
  const abertos = [...document.querySelectorAll('.por-aula')].map((x) => x.open);
  $('#app').innerHTML = TELAS[aba]();
  if (!proTopo) document.querySelectorAll('.por-aula').forEach((x, i) => { x.open = !!abertos[i]; });
  for (const b of document.querySelectorAll('#nav button')) if (b.dataset.v === aba) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current');
  $('#nav').hidden = aba === 'ajustes';
  if (proTopo) scrollTo(0, 0);
}
function aoMudarVoz() { if (!A && !ocupado()) desenhar(); } // chamado por som.js

const ACOES = {
  ...ACOES_AULA,
  ...ACOES_VOZ,
  ...ACOES_CARDS,
  ...ACOES_HOJE,
  ...ACOES_HISTORIA,
  ...ACOES_SEMANA,
  desfazer: () => { const f = desfazer; desfazer = null; f?.(); avisar('Desfeito.'); },
  aula: (d) => abrirAula(d.n),
  ajustes: () => { abaAntes = aba; aba = 'ajustes'; history.pushState({ ajustes: 1 }, ''); desenhar(true); },
  voltar: () => { if (history.state?.ajustes) history.back(); else { aba = abaAntes; desenhar(true, true); } },
  'frase-solta': (d, b) => tocarBotao(b, () => { liberarSom(); return tocarFrase('nihao'); }),
  tema: (d) => { if (d.v) localStorage.setItem('dario-mandarim-tema', d.v); else localStorage.removeItem('dario-mandarim-tema'); aplicarTema(); desenhar(); },
  'sync-agora': () => sincronizar(),
  'sair-conta': sairConta,
  exportar: () => guardarArquivo(`dario-mandarim-${iso()}.json`, JSON.stringify(D, null, 1)),
  importar: () => $('#arquivo').click(),
  instalar: async () => { const p = pedidoInstalar; pedidoInstalar = null; await p?.prompt(); desenhar(); },
  'procurar-versao': procurarVersao,
  'trocar-versao': () => registro?.waiting?.postMessage('trocar'),
};
document.addEventListener('click', (ev) => { const b = ev.target.closest('[data-a]'); if (b && !b.disabled) ACOES[b.dataset.a]?.(b.dataset, b); });
document.addEventListener('change', (ev) => { const c = ev.target; if (c.id === 'arquivo') { const f = c.files[0]; c.value = ''; if (f) importar(f); } });
document.addEventListener('input', (ev) => { if (ev.target.dataset.c === 'busca') { buscaCards = ev.target.value; $('#achados').innerHTML = resultadoBusca(); } });
addEventListener('popstate', () => { if (A) fecharAula(); else if (aba === 'ajustes') { aba = abaAntes; desenhar(true, true); } });
document.addEventListener('visibilitychange', () => { if (document.hidden) pararSom(); else if (!A && !$('#dialogo').open && !ocupado()) desenhar(); });

/* ---------- Versão nova do app (os dados não são tocados) ---------- */
let registro = null;
const mostrarVersaoNova = () => { $('#nova').hidden = false; };
function acompanhar(w) { w?.addEventListener('statechange', () => { if (w.state === 'installed' && navigator.serviceWorker.controller) mostrarVersaoNova(); }); }
async function procurarVersao() {
  if (!registro) return avisar('Abre o app pelo endereço dele para atualizar.');
  avisar('Procurando...');
  try { await registro.update(); } catch (e) { return avisar('Sem internet agora. Tenta de novo depois.'); }
  if (registro.waiting) return mostrarVersaoNova();
  avisar(registro.installing ? 'Baixando a versão nova...' : `Já é a mais nova (${self.VERSAO}).`);
}
aplicarTema();
if (history.state) history.replaceState(null, '');
desenhar(true);
lerVozes().then(() => { if (vozesGuardadas.length && !ocupado()) desenhar(); });
navigator.storage?.persist?.().catch(() => {});
if ('serviceWorker' in navigator) {
  let tinha = !!navigator.serviceWorker.controller, recarregando = false;
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (!tinha) { tinha = true; return; }
    if (recarregando) return;
    recarregando = true;
    location.reload();
  });
  navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).then((r) => {
    registro = r;
    if (r.waiting) r.waiting.postMessage('trocar');
    acompanhar(r.installing);
    r.addEventListener('updatefound', () => acompanhar(r.installing));
  }).catch(() => {});
}
