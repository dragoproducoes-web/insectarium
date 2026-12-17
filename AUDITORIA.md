# Auditoria e evolução do INSECTARIUM

## Evolução do motor musical — 16/12/2026

### Implementado nesta etapa

1. Randomizadores individuais para sliders, motor, perfil harmônico, nível e controles de organização de alturas; randomização completa da pista sem alterar sua matriz rítmica.
2. Pistas dinâmicas: adicionar, duplicar e remover; limite atual de 32 para manter o custo de CPU previsível em dispositivos móveis.
3. Métrica configurável: numerador de 1 a 16 e denominador 2, 4, 8 ou 16. A matriz usa semicolcheias; 4/4 gera 16 passos, 3/4 gera 12, 5/4 gera 20, 6/8 gera 12 e 7/8 gera 14.
4. Modo tonal e modo atonal independentes por pista. A geração tonal respeita tônica, escala e registro.
5. Modo atonal serial com série de doze classes de altura e formas P, I, R e RI; modo modal atonal com coleção livre sem centro funcional.
6. Catálogo de 69 coleções de alturas e ferramentas de teoria dos conjuntos (forma normal, forma prima, vetor intervalar, transposição e inversão).
7. Áudio recebe alturas por passo, incluindo notas fracionárias em 24-EDO; síntese granular também acompanha o desvio de altura gerado.
8. Migração de padrões antigos para versão 3, preservando pistas, passos e parâmetros sempre que possível.

### Referenciais teóricos considerados

- Forte e Straus: classes de altura, conjuntos, forma normal/prima e operações pós-tonais.
- Schuijer: teoria de conjuntos e seus contextos analíticos, incluindo limites de uma leitura exclusivamente abstrata.
- Schoenberg, Berg e Webern: série dodecafônica, transformações, simetria, invariância e combinatorialidade.
- Bartók: polimodalidade, eixos, ciclos intervalares e sobreposição de coleções.
- Messiaen: modos de transposição limitada.
- Ligeti: organização de alturas e ritmos em texturas micropolicônicas.
- Xenakis: processos estocásticos e estruturas algébricas como contraponto à randomização arbitrária.
- Maqam e raga: sistemas melódicos contextualizados, não redutíveis a escalas ocidentais. As aproximações estão identificadas na interface e na documentação.

### Verificações locais

- npm test: 25/25 aprovados.
- npm run check: sintaxe aprovada para os módulos do aplicativo.
- Testes de preparação do Pages: 5/5 aprovados em fixture local, incluindo arquivo v3 com módulo music-theory.
- Verificações manuais de código: imports ES module do carregador precisam mapear core.js, audio.js, app.js e music-theory.js para URLs blob independentes.

### Limites e próxima revisão

- A etapa de implementação deve ser confirmada em navegador real após o deploy: criação/duplicação/remoção de pistas, compasso ímpar, randomização por controle, geração tonal, série P/I/R/RI e áudio efetivo.
- As coleções 24-EDO são aproximações discretizadas; prática de maqam pode usar alturas variáveis e trajetórias melódicas que não cabem numa lista fixa.
- Ragas são representados apenas por coleções de alturas de referência, não por pakad, chalan, vadi/samvadi, gamaka ou regras de performance.
- Slendro/Pelog não são simulações da afinação real de conjuntos gamelão.

## Publicação

https://dragoproducoes-web.github.io/insectarium/


## Expansão sonora — Etapa 2 / Tarefas 2.2A e 2.2B: motor DSP de bateria (17/12/2026)

**IMPLEMENTADO LOCALMENTE — MOTOR OFFLINE; NÃO INTEGRADO AO SEQUENCIADOR**

- `src/drums.js`: dez vozes determinísticas — kick, snare, closed-hat, open-hat, low-tom, high-tom, clap, rim, shaker e metal-percussion.
- Parâmetros por voz e validação: número finito fora do range é limitado; tipo incorreto, NaN, Infinity, sample rate inválido, velocity fora de 0–1 e seed inválida são recusados.
- Sample rates suportados: 8–192 kHz; duração máxima: 4 s; pico de saída limitado a 0,88.
- 18 presets de fábrica: 3 kicks, 3 snares, 3 closed hats, 3 open hats e 6 auxiliares.
- `createDrumPiecePreset` entrega payload `{ voice, parameters, modelVersion }` ao schema de preset existente.
- `scripts/render-drums.mjs` exporta takes individuais, WAV de audition sequencial e manifest.

Verificação:
- RED observado inicialmente: `ERR_MODULE_NOT_FOUND` porque `src/drums.js` não existia.
- RED adicional identificou controles sem efeito no shaker e low tom; as relações de DSP foram corrigidas e um teste agora percorre todos os parâmetros numéricos.
- `npm test`: 67/67 aprovados, incluindo os 44 herdados da Tarefa 2.1.
- `npm run check`: aprovado para todos os módulos e script de render.
- `npm run render:drums`: 18 takes + WAV de audition de aproximadamente 11,845 s; RIFF PCM estéreo 24-bit/44.1 kHz.
- Nenhum módulo de scheduler, swing, transport ou `src/audio.js` foi alterado.
- Nenhum smoke test de browser ou teste físico Windows/iPhone nesta sessão.
- Suno Sounds não utilizado: a conta disponível é Free; a ferramenta exige Pro.

Pendências: editor/preview, composição de kits, choke em execução e scheduler (Tarefa 2.4), dez objetos bioacústicos, BioPunkPrei/Dragon Fly, FX, limiter, gravação granular, ritmos documentados e integração/publicação final.
