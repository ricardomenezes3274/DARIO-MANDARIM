'use strict';

/* ============================================================
   CENAS: o desenho da abertura de cada aula (cores em style.css)
   ============================================================ */
const CHAO = '<path class="c-chao" d="M14 192H326"/>';
const gente = (x, cor, escala = 1) => `<g transform="translate(${x} ${192 - 192 * escala}) scale(${escala})"><path class="${cor}" d="M-34 192v-34q0-36 34-36t34 36v34z"/><circle class="c-pele" cy="94" r="23"/><path class="c-cabelo" d="M-24 95q-3-29 24-29t24 29q-9-12-24-12t-24 12z"/></g>`;
const fala = (x, y, l, a, dentro, rabo = 1) => `<g transform="translate(${x} ${y})"><path class="c-parede" d="M${l / 2 - 8} ${a - 2}h18l${rabo * 9 - 6} 16z"/><rect class="c-parede" width="${l}" height="${a}" rx="16"/>${dentro}</g>`;
const letra = (x, y, t, cor = 'c-jade', tam = 34) => `<text class="${cor}" x="${x}" y="${y}" font-size="${tam}" font-weight="800" text-anchor="middle">${t}</text>`;
const xicara = (x, y) => `<g transform="translate(${x} ${y})"><path class="c-parede" d="M0 0h34v14q0 14-14 14h-6q-14 0-14-14z"/><path class="c-linha c-oco" d="M34 5q11 0 9 8t-13 7M11-7q-4-5 0-10M22-7q-4-5 0-10"/></g>`;
const copo = (x, y) => `<g transform="translate(${x} ${y})"><path class="c-vidro" d="M0 0h26l-4 36H4z"/><path class="c-garrafa" d="M1.500 13h23l-2.500 23H4z"/></g>`;
const bola = (x, y, r) => `<g transform="translate(${x} ${y}) scale(${r / 20})"><circle class="c-parede c-borda" r="20"/><path class="c-cabelo" d="M0-8l8 6-3 9H-5l-3-9zM-4-20h8l-4 6zM19-6l-2 9-5-6zM-19-6l2 9 5-6zM10 17l-8 2 3-6zM-10 17l8 2-3-6z"/></g>`;
const globo = '<circle class="c-garrafa" cx="42" cy="32" r="22"/><path class="c-jade" d="M30 22q8-7 14-2t-1 9-3 10-9-6-1-11zM50 34q8-4 9 1t-7 10-2-11z"/>';

const CENAS = {
  1: `<path class="c-chao" d="M14 192H326"/><rect class="c-parede" x="52" y="62" width="236" height="130" rx="6"/>
  <rect class="c-vidro" x="72" y="104" width="116" height="60" rx="5"/><path class="c-linha" d="M72 164H188"/>
  <g class="c-garrafa"><path d="M88 163v-26q0-5 4-7v-7h8v7q4 2 4 7v26z"/><path d="M118 163v-26q0-5 4-7v-7h8v7q4 2 4 7v26z"/><path d="M148 163v-26q0-5 4-7v-7h8v7q4 2 4 7v26z"/></g>
  <path class="c-rotulo" d="M88 144h16v9H88zM118 144h16v9h-16zM148 144h16v9h-16z"/>
  <rect class="c-porta" x="212" y="104" width="54" height="88" rx="5"/><rect class="c-vidro" x="220" y="112" width="38" height="42" rx="3"/><circle class="c-macaneta" cx="256" cy="166" r="3"/>
  <path class="c-toldo" d="M44 50H296L306 84H34z"/><path class="c-faixa" d="M79 50h36l-3 34H72zM151 50h36l5 34h-44zM223 50h36l12 34h-41z"/>
  <path class="c-toldo" d="M34 84h38.900a19.400 14 0 0 1-38.900 0zM111.700 84h38.900a19.400 14 0 0 1-38.900 0zM189.400 84h38.900a19.400 14 0 0 1-38.900 0zM267 84h39a19.400 14 0 0 1-39 0z"/><path class="c-faixa" d="M72.900 84h38.800a19.400 14 0 0 1-38.800 0zM150.600 84h38.800a19.400 14 0 0 1-38.800 0zM228.300 84h38.700a19.400 14 0 0 1-38.700 0z"/>
  <g class="c-lanterna"><path class="c-linha" d="M200 98v8"/><ellipse cx="200" cy="117" rx="9" ry="11"/><path class="c-linha" d="M200 128v7"/></g>`,
  2: `${CHAO}${gente(96, 'c-jade')}${gente(244, 'c-ambar')}${fala(196, 6, 70, 46, letra(35, 35, '?'))}`,
  3: `${CHAO}${gente(96, 'c-jade')}${gente(244, 'c-ambar')}${fala(150, 0, 84, 64, globo)}`,
  4: `${CHAO}<rect class="c-jade" x="70" y="14" width="200" height="86" rx="8"/><path class="c-traco" d="M98 40h84M98 62h54"/>${gente(76, 'c-ambar', 0.62)}${gente(170, 'c-azul', 0.62)}${gente(264, 'c-ambar', 0.62)}<path class="c-madeira" d="M36 172h80v20H36zM130 172h80v20h-80zM224 172h80v20h-80z"/>`,
  5: `<rect class="c-madeira" x="70" y="176" width="200" height="16" rx="4"/><path class="c-chao" d="M14 192H326"/><g transform="translate(0 -16)">${gente(170, 'c-jade')}</g>${fala(28, 22, 76, 46, letra(38, 34, '1', 'c-azul', 30))}${fala(236, 22, 76, 46, letra(38, 34, '2', 'c-azul', 30), -3)}`,
  6: `${CHAO}${gente(96, 'c-jade')}${gente(244, 'c-ambar')}${fala(186, 0, 96, 54, `<g transform="translate(-10 -5)">${globo}</g>${letra(72, 39, '?')}`)}`,
  7: `${gente(242, 'c-ambar')}<rect class="c-madeira" x="40" y="142" width="260" height="50" rx="6"/><path class="c-chao" d="M14 192H326"/>${xicara(84, 114)}${copo(146, 106)}<path class="c-parede" d="M40 18h116v56H40z"/><path class="c-linha" d="M56 36h60M56 54h42"/>`,
  8: `${CHAO}${gente(86, 'c-jade')}${gente(254, 'c-ambar')}${bola(170, 170, 22)}${fala(110, 6, 70, 52, bola(35, 26, 17), -3)}`,
  9: `${CHAO}${gente(170, 'c-jade')}<path class="c-ferro" d="M62 46h216"/><path class="c-cabelo" d="M66 22h14v48H66zM84 30h10v32H84zM246 30h10v32h-10zM260 22h14v48h-14z"/><path class="c-braco" d="M142 142L128 50M198 142l14-92"/><circle class="c-pele" cx="128" cy="48" r="9"/><circle class="c-pele" cx="212" cy="48" r="9"/>`,
  10: `${gente(82, 'c-jade')}${gente(258, 'c-ambar')}<rect class="c-madeira" x="112" y="138" width="116" height="10" rx="5"/><path class="c-ferro" d="M170 148v42"/><path class="c-chao" d="M14 192H326"/>${xicara(180, 110)}${copo(130, 102)}${fala(118, 6, 70, 52, bola(35, 26, 17), 3)}`,
  11: `<path class="c-ferro" d="M58 60v130M282 60v130"/><path class="c-toldo" d="M44 26H296L310 62H30z"/><path class="c-faixa" d="M94 26h50l-3 36H86zM196 26h50l8 36h-55z"/><rect class="c-madeira" x="46" y="136" width="248" height="56" rx="5"/><path class="c-chao" d="M14 192H326"/><g class="c-ambar"><circle cx="78" cy="126" r="13"/><circle cx="104" cy="126" r="13"/><circle cx="130" cy="126" r="13"/><circle cx="91" cy="106" r="13"/><circle cx="117" cy="106" r="13"/></g><g class="c-jade"><circle cx="228" cy="124" r="16"/><circle cx="260" cy="124" r="16"/><circle cx="244" cy="100" r="16"/></g><path class="c-parede" d="M148 82h44v40h-44z"/><path class="c-ferro" d="M170 122v14"/>${letra(170, 112, '?', 'c-jade', 28)}`,
  12: `${CHAO}${gente(108, 'c-jade')}<path class="c-cabelo" d="M108 46l42 16-42 16-42-16z"/><path class="c-ferro" d="M146 63v22"/><g transform="translate(180 0)"><rect class="c-ambar" y="170" width="112" height="22" rx="4"/><rect class="c-azul" x="10" y="148" width="96" height="22" rx="4"/><rect class="c-jade" x="4" y="126" width="104" height="22" rx="4"/><path class="c-traco" d="M20 137h30M26 159h30M18 181h30"/><circle class="c-ferro c-oco" cx="56" cy="82" r="22"/><path class="c-ferro" d="M56 52v-6M56 118v-6M86 82h6M20 82h6M77 61l4-4M31 107l4-4M77 103l4 4M31 57l4 4"/></g>`,
  13: `${CHAO}${gente(86, 'c-jade')}${gente(262, 'c-ambar')}${fala(126, 4, 112, 62, '<path class="c-linha c-oco" d="M14 20q6-10 12 0t12 0 12 0 12 0 12 0 12 0 12 0M14 34q6-10 12 0t12 0 12 0 12 0 12 0 12 0 12 0M14 48q6-10 12 0t12 0 12 0 12 0 12 0"/>', 2)}${letra(136, 104, '?', 'c-jade', 30)}`,
  14: `${CHAO}${gente(150, 'c-jade')}<path class="c-ferro" d="M214 192v-72"/><rect class="c-cabelo" x="203" y="84" width="22" height="40" rx="11"/><path class="c-linha c-oco" d="M240 88q10 14 0 30M254 78q18 24 0 50"/><g transform="translate(62 50)"><circle class="c-parede" r="30"/><path class="c-linha c-oco" d="M0-18V0h12"/></g>`,
};
const cena = (n) => `<svg class="cena" viewBox="0 0 340 210" aria-hidden="true">${CENAS[n]}</svg>`;
