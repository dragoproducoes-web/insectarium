# Auditoria — INSECTARIUM 3

Data: 17/12/2026

## Etapa 3.0 — fontes unificadas e sequenciador (17/12/2026)

- Implementação na branch `feat/insectarium-stage-3-0-unified-bank-sequencer`: pistas synth, drum e bioacoustic compartilham matriz, transporte, relógio de áudio e channel strips por pista.
- BioPunkPrei e Dragon Fly ganharam abas de família com identidades cromáticas distintas; ambos os bancos podem coexistir na mesma sessão. As fontes de bateria e bioacústica podem ser atribuídas individualmente a uma pista. O kit dedicado de dez slots foi preservado.
- Correções de regressão: criação de FX strips para sessões carregadas antes do primeiro gesto do AudioContext; validação do AudioNode de destino; STOP e cleanup de novas fontes; cache bioacústico limitado.
- Verificação local final: 210/210 testes Node, `npm run check`, 5/5 testes Python Pages. Renderizadores: 18 vozes de bateria, 10 objetos e 17 patches de bancos.
- Auditoria Suno: duas faixas de estudo existentes não comprovaram 7/8; a conta conectada Free não oferece Sounds. Nenhum crédito foi gasto e nenhuma faixa foi promovida indevidamente a referência validada.
- Limites científicos: objetos são abstrações procedurais, não gravações ou identificação taxonômica; Ewe standard pattern não é exclusivo de Agbadza; partido-alto e tīntāl têm suas reduções/representações explicitadas.
- Estado: PR #13 mergeada em 17/12/2026 (commit `2642f44c72e2e54c3e41eed98f7e04660c386283`). GitHub Actions run `50183809107` confirmou build completo, testes e artifact Pages; workflow `pages build and deployment` run `50183807163` concluiu com sucesso o deploy. A validação humana/auditiva e testes físicos Windows/iPhone/Safari continuam pendentes.

Consulte `docs/INSECTARIUM_ETAPA3_0_UNIFIED_SEQUENCER.md` e `docs/PROMPT_MESTRE_INSECTARIUM_3_0_RELEASE.md`.

## Estado de integração e publicação — atualização final do dia

- O source tree completo das etapas 2.4, 2.5, 2.6 e 2.7 foi enviado ao repositório `dragoproducoes-web/insectarium` no commit `5abfda333966b42d83371e7a740d9a2f709b7a04`.
- A execução 67 do workflow **Publish INSECTARIUM** concluiu `build` e `deploy`, mas a inspeção do log/artifact mostrou que publicou o ZIP legado `INSECTARIUM_PAGES.zip`, não a árvore completa 2.7.
- O workflow foi corrigido no commit `f4cefb979093d4e254b2e41eef8384f289911431`: agora copia a árvore do repositório, exige os módulos de mixer/limiter e executa `npm test` e `npm run check` sobre o próprio artefato de publicação.
- A execução 71 concluiu os jobs `build` e `deploy` com sucesso. O build executou `npm test` (183 aprovados, zero falhas) e `npm run check`; o artifact inclui `src/mixer-fx.js`, `src/mixer-fx-audio.js`, `src/mixer-fx-ui.js`, `src/limiter-worklet.js` e `src/peak-meter.js`. A publicação integral da árvore 2.7 está confirmada.
- URL do site: https://dragoproducoes-web.github.io/insectarium/. Teste auditivo humano, compatibilidade física em Windows/iPhone e inspeção visual independente continuam pendentes.
- As anotações abaixo que descrevem sincronização pendente são registros históricos. A sincronização do código foi concluída; a validação do deploy integral permanece pendente conforme o estado acima.

## Recursos entregues

- Randomizador individual em cada controle de pista e randomização completa da pista.
- Adicionar, duplicar e remover pistas; até 32 simultâneas.
- Métrica com numerador 1–16 e denominador 2, 4, 8 ou 16. Matriz, playhead e scheduler usam o comprimento calculado do compasso.
- Modo tonal e atonal independente por pista.
- Catálogo de 69 coleções de alturas, com campos harmônicos tradicionais, modos das menores harmônica e melódica, escalas simétricas, japonesas, thaats indianos, coleções raga-derived, maqamat aproximados em 24-EDO e aproximações de Slendro/Pelog.
- Serialismo dodecafônico com série de 12 classes sem repetição e formas P/I/R/RI.
- Análise de conjuntos: forma normal, forma prima, vetor intervalar, transposição e inversão.
- Alturas por passo integradas aos osciladores e ao motor granular; valores fracionários 24-EDO são convertidos em frequências contínuas.
- Migração de padrões antigos para schema v3.

## Verificação local

- npm test (versão-base antes dos presets): 29/29 aprovados.
- npm test (após Etapa 2 / Tarefa 1): 44/44 aprovados.
- npm run check: todos os módulos, incluindo `src/presets.js`, aprovados em `node --check`.
- Testes de preparação GitHub Pages: 5/5 aprovados.
- Arquivo INSECTARIUM_PAGES.zip preparado localmente e validado: faixa de oitavas visível em atonal, raiz tonal ignorada no atonal, acentuação de compassos compostos e análise de conjuntos dependente do modo.

## Limites conceituais

- Maqamat em 24-EDO são aproximações pedagógicas; maqam envolve afinação situada, ajnas e caminhos melódicos.
- Ragas não são reduzidos a escalas: os itens catalogados são inventários de alturas, sem pakad, chalan, vadi/samvadi ou gamaka.
- Slendro/Pelog são aproximações em 12-TET, não simulações de afinações de gamelão.
- Modalismo atonal é operacionalizado como coleção sem centro funcional; não pretende representar toda a história da música atonal.

## Referências

Consulte docs/INSECTARIUM_PROMPT_MESTRE_MOTOR_MUSICAL.md para bibliografia acadêmica, decisões de nomenclatura e especificação completa.

## Randomizador em tempo real

- Cada controle possui um alternador LIVE independente, além do sorteio pontual existente.
- LIVE ALL ativa/desativa a randomização contínua de todos os parâmetros da pista selecionada.
- Intervalos disponíveis: 100 ms, 250 ms, 500 ms e 1 s.
- Os botões indicam visualmente o estado ativo e expõem aria-pressed.
- O sorteio altera o modelo da pista (incluindo sequência de alturas), não apenas os valores visuais; o sequenciador consome os novos valores nas próximas articulações.


## Expansão sonora — Etapa 2 / Tarefa 1: presets versionados (17/12/2026)

**IMPLEMENTADO LOCALMENTE**

Arquivos alterados:
- `src/presets.js` — schema v1 para `instrument`, `drum-piece`, `kit`, `track` e `session`; validação de nomes/IDs/tipos/ranges; normalização; migração; round-trip JSON; clone isolado; detecção de colisões; sobrescrita transacional em coleção.
- `src/storage.js` — IndexedDB v2, novo object store `presets` e CRUD; fallback em memória com isolamento de cópias.
- `src/app.js`, `index.html`, `styles.css` — painel de presets, save/apply/duplicate/import/export e confirmação de sobrescrita.
- `tests/presets.test.mjs`, `tests/storage.test.mjs` — testes de schema, migração, range, conflito, isolamento e persistência.
- `package.json` — syntax check inclui `src/presets.js`.

Verificação atual:
- `npm test`: 44/44 aprovados.
- `npm run check`: saída sem erros.
- `node --check src/presets.js`: saída sem erros.
- RED observado: módulo ausente inicialmente; métodos de storage ausentes inicialmente; testes adicionais falharam para schema futuro e IDs duplicados antes da correção.
- Smoke test via Chromium headless não foi concluído: o processo travou na inicialização do navegador do ambiente.
- Não foi realizado teste físico em Windows, iPhone ou iOS Safari nesta sessão.
- Esta distribuição local e a branch remota de feature não equivalem a publicação nova no GitHub Pages.

Pendências globais após a Tarefa 1:
- Tarefa 2: síntese de bateria por peça — prompt executável em `PROMPT_INSECTARIUM_ETAPA2_TAREFA2_BATERIA.md`.
- Tarefa 3: dez ou mais vozes bioacústicas distintas.
- Tarefa 4: integração com scheduler/lookahead, swing zero exato e choke groups.
- Tarefa 5: BioPunkPrei e Dragon Fly.
- Tarefa 6: EQ, compressor, reverb/delay e limiter master.
- Tarefa 7: gravação direta no granular com preview/confirm/discard.
- Tarefa 8: biblioteca ampliada de gravações e compatibilidade de armazenamento.
- Tarefa 9: padrão rítmico documentado a partir de fonte acadêmica ou primária.
- Tarefa 10: auditoria final, build web e Windows, smoke, revisão, release e estado exato de validação por dispositivo.


## Expansão sonora — Etapa 2 / Tarefas 2.2A e 2.2B: motor DSP de bateria (17/12/2026)

**IMPLEMENTADO LOCALMENTE — MOTOR OFFLINE; NÃO INTEGRADO AO SEQUENCIADOR**

Arquivos criados/alterados:
- `src/drums.js` — 10 vozes, PRNG por seed, parâmetros e ranges por voz, render mono `Float32Array`, sample rate 8–192 kHz, buffer limitado a 4 s e teto de saída 0,88.
- `tests/drums.test.mjs` — reconhecimento, normalização, validação, determinismo, seeds, pitch sweep, ruído/modal, cauda dos hi-hats, burst, sample rates, limite de buffer, todos os parâmetros numéricos, presets e métricas.
- `scripts/render-drums.mjs` — exportação dos 18 presets para WAV individual, audition sequencial e manifest de métricas.
- `docs/DRUM_FACTORY_PRESETS.md`, `docs/INSECTARIUM_ETAPA2_ROADMAP.md`, plano Superpowers, README, changelog e pacote local.

Vozes: kick, snare, closed-hat, open-hat, low-tom, high-tom, clap, rim, shaker e metal-percussion.

Presets de fábrica: 3 kicks, 3 snares, 3 closed hats, 3 open hats e 6 vozes auxiliares (18 no total). Os dois hi-hats usam `chokeGroup: "hihat"`; o corte em execução permanece pendente da etapa 2.4.

Política de entradas: números finitos são limitados ao range por voz; valores não numéricos/não finitos, sample rate inválido, velocity fora de 0–1 e seed não inteiro seguro são rejeitados. O DSP não acessa AudioContext, DOM, timers ou scheduler.

Verificação da etapa 2.2:
- RED observado antes do código: `ERR_MODULE_NOT_FOUND` para `src/drums.js`.
- RED adicional revelou parâmetros expostos sem efeito (`shaker.pitch`, `low-tom.tone`); ambos foram conectados ao sinal e testes abrangentes foram adicionados.
- `npm test`: 67/67 aprovados (inclui os 44 testes herdados da tarefa 2.1).
- `npm run check`: todos os módulos e o script offline aprovados por `node --check`.
- `npm run render:drums`: 18 WAVs individuais + 1 WAV de audition; validado como RIFF/PCM estéreo 24-bit/44.1 kHz, duração total aproximada de 11,845 s.
- Não foi realizado smoke test em browser nem teste físico Windows/iPhone. Nenhum som foi gerado pelo Suno: a conta está em Free e a ferramenta Sounds exige Pro.
- Nenhum arquivo `src/audio.js`, scheduler, swing ou transport foi alterado.

Limites registrados ao fechar a Tarefa 2.2: os objetos foram testados por métricas de sinal e síntese determinística, não por teste auditivo humano naquela etapa. A Tarefa 2.3 adicionou editor/preview; permanecem kits, choke em tempo real, vozes bioacústicas, bancos BioPunkPrei/Dragon Fly, FX, limiter, gravação granular, world rhythms e publicação final.


## Expansão sonora — Etapa 2 / Tarefa 2.3: editor de bateria (17/12/2026)

**IMPLEMENTADA NO PACOTE LOCAL — NÃO PUBLICADA NO GITHUB PAGES**

- `src/drum-editor.js` mantém estado de edição separado da sessão e do sequenciador; organiza dez vozes em cinco famílias; seleciona presets factory/locais; normaliza parâmetros; captura/restaura A/B; reseta para defaults DSP; gera preset `drum-piece` versionado.
- `DrumPreview` cria um `AudioContext` próprio, renderiza o DSP no sample rate do contexto, inicia pelo relógio de áudio, interrompe a fonte anterior e desconecta nós ao terminar/cancelar.
- O painel `DRUM PIECE LAB` expõe todos os ranges por voz, browser factory/local, preview/stop, A/B, reset e operações de biblioteca. APPLY carrega no editor e deliberadamente não altera a sessão enquanto kits não forem implementados na Tarefa 2.4.
- Service worker atualizado para cache `insectarium-iphone-v2`, incluindo `src/drums.js` e `src/drum-editor.js`.
- TDD observado: teste de modelo/preview falhou por módulo ausente, depois 10/10 passou; teste de cache falhou por versão e módulos ausentes, depois 2/2 passou.
- Verificação final desta etapa: `npm test` 86/86; `npm run check` sem erros.
- Chromium headless não concluiu inicialização/renderização neste ambiente (timeout); sem browser smoke, sem teste físico em Windows/iPhone e sem publicação Pages.


## Expansão sonora — Etapa 2.4: kits, choke e scheduler (17/12/2026)

**CONCLUÍDA NO PACOTE LOCAL — CÓDIGO AINDA NÃO SINCRONIZADO COM A BRANCH REMOTA NESTE FECHAMENTO**

- `src/drum-kit.js`: dez slots fixos; padrões por passo/métrica; level, pan e chokeGroup por peça; validação e migração de sessões antigas; presets `kit` versionados; atribuição de peça preservando padrão e mixer.
- `src/drum-audio.js`: AudioBuffers renderizados antecipadamente e cache LRU; agendamento no `AudioContext.currentTime`; choke por grupo com rampa de 8 ms e stop programado em 10 ms; cleanup de fontes e grupos.
- `src/audio.js`: integração em `#scheduleStep(step, when)` usando o mesmo tempo dos instrumentos existentes. Não houve alteração de `#scheduleAhead`, lookahead 130 ms, polling 20 ms, cálculo de swing ou `stepDurationSeconds`.
- UI: matriz de dez linhas, células de passos, seleção de peça, level, pan, choke group, ligação com Drum Piece Lab, três kits factory e fluxo de save/load/duplicate/import/export de kits.
- PWA: cache v3 inclui os dois novos módulos.
- RED/GREEN observado em modelo, migração, preset, agendamento, cache, choke, stop, dez vozes e interface. `npm test`: 120/120; `npm run check`: aprovado; `git diff --check`: limpo.
- HTML: 155 IDs sem duplicação; 115 referências estáticas de ID do app sem ausências. Servidor HTTP local responde 200.
- Chromium headless tentou iniciar duas vezes, mas travou antes de renderizar DOM; não contabilizado como browser smoke. Sem teste físico Windows/iPhone. GitHub Pages não publicado.

Pesquisa usada: Sekiguchi & Samejima (2023), *Physical modeling and sound synthesis of the hi-hat*, DOI 10.1250/ast.44.352; Schnell et al. (2015), *Of Time Engines and Masters* (WAC); W3C Web Audio API 1.1. Referências completas em `docs/INSECTARIUM_ETAPA2_ROADMAP.md`.

Suno Free: duas referências curtas geradas; ambas retornaram percussão de mão sem hi-hat aberto/fechado identificável. Não foram incorporadas como samples nem assets.


## Etapa 2.5 — Bioacoustic Object Lab (17/12/2026)

**CONCLUÍDA NO PACOTE WINDOWS LOCAL — NÃO PUBLICADA NO PAGES**

- `src/bioacoustics.js`: dez renderizadores por mecanismo com DSP determinístico e primitivos compartilhados; parâmetros específicos, sample rate 8–192 kHz, duração 0,08–4 s, validação de seed/inputs e teto de pico 0,88.
- `BioacousticPreview`: AudioContext isolado, cancelamento durante `resume()` pendente, substituição de preview concorrente e desconexão de nós mesmo quando `source.start()` falha.
- UI: seletor de objeto, descrição do mecanismo, oito controles gerados a partir do schema DSP, duração, preview/stop e export WAV. Não integra scheduler nem altera bateria/LIVE/transporte.
- `scripts/render-bioacoustics.mjs`: dez WAVs, audition sequencial e manifesto com métricas de sinal.
- Bibliografia: Low et al. (2021), Baker & Chesmore (2020), Riede & Balakrishnan (2025), Kyalo et al. (2025). Limites de fidelidade documentados em `docs/INSECTARIUM_BIOACOUSTIC_OBJECTS.md`.
- TDD: módulo ausente RED; teste de parâmetro sem efeito RED; limpeza de source start RED; preview concorrente e cancelamento cobertos.
- Verificação final: `npm test` 138/138; `npm run check` aprovado (inclui `src/bioacoustics.js` e script offline); `npm run render:bioacoustics` renderizou 10 WAVs + audition + manifesto.
- Não houve browser smoke visual nem teste físico Windows/iPhone. O source tree completo ainda não foi sincronizado com GitHub; Pages não atualizado.


## Etapa 2.6 — BioPunkPrei / Dragon Fly Sound Banks (17/12/2026)

**IMPLEMENTADA NO PACOTE WINDOWS LOCAL — SOURCE TREE AINDA NÃO SINCRONIZADO COM GITHUB / NÃO PUBLICADA NO PAGES**

- `src/sound-banks.js`: catálogo imutável de dois bancos e 17 patches (BioPunkPrei: 9; Dragon Fly: 8), com patches `track`, `kit` e `bioacoustic`.
- `src/presets.js`: tipo aditivo `bioacoustic` no schema v1, com normalização, validação e round-trip JSON. Presets antigos permanecem válidos.
- Macros: quatro por patch, targets explícitos, interpolação limitada, posição neutra 0,5, cópia imutável como origem e validação do payload final. Paths inseguros e entradas não finitas são rejeitados.
- `index.html`, `src/app.js`, `styles.css`: browser SOUND BANKS com descrição, tipo, quatro sliders e LOAD PATCH. Track aplica na pista selecionada com confirmação; kit substitui apenas o kit; objeto bioacústico carrega no laboratório isolado. Seven Cell altera a sessão para 7/8 somente quando carregado explicitamente.
- `src/sound-bank-renderer.js` e `scripts/render-sound-banks.mjs`: audition determinístico de 17 patches, dois WAVs de banco, um WAV completo e manifest JSON. Render de pista é referência offline separada do motor Web Audio em tempo real.
- `sw.js`: cache v5 inclui `src/sound-banks.js`. `npm run check` inclui módulos e scripts novos.
- TDD RED/GREEN: tipo bioacoustic ausente; catálogo ausente; browser ausente; renderer ausente. Testes verificam schema, macro neutral, extremos de todos os macros, rejeição de path inseguro, render determinístico, limites de pico e integridade da UI.
- Pesquisa e contexto: Low et al. (2021), Baker & Chesmore (2020), Virant-Doberlet et al. (2023), Riede & Balakrishnan (2025), Pijanowski et al. (2011), Hogue (2009), Hoshina (2022), Cherry & Kritsky (1985), dos Santos & Fiori (2025), Schonberg et al. (2023/2024). Bibliografia e limites simbólicos em `docs/INSECTARIUM_SOUND_BANKS_2_6.md`.
- Suno Sounds não disponível na conta Free conectada; nenhum crédito de música foi gasto.
- Verificação final: `npm test` 156/156; `npm run check`; renderizadores de drums (18), bioacoustics (10) e sound banks (17); `git diff --check`; WAVs PCM 24-bit estéreo 44,1 kHz e pico ≤0,88.
- HTTP local: 200 para `index.html`, `src/sound-banks.js`, `src/sound-bank-renderer.js` e `sw.js`; 177 IDs HTML únicos. Chromium headless dump-dom excedeu o tempo limite; sem smoke visual ou teste físico Windows/iPhone.
- Audition ZIP SHA-256: `5f50350637b672a2e07ef48638588b1f4080ca6c64fa37623309ca8e234cb836`.
- Limites registrados naquele fechamento: source tree e Pages ainda não atualizados. Esse bloqueio foi superado pela integração e publicação descritas no início deste documento.

## Etapa 2.7 — Channel Strips e Master FX (17/12/2026)

**IMPLEMENTADA, INTEGRADA AO MAIN E PUBLICADA COM ÁRVORE COMPLETA — 17/12/2026**

- `src/mixer-fx.js`: schema de FX v4, defaults flat/bypass, ranges limitados e rejeição de valores não finitos.
- `src/mixer-fx-audio.js`: EQ biquad de sete bandas, compressor, reverb convolutivo determinístico, delay com feedback limitado e limpeza de nós.
- `src/limiter-core.js` / `src/limiter-worklet.js`: limiter linked-stereo com look-ahead e hold; fallback compressor explicitamente não-brickwall.
- `src/peak-meter.js`: peak sample e RMS em dBFS, peak hold e clip flag; não é true-peak/LUFS.
- `src/audio.js`: roteamento por pista, drum bus, master, saída pós-limiter para gravação e medição, lifecycle cleanup.
- `src/mixer-fx-ui.js`, `index.html`, `styles.css`: painel CHANNEL STRIPS responsivo, seleção de canal, bypass, sliders log, divisões de delay sincronizadas, GR e medidor estéreo.
- Migração de sessões v1–v3 para v4 preserva conteúdo e adiciona FX neutro. Duplicação cria estado e grafo independentes.
- `sw.js` cache v7; `npm run check` inclui módulos novos.
- Pesquisa selecionada: RBJ EQ Cookbook; Giannoulis, Massberg & Reiss (2012) sobre compressor; Coggin & Pirkle (2016) e Moffat & Sandler (2019) sobre reverberação; AES-R7-2018 e ITU-R BS.1770-5 sobre peak/true-peak; W3C Web Audio API.
- Limites: Web Audio, não plugin AU nativo; compressor baseado em DynamicsCompressorNode; peak sample/RMS, não true-peak; sem sidechain, automação ou LUFS. Detalhes em `docs/INSECTARIUM_MIXER_FX_2_7.md`.
- `npm test`: 183/183 aprovados. `npm run check`, `git diff --check` e renders regressivos de drums (18), bioacoustics (10) e sound banks (17) aprovados.
- HTTP local: index e todos os novos módulos retornaram 200; HTML com 190 IDs, todos únicos.
- Chromium headless tentou abrir o app via HTTP local em duas tentativas (30 s e 18 s), mas não produziu DOM; browser smoke NÃO APROVADO. Testes físicos Windows/iPhone não executados.


## Etapa 2.8 — Microphone Capture → Granular (branch isolada)

Arquitetura implementada nesta branch:
- getUserMedia solicita somente áudio e desativa echo cancellation, noise suppression e auto gain control.
- A entrada do microfone é ligada a um processador silencioso independente; não é somada ao master nem monitorada nos alto-falantes.
- AudioWorklet captura PCM estéreo em blocos de 4096 frames; ScriptProcessor é fallback para navegadores sem AudioWorklet.
- O stream é encerrado e suas tracks são paradas ao finalizar/cancelar. O bloco final é descarregado antes da montagem do WAV.
- A tomada não é persistida automaticamente: a interface oferece salvar como take, salvar e carregar como fonte granular, ou descartar.
- Takes salvos permanecem na biblioteca local e podem ser carregados posteriormente para o granular.
- Limite de 180 segundos por take. A captura requer HTTPS/localhost e autorização do usuário.

Arquivos novos: src/mic-capture.js, src/mic-recorder-worklet.js, tests/mic-capture.test.mjs. Arquivos integrados: src/app.js, index.html, styles.css, package.json, sw.js.

**Verificação automatizada:** GitHub Actions run 78 (17/12/2026), job build concluído com sucesso; 5 testes Python de preparação Pages aprovados; suíte Node: 187/187 aprovados, zero falhas; npm run check aprovado; artifact de build criado. O deploy foi corretamente ignorado por se tratar de pull request.

**Limites ainda pendentes:** não houve captura real de microfone, inspeção visual em navegador nem teste físico em Windows/iPhone/Safari iOS nesta sessão. A etapa não deve ser considerada validada em hardware antes desses testes.


## Etapa 2.9 — Documented Rhythm Studies (branch isolada)

Implementação proposta nesta branch:
- src/rhythm-studies.js: catálogo imutável com cinco estudos (Agbadza Ewe, son clave 3–2 e 2–3, ponto fixo do partido-alto e tīntāl), metadados, fontes, contexto, guia de escuta, notas de transcrição e validador de índices/métrica/vozes.
- UI Documented Rhythm Studies: grade visual, seleção de estudo, contexto, guia, limitações e links para fontes acadêmicas/primárias.
- LOAD INTO DRUM KIT exige confirmação; adapta a métrica para representar o ciclo completo; preserva BPM, timbres/parameters, níveis, pan e pistas tonais; substitui intencionalmente os padrões das dez peças.
- O scheduler e o relógio de áudio existentes não são modificados.
- Son clave 3–2/2–3 usa dois compassos de 4/4 numa grade técnica 8/4; tīntāl usa 16 mātrā numa grade técnica 16/4; essas grades não são apresentadas como notação tradicional.
- A linha de Agbadza é um modelo da fórmula de intervalos 2+2+1+2+2+2+1; o partido-alto é uma redução analítica do ponto fixo descrito por Graeff; os sons disponíveis são substitutos sintéticos, não emulações autênticas de gankogui, pandeiro ou tabla.
- Documentação: docs/INSECTARIUM_RHYTHM_STUDIES_2_9.md.

**TDD / CI:** primeiro workflow RED falhou como esperado por módulo ausente; após implementação, o workflow encontrou três regressões de cache antigo e uma expectativa incorreta do estudo do ponto fixo. As expectativas foram corrigidas. GitHub Actions run 92: 5/5 testes Python de preparação Pages, 195/195 testes Node, zero falhas, npm run check aprovado e artifact github-pages criado (242,074 bytes). Como a execução ocorreu em pull_request, deploy foi ignorado; o artifact não é ainda a publicação em produção.

**Limites:** não houve smoke visual em navegador real, audição humana nem teste físico Windows/iPhone/Safari nesta sessão. Revisão do diff e merge ainda pendentes.


**Fechamento pós-merge / produção:** PR #12 mergeada em 17/12/2026 (merge commit 76b441ee13a8a74d5e349065da41c0b14c9aa00a). GitHub Actions run 50173093714 concluiu build e deploy com sucesso; o job Deploy to GitHub Pages reportou sucesso e confirmou o ambiente https://dragoproducoes-web.github.io/insectarium/. A versão 2.9.0 está publicada. Permanecem pendentes apenas smoke visual/auditivo e teste físico Windows/iPhone/Safari, que não foram executados nesta sessão.

## Etapa 3.1 — manual, ajuda contextual e internacionalização (17/12/2026)

- Criado manual visual para iniciantes (`manual.html`) com diagramas SVG, exercício guiado e glossário; PDF A4 independente com 7 páginas.
- Botão global `? AJUDA RÁPIDA` segue o modelo Quick Help: foco/ponteiro/toque mostra explicação; modo ativo bloqueia a ação do controle inspecionado. `Tab` e `Esc` continuam operacionais; seletor de idioma e botão de saída não são interceptados.
- Interface e ajuda contextual em português, inglês, espanhol, chinês simplificado, japonês, francês e italiano. Preferência local em `insectarium-language`; idioma do navegador é usado apenas na primeira seleção quando suportado.
- Nenhuma alteração nos motores, scheduler, mixer, sessões, presets, estrutura de pistas ou dados musicais. Tradução preserva ícones/contadores e tem fallback em português.
- Cache PWA v11 pré-carrega módulos e manual.
- Testes locais: 234/234 Node; `npm run check`; 5/5 Python Pages. PDF renderizado e inspecionado visualmente.
- Limite: o Chromium headless não completou o smoke test neste container (falha DBus/renderer). Teste real em Windows e iPhone/Safari segue obrigatório.
