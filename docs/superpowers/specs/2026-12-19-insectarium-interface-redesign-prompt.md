# Prompt mestre — redesign responsivo e minimalista do INSECTARIUM

Atue como designer de produto sênior, especialista em interfaces de instrumentos musicais digitais, sistemas criativos, ergonomia mobile e design responsivo. Reorganize a interface do INSECTARIUM sem alterar o motor musical.

## Objetivo

Transformar a interface em um ambiente de criação simples, leve, estimulante e imediatamente legível. O usuário já conhece os comandos: a tela principal deve mostrar os controles e os estados necessários para criar, não ensinar o que cada botão faz. Toda explicação, tutorial, nota de rodapé, instrução de fluxo ou texto contextual deve ficar disponível somente pelo modo **Ajuda Rápida**.

O resultado deve parecer um instrumento musical claro e agradável, não um painel administrativo cheio de instruções.

## Princípios de interface

1. Hierarquia antes de decoração. Remova ruído visual, textos repetidos, subtítulos técnicos, slogans, metadados decorativos e bordas/sombras que não ajudem a localizar ou operar algo.
2. Preserve rótulos funcionais, valores, medidores, estados, nomes de pistas, nomes de módulos e feedback operacional. Não esconda recursos nem torne comandos frequentes difíceis de alcançar.
3. Use divulgação progressiva: explicações e detalhes pouco frequentes só aparecem quando o usuário ativa Ajuda Rápida ou abre o módulo correspondente.
4. Não reduza a interface a fontes minúsculas. Use espaçamento, alinhamento, agrupamento e quebra responsiva para resolver densidade.
5. Mantenha a identidade bioluminescente do INSECTARIUM, mas com superfícies mais limpas, menos efeitos permanentes, contraste claro e acentos reservados para ações/estados importantes.
6. Toda ação deve dar retorno visual imediato e discreto. O uso deve convidar à experimentação e à descoberta, sem recompensas artificiais, pressão, notificações insistentes, streaks, timers compulsivos ou mecanismos de retenção manipulativa.

## Arquitetura da tela

- Cabeçalho compacto: marca INSECTARIUM, Ajuda Rápida, idioma e paleta. Retire slogan/subtítulo e identificadores decorativos. O acesso ao manual fica dentro da área Ajuda Rápida, não como explicação concorrente no cabeçalho.
- Transporte global persistente: tempo, compasso, loop, swing, volume master, play/stop/rec e ações de arquivo. Os controles podem quebrar em linhas organizadas; nunca podem se sobrepor ou ficar espremidos.
- Navegação principal com três espaços claros:
  - **SEQUENCIADOR**: matriz principal, sequenciador do kit de bateria, editor da pista selecionada e painéis de parâmetros vinculados à pista.
  - **LABORATÓRIO DE SOM**: presets, bancos de som, nota pedal contínua, laboratório de peças de bateria, estudos rítmicos e objetos bioacústicos.
  - **MIXER**: canais individuais, drum bus, master e medidores.
- Apenas o espaço escolhido fica visível, mas todos os recursos permanecem acessíveis pela navegação. O transporte global e a Ajuda Rápida permanecem disponíveis em todos os espaços.

## Ajuda Rápida

- O botão especial **? AJUDA RÁPIDA** é a única superfície para explicações.
- No modo de consulta, tocar/apontar para um controle mostra seu nome e explicação sem acionar o controle.
- Adicione explicações específicas aos painéis e módulos, não apenas aos botões.
- Preserve o comportamento de teclado, Escape, foco e os sete idiomas já suportados.
- Mova o acesso ao manual para dentro do painel Ajuda Rápida.
- Na interface normal, esconda textos explicativos persistentes: introduções, notas, parágrafos de fluxo, descrições de patch, rodapés, instruções e pequenos textos repetidos. Não esconda labels de controles, outputs, estados nem mensagens de erro/sucesso.

## Regras responsivas

Validar, no mínimo, em 320×700, 390×844, 844×390 e 1366×900 CSS pixels:
- Retrato: fluxo em uma coluna, cabeçalho e controles quebram sem colisão; campos e sliders ocupam sua própria largura.
- Paisagem mobile: aproveitar largura sem fazer botões, rótulos ou valores disputarem a mesma linha; nenhuma altura fixa deve cortar controles.
- Desktop: usar largura disponível com limites de leitura e grids equilibrados; não esticar controles até ficarem dispersos.
- A página não pode ter overflow horizontal global. Somente matrizes genuinamente bidimensionais podem rolar dentro de seus próprios contêineres.
- Textos longos devem quebrar, abreviar visualmente ou ser truncados com acesso ao nome completo, nunca invadir o controle vizinho.
- Todos os painéis, toolbars, tabs, grids, selects, outputs e grupos de botões precisam de min-width: 0 e regras explícitas de wrap quando necessário.
- Alvos de toque confortáveis, foco visível, sem depender exclusivamente de cor e respeito a prefers-reduced-motion.

## Limites invioláveis

Não alterar áudio, síntese, granular, roteamento de efeitos, sequenciadores, teoria musical, serialismo/atonalismo, gravação, presets, persistência, sessão, exportação, importação ou lógica musical. Não remover módulos. Não mudar a função dos comandos. Não substituir o motor nem reescrever a aplicação. A mudança é de apresentação, navegação entre áreas e disponibilidade contextual de explicações.

## Critérios de aceite

1. Nenhum texto ou controle se sobrepõe nos quatro tamanhos definidos.
2. O documento não exige rolagem horizontal global; matrizes podem rolar localmente.
3. As três áreas exibem apenas seus próprios módulos e a navegação funciona por toque e teclado.
4. Transporte, dados, controles e áudio continuam funcionando exatamente como antes.
5. Ajuda Rápida contém explicações contextuais de controles e de módulos nos sete idiomas, com fallback seguro.
6. Nenhuma explicação operacional fica permanentemente espalhada na interface padrão.
7. Testes, checagem de sintaxe, preparação para Pages e inspeção visual responsiva passam antes da publicação.
