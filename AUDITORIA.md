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

- npm test: 24/24 aprovados.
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
