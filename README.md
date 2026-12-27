# Dario Mandarim

Curso de mandarim do zero em aulas curtas (PWA). Funciona no Android e no iPhone, também sem internet.

São 14 aulas em 25 dias: cada aula tem duas partes, e as revisões (5, 10 e 14) têm uma.

| Arquivo | O que tem |
| --- | --- |
| `curso.js` | Conteúdo das aulas (só dados) |
| `aula.js`, `cenas.js` | As telas de uma aula e os desenhos de abertura |
| `voz.js` | Gravar e guardar a própria voz (só no aparelho) |
| `sons.bin`, `gravacoes.js` | Todas as gravações em um arquivo e onde cada uma começa |
| `som.js` | Gravações, voz do aparelho e efeitos |
| `hoje.js` | Abas Hoje, Tons, Assistir e Progresso |
| `cards.js`, `fsrs.js`, `pinyin.js` | Cards das aulas, repetição espaçada e leitura de pinyin colado |
| `videos.js`, `historia.js` | Listas de vídeos e a história de sábado em 4 passos |
| `semana.js` | O resumo da semana e as medalhas |
| `app.js` | Ajustes, avisos e botões |
| `dados.js` | O que fica salvo e o streak |
| `nuvem.js`, `sync.js` | Sincronização entre os celulares |
| `versao.js`, `sw.js` | Versão e uso sem internet |

**A cada atualização, aumente o número em `versao.js`.**

## Créditos

Gravações em `sons.bin`: [Audio-CMN](https://github.com/hugolpz/audio-cmn) ([CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/), 2015), Chen Wang, Yue Tan, Nicolas Vion, Hugo Pierre Lopez. Os arquivos originais foram juntados em um só; o app corta o silêncio e iguala o volume ao tocar.