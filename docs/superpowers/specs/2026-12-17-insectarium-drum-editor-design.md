# INSECTARIUM — Etapa 2.3: editor de bateria e audition

## Intenção
Transformar o DSP de dez vozes e os 18 descritores de fábrica em uma área musical utilizável: escolher uma família/peça, editar seus parâmetros reais, ouvir isoladamente, comparar A/B e guardar/reutilizar o resultado pela biblioteca versionada existente.

## Objetivos
- Editor por voz com todos os parâmetros efetivamente suportados por `DRUM_PARAMETER_RANGES`.
- Browser de presets de fábrica e presets locais `drum-piece`, agrupados por família.
- Preview isolado com `AudioContext` próprio, `AudioBufferSourceNode` e cancelamento explícito/automático.
- A/B com snapshots independentes e reset para defaults DSP.
- Save, Apply (carregar no estado de edição, sem alterar a sessão), Duplicate, Import e Export pelo schema v1 e IndexedDB já existentes.
- Estados de erro/loading/preview e layout responsivo desktop/mobile horizontal.

## Não objetivos
- Não integrar peças ao sequenciador nem alterar `src/audio.js`, swing, transport, duração de compasso ou playhead.
- Não compor kits nem implementar choke real (Tarefa 2.4).
- Não apresentar síntese como sample acústico ou gravação real.

## Abordagens consideradas
1. **Editor isolado e módulo de domínio dedicado (escolhida):** UI chama um modelo de edição puro e um preview Web Audio separado. Menor risco de interferência com a sessão e mais fácil de testar.
2. Reaproveitar os controles do editor de voz existente: mistura parâmetros incompatíveis e acopla a bateria aos engines tonais/granulares; rejeitada.
3. Integrar bateria diretamente ao sequenciador nesta etapa: antecipa a Tarefa 2.4 e viola o limite de escopo; rejeitada.

## Decisões de implementação
- `src/drum-editor.js` concentra operações puras do estado de edição e o controlador de preview com dependência de AudioContext injetável.
- `src/app.js` cria controles dinamicamente a partir dos ranges por voz; cada controle escreve no estado normalizado e interrompe preview anterior antes de nova audition.
- O preview renderiza o buffer DSP no sample rate do contexto dedicado, conecta source → gain → destination e usa `source.stop()`/`onended` para liberar recursos. Não usa timers de UI.
- O botão Apply apenas carrega o preset no editor de bateria. Não altera sessão, pistas ou sequenciador porque a composição de kit ainda pertence à Tarefa 2.4.
- A biblioteca existente mantém os mesmos tipos, schema e store. Apenas `drum-piece` aparece neste browser.
- Suno Sounds não é usado: a conta atual está em Free e a feature exige Pro. Nenhum áudio Suno será simulado ou rotulado como sample.

## Verificação
TDD RED/GREEN para estado, seleção, parâmetros, A/B, reset, preview, cancelamento e isolamento. Depois `npm test`, `npm run check`, revisão manual do diff e pacote Windows atualizado. Sem publicar Pages nesta etapa.
