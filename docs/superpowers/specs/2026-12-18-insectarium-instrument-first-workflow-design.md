# INSECTARIUM — fluxo instrumental, grade e roteamento modular

## Objetivo
Fazer o INSECTARIUM responder como instrumento tocável em tempo real, e não apenas como editor de presets. Corrigir a duração do loop, manter o manual acessível em iPhone vertical, aproximar visualmente os dois sequenciadores e tornar o processamento de áudio observável e reordenável.

## Problemas confirmados na auditoria
- A grade usa somente a duração derivada da fórmula de compasso; não existe controle independente de quantos compassos formam o loop.
- O CSS esconde o botão MANUAL abaixo de 480 px.
- EQ, compressor, reverb e delay são conectados numa ordem fixa dentro do motor de FX; reverb e delay são sends paralelos, não estágios reposicionáveis.
- O volume de pista e a velocidade são incorporados no nível das notas ao criá-las; alterações posteriores não afetam vozes já em execução.
- O panorama da pista é gravado no panner de cada nota, portanto também não acompanha o gesto durante a nota.
- Os faders de nível e panorama do Drum Kit alteram o modelo local, mas não atualizam os golpes já ativos.
- Pattern Matrix fica distante do Drum Kit Sequencer no DOM, separados por outros laboratórios.

## Design escolhido
1. **Duração do loop independente da métrica:** manter numerador/denominador como assinatura de compasso e adicionar loopBars (1, 2, 4 ou 8). A grade total será passos por compasso × loopBars, limitada a 128 passos. Sessões antigas migram para um compasso; redimensionamento preserva os passos comuns e preenche/trunca somente o excedente.
2. **Manual sempre acessível:** no iPhone vertical, manter um botão compacto M ao lado de Ajuda e Idioma; o mesmo diálogo atual continua sendo usado.
3. **Sequenciadores próximos:** mover Pattern Matrix para ficar imediatamente ao lado de Drum Kit Sequencer no fluxo da página, sem duplicar IDs nem mudar os motores.
4. **Cadeia FX configurável:** persistir uma ordem normalizada dos quatro módulos insertáveis EQ, compressor, reverb e delay. Cada módulo passa a ter entrada/saída próprias e bypass/mix local; a função de atualização reconecta os estágios sem recriar DSP nodes. A ordem é aplicada em tempo real e compartilhada por cada canal, pista, Drum Bus e Master. O limiter master permanece após a cadeia e antes da saída física, como proteção final.
5. **Mapa de sinal vivo:** mostrar a origem e o destino do canal selecionado, a ordem atual dos módulos, estágio final de master/limiter e controles acessíveis de mover para cima/baixo. O mapa representa a rota real do grafo e não uma ilustração independente.
6. **Controles performáticos:** criar um bus de ganho/pan por pista antes do channel strip; atualizar seus AudioParams durante a reprodução. Separar volume/velocity da envoltória de cada nota. Manter referências às vozes ativas para atualizar frequências e filtros que suportam mudanças contínuas. Adicionar atualização dos ganhos/panners das vozes de bateria já ativas quando o fader da peça mudar.
7. **Preservação:** manter gravação/captura, scheduler, fontes SYNTH/DRUM/BIOACOUSTIC, bancos, presets, estudos rítmicos, idioma e persistência local. Não substituir os motores nem alterar o desenho sonoro de fábrica sem necessidade.

## Regras de comportamento
- A assinatura do compasso continua a definir a acentuação e o agrupamento visual; loopBars define somente quantos compassos são percorridos até o reinício.
- loopBars deve ser limitado para que o total nunca ultrapasse 128 passos (e nunca fique abaixo de 1).
- Importar sessões sem loopBars usa 1; importar com valor inválido normaliza para um valor permitido.
- Uma reordenação FX não deve interromper o scheduler nem recriar convolver, compressor, delay ou limiter.
- Quando um módulo está bypassed, seu estágio deve manter caminho seco transparente.
- Mudanças de fader/pan de pista afetam notas que já estão soando e as futuras.
- Mudanças de nível/pan da peça de bateria afetam golpes ativos da mesma peça e golpes futuros.
- O mapa deve indicar que o limiter é o último estágio fixo de segurança no Master.

## Não objetivos
- Não reescrever o mecanismo de síntese nem substituir o relógio do sequenciador.
- Não remover o randomizador LIVE, os bancos, presets ou motores de bateria/bioacústica.
- Não transformar a interface em um preset browser ou exigir salvar/carregar para ouvir mudanças.
- Não prometer teste físico em iPhone a partir de testes de CI.

## Abordagens consideradas
- **Apenas correções visuais:** mais barato, mas não resolve a ordem real do áudio nem os faders que não controlam áudio ativo.
- **Automatizar presets por macros:** não serve à intenção performática; os controles continuariam dependentes de estados salvos.
- **Escolhida — buses ao vivo + estágios FX reencadeáveis:** preserva o motor e o fluxo existente, faz o controle contínuo chegar ao áudio ativo e torna o mapa uma representação verdadeira do grafo.

## Validação necessária
- Testes de normalização de loop e preservação de padrões ao redimensionar.
- Teste de que cada troca de ordem altera conexões do grafo real e preserva o dry path.
- Testes de atualização em tempo real de volume/pan de pista e de bateria.
- Testes estruturais para a posição dos sequenciadores e visibilidade do MANUAL em viewport móvel.
- npm test, npm run check, build e publicação pelo GitHub Actions.
- Teste auditivo físico em iPhone continua sendo validação manual posterior ao deploy.
