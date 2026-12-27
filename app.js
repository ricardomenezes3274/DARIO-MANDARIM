'use strict';

/* ============================================================
   INÍCIO (trilha), AJUSTES, AVISOS E BOTÕES
   ============================================================ */
let aba = 'inicio'; // inicio | ajustes (a aula tem a própria tela, em aula.js)

function cartaoAula() {
  const a = aulaAtual(), meio = D.andamento[a.n];
  if (passou(a.n)) return `<section class="agora"><p class="rotulo">14 de 14</p><h1>Curso feito</h1>${botao('Conversar com o Claude', 'claude', 'forte')}${botao('Refazer a aula 14', 'aula', 'claro', 'data-n="14"')}</section>`;
  const p = meio ? montarPassosDaAula(a) : null;
  return `<section class="agora"><p class="rotulo">Aula ${a.n}</p><h1>${a.titulo}</h1><p class="texto">${maiuscula(a.cena)}</p>
    ${meio ? `<div class="progresso"><i style="transform:scaleX(${meio.i / (p.length - 1)})"></i></div>` : ''}${botao(meio ? 'Continuar' : 'Começar', 'aula', 'forte', `data-n="${a.n}"`)}</section>`;
}
function telaInicio() {
  const atual = aulaAtual().n, dias = streak(), semanas = ouvidoPorSemana();
  return `<div class="pagina"><header class="topo"><h2 class="marca">Mandarim</h2><p class="streak ${D.dias[iso()] ? 'hoje' : ''}" aria-label="${dias} ${dias === 1 ? 'dia seguido' : 'dias seguidos'}">${ICO.fogo}<b>${dias}</b></p><button class="so-ico" data-a="ajustes" aria-label="Ajustes">${ICO.ajustes}</button></header>
    ${estadoVoz() === 'falta' ? `<button class="faixa" data-a="ajustes"><b>Falta a voz chinesa</b><span>Ver como baixar</span></button>` : ''}
    ${cartaoAula()}
    <ol class="trilha">${AULAS.map((a) => {
    const estado = passou(a.n) ? 'feita' : a.n === atual ? 'atual' : 'bloqueada', clica = estado !== 'bloqueada';
    return `<li class="${estado}"><button data-a="aula" data-n="${a.n}" ${clica ? '' : 'disabled'} aria-label="Aula ${a.n}, ${esc(a.titulo)}, ${estado}"><span class="no">${estado === 'feita' ? ICO.ok : estado === 'atual' ? a.n : ICO.cadeado}</span><span class="nome">${a.titulo}</span></button></li>`;
  }).join('')}</ol>
    ${cartaoVozes()}
    ${semanas.length ? `<section class="ouvido"><h2>Teu ouvido para tons</h2><div class="semanas">${semanas.map(([d, [c, n]]) => `<div><b>${c} de ${n}</b><span class="coluna"><i style="height:${Math.round((100 * c) / n)}%"></i></span><small>${d === segundaDe(iso()) ? 'esta semana' : dataBR(d).slice(0, 5)}</small></div>`).join('')}</div></section>` : ''}</div>`;
}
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
let relogioAviso;
function avisar(txt) {
  const a = $('#aviso');
  a.textContent = txt; a.className = 'ver';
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
function desenhar(proTopo) {
  if (A) return; // no meio da aula, a sincronização não mexe na tela
  $('#app').innerHTML = aba === 'ajustes' ? telaAjustes() : telaInicio();
  if (proTopo) scrollTo(0, 0);
}
function aoMudarVoz() { if (!A && !ocupado()) desenhar(); } // chamado por som.js

const ACOES = {
  ...ACOES_AULA,
  ...ACOES_VOZ,
  aula: (d) => abrirAula(+d.n),
  ajustes: () => { aba = 'ajustes'; history.pushState({ ajustes: 1 }, ''); desenhar(true); },
  voltar: () => { if (history.state?.ajustes) history.back(); else { aba = 'inicio'; desenhar(true); } },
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
addEventListener('popstate', () => { if (A) fecharAula(); else { aba = 'inicio'; desenhar(true); } });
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
