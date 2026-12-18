# INSECTARIUM — Etapa 2: rastro de implementação

Atualizado em 2026-12-17. Este arquivo é a fonte de verdade do estado das subdivisões; não remover tarefas ainda abertas.

| Etapa | Entrega | Estado |
|---|---|---|
| 2.1 | Biblioteca versionada de presets (`instrument`, `drum-piece`, `kit`, `track`, `session`), migração, IndexedDB v2, import/export e UI | Concluída localmente; 44/44 testes no fechamento da etapa |
| 2.2A | Núcleo DSP puro: dez vozes de bateria/percussão determinísticas | Concluída localmente; 10 vozes; testes RED/GREEN |
| 2.2B | Catálogo de fábrica, diferenças medidas e compatibilidade com preset `drum-piece` | Concluída localmente; 18 presets; 67/67 testes no fechamento da etapa |
| 2.3 | Editor por peça, browser de presets, A/B e preview isolado | Concluída localmente; 86/86 testes; browser/device smoke pendente |
| 2.4 | Composição de kits, choke groups em tempo real e integração ao scheduler | Código integrado ao source tree main e Pages publicado na 2.8; 10 slots, 3 kits factory, 120/120 testes históricos; browser/device smoke pendente |
| 2.5 | Dez objetos bioacústicos sintetizados, editor, preview e documentação | Código integrado ao source tree main e Pages publicado na 2.8; 138/138 testes históricos, 10 WAVs e audition renderizados; browser/device smoke pendente |
| 2.6 | Bancos autorais BioPunkPrei e Dragon Fly | Código integrado ao source tree main e Pages publicado na 2.8; 17 patches, 4 macros por patch e audition renderizado; browser/device smoke pendente |
| 2.7 | EQ, compressor, reverb, delay por pista/master; limiter e peak meter | Integrada e publicada com a base 2.8; 183/183 testes + syntax check aprovados |
| 2.8 | Gravação de microfone diretamente no fluxo granular e gestão de takes | Mergeada/publicada; CI 187/187 + 5 testes Python + syntax check; teste físico pendente |
| 2.9 | Estudos rítmicos de tradições musicais com fontes e contexto | Mergeada e publicada no Pages; 195/195 testes, 5/5 Pages prep e syntax check aprovados; teste físico/auditivo pendente |
| 3.0 | Fontes synth/drum/bioacoustic no mesmo sequenciador; abas dos bancos; auditoria científica, Suno, regressões e package de audition | Implementada na branch de release; testes locais verdes; CI/merge/Pages e validação humana pendentes |

## Etapa 3.0 — integração de fontes ao sequenciador

A etapa 3.0 reutiliza o scheduler existente e acrescenta o descriptor de fonte por pista. Synth, peça de bateria e objeto bioacústico são disparados pela matriz principal, com o mesmo relógio e FX por pista. As abas BioPunkPrei e Dragon Fly identificam as famílias e permitem que ambas componham a mesma sessão. O Drum Kit Sequencer dedicado permanece preservado.

Estado detalhado, decisões, testes e checklist humano: `docs/INSECTARIUM_ETAPA3_0_UNIFIED_SEQUENCER.md`.

## Regras de continuidade

- Base aprovada anterior: biblioteca de presets no ZIP `INSECTARIUM_WINDOWS_ETAPA2_PRESETS.zip`.
- As etapas posteriores adicionaram tipos de preset sem alterar os envelopes antigos; a suíte integral final da 2.6 tem 156 testes.
- A integração do kit ao scheduler pertence à 2.4; o relógio-base, lookahead, swing e intervalo de polling permanecem inalterados.
- Cada etapa atualiza este arquivo, `AUDITORIA.md` e `CHANGELOG.md`, além de acrescentar testes.
- Uma tarefa só passa a “implementada localmente” depois de RED/GREEN observado, suíte integral, syntax check e revisão do diff.
- GitHub branch, pacote Windows e pacote Pages são artefatos distintos; não confundir arquivo anexado com publicação web ativa.
- Histórico: a 2.5 foi iniciada sobre o pacote local 2.4 e a 2.6 sobre o ZIP local 2.5. O bloqueio de sincronização foi resolvido em 17/12/2026: o Pages workflow run 71 publicou o source tree completo do repositório, incluindo os módulos das etapas 2.4–2.7; a etapa 2.8 foi integrada e publicada depois. O status local antigo não deve ser confundido com o estado atual do main.

## Etapa 2.2 — decisões técnicas

- `src/drums.js` é DSP puro: sem AudioContext, DOM, timer, scheduler ou dependência externa.
- Dez vozes: kick, snare, closed-hat, open-hat, low-tom, high-tom, clap, rim, shaker e metal-percussion.
- PRNG determinístico por seed; parâmetros finitos e normalizados por voz; `sampleRate` 8–192 kHz; duração máxima de 4 s; saída limitada a 0,88 de pico.
- Valores numéricos finitos fora do range são limitados ao range; tipo incorreto, `NaN`, `Infinity`, sample rate inválido, velocidade fora de 0–1 e seed inválida são rejeitados.
- `chokeGroup: "hihat"` é metadado comum dos dois hi-hats; o corte real de cauda foi implementado na etapa 2.4 com rampa de 8 ms e encerramento programado da fonte.
- 18 presets de fábrica: 3 kicks, 3 snares, 6 hi-hats e 6 vozes auxiliares. Os presets são descritores que passam por `createDrumPiecePreset` e schema v1 existente.
- `npm run render:drums` gera WAVs de audition para os 18 descritores. O render não se torna dependência do app em runtime.

## Referencial de escuta

A investigação de Pierre Schaeffer em *Traité des objets musicaux* (1966) serve como método para descrever objetos pelo que se escuta: massa, perfil temporal, ataque, duração, variação interna e morfologia. Os nomes das vozes indicam função tímbrica, não proveniência de gravação. O motor gera síntese original, não samples zoológicos ou gravações acústicas.


## Etapa 2.3 — editor de bateria e audition (17/12/2026)

**IMPLEMENTADA NO PACOTE WINDOWS LOCAL; NÃO PUBLICADA NO PAGES**

- `src/drum-editor.js`: estado de edição puro, famílias, seleção de voz/preset, normalização, snapshots A/B, reset e adaptador para schema `drum-piece`; `DrumPreview` usa `AudioContext` dedicado e encerra/desconecta fontes explicitamente.
- `index.html`, `src/app.js`, `styles.css`: painel DRUM PIECE LAB, browser por família/voz, controles gerados a partir dos ranges DSP, preview/stop, A/B, reset, save/apply/duplicate/import/export.
- APPLY carrega no editor, sem escrever na sessão: composição de kits e disparo pelo sequenciador pertencem à Tarefa 2.4.
- `sw.js`: cache v2 inclui `drums.js` e `drum-editor.js`, evitando shell offline incompleto.
- TDD: 10 testes do editor RED/GREEN; 2 testes do app shell RED/GREEN. A suíte completa atual tem 86 testes.
- Limite de verificação: Chromium headless travou neste ambiente antes de renderizar DOM; não houve smoke visual nem teste físico Windows/iPhone.

Verificação adicional após revisão:
- `npm test`: 86/86 aprovados (inclui store round-trip, integridade dos alvos da UI, app-shell PWA, duplicação e corrida de audition).
- `npm run check`: inclui `src/drum-editor.js` e `sw.js`, sem erros.
- Tentativa de smoke Chromium headless: timeout do processo antes de produzir DOM; não contabilizada como teste de navegador.


## Etapa 2.4 — composição de kits, choke e scheduler (17/12/2026)

**CÓDIGO INTEGRADO AO MAIN E PAGES PUBLICADO NO WORKFLOW RUN 71; TESTE FÍSICO PENDENTE**

- `src/drum-kit.js`: dez slots fixos e independentes; parâmetros DSP por voz; padrões alinhados ao número de passos da métrica; level, pan e choke group por slot; validação estrita; migração de sessões antigas; adaptadores de preset `kit`; atribuição de peça sem sobrescrever padrão/mix/choke.
- `src/drum-audio.js`: renderização antecipada para `AudioBuffer`, cache LRU limitado por voz/parâmetros/sample rate, `AudioBufferSourceNode.start(when)` no tempo absoluto do contexto, level/pan e registry de choke groups.
- `src/audio.js`: o `#scheduleStep(step, when)` dispara as peças com o mesmo `when` das pistas tonais. O `#scheduleAhead`, lookahead de 130 ms, polling de 20 ms, `stepDurationSeconds` e swing não foram reescritos. STOP encerra as fontes de bateria.
- `index.html`, `src/app.js`, `styles.css`: matriz separada de dez peças, células por passo, seleção de slot, level/pan/choke, ligação do Drum Piece Lab ao slot, três kits de fábrica (BioPulse 4/4, Ritual 7/8, Industrial Pulse 4/4), save/load/duplicate/import/export de kits. A biblioteca genérica também reconhece `kit`.
- `sw.js`: cache `insectarium-iphone-v3` inclui `drum-kit.js` e `drum-audio.js`.
- TDD RED/GREEN: modelo, validação, migração, atribuição de timbre, buffer cache, agendamento, choke, cleanup, dez vozes e UI. Suíte integral final: 120/120; `npm run check` e `git diff --check` aprovados.
- Integridade do HTML: 155 IDs, nenhum duplicado; 115 referências estáticas do app sem ID ausente. HTTP local 200 para o shell.
- Chromium headless tentou iniciar duas vezes e travou antes de produzir DOM; não é smoke test aprovado. Sem teste físico em Windows/iPhone.

### Referência da primeira versão LIVE

A primeira versão LIVE foi recuperada no arquivo original `INSECTARIUM_WINDOWS_RANDOMIZADOR_LIVE.zip` (SHA-256 `520c25adb558540ef6b44d5e8e25877ef13e7c5cfdb1efab31bfeac37b6827cd`). O randomizador contínuo segue preservado em `src/app.js` e `tests/live-randomizer.test.mjs`. A descrição do comportamento e os commits históricos estão em `docs/INSECTARIUM_LIVE_VERSION_REFERENCE.md`.

### Pesquisa técnica incorporada

- Sekiguchi e Samejima (2023), *Physical modeling and sound synthesis of the hi-hat*, Acoustical Science and Technology 44(5), 352–359, DOI `10.1250/ast.44.352`: modela os dois pratos e a colisão entre eles; dá suporte à articulação aberta/fechada e ao amortecimento por contato.
- *A new approach to the timbral representation of a nine-piece jazz drum set*, Resonancias: descreve o hi-hat como dois pratos opostos, com posições aberta/fechada e amortecimento dependente do contato.
- Schnell et al. (2015), *Of Time Engines and Masters*, Web Audio Conference: fundamenta a separação entre tempo lógico do Web Audio, posição musical e agendamento de sequências.
- W3C Web Audio API 1.1: `currentTime` é a linha temporal usada por `AudioBufferSourceNode.start(when)` e pela automação de parâmetros.

Referências: https://doi.org/10.1250/ast.44.352 · https://resonancias.uc.cl/n-36/a-new-approach-to-the-timbral-representation-of-a-nine-piece-jazz-drum-set-en/ · https://wac.ircam.fr/pdf/wac15_submission_19.pdf · https://www.w3.org/TR/webaudio/

### Ensaio Suno

Foram geradas duas referências instrumentais curtas no Suno v6-mini, em conta Free. Ambas resultaram em percussão de mão, sem hi-hat aberto/fechado identificável; por isso não foram incorporadas ao DSP, ao kit ou ao catálogo. Nenhum áudio externo foi disfarçado de sample original.

- Take A: https://suno.com/song/e5856059-5f92-4aaa-8861-9c096edbf8d9
- Take B: https://suno.com/song/9c0844c8-ee21-4016-906a-0348560a9e76

## Próximas etapas — sequência obrigatória

| Próxima | Entrega | Estado |
|---|---|---|
| 2.5 | Dez objetos bioacústicos sintetizados, com morfologia e documentação próprias | Concluída localmente; GitHub/Pages e browser/device smoke pendentes |
| 2.6 | Bancos autorais BioPunkPrei e Dragon Fly | Concluída localmente; GitHub/Pages e browser/device smoke pendentes |
| 2.7 | EQ, compressor, reverb e delay por pista/master; limiter e peak meter | Concluída localmente; 183/183 testes; syntax check e renders regressivos aprovados; browser/device pendentes |
| 2.8 | Gravação de microfone diretamente no fluxo granular, gestão de takes e confirmação de captura | Pendente |
| 2.9 | Estudos rítmicos de tradições musicais, com fontes primárias/acadêmicas e contexto cultural | Pendente |
| 2.10 | Consolidação de builds Windows/Web, auditoria total, smoke tests browser/device e publicação Pages | Pendente |

**Regra histórica de release:** a 2.5 foi iniciada no pacote local 2.4 verificado, e a 2.6 foi construída sobre o ZIP local 2.5 verificado. As etapas 2.4 e 2.5 ainda precisam ter seu source tree completo sincronizado e verificado no GitHub antes de merge/Pages. O status local das etapas 2.5/2.6 não implica publicação remota.


## Etapa 2.5 — Bioacoustic Object Lab (17/12/2026)

**CÓDIGO INTEGRADO AO MAIN E PAGES PUBLICADO NO WORKFLOW RUN 71; TESTE FÍSICO PENDENTE**

- `src/bioacoustics.js`: dez objetos procedurais com mecanismos distintos (duas interpretações de estridulação, tymbal, voo individual e coro, percussão em substrato, snap/click, tremulação, ar forçado e crepitação alar). O DSP é determinístico, puro, sem dependências de runtime; 8 parâmetros por objeto; sample rate 8–192 kHz; duração 0,08–4 s; teto de pico 0,88.
- `BioacousticPreview`: AudioContext dedicado, cancelamento durante `resume()` pendente, proteção contra previews concorrentes e limpeza de nós inclusive quando `source.start()` falha.
- `index.html`, `src/app.js`, `styles.css`: painel BIOACOUSTIC OBJECT LAB com seletor, descrição do mecanismo, controles gerados do schema, duração, preview/stop e export WAV 24-bit. Preview separado do sequenciador e do Drum Piece Lab.
- `scripts/render-bioacoustics.mjs`: 10 WAVs individuais, WAV de audition sequencial e manifesto com parâmetros, peak, RMS e zero-crossing rate.
- `sw.js`: cache v4 inclui `src/bioacoustics.js`.
- TDD RED/GREEN: módulo ausente; parâmetro sem efeito; falha de limpeza de fonte ao iniciar; cancelamento e concorrência. `npm test`: 138/138; `npm run check`: aprovado; `npm run render:bioacoustics`: 10 objetos renderizados.
- Bibliografia e limites: Low et al. (2021); Baker & Chesmore (2020); Riede & Balakrishnan (2025); Kyalo et al. (2025). Detalhes em `docs/INSECTARIUM_BIOACOUSTIC_OBJECTS.md`.
- Não foram usados samples de animais nem saída Suno. A conta Suno Free não expõe geração de Sounds; os 40 créditos de música não foram gastos em faixas inadequadas para este objetivo.
- Limites: sem browser smoke visual nem teste físico Windows/iPhone nesta etapa; GitHub Pages não atualizado.

### Próximas etapas — sequência obrigatória

| Etapa | Entrega | Estado |
|---|---|---|
| 2.6 | Bancos autorais BioPunkPrei e Dragon Fly, construídos a partir dos objetos, drums e futuras camadas | Integrada ao main e publicada no Pages via run 71; 17 patches, 4 macros por patch; browser/device smoke pendente |
| 2.7 | Cadeia de FX por pista/master, limiter e peak meter | Concluída localmente; browser/device smoke pendente |
| 2.8 | Captura de microfone diretamente no fluxo granular, takes e confirmação | Pendente |
| 2.9 | Estudos rítmicos documentados, com fontes primárias/acadêmicas e contexto cultural | Pendente |
| 2.10 | Auditoria total, builds Windows/Web, smoke browser/device e publicação | Pendente |

**Rastreio GitHub:** [Issue #4 — sincronização da Etapa 2.4](https://github.com/dragoproducoes-web/insectarium/issues/4) · [Issue #5 — Etapa 2.5](https://github.com/dragoproducoes-web/insectarium/issues/5) · [Issue #6 — Etapa 2.6](https://github.com/dragoproducoes-web/insectarium/issues/6).

**Bloqueio de release resolvido:** o source tree executável das etapas 2.4–2.7 foi sincronizado e publicado no Pages no workflow run 71. O run 71 confirmou a presença dos módulos e testes no artifact. A etapa 2.8 também foi mesclada/publicada posteriormente. A partir daqui, a 2.9 pode seguir seu próprio ciclo de PR/CI/deploy.


## Etapa 2.6 — BioPunkPrei / Dragon Fly Sound Banks (17/12/2026)

**CÓDIGO INTEGRADO AO MAIN E PAGES PUBLICADO NO WORKFLOW RUN 71; TESTE FÍSICO PENDENTE**

- `src/sound-banks.js`: 2 bancos autorais, 17 patches (9 + 8), três famílias de payload (`track`, `kit`, `bioacoustic`) e quatro macros mapeados por patch.
- `src/presets.js`: `bioacoustic` como novo tipo aditivo do schema v1; presets anteriores continuam válidos.
- `index.html`, `src/app.js`, `styles.css`: browser de bancos, metadados, macros, botão de carregamento explícito e roteamento seguro para pista, kit ou laboratório bioacústico. O kit Seven Cell aplica 7/8 ao ser carregado.
- `src/sound-bank-renderer.js`: renderer offline determinístico de audition; não altera o motor Web Audio.
- `scripts/render-sound-banks.mjs`: 17 WAVs individuais, dois WAVs de banco, WAV completo e manifest.
- `sw.js`: cache v5. `package.json`: syntax check e script `render:sound-banks`.
- Pesquisa histórica e acadêmica documentada em `docs/INSECTARIUM_SOUND_BANKS_2_6.md`, com separação explícita entre mecanismos observados, interpretações históricas e metáforas artísticas. O patch Mantid Friction cita estridulação documentada em Mantidae, sem afirmar fidelidade de espécie.
- Suno Sounds não estava disponível no plano Free; nenhum crédito de música foi gasto.
- Verificações de navegador e dispositivo não foram executadas; a publicação não foi atualizada.

**Bloqueio de release preservado:** o source tree completo das etapas 2.4 e 2.5 precisa ser sincronizado e conferido no GitHub antes de qualquer merge ou Pages deploy. O pacote 2.6 foi construído a partir do ZIP local 2.5 verificado, não de uma branch remota executável.

## Etapa 2.8 — Microphone Capture → Granular (17/12/2026)

**MERGEADA E PUBLICADA NO MAIN (17/12/2026); TESTE FÍSICO PENDENTE**

- Novo módulo src/mic-capture.js: captura de entrada de microfone via getUserMedia, sem monitoramento e sem roteamento pelo master; AudioWorklet com fallback ScriptProcessor; processamento do navegador (echo cancellation, noise suppression e auto gain) explicitamente desativado.
- Novo src/mic-recorder-worklet.js: captura estéreo em blocos PCM, transferência de buffers, limite de 180 s e flush do bloco final ao parar.
- Painel MICROPHONE → GRANULAR no editor: RECORD MIC, STOP & REVIEW, DISCARD CAPTURE; após a tomada, confirmação explícita para salvar apenas ou salvar e carregar como fonte granular.
- Takes de microfone entram na biblioteca local e podem ser carregados posteriormente em qualquer pista granular; WAV PCM 24-bit; nenhuma gravação é enviada a servidor.
- Captura independente do REC master; não inicia nem interrompe o transporte.
- Testes novos cobrem constraints sem processamento automático, junção estéreo, duplicação mono e ciclo de captura/cleanup. GitHub Actions run 78: 187/187 testes, syntax check e build aprovados; teste físico ainda pendente.

## Etapa 2.7 — Channel Strips e Master FX (17/12/2026)

**INTEGRADA AO SOURCE TREE PUBLICADO (2.8); TESTE FÍSICO PENDENTE**

- Channel strips independentes para cada pista tonal, drum bus (dez vozes) e master.
- EQ de sete estágios, compressor, reverb procedural convolutivo, delay livre/sincronizado ao BPM, limiter look-ahead linked-stereo e peak/RMS meter.
- Sessão schema v4 com migração v1–v3 e defaults flat/bypass; estado FX duplicado isoladamente.
- O caminho de gravação foi movido para a saída pós-master/límitador.
- PWA cache v7; sem dependências runtime novas.
- Documentação: `docs/INSECTARIUM_MIXER_FX_2_7.md` e prompt mestre `PROMPT_INSECTARIUM_ETAPA2_7_CHANNEL_STRIPS.md`.
- Verificações pendentes de fechamento: suíte completa e `npm run check` finais, renders regressivos, HTTP e auditoria final. Browser smoke Chromium expirou em 30 s; testes físicos Windows/iPhone não executados.

**Research boundary:** os módulos são DSP de Web Audio, não AU nativo. O peak meter é sample-peak/RMS, não true-peak. O fallback de limiter é um compressor de segurança, não brickwall.


## Etapa 2.9 — Documented Rhythm Studies (17/12/2026)

**MERGEADA E PUBLICADA NO PAGES (17/12/2026); TESTE FÍSICO/AUDITIVO PENDENTE**

- Cinco estudos: Agbadza Ewe (linha-guia de 12 pulsos), son clave 3–2 e 2–3, ponto fixo analítico do partido-alto e tīntāl de 16 mātrā.
- Cada item contém contexto, guia de escuta, grade de estudo, limites explícitos da adaptação e fontes acadêmicas/primárias com links.
- LOAD INTO DRUM KIT substitui os padrões de bateria com confirmação, adapta a grade ao ciclo completo e preserva BPM, parâmetros/timbres, níveis, pan e pistas de síntese.
- O relógio de áudio, scheduler, lookahead e swing permanecem inalterados.
- Testes adicionados antes da implementação para catálogo, fórmulas, ciclos, bols, validação e preservação da sessão. Ver docs/INSECTARIUM_RHYTHM_STUDIES_2_9.md.
