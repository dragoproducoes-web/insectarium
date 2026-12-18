# INSECTARIUM — Etapa 2.4: composição de kits, padrões de bateria e choke em tempo real

## Intenção

Transformar as dez vozes DSP e o editor de peça da Etapa 2.3 em um instrumento de bateria tocável pelo sequenciador. O músico monta um kit com dez slots independentes, escolhe o timbre de cada peça, programa seus passos, salva/carrega kits versionados e ouve a execução no mesmo relógio de áudio das demais pistas.

## Objetivos

- Criar um modelo puro e validado de kit com dez slots fixos: kick, snare, closed-hat, open-hat, low-tom, high-tom, clap, rim, shaker e metal-percussion.
- Cada slot guarda preset/voz, parâmetros normalizados, padrão booleano alinhado à métrica da sessão, nível, pan e grupo de choke.
- Permitir carregar três kits factory (BioPulse 4/4, Ritual 7/8, Industrial Pulse 4/4) ou kits locais, selecionar peça, editar seu timbre no Drum Piece Lab e aplicar a peça ao slot selecionado.
- Permitir ativar/desativar passos de bateria na matriz, sem confundir os canais de bateria com as pistas tonais existentes.
- Persistir o kit na sessão e no tipo `kit` versionado; importação valida tipo e estrutura antes de persistir.
- Agendar os golpes usando o `AudioContext.currentTime` e a janela de lookahead já existente; nenhum timer de interface dispara notas.
- Closed/open hats compartilham `chokeGroup: "hihat"`; ao chegar novo golpe do grupo, a cauda de fontes anteriores é reduzida suavemente e encerrada.
- Cachear buffers renderizados por voz/parâmetros/sample rate para evitar DSP repetido no ciclo de agendamento.
- Garantir limpeza de fontes, grupos e buffers ao parar/reinicializar o transporte.
- Manter compatibilidade com sessões antigas sem kit, presets antigos, motor de síntese atual e LIVE randomizer.

## Não objetivos

- Não alterar `stepDurationSeconds`, swing, métrica, BPM, lookahead de 130 ms ou intervalo de polling do scheduler.
- Não substituir nem refatorar o motor generativo tonal, filtros, granular, gravação ou o LIVE randomizer.
- Não chamar síntese de sample acústico: todas as peças são renderizações DSP originais.
- Não criar ainda os dez objetos bioacústicos da etapa 2.5 nem os bancos BioPunkPrei/Dragon Fly da 2.6.
- Não publicar GitHub Pages nesta etapa sem smoke browser e pacote consolidado (2.10).

## Abordagens consideradas

1. Disparar renderização DSP em cada callback do scheduler: rejeitada porque acrescenta CPU imprevisível na janela crítica e pode atrasar o relógio musical.
2. Pré-renderizar `AudioBuffer` por assinatura de voz/parâmetros/sample rate e agendar `AudioBufferSourceNode.start(when)`: escolhida. Mantém a síntese DSP isolada, usa o relógio nativo do Web Audio e deixa o callback do scheduler leve.
3. Gerar WAVs externos/arquivos por preset: rejeitada porque duplica assets, piora persistência e dificulta edição em tempo real.

## Arquitetura e decisões

- `src/drum-kit.js`: modelo puro, slots, validação, migração, atribuição de timbre e três kits de fábrica.
- `src/presets.js`: envelopes versionados e validação de presets `kit`/`drum-piece`, sem dependência circular entre DSP e schema.
- `src/core.js`: `drumKit` opcional na sessão normalizada; ausência migra para kit default silencioso.
- `src/audio.js`: integração de bateria em `#scheduleStep`, buffers em cache e grupos de choke; `#scheduleAhead` e relógio ficam inalterados.
- `src/app.js` / `index.html` / `styles.css`: matriz de bateria com dez linhas, seleção de slot e ligação do Drum Piece Lab ao slot selecionado.
- `sw.js`: bump do cache PWA.
- Testes cobrem schema, migração, round-trip, scheduler, agendamento pelo `currentTime`, choke, stop/cleanup, cache, ausência de kit e integridade da UI.

## Comportamento de choke

O choke é por grupo configurável, não hard-coded para um único nome. Se open e closed hi-hat forem acionados no mesmo passo, open é agendado primeiro e closed vence o choke. Quando uma peça dispara num grupo não vazio, fontes anteriores ativas do grupo recebem uma rampa curta (8 ms) até silêncio e `stop()` pouco depois. Fontes sem grupo não interferem entre si. Fontes já encerradas são removidas sem efeitos colaterais. O choke afeta somente o bus da bateria, nunca o master nem outras pistas.

## Segurança musical / desempenho

- Os eventos são agendados em `when` fornecido pelo scheduler; nenhum `setTimeout`/`setInterval` novo agenda golpes.
- Os buffers são cacheados por parâmetros normalizados e taxa de amostragem; cache limitado e invalidado quando necessário.
- O choke usa `AudioParam` automation no tempo absoluto do contexto; cancelamento de automações anteriores deve preservar valor atual e evitar cliques.
- `stop()` interrompe fontes futuras/ativas de bateria e limpa o registry de choke, sem alterar o estado do sequenciador além do comportamento STOP já existente.
- Valores inválidos, slots duplicados, voz divergente do slot e padrões de comprimento incompatível são rejeitados ou normalizados de forma explícita.

## Critérios de aceite

- TDD RED→GREEN observado para cada contrato novo.
- Dez slots reconhecidos, padrão alinhado à métrica, kit persistido e import/export compatível.
- Pelo menos kick, snare e hi-hat agendados via áudio; todas as dez vozes mapeadas a seus slots.
- Closed/open hat em choke group comum; teste demonstra que o primeiro ganho é encerrado quando o segundo chega.
- Nenhum timer de UI dispara som; evento de bateria recebe o mesmo `when` do scheduler.
- Parar transporte limpa as fontes de bateria e não deixa caudas presas.
- Sessão antiga sem `drumKit` continua válida.
- `npm test`, `npm run check`, diff review e verificação do ZIP extraído aprovados.
- Limitações de browser/device documentadas sem alegar testes que não ocorreram.

## Referência sonora / pesquisa

- O ZIP `INSECTARIUM_WINDOWS_RANDOMIZADOR_LIVE.zip` é a referência histórica imutável da primeira versão LIVE. `src/audio.js` do ZIP original era byte a byte idêntico à base 2.3 antes desta etapa; a versão atual contém apenas a integração de bateria no passo, sem alteração do relógio; o randomizador LIVE permanece em `src/app.js` e em `tests/live-randomizer.test.mjs`.
- Suno foi usado apenas para gerar duas referências curtas de arranjo/performance de bateria. Elas não são samples, assets do motor nem fonte de parâmetros de síntese.
- O choke implementado é uma abstração articulatória por evento e ganho; não afirma ser uma simulação física completa da colisão entre pratos descrita na literatura.
- Sekiguchi e Samejima (2023) modelam dois pratos finos e sua colisão por modelos mola e colisão inelástica; isso fundamenta a distinção entre hi-hat aberto/fechado e o amortecimento do decaimento, mas não significa que o INSECTARIUM implemente esse modelo físico completo. Schnell et al. (2015) descrevem o agendamento de sequências pela linha temporal lógica do Web Audio. A especificação W3C define `currentTime` como relógio de referência e `AudioBufferSourceNode.start(when)` como início programado nesse mesmo sistema temporal. O scheduler existente permanece autoridade temporal; a automação de `GainNode.gain` é aplicada em tempo absoluto e validada com contexto simulado.

## Registro de execução

A etapa começa a partir do commit local `2c7aa45462290e105abc996bff127ed5e63285b7`, branch `feat/insectarium-kit-scheduler-20261217`. Baseline antes de qualquer alteração: 86/86 testes e `npm run check` aprovados.
