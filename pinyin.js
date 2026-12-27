'use strict';

/* ============================================================
   PINYIN: "ni3 hao3" <-> "nǐ hǎo"
   Guardado com o número do tom (5 = neutro) e ü escrito "u:".
   ============================================================ */
const VOGAIS = { a: 'āáǎà', e: 'ēéěè', i: 'īíǐì', o: 'ōóǒò', u: 'ūúǔù', ü: 'ǖǘǚǜ' };
function comAcento(sil) {
  const m = /^([a-zü:]+)([1-5])$/i.exec(sil);
  if (!m) return sil;
  const s = m[1].replace(/u:|v/g, 'ü').replace(/U:|V/g, 'Ü'), t = +m[2], b = s.toLowerCase();
  if (t === 5) return s;
  // o acento vai no a ou e; em "ou", no o; senão, na última vogal
  let i = b.search(/[ae]/);
  if (i < 0) i = b.indexOf('ou');
  if (i < 0) for (let k = b.length - 1; k >= 0; k--) if (VOGAIS[b[k]]) { i = k; break; }
  if (i < 0) return s;
  const v = VOGAIS[b[i]][t - 1];
  return s.slice(0, i) + (s[i] === b[i] ? v : v.toUpperCase()) + s.slice(i + 1);
}
/* ---------- Ler o pinyin de um pacote colado, com número ou com acento ---------- */
const SILABA = /^((zh|ch|sh|[bpmfdtnlgkhjqxrzcsyw])(iang|iong|uang|iao|ian|ing|ang|eng|ong|uai|uan|üan|ai|ei|ao|ou|an|en|ia|ie|iu|in|ua|uo|ui|un|üe|ue|ün|a|o|e|i|u|ü)|ang|eng|ai|ei|ao|ou|an|en|er|a|o|e)$/;
function numerarPinyin(txt, quantas) {
  let s = String(txt || '').normalize('NFC').toLowerCase().replace(/u:|v/g, 'ü').replace(/[’'`·.,-]/g, ' ').trim();
  if (!s) return null;
  // acento vira número marcado depois da vogal: "hǎo" -> "ha\u0003o"
  for (const v in VOGAIS) [...VOGAIS[v]].forEach((c, i) => { s = s.split(c).join(v + String.fromCharCode(1 + i)); });
  const letras = [];
  for (const parte of s.split(/\s+/)) {
    const achadas = dividir(parte, true) || dividir(parte, false);
    if (!achadas) return null;
    letras.push(...achadas);
  }
  if (quantas && letras.length !== quantas) return null;
  return letras.map((x) => x.replace(/ü/g, 'u:')).join(' ');
}
// Separa "nihao" em sílabas, preferindo as mais longas. Pela regra do pinyin, sílaba que começa com
// a, o ou e no meio da palavra leva apóstrofo; por isso "keneng" é ke-neng, e não ken-eng.
function dividir(p, regra, meio) {
  if (!p) return [];
  for (let n = Math.min(p.length, 9); n > 0; n--) {
    const bruto = p.slice(0, n), num = /[1-5]$/.exec(bruto)?.[0], marcas = bruto.match(/[\u0001-\u0004]/g) || [];
    const base = bruto.replace(/[\u0001-\u0004]/g, '').replace(/[1-5]$/, '');
    if (/\d/.test(base) || marcas.length > 1 || (!SILABA.test(base) && base !== 'r')) continue;
    if (!num && /^[1-5]/.test(p.slice(n))) continue;
    if (regra && meio && /^[aoe]/.test(base)) continue;
    const resto = dividir(p.slice(n), regra, true);
    if (resto) return [base + (marcas.length ? marcas[0].charCodeAt(0) : num || 5), ...resto];
  }
  return null;
}
