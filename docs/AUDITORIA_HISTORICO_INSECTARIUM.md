# Auditoria histórica inicial — INSECTARIUM

Data: 18/12/2026  
Base de comparação: main 8099c5fb0f0d167bd88fd4e0ae4f70311ff06cb0; snapshot anterior consultado 2642f44c72e2e54c3e41eed98f7e04660c386283; snapshot de referência anterior 3.0 consultado  e09895460ed961f9e10fbaeffe3e961bde189c16.

## Conclusões verificadas

### Teoria musical
- `src/music-theory.js`, o catálogo `SCALE_CATALOG`, as funções de série e os testes de teoria permaneciam no HEAD; não foram apagados.
- O HTML mantinha TONAL, ATONAL, SERIAL, tônica, coleção, registro, formas P/I/R/RI, transposição e análise de conjuntos.
- O problema principal encontrado foi de estrutura: `#pitchPanel` estava fora do bloco `.inspector`, apesar de ser controlado pela navegação de abas desse editor. Além disso, o conjunto de abas e o painel de teoria estavam marcados como `data-synth-only`, o que escondia a teoria ao selecionar uma pista DRUM ou BIOACOUSTIC.
- Correção aplicada nesta branch: painel recolocado dentro do inspector; teoria separada das abas exclusivas de síntese; teoria permanece acessível em qualquer fonte; visualização das 12 classes de altura baseada na seleção tonal/atonal global.

### Sequenciadores e editor
- O Drum Kit e a Pattern Matrix estavam juntos, mas o inspector e o laboratório de peças estavam separados do fluxo principal de execução.
- Correção aplicada nesta branch: ordem Drum Kit → Pattern Matrix → Track Inspector → Drum Piece Lab. O editor de pista fica imediatamente abaixo das duas matrizes.

### Duração do loop
- O modelo anterior tratava a duração do loop como quantidade de compassos (1/2/4/8), derivando todos os passos da fórmula de compasso.
- Isso impedia representar de forma nativa loops de 5, 7, 11, 13, 17 beats etc. sem convertê-los em compassos artificiais.
- Correção aplicada nesta branch: `beatsInLoop` independente, campo numérico exato, atalho de compassos, modo CUSTOM, limite de 128 passos e migração de sessões antigas.

### Teoria global e motor de áudio
- A geração de pitch era por pista e o botão de geração aplicava notas apenas à pista selecionada.
- Correção parcial aplicada nesta branch: estado `globalPitch` na sessão (schema v5), migração de sessões legadas, geração das alturas para todas as pistas afinadas e encaminhamento de notas MIDI às fontes SYNTH, DRUM com parâmetro de pitch e BIOACOUSTIC. Vozes ativas de síntese e fontes afinadas recebem atualização de pitch.
- Limitação remanescente: a cobertura de todas as variantes de pitch em todos os objetos, slots do Drum Kit e bancos precisa de validação de áudio mais ampla. A paleta visual representa classes temperadas em 12-TET; coleções microtonais do catálogo ainda exigem um motor de afinação correspondente para serem reproduzidas literalmente.

## Pendências que não podem ser declaradas prontas

1. Fazer cada parâmetro do DRUM PIECE LAB aplicar-se ao slot/pista atribuídos enquanto o som está tocando; não apenas ao próximo golpe.
2. Implementar randomização LIVE individual e LIVE ALL no DRUM PIECE LAB.
3. Fazer parâmetros de BIOACOUSTIC (density, decay, resonance, roughness, modulation, brightness etc.) alterarem a voz ativa de verdade. Hoje parte do som é buffer renderizado; playbackRate não substitui síntese procedural completa.
4. Cobrir todos os controles/macro parâmetros de BioPunkPrei e Dragon Fly com atualização de estado, áudio ativo, randomização one-shot e LIVE individual/ALL.
5. Validar que o editor contextual seleciona exatamente a pista/peça alvo, sem parâmetros órfãos ou estado duplicado.
6. Validar scheduler em mudanças de beat count durante PLAY, export/import de loops irregulares e PWA cache.
7. Rodar todos os testes, syntax check, build e deploy após concluir as pendências.

## Estado desta branch
Esta branch é uma implementação em andamento. Ela não deve ser mesclada nem publicada enquanto as pendências acima não forem resolvidas e os workflows estiverem verdes. A versão de produção continua sendo a main anterior até a validação final.
