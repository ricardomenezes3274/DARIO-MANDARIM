'use strict';

/* ============================================================
   VÍDEO DO DIA
   A fila anda quando você toca em "Já vi", não pelo calendário:
   se perder um dia, você continua de onde parou.
   ============================================================ */
// Transforma as playlists em passos. Um passo = o que ver em um dia.
function montarPassos(listas) {
  const passos = [];
  for (const l of listas) {
    for (let i = 0; i < l.videos.length; i += l.porDia) {
      const vs = l.videos.slice(i, i + l.porDia).map(([id, seg, titulo, fora]) => ({ id, seg, titulo, fora: !!fora }));
      for (let v = 1; v <= l.dias; v++) passos.push({ k: `${vs.map((x) => x.id).join('+')}#${v}`, lista: l, videos: vs, vez: v, pos: i / l.porDia + 1, de: Math.ceil(l.videos.length / l.porDia) });
    }
  }
  return passos;
}
const SEMANA = montarPassos(self.VIDEOS.filter((l) => l.id !== 'sabado')), SABADO = montarPassos(self.VIDEOS.filter((l) => l.id === 'sabado'));
const filaVideos = (dia = iso()) => (diaSemana(dia) === 6 ? SABADO : SEMANA);
const passoAtual = (l) => l.find((p) => !D.videos[p.k]) || null;
// Vale o que foi visto hoje ou marcado como difícil hoje, da fila certa do dia
const vistoEm = (dia) => filaVideos(dia).filter((p) => D.videos[p.k] === dia).at(-1) || null;
// Fila terminada também conta como feito, para não travar o streak
const videoFeito = (dia) => !!(vistoEm(dia) || D.repetir[dia] || !passoAtual(filaVideos(dia)));

let qualVideo = 0, adiantar = false, chaveVideo = '';
const mmss = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
function passoDaTela() {
  if (videoFeito(iso()) && !adiantar) return null;
  return passoAtual(filaVideos());
}
// Muda só quando a tela precisa mesmo mudar. Assim a sincronização não reinicia o vídeo tocando.
const chaveDoVideo = () => { const p = passoDaTela(); return `${iso()}|${p?.k || ''}|${qualVideo}|${videoFeito(iso())}`; };

function telaVideo() {
  chaveVideo = chaveDoVideo();
  const l = filaVideos(), p = passoDaTela(), sab = l === SABADO, vistos = l.filter((x) => D.videos[x.k]).length;
  const topo = `<header class="topo"><h1>${sab ? 'História animada' : 'Vídeo do dia'}</h1><p class="suave">${sab ? '30 minutos' : '15 minutos'} · ${vistos} de ${l.length} dias da fila</p></header>`;
  const prox = l.filter((x) => !D.videos[x.k] && x !== p).slice(0, 4);
  const lista = prox.length ? `<section class="card"><h2>Próximos</h2>${prox.map((x) => `<div class="linha-video"><b>${x.videos.map((v) => esc(v.titulo)).join('<br>')}</b><small>${esc(x.lista.nome)}${x.lista.dias > 1 ? ` · dia ${x.vez} de ${x.lista.dias}` : ''}</small></div>`).join('')}</section>` : '';
  if (!p) {
    const dif = D.repetir[iso()], fim = !passoAtual(l);
    return `${topo}<section class="card bom centro"><p class="festinha">🎉</p><h2>${fim ? 'Você viu a fila inteira!' : 'Vídeo de hoje feito!'}</h2><p class="suave">${dif && !fim ? 'Amanhã o mesmo vídeo volta. Repetir é o que faz entender.' : fim ? 'Me peça uma playlist nova para continuar.' : 'Amanhã a fila continua.'}</p>
      ${fim ? '' : `<button class="btn" data-a="adiantar">${dif ? 'Ver de novo agora' : 'Adiantar o próximo'}</button>`}<button class="btn" data-a="aba" data-v="hoje">Voltar para Hoje</button></section>${lista}`;
  }
  qualVideo = Math.min(qualVideo, p.videos.length - 1);
  const v = p.videos[qualVideo], link = `https://www.youtube.com/watch?v=${v.id}`, total = p.videos.reduce((s, x) => s + x.seg, 0), vezes = Math.max(1, Math.round(((sab ? 30 : 15) * 60) / total));
  const repetindo = Object.values(D.repetir).includes(p.k);
  return `${topo}<section class="card">
      <p class="etiqueta ${repetindo ? 'apr' : 'rev'}">${repetindo ? 'Repetindo' : p.lista.dias > 1 ? `Dia ${p.vez} de ${p.lista.dias}` : `${p.pos} de ${p.de}`}</p>
      <h2>${esc(v.titulo)}</h2><p class="suave">${esc(p.lista.nome)} · ${mmss(v.seg)}</p>
      ${p.videos.length > 1 ? `<div class="abas tres-abas" style="margin:12px 0 0">${p.videos.map((_, i) => `<button data-a="qual-video" data-v="${i}" aria-pressed="${i === qualVideo}">Vídeo ${i + 1}</button>`).join('')}</div>` : ''}
      ${v.fora ? `<div class="fora"><p>Este vídeo só toca no YouTube.</p><a class="btn forte" href="${link}" target="_blank" rel="noopener">▶ Abrir no YouTube</a></div>`
    : `<div class="player"><iframe src="https://www.youtube-nocookie.com/embed/${v.id}?playsinline=1&rel=0&hl=pt" title="${esc(v.titulo)}" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe></div>
        <a class="link-yt" href="${link}" target="_blank" rel="noopener">Não tocou? Abrir no YouTube ↗</a>`}
      ${vezes > 1 ? `<p class="suave" style="margin-top:10px">💡 ${p.videos.length > 1 ? 'Os vídeos são curtos' : 'O vídeo é curto'}: veja umas ${vezes} vezes para dar ${sab ? 30 : 15} minutos.</p>` : ''}
    </section>
    <button class="btn ok forte" data-a="ja-vi">✅ Já vi</button><button class="btn" data-a="dificil" style="margin-bottom:14px">😵 Muito difícil, repetir amanhã</button>${lista}`;
}
function jaVi() {
  const p = passoDaTela();
  if (!p) return;
  const dif = D.repetir[iso()];
  D.videos[p.k] = iso(); delete D.repetir[iso()]; adiantar = false; qualVideo = 0;
  depoisDoEstudo(true);
  if (!$('#dialogo').open) avisar('Vídeo marcado como visto!', 'bom', () => { delete D.videos[p.k]; if (dif) D.repetir[iso()] = dif; salvar(); desenhar(); });
}
function dificil() {
  const p = passoDaTela();
  if (!p) return;
  D.repetir[iso()] = p.k; adiantar = false; qualVideo = 0;
  depoisDoEstudo(true);
  if (!$('#dialogo').open) avisar('Combinado, ele volta amanhã.', 'bom', () => { delete D.repetir[iso()]; salvar(); desenhar(); });
}
