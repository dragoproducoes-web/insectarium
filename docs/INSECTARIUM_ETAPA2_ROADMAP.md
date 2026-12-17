# INSECTARIUM — Etapa 2: rastro de implementação

Atualizado em 2026-12-17. Fonte de verdade do estado das subdivisões; não remover tarefas ainda abertas.

| Etapa | Entrega | Estado |
|---|---|---|
| 2.1 | Biblioteca versionada de presets, migração, IndexedDB v2, import/export e UI | Implementada no pacote Windows local; 44/44 testes da etapa |
| 2.2A | Núcleo DSP puro: dez vozes determinísticas | Implementada localmente |
| 2.2B | Catálogo de fábrica, diferenças medidas e compatibilidade com preset drum-piece | Implementada localmente; 18 presets; 67/67 testes totais |
| 2.3 | Editor por peça, browser de presets e preview dentro da aplicação | Pendente |
| 2.4 | Composição de kits, choke groups em tempo real e integração ao scheduler | Pendente; preservar o relógio de áudio |
| 2.5 | Dez objetos bioacústicos sintetizados e documentados | Pendente |
| 2.6 | Bancos BioPunkPrei e Dragon Fly | Pendente |
| 2.7 | EQ, compressor, reverb, delay por pista/master; limiter e peak meter | Pendente |
| 2.8 | Gravação de microfone diretamente no fluxo granular e gestão de takes | Pendente |
| 2.9 | Estudos rítmicos de tradições musicais com fontes e contexto | Pendente |
| 2.10 | Consolidação dos ZIPs Windows/Pages, testes de navegador e dispositivos, publicação | Pendente |

Issue ativa da próxima subdivisão: [#3 — editor de bateria, browser de presets e audition](https://github.com/dragoproducoes-web/insectarium/issues/3).

## Regras de continuidade

- A Tarefa 1 continua preservada no pacote Windows entregue na etapa anterior.
- Esta entrega mantém a biblioteca de presets, UI e armazenamento da etapa 2.1; a suíte integral agora tem 67 testes.
- Nenhuma tarefa de DSP deve alterar o scheduler antes da etapa 2.4.
- Cada etapa atualiza este arquivo, AUDITORIA e CHANGELOG, além de acrescentar testes.
- “Implementada localmente” exige RED/GREEN observado, suíte integral, syntax check e revisão do diff.
- Branch, pacote Windows e pacote Pages são artefatos distintos; branch e ZIP não equivalem a publicação web.

## Decisões da etapa 2.2

- src/drums.js é DSP puro: sem AudioContext, DOM, timer, scheduler ou dependência externa.
- Dez vozes: kick, snare, closed-hat, open-hat, low-tom, high-tom, clap, rim, shaker e metal-percussion.
- PRNG determinístico por seed; ranges por voz; sample rate 8–192 kHz; duração máxima de 4 s; teto de saída 0,88.
- Números finitos fora do range são limitados; tipos incorretos, NaN, Infinity, sample rate inválido, velocity fora de 0–1 e seed inválida são rejeitados.
- Os hi-hats compartilham chokeGroup "hihat"; o corte de cauda em execução só será feito na etapa 2.4.
- 18 presets de fábrica: 3 kicks, 3 snares, 6 hi-hats e 6 auxiliares.
- npm run render:drums gera WAVs de audition; não é dependência de runtime.

## Referencial de escuta

O Traité des objets musicaux (1966), de Pierre Schaeffer, serve como método para descrever massa, perfil temporal, ataque, duração, variação interna e morfologia. Os nomes das vozes indicam função tímbrica, não proveniência de gravação. O motor gera síntese original, não samples zoológicos ou gravações acústicas.


## Etapa 2.3 — editor de bateria e audition (17/12/2026)

**IMPLEMENTADA NO PACOTE WINDOWS LOCAL — NÃO PUBLICADA NO GITHUB PAGES**

- DRUM PIECE LAB: browser por família/voz, presets de fábrica e locais, controles dinâmicos a partir dos ranges DSP, A/B, reset e preview isolado.
- Save / Apply to Editor / Duplicate / Import / Export usando o schema versionado `drum-piece` e o store existente. O importador dedicado recusa outros tipos antes de persistir. Apply carrega no editor, sem alterar sessão ou sequenciador.
- Preview em AudioContext dedicado, start no relógio de áudio, stop/cancelamento inclusive durante resume pendente e desconexão dos nós.
- Service worker v2 inclui `src/drums.js` e `src/drum-editor.js`.
- Verificação local do pacote: `npm test` 86/86; `npm run check` aprovado.
- Chromium headless travou antes de renderizar DOM; smoke visual e testes físicos Windows/iPhone ainda pendentes.
- Código executável completo entregue no pacote ZIP local. Esta branch GitHub registra design, plano e estado da etapa; os arquivos de aplicação ainda não foram sincronizados nesta branch.
