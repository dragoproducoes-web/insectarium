# PROMPT MESTRE — INSECTARIUM: RESTAURAÇÃO DA TEORIA, PERFORMANCE LIVE E LOOPS IRREGULARES

**Repositório:** dragoproducoes-web/insectarium  
**Base auditada:** main em 8099c5fb0f0d167bd88fd4e0ae4f70311ff06cb0  
**Branch de trabalho:** fix/insectarium-theory-live-irregular-loops  
**Objetivo:** recuperar a experiência musical que se perdeu na interface, corrigir o fluxo de dados entre sequenciadores, editores e motor de áudio e transformar cada pista em instrumento realmente tocável. Não redesenhar o produto nem remover recursos existentes.

## ORDEM OBRIGATÓRIA — SUPERPOWERS
1. using-superpowers.
2. brainstorming: as intenções funcionais abaixo já foram definidas; não reabrir perguntas respondidas.
3. systematic-debugging: rastrear UI → estado da sessão → scheduler → voz ativa → grafo Web Audio.
4. escrever especificação e plano em docs/superpowers.
5. TDD: teste RED real antes de cada correção, GREEN depois.
6. revisão integral, npm test, npm run check, build Pages, validação e deploy.
7. trabalhar em branch; abrir PR; não publicar código com testes falhando.
8. nunca declarar teste físico de iPhone se não foi realizado.

## A. PRESERVAÇÃO E RECUPERAÇÃO HISTÓRICA
Auditar commits, diffs, árvores e arquivos das versões 2.7, 2.8, 2.9, 3.0, 3.1.1 e atual. Comparar especialmente index.html, src/app.js, src/music-theory.js, src/core.js, src/audio.js, src/drum-audio.js, src/bioacoustic-audio.js, src/bioacoustics.js, src/sound-banks.js, src/i18n.js, styles.css e testes.

Não assumir que recurso foi apagado só porque não aparece. Distinguir:
- código ausente;
- markup existente mas fora do contêiner/fluxo esperado;
- painel escondido por CSS/estado de abas;
- listener não conectado;
- estado alterado sem atualizar áudio;
- parâmetro aplicado somente a eventos futuros;
- funcionalidade disponível em uma versão antiga, mas perdida na integração.

O módulo src/music-theory.js, o catálogo de escalas e os controles TONAL/ATONAL/SERIAL existem no HEAD atual. A auditoria inicial indica que pitchPanel foi colocado fora da seção .inspector e depois do fechamento da seção, embora a navegação de abas e o código tentem controlá-lo como painel do editor. Corrigir a estrutura DOM e o fluxo visual; não recriar cegamente o módulo nem duplicar IDs. Verificar também se CSS, i18n e eventos estão associados a esse painel.

Listar em documento de auditoria todos os recursos encontrados em versões anteriores e o status: preservado, restaurado, corrigido, substituído justificadamente ou pendente. Não remover nenhum recurso funcional para simplificar a interface.

## B. TEORIA MUSICAL COMO REGRA GLOBAL DA COMPOSIÇÃO
A teoria musical deixa de ser um recurso isolado de uma pista. Deve governar a composição inteira quando o modo tonal está ativo.

Interface do painel PITCH / THEORY:
- Modo TONAL ou ATONAL.
- Tônica/centro tonal.
- Escala/coleção, catálogo agrupado e pesquisável por família/tradição.
- Extensão de oitavas.
- Serialismo dodecafônico: linha, P/I/R/RI e transposição.
- Atonalismo por coleção livre, sem hierarquia tonal.
- Exibição visual da coleção, classes de altura, intervalos e centro tonal.
- Cor da escala e tônica devem ser calculadas a partir da seleção real, não decorativas.
- Botão gerar sequência, nova série, limpar sobrescritas e randomização.
- Explicar claramente quando uma coleção é uma aproximação temperada (24-EDO/12-TET) e não uma afinação tradicional autêntica.

**Regra global tonal:** ao selecionar TONAL + tônica + escala, TODAS as pistas melódicas/afinadas da obra devem obedecer inexoravelmente a essa coleção: todas as pistas SYNTH, fontes DRUM que tenham altura controlável, BIOACOUSTIC e patches BioPunkPrei/Dragon Fly que gerem altura. Não basta gerar notas em uma pista. A alteração deve atualizar as notas já programadas, as notas futuras e as sequências de altura sem destruir padrões rítmicos. O estado global pertence à sessão e é persistido.

A escala deve filtrar a altura de cada evento na origem do gerador, não aplicar uma correção visual ou pós-processamento que deixe notas fora da coleção. Se houver uma pista deliberadamente independente, ela só pode ignorar a regra com um override explícito, visível e desativado por padrão. Por padrão, não existe escape silencioso.

**Regra atonal:** quando o modo global for ATONAL, remover a hierarquia de tônica e aplicar a coleção livre selecionada a todas as fontes afinadas. Quando o método for SERIAL, a linha dodecafônica e sua forma/transposição governam as alturas da obra de acordo com a regra serial; não misturar aleatoriamente notas tonais. Garantir rotação/continuidade correta da série através de loops com qualquer quantidade de beats, inclusive não múltiplos de 12.

**Atenção:** instrumentos de percussão não afinados continuam preservando sua função rítmica; não inventar transposição obrigatória de ruído/impacto sem parâmetro de pitch. Se a peça de bateria expuser pitch/tuning, esse controle deve obedecer à coleção global.

A seleção da escala precisa produzir efeito audível imediatamente. A cor do teclado/grade/indicadores deve refletir as classes permitidas, a tônica e notas efetivamente geradas.

## C. LOOPS IRREGULARES — BEATS EXATOS, NÃO APENAS COMPASSOS
A fórmula de compasso e a duração do loop são variáveis independentes.

Adicionar **BEATS IN LOOP** (quantidade exata de beats por loop), permitindo selecionar e digitar valores inteiros livres dentro do limite técnico. O usuário deve conseguir, por exemplo, 5, 7, 11, 13, 17, 19 ou qualquer outra quantidade permitida — sem precisar fingir que isso representa compassos inteiros.

- Numerador/denominador definem a métrica e agrupamento visual, não limitam a duração do loop.
- BEATS IN LOOP define a duração exata do ciclo.
- LOOP BARS/COMPASSES é apenas atalho opcional para 1, 2, 4 ou 8 compassos simétricos; ao escolher o atalho, calcular beats exatos e sincronizar o campo principal.
- Se o usuário editar beats manualmente, sair do estado de atalho e marcar o loop como CUSTOM/IRREGULAR.
- O grid usa subdivisions coerentes com beatUnit e subdivisão selecionável; o tamanho total da grade deriva de beatsInLoop × stepsPerBeat, com máximo absoluto de 128 passos.
- Se o valor exceder o limite, impedir com feedback claro; nunca truncar silenciosamente a intenção do usuário.
- Drum Kit e Pattern Matrix compartilham exatamente o mesmo número de passos, índice de playhead e ciclo.
- O scheduler fecha no último passo do loop, sem reiniciar ao fim de um compasso se o loop tiver mais beats.
- Mudanças durante PLAY devem entrar em vigor no limite seguro do próximo ciclo, preservando o estado e evitando salto audível.
- Preservar os passos comuns ao aumentar/diminuir a grade; completar com células vazias; ao reduzir, informar quantos passos excedentes serão removidos antes de confirmar.
- Persistir beatsInLoop e migrar sessões antigas usando loopBars × beatsPerBar.
- Mostrar métrica, beats exatos, barras equivalentes (quando exatas) e total de passos.
- Não converter loops customizados em compassos inteiros ao salvar/carregar/exportar.

## D. EDITOR DE PISTA ABAIXO DOS SEQUENCIADORES
Ordem de página desejada:
1. Transporte e parâmetros globais.
2. Bibliotecas/bancos e laboratórios de criação.
3. DRUM KIT SEQUENCER.
4. PATTERN MATRIX.
5. **TRACK / INSTRUMENT INSPECTOR imediatamente abaixo das duas matrizes.**
6. Mixer/roteamento.
7. Estudos e documentação, conforme fluxo que não intercale os dois sequenciadores e o editor de performance.

O inspector abaixo das matrizes deve ser um editor contextual da pista selecionada. Clicar no nome de qualquer pista da Pattern Matrix atualiza a seleção e todos os controles abaixo. Os controles devem sempre exibir o estado da pista indicada, nunca uma cópia independente ou um preset desconectado.

Para cada pista:
- Selecionar fonte: SYNTH, DRUM PIECE ou BIOACOUSTIC OBJECT.
- Mostrar parâmetros específicos da fonte selecionada.
- Faders contínuos de volume, pan, velocity e parâmetros de timbre.
- Parâmetros de síntese completos por engine (PULSE, TONE, NOISE, FM, ADD, SUB, GRANULAR).
- Pitch/theory global e overrides explícitos, quando permitidos.
- Controles LIVE por parâmetro e LIVE ALL.
- Randomize one-shot e randomização contínua configurável.
- Estado visual da pista selecionada, fonte, banco, engine e destino de FX.

Para as peças do DRUM KIT, após os sequenciadores deve haver editor contextual da peça selecionada (KICK, SNARE, hats, toms, clap, rim, shaker, metal etc.), com parâmetros de síntese completos, nível/pan e randomização. Selecionar uma peça no kit deve atualizar o editor abaixo. Alterar parâmetros deve atualizar o som da peça atribuída ao kit e suas pistas individuais, conforme a fonte, sem obrigar a recarregar preset ou clicar APPLY.

## E. CONTROLES LIVE REAIS — NENHUM PARÂMETRO ÓRFÃO
Fazer inventário de todos os controles range/select/checkbox/number nos módulos:
- track inspector;
- drum piece lab;
- drum kit;
- BIOACOUSTIC OBJECT LAB;
- BioPunkPrei;
- Dragon Fly;
- mixer FX e master;
- pitch/theory;
- parâmetros de randomização.

Para cada controle, registrar:
1. ID/controle.
2. Estado persistido que altera.
3. Função/engine que recebe o valor.
4. Se altera voz ativa, próximo evento ou apenas render futuro.
5. Se tem randomização one-shot.
6. Se tem LIVE on/off.
7. Teste que comprova o comportamento.

**Obrigatório:** todo parâmetro sintetizador/tímbrico editável deve ter botão randomize one-shot e toggle LIVE individual. Cada módulo deve ter LIVE ALL para randomizar seus parâmetros em conjunto. LIVE ALL não pode ser apenas um botão que altera metadados ou somente a pista selecionada por engano. O timer deve ser único/eficiente, cancelável e limpar entradas quando pistas/módulos forem removidos. Intervalo ajustável. Mostrar estado ativo e parâmetro-alvo.

Os randomizadores devem respeitar ranges, dependências e invariantes. Ex.: octaveHigh nunca menor que octaveLow; loop length nunca ultrapassa 128 passos; modo serial mantém linha de 12 classes; pitch não escapa da escala global; parâmetros de drum respeitam ranges da voz.

**Live audio:** alterações de controles devem atualizar AudioParams de vozes ativas quando houver equivalente real (gain, pan, oscillator frequency, filter cutoff/Q, FM depth/ratio, playbackRate etc.) e sempre atualizar os próximos eventos. Não usar queueSave ou render de preset como substituto da atualização de áudio.

## F. BIOPUNKPREI / DRAGON FLY / BIOACOUSTIC
Os macros e parâmetros dos bancos não podem ser apenas controles de preview ou metadata.
- Atribuir um patch à pista cria fonte e parâmetros vivos na sessão.
- Mover qualquer macro deve atualizar o modelo da pista e a voz ativa.
- O mesmo para todos os parâmetros individuais de BioPunkPrei e Dragon Fly.
- O randomizador LIVE deve existir em cada macro/param, e LIVE ALL no módulo.
- O editor deve mostrar claramente qual pista está recebendo as mudanças.
- Trocar a pista selecionada não pode redirecionar silenciosamente um LIVE randomizer que já estava ativo; cada automação guarda trackId e parameterKey.
- Preservar padrões e passos ao alterar timbre.

Para BIOACOUSTIC OBJECTS, parâmetros como frequency, rate, density, decay, resonance, roughness, modulation e brightness precisam ter comportamento contínuo real. O motor atual renderiza um AudioBuffer e usa playbackRate apenas para simular alteração de frequência; isso não é controle completo dos parâmetros. Implementar estratégia de voz viva:
- preferencialmente sintetizador procedural em AudioWorklet/AudioNode que calcule a forma de onda com parâmetros atualizáveis em tempo real;
- alternativa aceitável: granularização por blocos curtos com crossfade, cache e render assíncrono sem estalos, com substituição segura da voz;
- não regenerar BufferSource inteiro a cada gesto sem crossfade.
Todos os parâmetros devem mudar o som enquanto a voz está tocando, ou a UI deve declarar explicitamente a limitação física e atualizar o próximo evento. O objetivo aqui é live de verdade, não somente pitch shift.

## G. DRUM PIECE LAB E KIT
- Os parâmetros de síntese de cada peça devem alterar o timbre atribuído ao slot e as pistas DRUM individuais.
- Mudanças durante PLAY devem atualizar eventos ativos quando possível e o próximo golpe sempre.
- Nível e pan de cada slot alteram golpes ativos e futuros.
- Preservar choke groups e scheduler.
- Não confundir editor de peça (morfologia do timbre) com fader de mix do slot.
- Randomize individual e LIVE individual para cada parâmetro; LIVE ALL para a peça selecionada; randomização não pode desativar o sequenciador.
- Ao mudar peça selecionada, controles exibidos acompanham a peça, não um estado global perdido.

## H. TESTES E PROVAS DE ACEITAÇÃO
Testes automatizados devem validar comportamento real, não apenas procurar strings:
- DOM: pitchPanel dentro do inspector/tab container; aba THEORY visível e navegável; sem IDs duplicados.
- Escala global: alterar tônica/escala recalcula todas as pistas afinadas; nenhuma nota gerada fora da coleção; preservar padrões rítmicos.
- Atonal: coleção livre sem tônica; serial P/I/R/RI, transposição, continuidade para loops de 5/7/11/13/17 beats.
- Beats livres: 1..N conforme 128 passos, valores irregulares, métricas diversas, round-trip save/load/export, sincronismo Kit/Matrix, scheduler.
- Alterar beat count durante PLAY: mudança aplicada com segurança e playhead consistente.
- Inspector: clicar em pista altera seleção e todos os parâmetros abaixo correspondem ao trackId.
- Drum piece: alterar cada parâmetro atualiza timbre da peça e da pista correspondente.
- Bioacoustic: cada parâmetro afeta o sinal ativo; não somente frequency.
- BioPunk/Dragon Fly: macros e todos os parâmetros atualizam pista ativa e áudio.
- LIVE: toggles individuais e LIVE ALL por módulo; randomizadores respeitam ranges; stop cancela timers; remover pista não deixa timer órfão.
- Regressão: presets, sound banks, gravação, captura de microfone, exports, mixer, limiter, i18n, manual, iOS audio unlock e PWA.
- Rodar npm test, npm run check, workflow Pages build e deploy.

## I. CRITÉRIOS DE ENTREGA
- Criar auditoria histórica com lista do que estava antes, o que sumiu da interface e o que foi restaurado.
- Criar design e plano Superpowers em docs/superpowers/specs e docs/superpowers/plans.
- Implementar em branch e commits pequenos.
- Atualizar testes antes do código (RED → GREEN).
- Revisar diff e garantir que nenhuma funcionalidade anterior foi apagada.
- PR revisável; merge somente com checks verdes.
- Atualizar versão do cache Service Worker.
- Publicar no GitHub Pages e verificar o SHA de main e o workflow de deploy.
- Entregar URL do app, PR, commit e resumo das limitações.
- Não declarar áudio físico no iPhone como validado sem teste no aparelho.

## DEFINIÇÃO FINAL DE PRONTO
A obra começa a tocar em uma pista real do sequenciador. Selecionar outra pista faz o inspector abaixo das matrizes controlar exatamente aquela pista. Mexer em faders/parâmetros altera o som enquanto está tocando. Os controles LIVE individual e LIVE ALL randomizam de verdade. BioPunkPrei, Dragon Fly, Bioacoustic e Drum Piece Lab respondem em tempo real. A teoria selecionada governa a obra inteira. E o usuário pode escolher exatamente quantos beats há no loop, inclusive ciclos irregulares que não cabem em compassos simétricos. Nenhum desses pontos pode ficar somente documentado ou parcialmente conectado.
