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
const troca = (i, ...mais) => ({ t: 'montar', f: `troca1.${i}`, mais, emPt: true });  // o app fala em português, ele monta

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
const TEXTO_CLAUDE = 'Sou iniciante em mandarim e fiz 14 aulas. Converse comigo por voz, com frases curtas e devagar, só sobre: nome, país, faculdade, futebol, pedir bebida e preço. Se eu errar, repita minha frase do jeito certo e continue.';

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

const HANZI = { ni3: '你', hao3: '好', zai4: '再', jian4: '见', wo3: '我', shi4: '是', ba1xi1: '巴西', ren2: '人', jiao4: '叫', shen2me0: '什么', ming2zi0: '名字', bu4: '不', yao4: '要', shui3: '水', xi3huan0: '喜欢', zu2qiu2: '足球', zu2: '足', qiu2: '球', duo1shao0: '多少', qian2: '钱', xue2: '学', gong1cheng2: '工程', ting1: '听', dong3: '懂', qing3: '请', man4: '慢', yi4dian3: '一点' };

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
  for (const lista of [a.dialogo, a.apresentacao]) lista?.forEach((l, i) => { l.id = `${a.k}.${i}`; l.w = lerPinyin(l.p); l.linha = true; ITENS[l.id] = l; });
  for (const x of a.exercicios) if (x.t === 'dialogo') { x.f = a.dialogo[x.linha].id; x.op = [x.f, ...x.op]; }
  if (a.boca) { for (const c of ['sons', 'palavras']) a.boca[c] = a.boca[c].map((p) => palavra(p)); for (const c of a.boca.compara) { c.e = palavra(c.e); c.nao = palavra(c.nao); } }
  for (const f of a.frases) f.exemplo?.forEach((l, i) => { l.id = `${f.id}.ex${i}`; l.w = lerPinyin(l.p); l.linha = true; ITENS[l.id] = l; });
  a.troca?.pecas.forEach((l, i) => { l.id = `troca${a.n}.${i}`; l.w = lerPinyin(l.p); l.linha = true; ITENS[l.id] = l; });
  if (a.erroComum) for (const c of ['errado', 'certo']) a.erroComum[c] = a.erroComum[c].map((i, k) => ({ ...a.dialogo[i], q: k ? 'Dário' : 'Lin' }));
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
