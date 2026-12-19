# Plano — refinamento da interface INSECTARIUM

## Tarefa 1 — Contrato automatizado de layout
- Criar `tests/interface-layout.test.mjs`.
- Verificar existência e ordem do transporte global e dos três botões de espaço.
- Verificar atribuição correta dos painéis a cada espaço, manual dentro de Ajuda Rápida e painéis com `data-help-id`.
- Verificar contrato CSS para reflow, layout de paisagem, ocultação de textos explicativos e overflow horizontal local/global.
- Rodar o workflow Validate no branch e confirmar que os testes falham pelos contratos ainda ausentes.

## Tarefa 2 — Navegação e marcação HTML
- Adicionar seletor compacto de três espaços logo após o transporte.
- Marcar os módulos com `data-workspace` sem alterar seus IDs, conteúdo funcional ou classes `hidden`.
- Colocar inspector e painéis condicionais no espaço Sequenciador; laboratórios no espaço Laboratório de Som; mixer no espaço Mixer.
- Mover o botão Manual para o painel Ajuda Rápida e retirar slogan/versão da área permanente.

## Tarefa 3 — Navegação de espaços
- Implementar `bindWorkspaceNavigation()` em `src/app.js`.
- Ativar Sequenciador por padrão.
- Trocar `workspace-inactive` sem tocar na classe `hidden` usada pelos editores internos.
- Atualizar `aria-pressed`, foco e estado visual; chamar a função durante inicialização.

## Tarefa 4 — Ajuda contextual
- Adicionar `data-help-id` aos painéis e descrições específicas em `src/quick-help.js`.
- Preservar o fallback multilíngue existente.
- Adicionar traduções para rótulos dos três espaços em `src/i18n.js`.
- Manter explicações operacionais somente pelo modo Ajuda Rápida.

## Tarefa 5 — Consolidação responsiva
- Adicionar uma folha final de regras responsivas coerentes ao fim de `styles.css`.
- Resolver cabeçalho, transporte, presets, sound bank, toolbars, inspector, tabs, parâmetros, mixer e grids.
- Manter scroll horizontal somente nas matrizes quando necessário.
- Remover textos descritivos da visualização normal via regras de apresentação; manter o conteúdo no DOM e acessível pela ajuda contextual.

## Tarefa 6 — Cache e verificação
- Incrementar a versão do cache do service worker.
- Executar toda a suíte Node e `npm run check` no workflow GitHub Actions.
- Inspecionar o site publicado em retrato, paisagem e desktop.
- Confirmar que nenhum módulo de áudio ou lógica musical entrou no diff.
- Abrir PR, revisar diff e checks, mesclar e verificar o deploy final do Pages.

## Foco de revisão
- A navegação não pode desfazer `.hidden` de editores condicionais.
- A troca de idioma precisa atualizar os rótulos da navegação e a Ajuda Rápida.
- A rolagem horizontal da matriz deve permanecer local e a página não pode adquirir largura excedente.
- Em paisagem com altura reduzida, nenhuma toolbar pode cortar botões ou sliders.
- Mover o Manual não pode quebrar seu listener nem permitir que o modo ajuda intercepte o próprio botão.
