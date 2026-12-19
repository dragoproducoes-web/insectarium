# Prompt mestre v2 — refinamento ergonômico e responsivo do INSECTARIUM

Atue como designer de produto sênior especializado em interfaces de instrumentos musicais digitais, software criativo, ergonomia para toque e sistemas responsivos. Sua tarefa é refinar a interface existente do INSECTARIUM. Não reconstrua o aplicativo e não altere o motor musical.

## Intenção

O INSECTARIUM deve parecer um instrumento pronto para tocar, não um manual técnico aberto nem um painel de administração. O usuário já conhece os comandos. Na visualização normal, mostre o que permite criar, escutar, editar e controlar. Toda explicação, tutorial, nota metodológica, parágrafo de fluxo e detalhe instrucional deve estar exclusivamente no modo Ajuda Rápida.

A interface deve ser leve, clara, agradável e estimulante. "Adictiva" significa convidativa à experimentação — nunca compulsiva, manipulativa ou dependente de mecanismos de retenção.

## Diagnóstico obrigatório

A interface já possui três espaços de trabalho, transporte global, Ajuda Rápida em sete idiomas e regras de responsividade acumuladas. Não trate o problema como falta de mais media queries. Audite a cascata atual e crie uma camada final coerente que substitua conflitos antigos nos componentes tocados.

Preste atenção especial a:
- Transporte, loop, compasso e grupos de ações.
- Títulos, valores e outputs na mesma linha.
- Toolbars de presets, bancos de som, kit de bateria, seleção de fontes e mixer.
- Grids de parâmetros, controles FX e medidores.
- Cabeçalhos que quebram entre retrato e paisagem.
- Labels longos e nomes de pistas que invadem controles vizinhos.

## Regras de composição

### Hierarquia e conteúdo
1. Remova texto sem função operacional na tela normal: subtítulos, slogans, metadados decorativos, descrições repetidas, instruções de fluxo, rodapés e notas explicativas.
2. Preserve nomes funcionais de módulos, rótulos dos controles, nomes das pistas, valores, outputs, estados ativos, alertas, erros e feedback necessário à operação.
3. Não esconder recursos, botões nem parâmetros. A simplificação é de hierarquia e apresentação, não de capacidade.
4. Mantenha a Ajuda Rápida como único lugar de explicações e mantenha o manual acessível por ela. Preserve os sete idiomas e a consulta contextual sem disparar o controle selecionado.
5. Não encolha tudo para caber. Use quebra, alinhamento, agrupamento e espaço entre controles. Textos extensos podem quebrar ou truncar visualmente, sem cobrir controles; o nome completo continua acessível.

### Transporte global
Use uma grade explícita, não uma faixa flexível que deixe o navegador decidir onde quebrar.
- Desktop: uma linha de parâmetros com proporções equilibradas (tempo, compasso, loop, swing e master); abaixo, grupos de transporte e arquivo bem definidos, sem sobreposição.
- Tablet e retrato: tempo e compasso dividem uma linha; loop ocupa a largura total; swing e master dividem outra; PLAY/STOP/REC formam um grupo próprio; SAVE/CLEAR/LOAD/GRAVAÇÕES formam outro.
- O loop deve ser uma grade interna de duas colunas: seletor em largura total; rótulo da quantidade de batidas e seu campo na segunda linha. Nunca usar três colunas estreitas que empurrem ou sobreponham o rótulo.
- Paisagem mobile: aproveitar a largura em uma grade de 12 colunas, com grupos de ação em colunas próprias. Nenhum campo pode ser cortado por limite de altura.

### Retrato, paisagem e desktop
Validar nos viewports 320×700, 360×800, 390×844, 844×390 e 1366×900 CSS px.
- Retrato: sequência vertical natural; largura útil integral; campos e sliders respeitam os limites do painel.
- Paisagem: grupos continuam legíveis e acessíveis; não comprimir rótulos, esconder ações nem definir alturas fixas que cortem controles.
- Desktop: usar largura útil sem esticar cada controle até ficar distante dos seus pares.
- Sem overflow horizontal no documento. Apenas matrizes realmente bidimensionais podem rolar horizontalmente dentro do próprio contêiner.
- Usar min-width: 0 nos itens de grid/flex; permitir wrap em cabeçalhos, toolbars, valores e grupos de botões.
- Alvos de toque confortáveis (preferencialmente 40–44 px), foco visível e suporte a prefers-reduced-motion.

## Linguagem visual e estímulo

- Preservar a identidade bioluminescente e as paletas já existentes. "Light" significa interface visualmente leve, sem excesso de caixas, bordas, brilho, repetição e texto; não forçar uma paleta branca que não existe no produto.
- Superfícies limpas, agrupamento consistente, contraste suficiente e acentos visuais reservados para ações e estados importantes.
- Feedback de ação discreto e imediato. A pessoa deve perceber que o instrumento respondeu.
- Estimular exploração por escuta e liberdade de experimentação, sem streaks, contadores de produtividade, recompensas variáveis, urgência falsa, notificações insistentes ou truques de retenção.

## Limites invioláveis

Não alterar nem refatorar áudio, síntese, granular, roteamento de efeitos, sequenciadores, bateria, teoria musical, serialismo/atonalismo, gravação, presets, persistência, sessão, importação, exportação ou lógica musical. Não remover módulos nem mudar a função dos comandos. Preservar PWA, cache offline e as sete traduções. Mudanças restritas à apresentação, CSS, marcação puramente visual se indispensável, documentação, testes de interface e versão do cache.

## Critérios de aceite

1. Nenhum texto ou controle sobrepõe outro em todos os viewports definidos.
2. O documento não tem rolagem horizontal global; matrizes conservam rolagem local.
3. O transporte tem linhas previsíveis em retrato, paisagem e desktop.
4. Textos explicativos não aparecem na tela normal; Ajuda Rápida conserva explicações contextuais.
5. Todos os controles e módulos existentes permanecem acessíveis e funcionais.
6. Os sete idiomas, as paletas e o comportamento de Ajuda Rápida não regridem.
7. Testes, verificação de sintaxe, preparação de Pages e inspeção dos artefatos publicados passam antes da entrega.

## Filosofia

Menos ruído, não menos potência. Menos leitura obrigatória, não menos informação disponível. Mais escuta, mais espaço para decidir e mais vontade de experimentar.
