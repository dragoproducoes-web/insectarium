# INSECTARIUM — Plano de implementação do motor generativo

Data: 16/12/2026  
Status: implementação realizada; aguardando CI, deploy e verificação no navegador público.

## Objetivo

Adicionar randomização individual e por pista, pistas dinâmicas, métrica configurável e organização de alturas tonal/atonal independente por pista, sem redesenhar a skin aprovada.

## Arquitetura

1. Evoluir o schema de sessão para versão 3 com beatsPerBar, beatUnit, stepsPerBar, pitch e stepPitches.
2. Centralizar escalas, coleções, teoria dos conjuntos, transformações seriais e geração de alturas em src/music-theory.js.
3. Normalizar pistas com limites e defaults seguros, migrando versões anteriores sem sobrescrever parâmetros explícitos.
4. Fazer o scheduler usar o comprimento real do compasso e aplicar a altura gerada ao oscilador e ao motor granular.
5. Renderizar matriz com número dinâmico de passos e controles de adicionar, duplicar e remover pista.
6. Adicionar randomizadores junto aos controles existentes e uma aba PITCH / THEORY.
7. Atualizar o build do Pages para aceitar o módulo de teoria e validar o arquivo versionado.
8. Testar migração, métrica, 32 pistas, randomização, escalas, 24-EDO, serialismo, teoria de conjuntos e scheduler.

## Critérios de aceite

- Skin existente preservada.
- Oito pistas originais preservadas e limite de 32 funcional.
- Métricas 4/4, 3/4, 5/4, 6/8 e 7/8 com tamanhos esperados.
- Randomizador individual modifica apenas o controle escolhido.
- Modo tonal restringe as alturas à escala e registro selecionados.
- Modo serial gera doze classes únicas e P/I/R/RI.
- Modo atonal-modal não recebe tônica oculta.
- Notas fracionárias 24-EDO chegam ao motor como frequências contínuas.
- Padrões antigos continuam carregando.
- CI e navegador público confirmam os controles e o áudio.

## Estado da implementação

- [x] Schema v3 e migração.
- [x] Catálogo de 69 coleções.
- [x] Formas normal/prima e vetor intervalar.
- [x] Serialismo P/I/R/RI.
- [x] Gerador tonal/atonal por pista.
- [x] Randomizadores individuais e por pista.
- [x] Adicionar/duplicar/remover pistas até 32.
- [x] Métrica variável e scheduler com wrap dinâmico.
- [x] Pitch por passo no motor de áudio, incluindo granular.
- [x] Testes unitários JS e de preparação do Pages.
- [ ] CI do pull request.
- [ ] Deploy do Pages.
- [ ] Verificação final em navegador público: controls, pitch modes, serialism, odd meters, playback and audible output.

## Limites assumidos

- Maqamat em 24-EDO são aproximações experimentais, não uma reprodução completa de tradições regionais.
- Ragas não são reduzidos a escalas: a interface oferece apenas coleções de referência.
- Slendro/Pelog são aproximações de altura e não simulações de afinação de gamelão.
- O modo atonal-modal é definido operacionalmente como coleção sem hierarquia funcional; não representa toda a diversidade histórica da música atonal.
