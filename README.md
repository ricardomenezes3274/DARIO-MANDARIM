# Dario Mandarim

App pessoal (PWA) para aprender mandarim do zero. Funciona no Android e no iPhone, e os cards e tons funcionam sem internet.

- **Cards:** 1.000 palavras, das mais comuns para as menos comuns, com repetição espaçada (FSRS-5).
- **Tons:** o app toca a palavra e você escolhe o tom. Usa a voz chinesa do próprio aparelho.
- **Vídeo do dia:** fila de playlists do YouTube dentro do app.

## Arquivos

| Arquivo | O que tem |
| --- | --- |
| `palavras.js` | As 1.000 palavras (só dados) |
| `videos.js` | A fila de vídeos (só dados) |
| `dados.js` | O que fica salvo, tarefas do dia e streak |
| `fsrs.js` | Repetição espaçada |
| `pinyin.js`, `voz.js` | Acentos do pinyin e voz do aparelho |
| `cards.js`, `tons.js`, `video.js`, `app.js` | As telas |
| `nuvem.js`, `sync.js` | Sincronização entre os celulares |
| `versao.js`, `sw.js` | Versão e uso sem internet |

**A cada atualização, aumente o número em `versao.js`.** É ele que faz o celular baixar a versão nova.

## Créditos

- Pinyin e significados conferidos com o [CC-CEDICT](https://cc-cedict.org), licença [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). A lista em `palavras.js` segue a mesma licença.
- Ordem de frequência: [complete-hsk-vocabulary](https://github.com/drkameleon/complete-hsk-vocabulary) (MIT).
- Repetição espaçada: [FSRS](https://github.com/open-spaced-repetition).
- Os vídeos são dos canais do YouTube indicados no app e tocam no player oficial.