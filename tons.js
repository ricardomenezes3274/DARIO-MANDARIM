'use strict';

/* ============================================================
   TONS: o app toca, você escolhe o tom
   Só entram palavras com uma leitura só no dicionário, para a voz não errar.
   Ficam de fora 3º+3º e palavras com 一 e 不, porque o tom delas muda na fala.
   ============================================================ */
const DESENHO = { 1: 'M4 8H36', 2: 'M4 24L36 6', 3: 'M4 12L16 26L36 6', 4: 'M4 6L36 26', 5: 'M20 16h.01' };
const NOME_TOM = { 1: 'reto e alto', 2: 'sobe', 3: 'desce e sobe', 4: 'cai', 5: 'neutro' };
const curva = (t) => `<svg viewBox="0 0 40 32" aria-hidden="true"><path d="${DESENHO[t]}"/></svg>`;
const DE_UMA = BASE.filter((w) => w.tom && w.h.length === 1), DE_DUAS = BASE.filter((w) => w.tom && w.h.length === 2);
const META_NIVEL = { n: 40, taxa: 0.8 };

let nivelTom = null, pergunta = null; // pergunta: { w, tons, resp: [], certa }
const recentes = () => { const de = somaDias(iso(), -6); return somaUso((d) => d >= de); };
function passouNivel1() { const t = somaUso(() => true).n1, r = recentes().n1; return t[1] >= META_NIVEL.n && r[1] >= 20 && r[0] / r[1] >= META_NIVEL.taxa; }

// Repete mais o tom que você mais erra
function novaPergunta() {
  const lista = nivelTom === 2 ? DE_DUAS : DE_UMA, tom = somaUso(() => true).tom;
  const peso = (t) => { const [c, n] = tom[t]; return 1 + 2 * (1 - (c + 2) / (n + 4)); };
  let alvo = 4, x = Math.random() * (peso(1) + peso(2) + peso(3) + peso(4));
  for (const t of [1, 2, 3, 4]) { x -= peso(t); if (x <= 0) { alvo = t; break; } }
  const servem = lista.filter((w) => tonsDe(w.p).includes(alvo) && w.h !== pergunta?.w.h), perto = servem.slice(0, 60);
  const w = perto[Math.floor(Math.random() * perto.length)];
  pergunta = { w, tons: tonsDe(w.p), resp: [], certa: null };
}
function telaTons() {
  nivelTom ??= passouNivel1() ? 2 : 1;
  const u = usoDe(iso()), hoje = u.n1[1] + u.n2[1], certasHoje = u.n1[0] + u.n2[0], falta = estadoVoz() === 'falta';
  const p = pergunta, quantos = p?.tons.length || nivelTom;
  const botoes = (i) => `<div class="tons ${i ? 'cinco' : ''}" role="group" aria-label="${quantos > 1 ? `Sílaba ${i + 1}` : 'Tom'}">${(i ? [1, 2, 3, 4, 5] : [1, 2, 3, 4]).map((t) => {
    const esc_ = p?.resp[i] === t, fim = p?.certa != null;
    return `<button data-a="tom" data-i="${i}" data-v="${t}" ${!p || fim ? 'disabled' : ''} aria-pressed="${esc_}" class="${fim ? (p.tons[i] === t ? 'certo' : esc_ ? 'errado' : '') : ''}">${curva(t)}<span>${t === 5 ? 'neutro' : `${t}º`}</span><small>${t === 5 ? 'curto' : NOME_TOM[t]}</small></button>`;
  }).join('')}</div>`;
  const quadro = falta ? '' : `<section class="card flash">${!p ? `<p class="festinha">🎧</p><h2>Ouça e escolha o tom</h2><p class="suave dica">Coloque o volume alto ou um fone.</p><button class="btn forte" data-a="proxima-tom">Começar</button>`
    : `<button class="som ${p.certa == null ? 'grande' : ''}" data-a="falar" data-t="${esc(p.w.h)}" aria-label="Ouvir de novo">🔊</button>
      ${p.certa == null ? '<p class="suave dica">Qual é o tom?</p>' : `<p class="veredito ${p.certa ? 'sim' : 'nao'}" role="status">${p.certa ? 'Isso!' : `Era ${p.tons.map((t) => (t === 5 ? 'neutro' : `${t}º`)).join(' + ')}`}</p>${caracteres(p.w.h)}<p class="py">${esc(pinyinPalavra(p.w.p))}</p><p class="pt">${esc(p.w.pt)}</p><button class="btn forte" data-a="proxima-tom" style="margin-top:14px">Próxima</button>`}`}</section>
    ${p ? Array.from({ length: quantos }, (_, i) => `${quantos > 1 ? `<p class="silaba">${i + 1}ª sílaba</p>` : ''}${botoes(i)}`).join('') : ''}`;
  return `<header class="topo"><h1>Tons</h1><p class="suave">Hoje: ${certasHoje} certas de ${hoje}</p></header>${avisoVoz(true)}
    <div class="abas tres-abas"><button data-a="nivel" data-v="1" aria-pressed="${nivelTom === 1}">1 sílaba</button><button data-a="nivel" data-v="2" aria-pressed="${nivelTom === 2}">2 sílabas</button></div>
    ${nivelTom === 1 && !passouNivel1() ? `<p class="suave nivel-dica">Com ${META_NIVEL.n} respostas e 80% de acerto, o app passa para 2 sílabas.</p>` : ''}
    ${quadro}${cartaoAcertos()}
    ${falta ? '' : `<section class="card"><h2>Como soa cada tom</h2><div class="demo">${[['妈', 'mā', 1], ['麻', 'má', 2], ['马', 'mǎ', 3], ['骂', 'mà', 4]].map(([h, y, t]) => `<button data-a="falar" data-t="${h}">${curva(t)}<b>${y}</b><small>${NOME_TOM[t]}</small></button>`).join('')}</div><p class="suave" style="margin-top:12px">O 一 (yī) e o 不 (bù) mudam de tom conforme a palavra seguinte. Os cards mostram o tom do dicionário.</p></section>`}`;
}
function cartaoAcertos() {
  const t = somaUso(() => true).tom, tem = Object.values(t).some((x) => x[1]);
  return `<section class="card"><h2>Meu acerto por tom</h2>${!tem ? '<p class="suave">Aparece depois das primeiras respostas.</p>' : [1, 2, 3, 4, 5].filter((k) => t[k][1]).map((k) => {
    const [c, n] = t[k], pc = Math.round((100 * c) / n), cor = pc >= 80 ? 'bom' : pc >= 60 ? 'atencao' : 'ruim';
    return `<div class="acerto ${cor}">${curva(k)}<span>${k === 5 ? 'Neutro' : `${k}º tom`}</span><div class="barra"><i style="width:${pc}%"></i></div><b>${pc}%</b><small>${c}/${n}</small></div>`;
  }).join('')}</section>`;
}
function proximaTom() { novaPergunta(); desenhar(); falar(pergunta.w.h, 0.75); }
function escolherTom(i, v) {
  const p = pergunta;
  if (!p || p.certa != null) return;
  p.resp[i] = v;
  if (p.tons.some((_, k) => !p.resp[k])) return desenhar();
  p.certa = p.tons.every((t, k) => t === p.resp[k]);
  const u = meuUso(), n = p.tons.length > 1 ? u.n2 : u.n1;
  p.tons.forEach((t, k) => { u.tom[t][1]++; if (t === p.resp[k]) u.tom[t][0]++; });
  n[1]++; if (p.certa) n[0]++;
  depoisDoEstudo();
  if (!p.certa) falar(p.w.h, 0.6); // errou: toca de novo, mais devagar
}
