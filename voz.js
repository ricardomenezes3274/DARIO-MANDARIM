'use strict';

/* ============================================================
   VOZ DO DÁRIO: gravar, ouvir e guardar
   Fica só neste aparelho (IndexedDB): não vai para a nuvem nem para o backup.
   ============================================================ */
const podeGravar = () => !!(navigator.mediaDevices?.getUserMedia && self.MediaRecorder);
let gravador = null;

async function comecarGravacao() {
  pararSom();
  const fluxo = await navigator.mediaDevices.getUserMedia({ audio: true }), g = new MediaRecorder(fluxo), partes = [];
  g.ondataavailable = (e) => { if (e.data.size) partes.push(e.data); };
  g.pronto = new Promise((ok) => { g.onstop = () => { fluxo.getTracks().forEach((t) => t.stop()); ok(new Blob(partes, { type: g.mimeType || 'audio/mp4' })); }; });
  g.start();
  gravador = g;
}
async function pararGravacao() {
  const g = gravador; gravador = null;
  if (!g) return null;
  if (g.state !== 'inactive') g.stop();
  const b = await g.pronto;
  return b.size ? b : null;
}

function abrirBanco() {
  return new Promise((ok, erro) => {
    const p = indexedDB.open('dario-mandarim-voz', 1);
    p.onupgradeneeded = () => p.result.createObjectStore('vozes', { keyPath: 'id' });
    p.onsuccess = () => ok(p.result);
    p.onerror = () => erro(p.error);
  });
}
async function noBanco(modo, fazer) {
  const bd = await abrirBanco();
  try {
    return await new Promise((ok, erro) => {
      const t = bd.transaction('vozes', modo), p = fazer(t.objectStore('vozes'));
      t.oncomplete = () => ok(p.result);
      t.onerror = t.onabort = () => erro(t.error);
    });
  } finally { bd.close(); }
}
let vozesGuardadas = []; // da mais nova para a mais velha // [{ id: "aula|dia", som, tipo }]
async function lerVozes() { try { vozesGuardadas = (await noBanco('readonly', (s) => s.getAll())).sort((a, b) => b.id.slice(-10).localeCompare(a.id.slice(-10))); } catch (e) { vozesGuardadas = []; } }
async function guardarVoz(n, blob) { // uma por aula por dia: a última vale
  const som = await blob.arrayBuffer();
  await noBanco('readwrite', (s) => s.put({ id: `${n}|${iso()}`, som, tipo: blob.type }));
  await lerVozes();
}
async function apagarVoz(id) { await noBanco('readwrite', (s) => s.delete(id)); await lerVozes(); }
function tocarBlob(blob) {
  const nome = `voz-${Math.random()}`;
  SONS[nome] = { url: URL.createObjectURL(blob), dur: 90 }; // o fim vem do próprio áudio
  return tocarGravacao(nome).then((ok) => { URL.revokeObjectURL(SONS[nome].url); delete SONS[nome]; return ok; });
}

const cartaoVozes = () => (vozesGuardadas.length ? `<section class="vozes"><h2>Tuas gravações</h2>${vozesGuardadas.map((v) => { const [n, dia] = v.id.split('|'); return `<div class="voz"><button class="linha-frase" data-a="ouvir-voz" data-id="${v.id}"><b>${dataBR(dia)}</b><span>Aula ${n}</span>${ICO.som}</button><button class="so-ico" data-a="apagar-voz" data-id="${v.id}" aria-label="Apagar a gravação de ${dataBR(dia)}">${ICO.x}</button></div>`; }).join('')}</section>` : '');
const ACOES_VOZ = {
  'ouvir-voz': (d, b) => { const v = vozesGuardadas.find((x) => x.id === d.id); if (v) tocarBotao(b, () => tocarBlob(new Blob([v.som], { type: v.tipo }))); },
  'apagar-voz': async (d) => { if (await perguntar('Apagar esta gravação?', 'Ela só existe neste aparelho e não volta.', 'Apagar')) { await apagarVoz(d.id); desenhar(); } },
};
