# PROMPT DE IMPLEMENTAÇÃO — INSECTARIUM / ETAPA 2, TAREFA 2
## Motor de síntese de bateria por peça — TDD obrigatório

Você está continuando o INSECTARIUM a partir da primeira tarefa da expansão sonora já implementada: a biblioteca de presets versionados.

### 0. Estado real da base

- Aplicação: JavaScript ES modules + Web Audio API.
- Motor atual: `src/audio.js`; modelo e normalização de pista/sessão: `src/core.js`.
- Biblioteca de presets: `src/presets.js`.
- Persistência local: `src/storage.js`, IndexedDB v2, com object store `presets` e fallback em memória.
- Testes: Node `node:test` em `tests/*.test.mjs`.
- O scheduler atual deve permanecer intacto nesta tarefa. A integração de eventos ao scheduler é a tarefa 4 do plano global.
- Os tipos `drum-piece` e `kit` já existem no schema de preset, mas ainda não existe motor de bateria, UI de edição ou preview dessas peças.
- Última verificação da tarefa anterior: 44/44 testes passaram e `npm run check` passou.

### 1. Objetivo

Criar um motor de bateria sintetizada, convincente e ajustável por peça. Kick, snare, hi-hat e percussões auxiliares devem soar como objetos sonoros distintos, não como o mesmo ruído com nomes diferentes. O resultado deve ser gerado por DSP determinístico, sem depender de samples externos, APIs pagas ou músicas geradas por IA.

### 2. Referencial estético e conceitual: Pierre Schaeffer

Use o *Traité des objets musicaux* (1966) como referência metodológica, não como decoração de interface nem como promessa de reproduzir integralmente sua teoria.

- Suspenda a associação automática entre rótulo e fonte. “Kick” é uma função perceptiva/técnica; o preset é definido por sua morfologia audível.
- Modele e exponha características percebidas: massa espectral (tonal, ruidosa ou mista), perfil de ataque, duração, decaimento, transientes, variação interna, granulação e modulação.
- Diferencie tipologia (agrupar famílias de objetos) de morfologia (descrever o comportamento interno de cada objeto).
- Os controles precisam alterar a forma audível, não apenas a representação visual.
- Identifique estes sons como síntese original. Não os apresente como gravações de animais, tambores acústicos específicos ou samples documentais.

A edição francesa foi publicada pelo Seuil em 1966; a tradução inglesa da University of California Press saiu em 2017 e inclui capítulos sobre os quatro modos de escuta, redução ao objeto, tempo/duração, morfologia e tipologia. Para a redução acousmática, consulte Brian Kane, *Sound Unseen* (Oxford, 2014). Fontes bibliográficas: BnF (`https://catalogue.bnf.fr/ark:/12148/cb33167299b`), UC Press (`https://www.ucpress.edu/books/treatise-on-musical-objects/hardcover`) e Oxford Academic (`https://academic.oup.com/book/4854/chapter-abstract/147190394`).

### 3. Arquitetura exigida

Criar:

- `src/drums.js` — síntese DSP pura e presets de fábrica.
- `tests/drums.test.mjs` — testes determinísticos sem hardware de áudio.

Não substituir nem reescrever `src/audio.js` nesta tarefa. O módulo deve retornar buffers mono (`Float32Array`) que a integração posterior possa agendar com `AudioContext` ou `AudioBufferSourceNode`.

Interface pública proposta (mantenha consistência e documente qualquer alteração):

```js
export const DRUM_VOICES = [...];
export const DRUM_PARAMETER_RANGES = {...};
export const DRUM_FACTORY_PRESETS = [...];
export function createDrumPiecePreset({ id, name, voice, parameters, description });
export function normalizeDrumParameters(voice, parameters = {});
export function renderDrumVoice(voice, {
  sampleRate = 44100,
  velocity = 1,
  seed = 1,
  parameters = {},
} = {}) -> Float32Array;
```

`createDrumPiecePreset` deve produzir um objeto aceito por `createPreset({ kind: 'drum-piece', ... })`, usando `payload: { voice, parameters, modelVersion }`. Não crie um segundo schema de preset paralelo.

### 4. Vozes mínimas

Implementar ao menos:

1. `kick` — corpo senoidal/ressonante e pitch sweep exponencial, com transient independente.
2. `snare` — modos inarmônicos + ruído filtrado e snap independente.
3. `closed-hat` — parciais inarmônicos e ruído metálico, decaimento curto.
4. `open-hat` — mesma família espectral, cauda controlada e choke group compartilhado com closed-hat.
5. `low-tom` e `high-tom` — corpo modal afinado e pitch envelope.
6. `clap` — rajadas transitórias com espaçamento e decaimento configuráveis.
7. `rim` — transiente curto e parciais de alta frequência.
8. `shaker` — ruído em pequenos eventos/rajadas.
9. `metal-percussion` — conjunto inarmônico/ressonador metálico.

A arquitetura deve permitir vários presets de cada voz, sobretudo kicks, snares e hi-hats. Inclua pelo menos três variações de fábrica para kick, três para snare e três para hi-hat, com diferenças mensuráveis nos envelopes e/ou distribuição espectral.

### 5. Controles independentes por peça

Cada voz precisa aceitar apenas os parâmetros relevantes, normalizados dentro de ranges documentados. O modelo base deve suportar:

- `pitch` / frequência fundamental;
- `pitchSweep` e `sweepTime`;
- `decay`;
- `transient`;
- `noise` e `noiseColor`;
- `body`;
- `tone`;
- `saturation`;
- `velocityResponse`;
- parâmetros específicos como `modalMix`, `metallicity`, `burstCount`, `burstSpacing` e `chokeGroup` quando aplicável.

Não aceite NaN, Infinity, valor negativo fora do domínio, sample rate inválido, velocity fora de 0–1 ou arrays de duração absurda. Decida entre clamp e erro por parâmetro, documentando o motivo e testando o comportamento. O áudio final nunca pode conter NaN/Infinity.

### 6. Requisitos DSP

- PRNG determinístico com seed explícita para todo componente de ruído.
- Kick: sweep de frequência estável sem `exponentialRampToValueAtTime(0)`; o motor offline pode calcular frequência instantânea por amostra.
- Snare: combinar ruído filtrado com modos inarmônicos amortecidos; snap deve ser controlável e não dominar em todos os presets.
- Hi-hat: soma de parciais inarmônicos + ruído metálico filtrado; closed/open têm espectro de família semelhante, envelopes claramente distintos e mesmo choke group.
- Toms: pitch drop e corpo/modalidade ajustáveis.
- Clap: múltiplos microtransientes determinísticos, sem depender de timers.
- Saturação limitada e sem clipping numérico não controlado.
- Normalização de pico configurável ou um headroom fixo documentado; não aplicar limiter master aqui.
- A duração calculada deve acompanhar parâmetros do envelope; evitar buffers enormes por valores extremos.

### 7. Testes TDD obrigatórios

Escreva cada teste antes do código de produção e execute para observar a falha correta. Cubra pelo menos:

- todos os tipos são reconhecidos e rejeitam tipos inexistentes;
- defaults ficam dentro dos ranges e cada parâmetro altera o resultado sonoro;
- nenhum sample não-finito em nenhuma voz;
- tamanho/duração varia de acordo com decay/open-vs-closed;
- mesma voz + parâmetros + seed gera buffer idêntico;
- seeds diferentes alteram apenas a parte estocástica esperada;
- kick tem sweep de pitch detectável na evolução da frequência/energia;
- snare contém componente ruidoso e modos ressonantes;
- closed/open hat compartilham choke group, mas têm energia/cauda distintas;
- variações factory de kick/snare/hat são mensuravelmente distintas;
- velocity response respeita a faixa e não muda a identidade tímbrica por completo;
- amostras em 22.05, 44.1 e 48 kHz mantêm duração aproximada e estabilidade;
- `createDrumPiecePreset` gera payload compatível com `createPreset` e a biblioteca já existente.

Use métricas robustas e reproduzíveis: duração, RMS por janela, centroid aproximado, energia em bandas, zero-crossing rate e envelope por janelas. Não tente “testar qualidade” com assert de forma de onda visual subjetiva; crie critérios comparativos objetivos entre presets.

### 8. Não fazer nesta tarefa

- Não ligar bateria diretamente a `setInterval` ou ao DOM.
- Não alterar swing, scheduler, latência ou agendamento de passos.
- Não montar kit por pista ainda; o tipo `kit` será usado quando houver composição de kit e scheduler (tarefas seguintes).
- Não gerar músicas inteiras no Suno como se fossem samples one-shot.
- Não usar Sounds do Suno como dependência. A conta disponível está no plano Free e esse recurso exige Pro; sintetize aqui. Samples gravados/importados poderão ser usados futuramente como fonte opcional, sem tornar a aplicação dependente deles.

### 9. Critérios de aceite

- `src/drums.js` e `tests/drums.test.mjs` criados.
- Pelo menos nove vozes, e nove ou mais presets de fábrica cobrindo diferentes kicks, snares e hi-hats.
- Parâmetros de cada peça funcionais e testados.
- Buffer estável, determinístico, limitado e sem valores inválidos.
- Presets de peça passam pelo schema `src/presets.js` e podem ser salvos/exportados pela biblioteca já existente.
- `npm test`, `npm run check` e self-review completa aprovados.
- Registrar arquivos, testes RED/GREEN, resultado da suíte inteira, commit e estado da publicação em `AUDITORIA.md` e changelog.

### 10. Entrega

Não marque a tarefa como concluída só porque os arquivos existem ou porque a UI mostra controles. Demonstre as diferenças com métricas de áudio, liste os presets de fábrica, registre exatamente o que foi testado e mantenha explícito o que ainda falta: integração ao scheduler, choke de execução, edição/preview de kits, dez vozes bioacústicas, BioPunkPrei, Dragon Fly, efeitos, limiter, gravação granular e padrões rítmicos documentados.


---

## Registro de execução (2026-12-17)

Tarefas 2.2A e 2.2B concluídas localmente: `src/drums.js`, `tests/drums.test.mjs`, 10 vozes, 18 presets de fábrica e adaptador `createDrumPiecePreset`. Suíte completa: 67/67; syntax check: aprovado. O prompt foi mantido como especificação histórica; a próxima execução deve seguir `docs/INSECTARIUM_ETAPA2_ROADMAP.md`, iniciando pela tarefa 2.3 (editor/preview) e 2.4 (kits/choke/scheduler). Não considerar esta tarefa como publicação nem como integração ao sequenciador.
