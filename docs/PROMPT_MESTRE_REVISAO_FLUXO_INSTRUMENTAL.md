# PROMPT MESTRE — INSECTARIUM
## Auditoria e implementação do fluxo instrumental, sequenciadores, controles contínuos e roteamento de áudio

**Projeto:** dragoproducoes-web/insectarium  
**Base:** branch main atual; implementar em branch própria, PR revisável, integrar somente após testes verdes.  
**Objetivo central:** o INSECTARIUM deve se comportar como um instrumento musical tocável, com resposta imediata aos gestos, e não como um editor de presets em que se altera configuração para só perceber o resultado depois.

---

## 1. ORDEM DE TRABALHO — SUPERPOWERS OBRIGATÓRIO

Use Superpowers nesta ordem:
1. using-superpowers
2. brainstorming — as decisões funcionais deste prompt já estão definidas; não reabrir perguntas respondidas.
3. systematic-debugging — reproduzir cada falha no código e rastrear o caminho de dados/áudio até a causa.
4. writing-plans — decompor por entregas testáveis.
5. test-driven-development — para cada correção: escrever teste, confirmar RED, implementar o menor patch, confirmar GREEN.
6. verification-before-completion — nenhum sucesso pode ser declarado sem o log real.

Trabalhe por branch. Faça commits pequenos e focados. Não reescreva o projeto. Não use soluções de fachada: todo controle visual precisa alterar o modelo e/ou AudioParams reais do motor.

## 2. REGRAS DE PRESERVAÇÃO

Não remover nem substituir:
- Motor de áudio Web Audio, scheduler e relógio de áudio existentes.
- Fontes SYNTH, DRUM e BIOACOUSTIC coexistindo na mesma matriz.
- Os sete motores PULSE, TONE, NOISE, FM, ADD, SUB e GRANULAR.
- Drum Kit de dez peças, choke groups, BIOACOUSTIC OBJECT LAB, sound banks BioPunkPrei e Dragon Fly.
- Randomizadores individuais e LIVE / LIVE ALL.
- Presets versionados, samples, gravações, microfone e exportação WAV.
- Estudos rítmicos documentados, sete idiomas e o manual.
- Rota de captura/gravação que já funciona.

Não alterar a identidade visual aprovada além do necessário para hierarquia, acessibilidade, legibilidade, resposta de toque e organização dos módulos.

## 3. CORRIGIR A DURAÇÃO DA GRADE E DO LOOP

A assinatura do compasso (numerador/denominador) e a duração do loop são conceitos diferentes.

Adicionar um seletor independente LOOP com 1, 2, 4 ou 8 compassos. A grade deverá exibir e percorrer todos os passos desses compassos:
- Passos por compasso = beatsPerBar × 16 / beatUnit.
- Passos totais = passos por compasso × loopBars.
- Máximo absoluto: 128 passos.
- Quando uma métrica impedir 8 compassos, desabilitar opções que excedam 128.
- Ao mudar métrica ou LOOP, preservar os passos existentes, manter posições comuns, completar com passos vazios ou truncar somente o que exceder.
- O sequenciador de pistas e o Drum Kit devem usar exatamente o mesmo tamanho de loop e o mesmo índice de passo.
- O scheduler deve reiniciar somente ao fim do loop escolhido, e a indicação visual do playhead deve percorrer a grade inteira.
- Sessões antigas sem loopBars devem migrar para 1 compasso.
- Mostrar claramente a métrica, a quantidade de compassos e o total de passos.

Não confundir mudança de assinatura com mudança de comprimento do loop. BPM continua referenciado à semínima.

## 4. MANUAL VISÍVEL NO IPHONE VERTICAL

O botão MANUAL não pode desaparecer em viewport móvel.
- Em desktop/tablet, manter o controle atual.
- Em telas estreitas, compactar para um botão M reconhecível, mantendo Ajuda Rápida e Idioma.
- O botão deve abrir o mesmo diálogo/modal existente.
- Garantir safe areas, alvos de toque e ausência de colisão com marca, idioma ou Ajuda.
- Testar pelo menos 320, 360, 390 e 430 CSS px em orientação retrato.
- Não esconder funcionalidades para “limpar” o cabeçalho.

## 5. APROXIMAR OS SEQUENCIADORES

Na leitura vertical da página, PATTERN MATRIX e DRUM KIT SEQUENCER precisam ficar em sequência, imediatamente próximos.
- Mover as seções existentes no DOM, não duplicá-las.
- Não quebrar IDs, event listeners, renderizadores nem estado.
- Manter DRUM PIECE LAB, BIOACOUSTIC OBJECT LAB e RHYTHM STUDIES em seus próprios painéis.
- A grade principal e a bateria precisam deixar explícito que compartilham BPM, métrica e comprimento de loop.
- A hierarquia deve facilitar a passagem visual de uma matriz para a outra sem rolar por vários laboratórios intermediários.

## 6. MAPA MODULAR DO FLUXO DE ÁUDIO — REAL, NÃO DECORATIVO

Construir um mapa para o canal selecionado no Mixer. O mapa precisa mostrar origem, caminho em ordem e destino efetivos do grafo Web Audio.

Representação esperada:

**Pista**
VOICE SOURCE → TRACK LEVEL / PAN → [FX em ordem editável] → MASTER SUM

**Drum Bus**
10 KIT VOICES → DRUM BUS → [FX em ordem editável] → MASTER SUM

**Master**
MASTER SUM → [FX em ordem editável] → MASTER FADER → LIMITER → DEVICE OUTPUT

Regras:
- Mostrar os módulos ligados/desligados e a ordem real da cadeia.
- Cada módulo EQ, compressor, reverb e delay deve ser um estágio com entrada e saída próprias.
- Permitir reordenar por ações para cima/baixo, acessíveis por toque e teclado. Drag-and-drop pode ser adicional, nunca a única forma.
- A mudança deve reconectar o grafo de áudio real imediatamente, inclusive durante PLAY, sem interromper o scheduler nem recriar DSP nodes.
- A ordem deve ser persistida na configuração FX de cada pista, Drum Bus e Master.
- Sessões antigas recebem ordem padrão EQ → Compressor → Reverb → Delay.
- Bypass precisa manter caminho seco transparente.
- O limiter master aparece no mapa como último estágio fixo de segurança, fora da lista reordenável. Explicar isso no rótulo.
- O mapa deve refletir canais SYNTH, DRUM e BIOACOUSTIC: fontes distintas, mesmo destino de bus quando aplicável.

Não implementar apenas um diagrama estático. Provar em testes que reordenar modifica as conexões AudioNode no caminho de sinal.

## 7. FADERS E CONTROLES — RESPOSTA DE INSTRUMENTO

Faders não podem atuar somente sobre o objeto de sessão ou o próximo preset. O toque deve produzir mudança sonora imediata sempre que houver um equivalente de AudioParam vivo.

### 7.1 Volume e panorama por pista
- Criar bus de pista persistente com ganho e panorama próprios antes do channel strip.
- Todo som daquela pista (SYNTH, DRUM ou BIOACOUSTIC) atravessa esse bus.
- Volume e panorama atualizam AudioParams em tempo real, inclusive notas já soando.
- Não multiplicar track.volume/velocity em dois lugares diferentes.
- Ao remover pista, desconectar seus buses e limpar referências.

### 7.2 Controles do sintetizador
- Auditar cada controle da aba VOICE e verificar se está ligado a parâmetro sonoro real.
- Frequência, cutoff, ressonância, FM ratio/index, velocity, pan e controles equivalentes devem atualizar vozes ativas quando tecnicamente representáveis por AudioParams.
- Ataque/decay e granular que dependem de eventos já disparados devem ter comportamento definido; não simular atualização impossível.
- Não usar queueSave() como substituto de atualização do áudio.
- Não criar um botão APPLY obrigatório para ouvir um gesto contínuo.
- Controles de macro dos bancos devem refletir mudanças de timbre no motor imediatamente; não deixar macros apenas alterarem metadata/preset.

### 7.3 Drum Kit
- Os faders LEVEL e PAN de cada slot devem atualizar os golpes que ainda estão soando e os golpes futuros.
- Atualizar vozes ativas por slot ID; limpar corretamente no onended, choke e STOP.
- Choke groups precisam continuar funcionando.
- Não interromper o relógio do sequenciador ao mover um fader.

### 7.4 Mixer FX
- Cada range input precisa atualizar o AudioParam associado durante o gesto.
- Verificar todos os campos: EQ, compressor, reverb, delay, sync/division e limiter master.
- Não deixar controles com valores visuais que não alterem o som.
- Valores e unidades devem continuar refletindo o estado real.
- Se uma variável é de segurança e não pode ser movida para outro estágio, explicar no mapa.

### 7.5 Sensação de execução
Priorizar gestos de performance: faders acessíveis, mudança contínua sem salvar preset, feedback visual imediato, sem re-render desnecessário que roube o foco/gesto ou faça o slider saltar. Persistência pode ocorrer em segundo plano, mas não pode bloquear o som.

## 8. TESTES OBRIGATÓRIOS

Criar testes que comprovem comportamento, não somente presença de strings:
- Loop: 1/2/4/8 compassos, limite 128, preservação de padrões, sincronismo de matrizes.
- Manual: acionador presente em layout mobile, sem regra que o oculte.
- Layout: Pattern Matrix imediatamente adjacente ao Drum Kit Sequencer.
- FX: ordem padrão, normalização de ordem inválida/duplicada, e grafo real mudando após reordenação.
- Bypass: caminho seco funciona quando FX desligado.
- Live performance: AudioParam de ganho/pan da pista muda em setSession e afeta fontes SYNTH/DRUM/BIOACOUSTIC.
- Drum Kit: ganho/pan de vozes ativas por slot mudam após mover faders.
- Regressões: scheduler, gravação, microphone capture, randomizador LIVE, presets, sound banks e idiomas continuam funcionando.

Executar:
npm test
npm run check
Build e preparação do Pages pelo workflow oficial.

## 9. CONDIÇÕES DE ENTREGA

- PR com escopo, causas encontradas, arquivos, testes e limitações.
- Auditoria do diff antes do merge.
- Nenhuma mudança em main antes de todos os checks exigidos passarem.
- Merge da PR validada.
- Deploy do GitHub Pages confirmado pelo workflow e pelo commit de produção.
- Incrementar cache do service worker.
- Link final do app e do PR/commit.
- Declarar explicitamente que o teste físico no iPhone ainda precisa ser feito pelo usuário, se não houve execução real no aparelho.
- Nunca dizer que áudio foi validado fisicamente com base apenas em testes unitários.

## 10. CRITÉRIO DE ACEITAÇÃO PRINCIPAL

O usuário deve conseguir:
1. Escolher uma métrica e independentemente escolher 1, 2, 4 ou 8 compassos de loop.
2. Tocar e ajustar volume/pan/filtros/FX em movimento, ouvindo a alteração enquanto a nota está viva.
3. Ver o caminho do áudio do canal selecionado, entender a ordem e mudá-la sem parar o PLAY.
4. Navegar pela Pattern Matrix e Drum Kit Sequencer como duas áreas consecutivas.
5. Abrir MANUAL em iPhone retrato sem trocar para landscape.

Se um controle não puder mudar uma nota já disparada por limitação física do evento agendado, deixar isso tecnicamente claro e garantir que afete o próximo evento sem reload, preset ou reinicialização.
