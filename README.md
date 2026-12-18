# INSECTARIUM

**Sintetizador bioacústico experimental e sequenciador generativo multitrilha.**

INSECTARIUM transforma padrões rítmicos, ruídos e gravações de campo em material musical. A aplicação roda no navegador e também pode ser servida localmente no Windows ou Linux.

## Recursos

- Matriz de semicolcheias com métrica configurável e até **32 pistas** (inicia com as oito vozes originais).
- Randomizador individual para cada parâmetro e randomização completa por pista.
- Modo tonal por pista com 69 coleções de alturas: diatônicas, menores harmônicas/melódicas, simétricas, japonesas, indianas, maqamat em aproximação 24-EDO e coleções indonésias em aproximação 12-TET.
- Modo atonal independente por pista: serialismo dodecafônico (P, I, R, RI) ou coleções livres sem centro tonal.
- Ferramentas de teoria dos conjuntos: forma normal, forma prima, vetor intervalar, transposição e inversão.
- Sete motores: **PULSE, TONE, NOISE, FM, ADD, SUB e GRANULAR**.
- Controles de frequência, envelope, velocidade, pan, volume, filtro, ressonância, parciais harmônicos e modulação FM.
- Perfis harmônicos: Natural, Odd, Even, Bell, Formant e Inharmonic.
- Importação de áudio para síntese granular (arquivos até 45 MB).
- Renderização de ambiências granulares de até 60 segundos.
- Gravação do master em takes de até 3 minutos.
- Biblioteca local de gravações, salvar/carregar padrões JSON e exportação WAV estéreo PCM 24-bit.
- **Biblioteca de presets versionados** para instrumento, peça de bateria, kit, pista, sessão e objeto bioacústico: salvar, aplicar, duplicar e importar/exportar JSON, com confirmação de sobrescrita.
- **Motor DSP de bateria/percussão** com dez vozes determinísticas e 18 presets de fábrica; **BIOACOUSTIC OBJECT LAB** com dez objetos procedurais inspirados em mecanismos documentados (estridulação, tymbal, wingbeat, percussão, tremulação, ar forçado, snap e crepitação), oito controles por objeto, preview isolado e exportação WAV; editor por peça, preview isolado, A/B, matriz de kit com dez slots, três kits de fábrica (BioPulse 4/4, Ritual 7/8 e Industrial Pulse 4/4), padrões por métrica, level/pan por peça, presets versionados e choke groups reais. Os golpes são pré-renderizados em buffers e agendados no relógio de áudio do sequenciador.
- **SOUND BANKS / Etapa 2.6:** dois bancos autorais — BioPunkPrei e Dragon Fly — com 17 patches de pista, kit e objetos bioacústicos; quatro macros por patch e carregamento explícito no editor correspondente.
- **INSECTARIUM 3.0 — fontes unificadas:** pistas SYNTH, DRUM e BIOACOUSTIC podem tocar simultaneamente na mesma matriz e no mesmo relógio de áudio; cada pista mantém level, pan e FX individuais. As abas BioPunkPrei (roxo/verde) e Dragon Fly (azul/rosa) são independentes e coexistem na mesma sessão. DRUM PIECE LAB e BIOACOUSTIC OBJECT LAB incluem ASSIGN TO TRACK; o Drum Kit Sequencer de dez slots permanece como modo dedicado.
- **MIXER FX / Etapa 2.7:** channel strips independentes por pista, DRUM BUS e MASTER, com EQ de sete bandas, compressor, reverb, delay sincronizável, limiter master e medidor estéreo sample-peak/RMS.
- **MICROPHONE → GRANULAR / Etapa 2.8:** captura direta de microfone independente do master, takes estéreo PCM, revisão antes de salvar, biblioteca local e carregamento direto como fonte granular.
- **DOCUMENTED RHYTHM STUDIES / Etapa 2.9:** estudos de Agbadza Ewe, son clave 3–2/2–3, ponto fixo do partido-alto e tīntāl, com contexto, guia de escuta, transcrição declarada, limites e fontes acadêmicas/primárias; carregamento confirmado no DRUM KIT.
- **INSECTARIUM 3.1 — acessibilidade para iniciantes:** manual visual em `manual.html`, ajuda contextual pelo botão `?` (o controle é explicado sem ser acionado enquanto o modo está ativo) e interface em português, inglês, espanhol, chinês simplificado, japonês, francês e italiano. A escolha de idioma fica salva localmente.
- Interface instalável como PWA em navegadores compatíveis.

## Manual para iniciantes

Abra `manual.html` no navegador ou use o botão **MANUAL** no cabeçalho do aplicativo. Para explicações imediatas, ative **? AJUDA RÁPIDA** e toque ou aponte para qualquer controle. Enquanto a ajuda estiver ativa, o controle não executa sua ação.

## Windows 10/11

1. No repositório GitHub, selecione **Code → Download ZIP** e extraia o conteúdo.
2. Abra a pasta extraída do repositório (onde está `ABRIR_INSECTARIUM_WINDOWS.bat`).
3. Execute `ABRIR_INSECTARIUM_WINDOWS.bat`.
4. O navegador abrirá o instrumento. Se não abrir automaticamente, acesse `http://127.0.0.1:8765/index.html`.
5. Mantenha a janela preta aberta enquanto usa o programa.

**Requisito:** Python 3 instalado. Não precisa instalar pacotes Python, Node, npm ou dependências adicionais para usar o instrumento.

## Linux

Na pasta extraída, execute:

```bash
bash ABRIR_INSECTARIUM_LINUX.sh
```

O servidor local abre em `http://127.0.0.1:8765/index.html`. Mantenha o terminal aberto durante o uso.

## iPhone / PWA

Publique os arquivos desta pasta em um serviço HTTPS (por exemplo, GitHub Pages). Abra o endereço no Safari e use **Compartilhar → Adicionar à Tela de Início**. O áudio depende de interação do usuário para iniciar, conforme as regras do navegador.

## Biblioteca e arquivos

Padrões, samples importados e gravações ficam no armazenamento local do navegador/dispositivo. A limpeza dos dados do navegador pode apagar esse material. Exporte os takes importantes usando **RECORDINGS → EXPORT**. Padrões podem ser exportados em JSON por **SAVE** e importados por **LOAD**.

A aplicação não envia os áudios para um servidor: o processamento e o armazenamento são locais no navegador. A captura de microfone exige permissão explícita e contexto seguro (HTTPS ou localhost); echo cancellation, noise suppression e auto gain do navegador são desativados para preservar a gravação de campo.

## Testes de desenvolvimento

Os testes usam o runner nativo do Node.js e não fazem parte dos requisitos para executar o sintetizador:

```bash
npm test
npm run check
npm run render:bioacoustics
npm run render:sound-banks
```

## Arquivos principais

- `index.html` — interface principal.
- `styles.css` — apresentação e layout responsivo.
- `src/app.js` — interação, sequenciador, importação/exportação e biblioteca.
- `src/audio.js` — motores sonoros, agendamento e captura do master.
- `src/core.js` — sessão, métrica, normalização, randomização, granular e encoder WAV.
- `src/music-theory.js` — catálogo de escalas/coleções, geração de alturas, serialismo e teoria dos conjuntos.
- `src/storage.js` — armazenamento local (IndexedDB v2: settings, samples, recordings e presets).
- `src/presets.js` — schema v1, validação, migração, duplicação e importação/exportação de presets.
- `src/drums.js` — síntese offline de dez vozes, parâmetros por peça e catálogo de 18 presets de fábrica.
- `src/drum-editor.js` — estado isolado do editor, famílias, A/B, reset e preview Web Audio dedicado.
- `src/drum-kit.js` — schema, dez slots, padrões, migração, presets e matriz de bateria.
- `src/drum-audio.js` — cache de AudioBuffers, scheduler de peças e choke groups.
- `src/bioacoustics.js` — dez objetos de síntese procedural, parâmetros, normalização, renderer determinístico e preview isolado.
- `src/sound-banks.js` — catálogo imutável BioPunkPrei/Dragon Fly, 17 patches e macros limitados.
- `src/rhythm-studies.js` — catálogo documentado de estudos rítmicos, validação de padrões e adaptador para o sequenciador.
- `docs/INSECTARIUM_RHYTHM_STUDIES_2_9.md` — contexto cultural, transcrições, limitações e bibliografia da Etapa 2.9.
- `src/sound-bank-renderer.js` — renderizador offline determinístico de audition, separado do motor Web Audio ao vivo.
- `src/mixer-fx.js` / `src/mixer-fx-audio.js` / `src/mixer-fx-ui.js` — schema v4, channel strips, DSP Web Audio e controles do mixer.
- `src/limiter-core.js` / `src/limiter-worklet.js` / `src/peak-meter.js` — limiter linked-stereo, worklet e medição sample-peak/RMS.
- `scripts/render-bioacoustics.mjs` — exporta dez objetos WAV, audition sequencial e manifesto de métricas.
- `scripts/render-sound-banks.mjs` — exporta 17 patches, duas audições por banco, audição completa e manifesto.
- `docs/INSECTARIUM_BIOACOUSTIC_OBJECTS.md` — catálogo, conceitos, limites e bibliografia.
- `scripts/render-drums.mjs` — gera WAVs individuais de audition e um WAV sequencial de demonstração.
- `src/recorder-worklet.js` — captura PCM via AudioWorklet.
- `servidor_local.py` — servidor local sem dependências externas.

## Limites conhecidos

- A gravação local depende do suporte do navegador a AudioWorklet ou ScriptProcessor.
- A persistência depende das permissões e do espaço disponível no navegador; em contextos restritos, a biblioteca muda para memória temporária.
- A compatibilidade de formatos importados depende dos decodificadores de áudio do navegador. WAV é a opção mais previsível.


## Correção de inicialização de vozes (1.1)

Os parâmetros sem ajuste específico agora recebem valores padrão audíveis. Padrões da versão anterior também são migrados automaticamente para corrigir velocidade, pan, ataque e controles que tinham sido gravados incorretamente nos limites mínimos.


## Motor musical generativo (versão 3)

A matriz começa em 4/4, com quatro subdivisões por semínima. Numerador configurável de 1 a 16 e denominador 2, 4, 8 ou 16. O BPM permanece referenciado à semínima; a métrica altera o comprimento do compasso e da matriz.

Cada pista guarda seu próprio modo de organização de alturas. No modo tonal, a sequência aleatória respeita a tônica, coleção e registro escolhidos. No modo atonal, SERIAL gera uma série de doze classes sem repetição por ciclo; MODAL ATONAL seleciona alturas em uma coleção sem hierarquia funcional. As operações P/I/R/RI são transformações da série.

As coleções de maqam são modelos em 24-EDO para experimentar intervalos de três quartos de tom; não substituem a prática de afinação e os percursos melódicos próprios de cada tradição. Slendro/Pelog e coleções associadas a ragas são apresentadas como inventários de alturas ou aproximações, não como simulações culturais completas.

Veja `docs/INSECTARIUM_PROMPT_MESTRE_MOTOR_MUSICAL.md` para especificação e referências acadêmicas.


## Publicação web

A URL `https://dragoproducoes-web.github.io/insectarium/` permanece ativa. Atenção: a execução 67 publicou o pacote legado `INSECTARIUM_PAGES.zip`, não a árvore completa 2.7. O commit `f4cefb979093d4e254b2e41eef8384f289911431` corrigiu o workflow para publicar diretamente a árvore completa do repositório e exigir `src/mixer-fx.js` e `src/limiter-worklet.js` no artefato, além de executar `npm test` e `npm run check` sobre o conteúdo publicado. A execução 71 concluiu os jobs `build` e `deploy` com sucesso. O log confirma `npm test`: 183 aprovados, zero falhas; `npm run check` também passou. O artifact publicado contém `src/mixer-fx.js`, `src/mixer-fx-audio.js`, `src/mixer-fx-ui.js`, `src/limiter-worklet.js` e `src/peak-meter.js`. A publicação integral da árvore 2.7 está confirmada. Ainda será necessário teste auditivo humano e teste físico em Windows/iPhone.


## Presets e objetos percussivos (Etapa 2 / Tarefas 1 e 2.2)

O painel **PRESET LIBRARY** fica logo abaixo dos controles de transporte. Escolha `INSTRUMENT`, `TRACK`, `KIT`, `BIOACOUSTIC OBJECT` ou `SESSION`, dê um nome e use **SAVE PRESET**. Selecione um registro existente para **APPLY**, **DUPLICATE** ou **EXPORT**; **IMPORT** aceita tanto o envelope de preset versionado quanto um JSON antigo de sessão. Ao salvar um nome já existente do mesmo tipo, a aplicação pede confirmação antes de sobrescrever.

`INSTRUMENT` guarda motor, parâmetros e afinação da voz selecionada. `TRACK` inclui a sequência daquela pista e exige confirmação ao aplicar. `SESSION` substitui a composição inteira e também exige confirmação. Presets são locais ao navegador/dispositivo até serem exportados. `drum-piece` já é criado por `createDrumPiecePreset` e validado pelo schema existente. `kit` armazena as dez peças, padrões, níveis, panoramas e choke groups. `BIOACOUSTIC OBJECT` armazena o objeto procedural e seus oito parâmetros.

## Estado da expansão sonora

Implementado no código-fonte atual do branch `main`: Tarefa 2.1 — biblioteca versionada; Tarefas 2.2A/B — dez vozes DSP e 18 presets; Tarefa 2.3 — editor por peça, browser, A/B e preview; Tarefa 2.4 — kit de dez peças, matriz de bateria, choke groups e disparo pelo scheduler; Tarefa 2.5 — dez objetos bioacústicos; Tarefa 2.6 — bancos BioPunkPrei e Dragon Fly com 17 patches e macros; Tarefa 2.7 — channel strips, FX por pista/DRUM BUS/MASTER, limiter master e peak/RMS meter. A publicação integral dessa árvore está em validação pelo workflow atualizado. A gravação direta no granular e estudos rítmicos documentados permanecem fora do escopo concluído nesta entrega. O rastro está em `docs/INSECTARIUM_ETAPA2_ROADMAP.md`; os planos estão em `docs/superpowers/plans/`.


## Audition DSP de bateria

Para gerar a demonstração de fábrica (18 takes individuais, WAV sequencial e manifest), execute em ambiente de desenvolvimento Node.js: `npm run render:drums`. A exportação usa PCM estéreo 24-bit/44.1 kHz. Os WAVs não são carregados automaticamente no app.


## DRUM PIECE LAB — Etapa 2.3

O painel **DRUM PIECE LAB** permite escolher família e voz, carregar um dos 18 presets de fábrica ou um preset local, editar todos os parâmetros suportados pela voz, ouvir o preview independente, capturar/escutar estados A/B, resetar para defaults e salvar/duplicar/importar/exportar presets `drum-piece`. **APPLY TO EDITOR** carrega o preset na área de edição; não modifica a sessão nem o sequenciador.

O preview usa um `AudioContext` separado do transporte principal. O áudio é síntese DSP original, não sample gravado. A etapa 2.4 adiciona o painel DRUM KIT SEQUENCER e o botão ASSIGN TO KIT SLOT para transferir o timbre editado à peça selecionada.


## DRUM KIT SEQUENCER — Etapa 2.4

O painel **DRUM KIT SEQUENCER** possui dez slots fixos. Cada linha tem seu próprio padrão, timbre DSP, nível, panorama e grupo de choke. A quantidade de passos acompanha a métrica ativa. Selecione uma peça na matriz ou no seletor para abrir seu timbre no DRUM PIECE LAB; **ASSIGN TO KIT SLOT** grava a edição no slot sem apagar os passos, o nível, o pan ou o grupo de choke.

Os kits podem ser salvos como presets versionados, duplicados, exportados e importados em JSON. A execução das peças usa o mesmo relógio de áudio do sequenciador. OPEN HAT e CLOSED HAT compartilham `hihat` por padrão: o novo golpe reduz a cauda anterior em 8 ms e encerra a fonte em seguida. O grupo pode ser alterado por slot.

Registro histórico da etapa 2.4: a validação automatizada foi feita localmente; Chromium e testes físicos em Windows/iPhone não foram concluídos. A publicação atual passou pelo workflow do GitHub Pages, mas isso não equivale a validação visual/auditiva em dispositivos reais.


Verificação da Etapa 2.4: 120/120 testes automatizados e `npm run check` aprovados. Chromium headless e testes físicos Windows/iPhone continuam pendentes.

Pacote Windows desta etapa: `INSECTARIUM_WINDOWS_ETAPA2_4_KIT_SEQUENCER.zip`. O roadmap canônico e a numeração contínua estão em `docs/INSECTARIUM_ETAPA2_ROADMAP.md`.

A primeira versão LIVE foi recuperada e preservada como referência. Consulte `docs/INSECTARIUM_LIVE_VERSION_REFERENCE.md` antes de qualquer alteração no randomizador contínuo.


## SOUND BANKS — Etapa 2.6

O painel **SOUND BANKS** apresenta dois vocabulários autorais. **BioPunkPrei** concentra fricção, impacto, densidade e textura; **Dragon Fly** concentra voo, ressonância, suspensão e espaço. São 17 patches entre pistas, kits e objetos bioacústicos. Cada patch oferece quatro macros reais com posição neutra em 0,5; o botão **LOAD PATCH** aplica apenas ao módulo correspondente. O kit **Seven Cell** carrega seu compasso 7/8 ao ser aplicado.

A curadoria é informada por pesquisa de bioacústica, ecologia sonora, história da ciência, entomologia cultural e estudos de mito. As referências e limites interpretativos estão em `docs/INSECTARIUM_SOUND_BANKS_2_6.md`. Os WAVs offline são referências determinísticas; não prometem equivalência bit a bit com o motor Web Audio em tempo real.

Gere o audition pack em ambiente Node com `npm run render:sound-banks`. O script produz 17 WAVs individuais, um arquivo de cada banco, uma audição completa e `manifest.json`.

## Mixer FX — Etapa 2.7

O painel **CHANNEL STRIPS** permite processar cada pista, o DRUM BUS e o MASTER com EQ, compressor, reverb e delay independentes. O master também oferece limiter look-ahead (ou compressor de segurança fallback) e peak/RMS meter estéreo. O delay pode seguir o BPM; sessões antigas migram automaticamente para FX flat/bypass. Consulte `docs/INSECTARIUM_MIXER_FX_2_7.md` para fluxo de sinal, controles, bibliografia e limites técnicos.

Esta implementação é um mixer Web Audio inspirado no fluxo de trabalho de DAWs; não é plugin Audio Unit nativo. O medidor mostra sample peak/RMS, não true-peak nem LUFS.
