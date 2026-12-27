'use strict';

/* ============================================================
   HOJE, TONS, ASSISTIR E PROGRESSO
   ============================================================ */
const cabecalho = (titulo) => `<header class="topo"><h1 class="titulo marca">${titulo}</h1><button class="so-ico" data-a="ajustes" aria-label="Ajustes">${ICO.ajustes}</button></header>`;
const nomeParte = (p) => `Aula ${p.n}${p.base ? ', parte 2' : AULAS[p.n - 1].p2 ? ', parte 1' : ''}`;

/* ---------- O caminho do dia ---------- */
// Vídeo de cada aula: posição no curso de pinyin do Litao (videos.js)
const VIDEO_DA_AULA = { 1: 2, 2: 6, 3: 3, 4: 7, 6: 4, 7: 8, 8: 5, 11: 9, 12: 10, 13: 11 };
const SOM_DO_VIDEO = { 1: 'vogais e tons', 2: 'sh, ch, zh, r', 3: 'b, p, m, f', 4: 'x, q, j', 6: 'd, t, n, l, g, k, h', 7: 'vogais juntas', 8: 's, c, z', 11: 'três vogais juntas', 12: 'finais com n', 13: 'finais com ng' };
const videoDe = (n) => { const v = self.VIDEOS.find((l) => l.id === 'pinyin').videos[VIDEO_DA_AULA[n] - 1]; return v && { n, id: v[0], seg: v[1], titulo: v[2], som: SOM_DO_VIDEO[n] }; };

const ultimaFeita = () => PARTES.filter((p) => feita(p.k)).at(-1) || null;
function caminho() {
  const h = diaDe(iso()), corrido = h.c > 0, passos = [], ultima = ultimaFeita(), proxima = parteAtual(), aprendeuAntes = itensLiberados({ antes: true }).length > 0;
  if (aprendeuAntes) {
    const f = filaCards({ antes: true });
    passos.push({ id: 'revisar', nome: 'Revisar', oque: f.total ? `${f.total} ${f.total === 1 ? 'card' : 'cards'}` : h.r ? `${h.r} ${h.r === 1 ? 'resposta' : 'respostas'}` : 'nenhum card venceu', min: 6, feito: !f.total, a: 'cards', x: 'data-antes="1"' });
  }
  const daAula = h.a ? ultima : proxima;
  if (daAula) {
    const meio = D.andamento[daAula.k];
    passos.push({ id: 'aula', nome: nomeParte(daAula), oque: corrido && !h.a ? 'só a metade' : daAula.titulo, min: corrido ? 8 : 15, feito: h.a > 0 || (corrido && h.m > 0), a: 'aula', x: `data-n="${daAula.k}"`, meio: !!meio });
  }
  if (!corrido) {
    const doTom = ultima && AULAS[ultima.n - 1], n = (daAula || ultima)?.n, v = videoDe(n);
    if (daAula || doTom) passos.push({ id: 'tons', nome: 'Tons', oque: doTom ? tonsDaAula(doTom) : 'com as sílabas da aula', min: 4, feito: h.t > 0, a: 'tons-dia', x: '', preso: !doTom });
    if (v) passos.push({ id: 'assistir', nome: 'Assistir', oque: v.som, min: Math.max(5, Math.round(v.seg / 60)), feito: h.v > 0, a: 'aba', x: 'data-v="assistir"', preso: !feita(String(n)) });
  }
  return { passos, corrido, proximo: passos.find((p) => !p.feito) || null };
}
const tonsDaAula = (a) => [...new Set(a.tom.pares.flat().map((p) => p.sil[0][0]))].slice(0, 4).join(', ');
// O dia vale quando termina uma parte da aula. No dia corrido, revisão e metade bastam. Curso todo feito: a revisão.
function fecharDia() {
  if (D.dias[iso()]) return;
  const h = diaDe(iso()), { passos, corrido } = caminho();
  if (h.a || (corrido && passos.every((p) => p.feito)) || (!parteAtual() && h.r > 0 && passos[0]?.feito)) { D.dias[iso()] = 1; salvar(); }
}
function telaHoje() {
  const { passos, corrido, proximo } = caminho(), dias = streak(), falta = passos.filter((p) => !p.feito).reduce((s, p) => s + p.min, 0);
  const verbo = { revisar: 'Revisar', aula: proximo?.meio ? 'Continuar a aula' : 'Começar a aula', tons: 'Treinar tons', assistir: 'Assistir' };
  return `<div class="pagina"><header class="topo"><h1 class="titulo marca">Hoje</h1><p class="streak ${D.dias[iso()] ? 'hoje' : ''}" aria-label="${dias} ${dias === 1 ? 'dia seguido' : 'dias seguidos'}">${ICO.fogo}<b>${dias}</b></p><button class="so-ico" data-a="ajustes" aria-label="Ajustes">${ICO.ajustes}</button></header>
    ${estadoVoz() === 'falta' ? '<button class="faixa" data-a="ajustes"><b>Falta a voz chinesa</b><span>Ver como baixar</span></button>' : ''}
    <section class="agora dia"><p class="rotulo">${proximo ? `${corrido ? 'Dia corrido, ' : ''}uns ${falta} min` : 'Por hoje é isso'}</p>
      <ol class="caminho">${passos.map((p, i) => `<li class="${p.feito ? 'feita' : p === proximo ? 'atual' : ''}"><button data-a="${p.a}" ${p.x} ${p.preso ? 'disabled' : ''}><span class="no">${p.feito ? ICO.ok : i + 1}</span><span class="nome">${p.nome}<small>${p.oque}</small></span><span class="min">${p.feito ? '' : `${p.min} min`}</span></button></li>`).join('')}</ol>
      ${proximo ? botao(verbo[proximo.id], proximo.a, 'forte', proximo.x) : parteAtual() ? botao('Fazer mais uma parte', 'aula', 'claro', `data-n="${parteAtual().k}"`) : botao('Conversar com o Claude', 'claude', 'claro')}</section>
    ${corrido && proximo ? botao('Fazer o dia inteiro', 'corrido', 'claro') : !corrido && !D.dias[iso()] && parteAtual() ? botao('Dia corrido, só 10 min', 'corrido', 'claro') : ''}</div>`;
}
// Chamado a cada avanço dentro da aula: no dia corrido, a metade já vale
function passouDaMetade() {
  if (!A || A.sessao || A.metade || !diaDe(iso()).c || diaDe(iso()).m || fracao() - A.de < 0.5) return false;
  A.metade = true;
  meuDia().m = 1; salvar(); fecharDia();
  const { proximo } = caminho();
  tela(`<div class="selo">${ICO.ok}</div><h1>Metade feita</h1><p class="texto">${proximo ? 'Agora falta só a revisão.' : 'O dia de hoje já vale.'}</p>`, `${botao('Seguir na aula', 'seguir-aula', 'claro')}${botao('Parar por hoje', 'sair-aula', 'forte')}`, 'final');
  return true;
}

/* ---------- Tons ---------- */
const NIVEIS = [{ n: 1, tons: [1, 4] }, { n: 2, tons: [2, 3] }, { n: 3, tons: [1, 2] }, { n: 4, tons: [3, 4] }, { n: 5, tons: [1, 2, 3, 4] }];
const PERGUNTAS_NIVEL = 20;
const paresDe = (a, v) => a.tom.pares.filter((par) => { const t = par.map((p) => p.sil[0][1]); return v.tons.length === 4 ? a.tom.quatro : t[0] !== t[1] && t.every((x) => v.tons.includes(x)); });
const paresDoNivel = (v) => AULAS.filter((a) => feita(a.k)).flatMap((a) => paresDe(a, v));
const liberaNivel = (v) => AULAS.find((a) => paresDe(a, v).length).n;
const passouNivel = (n) => (D.niveis[n] ? D.niveis[n][0] / D.niveis[n][1] >= META : false);
const nivelAtual = () => NIVEIS.find((v) => !passouNivel(v.n) && paresDoNivel(v).length) || NIVEIS.filter((v) => paresDoNivel(v).length).at(-1);
function treinarTons(pares, perguntas, extra) {
  const mostrar = [];
  for (const p of pares.flat()) if (!mostrar.some((x) => x.sil[0][1] === p.sil[0][1])) mostrar.push(p);
  mostrar.sort((a, b) => a.sil[0][1] - b.sil[0][1]);
  const tom = { pares, perguntas, mostrar };
  abrirSessao([...mostrar.map((p) => ({ t: 'mostrar', p })), { t: 'treino', peso: perguntas }, { t: 'fim-sessao' }], { aula: { n: 0, tom }, tom: sequenciaDeTons(tom), certasTom: 0, ...extra });
}
function telaTons() {
  const v = nivelAtual();
  if (!v) return `<div class="pagina">${cabecalho('Tons')}<section class="agora"><h1>Ainda sem sílabas</h1><p class="texto">A aula 1 libera o treino de tons.</p>${botao('Ir para a aula 1', 'aula', 'forte', 'data-n="1"')}</section></div>`;
  const nome = (x) => (x.tons.length === 4 ? 'Os quatro' : x.tons.map((t) => `${t}º`).join(' e '));
  return `<div class="pagina">${cabecalho('Tons')}<section class="agora"><p class="rotulo">Nível ${v.n}</p><h1>${nome(v)}</h1><div class="curvas">${v.tons.map((t) => `<span class="t${t}">${curva(t)}${TONS[t].faz}</span>`).join('')}</div>${botao('Treinar', 'nivel', 'forte', `data-v="${v.n}"`)}</section>
    <ol class="caminho solto">${NIVEIS.map((x) => { const abre = paresDoNivel(x).length > 0, r = D.niveis[x.n]; return `<li class="${passouNivel(x.n) ? 'feita' : x === v ? 'atual' : ''}"><button data-a="nivel" data-v="${x.n}" ${abre ? '' : 'disabled'}><span class="no">${passouNivel(x.n) ? ICO.ok : abre ? x.n : ICO.cadeado}</span><span class="nome">${nome(x)}<small>${!abre ? `A aula ${liberaNivel(x)} libera` : r ? `Melhor: ${r[0]} de ${r[1]}` : 'Para passar: 16 de 20'}</small></span></button></li>`; }).join('')}</ol></div>`;
}

/* ---------- Assistir ---------- */
let videoAberto = null;
function telaAssistir() {
  const l = Object.keys(VIDEO_DA_AULA).map((n) => videoDe(+n)), livres = l.filter((v) => feita(String(v.n)));
  if (!livres.length) return `<div class="pagina">${cabecalho('Assistir')}<section class="agora"><h1>Ainda sem vídeo</h1><p class="texto">A aula 1 libera o primeiro: vogais e tons.</p>${botao('Ir para a aula 1', 'aula', 'forte', 'data-n="1"')}</section></div>`;
  const v = livres.find((x) => x.n === videoAberto) || livres.find((x) => !D.vistos[x.id]) || livres.at(-1), link = `https://www.youtube.com/watch?v=${v.id}`;
  return `<div class="pagina">${cabecalho('Assistir')}
    <section class="agora filme"><div class="player"><iframe src="https://www.youtube-nocookie.com/embed/${v.id}?playsinline=1&rel=0&hl=pt" title="${esc(v.titulo)}" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe></div>
      <p class="rotulo">Aula ${v.n}, ${Math.round(v.seg / 60)} min</p><h1 class="media">${maiuscula(v.som)}</h1>
      ${botao(D.vistos[v.id] ? 'Vi de novo' : 'Já vi', 'ja-vi', 'forte', `data-v="${v.id}"`)}<a class="link" href="${link}" target="_blank" rel="noopener">Abrir no YouTube</a></section>
    <ol class="caminho solto">${l.map((x) => { const abre = livres.includes(x); return `<li class="${D.vistos[x.id] ? 'feita' : x === v ? 'atual' : ''}"><button data-a="video" data-v="${x.n}" ${abre ? '' : 'disabled'}><span class="no">${D.vistos[x.id] ? ICO.ok : abre ? x.n : ICO.cadeado}</span><span class="nome">${maiuscula(x.som)}<small>${abre ? `Aula ${x.n}` : `A aula ${x.n} libera`}</small></span></button></li>`; }).join('')}</ol></div>`;
}

/* ---------- Progresso ---------- */
function recorde() {
  let melhor = 0, n = 0, antes = null;
  for (const d of Object.keys(D.dias).sort()) { n = antes && somaDias(antes, 1) === d ? n + 1 : 1; antes = d; melhor = Math.max(melhor, n); }
  return melhor;
}
function telaProgresso() {
  const atual = parteAtual()?.k, dias = streak(), semanas = ouvidoPorSemana(), frases = frasesSabidas().length;
  return `<div class="pagina">${cabecalho('Progresso')}
    <div class="numeros tres"><div><b>${dias}</b><span>${dias === 1 ? 'dia seguido' : 'dias seguidos'}</span></div><div><b>${recorde()}</b><span>recorde</span></div><div><b>${frases}</b><span>${frases === 1 ? 'frase' : 'frases'}</span></div></div>
    ${semanas.length ? `<section class="ouvido"><h2>Teu ouvido para tons</h2><div class="semanas">${semanas.map(([d, [c, n]]) => `<div><b>${c} de ${n}</b><span class="coluna"><i style="height:${Math.round((100 * c) / n)}%"></i></span><small>${d === segundaDe(iso()) ? 'esta semana' : dataBR(d).slice(0, 5)}</small></div>`).join('')}</div></section>` : ''}
    ${cartaoVozes()}
    <section class="grupo"><h2>Aulas</h2><ol class="trilha">${PARTES.map((p) => {
    const estado = passou(p.k) ? 'feita' : p.k === atual ? 'atual' : feita(p.k) || D.andamento[p.k] ? 'aberta' : 'bloqueada';
    return `<li class="${estado}"><button data-a="aula" data-n="${p.k}" ${estado === 'bloqueada' ? 'disabled' : ''} aria-label="${nomeParte(p)}, ${esc(p.titulo)}, ${estado}"><span class="no">${estado === 'feita' ? ICO.ok : estado === 'bloqueada' ? ICO.cadeado : p.n}</span><span class="nome">${p.titulo}${AULAS[p.n - 1].p2 ? `<small>Parte ${p.base ? 2 : 1}</small>` : ''}</span></button></li>`;
  }).join('')}</ol></section>
    ${feita('5') ? botao('Conversar com o Claude', 'claude', 'claro') : ''}</div>`;
}

const ACOES_HOJE = {
  aba: (d) => { pararSom(); aba = d.v; desenhar(true, true); },
  corrido: () => { const m = meuDia(); if (diaDe(iso()).c) { for (const k in D.diario) if (k.startsWith(iso())) D.diario[k].c = 0; } else m.c = 1; salvar(); fecharDia(); desenhar(true); },
  'seguir-aula': () => { if (A.passos[A.i].t === 'pratica' && !A.fila.length) avancar(); else mostrarPasso(); },
  'tons-dia': () => { const a = AULAS[ultimaFeita().n - 1]; treinarTons(a.tom.pares, 10, { titulo: 'Tons feitos', aoFim: () => { meuDia().t = 1; } }); },
  nivel: (d) => {
    const v = NIVEIS[d.v - 1];
    treinarTons(paresDoNivel(v), PERGUNTAS_NIVEL, { nivel: v.n, aoFim: () => {
      const c = A.certasTom, antes = D.niveis[v.n]?.[0] || 0, sobe = c / PERGUNTAS_NIVEL >= META;
      D.niveis[v.n] = [Math.max(antes, c), PERGUNTAS_NIVEL]; meuDia().t = 1;
      A.titulo = sobe ? `Nível ${v.n} feito` : 'Treino feito';
      const prox = NIVEIS[v.n];
      A.sub = sobe ? (prox && !paresDoNivel(prox).length ? `O nível ${prox.n} abre na aula ${liberaNivel(prox)}.` : '') : 'Com 16 de 20 tu passa de nível.';
    } });
  },
  video: (d) => { videoAberto = +d.v; desenhar(true, true); },
  'ja-vi': (d) => { D.vistos[d.v] = iso(); meuDia().v = 1; videoAberto = null; salvar(); fecharDia(); aba = 'hoje'; desenhar(true, true); },
};
