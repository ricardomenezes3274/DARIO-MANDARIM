'use strict';

/* ============================================================
   VOZ: usa a voz chinesa (zh-CN) que já vem no aparelho
   ============================================================ */
const temFala = 'speechSynthesis' in self;
let vozChinesa = null, vozes = [];
function acharVoz() {
  if (!temFala) return;
  vozes = speechSynthesis.getVoices();
  const cn = vozes.filter((v) => /^(zh|cmn)([-_]hans)?[-_]cn/i.test(v.lang));
  const nova = cn.find((v) => v.localService) || cn[0] || null, mudou = nova?.voiceURI !== vozChinesa?.voiceURI;
  vozChinesa = nova;
  if (mudou && self.desenhar && ['tons', 'ajustes', 'cards'].includes(aba) && !ocupado()) desenhar();
}
if (temFala) { acharVoz(); speechSynthesis.addEventListener?.('voiceschanged', acharVoz); setTimeout(acharVoz, 1500); }

// ok: tem voz · falta: o aparelho lista vozes, mas nenhuma chinesa · talvez: o navegador não lista nada
const estadoVoz = () => (!temFala ? 'falta' : vozChinesa ? 'ok' : vozes.length ? 'falta' : 'talvez');
function falar(txt, velocidade = 0.8) {
  if (!temFala || !txt) return;
  speechSynthesis.cancel();
  const f = new SpeechSynthesisUtterance(txt);
  f.lang = 'zh-CN';
  if (vozChinesa) f.voice = vozChinesa;
  f.rate = velocidade;
  f.onerror = (e) => { if (!['interrupted', 'canceled'].includes(e.error)) avisar(e.error === 'not-allowed' ? 'Toque em 🔊 para ouvir.' : 'Não consegui falar. Veja a voz em Ajustes.', 'ruim'); };
  speechSynthesis.speak(f);
}

const PASSOS_VOZ = {
  iphone: ['Abra os <b>Ajustes</b> do iPhone e toque em <b>Acessibilidade</b>.', 'Toque em <b>Conteúdo Falado</b> (em versões novas, <b>Ler e Falar</b>) e em <b>Vozes</b>.', 'Escolha <b>Chinês (China continental)</b> e baixe uma voz, como <b>Tingting</b>.', 'Feche o app de mandarim de vez e abra de novo.'],
  android: ['Abra as <b>Configurações</b> do celular e procure por <b>texto para voz</b>. No Samsung, fica em <b>Gerenciamento geral</b>.', 'Em <b>Mecanismo preferencial</b>, escolha o do <b>Google</b>.', 'Toque na engrenagem ao lado dele, em <b>Instalar dados de voz</b>, e baixe <b>Chinês (China)</b>.', 'Feche o Chrome e o app de vez e abra de novo.'],
  outro: ['No Windows, abra <b>Configurações > Hora e idioma > Fala</b>.', 'Em <b>Gerenciar vozes</b>, adicione <b>Chinês (Simplificado, China)</b>.', 'Feche o navegador e abra de novo.'],
};
function ajudaVoz() {
  const p = PASSOS_VOZ[ehIphone ? 'iphone' : /Android/i.test(navigator.userAgent) ? 'android' : 'outro'];
  return `<ol class="passos">${p.map((x) => `<li>${x}</li>`).join('')}</ol><p class="suave">Os nomes podem mudar um pouco conforme a versão do celular.</p>`;
}
const avisoVoz = (aberto) => (estadoVoz() !== 'falta' ? '' : `<section class="card alerta"><h2>🔇 Falta a voz chinesa</h2><p class="suave">Este aparelho não tem a voz de mandarim. Baixar é grátis.</p><details ${aberto ? 'open' : ''}><summary><strong>Ver como baixar</strong><span>▾</span></summary>${ajudaVoz()}</details></section>`);
