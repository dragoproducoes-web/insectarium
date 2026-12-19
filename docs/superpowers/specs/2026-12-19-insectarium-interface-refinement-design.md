# Design — segunda lapidação responsiva e minimalista do INSECTARIUM

## Intenção
A interface precisa funcionar como instrumento musical: o foco é criar e escutar. Os usuários já conhecem os comandos; explicações e instruções persistentes competem com a atividade principal. A simplificação remove ruído, nunca recursos.

## Estado atual observado
O produto já tem três workspaces, transporte global, Ajuda Rápida com descrições por painel/controle em sete idiomas e uma primeira camada de concisão. O CSS acumulou dezenas de media queries e ajustes sucessivos. O transporte termina em flex-wrap com grupos largos, enquanto a composição interna do loop mantém três colunas estreitas. Títulos, valores, toolbars e grids têm diversas origens de estilo e breakpoints históricos, tornando a quebra dependente da cascata.

## Abordagens consideradas
1. Acrescentar mais exceções aos breakpoints existentes. Menor diff inicial, mas prolonga a cascata concorrente e torna a próxima colisão mais provável.
2. Reescrever toda a folha de estilos e o HTML. Poderia limpar a estrutura de uma só vez, mas traz risco desnecessário para uma aplicação grande e funcional.
3. Acrescentar uma camada final pequena, explicitamente autoritativa, limitada aos componentes responsivos e às densidades de texto. **Escolhida:** resolve a cascata sem reestruturar o app ou tocar no motor.

## Decisão de design
- Manter os três workspaces e o transporte global.
- Compor o transporte com grid de 12 colunas no desktop, 6 colunas em telas estreitas e regras próprias para paisagem de pouca altura.
- Em retrato, separar parâmetros e ações em grupos/linhas próprios; loop usa seletor numa linha e beats numa segunda linha de duas colunas.
- Em paisagem, distribuir os cinco parâmetros e dois grupos de ações pela largura, sem altura fixa nem corte.
- Padronizar min-width:0, wrap, alinhamento de label/output e grids flexíveis em toolbars, parâmetros, mixer e cabeçalhos.
- Preservar rolagem horizontal apenas dentro das duas matrizes rítmicas.
- Remover instrução persistente por seletores de apresentação específicos; manter controles, valores, estados e feedback.
- Preservar esquema bioluminescente, três paletas, sete idiomas e Ajuda Rápida.
- Incrementar cache PWA para v27.

## Engajamento saudável
A interface deve convidar à exploração por feedback direto, previsibilidade, controle do usuário e boa legibilidade. Não implementar recompensa variável, streaks, urgência falsa, notificações ou padrões manipulativos.

## Não objetivos / limites
Sem qualquer alteração de áudio, síntese, sequenciamento, bateria, teoria musical, gravação, presets, sessão, persistência, importação/exportação ou lógica funcional. Sem remoção de controles. Sem nova paleta ou redesenho de marca.

## Verificação
Contratos CSS/HTML dedicados; suíte Node completa; syntax check; Pages preparation; CI do GitHub; inspeção dos arquivos publicados. Viewports-alvo: 320×700, 360×800, 390×844, 844×390 e 1366×900. Não declarar teste visual físico em dispositivo se ele não ocorreu.
