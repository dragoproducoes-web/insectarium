# INSECTARIUM

Sintetizador bioacústico experimental e sequenciador generativo multitrilha.

Abrir a versão publicada (ainda sem as alterações da Etapa 2.2): https://dragoproducoes-web.github.io/insectarium/

## Recursos da versão publicada

- Matriz de semicolcheias com métrica configurável (1–16 / 2, 4, 8 ou 16) e até 32 pistas.
- Randomizador individual para cada parâmetro, além de randomização completa por pista.
- Modo tonal independente por pista, com 69 coleções de alturas, e modo atonal com serialismo P/I/R/RI ou coleção livre.
- Teoria dos conjuntos: forma normal, forma prima, vetor intervalar, transposição e inversão.
- Sete motores: PULSE, TONE, NOISE, FM, ADD, SUB e GRANULAR.
- Importação de áudio para síntese granular, gravação de takes, biblioteca local, padrões JSON e exportação WAV estéreo PCM 24-bit.

## Expansão sonora — estado da implementação

A Tarefa 2.1 (biblioteca versionada de presets) e as Tarefas 2.2A/B (motor DSP puro de bateria, dez vozes e 18 presets de fábrica) foram implementadas e testadas no pacote Windows de desenvolvimento.

- Plano e trilha ativa: [docs/INSECTARIUM_ETAPA2_ROADMAP.md](docs/INSECTARIUM_ETAPA2_ROADMAP.md)
- Plano Superpowers/TDD: [docs/superpowers/plans/2026-12-17-insectarium-drum-dsp.md](docs/superpowers/plans/2026-12-17-insectarium-drum-dsp.md)
- Catálogo percussivo: [docs/DRUM_FACTORY_PRESETS.md](docs/DRUM_FACTORY_PRESETS.md)
- Especificação completa: [docs/INSECTARIUM_EXPANSAO_BIOPUNK_DRAGONFLY.md](docs/INSECTARIUM_EXPANSAO_BIOPUNK_DRAGONFLY.md)

**Limite importante:** o DSP de bateria ainda não está ligado ao editor nem ao sequenciador. Kits, choke em tempo real e integração ao relógio de áudio são a Tarefa 2.4. A página GitHub Pages permanece na versão anterior; o pacote local não equivale a publicação.

## Pacote Windows

A versão de desenvolvimento da Etapa 2.2 está sendo entregue como INSECTARIUM_WINDOWS_ETAPA2_DRUM_DSP.zip nesta conversa. Ela preserva a biblioteca de presets da Tarefa 2.1 e acrescenta src/drums.js, testes e script de audition. Não confundir com o pacote Windows antigo do repositório.

## Suno

A conta conectada está no plano Free e não tem o recurso Sounds (Pro). O motor foi sintetizado localmente; não há dependência de Suno nem samples gerados por IA.

## Testes

No pacote de desenvolvimento Windows:

    npm test
    npm run check
    npm run render:drums

Última execução do pacote extraído: 67/67 testes e syntax check aprovados. Não foi concluído smoke test de navegador nem teste físico Windows/iPhone.
