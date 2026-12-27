'use strict';

/* ============================================================
   CURSO: só conteúdo. Os textos vêm de curso-mandarim.md, sem mudar.
   s: sílabas da frase, cada uma com o número do tom (0 = neutro).
   Aula sem "frases" ainda não foi feita: aparece na trilha, fechada.
   ============================================================ */
const TONS = {
  1: { faz: 'reto', texto: '1º, alto e reto: o "aaaa" que o médico pede.' },
  2: { faz: 'sobe', texto: '2º, sobe: "hã?" quando tu não ouviu.' },
  3: { faz: 'grave', texto: '3º, grave: voz lá embaixo, quase preguiçosa. Sozinho, sobe um pouco no fim.' },
  4: { faz: 'cai', texto: '4º, cai seco: "Não!" dando bronca.' },
  0: { faz: 'fraco', texto: 'Neutro: curto e fraco, sem peso.' },
};

const AULAS = [
  {
    n: 1,
    titulo: 'Oi, obrigado, tchau',
    cena: 'tu entra numa lojinha chinesa, pega uma água e vai embora.',
    fim: 'ser educado em chinês do começo ao fim.',
    frases: [
      {
        id: 'nihao', h: '你好', s: [['nǐ', 3], ['hǎo', 3]], junto: false, pt: 'oi',
        partes: [{ s: ['nǐ', 3], som: 'ni3', pt: 'tu' }, { s: ['hǎo', 3], som: 'hao3', pt: 'bem, bom' }],
        fala: 'ni ráu', falaNota: 'O H é como o R de "rato", mais leve.',
        sacada: 'ao pé da letra é "tu bem". Serve a qualquer hora do dia.',
        detalhe: 'dois 3º tons seguidos são ruins de falar, então o primeiro sobe. Na prática sai "ní hǎo".',
      },
      {
        id: 'xiexie', h: '谢谢', s: [['xiè', 4], ['xie', 0]], junto: true, pt: 'obrigado',
        partes: [{ s: ['xiè', 4], som: 'xie4', pt: 'agradecer, repetido' }],
        fala: 'chié-chie', falaNota: 'O X é um "ch" falado sorrindo.',
        sacada: 'a primeira cai com força, a segunda é fraquinha. Homem e mulher falam igual.',
      },
      {
        id: 'zaijian', h: '再见', s: [['zài', 4], ['jiàn', 4]], junto: true, pt: 'tchau',
        partes: [{ s: ['zài', 4], som: 'zai4', pt: 'de novo' }, { s: ['jiàn', 4], som: 'jian4', pt: 'ver' }],
        fala: 'dzai-djién', falaNota: '',
        sacada: 'é um "até mais" ao pé da letra: "ver de novo". As duas caem.',
      },
    ],
    // Só depois das 9 telas do "Aprende", então tudo aqui já foi ensinado
    exercicios: [
      { t: 'ouvir', f: 'nihao', op: ['nihao', 'zaijian'] },
      { t: 'ouvir', f: 'xiexie', op: ['xiexie', 'nihao'] },
      { t: 'ouvir', f: 'zaijian', op: ['zaijian', 'xiexie', 'nihao'] },
      { t: 'audio', f: 'xiexie', op: ['xiexie', 'zaijian'] },
      { t: 'audio', f: 'nihao', op: ['nihao', 'zaijian', 'xiexie'] },
      { t: 'montar', f: 'nihao', pecas: ['ni3', 'hao3', 'zai4'] },
      { t: 'montar', f: 'zaijian', pecas: ['zai4', 'jian4', 'ni3', 'hao3'] },
      { t: 'dialogo', f: 'zaijian', linha: 4, op: ['zaijian', 'nihao', 'xiexie'] },
    ],
    tom: {
      par: [{ s: ['mā', 1], som: 'ma1' }, { s: ['mà', 4], som: 'ma4' }],
      naAula: 'Na aula, xiè, zài e jiàn caem.',
      exemplos: [{ s: ['xiè', 4], som: 'xie4' }, { s: ['zài', 4], som: 'zai4' }, { s: ['jiàn', 4], som: 'jian4' }],
      perguntas: 8,
    },
    dialogo: [
      { q: 'Vendedor', f: 'nihao', py: 'Nǐ hǎo!', h: '你好！', pt: 'Oi!' },
      { q: 'Dário', f: 'nihao', py: 'Nǐ hǎo!', h: '你好！', pt: 'Oi!' },
      { q: 'Dário', f: 'xiexie', py: 'Xièxie!', h: '谢谢！', pt: 'Obrigado!' },
      { q: 'Vendedor', f: 'zaijian', py: 'Zàijiàn!', h: '再见！', pt: 'Tchau!' },
      { q: 'Dário', f: 'zaijian', py: 'Zàijiàn!', h: '再见！', pt: 'Tchau!' },
    ],
  },
  { n: 2, titulo: 'Eu sou o Dário' },
  { n: 3, titulo: 'Sou brasileiro, e tu?' },
  { n: 4, titulo: 'Qual é teu nome?' },
  { n: 5, titulo: 'Revisão, tua apresentação' },
  { n: 6, titulo: 'Isso, e não é' },
  { n: 7, titulo: 'Quero água' },
  { n: 8, titulo: 'Gosto de futebol' },
  { n: 9, titulo: 'Um a cinco' },
  { n: 10, titulo: 'Revisão, no café' },
  { n: 11, titulo: 'Quanto custa?' },
  { n: 12, titulo: 'Sou estudante' },
  { n: 13, titulo: 'Não entendi' },
  { n: 14, titulo: 'Um minuto em chinês' },
];

/* Gravações de gente (audio-cmn). Em segundos: onde a voz começa e termina dentro do arquivo. */
const GRAVACOES = {
  ni2: [0.26, 0.7], ni3: [0.26, 0.98], hao3: [0.22, 1.02], xie4: [0.24, 0.78], zai4: [0.3, 0.7], jian4: [0.34, 0.74],
  ma1: [0.3, 0.72], ma4: [0.24, 0.6], xiexie: [0.24, 0.9], zaijian: [0.26, 0.96],
};
// Se o aparelho não tem voz chinesa, a frase toca com estas gravações. Em nǐ hǎo o primeiro sobe: ní hǎo.
const FRASE_GRAVADA = { nihao: ['ni2', 'hao3'], xiexie: ['xiexie'], zaijian: ['zaijian'] };
