'use strict';

/* ============================================================
   CURSO: só conteúdo. Os textos vêm de curso-mandarim.md, sem mudar.

   Pinyin (campo p): espaço separa palavras, | separa sílabas da mesma
   palavra, * marca nome próprio (não é chinês, não tem tom).
   O tom de cada sílaba sai do acento.
   ============================================================ */
const TONS = {
  1: { faz: 'reto', ouve: 'fica reto', texto: '1º, alto e reto: o "aaaa" que o médico pede.' },
  2: { faz: 'sobe', ouve: 'sobe', texto: '2º, sobe: "hã?" quando tu não ouviu.' },
  3: { faz: 'grave', ouve: 'é grave', texto: '3º, grave: voz lá embaixo, quase preguiçosa. Sozinho, sobe um pouco no fim.' },
  4: { faz: 'cai', ouve: 'cai', texto: '4º, cai seco: "Não!" dando bronca.' },
};

/* Exercícios. O primeiro item é a resposta; os outros são as opções erradas.
   Só pode entrar aqui o que já foi ensinado nesta aula ou antes. */
const ouvir = (f, ...op) => ({ t: 'ouvir', f, op: [f, ...op] });            // ouve e escolhe o significado
const audio = (f, ...op) => ({ t: 'audio', f, op: [f, ...op] });            // vê o português e escolhe o som
const montar = (f, ...mais) => ({ t: 'montar', f, mais });                  // monta com as palavras; mais = palavras sobrando
const falta = (f, certa, ...op) => ({ t: 'falta', f, certa, op: [certa, ...op] }); // completa a palavra que falta
const responde = (linha, ...op) => ({ t: 'dialogo', linha, op });           // completa o diálogo da aula
const ordem = (...lista) => ({ t: 'ordem', lista });                        // põe as falas na ordem
const som = (p, outro, dica) => ({ t: 'som', p, op: [p, outro], dica });     // ouve uma sílaba e escolhe qual foi
const situacao = (texto, f, ...op) => ({ t: 'situacao', texto, f, op: [f, ...op] }); // o que dizer nessa hora
const peca = (n, i, ...mais) => ({ t: 'montar', f: `troca${n}.${i}`, mais, emPt: true }); // o app fala em português, ele monta
const troca = (i, ...mais) => peca(1, i, ...mais);
const preco = (n) => ({ t: 'preco', f: `preco.${n}`, valor: n });            // ouve um preço de 10 a 99 e digita

const AULAS = [
  {
    n: 1, titulo: 'Oi, obrigado, tchau',
    cena: 'tu entra numa lojinha chinesa, pega uma água e vai embora.',
    fim: 'ser educado em chinês do começo ao fim.',
    boca: {
      titulo: 'X e J', desenho: 'xj', sons: ['xī', 'jī'], palavras: ['xiè|xie', 'zài|jiàn'],
      texto: 'Encosta a ponta da língua atrás dos dentes <b>de baixo</b> e sorri. Solta o ar: saiu o X. O J é igual, só que começa preso, como "dj".',
      compara: [{ e: 'xī', eTxt: '"ch" sorrindo', nao: 'shī', naoTxt: 'língua para trás' }, { e: 'jī', eTxt: '"dj" sorrindo', nao: 'zhī', naoTxt: 'língua para trás' }],
    },
    frases: [
      { id: 'nihao', h: '你好', p: 'nǐ hǎo', pt: 'oi', partes: [['nǐ', 'tu'], ['hǎo', 'bem, bom']],
        fala: 'ni ráu', falaNota: 'O H é como o R de "rato", mais leve.',
        sacada: 'ao pé da letra é "tu bem". Serve a qualquer hora do dia.',
        detalhe: 'dois 3º tons seguidos são ruins de falar, então o primeiro sobe. Na prática sai "ní hǎo".' },
      { id: 'xiexie', h: '谢谢', p: 'xiè|xie', pt: 'obrigado', partes: [['xiè', 'agradecer, repetido']],
        fala: 'chié-chie', falaNota: 'O X é um "ch" falado sorrindo.',
        sacada: 'a primeira cai com força, a segunda é fraquinha. Homem e mulher falam igual.' },
      { id: 'zaijian', h: '再见', p: 'zài|jiàn', pt: 'tchau', partes: [['zài', 'de novo'], ['jiàn', 'ver']],
        fala: 'dzai-djién',
        sacada: 'é um "até mais" ao pé da letra: "ver de novo". As duas caem.' },
    ],
    exercicios: [
      ouvir('nihao', 'zaijian'), ouvir('xiexie', 'nihao'), ouvir('zaijian', 'xiexie', 'nihao'),
      audio('xiexie', 'zaijian'), audio('nihao', 'zaijian', 'xiexie'),
      montar('nihao', 'zài'), montar('zaijian', 'nǐ', 'hǎo'), responde(4, 'nihao', 'xiexie'),
      som('xī', 'shī', 'No X, a ponta da língua fica atrás dos dentes de baixo.'), montar('xiexie', 'hǎo'), falta('nihao', 'hǎo', 'jiàn'),
      som('jī', 'xī', 'O J começa preso, como "dj".'), audio('zaijian', 'nihao', 'xiexie'), ordem('1.0', '1.2', '1.3'),
    ],
    p2: {
      titulo: 'Oi, obrigado, tchau',
      frases: [
        { id: 'cedo', h: '早', p: 'zǎo', pt: 'bom dia', fala: 'dzáu', falaNota: 'grave',
          exemplo: [{ q: 'Lin', h: '早！', p: 'Zǎo!', pt: 'Bom dia!' }, { q: 'Dário', h: '早！', p: 'Zǎo!', pt: 'Bom dia!' }] },
        { id: 'dnada', h: '不客气', p: 'bú kè|qi', pt: 'de nada', fala: 'bu câ-tchi',
          exemplo: [{ q: 'Lin', h: '谢谢！', p: 'Xiè|xie!', pt: 'Obrigado!' }, { q: 'Dário', h: '不客气！', p: 'Bú kè|qi!', pt: 'De nada!' }] },
        { id: 'desculpa', h: '对不起', p: 'duì|bu|qǐ', pt: 'desculpa', fala: 'duêi-bu-tchi',
          exemplo: [{ q: 'Dário', h: '对不起！再见！', p: 'Duì|bu|qǐ! Zài|jiàn!', pt: 'Desculpa! Tchau!' }] },
        { id: 'tranquilo', h: '没关系', p: 'méi guān|xi', pt: 'não foi nada', fala: 'mêi guan-chi',
          exemplo: [{ q: 'Lin', h: '对不起！', p: 'Duì|bu|qǐ!', pt: 'Desculpa!' }, { q: 'Dário', h: '没关系。', p: 'Méi guān|xi.', pt: 'Não foi nada.' }] },
      ],
      troca: { pecas: [
        { h: '早，Lin！', p: 'Zǎo, *Lin!', pt: 'Bom dia, Lin!' }, { h: '谢谢，Lin！', p: 'Xiè|xie, *Lin!', pt: 'Obrigado, Lin!' },
        { h: '对不起，Lin！', p: 'Duì|bu|qǐ, *Lin!', pt: 'Desculpa, Lin!' }, { h: '再见，Lin！', p: 'Zài|jiàn, *Lin!', pt: 'Tchau, Lin!' },
      ] },
      exercicios: [
        troca(1, 'zǎo'), situacao('Alguém te diz "xièxie".', 'dnada', 'xiexie'), troca(2, 'zài|jiàn'),
        ouvir('cedo', 'nihao'), audio('desculpa', 'dnada'), situacao('Alguém pisa no teu pé e diz "duìbuqǐ".', 'tranquilo', 'dnada', 'cedo'),
        ouvir('tranquilo', 'dnada', 'desculpa'), montar('desculpa', 'jiàn'), audio('cedo', 'zaijian', 'desculpa'),
        situacao('Tu esbarra em alguém.', 'desculpa', 'tranquilo', 'zaijian'), montar('tranquilo', 'kè|qi'), ouvir('dnada', 'tranquilo', 'xiexie'),
        responde(5, 'tranquilo', 'cedo'), ordem('1.2.2', '1.2.3', '1.2.4', '1.2.5'),
      ],
      erroComum: { texto: 'responder xièxie com xièxie. A resposta é bú kèqi.', errado: [4, 4], certo: [4, 5] },
      lugar: 'Na lojinha',
      dialogo: [
        { q: 'Vendedor', h: '早！', p: 'Zǎo!', pt: 'Bom dia!' },
        { q: 'Dário', h: '早！', p: 'Zǎo!', pt: 'Bom dia!' },
        { q: 'Dário', h: '对不起！', p: 'Duì|bu|qǐ!', pt: 'Desculpa!' },
        { q: 'Vendedor', h: '没关系。', p: 'Méi guān|xi.', pt: 'Não foi nada.' },
        { q: 'Dário', h: '谢谢！', p: 'Xiè|xie!', pt: 'Obrigado!' },
        { q: 'Vendedor', h: '不客气！', p: 'Bú kè|qi!', pt: 'De nada!' },
        { q: 'Dário', h: '再见！', p: 'Zài|jiàn!', pt: 'Tchau!' },
        { q: 'Vendedor', h: '再见！', p: 'Zài|jiàn!', pt: 'Tchau!' },
      ],
    },
    tom: { pares: [['mā', 'mà']], naAula: 'Na aula, xiè, zài e jiàn caem.', exemplos: ['xiè', 'zài', 'jiàn'] },
    lugar: 'Na lojinha',
    dialogo: [
      { q: 'Vendedor', f: 'nihao', h: '你好！', p: 'Nǐ hǎo!', pt: 'Oi!' },
      { q: 'Dário', f: 'nihao', h: '你好！', p: 'Nǐ hǎo!', pt: 'Oi!' },
      { q: 'Dário', f: 'xiexie', h: '谢谢！', p: 'Xiè|xie!', pt: 'Obrigado!' },
      { q: 'Vendedor', f: 'zaijian', h: '再见！', p: 'Zài|jiàn!', pt: 'Tchau!' },
      { q: 'Dário', f: 'zaijian', h: '再见！', p: 'Zài|jiàn!', pt: 'Tchau!' },
    ],
  },
  {
    n: 2, titulo: 'Eu sou o Dário',
    cena: 'alguém olha pra ti esperando teu nome.',
    fim: 'dizer quem tu é.',
    frases: [
      { id: 'eu', h: '我', p: 'wǒ', pt: 'eu', fala: 'uó', falaNota: 'com a voz grave.', sacada: 'serve pra "eu" e pra "me/mim". Não muda nunca.' },
      { id: 'tu', h: '你', p: 'nǐ', pt: 'tu', fala: 'ni', sacada: 'tu já conhece, é o começo de nǐ hǎo.' },
      { id: 'sou', h: '我是 Dário', p: 'wǒ shì *Dário', pt: 'eu sou o Dário', partes: [['wǒ', 'eu'], ['shì', 'ser']],
        fala: 'uó chr', falaNota: 'No shì, a língua vai pra trás e quase não tem vogal.',
        sacada: 'em português tem sou, é, somos, são. Em chinês é shì pra todo mundo.' },
    ],
    exercicios: [
      ouvir('eu', 'tu'), ouvir('tu', 'eu'), ouvir('sou', 'nihao', 'eu'),
      audio('tu', 'eu'), audio('sou', 'nihao', 'zaijian'),
      falta('sou', 'shì', 'nǐ'), montar('sou', 'nǐ'), responde(1, 'zaijian', 'xiexie'),
    ],
    tom: { pares: [['shī', 'shì']] },
    dialogo: [
      { q: 'Lin', f: 'nihao', h: '你好！', p: 'Nǐ hǎo!', pt: 'Oi!' },
      { q: 'Dário', h: '你好！我是 Dário。', p: 'Nǐ hǎo! Wǒ shì *Dário.', pt: 'Oi! Eu sou o Dário.' },
      { q: 'Lin', h: '我是 Lin。', p: 'Wǒ shì *Lin.', pt: 'Eu sou o Lin.' },
    ],
  },
  {
    n: 3, titulo: 'Sou brasileiro, e tu?',
    cena: 'a primeira pergunta que todo estrangeiro ouve.',
    fim: 'dizer de onde é e devolver a pergunta.',
    frases: [
      { id: 'brasileiro', h: '我是巴西人', p: 'wǒ shì Bā|xī rén', pt: 'sou brasileiro', partes: [['Bā|xī', 'Brasil'], ['rén', 'pessoa']],
        fala: 'uó chr BA-CHI ren', falaNota: 'Rén lembra o "run" do inglês.',
        sacada: 'é "eu sou Brasil pessoa". Todo país funciona assim: nome + rén.' },
      { id: 'etu', h: '你呢？', p: 'nǐ ne?', pt: 'e tu?', fala: 'ni nâ', falaNota: 'com o ne bem fraquinho.',
        sacada: 'devolve qualquer pergunta sem repetir ela inteira.' },
    ],
    exercicios: [
      ouvir('etu', 'brasileiro'), ouvir('brasileiro', 'sou'), ouvir('etu', 'nihao', 'tu'),
      audio('brasileiro', 'sou'), audio('etu', 'nihao', 'brasileiro'),
      falta('brasileiro', 'rén', 'nǐ'), montar('brasileiro', 'nǐ'), responde(0, 'sou', 'zaijian'),
    ],
    tom: { pares: [['bā', 'bà']], naAula: 'Bāxī são dois retos seguidos.', exemplos: ['bā', 'xī'] },
    dialogo: [
      { q: 'Dário', h: '你好！我是巴西人。你呢？', p: 'Nǐ hǎo! Wǒ shì Bā|xī rén. Nǐ ne?', pt: 'Oi! Sou brasileiro. E tu?' },
      { q: 'Lin', h: '我是中国人。', p: 'Wǒ shì Zhōng|guó rén.', pt: 'Sou chinês.', nota: 'Zhōngguó = China. Não precisa decorar agora.' },
    ],
  },
  {
    n: 4, titulo: 'Qual é teu nome?',
    cena: 'primeiro dia numa turma nova.',
    fim: 'perguntar e responder o nome.',
    frases: [
      { id: 'chamo', h: '我叫 Dário', p: 'wǒ jiào *Dário', pt: 'me chamo Dário', partes: [['jiào', 'chamar-se']],
        fala: 'uó djiáu', sacada: 'jiào é o jeito mais comum de dizer o nome. Shì também funciona.' },
      { id: 'qualnome', h: '你叫什么名字？', p: 'nǐ jiào shén|me míng|zi?', pt: 'qual é teu nome?', partes: [['shén|me', 'o quê'], ['míng|zi', 'nome']],
        fala: 'ni djiáu chân-mâ ming-dz',
        sacada: 'a ordem não muda na pergunta. É "tu chama qual nome?". A resposta entra no lugar de shénme míngzi.' },
    ],
    exercicios: [
      ouvir('chamo', 'qualnome'), ouvir('qualnome', 'chamo', 'brasileiro'),
      audio('qualnome', 'chamo'), audio('chamo', 'etu', 'brasileiro'),
      falta('chamo', 'jiào', 'rén'), falta('qualnome', 'shén|me', 'wǒ', 'shì'), montar('qualnome', 'shì'), responde(1, 'brasileiro', 'nihao'),
    ],
    tom: { pares: [['jiāo', 'jiào']] },
    dialogo: [
      { q: 'Lin', f: 'qualnome', h: '你叫什么名字？', p: 'Nǐ jiào shén|me míng|zi?', pt: 'Qual é teu nome?' },
      { q: 'Dário', h: '我叫 Dário。你呢？', p: 'Wǒ jiào *Dário. Nǐ ne?', pt: 'Me chamo Dário. E tu?' },
      { q: 'Lin', h: '我叫 Lin。', p: 'Wǒ jiào *Lin.', pt: 'Me chamo Lin.' },
    ],
  },
  {
    n: 5, titulo: 'Revisão, tua apresentação',
    cena: 'tu juntou tudo e vai se apresentar sozinho.',
    ouvirVezes: 2,
    erro: { texto: 'esquecer o rén e dizer "wǒ shì Bāxī", que é "eu sou o Brasil".', certo: 'brasileiro', errado: 'brasil' },
    extras: [{ id: 'brasil', h: '我是巴西', p: 'wǒ shì Bā|xī', pt: 'eu sou o Brasil' }],
    exercicios: [
      ouvir('brasileiro', 'brasil'), audio('brasileiro', 'brasil'),
      falta('chamo', 'jiào', 'rén'), falta('brasileiro', 'rén', 'míng|zi'), falta('qualnome', 'shén|me', 'rén', 'shì'),
      montar('brasileiro', 'jiào'), montar('qualnome', 'rén'), ordem('5.0', '5.1', '5.2', '5.3'),
    ],
    rodadas: [{ nivel: 0, gravar: true }],
    tom: { pares: [['má', 'mǎ']], naAula: 'Rén e míng sobem. Nǐ, wǒ e hǎo são graves.', exemplos: ['rén', 'míng', 'nǐ', 'wǒ', 'hǎo'] },
    apresentacao: [
      { h: '你好！', p: 'Nǐ hǎo!', pt: 'Oi!' },
      { h: '我叫 Dário。', p: 'Wǒ jiào *Dário.', pt: 'Me chamo Dário.' },
      { h: '我是巴西人。', p: 'Wǒ shì Bā|xī rén.', pt: 'Sou brasileiro.' },
      { h: '你叫什么名字？', p: 'Nǐ jiào shén|me míng|zi?', pt: 'Qual é teu nome?' },
    ],
  },
  {
    n: 6, titulo: 'Isso, e não é',
    cena: 'alguém tenta adivinhar de onde tu é.',
    fim: 'responder pergunta de sim ou não.',
    frases: [
      { id: 'tubrasileiro', h: '你是巴西人吗？', p: 'nǐ shì Bā|xī rén ma?', pt: 'tu é brasileiro?', partes: [['ma', 'transforma a frase em pergunta']],
        fala: 'ni chr ba-chi ren ma', sacada: 'pega qualquer frase, bota ma no fim e virou pergunta.' },
      { id: 'isso', h: '对', p: 'duì', pt: 'isso, certo', fala: 'duêi', falaNota: 'caindo.',
        sacada: 'chinês não tem um "sim" que sirva pra tudo. Duì confirma que o outro acertou.' },
      { id: 'naoe', h: '不是', p: 'bú shì', pt: 'não é', partes: [['bù', 'não'], ['shì', 'ser']], fala: 'bu chr',
        sacada: 'bù vem antes do verbo, igual ao nosso "não".',
        detalhe: 'bù cai, mas sobe quando vem outro que cai depois. Por isso bú shì.' },
    ],
    exercicios: [
      ouvir('isso', 'naoe'), ouvir('naoe', 'isso', 'etu'), ouvir('tubrasileiro', 'brasileiro', 'naoe'),
      audio('naoe', 'isso'), audio('tubrasileiro', 'brasileiro', 'etu'),
      montar('tubrasileiro', 'wǒ'), responde(1, 'chamo', 'xiexie'), responde(3, '6.1', 'etu'),
    ],
    tom: { pares: [['rén', 'rěn'], ['ní', 'nǐ']] },
    dialogo: [
      { q: 'Lin', f: 'tubrasileiro', h: '你是巴西人吗？', p: 'Nǐ shì Bā|xī rén ma?', pt: 'Tu é brasileiro?' },
      { q: 'Dário', h: '对，我是巴西人。', p: 'Duì, wǒ shì Bā|xī rén.', pt: 'Isso, sou brasileiro.' },
      { q: 'Lin', h: '你是 Pedro 吗？', p: 'Nǐ shì *Pedro ma?', pt: 'Tu é o Pedro?' },
      { q: 'Dário', h: '不是，我是 Dário。', p: 'Bú shì, wǒ shì *Dário.', pt: 'Não, sou o Dário.' },
    ],
  },
  {
    n: 7, titulo: 'Quero água',
    cena: 'no balcão de um café.',
    fim: 'pedir e recusar uma bebida.',
    frases: [
      { id: 'agua', h: '我要水', p: 'wǒ yào shuǐ', pt: 'quero água', partes: [['yào', 'querer'], ['shuǐ', 'água']],
        fala: 'uó iáu chuêi', sacada: 'wǒ yào + coisa pede quase tudo. Se não souber o nome, aponta.' },
      { id: 'cafe', h: '咖啡', p: 'kā|fēi', pt: 'café', fala: 'ca-fêi', falaNota: 'os dois retos, com sopro no K.', sacada: 'veio do som de "café". De graça.' },
      { id: 'naoquero', h: '不要', p: 'bú yào', pt: 'não quero', fala: 'bu iáu', sacada: 'mesmo truque do bú shì. Com xièxie junto, fica educado.' },
    ],
    exercicios: [
      ouvir('cafe', 'agua'), ouvir('naoquero', 'cafe', 'naoe'), ouvir('agua', 'naoquero', 'cafe'),
      audio('cafe', 'naoquero'), audio('agua', 'brasileiro', 'naoquero'),
      falta('agua', 'shuǐ', 'rén'), montar('agua', 'kā|fēi', 'shì'), responde(1, 'chamo', 'qualnome'),
    ],
    tom: { pares: [['shuí', 'shuǐ']], naAula: 'Shuí é "quem", shuǐ é "água".', exemplos: ['shuí', 'shuǐ'] },
    dialogo: [
      { q: 'Atendente', h: '你要咖啡吗？', p: 'Nǐ yào kā|fēi ma?', pt: 'Quer café?' },
      { q: 'Dário', h: '不要，谢谢。我要水。', p: 'Bú yào, xiè|xie. Wǒ yào shuǐ.', pt: 'Não, obrigado. Quero água.' },
    ],
  },
  {
    n: 8, titulo: 'Gosto de futebol',
    cena: 'puxando assunto com alguém.',
    fim: 'dizer do que gosta e perguntar de volta.',
    frases: [
      { id: 'futebol', h: '我喜欢足球', p: 'wǒ xǐ|huan zú|qiú', pt: 'gosto de futebol', partes: [['xǐ|huan', 'gostar'], ['zú|qiú', 'futebol'], ['zú', 'pé'], ['qiú', 'bola']],
        fala: 'uó chi-ruan dzu-tchiôu', sacada: 'futebol é "pé-bola", igual a football. E gostar não pede "de".' },
      { id: 'tugosta', h: '你喜欢吗？', p: 'nǐ xǐ|huan ma?', pt: 'tu gosta?', sacada: 'a resposta é repetir o verbo. Gosta: xǐhuan. Não gosta: bù xǐhuan.' },
    ],
    exercicios: [
      ouvir('futebol', 'tugosta'), ouvir('tugosta', 'futebol', 'agua'),
      audio('tugosta', 'tubrasileiro'), audio('futebol', 'agua', 'tugosta'),
      falta('futebol', 'xǐ|huan', 'shì'), montar('tugosta', 'wǒ'), montar('futebol', 'nǐ', 'shuǐ'), responde(0, 'agua', 'chamo'),
    ],
    tom: { pares: [['xí', 'xǐ'], ['zú', 'zǔ']], naAula: 'Zú e qiú sobem. Xǐ é grave.', exemplos: ['zú', 'qiú', 'xǐ'] },
    dialogo: [
      { q: 'Dário', h: '我喜欢足球。你喜欢吗？', p: 'Wǒ xǐ|huan zú|qiú. Nǐ xǐ|huan ma?', pt: 'Gosto de futebol. Tu gosta?' },
      { q: 'Lin', h: '喜欢！', p: 'Xǐ|huan!', pt: 'Gosto!' },
    ],
  },
  {
    n: 9, titulo: 'Um a cinco',
    cena: 'contando repetição na academia.',
    fim: 'contar até 5.',
    frases: [
      { id: 'n1', numero: true, h: '一', p: 'yī', pt: '1', fala: 'i', falaNota: 'reto' },
      { id: 'n2', numero: true, h: '二', p: 'èr', pt: '2', falaNota: 'parecido com "are" do inglês, caindo' },
      { id: 'n3', numero: true, h: '三', p: 'sān', pt: '3', fala: 'san', falaNota: 'reto' },
      { id: 'n4', numero: true, h: '四', p: 'sì', pt: '4', falaNota: 'um "ss" com voz, caindo' },
      { id: 'n5', numero: true, h: '五', p: 'wǔ', pt: '5', fala: 'u', falaNota: 'grave' },
    ],
    notas: [
      { titulo: 'Sacada', mostra: ['n1', 'n2', 'n3'], texto: '1, 2 e 3 são os símbolos mais fáceis que existem: um, dois e três riscos.' },
      { titulo: 'Curiosidade', mostra: ['n4'], texto: '4 (sì) soa parecido com "morte" (sǐ), então muito prédio na China pula o 4º andar.' },
    ],
    extras: [{ id: 'contar5', h: '一，二，三，四，五', p: 'yī, èr, sān, sì, wǔ', pt: '1, 2, 3, 4, 5' }],
    exercicios: [
      ouvir('n1', 'n2'), ouvir('n3', 'n5', 'n4'), audio('n5', 'n1'), audio('n4', 'n2', 'n3'),
      ouvir('n2', 'n1', 'n3', 'n4', 'n5'), ouvir('n4', 'n1', 'n2', 'n3', 'n5'), ouvir('n5', 'n1', 'n2', 'n3', 'n4'), montar('contar5'),
    ],
    serie: ['n1', 'n2', 'n3', 'n4', 'n5'],
    tom: { pares: [['wú', 'wǔ']] },
  },
  {
    n: 10, titulo: 'Revisão, no café',
    cena: 'tu pede uma bebida e ainda faz amizade.',
    exercicios: [
      ouvir('7.0', 'tugosta', 'tubrasileiro'), audio('agua', 'futebol', 'chamo'), falta('agua', 'yào', 'jiào'),
      montar('qualnome', 'yào'), montar('10.4', 'shì'), responde(1, '10.3', 'zaijian'), responde(3, '10.1', 'futebol'), responde(5, '10.1', 'naoe'),
    ],
    papeis: [0, 1, 2],
    tom: { quatro: ['mā', 'má', 'mǎ', 'mà'] },
    dialogo: [
      { q: 'Lin', h: '你好！你要咖啡吗？', p: 'Nǐ hǎo! Nǐ yào kā|fēi ma?', pt: 'Oi! Quer café?' },
      { q: 'Dário', h: '不要，谢谢。我要水。', p: 'Bú yào, xiè|xie. Wǒ yào shuǐ.', pt: 'Não, obrigado. Quero água.' },
      { q: 'Lin', h: '你叫什么名字？', p: 'Nǐ jiào shén|me míng|zi?', pt: 'Qual é teu nome?' },
      { q: 'Dário', h: '我叫 Dário。我是巴西人。', p: 'Wǒ jiào *Dário. Wǒ shì Bā|xī rén.', pt: 'Me chamo Dário. Sou brasileiro.' },
      { q: 'Lin', h: '你喜欢足球吗？', p: 'Nǐ xǐ|huan zú|qiú ma?', pt: 'Gosta de futebol?' },
      { q: 'Dário', h: '喜欢！你呢？', p: 'Xǐ|huan! Nǐ ne?', pt: 'Gosto! E tu?' },
      { q: 'Lin', h: '我也喜欢！很高兴认识你。', p: 'Wǒ yě xǐ|huan! Hěn gāo|xìng rèn|shi nǐ.', pt: 'Eu também gosto! Prazer em te conhecer.' },
      { q: 'Dário', h: '谢谢！再见！', p: 'Xiè|xie! Zài|jiàn!', pt: 'Obrigado! Tchau!' },
    ],
  },
  {
    n: 11, titulo: 'Quanto custa?',
    cena: 'feirinha, sem etiqueta de preço.',
    fim: 'contar até 10 e perguntar o preço.',
    frases: [
      { id: 'n6', numero: true, h: '六', p: 'liù', pt: '6', fala: 'liôu', falaNota: 'caindo' },
      { id: 'n7', numero: true, h: '七', p: 'qī', pt: '7', fala: 'tchi', falaNota: 'reto' },
      { id: 'n8', numero: true, h: '八', p: 'bā', pt: '8', fala: 'ba', falaNota: 'reto' },
      { id: 'n9', numero: true, h: '九', p: 'jiǔ', pt: '9', fala: 'djiôu', falaNota: 'grave' },
      { id: 'n10', numero: true, h: '十', p: 'shí', pt: '10', fala: 'chr', falaNota: 'subindo' },
      { id: 'quanto', h: '多少钱？', p: 'duō|shao qián?', pt: 'quanto custa?', partes: [['duō|shao', 'quanto'], ['qián', 'dinheiro']],
        fala: 'duó-chau tchién', sacada: 'aponta e fala. Não precisa de verbo.' },
      { id: 'dezyuans', h: '十块', p: 'shí kuài', pt: 'dez yuans', fala: 'chr cuai', falaNota: 'com sopro no K.',
        sacada: 'kuài é o jeito falado de dizer o dinheiro chinês, tipo "conto".' },
    ],
    extras: [{ id: 'contar10', h: '六，七，八，九，十', p: 'liù, qī, bā, jiǔ, shí', pt: '6, 7, 8, 9, 10' }],
    exercicios: [
      ouvir('n7', 'n6'), ouvir('n9', 'n6', 'n10'), ouvir('n8', 'n6', 'n7', 'n9', 'n10'), ouvir('n6', 'n7', 'n8', 'n9', 'n10'),
      audio('quanto', 'dezyuans', 'agua'), montar('dezyuans', 'qián'), montar('contar10'), responde(0, 'agua', 'zaijian'),
    ],
    tom: { pares: [['shí', 'shì']], rotulos: ['10, sobe', 'ser, cai'] },
    dialogo: [
      { q: 'Dário', h: '你好！多少钱？', p: 'Nǐ hǎo! Duō|shao qián?', pt: 'Oi! Quanto custa?' },
      { q: 'Vendedor', h: '八块。', p: 'Bā kuài.', pt: 'Oito yuans.' },
      { q: 'Dário', f: 'xiexie', h: '谢谢！', p: 'Xiè|xie!', pt: 'Obrigado!' },
    ],
  },
  {
    n: 12, titulo: 'Sou estudante',
    cena: 'perguntam o que tu faz.',
    fim: 'falar da faculdade.',
    frases: [
      { id: 'estudante', h: '我是学生', p: 'wǒ shì xué|sheng', pt: 'sou estudante', partes: [['xué', 'estudar']],
        fala: 'uó chr chué-châng', sacada: 'não precisa de "um". É direto: eu sou estudante.' },
      { id: 'engenharia', h: '我学工程', p: 'wǒ xué gōng|chéng', pt: 'estudo engenharia', partes: [['gōng|chéng', 'engenharia']],
        fala: 'uó chué gong-tchâng', sacada: 'o mesmo xué de xuésheng, agora como verbo.' },
    ],
    exercicios: [
      ouvir('estudante', 'engenharia'), ouvir('engenharia', 'estudante', 'brasileiro'),
      audio('engenharia', 'futebol'), audio('estudante', 'engenharia', 'sou'),
      falta('estudante', 'shì', 'jiào'), falta('engenharia', 'xué', 'shì'), montar('engenharia', 'shì'), responde(1, 'agua', 'etu'),
    ],
    tom: { pares: [['xuē', 'xué'], ['chēng', 'chéng']], naAula: 'Gōng é reto, chéng sobe, xué sobe.', exemplos: ['gōng', 'chéng', 'xué'] },
    dialogo: [
      { q: 'Lin', h: '你是学生吗？', p: 'Nǐ shì xué|sheng ma?', pt: 'Tu é estudante?' },
      { q: 'Dário', h: '对，我学工程。', p: 'Duì, wǒ xué gōng|chéng.', pt: 'Isso, estudo engenharia.' },
    ],
  },
  {
    n: 13, titulo: 'Não entendi',
    cena: 'o outro começou a falar rápido demais.',
    fim: 'se salvar em qualquer conversa.',
    frases: [
      { id: 'naoentendi', h: '我听不懂', p: 'wǒ tīng bu dǒng', pt: 'não entendi', partes: [['tīng', 'ouvir'], ['bu', 'não'], ['dǒng', 'entender']],
        fala: 'uó ting bu dong', sacada: 'é "ouço, mas não entendo". A frase mais útil do curso.' },
      { id: 'devagar', h: '请慢一点', p: 'qǐng màn yì|diǎn', pt: 'mais devagar, por favor', partes: [['qǐng', 'por favor'], ['màn', 'devagar'], ['yì|diǎn', 'um pouco']],
        fala: 'tching man i-dién', sacada: 'qǐng vem na frente e deixa o pedido educado.' },
    ],
    exercicios: [
      ouvir('naoentendi', 'devagar'), ouvir('devagar', 'naoentendi', 'quanto'),
      audio('devagar', 'estudante'), audio('naoentendi', 'futebol', 'devagar'),
      montar('naoentendi', 'yào'), montar('devagar', 'dǒng'), responde(1, 'engenharia', 'xiexie'), responde(3, 'devagar', 'chamo'),
    ],
    tom: { pares: [['tīng', 'màn'], ['màn', 'dǒng'], ['tīng', 'dǒng']], mostrar: ['tīng', 'màn', 'dǒng'], soDesenho: true },
    dialogo: [
      // Rápida de propósito: não é conteúdo da aula e não aparece escrita
      { q: 'Vendedor', rapida: true, h: '你好你好今天天气真热你想喝点儿什么我们这里什么都有你慢慢看', p: '…', pt: '(fala rápida)' },
      { q: 'Dário', h: '我听不懂。请慢一点。', p: 'Wǒ tīng bu dǒng. Qǐng màn yì|diǎn.', pt: 'Não entendi. Mais devagar, por favor.' },
      { q: 'Vendedor', h: '你要水吗？', p: 'Nǐ yào shuǐ ma?', pt: 'Quer água?' },
      { q: 'Dário', h: '对！谢谢！', p: 'Duì! Xiè|xie!', pt: 'Isso! Obrigado!' },
    ],
  },
  {
    n: 14, titulo: 'Um minuto em chinês',
    cena: 'só tu falando.',
    ouvirVezes: 1,
    exercicios: [
      ouvir('estudante', 'engenharia', 'futebol'), audio('futebol', 'brasileiro', 'chamo'),
      falta('chamo', 'jiào', 'yào'), falta('engenharia', 'xué', 'yào'), montar('futebol', 'shì'), montar('qualnome', 'xué'),
      ordem('14.0', '14.1', '14.2', '14.3'), ordem('14.4', '14.5', '14.6'),
    ],
    rodadas: [{ nivel: 1 }, { nivel: 2 }, { nivel: 3, gravar: true }],
    tom: { quatro: ['mā', 'má', 'mǎ', 'mà'] },
    apresentacao: [
      { h: '你好！', p: 'Nǐ hǎo!', pt: 'Oi!' },
      { h: '我叫 Dário。', p: 'Wǒ jiào *Dário.', pt: 'Me chamo Dário.' },
      { h: '我是巴西人。', p: 'Wǒ shì Bā|xī rén.', pt: 'Sou brasileiro.' },
      { h: '我是学生，我学工程。', p: 'Wǒ shì xué|sheng, wǒ xué gōng|chéng.', pt: 'Sou estudante, estudo engenharia.' },
      { h: '我喜欢足球。', p: 'Wǒ xǐ|huan zú|qiú.', pt: 'Gosto de futebol.' },
      { h: '你呢？', p: 'Nǐ ne?', pt: 'E tu?' },
      { h: '你叫什么名字？', p: 'Nǐ jiào shén|me míng|zi?', pt: 'Qual é teu nome?' },
    ],
  },
];
/* ============================================================
   O QUE A VERSÃO 3.1 ACRESCENTOU: "A boca", a parte 2 e mais exercícios.
   Os textos vêm de melhorias-v3.md. "extra" entra depois dos exercícios que já existiam:
   a ordem deles não pode mudar, porque é por ela que o andamento salvo se acha.
   novas: qual lista de falas chegou agora (os ids das antigas continuam iguais).
   ============================================================ */
const MAIS = {
  2: {
    extra: [som('shī', 'xī', 'No SH, a ponta da língua sobe, sem encostar.'), falta('sou', 'wǒ', 'nǐ'), montar('nihao', 'shì'), audio('eu', 'tu', 'sou'), situacao('Alguém te olha esperando teu nome.', 'sou', 'tranquilo', 'zaijian'), ordem('2.0', '2.1', '2.2')],
    boca: {
      titulo: 'SH', desenho: 'sh', sons: ['shī'], palavras: ['shì'],
      texto: 'Levanta a ponta da língua para o céu da boca, sem encostar, e faz "ch". Fica mais grosso que o nosso. No shì, segura esse som com voz: não existe um "i" claro.',
      compara: [{ e: 'shī', eTxt: 'língua para cima', nao: 'xī', naoTxt: 'sorrindo, da aula 1' }],
    },
    p2: {
      titulo: 'Ele, ela, nós',
      frases: [
        { id: 'ele', h: '他 / 她', voz: '他', p: 'tā', pt: 'ele, ela', fala: 'tá', falaNota: 'reto',
          exemplo: [{ q: 'Dário', h: '他是 Pedro。', p: 'Tā shì *Pedro.', pt: 'Ele é o Pedro.' }, { q: 'Dário', h: '她是 Ana。', p: 'Tā shì *Ana.', pt: 'Ela é a Ana.' }] },
        { id: 'nos', h: '我们', p: 'wǒ|men', pt: 'nós', fala: 'uó-mân' },
        { id: 'voces', h: '你们', p: 'nǐ|men', pt: 'vocês', fala: 'ni-mân', exemplo: [{ q: 'Dário', h: '你们好！', p: 'Nǐ|men hǎo!', pt: 'Oi, gente!' }] },
        { id: 'eles', h: '他们', p: 'tā|men', pt: 'eles', fala: 'tá-mân' },
      ],
      notas: [
        { titulo: 'Sacada', mostra: ['ele'], texto: 'Ele e ela têm o mesmo som. Só muda o símbolo.' },
        { titulo: 'Sacada', mostra: ['nos', 'voces', 'eles'], texto: 'Men faz o plural das pessoas.' },
      ],
      troca: { frase: '___ shì *Lin', pecas: [
        { x: 'wǒ', h: '我是 Lin。', p: 'Wǒ shì *Lin.', pt: 'Eu sou o Lin.' }, { x: 'nǐ', h: '你是 Lin。', p: 'Nǐ shì *Lin.', pt: 'Tu é o Lin.' }, { x: 'tā', h: '他是 Lin。', p: 'Tā shì *Lin.', pt: 'Ele é o Lin.' },
      ] },
      exercicios: [
        peca(2, 2, 'wǒ'), ouvir('voces', 'tu'), audio('eles', 'ele', 'nos'), peca(2, 1, 'tā'), situacao('Tu chega e tem um grupo te esperando.', 'voces.ex0', 'zaijian', 'desculpa'),
        ouvir('nos', 'voces', 'eles'), montar('voces.ex0', 'wǒ'), audio('ele', 'eu'), falta('2.2.2', 'tā', 'nǐ'), ouvir('eles', 'ele', 'voces'),
        peca(2, 0, 'hǎo'), responde(1, 'zaijian', 'tranquilo'), audio('voces', 'nos', 'eles'), ordem('2.2.0', '2.2.1', '2.2.2', '2.2.4'),
      ],
      erroComum: { texto: 'procurar "sou, é, são". É shì sempre.', certo: [{ q: 'Dário', h: '我是 Dário。', p: 'Wǒ shì *Dário.', pt: 'Eu sou o Dário.' }, { q: 'Dário', h: '他是 Lin。', p: 'Tā shì *Lin.', pt: 'Ele é o Lin.' }] },
      lugar: 'Quem é quem',
      dialogo: [
        { q: 'Lin', h: '你们好！我是 Lin。', p: 'Nǐ|men hǎo! Wǒ shì *Lin.', pt: 'Oi, gente! Eu sou o Lin.' },
        { q: 'Dário', h: '你好！我是 Dário。', p: 'Nǐ hǎo! Wǒ shì *Dário.', pt: 'Oi! Eu sou o Dário.' },
        { q: 'Dário', h: '他是 Pedro。', p: 'Tā shì *Pedro.', pt: 'Ele é o Pedro.' },
        { q: 'Pedro', h: '你好！', p: 'Nǐ hǎo!', pt: 'Oi!' },
        { q: 'Lin', h: '她是 Ana。', p: 'Tā shì *Ana.', pt: 'Ela é a Ana.' },
        { q: 'Ana', h: '你们好！', p: 'Nǐ|men hǎo!', pt: 'Oi, gente!' },
        { q: 'Dário', h: '你好，Ana！', p: 'Nǐ hǎo, *Ana!', pt: 'Oi, Ana!' },
      ],
    },
  },
  3: {
    extra: [som('bā', 'pā', 'No P sai um sopro forte. No B não sai.'), falta('etu', 'nǐ', 'wǒ'), montar('etu', 'wǒ'), audio('brasileiro', 'etu', 'sou'), situacao('Tu disse de onde é e quer saber do outro.', 'etu', 'zaijian', 'brasileiro'), som('pā', 'bā', 'No P sai um sopro forte. No B não sai.')],
    boca: {
      titulo: 'B e P', desenho: 'sopro', sons: ['bā', 'pā'], palavras: ['Bā|xī'],
      texto: 'A diferença é o ar. Bota a mão na frente da boca: no P sai um sopro forte, no B não sai.',
      cabecas: ['Sem sopro', 'Com sopro'], compara: [{ e: 'bā', nao: 'pā' }],
    },
    p2: {
      titulo: 'De que país?',
      frases: [
        { id: 'china', h: '中国', p: 'Zhōng|guó', pt: 'China', fala: 'djong-guó', exemplo: [{ q: 'Lin', h: '我是中国人。', p: 'Wǒ shì Zhōng|guó rén.', pt: 'Sou chinês.' }] },
        { id: 'eua', h: '美国', p: 'Měi|guó', pt: 'Estados Unidos', fala: 'mêi-guó', exemplo: [{ q: 'Dário', h: '他是美国人。', p: 'Tā shì Měi|guó rén.', pt: 'Ele é americano.' }] },
        { id: 'japao', h: '日本', p: 'Rì|běn', pt: 'Japão', fala: 'ji-bân', exemplo: [{ q: 'Dário', h: '她是日本人。', p: 'Tā shì Rì|běn rén.', pt: 'Ela é japonesa.' }] },
        { id: 'quepais', h: '你是哪国人？', p: 'nǐ shì nǎ guó rén?', pt: 'tu é de que país?', partes: [['nǎ', 'qual'], ['guó', 'país'], ['rén', 'pessoa']], fala: 'ni chr na guó ren',
          exemplo: [{ q: 'Lin', h: '你是哪国人？', p: 'Nǐ shì nǎ guó rén?', pt: 'Tu é de que país?' }, { q: 'Dário', h: '我是巴西人。', p: 'Wǒ shì Bā|xī rén.', pt: 'Sou brasileiro.' }] },
        { id: 'tambem', h: '我也是', p: 'wǒ yě shì', pt: 'eu também sou', partes: [['yě', 'também']], fala: 'uó iê chr',
          exemplo: [{ q: 'Ana', h: '我是巴西人。', p: 'Wǒ shì Bā|xī rén.', pt: 'Sou brasileira.' }, { q: 'Dário', h: '我也是！', p: 'Wǒ yě shì!', pt: 'Eu também sou!' }] },
      ],
      troca: { frase: 'wǒ shì ___ rén', pecas: [
        { x: 'Bā|xī', h: '我是巴西人。', p: 'Wǒ shì Bā|xī rén.', pt: 'Sou brasileiro.' }, { x: 'Zhōng|guó', h: '我是中国人。', p: 'Wǒ shì Zhōng|guó rén.', pt: 'Sou chinês.' },
        { x: 'Měi|guó', h: '我是美国人。', p: 'Wǒ shì Měi|guó rén.', pt: 'Sou americano.' }, { x: 'Rì|běn', h: '我是日本人。', p: 'Wǒ shì Rì|běn rén.', pt: 'Sou japonês.' },
      ] },
      exercicios: [
        peca(3, 1, 'nǐ'), ouvir('quepais', 'etu'), audio('china', 'japao'), falta('quepais', 'nǎ', 'yě'), peca(3, 3, 'Zhōng|guó'), ouvir('eua', 'china', 'japao'),
        situacao('Alguém diz "wǒ shì Bāxī rén". Tu também é.', 'tambem', 'etu', 'quepais'), montar('tambem', 'rén'), audio('quepais', 'etu', 'tambem'), responde(1, 'xiexie', 'desculpa'),
        ouvir('japao', 'eua'), peca(3, 0, 'hǎo'), audio('eua', 'china', 'japao'), montar('quepais', 'yě'),
      ],
      erroComum: { texto: 'esquecer o rén. Sem ele tu diz "eu sou o Brasil".', errado: [{ q: 'Dário', h: '我是巴西。', p: 'Wǒ shì Bā|xī.', pt: 'Eu sou o Brasil.' }], certo: [{ q: 'Dário', h: '我是巴西人。', p: 'Wǒ shì Bā|xī rén.', pt: 'Sou brasileiro.' }] },
      lugar: 'De onde tu é?',
      dialogo: [
        { q: 'Lin', h: '你好！你是哪国人？', p: 'Nǐ hǎo! Nǐ shì nǎ guó rén?', pt: 'Oi! Tu é de que país?' },
        { q: 'Dário', h: '我是巴西人。你呢？', p: 'Wǒ shì Bā|xī rén. Nǐ ne?', pt: 'Sou brasileiro. E tu?' },
        { q: 'Lin', h: '我是中国人。', p: 'Wǒ shì Zhōng|guó rén.', pt: 'Sou chinês.' },
        { q: 'Dário', h: '他呢？', p: 'Tā ne?', pt: 'E ele?' },
        { q: 'Lin', h: '他是日本人。', p: 'Tā shì Rì|běn rén.', pt: 'Ele é japonês.' },
        { q: 'Ana', h: '你好！我也是巴西人。', p: 'Nǐ hǎo! Wǒ yě shì Bā|xī rén.', pt: 'Oi! Eu também sou brasileira.' },
        { q: 'Dário', h: '你好！我们是巴西人！', p: 'Nǐ hǎo! Wǒ|men shì Bā|xī rén!', pt: 'Oi! Nós somos brasileiros!' },
      ],
    },
  },
  4: {
    extra: [som('qī', 'jī', 'O Q solta um sopro forte. O J não.'), situacao('Tu quer saber o nome do outro.', 'qualnome', 'etu', 'chamo'), montar('chamo', 'nǐ'), som('xī', 'qī', 'No X só sai ar. O Q começa preso.'), ouvir('chamo', 'sou'), ordem('4.0', '4.1', '4.2')],
    boca: {
      titulo: 'Q e X', desenho: 'q', sons: ['qī', 'xī'], palavras: ['duì|bu|qǐ', 'xiè|xie'],
      texto: 'O Q é o J com sopro forte, tipo "tch" sorrindo. Compara jī, qī e xī.',
      trio: [['jī', 'sem sopro'], ['qī', 'com sopro'], ['xī', 'só ar']],
    },
    p2: {
      titulo: 'Este é meu amigo',
      frases: [
        { id: 'amigo', h: '朋友', p: 'péng|you', pt: 'amigo', fala: 'pâng-iou', exemplo: [{ q: 'Dário', h: '他是我朋友。', p: 'Tā shì wǒ péng|you.', pt: 'Ele é meu amigo.' }] },
        { id: 'professor', h: '老师', p: 'lǎo|shī', pt: 'professor', fala: 'láu-chr', exemplo: [{ q: 'Dário', h: '老师好！', p: 'Lǎo|shī hǎo!', pt: 'Oi, professor!' }] },
        { id: 'meuamigo', h: '这是我朋友', p: 'zhè shì wǒ péng|you', pt: 'este é meu amigo', partes: [['zhè', 'este'], ['péng|you', 'amigo']], fala: 'djâ chr uó pâng-iou',
          exemplo: [{ q: 'Dário', h: '这是我朋友。他叫 Pedro。', p: 'Zhè shì wǒ péng|you. Tā jiào *Pedro.', pt: 'Este é meu amigo. Ele se chama Pedro.' }] },
        { id: 'prazer', h: '很高兴认识你', p: 'hěn gāo|xìng rèn|shi nǐ', pt: 'prazer em te conhecer', partes: [['hěn', 'muito'], ['gāo|xìng', 'feliz'], ['rèn|shi', 'conhecer']], fala: 'hân gau-ching ren-chr ni',
          exemplo: [{ q: 'Lin', h: '我叫 Lin。', p: 'Wǒ jiào *Lin.', pt: 'Me chamo Lin.' }, { q: 'Dário', h: '很高兴认识你！', p: 'Hěn gāo|xìng rèn|shi nǐ!', pt: 'Prazer em te conhecer!' }] },
      ],
      troca: { frase: 'tā jiào ___', pecas: [
        { x: '*Lin', h: '他叫 Lin。', p: 'Tā jiào *Lin.', pt: 'Ele se chama Lin.' }, { x: '*Pedro', h: '他叫 Pedro。', p: 'Tā jiào *Pedro.', pt: 'Ele se chama Pedro.' },
        { x: '*Ana', h: '她叫 Ana。', p: 'Tā jiào *Ana.', pt: 'Ela se chama Ana.' }, { x: 'shén|me míng|zi?', h: '他叫什么名字？', p: 'Tā jiào shén|me míng|zi?', pt: 'Qual é o nome dele?' },
      ] },
      exercicios: [
        peca(4, 0, 'wǒ'), ouvir('meuamigo', 'amigo'), audio('professor', 'amigo'), peca(4, 3, 'nǐ'), situacao('Tu acabou de saber o nome de alguém.', 'prazer', 'meuamigo', 'dnada'),
        ouvir('prazer', 'qualnome', 'meuamigo'), falta('meuamigo', 'zhè', 'nǐ'), montar('meuamigo', 'jiào'), audio('prazer', 'chamo', 'meuamigo'), situacao('O professor entra na sala.', 'professor.ex0', 'zaijian', 'prazer'),
        montar('prazer', 'shì'), responde(4, 'sou', 'prazer'), ouvir('professor', 'amigo'), ordem('4.2.1', '4.2.2', '4.2.3', '4.2.4'),
      ],
      erroComum: { texto: 'botar a pergunta no começo, como em português. Shénme fica no lugar da resposta.', errado: [{ q: 'Dário', h: '什么你叫？', p: 'Shén|me nǐ jiào?', pt: '' }], certo: [{ q: 'Dário', h: '你叫什么名字？', p: 'Nǐ jiào shén|me míng|zi?', pt: 'Qual é teu nome?' }] },
      lugar: 'Primeiro dia de aula',
      dialogo: [
        { q: 'Dário', h: '老师好！', p: 'Lǎo|shī hǎo!', pt: 'Oi, professor!' },
        { q: 'Professor', h: '你好！你叫什么名字？', p: 'Nǐ hǎo! Nǐ jiào shén|me míng|zi?', pt: 'Oi! Qual é teu nome?' },
        { q: 'Dário', h: '我叫 Dário。这是我朋友。', p: 'Wǒ jiào *Dário. Zhè shì wǒ péng|you.', pt: 'Me chamo Dário. Este é meu amigo.' },
        { q: 'Professor', h: '他叫什么名字？', p: 'Tā jiào shén|me míng|zi?', pt: 'Qual é o nome dele?' },
        { q: 'Dário', h: '他叫 Pedro。', p: 'Tā jiào *Pedro.', pt: 'Ele se chama Pedro.' },
        { q: 'Pedro', h: '老师好！', p: 'Lǎo|shī hǎo!', pt: 'Oi, professor!' },
        { q: 'Professor', h: '你们好！很高兴认识你们。', p: 'Nǐ|men hǎo! Hěn gāo|xìng rèn|shi nǐ|men.', pt: 'Oi, gente! Prazer em conhecer vocês.' },
        { q: 'Dário', h: '谢谢老师！', p: 'Xiè|xie lǎo|shī!', pt: 'Obrigado, professor!' },
      ],
    },
  },
  5: {
    extra: [ouvir('prazer', 'meuamigo', 'qualnome'), situacao('Tu quer saber de que país o outro é.', 'quepais', 'qualnome', 'tambem'), audio('tambem', 'brasileiro'), responde(1, 'xiexie', 'zaijian'), montar('tambem', 'jiào'), situacao('O outro te diz o nome dele.', 'prazer', 'etu', 'desculpa')],
    novas: 'dialogo', papeis: [0, 1, 2], lugar: 'Fazendo um amigo',
    dialogo: [
      { q: 'Lin', h: '你好！你叫什么名字？', p: 'Nǐ hǎo! Nǐ jiào shén|me míng|zi?', pt: 'Oi! Qual é teu nome?' },
      { q: 'Dário', h: '我叫 Dário。你呢？', p: 'Wǒ jiào *Dário. Nǐ ne?', pt: 'Me chamo Dário. E tu?' },
      { q: 'Lin', h: '我叫 Lin。你是哪国人？', p: 'Wǒ jiào *Lin. Nǐ shì nǎ guó rén?', pt: 'Me chamo Lin. Tu é de que país?' },
      { q: 'Dário', h: '我是巴西人。你呢？', p: 'Wǒ shì Bā|xī rén. Nǐ ne?', pt: 'Sou brasileiro. E tu?' },
      { q: 'Lin', h: '我是中国人。', p: 'Wǒ shì Zhōng|guó rén.', pt: 'Sou chinês.' },
      { q: 'Dário', h: '这是我朋友。他叫 Pedro。', p: 'Zhè shì wǒ péng|you. Tā jiào *Pedro.', pt: 'Este é meu amigo. Ele se chama Pedro.' },
      { q: 'Lin', h: '你好！很高兴认识你。', p: 'Nǐ hǎo! Hěn gāo|xìng rèn|shi nǐ.', pt: 'Oi! Prazer em te conhecer.' },
      { q: 'Pedro', h: '我也是巴西人！', p: 'Wǒ yě shì Bā|xī rén!', pt: 'Eu também sou brasileiro!' },
    ],
  },
  6: {
    extra: [som('tā', 'dā', 'O T solta ar. O D não.'), montar('naoe', 'duì'), som('kē', 'gē', 'O K solta ar. O G não.'), falta('tubrasileiro', 'ma', 'ne'), situacao('Acertaram de onde tu é.', 'isso', 'naoe', 'etu'), ordem('6.0', '6.1', '6.2', '6.3')],
    boca: {
      titulo: 'D e T, G e K', desenho: 'sopro', sons: ['dā', 'tā', 'gē', 'kē'], palavras: ['duì', 'tā', 'gāo|xìng', 'kè|qi'],
      texto: 'Mesma regra do B e P. T e K soltam ar, D e G não.',
      cabecas: ['Sem sopro', 'Com sopro'], compara: [{ e: 'dā', nao: 'tā' }, { e: 'gē', nao: 'kē' }],
    },
    p2: {
      titulo: 'Sério?',
      frases: [
        { id: 'sim', h: '是', p: 'shì', pt: 'sim, é', exemplo: [{ q: 'Lin', h: '你是巴西人吗？', p: 'Nǐ shì Bā|xī rén ma?', pt: 'Tu é brasileiro?' }, { q: 'Dário', h: '是！', p: 'Shì!', pt: 'Sim!' }] },
        { id: 'naocerto', h: '不对', p: 'bú duì', pt: 'errado', fala: 'bu duêi', partes: [['bú', 'não'], ['duì', 'certo']],
          exemplo: [{ q: 'Lin', h: '你是 Pedro 吗？', p: 'Nǐ shì *Pedro ma?', pt: 'Tu é o Pedro?' }, { q: 'Dário', h: '不对！我是 Dário。', p: 'Bú duì! Wǒ shì *Dário.', pt: 'Errado! Eu sou o Dário.' }] },
        { id: 'tabom', h: '好', p: 'hǎo', pt: 'tá bom', fala: 'ráu', exemplo: [{ q: 'Lin', h: '再见，Dário！', p: 'Zài|jiàn, *Dário!', pt: 'Tchau, Dário!' }, { q: 'Dário', h: '好，再见！', p: 'Hǎo, zài|jiàn!', pt: 'Tá bom, tchau!' }] },
        { id: 'serio', h: '真的吗？', p: 'zhēn de ma?', pt: 'sério?', fala: 'djân dâ ma', exemplo: [{ q: 'Dário', h: '我是巴西人。', p: 'Wǒ shì Bā|xī rén.', pt: 'Sou brasileiro.' }, { q: 'Lin', h: '真的吗？', p: 'Zhēn de ma?', pt: 'Sério?' }] },
      ],
      troca: { frase: 'nǐ shì ___ ma?', pecas: [
        { x: 'Zhōng|guó rén', h: '你是中国人吗？', p: 'Nǐ shì Zhōng|guó rén ma?', pt: 'Tu é chinês?' }, { x: 'Měi|guó rén', h: '你是美国人吗？', p: 'Nǐ shì Měi|guó rén ma?', pt: 'Tu é americano?' },
        { x: 'Rì|běn rén', h: '你是日本人吗？', p: 'Nǐ shì Rì|běn rén ma?', pt: 'Tu é japonês?' }, { x: 'lǎo|shī', h: '你是老师吗？', p: 'Nǐ shì lǎo|shī ma?', pt: 'Tu é professor?' },
      ] },
      exercicios: [
        peca(6, 0, 'wǒ'), ouvir('naocerto', 'isso'), audio('serio', 'tabom'), situacao('Lin conta uma coisa que tu não esperava.', 'serio', 'naocerto', 'dnada'), peca(6, 3, 'rén'),
        ouvir('tabom', 'serio', 'sim'), montar('serio', 'shì'), audio('naocerto', 'naoe', 'serio'), falta('naocerto', 'duì', 'hǎo'), situacao('Te chamam de Pedro.', 'naocerto.ex1', 'isso', 'tabom'),
        ouvir('serio', 'tubrasileiro'), responde(5, 'serio', 'xiexie'), peca(6, 1, 'nǎ'), ordem('6.2.0', '6.2.1', '6.2.4', '6.2.5'),
      ],
      erroComum: { texto: 'usar ma junto com shénme. Ma é só para pergunta de sim ou não.', errado: [{ q: 'Dário', h: '你叫什么名字吗？', p: 'Nǐ jiào shén|me míng|zi ma?', pt: '' }], certo: [{ q: 'Dário', h: '你叫什么名字？', p: 'Nǐ jiào shén|me míng|zi?', pt: 'Qual é teu nome?' }] },
      lugar: 'Adivinhando',
      dialogo: [
        { q: 'Lin', h: '你是美国人吗？', p: 'Nǐ shì Měi|guó rén ma?', pt: 'Tu é americano?' },
        { q: 'Dário', h: '不是。', p: 'Bú shì.', pt: 'Não.' },
        { q: 'Lin', h: '你是日本人吗？', p: 'Nǐ shì Rì|běn rén ma?', pt: 'Tu é japonês?' },
        { q: 'Dário', h: '不对！', p: 'Bú duì!', pt: 'Errado!' },
        { q: 'Lin', h: '你是哪国人？', p: 'Nǐ shì nǎ guó rén?', pt: 'Tu é de que país?' },
        { q: 'Dário', h: '我是巴西人。', p: 'Wǒ shì Bā|xī rén.', pt: 'Sou brasileiro.' },
        { q: 'Lin', h: '真的吗？我朋友也是巴西人！', p: 'Zhēn de ma? Wǒ péng|you yě shì Bā|xī rén!', pt: 'Sério? Meu amigo também é brasileiro!' },
        { q: 'Dário', h: '真的吗？他叫什么名字？', p: 'Zhēn de ma? Tā jiào shén|me míng|zi?', pt: 'Sério? Qual é o nome dele?' },
      ],
    },
  },
  7: {
    extra: [falta('naoquero', 'yào', 'shì'), som('shuǐ', 'shuí', 'Shuǐ é grave. Shuí sobe.'), montar('naoquero', 'shuǐ'), situacao('Te oferecem café e tu não quer.', 'naoquero', 'cafe', 'naoe'), audio('cafe', 'agua', 'naoquero'), montar('7.0', 'shì')],
    boca: {
      titulo: 'Vogais juntas', desenho: 'iau', sons: ['yào', 'shuǐ', 'fēi'], palavras: ['kā|fēi'],
      texto: 'Yào, shuǐ e fēi saem de uma vez só, sem separar em dois pedaços.',
      cabecas: ['De uma vez', 'Em pedaços'], compara: [{ e: 'yào', nao: 'yì ào' }],
    },
    p2: {
      titulo: 'Comida e bebida',
      frases: [
        { id: 'cha', h: '茶', p: 'chá', pt: 'chá', fala: 'tchá', falaNota: 'subindo', exemplo: [{ q: 'Lin', h: '你要茶吗？', p: 'Nǐ yào chá ma?', pt: 'Quer chá?' }, { q: 'Dário', h: '要！', p: 'Yào!', pt: 'Quero!' }] },
        { id: 'arroz', h: '米饭', p: 'mǐ|fàn', pt: 'arroz', fala: 'mi-fan', exemplo: [{ q: 'Dário', h: '我要米饭。', p: 'Wǒ yào mǐ|fàn.', pt: 'Quero arroz.' }] },
        { id: 'frango', h: '鸡肉', p: 'jī|ròu', pt: 'frango', fala: 'dji-rôu', exemplo: [{ q: 'Dário', h: '我要鸡肉。', p: 'Wǒ yào jī|ròu.', pt: 'Quero frango.' }] },
        { id: 'leite', h: '牛奶', p: 'niú|nǎi', pt: 'leite', fala: 'niôu-nai', exemplo: [{ q: 'Lin', h: '你要牛奶吗？', p: 'Nǐ yào niú|nǎi ma?', pt: 'Quer leite?' }, { q: 'Dário', h: '不要，谢谢。', p: 'Bú yào, xiè|xie.', pt: 'Não, obrigado.' }] },
        { id: 'isto', h: '这个', p: 'zhè|ge', pt: 'isto aqui', fala: 'djâ-gâ', exemplo: [{ q: 'Dário', h: '我要这个。', p: 'Wǒ yào zhè|ge.', pt: 'Quero isto aqui.' }] },
      ],
      notas: [{ titulo: 'Sacada', mostra: ['isto'], texto: 'Wǒ yào zhège, apontando, resolve qualquer cardápio.' }],
      troca: { frase: 'wǒ yào ___', pecas: [
        { x: 'chá', h: '我要茶。', p: 'Wǒ yào chá.', pt: 'Quero chá.' }, { x: 'mǐ|fàn', h: '我要米饭。', p: 'Wǒ yào mǐ|fàn.', pt: 'Quero arroz.' }, { x: 'jī|ròu', h: '我要鸡肉。', p: 'Wǒ yào jī|ròu.', pt: 'Quero frango.' },
        { x: 'niú|nǎi', h: '我要牛奶。', p: 'Wǒ yào niú|nǎi.', pt: 'Quero leite.' }, { x: 'zhè|ge', h: '我要这个。', p: 'Wǒ yào zhè|ge.', pt: 'Quero isto aqui.' },
      ] },
      exercicios: [
        peca(7, 0, 'kā|fēi'), ouvir('arroz', 'frango'), audio('isto', 'cha'), peca(7, 4, 'nǐ'), situacao('Tu não sabe o nome da comida, então aponta.', 'isto.ex0', 'naoquero', 'etu'),
        ouvir('leite', 'agua', 'cha'), audio('frango', 'arroz', 'leite'), falta('7.2.1', 'kā|fēi', 'chá', 'shuǐ'), ouvir('isto', 'cha', 'frango'), peca(7, 2, 'chá'),
        responde(5, 'zaijian', 'brasileiro'), audio('leite', 'cafe'), situacao('Te oferecem chá e tu quer.', 'cha.ex1', 'naoquero', 'naoe'), ordem('7.2.0', '7.2.1', '7.2.2', '7.2.3'),
      ],
      erroComum: { texto: 'dizer bù yào com o bù caindo. Aqui ele sobe: bú yào.', errado: [{ q: 'Dário', h: '不要。', p: 'Bù yào.', pt: 'Não quero.', gravada: true }], certo: [{ q: 'Dário', h: '不要。', p: 'Bú yào.', pt: 'Não quero.', gravada: true }] },
      lugar: 'No balcão',
      dialogo: [
        { q: 'Atendente', h: '你好！你要茶吗？', p: 'Nǐ hǎo! Nǐ yào chá ma?', pt: 'Oi! Quer chá?' },
        { q: 'Dário', h: '不要，谢谢。我要咖啡。', p: 'Bú yào, xiè|xie. Wǒ yào kā|fēi.', pt: 'Não, obrigado. Quero café.' },
        { q: 'Atendente', h: '好。你要牛奶吗？', p: 'Hǎo. Nǐ yào niú|nǎi ma?', pt: 'Tá bom. Quer leite?' },
        { q: 'Dário', h: '要！', p: 'Yào!', pt: 'Quero!' },
        { q: 'Atendente', h: '你要米饭吗？', p: 'Nǐ yào mǐ|fàn ma?', pt: 'Quer arroz?' },
        { q: 'Dário', h: '不要。我要这个。', p: 'Bú yào. Wǒ yào zhè|ge.', pt: 'Não. Quero isto aqui.' },
        { q: 'Atendente', h: '这个是鸡肉。', p: 'Zhè|ge shì jī|ròu.', pt: 'Isto aqui é frango.' },
        { q: 'Dário', h: '好，谢谢！', p: 'Hǎo, xiè|xie!', pt: 'Tá bom, obrigado!' },
      ],
    },
  },
  8: {
    extra: [som('zì', 'cì', 'O C sai com sopro. O Z, sem.'), ouvir('futebol', 'agua', 'tugosta'), som('cì', 'zì', 'O C sai com sopro. O Z, sem.'), situacao('Tu disse do que gosta e quer saber do outro.', 'tugosta', 'naoquero', 'futebol'), falta('tugosta', 'xǐ|huan', 'yào'), audio('tugosta', 'etu', 'futebol')],
    boca: {
      titulo: 'Z e C', desenho: 'sopro', sons: ['zì', 'cì'], palavras: ['zú|qiú', 'zài|jiàn'],
      texto: 'Z é "dz", sem sopro. C é "ts", com sopro. Não tem nada a ver com o nosso C.',
      cabecas: ['Sem sopro', 'Com sopro'], compara: [{ e: 'zì', eTxt: '"dz"', nao: 'cì', naoTxt: '"ts"' }],
    },
    p2: {
      titulo: 'Gosto muito',
      frases: [
        { id: 'musica', h: '音乐', p: 'yīn|yuè', pt: 'música', fala: 'in-iué', exemplo: [{ q: 'Lin', h: '我喜欢音乐。', p: 'Wǒ xǐ|huan yīn|yuè.', pt: 'Gosto de música.' }] },
        { id: 'malhar', h: '健身', p: 'jiàn|shēn', pt: 'malhar', fala: 'djién-chân', exemplo: [{ q: 'Dário', h: '我喜欢健身。', p: 'Wǒ xǐ|huan jiàn|shēn.', pt: 'Gosto de malhar.' }] },
        { id: 'violao', h: '吉他', p: 'jí|tā', pt: 'violão, guitarra', fala: 'dji-ta', exemplo: [{ q: 'Lin', h: '你喜欢吉他吗？', p: 'Nǐ xǐ|huan jí|tā ma?', pt: 'Gosta de violão?' }, { q: 'Dário', h: '喜欢！', p: 'Xǐ|huan!', pt: 'Gosto!' }] },
        { id: 'muito', h: '我很喜欢', p: 'wǒ hěn xǐ|huan', pt: 'gosto muito', partes: [['hěn', 'muito'], ['xǐ|huan', 'gostar']], fala: 'uó hân chi-ruan',
          exemplo: [{ q: 'Lin', h: '你喜欢足球吗？', p: 'Nǐ xǐ|huan zú|qiú ma?', pt: 'Gosta de futebol?' }, { q: 'Dário', h: '我很喜欢！', p: 'Wǒ hěn xǐ|huan!', pt: 'Gosto muito!' }] },
        { id: 'doque', h: '你喜欢什么？', p: 'nǐ xǐ|huan shén|me?', pt: 'do que tu gosta?', partes: [['xǐ|huan', 'gostar'], ['shén|me', 'o quê']],
          exemplo: [{ q: 'Lin', h: '你喜欢什么？', p: 'Nǐ xǐ|huan shén|me?', pt: 'Do que tu gosta?' }, { q: 'Dário', h: '我喜欢足球。', p: 'Wǒ xǐ|huan zú|qiú.', pt: 'Gosto de futebol.' }] },
      ],
      troca: { frase: 'wǒ xǐ|huan ___', pecas: [
        { x: 'yīn|yuè', h: '我喜欢音乐。', p: 'Wǒ xǐ|huan yīn|yuè.', pt: 'Gosto de música.' }, { x: 'jiàn|shēn', h: '我喜欢健身。', p: 'Wǒ xǐ|huan jiàn|shēn.', pt: 'Gosto de malhar.' },
        { x: 'jí|tā', h: '我喜欢吉他。', p: 'Wǒ xǐ|huan jí|tā.', pt: 'Gosto de violão.' }, { x: 'zú|qiú', h: '我喜欢足球。', p: 'Wǒ xǐ|huan zú|qiú.', pt: 'Gosto de futebol.' },
      ] },
      exercicios: [
        peca(8, 0, 'nǐ'), ouvir('malhar', 'violao'), audio('muito', 'tugosta'), peca(8, 1, 'yīn|yuè'), ouvir('doque', 'tugosta', 'muito'),
        situacao('Perguntam se tu gosta de futebol, e tu gosta demais.', 'muito', 'doque', 'naoquero'), montar('muito', 'nǐ'), audio('musica', 'malhar', 'violao'), falta('doque', 'shén|me', 'hěn'), ouvir('violao', 'musica', 'cafe'),
        montar('doque', 'hěn'), responde(6, 'zaijian', 'agua'), audio('malhar', 'futebol'), ordem('8.2.0', '8.2.1', '8.2.2', '8.2.3'),
      ],
      erroComum: { texto: 'botar o hěn no fim. Ele vem antes: hěn xǐhuan.', errado: [{ q: 'Dário', h: '我喜欢足球很。', p: 'Wǒ xǐ|huan zú|qiú hěn.', pt: '' }], certo: [{ q: 'Dário', h: '我很喜欢足球。', p: 'Wǒ hěn xǐ|huan zú|qiú.', pt: 'Gosto muito de futebol.' }] },
      lugar: 'Do que tu gosta?',
      dialogo: [
        { q: 'Dário', h: '你喜欢什么？', p: 'Nǐ xǐ|huan shén|me?', pt: 'Do que tu gosta?' },
        { q: 'Lin', h: '我喜欢音乐。你呢？', p: 'Wǒ xǐ|huan yīn|yuè. Nǐ ne?', pt: 'Gosto de música. E tu?' },
        { q: 'Dário', h: '我也喜欢音乐！我很喜欢吉他。', p: 'Wǒ yě xǐ|huan yīn|yuè! Wǒ hěn xǐ|huan jí|tā.', pt: 'Também gosto de música! Gosto muito de violão.' },
        { q: 'Lin', h: '真的吗？你喜欢足球吗？', p: 'Zhēn de ma? Nǐ xǐ|huan zú|qiú ma?', pt: 'Sério? Gosta de futebol?' },
        { q: 'Dário', h: '喜欢！我是巴西人！', p: 'Xǐ|huan! Wǒ shì Bā|xī rén!', pt: 'Gosto! Sou brasileiro!' },
        { q: 'Lin', h: '你喜欢健身吗？', p: 'Nǐ xǐ|huan jiàn|shēn ma?', pt: 'Gosta de malhar?' },
        { q: 'Dário', h: '我很喜欢健身。你喜欢吗？', p: 'Wǒ hěn xǐ|huan jiàn|shēn. Nǐ xǐ|huan ma?', pt: 'Gosto muito de malhar. Tu gosta?' },
        { q: 'Lin', h: '不喜欢！我喜欢咖啡。', p: 'Bù xǐ|huan! Wǒ xǐ|huan kā|fēi.', pt: 'Não gosto! Gosto de café.' },
      ],
    },
  },
  9: {
    extra: [som('sì', 'shì', 'No SH, a ponta da língua sobe. No S, não.'), audio('n1', 'n3'), som('xì', 'shì', 'O X sai sorrindo. No SH, a ponta da língua sobe.'), falta('contar5', 'sān', 'wǔ'), montar('agua', 'sān'), ouvir('n3', 'n1', 'n2', 'n4', 'n5')],
    boca: {
      titulo: 'S, SH e X', desenho: 'tres', sons: [], palavras: ['sān', 'shì', 'xiè|xie'],
      texto: 'Sì, shì e xì são três sons diferentes.',
      trio: [['sì', 'S'], ['shì', 'SH'], ['xì', 'X']],
    },
    p2: {
      titulo: 'Quero dois',
      frases: [
        { id: 'um', h: '一个', p: 'yí ge', pt: 'um', fala: 'i-gâ', exemplo: [{ q: 'Dário', h: '我要一个。', p: 'Wǒ yào yí ge.', pt: 'Quero um.' }] },
        { id: 'dois', h: '两个', p: 'liǎng ge', pt: 'dois', fala: 'liáng-gâ', exemplo: [{ q: 'Atendente', h: '你要两个吗？', p: 'Nǐ yào liǎng ge ma?', pt: 'Quer dois?' }, { q: 'Dário', h: '对，两个。', p: 'Duì, liǎng ge.', pt: 'Isso, dois.' }] },
        { id: 'quantos', h: '几个？', p: 'jǐ ge?', pt: 'quantos?', fala: 'dji-gâ', exemplo: [{ q: 'Atendente', h: '几个？', p: 'Jǐ ge?', pt: 'Quantos?' }, { q: 'Dário', h: '一个。', p: 'Yí ge.', pt: 'Um.' }] },
        { id: 'querodois', h: '我要两个', p: 'wǒ yào liǎng ge', pt: 'quero dois', partes: [['wǒ yào', 'eu quero'], ['liǎng ge', 'dois']], exemplo: [{ q: 'Atendente', h: '你要几个？', p: 'Nǐ yào jǐ ge?', pt: 'Quantos tu quer?' }, { q: 'Dário', h: '我要两个。', p: 'Wǒ yào liǎng ge.', pt: 'Quero dois.' }] },
      ],
      notas: [{ titulo: 'Sacada', mostra: ['n2', 'dois'], texto: 'Para contar é èr. Para quantidade é liǎng.' }],
      exercicios: [
        ouvir('dois', 'um'), audio('quantos', 'um'), montar('querodois', 'èr'), ouvir('quantos', 'dois', 'um'), situacao('Perguntam quantos tu quer. Tu quer dois.', 'querodois', 'quantos', 'naoquero'),
        falta('querodois', 'liǎng', 'èr'), audio('dois', 'quantos', 'um'), montar('9.2.2', 'liǎng'), ouvir('querodois', 'agua', 'um'), responde(6, 'naoe', 'zaijian'),
        audio('querodois', 'isto', 'quantos'), montar('9.2.4', 'liǎng'), falta('9.2.4', 'yí', 'liǎng'), ordem('9.2.0', '9.2.1', '9.2.2', '9.2.3'),
      ],
      erroComum: { texto: 'pedir "èr ge". O certo é liǎng ge.', errado: [{ q: 'Dário', h: '我要二个。', p: 'Wǒ yào èr ge.', pt: '' }], certo: [{ q: 'Dário', h: '我要两个。', p: 'Wǒ yào liǎng ge.', pt: 'Quero dois.' }] },
      lugar: 'Na cantina da academia',
      dialogo: [
        { q: 'Atendente', h: '你好！你要什么？', p: 'Nǐ hǎo! Nǐ yào shén|me?', pt: 'Oi! O que tu quer?' },
        { q: 'Dário', h: '我要这个。', p: 'Wǒ yào zhè|ge.', pt: 'Quero isto aqui.' },
        { q: 'Atendente', h: '你要几个？', p: 'Nǐ yào jǐ ge?', pt: 'Quantos tu quer?' },
        { q: 'Dário', h: '我要两个。', p: 'Wǒ yào liǎng ge.', pt: 'Quero dois.' },
        { q: 'Lin', h: '我也要一个。', p: 'Wǒ yě yào yí ge.', pt: 'Também quero um.' },
        { q: 'Atendente', h: '三个，对吗？', p: 'Sān ge, duì ma?', pt: 'Três, certo?' },
        { q: 'Dário', h: '对，三个。谢谢！', p: 'Duì, sān ge. Xiè|xie!', pt: 'Isso, três. Obrigado!' },
        { q: 'Atendente', h: '不客气！', p: 'Bú kè|qi!', pt: 'De nada!' },
      ],
    },
  },
  10: {
    extra: [ouvir('muito', 'tugosta'), audio('querodois', 'isto'), situacao('Tu quer saber do que o outro gosta.', 'doque', 'quantos', 'quepais'), montar('querodois', 'nǐ'), falta('muito', 'hěn', 'yào'), ordem('10.0', '10.1', '10.2', '10.3')],
    novas: 'apresentacao', rodadas: [{ nivel: 1, gravar: true }], lugar: 'No café',
    apresentacao: [
      { h: '你好！', p: 'Nǐ hǎo!', pt: 'Oi!' },
      { h: '我叫 Dário。', p: 'Wǒ jiào *Dário.', pt: 'Me chamo Dário.' },
      { h: '我是巴西人。', p: 'Wǒ shì Bā|xī rén.', pt: 'Sou brasileiro.' },
      { h: '我喜欢足球。', p: 'Wǒ xǐ|huan zú|qiú.', pt: 'Gosto de futebol.' },
      { h: '你呢？', p: 'Nǐ ne?', pt: 'E tu?' },
    ],
  },
  11: {
    extra: [som('liù', 'lù', 'Liù esconde um "o" no meio: "li-o-u".'), montar('quanto', 'kuài'), falta('dezyuans', 'kuài', 'qián'), situacao('Tu quer saber o preço.', 'quanto', 'dezyuans', 'quantos'), ouvir('n10', 'n7', 'n9'), audio('dezyuans', 'quanto', 'n10')],
    boca: {
      titulo: 'IOU', desenho: 'iou', sons: ['liù', 'jiǔ'], palavras: ['zú|qiú', 'niú|nǎi'],
      texto: 'Liù e jiǔ escondem um "o" no meio: "li-o-u", rápido.',
      cabecas: ['É', 'Não é'], compara: [{ e: 'liù', eTxt: '"li-o-u"', nao: 'lù', naoTxt: '"lu"' }],
    },
    p2: {
      titulo: 'Caro ou barato',
      frases: [
        { id: 'n11', h: '十一', p: 'shí|yī', pt: '11', exemplo: [{ q: 'Vendedor', h: '十一块。', p: 'Shí|yī kuài.', pt: 'Onze yuans.' }] },
        { id: 'n20', h: '二十', p: 'èr|shí', pt: '20', exemplo: [{ q: 'Vendedor', h: '二十块。', p: 'Èr|shí kuài.', pt: 'Vinte yuans.' }] },
        { id: 'n25', h: '二十五', p: 'èr|shí|wǔ', pt: '25', exemplo: [{ q: 'Vendedor', h: '二十五块。', p: 'Èr|shí|wǔ kuài.', pt: 'Vinte e cinco yuans.' }] },
        { id: 'caro', h: '太贵了', p: 'tài guì le', pt: 'caro demais', partes: [['tài', 'demais'], ['guì', 'caro']], fala: 'tai guêi lâ', exemplo: [{ q: 'Vendedor', h: '二十块。', p: 'Èr|shí kuài.', pt: 'Vinte yuans.' }, { q: 'Dário', h: '太贵了！', p: 'Tài guì le!', pt: 'Caro demais!' }] },
        { id: 'barato', h: '便宜', p: 'pián|yi', pt: 'barato', fala: 'pién-i', exemplo: [{ q: 'Vendedor', h: '五块。', p: 'Wǔ kuài.', pt: 'Cinco yuans.' }, { q: 'Dário', h: '很便宜！', p: 'Hěn pián|yi!', pt: 'Bem barato!' }] },
      ],
      notas: [{ titulo: 'Sacada', mostra: ['n25'], texto: 'Sabendo até 10, tu já conta até 99. 25 é "dois-dez-cinco".' }],
      exercicios: [
        preco(25), ouvir('n11', 'n20'), audio('caro', 'barato'), preco(11), situacao('O preço tá alto.', 'caro', 'barato', 'dezyuans'),
        ouvir('n25', 'n20', 'n11'), preco(20), montar('caro', 'qián'), audio('n20', 'n11', 'n25'), preco(36),
        ouvir('barato', 'caro', 'quanto'), responde(2, 'barato', 'quantos'), preco(99), ordem('11.2.0', '11.2.1', '11.2.2', '11.2.3'),
      ],
      erroComum: { texto: 'dizer yī shí para 10. É só shí.', errado: [{ q: 'Vendedor', h: '一十块。', p: 'Yī shí kuài.', pt: '' }], certo: [{ q: 'Vendedor', h: '十块。', p: 'Shí kuài.', pt: 'Dez yuans.' }] },
      lugar: 'Na feirinha',
      dialogo: [
        { q: 'Dário', h: '你好！这个多少钱？', p: 'Nǐ hǎo! Zhè|ge duō|shao qián?', pt: 'Oi! Quanto custa isto aqui?' },
        { q: 'Vendedor', h: '二十五块。', p: 'Èr|shí|wǔ kuài.', pt: 'Vinte e cinco yuans.' },
        { q: 'Dário', h: '太贵了！', p: 'Tài guì le!', pt: 'Caro demais!' },
        { q: 'Vendedor', h: '二十块。', p: 'Èr|shí kuài.', pt: 'Vinte yuans.' },
        { q: 'Dário', h: '不便宜！', p: 'Bù pián|yi!', pt: 'Não tá barato!' },
        { q: 'Vendedor', h: '十一块，要吗？', p: 'Shí|yī kuài, yào ma?', pt: 'Onze yuans, quer?' },
        { q: 'Dário', h: '好！很便宜！我要两个。', p: 'Hǎo! Hěn pián|yi! Wǒ yào liǎng ge.', pt: 'Tá bom! Bem barato! Quero dois.' },
        { q: 'Vendedor', h: '谢谢！', p: 'Xiè|xie!', pt: 'Obrigado!' },
      ],
    },
  },
  12: {
    extra: [som('xū', 'shū', 'Fala "i" e fecha a boca como se fosse "u".'), montar('estudante', 'xué'), situacao('Perguntam o que tu estuda.', 'engenharia', 'chamo', 'futebol'), ouvir('estudante', 'sou'), falta('12.0', 'ma', 'ne'), audio('estudante', 'brasileiro')],
    boca: {
      titulo: 'Ü', desenho: 'iu', sons: ['xū', 'xué'], palavras: ['xué|sheng', 'yīn|yuè'],
      texto: 'Fala "i" e, sem mexer a língua, fecha a boca como se fosse "u". É esse o som do xué. Depois de j, q, x e y, o U é sempre assim.',
      cabecas: ['É', 'Não é'], compara: [{ e: 'xū', eTxt: 'língua de "i"', nao: 'shū', naoTxt: '"u" normal' }],
    },
    p2: {
      titulo: 'Estudo e trabalho',
      frases: [
        { id: 'faculdade', h: '大学', p: 'dà|xué', pt: 'universidade', fala: 'dá-chué', exemplo: [{ q: 'Lin', h: '你喜欢大学吗？', p: 'Nǐ xǐ|huan dà|xué ma?', pt: 'Gosta da universidade?' }, { q: 'Dário', h: '很喜欢！', p: 'Hěn xǐ|huan!', pt: 'Gosto muito!' }] },
        { id: 'chines', h: '中文', p: 'Zhōng|wén', pt: 'chinês, a língua', fala: 'djong-uân', exemplo: [{ q: 'Dário', h: '我喜欢中文。', p: 'Wǒ xǐ|huan Zhōng|wén.', pt: 'Gosto de chinês.' }] },
        { id: 'estudochines', h: '我学中文', p: 'wǒ xué Zhōng|wén', pt: 'estudo chinês', partes: [['xué', 'estudar'], ['Zhōng|wén', 'chinês, a língua']], exemplo: [{ q: 'Lin', h: '你学什么？', p: 'Nǐ xué shén|me?', pt: 'O que tu estuda?' }, { q: 'Dário', h: '我学中文。', p: 'Wǒ xué Zhōng|wén.', pt: 'Estudo chinês.' }] },
        { id: 'trabalho', h: '工作', p: 'gōng|zuò', pt: 'trabalho, trabalhar', fala: 'gong-dzuó', exemplo: [{ q: 'Lin', h: '我工作。你呢？', p: 'Wǒ gōng|zuò. Nǐ ne?', pt: 'Eu trabalho. E tu?' }, { q: 'Dário', h: '我是学生。', p: 'Wǒ shì xué|sheng.', pt: 'Sou estudante.' }] },
        { id: 'ocupado', h: '我很忙', p: 'wǒ hěn máng', pt: 'tô ocupado', partes: [['máng', 'ocupado']], fala: 'uó hân mang', exemplo: [{ q: 'Lin', h: '你要咖啡吗？', p: 'Nǐ yào kā|fēi ma?', pt: 'Quer café?' }, { q: 'Dário', h: '对不起，我很忙。', p: 'Duì|bu|qǐ, wǒ hěn máng.', pt: 'Desculpa, tô ocupado.' }] },
      ],
      troca: { frase: 'wǒ xué ___', pecas: [
        { x: 'gōng|chéng', h: '我学工程。', p: 'Wǒ xué gōng|chéng.', pt: 'Estudo engenharia.' }, { x: 'Zhōng|wén', h: '我学中文。', p: 'Wǒ xué Zhōng|wén.', pt: 'Estudo chinês.' },
        { x: 'yīn|yuè', h: '我学音乐。', p: 'Wǒ xué yīn|yuè.', pt: 'Estudo música.' }, { x: 'jí|tā', h: '我学吉他。', p: 'Wǒ xué jí|tā.', pt: 'Estudo violão.' },
      ] },
      exercicios: [
        peca(12, 1, 'nǐ'), ouvir('ocupado', 'estudochines'), audio('faculdade', 'chines'), situacao('Te chamam pra sair, mas tu tá cheio de coisa.', 'ocupado', 'faculdade', 'engenharia'), peca(12, 2, 'Zhōng|wén'),
        ouvir('trabalho', 'faculdade', 'chines'), montar('ocupado', 'shì'), audio('estudochines', 'engenharia', 'estudante'), falta('ocupado', 'hěn', 'shì'), ouvir('faculdade', 'estudante', 'chines'),
        responde(5, 'ocupado', 'naoquero'), montar('estudochines', 'shì'), audio('trabalho', 'ocupado'), ordem('12.2.0', '12.2.1', '12.2.2', '12.2.3'),
      ],
      erroComum: { texto: 'dizer wǒ shì máng. Com qualidade não se usa shì: é wǒ hěn máng.', errado: [{ q: 'Dário', h: '我是忙。', p: 'Wǒ shì máng.', pt: '' }], certo: [{ q: 'Dário', h: '我很忙。', p: 'Wǒ hěn máng.', pt: 'Tô ocupado.' }] },
      lugar: 'O que tu faz?',
      dialogo: [
        { q: 'Lin', h: '你是学生吗？', p: 'Nǐ shì xué|sheng ma?', pt: 'Tu é estudante?' },
        { q: 'Dário', h: '对，我学工程。你呢？', p: 'Duì, wǒ xué gōng|chéng. Nǐ ne?', pt: 'Isso, estudo engenharia. E tu?' },
        { q: 'Lin', h: '我工作。我很忙！', p: 'Wǒ gōng|zuò. Wǒ hěn máng!', pt: 'Eu trabalho. Tô ocupado!' },
        { q: 'Dário', h: '我也很忙。我学中文！', p: 'Wǒ yě hěn máng. Wǒ xué Zhōng|wén!', pt: 'Também tô ocupado. Estudo chinês!' },
        { q: 'Lin', h: '真的吗？你喜欢中文吗？', p: 'Zhēn de ma? Nǐ xǐ|huan Zhōng|wén ma?', pt: 'Sério? Gosta de chinês?' },
        { q: 'Dário', h: '很喜欢！', p: 'Hěn xǐ|huan!', pt: 'Gosto muito!' },
        { q: 'Lin', h: '你喜欢大学吗？', p: 'Nǐ xǐ|huan dà|xué ma?', pt: 'Gosta da universidade?' },
        { q: 'Dário', h: '喜欢！我朋友也喜欢。', p: 'Xǐ|huan! Wǒ péng|you yě xǐ|huan.', pt: 'Gosto! Meu amigo também gosta.' },
      ],
    },
  },
  13: {
    extra: [som('màn', 'máng', 'No N a língua toca atrás dos dentes. No NG ela fica no fundo.'), falta('naoentendi', 'dǒng', 'yào'), som('máng', 'màn', 'No NG a língua fica no fundo. No N ela toca atrás dos dentes.'), situacao('O outro fala rápido demais.', 'devagar', 'quanto', 'dnada'), montar('13.2', 'xué'), ordem('13.1', '13.2', '13.3')],
    boca: {
      titulo: 'N e NG', desenho: 'nng', sons: ['màn', 'máng'], palavras: ['qián', 'qǐng'],
      texto: 'No N a língua toca atrás dos dentes. No NG ela fica no fundo, como em "manga". Compara màn e máng.',
      cabecas: ['N', 'NG'], compara: [{ e: 'màn', eTxt: 'nos dentes', nao: 'máng', naoTxt: 'no fundo' }],
    },
    p2: {
      titulo: 'Me salvando',
      frases: [
        { id: 'naosei', h: '我不知道', p: 'wǒ bù zhī|dào', pt: 'não sei', partes: [['bù', 'não'], ['zhī|dào', 'saber']], fala: 'uó bu djr-dau', exemplo: [{ q: 'Lin', h: '他叫什么名字？', p: 'Tā jiào shén|me míng|zi?', pt: 'Qual é o nome dele?' }, { q: 'Dário', h: '我不知道。', p: 'Wǒ bù zhī|dào.', pt: 'Não sei.' }] },
        { id: 'denovo', h: '再说一遍', p: 'zài shuō yí biàn', pt: 'fala de novo', partes: [['zài', 'de novo'], ['shuō', 'falar'], ['yí biàn', 'uma vez']], fala: 'dzai chuó i bién', exemplo: [{ q: 'Dário', h: '对不起，请再说一遍。', p: 'Duì|bu|qǐ, qǐng zài shuō yí biàn.', pt: 'Desculpa, fala de novo, por favor.' }] },
        { id: 'umpouco', h: '我会一点中文', p: 'wǒ huì yì|diǎn Zhōng|wén', pt: 'sei um pouco de chinês', partes: [['huì', 'saber fazer'], ['yì|diǎn', 'um pouco'], ['Zhōng|wén', 'chinês, a língua']], fala: 'uó ruêi i-dién djong-uân', exemplo: [{ q: 'Lin', h: '你会中文吗？', p: 'Nǐ huì Zhōng|wén ma?', pt: 'Tu fala chinês?' }, { q: 'Dário', h: '我会一点中文。', p: 'Wǒ huì yì|diǎn Zhōng|wén.', pt: 'Sei um pouco de chinês.' }] },
        { id: 'ingles', h: '你会英语吗？', p: 'nǐ huì Yīng|yǔ ma?', pt: 'tu fala inglês?', partes: [['huì', 'saber fazer'], ['Yīng|yǔ', 'inglês']], fala: 'ni ruêi ing-iú ma', exemplo: [{ q: 'Dário', h: '你会英语吗？', p: 'Nǐ huì Yīng|yǔ ma?', pt: 'Tu fala inglês?' }, { q: 'Lin', h: '不会。', p: 'Bú huì.', pt: 'Não falo.' }] },
      ],
      exercicios: [
        ouvir('naosei', 'naoentendi'), audio('denovo', 'devagar'), montar('naosei', 'dǒng'), situacao('Perguntam o nome de alguém que tu não conhece.', 'naosei', 'naoentendi', 'umpouco'), ouvir('ingles', 'umpouco', 'naosei'),
        falta('umpouco', 'huì', 'yào'), audio('umpouco', 'ingles', 'naosei'), situacao('Tu ouviu, mas não entendeu nada.', 'naoentendi', 'naosei', 'dnada'), montar('denovo', 'màn'), ouvir('denovo', 'devagar', 'naoentendi'),
        responde(5, 'estudante', 'quanto'), montar('ingles', 'bù'), audio('naoentendi', 'naosei'), ordem('13.2.0', '13.2.1', '13.2.2', '13.2.3'),
      ],
      erroComum: { texto: 'trocar tīng bu dǒng (ouvi e não entendi) por bù zhīdào (não sei a resposta).',
        errado: [{ q: 'Vendedor', rapida: true, h: '你好你好今天天气真热你想喝点儿什么我们这里什么都有你慢慢看', p: '…', pt: '(fala rápida)' }, { q: 'Dário', h: '我不知道。', p: 'Wǒ bù zhī|dào.', pt: 'Não sei.' }],
        certo: [{ q: 'Dário', h: '我听不懂。', p: 'Wǒ tīng bu dǒng.', pt: 'Não entendi.' }] },
      lugar: 'Pedindo ajuda',
      dialogo: [
        { q: 'Vendedor', h: '你好！你要什么？', p: 'Nǐ hǎo! Nǐ yào shén|me?', pt: 'Oi! O que tu quer?' },
        { q: 'Dário', h: '对不起，我听不懂。请再说一遍。', p: 'Duì|bu|qǐ, wǒ tīng bu dǒng. Qǐng zài shuō yí biàn.', pt: 'Desculpa, não entendi. Fala de novo, por favor.' },
        { q: 'Vendedor', h: '你要什么？', p: 'Nǐ yào shén|me?', pt: 'O que tu quer?' },
        { q: 'Dário', h: '我要茶。你会英语吗？', p: 'Wǒ yào chá. Nǐ huì Yīng|yǔ ma?', pt: 'Quero chá. Tu fala inglês?' },
        { q: 'Vendedor', h: '不会。你会中文吗？', p: 'Bú huì. Nǐ huì Zhōng|wén ma?', pt: 'Não falo. Tu fala chinês?' },
        { q: 'Dário', h: '我会一点中文。', p: 'Wǒ huì yì|diǎn Zhōng|wén.', pt: 'Sei um pouco de chinês.' },
        { q: 'Vendedor', h: '你喜欢什么茶？', p: 'Nǐ xǐ|huan shén|me chá?', pt: 'De que chá tu gosta?' },
        { q: 'Dário', h: '我不知道！', p: 'Wǒ bù zhī|dào!', pt: 'Não sei!' },
      ],
    },
  },
  14: {
    extra: [situacao('Perguntam se tu fala chinês.', 'umpouco', 'ocupado', 'caro'), ouvir('naosei', 'naoentendi'), audio('estudochines', 'engenharia'), falta('ocupado', 'máng', 'guì'), responde(1, 'quanto', 'dnada'), montar('umpouco', 'xǐ|huan')],
    novas: 'dialogo', papeis: [0, 1, 2], lugar: 'Conversa com o Lin',
    dialogo: [
      { q: 'Lin', h: '你好！你是学生吗？', p: 'Nǐ hǎo! Nǐ shì xué|sheng ma?', pt: 'Oi! Tu é estudante?' },
      { q: 'Dário', h: '对，我学工程。我也学中文。', p: 'Duì, wǒ xué gōng|chéng. Wǒ yě xué Zhōng|wén.', pt: 'Isso, estudo engenharia. Também estudo chinês.' },
      { q: 'Lin', h: '真的吗？你喜欢什么？', p: 'Zhēn de ma? Nǐ xǐ|huan shén|me?', pt: 'Sério? Do que tu gosta?' },
      { q: 'Dário', h: '我很喜欢足球。你呢？', p: 'Wǒ hěn xǐ|huan zú|qiú. Nǐ ne?', pt: 'Gosto muito de futebol. E tu?' },
      { q: 'Lin', h: '我喜欢音乐。你要咖啡吗？', p: 'Wǒ xǐ|huan yīn|yuè. Nǐ yào kā|fēi ma?', pt: 'Gosto de música. Quer café?' },
      { q: 'Dário', h: '不要，谢谢。我要茶。', p: 'Bú yào, xiè|xie. Wǒ yào chá.', pt: 'Não, obrigado. Quero chá.' },
      { q: 'Lin', h: '你中文很好！', p: 'Nǐ Zhōng|wén hěn hǎo!', pt: 'Teu chinês é muito bom!' },
      { q: 'Dário', h: '谢谢！我会一点中文。', p: 'Xiè|xie! Wǒ huì yì|diǎn Zhōng|wén.', pt: 'Obrigado! Sei um pouco de chinês.' },
    ],
  },
};
for (const a of AULAS) { const { extra = [], ...resto } = MAIS[a.n] || {}; a.exercicios.push(...extra); Object.assign(a, resto); }
const ALGARISMOS = [['', ''], ['一', 'yī'], ['二', 'èr'], ['三', 'sān'], ['四', 'sì'], ['五', 'wǔ'], ['六', 'liù'], ['七', 'qī'], ['八', 'bā'], ['九', 'jiǔ'], ['十', 'shí']];
function falarPreco(n) { // 25 = dois-dez-cinco
  const d = Math.floor(n / 10), u = n % 10, s = [...(d > 1 ? [d] : []), ...(d ? [10] : []), ...(u ? [u] : [])].map((x) => ALGARISMOS[x]);
  return { h: `${s.map((x) => x[0]).join('')}块。`, p: `${s.map((x) => x[1]).join('|')} kuài.`, pt: `${n} yuans.` };
}

/* ============================================================
   LER O PINYIN: palavras, sílabas e tons
   w: [{ sil: [[texto, tom]], pont, nome, k }]   k = nome da gravação (ex.: "ming2zi0")
   ============================================================ */
const ACENTO = { '\u0304': 1, '\u0301': 2, '\u030c': 3, '\u0300': 4 };
function lerPinyin(p) {
  return p.split(' ').map((bruto) => {
    const nome = bruto.startsWith('*'), [, corpo, pont] = bruto.replace('*', '').match(/^(.*?)([.,!?]*)$/);
    const sil = nome || corpo === '…' ? [[corpo, null]] : corpo.split('|').map((s) => [s, ACENTO[[...s.normalize('NFD')].find((c) => ACENTO[c])] || 0]);
    const k = sil.map(([s, t]) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase() + (t ?? '')).join('');
    return { sil, pont, nome, k };
  });
}
const palavra = (p, pt = '') => ({ ...lerPinyin(p)[0], pt });

const HANZI = { ni3: '你', hao3: '好', zai4: '再', jian4: '见', wo3: '我', shi4: '是', ba1xi1: '巴西', ren2: '人', jiao4: '叫', shen2me0: '什么', ming2zi0: '名字', bu4: '不', yao4: '要', shui3: '水', xi3huan0: '喜欢', zu2qiu2: '足球', zu2: '足', qiu2: '球', duo1shao0: '多少', qian2: '钱', xue2: '学', gong1cheng2: '工程', ting1: '听', dong3: '懂', qing3: '请', man4: '慢', yi4dian3: '一点',
  na3: '哪', guo2: '国', ye3: '也', zhe4: '这', hen3: '很', gao1xing4: '高兴', ren4shi0: '认识', mang2: '忙', tai4: '太', gui4: '贵', zhi1dao4: '知道', shuo1: '说', hui4: '会', ying1yu3: '英语' };

// ITENS: tudo que pode ser tocado ou perguntado, pelo id. As falas têm id "aula.linha".
const ITENS = {};
const GLOSSARIO = {}; // palavra -> significado, para explicar o erro
// PARTES: cada parte de aula na ordem do curso. A parte 1 é a própria aula (chave "1"); a parte 2 tem a chave "1.2".
const PARTES = AULAS.flatMap((a) => { a.k = String(a.n); if (!a.p2) return [a]; Object.assign(a.p2, { n: a.n, k: `${a.n}.2`, base: a }); return [a, a.p2]; });
const parteDe = (k) => PARTES.find((p) => p.k === String(k));
for (const a of PARTES) {
  a.frases ??= [];
  for (const f of a.frases) {
    f.w = lerPinyin(f.p);
    f.partes = (f.partes || []).map(([p, pt]) => ({ w: lerPinyin(p), ...palavra(p, pt) }));
    for (const p of [...f.partes, ...(f.w.length === 1 ? [{ k: f.w[0].k, pt: f.pt }] : [])]) GLOSSARIO[p.k] ??= p.pt;
    if (!f.partes.length) f.partes = [{ w: f.w, pt: f.pt }];
    ITENS[f.id] = f;
  }
  for (const f of a.extras || []) ITENS[f.id] = Object.assign(f, { w: lerPinyin(f.p) });
  const linha = (l, id) => Object.assign(l, { id, w: lerPinyin(l.p), linha: true }), entra = (l, id) => { ITENS[id] = linha(l, id); };
  for (const [campo, letra] of [['dialogo', 'd.'], ['apresentacao', 'a.']]) a[campo]?.forEach((l, i) => entra(l, `${a.k}.${a.novas === campo ? letra : ''}${i}`));
  for (const x of a.exercicios) {
    if (x.t === 'dialogo') { x.f = a.dialogo[x.linha].id; x.op = [x.f, ...x.op]; }
    if (x.t === 'preco') entra(falarPreco(x.valor), x.f);
  }
  if (a.boca) {
    const b = a.boca, som = (p) => ({ ...palavra(p), w: lerPinyin(p) });
    for (const c of ['sons', 'palavras']) b[c] = b[c].map(som);
    b.trio = b.trio?.map(([p, txt]) => [som(p), txt]);
    for (const c of b.compara || []) { c.e = som(c.e); c.nao = som(c.nao); }
  }
  for (const f of a.frases) f.exemplo?.forEach((l, i) => entra(l, `${f.id}.ex${i}`));
  if (a.troca) { a.troca.frase ??= '___, *Lin!'; a.troca.pecas.forEach((l, i) => { l.x = lerPinyin(l.x || l.p.split(',')[0]); entra(l, `troca${a.n}.${i}`); }); }
  if (a.erroComum) for (const c of ['errado', 'certo']) a.erroComum[c] = a.erroComum[c]?.map((l, k) => { if (typeof l === 'number') return { ...a.dialogo[l], q: k ? 'Dário' : 'Lin' }; entra(l, `erro${a.n}.${c}${k}`); return l; });
  if (a.base) a.shadow = [...new Map(a.dialogo.map((l) => [l.h, l.id])).values()];
  const t = a.tom;
  if (!t) continue;
  if (t.quatro) t.pares = t.quatro.flatMap((x, i) => t.quatro.slice(i + 1).map((y) => [x, y]));
  t.mostrar = (t.mostrar || (t.quatro ? [] : t.pares[0])).map((p) => palavra(p));
  t.quatro = t.quatro?.map((p) => palavra(p));
  t.exemplos = t.exemplos?.map((p) => palavra(p));
  t.pares = t.pares.map((par) => par.map((p) => palavra(p)));
  t.perguntas = t.pares.length > 2 ? 10 : 8;
}

// BARALHO: o que vira card, e a parte da aula que libera. Palavra que já entrou antes não repete.
const BARALHO = [];
{
  const ja = new Set();
  for (const a of PARTES) for (const f of a.frases) {
    const k = f.w.map((x) => x.k).join('+');
    if (!ja.has(k)) { ja.add(k); BARALHO.push({ id: f.id, parte: a.k }); }
    for (const p of f.partes) {
      if (!HANZI[p.k] || p.w.length > 1 || ja.has(p.k)) continue;
      ja.add(p.k);
      const id = `w:${p.k}`;
      ITENS[id] = { id, h: HANZI[p.k], pt: p.pt, w: p.w, partes: [{ w: p.w, pt: p.pt }] };
      BARALHO.push({ id, parte: a.k, de: f.id });
    }
  }
}
