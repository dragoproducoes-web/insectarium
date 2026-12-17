# INSECTARIUM

Sintetizador bioacústico experimental e sequenciador generativo multitrilha.

Abrir: https://dragoproducoes-web.github.io/insectarium/

## Recursos

- Matriz de semicolcheias com métrica configurável (1–16 / 2, 4, 8 ou 16) e até 32 pistas; inicia com as oito vozes originais.
- Randomizador individual para cada parâmetro, além de randomização completa por pista.
- Modo tonal independente por pista, com 69 coleções de alturas: modos diatônicos, menores harmônicas/melódicas, simétricas, japonesas, thaats indianos, maqamat em aproximação 24-EDO e coleções indonésias aproximadas em 12-TET.
- Modo atonal por pista: serialismo dodecafônico (P, I, R, RI) ou coleção livre sem centro tonal funcional.
- Teoria dos conjuntos: forma normal, forma prima, vetor intervalar, transposição e inversão.
- Sete motores: PULSE, TONE, NOISE, FM, ADD, SUB e GRANULAR.
- Importação de áudio para síntese granular, gravação de takes, biblioteca local, padrões JSON e exportação WAV estéreo PCM 24-bit.

## Windows 10/11

1. A versão generativa desta etapa está publicada no GitHub Pages e funciona no navegador.
2. O pacote INSECTARIUM_WINDOWS.zip no repositório ainda corresponde à versão anterior; não use esse ZIP para testar os novos recursos.
3. O pacote Windows será atualizado após a validação final do build web.

## Linux

Na pasta extraída, execute:

    bash ABRIR_INSECTARIUM_LINUX.sh

## GitHub Pages

A publicação está em https://dragoproducoes-web.github.io/insectarium/.
O workflow pages.yml extrai o ZIP, valida a aplicação e publica o conteúdo no Pages. O carregador da raiz reescreve as importações ES module para URLs blob, inclusive o módulo de teoria musical.

## Armazenamento

A biblioteca fica no armazenamento local do navegador/dispositivo. Limpar os dados do site pode apagar padrões, samples e takes. Exporte os WAVs importantes para uma pasta do computador ou do iPhone.

## Teoria e escopo cultural

As coleções de maqam são modelos experimentais em 24-EDO; não substituem a afinação situada e os percursos melódicos próprios de cada tradição. Slendro/Pelog e coleções associadas a ragas são apresentados como inventários ou aproximações, não como simulações culturais completas. Consulte docs/INSECTARIUM_PROMPT_MESTRE_MOTOR_MUSICAL.md para a especificação, os critérios de análise e as referências acadêmicas.

## Expansão BioPunkPrei / Dragon Fly

A especificação técnica auditada para kits de bateria, síntese bioacústica, presets, efeitos, limiter, gravação granular e world rhythms está em [docs/INSECTARIUM_EXPANSAO_BIOPUNK_DRAGONFLY.md](docs/INSECTARIUM_EXPANSAO_BIOPUNK_DRAGONFLY.md). Esta especificação ainda não significa que esses recursos estejam implementados; a implementação será feita em fases com testes de regressão.

## Testes

    npm test
    npm run check
