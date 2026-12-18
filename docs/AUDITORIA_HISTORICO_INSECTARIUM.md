# Auditoria histórica e restauração — INSECTARIUM

Data: 18/12/2026  
Base auditada: `main` em `8099c5fb0f0d167bd88fd4e0ae4f70311ff06cb0`  
Branch desta entrega: `fix/insectarium-theory-live-irregular-loops`  
PR: #20

## 1. O que realmente havia desaparecido

A auditoria do histórico (incluindo a implementação inicial de teoria na PR #2 e as integrações posteriores) não encontrou prova de que o módulo matemático de teoria musical tivesse sido removido. O catálogo de escalas, TONAL/ATONAL, linha serial e operações P/I/R/RI continuavam em `src/music-theory.js` e parte da interface continuava no HTML.

O que havia se perdido era a ligação estrutural e funcional:

- `#pitchPanel` ficara fora da seção `.inspector`, embora a navegação de abas o tratasse como painel do editor.
- A teoria estava associada à pista selecionada e sujeita à ocultação de painéis de síntese; ao trocar para DRUM/BIOACOUSTIC a experiência de teoria deixava de acompanhar a composição.
- Os parâmetros de DRUM PIECE e BIOACOUSTIC podiam ser manipulados em laboratórios de preview sem que o mesmo estado estivesse conectado à pista/slot que soava.
- A duração dos sequenciadores dependia de compassos inteiros (atalhos 1/2/4/8); não havia um número livre de beats como unidade própria.
- Parte da randomização LIVE era limitada ao editor principal e não cobria a totalidade das fontes e macros.

Portanto, a falha não era “todo o código sumiu”; era principalmente uma regressão de hierarquia DOM, seleção/alvo, propagação de estado e sincronização com vozes ativas. Isso explica por que partes do app pareciam existir, mas não eram acessíveis ou audíveis de forma coerente.

## 2. Funcionalidades preservadas e restauradas

### Teoria musical e organização global

- Mantidos o catálogo de escalas/coleções, tonalidade, atonalismo, análise de conjuntos e serialismo.
- Painel PITCH / THEORY recolocado dentro do inspector e disponível independentemente da fonte de áudio selecionada.
- Estado `globalPitch` armazenado na sessão; geração e normalização da altura aplicadas às pistas afinadas da composição, não apenas à pista selecionada.
- TONAL aplica tônica e escala; ATONAL usa coleção sem hierarquia tonal; SERIAL utiliza linha e transformação P/I/R/RI com transposição.
- A visualização das classes de altura é derivada da seleção efetiva e acompanha o centro tonal/coleção.
- Fontes de percussão sem altura definida não são transpostas artificialmente; peças com parâmetro de pitch entram na regra global.

**Limite importante:** o catálogo inclui coleções que podem representar sistemas de afinação não equivalentes a 12-TET. A paleta e o mapeamento MIDI desta implementação representam a versão temperada de 12 classes; reprodução literal de intervalos microtonais exige uma camada adicional de afinação por nota. Isso não deve ser confundido com suporte completo a afinações tradicionais.

### Sequenciadores e editor contextual

- Fluxo reorganizado para Drum Kit Sequencer → Pattern Matrix → inspector da pista → controles contextuais de fonte/peça.
- Ao selecionar outra pista, o inspector passa a editar o objeto selecionado.
- Pistas DRUM e BIOACOUSTIC expõem seus próprios parâmetros de síntese logo abaixo dos sequenciadores.
- A peça selecionada do Drum Kit tem um editor contextual próprio no mesmo fluxo.
- Os controles mantêm a separação entre o som de uma track individual e o slot correspondente do kit.

### Loops livres e compassos

- `beatsInLoop` agora é duração absoluta e editável do ciclo.
- Numerador/denominador continuam descrevendo a métrica e o agrupamento visual.
- O atalho de compassos (1/2/4/8) traduz compassos simétricos em beats; editar o campo manualmente muda para CUSTOM.
- Tamanho da grade é calculado a partir de beats e unidade de tempo, com limite de 128 passos.
- Pattern Matrix, Drum Kit e scheduler compartilham o mesmo ciclo.
- Sessões anteriores migram a partir de `loopBars`; estudos rítmicos carregam novamente o seu ciclo documentado para não herdar, por engano, um loop customizado anterior.

Exemplos agora representáveis diretamente: 5, 7, 11, 13 ou 17 beats, desde que respeitado o limite técnico de passos para a subdivisão escolhida.

### Síntese e comportamento LIVE

- Faders de pista continuam ligados ao bus persistente de volume/pan.
- Parâmetros de SYNTH atualizam parâmetros de vozes ativas sempre que existe equivalente no grafo Web Audio, além de alterar os próximos eventos.
- Parâmetros de DRUM e BIOACOUSTIC atualizam a fonte atribuída e substituem o buffer ativo com crossfade curto, preservando a posição temporal; o próximo evento sempre usa os novos parâmetros.
- Eventos de bateria individual agora levam o identificador da track e o índice do passo, permitindo que pitch e atualização de timbre atinjam a voz correta.
- BIOACOUSTIC atualiza frequência, taxa, densidade, decaimento, ressonância, rugosidade, modulação e brilho por novo bloco/voz com crossfade, em vez de tratar playbackRate como substituto de todos os parâmetros.
- Macros de BioPunkPrei e Dragon Fly permanecem vinculados ao alvo que recebeu o patch; mudar a seleção da interface não redireciona uma automação em andamento.
- Randomização one-shot e LIVE individual estão disponíveis nos parâmetros das fontes contextuais; LIVE ALL e randomização geral foram integrados às áreas de pista, peça, teoria e bancos.
- O cache offline/PWA foi elevado para `insectarium-iphone-v20`.

## 3. Validação automatizada desta branch

No HEAD `146d995e07d5c756e0a7b92b3222f53b22500ed6`:

- 268 testes executados.
- 268 aprovados; 0 falharam.
- Verificação de sintaxe JavaScript concluída com sucesso.
- Build e preparação do artefato do GitHub Pages concluídos com sucesso no workflow de PR.
- Deploy foi corretamente ignorado no evento de PR; a publicação real ocorre após o merge em `main`.

Workflows:
- Validação: https://github.com/dragoproducoes-web/insectarium/actions/runs/50402122380
- Build Pages/PR: https://github.com/dragoproducoes-web/insectarium/actions/runs/50402122500

## 4. Verificações que ainda dependem de dispositivo físico

Os testes automatizados verificam o modelo, o scheduler, as ligações dos controles, a atualização/crossfade das vozes e o build. Eles não substituem um teste auditivo em hardware real. Não foi afirmado aqui que a reprodução foi fisicamente testada no iPhone.

Depois da publicação, fechar completamente e reabrir o app/PWA no iPhone força a leitura do novo cache v20. A confirmação final de saída de áudio, latência e gestos na tela deve ser feita no próprio aparelho.

## 5. Estado da entrega

A recuperação estrutural, a regra global de alturas em 12-TET, o loop com beats exatos, os editores contextuais e os contratos LIVE descritos acima foram implementados e passaram pela validação automatizada. A publicação em `main` deve ser considerada concluída somente após o workflow de deploy de Pages pós-merge terminar com sucesso.
