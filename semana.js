'use strict';

/* ============================================================
   TUA SEMANA (Wrapped) E MEDALHAS
   Tudo sai do que já está salvo: nada é contado à parte.
   ============================================================ */
function resumoDaSemana(seg) {
  const dias = Array.from({ length: 7 }, (_, i) => somaDias(seg, i)), dentro = (d) => dias.includes(d), livro = (p) => registro_(p.k);
  const partes = PARTES.filter((p) => feita(p.k) && dentro(livro(p).d)), tons = [0, 0];
  for (const k in D.ouvido) if (k.startsWith(seg)) { tons[0] += D.ouvido[k][0]; tons[1] += D.ouvido[k][1]; }
  return { seg, dias: dias.map((d) => !!D.dias[d]), cards: dias.reduce((s, d) => s + diaDe(d).r, 0), partes, frases: partes.filter((p) => livro(p).v === 1).flatMap((p) => p.frases), tons, videos: Object.values(D.vistos).filter(dentro).length };
}
const temSemana = (r) => r.dias.some(Boolean) || r.cards || r.partes.length || r.tons[1] || r.videos;
// A semana de agora ou, se ela ainda está vazia, a passada
function semanaParaVer() { const s = segundaDe(iso()); return [s, somaDias(s, -7)].map(resumoDaSemana).find(temSemana) || null; }
function abrirSemana() {
  const r = semanaParaVer(), n = r.dias.filter(Boolean).length, um = (x, a, b) => (x === 1 ? a : b);
  const telas = [{ n, txt: um(n, 'dia de mandarim', 'dias de mandarim'), extra: `<div class="dias-semana">${['seg', 'ter', 'qua', 'qui', 'sex', 'sáb', 'dom'].map((d, i) => `<span class="${r.dias[i] ? 'feito' : ''}"><i>${r.dias[i] ? ICO.ok : ''}</i>${d}</span>`).join('')}</div>` }];
  if (r.partes.length) telas.push({ n: r.partes.length, txt: um(r.partes.length, 'parte de aula feita', 'partes de aula feitas'), extra: `<div class="lista-frases">${r.partes.slice(0, 7).map((p) => `<p class="linha-frase"><b>${p.titulo}</b></p>`).join('')}</div>` });
  if (r.cards) telas.push({ n: r.cards, txt: um(r.cards, 'resposta nos cards', 'respostas nos cards') });
  if (r.tons[1]) telas.push({ n: `${Math.round((100 * r.tons[0]) / r.tons[1])}%`, txt: 'de acerto nos tons', sub: `${r.tons[0]} de ${r.tons[1]}` });
  if (r.videos) telas.push({ n: r.videos, txt: um(r.videos, 'vídeo visto', 'vídeos vistos') });
  if (r.frases.length) telas.push({ n: r.frases.length, txt: um(r.frases.length, 'coisa nova que tu sabe falar', 'coisas novas que tu sabe falar'), extra: `<div class="lista-frases">${r.frases.slice(0, 6).map((f) => `<button class="linha-frase" data-a="frase" data-f="${f.id}"><b>${colorido(f)}</b><span>${f.pt}</span>${ICO.som}</button>`).join('')}</div>` });
  abrirSessao([...telas.map((x) => ({ t: 'semana', x })), { t: 'fim-sessao' }], { seg: r.seg, titulo: 'Essa foi tua semana', sub: streak() ? `${streak()} ${um(streak(), 'dia seguido', 'dias seguidos')}, recorde ${recorde()}` : `Recorde de ${recorde()} ${um(recorde(), 'dia seguido', 'dias seguidos')}` });
}
TELA_PASSO.semana = ({ x }) => {
  tela(`<p class="rotulo">${dataBR(A.seg).slice(0, 5)} a ${dataBR(somaDias(A.seg, 6)).slice(0, 5)}</p><p class="algarismo">${x.n}</p><h1 class="media">${x.txt}</h1>${x.sub ? `<p class="texto suave">${x.sub}</p>` : ''}${x.extra || ''}`, botao('Continuar', 'avancar', 'forte'), 'centro semana');
};

const FILME = '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="3"/><path d="M10.500 9.500v5l4-2.500z"/></svg>';
// tem: quanto ele já tem de total. A medalha acende quando chega lá.
function medalhas() {
  const partes = PARTES.filter((p) => feita(p.k)).length, sabidos = new Set(Object.entries(D.memoria).filter(([, c]) => c.st === 2).map(([k]) => k.slice(0, -2))).size;
  return [
    ['Primeira aula', '1', partes, 1], ['5 partes', '5', partes, 5], ['Curso inteiro', ICO.ok, partes, PARTES.length],
    ['7 dias seguidos', '7', recorde(), 7], ['30 dias seguidos', '30', recorde(), 30], ['50 cards', '50', sabidos, 50],
    ['Nível 1 dos tons', curva(1), +passouNivel(1), 1], ['Os quatro tons', curva(3), +passouNivel(5), 1], ['Primeira história', FILME, HISTORIAS.filter((x) => D.vistos[x.id]).length, 1],
    ['Tua voz gravada', ICO.mic, vozesGuardadas.length, 1],
  ].map(([nome, dentro, tem, total]) => ({ nome, dentro, total, tem: Math.min(tem, total), ganhou: tem >= total }));
}
const cartaoMedalhas = () => `<section class="grupo"><h2>Medalhas</h2><ul class="medalhas">${medalhas().map((m) => `<li class="${m.ganhou ? 'ganhou' : ''}" aria-label="${m.nome}, ${m.ganhou ? 'tua' : 'ainda não'}"><i>${m.dentro}</i><span>${m.nome}</span>${!m.ganhou && m.total > 1 ? `<small>${m.tem} de ${m.total}</small>` : ''}</li>`).join('')}</ul></section>`;
const ACOES_SEMANA = { semana: abrirSemana };
