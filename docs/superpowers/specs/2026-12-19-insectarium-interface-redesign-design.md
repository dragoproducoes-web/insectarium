# Design — interface responsiva e minimalista do INSECTARIUM

## Leitura do estado atual

A aplicação tem um único fluxo longo com transporte, biblioteca de presets, bancos, dois sequenciadores e vários laboratórios/mixer apresentados em sequência. O CSS tem 48 media queries acumuladas, com limites sobrepostos e regras históricas. Vários módulos imprimem parágrafos de orientação continuamente; há também metadados, slogans e subtítulos que competem com os controles. Em mobile, o transporte, toolbars e grids complexos precisam disputar a largura de uma coluna.

O projeto já tem um QuickHelpController com delegação de eventos, traduções em sete idiomas, painel contextual, modo que intercepta o toque sem acionar o controle e um manual em diálogo. Isso permite remover a instrução persistente sem perder a explicação sob demanda.

## Decisão

Adotar uma navegação por três espaços de trabalho, mantendo o transporte global e o cabeçalho. Não usar múltiplos acordeões aninhados: com tantos controles, isso aumentaria a quantidade de abrir/fechar e dificultaria o acesso a editores que mudam conforme a pista selecionada.

### Estrutura

- Global: cabeçalho compacto, Ajuda Rápida, idioma, paleta e transporte.
- Sequenciador: drum-kit panel, matriz principal, inspector da pista e editores de parâmetros vinculados à pista.
- Laboratório de Som: presets, sound banks, nota pedal, drum editor, rhythm study e bioacoustic lab.
- Mixer: mixer e medidores.

A navegação altera somente a visibilidade dos painéis via classe dedicada `workspace-inactive`; não manipula o estado interno `hidden` dos módulos, que é usado pela aplicação para mostrar/esconder editores contextuais.

## Estratégia visual

- Remover textos explicativos persistentes e metadados decorativos; manter labels, valores, feedback e nomes de controles.
- Manual dentro da área Ajuda Rápida.
- Superfícies mais planas, menos brilho permanente e melhor uso de espaço negativo.
- Toolbars flexíveis com wrap e min-width: 0.
- Grids de parâmetros adaptáveis; painéis longos em uma coluna no mobile.
- As matrizes conservam sua estrutura bidimensional, com rolagem local, sem contaminar o viewport.
- Paisagem mobile recebe regras próprias por altura, não apenas por largura.

## Engajamento saudável

Estimular exploração por feedback sonoro/visual imediato, estados ativos claros, controles previsíveis e baixo atrito. Não adicionar loops de recompensa, contadores de sequência, urgência ou técnicas de retenção compulsiva.

## Preservação

Nenhuma alteração nos módulos de áudio, teoria, sequenciamento, gravação, presets, persistência ou modelo de sessão. Alterações limitadas a HTML de apresentação, CSS, navegação de espaço de trabalho, textos de Ajuda Rápida, traduções e cache da interface.

## Verificação

Testes de contrato para estrutura/nav/ajuda, suíte Node completa, syntax check, preparação Pages e inspeção real em 320×700, 390×844, 844×390 e 1366×900. O viewport não pode apresentar overflow horizontal; a rolagem local das matrizes é a exceção intencional.
