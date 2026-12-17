# INSECTARIUM — referência preservada da primeira versão LIVE

Esta referência existe para impedir que a primeira experiência LIVE seja perdida durante a evolução do editor e do scheduler.

## Artefato original recuperado

- Arquivo: `INSECTARIUM_WINDOWS_RANDOMIZADOR_LIVE.zip`
- SHA-256: `520c25adb558540ef6b44d5e8e25877ef13e7c5cfdb1efab31bfeac37b6827cd`
- O ZIP original foi localizado no conjunto de arquivos da conversa, listado e extraído com sucesso.

## O que caracteriza aquela versão

No `src/app.js` do ZIP original:

- `liveRandomizers` mantém o estado dos controles em randomização contínua.
- `tickLiveRandomizers()` altera os valores reais do modelo da pista.
- `restartLiveRandomizerTimer()` usa o intervalo configurável `liveRate`.
- `toggleLiveRandomizer()` ativa/desativa um controle ou a pista inteira.
- `bindControls()` cria os botões LIVE junto aos randomizadores individuais e liga o botão `LIVE ALL`.

O teste `tests/live-randomizer.test.mjs` cobre os toggles individuais e globais, intervalo selecionável e mutação do modelo.

## Histórico GitHub

- Implementação histórica do randomizador em tempo real: [commit 3c36a539](https://github.com/dragoproducoes-web/insectarium/commit/3c36a539cad375a7b521f17eb6479461f91c6159).
- Correção/continuação da implementação: [commit 5f079d6f](https://github.com/dragoproducoes-web/insectarium/commit/5f079d6f13438b7a6745ff5126d6200a4649e80c).

## Preservação na versão atual

O `src/app.js` atual ainda contém `liveRandomizers`, `tickLiveRandomizers`, `restartLiveRandomizerTimer` e `toggleLiveRandomizer`; `tests/live-randomizer.test.mjs` permanece na suíte. A Etapa 2.4 adicionou bateria e choke ao relógio de áudio sem substituir o randomizador LIVE.

A comparação histórica de `src/audio.js` mostrou que o arquivo do ZIP LIVE era idêntico à base da Etapa 2.3. A Etapa 2.4 adiciona somente o disparo das peças no `#scheduleStep(step, when)` e a ordenação especial open/closed hi-hat; não muda o cálculo temporal do scheduler.

**Regra de continuidade:** não remover, reimplementar nem substituir o LIVE sem uma decisão explícita. Se houver refatoração futura, usar o ZIP e os dois commits acima como referência de comportamento.
