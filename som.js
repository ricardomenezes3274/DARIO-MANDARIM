'use strict';

/* ============================================================
   SOM
   Sílabas e tons: gravação de gente. Frases: voz zh-CN do aparelho.
   Toda função devolve uma promessa que termina quando o som acaba
   (true) ou quando outro som entrou no lugar (false).
   ============================================================ */
const tocador = new Audio(), efeito = new Audio();
const SONS = {}; // nome -> { url, dur }
let vezSom = 0, fimAtual = null;

/* ---------- Gravações: corta o silêncio e deixa pronto na memória ---------- */
function fazerWav(partes, taxa) {
  const n = partes.reduce((s, p) => s + p.length, 0), b = new DataView(new ArrayBuffer(44 + n * 2));
  const txt = (i, s) => [...s].forEach((c, k) => b.setUint8(i + k, c.charCodeAt(0)));
  txt(0, 'RIFF'); b.setUint32(4, 36 + n * 2, true); txt(8, 'WAVEfmt '); b.setUint32(16, 16, true); b.setUint16(20, 1, true); b.setUint16(22, 1, true);
  b.setUint32(24, taxa, true); b.setUint32(28, taxa * 2, true); b.setUint16(32, 2, true); b.setUint16(34, 16, true); txt(36, 'data'); b.setUint32(40, n * 2, true);
  let i = 44;
  for (const p of partes) for (const v of p) { b.setInt16(i, v, true); i += 2; }
  return { url: URL.createObjectURL(new Blob([b], { type: 'audio/wav' })), dur: n / taxa };
}
// sons.bin tem todas as gravações em sequência; gravacoes.js diz onde cada uma começa
const CRU = {};
let TAXA = 44100;
async function prepararSons() {
  const Ctx = self.OfflineAudioContext || self.webkitOfflineAudioContext, ctx = new Ctx(1, 1, 44100), r = await fetch('sons.bin');
  if (!r.ok) throw new Error(r.status);
  const tudo = await r.arrayBuffer();
  await Promise.all(Object.entries(GRAVACOES).map(async ([nome, [inicio, tam, de, ate]]) => {
    try {
      const a = await new Promise((ok, erro) => ctx.decodeAudioData(tudo.slice(inicio, inicio + tam), ok, erro));
      const t = (TAXA = a.sampleRate), x = a.getChannelData(0).slice(Math.floor(de * t), Math.floor(ate * t)), borda = Math.floor(t * 0.015);
      let pico = 0.01;
      for (const v of x) pico = Math.max(pico, Math.abs(v));
      CRU[nome] = Int16Array.from(x, (v, i) => v * (0.85 / pico) * Math.min(1, i / borda, (x.length - 1 - i) / borda) * 32767); // mesmo volume, sem estalo
    } catch (e) { /* tocarGravacao avisa se fizer falta */ }
  }));
  for (const [fraca, forte, dur] of [['bu0', 'bu4', 0.16], ['qi0', 'qi4', 0.26], ['ge0', 'ge4', 0.2], ['le0', 'le4', 0.2], ['de0', 'de1', 0.2]]) if (CRU[forte]) CRU[fraca] = CRU[forte].slice(0, Math.floor(dur * TAXA)).map((v, i, l) => v * 0.45 * Math.min(1, (l.length - i) / 900)); // sem tom: curta e fraca
}
// "wo3+shi4+_+ma0": junta gravações; _ é uma pausa
function pegarSom(nome) {
  if (SONS[nome]) return SONS[nome];
  const p = nome.split('+').map((k) => (k === '_' ? new Int16Array(Math.floor(TAXA * 0.28)) : CRU[k]));
  return p.every(Boolean) ? (SONS[nome] = fazerWav(p, TAXA)) : null;
}
// As gravações que formam uma frase, já com a troca de tom de dois 3º seguidos (o primeiro sobe)
function gravacoesDe(w) {
  const l = [], inteira = w.map((x) => x.k).join('');
  if (GRAVACOES[inteira]) return inteira;
  for (const x of w) {
    if (x.k === '…') return 'ni3+hao3+yao4+shen2me0+ka1fei1+shi4+duo1shao0+xi3huan0+ma0+ni3+yao4+shui3'; // a fala rápida de propósito
    if (x.nome) l.push(x.k === 'lin' ? 'lin2' : '_');
    else if (GRAVACOES[x.k]) l.push(x.k);
    else l.push(...x.k.match(/[a-z]+\d/g));
    if (x.pont) l.push('_');
  }
  while (l.at(-1) === '_') l.pop();
  return l.map((k, i) => (/^[a-z]+3$/.test(k) && /^[a-z]+3/.test(l[i + 1] || '') && GRAVACOES[k.replace('3', '2')] ? k.replace('3', '2') : k)).join('+');
}
let sonsCarregados = false;
const sonsProntos = prepararSons().catch(() => {}).finally(() => { sonsCarregados = true; });

function pararSom() {
  vezSom++;
  tocador.pause();
  if (temFala && (speechSynthesis.speaking || speechSynthesis.pending)) speechSynthesis.cancel();
  const f = fimAtual; fimAtual = null; f?.(false);
}
// aoTocar(duração em s): chamado no instante em que o som começa, para o desenho andar junto
function tocarGravacao(nome, { ritmo = 1, aoTocar } = {}) {
  pararSom();
  const s = pegarSom(nome), vez = vezSom;
  if (!s && !sonsCarregados) return sonsProntos.then(() => (vez === vezSom ? tocarGravacao(nome, { ritmo, aoTocar }) : false));
  if (!s) { avisar('Esse som não carregou. Confere a internet e abre o app de novo.'); return Promise.resolve(false); }
  return new Promise((ok) => {
    const acabar = (v) => { if (vez === vezSom || v === false) { fimAtual = null; tocador.onended = tocador.onplaying = tocador.onerror = null; clearTimeout(guarda); ok(v); } };
    const guarda = setTimeout(() => acabar(true), (s.dur / ritmo) * 1000 + 2500);
    fimAtual = acabar;
    tocador.onended = () => acabar(true);
    tocador.onplaying = () => { tocador.onplaying = null; aoTocar?.(s.dur / ritmo); };
    tocador.onerror = () => { avisar('Esse som não tocou. Toca de novo no botão.'); acabar(true); };
    tocador.src = s.url;
    tocador.playbackRate = tocador.defaultPlaybackRate = ritmo;
    tocador.play().catch((e) => { if (e.name === 'AbortError') return; avisar(e.name === 'NotAllowedError' ? 'Toca no botão de som para ouvir.' : 'Esse som não tocou. Toca de novo no botão.'); acabar(true); });
  });
}

/* ---------- Voz do aparelho ---------- */
const temFala = 'speechSynthesis' in self;
let vozChinesa = null, vozes = [], falaViva = null, vozFalhou = false;
function acharVoz() {
  if (!temFala) return;
  vozes = speechSynthesis.getVoices();
  const cn = vozes.filter((v) => /^(zh|cmn)([-_]hans)?[-_]cn/i.test(v.lang)), antes = vozChinesa?.voiceURI;
  vozChinesa = cn.find((v) => v.localService) || cn[0] || null;
  if (antes !== vozChinesa?.voiceURI && self.aoMudarVoz) aoMudarVoz();
}
if (temFala) { acharVoz(); speechSynthesis.addEventListener?.('voiceschanged', acharVoz); setTimeout(acharVoz, 1500); }
// ok: tem voz · falta: não tem · talvez: o navegador não informa
const estadoVoz = () => (!temFala ? 'falta' : vozChinesa ? 'ok' : vozes.length || vozFalhou ? 'falta' : 'talvez');

function tocarFrase(id, devagar = false, aoTocar) {
  const f = item(id), texto = f.voz || f.h, tamanho = Math.max(2, texto.length) * 0.32;
  const gravada = () => (f.meu && sonsCarregados && !pegarSom(gravacoesDe(f.w)) ? (avisar('Para ouvir teus cards, baixa a voz chinesa nos Ajustes.'), Promise.resolve(true)) : tocarGravacao(gravacoesDe(f.w), { ritmo: f.rapida ? 1.9 : devagar ? 0.65 : 1, aoTocar }));
  if (f.gravada || estadoVoz() === 'falta' || vozFalhou) return gravada(); // sem voz: a gravação de gente; o aviso fica na tela
  const falando = speechSynthesis.speaking || speechSynthesis.pending;
  pararSom();
  const vez = vezSom;
  return new Promise((ok) => {
    let comecou = false, acabou = false, guarda;
    const acabar = (v) => { if (acabou) return; acabou = true; clearTimeout(guarda); if (fimAtual === acabar) fimAtual = null; ok(v); };
    fimAtual = acabar;
    const u = new SpeechSynthesisUtterance(texto);
    falaViva = u; // sem esta referência alguns navegadores descartam a fala no meio
    u.lang = 'zh-CN'; if (vozChinesa) u.voice = vozChinesa;
    u.rate = f.rapida ? 2 : devagar ? 0.6 : 0.9;
    const socorro = () => { // a voz não saiu: avisa e toca a gravação, nunca fica mudo
      if (acabou || vez !== vezSom) return;
      vozFalhou = true;
      avisar('A voz chinesa do aparelho não respondeu. Tocando uma gravação.');
      acabou = true; clearTimeout(guarda); fimAtual = null;
      gravada().then(ok);
    };
    u.onstart = () => { if (vez !== vezSom) return; comecou = true; clearTimeout(guarda); guarda = setTimeout(() => acabar(true), 5000 + f.h.length * 900); aoTocar?.(devagar ? tamanho * 1.5 : tamanho); };
    u.onend = () => acabar(true);
    u.onerror = (e) => { if (e.error === 'interrupted' || e.error === 'canceled') return; if (!comecou) socorro(); else acabar(true); };
    guarda = setTimeout(socorro, 3000);
    // logo depois de um cancelamento, alguns aparelhos engolem a fala seguinte
    if (falando) setTimeout(() => { if (vez === vezSom) speechSynthesis.speak(u); }, 80); else speechSynthesis.speak(u);
  });
}

// O português do "Troca a peça". Sem voz em português, o texto na tela basta.
function falarPt(txt) {
  const v = vozes.find((x) => /^pt[-_]br/i.test(x.lang)) || vozes.find((x) => /^pt/i.test(x.lang));
  if (!temFala || !v) return Promise.resolve(true);
  const falando = speechSynthesis.speaking || speechSynthesis.pending;
  pararSom();
  const vez = vezSom;
  return new Promise((ok) => {
    const acabar = (r) => { clearTimeout(guarda); if (fimAtual === acabar) fimAtual = null; ok(r); }, guarda = setTimeout(() => acabar(true), 6000);
    fimAtual = acabar;
    const u = new SpeechSynthesisUtterance(txt);
    falaViva = u; u.lang = v.lang; u.voice = v; u.onend = u.onerror = () => { if (vez === vezSom) acabar(true); };
    setTimeout(() => { if (vez === vezSom) speechSynthesis.speak(u); }, falando ? 80 : 0);
  });
}

/* ---------- Efeitos de acerto e erro ---------- */
function nota(freqs, passo, dur) {
  const t = 22050, x = new Float32Array(Math.floor(t * (passo * (freqs.length - 1) + dur)));
  freqs.forEach((f, k) => { for (let i = 0; i < dur * t; i++) { const j = Math.floor(k * passo * t) + i, s = i / t; if (j < x.length) x[j] += 0.16 * Math.min(1, s / 0.008) * Math.exp(-s * 13) * (Math.sin(6.2832 * f * s) + 0.25 * Math.sin(12.566 * f * s)); } });
  for (let i = 0; i < x.length; i++) x[i] *= 32767;
  return fazerWav([x], t).url;
}
const EFEITOS = { certo: nota([659, 988], 0.09, 0.32), erro: nota([330, 294], 0.13, 0.3), batida: nota([880], 0, 0.12) };
function tocarEfeito(qual) {
  efeito.src = EFEITOS[qual];
  efeito.play().catch(() => {});
  if (qual === 'certo') navigator.vibrate?.(15);
}
// O iPhone só deixa tocar sozinho o que já tocou uma vez dentro de um toque
function liberarSom() {
  vozFalhou = false; // tenta a voz de novo a cada aula
  if (liberarSom.feito) return;
  liberarSom.feito = true;
  if (temFala && estadoVoz() !== 'falta') { const u = new SpeechSynthesisUtterance(' '); u.volume = 0; u.lang = 'zh-CN'; speechSynthesis.speak(u); }
  const mudo = fazerWav([new Float32Array(800)], 22050).url;
  for (const a of [tocador, efeito]) { a.src = mudo; a.play().catch(() => { liberarSom.feito = false; }); }
}

const PASSOS_VOZ = {
  iphone: ['Abre os <b>Ajustes</b> do iPhone e toca em <b>Acessibilidade</b>.', 'Toca em <b>Conteúdo Falado</b> (ou <b>Ler e Falar</b>) e depois em <b>Vozes</b>.', 'Escolhe <b>Chinês (China continental)</b> e baixa uma voz, como <b>Tingting</b>.', 'Fecha o app de mandarim de vez e abre de novo.'],
  android: ['Abre as <b>Configurações</b> e procura por <b>texto para voz</b>.', 'Em <b>Mecanismo preferencial</b>, escolhe o do <b>Google</b>.', 'Toca na engrenagem ao lado, em <b>Instalar dados de voz</b>, e baixa <b>Chinês (China)</b>.', 'Fecha o app de mandarim de vez e abre de novo.'],
  outro: ['No Windows, abre <b>Configurações, Hora e idioma, Fala</b>.', 'Em <b>Gerenciar vozes</b>, adiciona <b>Chinês (Simplificado, China)</b>.', 'Fecha o navegador e abre de novo.'],
};
const ajudaVoz = () => `<ol class="passos">${PASSOS_VOZ[ehIphone ? 'iphone' : /Android/i.test(navigator.userAgent) ? 'android' : 'outro'].map((x) => `<li>${x}</li>`).join('')}</ol>`;
