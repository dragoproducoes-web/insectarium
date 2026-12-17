# PROMPT — INSECTARIUM / ETAPA 2, TAREFA 2
## Motor de síntese de bateria por peça (TDD obrigatório)

### Estado da base
- JavaScript ES modules + Web Audio API.
- Scheduler atual em `src/audio.js`; modelo de pista/sessão em `src/core.js`.
- Presets em `src/presets.js`, schema v1: `instrument`, `drum-piece`, `kit`, `track`, `session`.
- IndexedDB v2 contém object store `presets`.
- Última suíte da tarefa anterior: 44/44 testes; syntax check aprovado.
- Nesta tarefa, não substituir nem alterar o scheduler. Integração e choke em tempo de execução pertencem à tarefa 4.

### Objetivo
Criar síntese determinística por peça, sem depender de samples externos ou geração de músicas por IA. Os objetos devem soar distintos e editáveis, com envelopes, conteúdo espectral e transientes controláveis.

### Referencial Schaeffer
Usar *Traité des objets musicaux* (1966) metodologicamente: separar o som ouvido da suposição de sua fonte. Distinguir massa espectral, ataque, duração, variação interna, granulação, transientes e modulação. A tipologia agrupa famílias; a morfologia descreve cada objeto. São sons sintetizados, não gravações de insetos nem documentação de instrumentos acústicos.

Referências:
- BnF (edição Seuil, 1966): https://catalogue.bnf.fr/ark:/12148/cb33167299b
- UC Press (tradução de 2017; índice sobre escuta, redução, morfologia e tipologia): https://www.ucpress.edu/books/treatise-on-musical-objects/hardcover
- Brian Kane, *Sound Unseen*, Oxford, 2014: https://academic.oup.com/book/4854/chapter-abstract/147190394

### Arquitetura
Criar `src/drums.js` e `tests/drums.test.mjs`. O módulo deve ser DSP puro, sem Web Audio nodes nem timers, retornando `Float32Array` mono. Interface proposta:

```js
export const DRUM_VOICES = [...];
export const DRUM_PARAMETER_RANGES = {...};
export const DRUM_FACTORY_PRESETS = [...];
export function normalizeDrumParameters(voice, parameters = {});
export function createDrumPiecePreset({ id, name, voice, parameters, description });
export function renderDrumVoice(voice, {
  sampleRate = 44100, velocity = 1, seed = 1, parameters = {},
} = {});
```

O preset deve usar o schema existente: `createPreset({ kind: 'drum-piece', payload: { voice, parameters, modelVersion } })`. Não criar schema concorrente.

### Vozes mínimas
- Kick: corpo senoidal/modal, pitch sweep exponencial e transient independente.
- Snare: ruído filtrado, modos inarmônicos e snap.
- Closed hat / open hat: parciais inarmônicos + ruído metálico, envelopes distintos e choke group em comum.
- Low tom, high tom, clap, rim, shaker e metal percussion.
- Pelo menos três presets factory diferentes de kick, três de snare e três de hi-hat.

### Parâmetros
Suportar pitch/frequência, pitchSweep, sweepTime, decay, transient, noise/noiseColor, body, tone, saturation, velocityResponse e parâmetros específicos (modalMix, metallicity, burstCount, burstSpacing, chokeGroup). Definir ranges, clamp/erro, duração máxima e headroom. Não aceitar NaN, Infinity, sample rate inválido ou buffers sem limite.

### Regras DSP
- PRNG determinístico com seed.
- Kick com variação de frequência por amostra.
- Snare combina massa ruidosa e modos amortecidos.
- Hat aberto/fechado partilham grupo de choke e diferem claramente na cauda.
- Clap usa rajadas transitórias, sem timers.
- Saturação limitada; saída finita; sem limiter master nesta tarefa.
- Nenhuma integração com scheduler e nenhum disparo via setInterval.

### TDD e aceite
Testar tipos válidos/inválidos; ranges; parâmetro que muda o som; samples sempre finitos; determinismo por seed; diferenciação de seeds; pitch sweep do kick; componentes ruidoso/modal da snare; choke metadata e diferença de envelope do hat; variações factory mensuravelmente distintas; resposta a velocity; sample rates 22.05/44.1/48 kHz; compatibilidade com `createPreset`; duração e pico limitados.

Executar cada ciclo RED → GREEN; depois `npm test`, `npm run check` e self-review. Registrar arquivos, RED/GREEN, suíte, commit e estado de publicação em AUDITORIA e changelog.

### Não marcar como concluído
A existência do arquivo ou de controles visuais não basta. Entregar métricas de áudio reproduzíveis e presets concretos. Manter pendentes: integração com scheduler, dez vozes bioacústicas, BioPunkPrei, Dragon Fly, FX por pista/master, limiter, gravação direta no granular, biblioteca ampliada e ritmo cultural documentado.

### Suno
Não chamar Sounds como dependência: a conta disponível está no plano Free e o gerador de sons curtos exige Pro. Não gerar músicas inteiras e recortá-las como one-shots. Use síntese própria e, futuramente, gravações de campo importadas pelo usuário.