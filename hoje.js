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

// As outras listas abrem aos poucos. A de sábado, quando as histórias com plano acabam.
const LISTAS_LIVRES = [{ id: 'iniciante', parte: '5' }, { id: 'real', parte: '10' }, { id: 'hsk23', parte: '14' }, { id: 'sabado' }];
const listaAberta = (l) => (l.parte ? feita(l.parte) : HISTORIAS.every((x) => D.vistos[x.id]));
const videosDaLista = ({ id }) => { const l = self.VIDEOS.find((x) => x.id === id); return l.videos.map(([v, seg, titulo, fora]) => ({ id: v, seg, titulo, som: titulo, rotulo: l.nome, fora: fora === 1 })); };
const proximoDaLista = () => { for (const l of LISTAS_LIVRES) if (listaAberta(l)) { const v = videosDaLista(l).find((x) => !x.fora && !D.vistos[x.id]); if (v) return v; } return null; };
const DE_NOVO = `${CHAVE}-de-novo`; // vídeo que ele achou difícil: volta no dia seguinte (só neste aparelho)
const lerDeNovo = () => { try { return JSON.parse(localStorage.getItem(DE_NOVO)) || {}; } catch (e) { return {}; } };
const acharVideo = (id) => Object.keys(VIDEO_DA_AULA).map((n) => videoDe(+n)).concat(LISTAS_LIVRES.flatMap(videosDaLista)).find((v) => v.id === id);
// O vídeo do dia: o difícil de ontem, o da aula ou o próximo de uma lista já aberta
function videoDoDia(n) {
  const r = lerDeNovo(), daAula = videoDe(n), novo = (v) => !D.vistos[v.id] || D.vistos[v.id] === iso();
  if (r.id && r.dia < iso() && (D.vistos[r.id] || '') <= r.dia) return acharVideo(r.id);
  return daAula && novo(daAula) ? daAula : proximoDaLista() || daAula;
}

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
    const doTom = ultima && AULAS[ultima.n - 1], n = (daAula || ultima)?.n, v = videoDoDia(n), hist = meioDia(iso()).getDay() === 6 && ultima && proximaHistoria();
    if (daAula || doTom) passos.push({ id: 'tons', nome: 'Tons', oque: doTom ? tonsDaAula(doTom) : 'com as sílabas da aula', min: 4, feito: h.t > 0, a: 'tons-dia', x: '', preso: !doTom });
    if (hist) passos.push({ id: 'assistir', nome: 'História', oque: hist.titulo, min: 10, feito: h.v > 0, a: 'historia', x: `data-v="${hist.id}"`, historia: true });
    else if (v) passos.push({ id: 'assistir', nome: 'Assistir', oque: v.n ? v.som : v.rotulo, min: Math.max(5, Math.round(v.seg / 60)), feito: h.v > 0, a: 'aba', x: 'data-v="assistir"', preso: v.n ? !feita(String(v.n)) : false });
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
  const verbo = { revisar: 'Revisar', aula: proximo?.meio ? 'Continuar a aula' : 'Começar a aula', tons: 'Treinar tons', assistir: proximo?.historia ? 'Ver a história' : 'Assistir' };
  return `<div class="pagina"><header class="topo"><h1 class="titulo marca">Hoje</h1><p class="streak ${D.dias[iso()] ? 'hoje' : ''}" aria-label="${dias} ${dias === 1 ? 'dia seguido' : 'dias seguidos'}">${ICO.fogo}<b>${dias}</b></p><button class="so-ico" data-a="ajustes" aria-label="Ajustes">${ICO.ajustes}</button></header>
    ${estadoVoz() === 'falta' ? '<button class="faixa" data-a="ajustes"><b>Falta a voz chinesa</b><span>Ver como baixar</span></button>' : ''}
    <section class="agora dia"><p class="rotulo">${proximo ? `${corrido ? 'Dia corrido, ' : ''}uns ${falta} min` : 'Por hoje é isso'}</p>
      <ol class="caminho">${passos.map((p, i) => `<li class="${p.feito ? 'feita' : p === proximo ? 'atual' : ''}"><button data-a="${p.a}" ${p.x} ${p.preso ? 'disabled' : ''}><span class="no">${p.feito ? ICO.ok : i + 1}</span><span class="nome">${p.nome}<small>${p.oque}</small></span><span class="min">${p.feito ? '' : `${p.min} min`}</span></button></li>`).join('')}</ol>
      ${!proximo && meioDia(iso()).getDay() === 0 && semanaParaVer() ? botao('Ver tua semana', 'semana', 'forte') : ''}${proximo ? botao(verbo[proximo.id], proximo.a, 'forte', proximo.x) : parteAtual() ? botao('Fazer mais uma parte', 'aula', 'claro', `data-n="${parteAtual().k}"`) : botao('Conversar com o Claude', 'claude', 'claro')}</section>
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
const NIVEIS = [{ n: 1, tons: [1, 4] }, { n: 2, tons: [2, 3] }, { n: 3, tons: [1, 2] }, { n: 4, tons: [3, 4] }, { n: 5, tons: [1, 2, 3, 4] }, { n: 6, tons: [1, 2, 3, 4], duas: true }];
const PERGUNTAS_NIVEL = 20;
const paresDe = (a, v) => a.tom.pares.filter((par) => { const t = par.map((p) => p.sil[0][1]); return v.tons.length === 4 ? a.tom.quatro : t[0] !== t[1] && t.every((x) => v.tons.includes(x)); });
// Nível 6: palavras de duas sílabas que as aulas feitas já ensinaram, sem as de sílaba fraca
const palavrasDuplas = () => [...new Map(PARTES.filter((p) => feita(p.k)).flatMap((p) => p.frases).flatMap((f) => f.w).filter((w) => w.sil.length === 2 && w.sil.every(([, t]) => t)).map((w) => [w.k, { ...w, pont: '' }])).values()];
const desenhoDe = (w) => w.sil.map(([, t]) => t).join('');
function paresDuplos() {
  if (!feita('10')) return [];
  const l = palavrasDuplas();
  return baguncar(l.flatMap((a, i) => l.slice(i + 1).filter((b) => desenhoDe(a) !== desenhoDe(b)).map((b) => [a, b])));
}
const paresDoNivel = (v) => v.duas ? paresDuplos() : AULAS.filter((a) => feita(a.k)).flatMap((a) => paresDe(a, v));
const liberaNivel = (v) => v.duas ? 10 : AULAS.find((a) => paresDe(a, v).length).n;
const passouNivel = (n) => (D.niveis[n] ? D.niveis[n][0] / D.niveis[n][1] >= META : false);
const nivelAtual = () => NIVEIS.find((v) => !passouNivel(v.n) && paresDoNivel(v).length) || NIVEIS.filter((v) => paresDoNivel(v).length).at(-1);
function treinarTons(pares, perguntas, extra) {
  const mostrar = pares[0][0].sil.length > 1 ? pares[0] : [];
  if (!mostrar.length) for (const p of pares.flat()) if (!mostrar.some((x) => x.sil[0][1] === p.sil[0][1])) mostrar.push(p);
  if (mostrar !== pares[0]) mostrar.sort((a, b) => a.sil[0][1] - b.sil[0][1]);
  const tom = { pares, perguntas, mostrar };
  abrirSessao([...mostrar.map((p) => ({ t: 'mostrar', p })), { t: 'treino', peso: perguntas }, { t: 'fim-sessao' }], { aula: { n: 0, tom }, tom: sequenciaDeTons(tom), certasTom: 0, ...extra });
}
function telaTons() {
  const v = nivelAtual();
  if (!v) return `<div class="pagina">${cabecalho('Tons')}<section class="agora"><h1>Ainda sem sílabas</h1><p class="texto">A aula 1 libera o treino de tons.</p>${botao('Ir para a aula 1', 'aula', 'forte', 'data-n="1"')}</section></div>`;
  const nome = (x) => (x.duas ? 'Duas sílabas' : x.tons.length === 4 ? 'Os quatro' : x.tons.map((t) => `${t}º`).join(' e '));
  return `<div class="pagina">${cabecalho('Tons')}<section class="agora"><p class="rotulo">Nível ${v.n}</p><h1>${nome(v)}</h1><div class="curvas">${v.tons.map((t) => `<span class="t${t}">${curva(t)}${TONS[t].faz}</span>`).join('')}</div>${botao('Treinar', 'nivel', 'forte', `data-v="${v.n}"`)}</section>
    <ol class="caminho solto">${NIVEIS.map((x) => { const abre = paresDoNivel(x).length > 0, r = D.niveis[x.n]; return `<li class="${passouNivel(x.n) ? 'feita' : x === v ? 'atual' : ''}"><button data-a="nivel" data-v="${x.n}" ${abre ? '' : 'disabled'}><span class="no">${passouNivel(x.n) ? ICO.ok : abre ? x.n : ICO.cadeado}</span><span class="nome">${nome(x)}<small>${!abre ? `A aula ${liberaNivel(x)} libera` : r ? `Melhor: ${r[0]} de ${r[1]}` : 'Para passar: 16 de 20'}</small></span></button></li>`; }).join('')}</ol></div>`;
}

/* ---------- Assistir ---------- */
let videoAberto = null;
function telaAssistir() {
  const l = Object.keys(VIDEO_DA_AULA).map((n) => videoDe(+n)), livres = l.filter((v) => feita(String(v.n)));
  if (!livres.length) return `<div class="pagina">${cabecalho('Assistir')}<section class="agora"><h1>Ainda sem vídeo</h1><p class="texto">A aula 1 libera o primeiro: vogais e tons.</p>${botao('Ir para a aula 1', 'aula', 'forte', 'data-n="1"')}</section></div>`;
  const doDia = videoDoDia((parteAtual() || ultimaFeita()).n);
  const v = (videoAberto && acharVideo(videoAberto)) || (doDia && (!doDia.n || livres.some((x) => x.n === doDia.n)) ? doDia : null) || livres.find((x) => !D.vistos[x.id]) || livres.at(-1);
  const linha = (x, { a = 'video', n = '', nome, sub, abre = true }) => `<li class="${D.vistos[x.id] ? 'feita' : x.id === v.id ? 'atual' : ''}"><button data-a="${a}" data-v="${x.id}" ${abre ? '' : 'disabled'}><span class="no">${D.vistos[x.id] ? ICO.ok : abre ? n : ICO.cadeado}</span><span class="nome">${esc(nome)}<small>${sub}</small></span></button></li>`;
  return `<div class="pagina">${cabecalho('Assistir')}
    <section class="agora filme">${v.fora ? '' : tocador_(v.id, v.titulo)}
      <p class="rotulo">${v.n ? `Aula ${v.n}` : v.rotulo}, ${Math.max(1, Math.round(v.seg / 60))} min</p><h1 class="media ${v.n ? '' : 'titulo-video'}">${esc(maiuscula(v.som))}</h1>
      ${botao(D.vistos[v.id] ? 'Vi de novo' : 'Já vi', 'ja-vi', 'forte', `data-v="${v.id}"`)}${botao('Difícil, ver de novo amanhã', 'dificil', 'claro', `data-v="${v.id}"`)}${linkVideo(v.id)}</section>
    <section class="grupo"><h2>Histórias de sábado</h2><ol class="caminho solto">${HISTORIAS.map((x, i) => linha(x, { a: 'historia', n: i + 1, nome: x.titulo, sub: `${x.palavras.length} palavras` })).join('')}</ol></section>
    <section class="grupo"><h2>Outras listas</h2>${LISTAS_LIVRES.map((l) => { const vs = videosDaLista(l), nome = self.VIDEOS.find((x) => x.id === l.id).nome; return listaAberta(l) ? `<details class="por-aula"><summary><b>${nome}</b><span>${vs.filter((x) => D.vistos[x.id]).length} de ${vs.length}</span></summary><ol class="caminho solto">${vs.map((x, i) => linha(x, { n: i + 1, nome: x.titulo, sub: `${Math.max(1, Math.round(x.seg / 60))} min${x.fora ? ', só no YouTube' : ''}` })).join('')}</ol></details>` : `<p class="lista-presa">${ICO.cadeado}<span><b>${nome}</b><small>${l.parte ? `A aula ${l.parte} libera` : 'Abre depois das histórias de sábado'}</small></span></p>`; }).join('')}</section>
    <section class="grupo"><h2>Sons das aulas</h2><ol class="caminho solto">${l.map((x) => { const abre = livres.some((y) => y.n === x.n); return linha(x, { n: x.n, nome: maiuscula(x.som), sub: abre ? `Aula ${x.n}` : `A aula ${x.n} libera`, abre }); }).join('')}</ol></section></div>`;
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
    <div class="lado acoes">${semanaParaVer() ? botao('Tua semana', 'semana', 'claro') : ''}${feita('5') ? botao('Conversar com o Claude', 'claude', 'claro') : ''}</div>
    ${cartaoMedalhas()}${cartaoVozes()}
    <section class="grupo"><h2>Aulas</h2><ol class="trilha">${PARTES.map((p) => {
    const estado = passou(p.k) ? 'feita' : p.k === atual ? 'atual' : feita(p.k) || D.andamento[p.k] ? 'aberta' : 'bloqueada';
    return `<li class="${estado}"><button data-a="aula" data-n="${p.k}" ${estado === 'bloqueada' ? 'disabled' : ''} aria-label="${nomeParte(p)}, ${esc(p.titulo)}, ${estado}"><span class="no">${estado === 'feita' ? ICO.ok : estado === 'bloqueada' ? ICO.cadeado : p.n}</span><span class="nome">${p.titulo}${AULAS[p.n - 1].p2 ? `<small>Parte ${p.base ? 2 : 1}</small>` : ''}</span></button></li>`;
  }).join('')}</ol></section></div>`;
}

const ACOES_HOJE = {
  aba: (d) => { pararSom(); aba = d.v; desenhar(true, true); },
  corrido: () => { const m = meuDia(); if (diaDe(iso()).c) { for (const k in D.diario) if (k.startsWith(iso())) D.diario[k].c = 0; } else m.c = 1; salvar(); fecharDia(); desenhar(true); },
  'seguir-aula': () => { if (A.passos[A.i].t === 'pratica' && !A.fila.length) avancar(); else mostrarPasso(); },
  'tons-dia': () => { const a = AULAS[ultimaFeita().n - 1]; treinarTons(a.tom.pares, 10, { titulo: 'Tons feitos', aoFim: () => { meuDia().t = 1; } }); },
  nivel: (d) => {
    const v = NIVEIS[d.v - 1];
    treinarTons(v.duas ? paresDoNivel(v).slice(0, PERGUNTAS_NIVEL) : paresDoNivel(v), PERGUNTAS_NIVEL, { nivel: v.n, aoFim: () => {
      const c = A.certasTom, antes = D.niveis[v.n]?.[0] || 0, sobe = c / PERGUNTAS_NIVEL >= META;
      D.niveis[v.n] = [Math.max(antes, c), PERGUNTAS_NIVEL]; meuDia().t = 1;
      A.titulo = sobe ? `Nível ${v.n} feito` : 'Treino feito';
      const prox = NIVEIS[v.n];
      A.sub = sobe ? (prox && !paresDoNivel(prox).length ? `O nível ${prox.n} abre na aula ${liberaNivel(prox)}.` : '') : 'Com 16 de 20 tu passa de nível.';
    } });
  },
  video: (d) => { videoAberto = d.v; desenhar(true, true); },
  dificil: (d) => { localStorage.setItem(DE_NOVO, JSON.stringify({ id: d.v, dia: iso() })); meuDia().v = 1; videoAberto = null; salvar(); fecharDia(); aba = 'hoje'; desenhar(true, true); avisar('Amanhã ele volta.'); },
  'ja-vi': (d) => { D.vistos[d.v] = iso(); meuDia().v = 1; videoAberto = null; salvar(); fecharDia(); aba = 'hoje'; desenhar(true, true); },
};
