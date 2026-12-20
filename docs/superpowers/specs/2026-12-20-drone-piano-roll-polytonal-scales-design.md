# INSECTARIUM — Piano roll polifônico e escalas por pista

**Status:** proposta para aprovação  
**Branch:** `feat/drone-piano-roll-polytonal-scales`

## Intenção

Adicionar ao INSECTARIUM um piano roll polifônico para o DJERIDUNG (drone) e disponibilizar a mesma capacidade de edição de notas às pistas/patches com altura definida. O piano roll deve usar o transporte e a extensão em beats já configurados na sessão. A teoria pode ser herdada da composição ou definida individualmente por pista, permitindo politonalismo sem alterar a teoria global.

## O que existe hoje

- A sessão já normaliza `beatsInLoop`, `stepsPerLoop`, métrica e subdivisão em `src/core.js`.
- O transporte agenda os passos pelo relógio do AudioContext em `src/audio.js`; cada passo atualmente dispara no máximo uma altura por pista.
- Cada pista já possui `pitch`, `steps` e `stepPitches`, mas `normalizeSession()` reconcilia alturas com a escala global. A geração de sequência também aplica a teoria global a todas as pistas.
- O DJERIDUNG é um gerador sustentado separado do sequenciador. Sua interface tem apenas uma nota MIDI e um checkbox para seguir a escala global. Seu gerador mantém atualmente um único grafo/voz ativa.
- A aplicação usa JavaScript nativo, sem framework de UI, e já possui testes Node em `tests/*.test.mjs`.

## Abordagens consideradas

1. **Adicionar um editor independente só ao DJERIDUNG:** menor mudança inicial, mas duplicaria editor, teoria e agendamento quando os outros patches recebessem o recurso.
2. **Criar uma faixa MIDI compartilhada por todos os instrumentos:** solução escolhida. Um modelo de eventos e um editor reutilizável atendem ao DJERIDUNG e às pistas com altura, mantendo a matriz de passos atual.
3. **Substituir a matriz atual por um piano roll único:** rejeitada porque mudaria o fluxo de trabalho existente e aumentaria o risco de regressão.

## Design proposto

### 1. Piano roll e edição

- Editor horizontal com teclado/linhas de altura, grade temporal e playhead.
- A largura temporal representa exatamente `session.beatsInLoop`; a grade usa a subdivisão atual (`stepsPerLoop`) e a métrica já configurada. Não cria BPM, relógio ou comprimento de loop próprios.
- Cada evento tem altura MIDI, início em passo, duração em passos e velocity.
- Clique/toque cria nota; arraste move; alças ajustam duração; toque/seleção permite excluir. Notas simultâneas, acordes e sobreposições são permitidos na mesma pista.
- A edição deve funcionar em desktop e touch, com rolagem horizontal/vertical quando necessário e sem dependência de bibliotecas externas.
- Para uma pista com piano roll ativado, os eventos MIDI passam a controlar suas notas; desativado, a matriz de passos e o comportamento antigo continuam exatamente como antes. A ativação é explícita para evitar disparos duplicados.

### 2. Teoria global e individual

- Cada pista com altura terá `pitch.mode` de organização e um seletor de fonte teórica: `global` ou `individual`.
- `global`: usa a teoria da sessão, refletindo alterações posteriores na escala global.
- `individual`: usa a configuração tonal/atonal própria da pista (modo, tônica, coleção/escala, oitavas e, quando aplicável, método serial), sem ser normalizada ou restringida pela escala global.
- A mudança de fonte não deve reescrever nem deslocar notas MIDI já desenhadas. A escala selecionada orienta o teclado/realce e pode oferecer quantização explícita; nunca deve transpor silenciosamente notas existentes.
- O DJERIDUNG terá o mesmo seletor: sincronizado com o projeto ou escala individual. Individual será o caminho para drones politonais.

### 3. DJERIDUNG integrado ao transporte

- O piano roll do drone será persistido na sessão, com eventos MIDI e opção de ativação.
- Quando ativado, o DJERIDUNG toca os eventos no mesmo relógio de áudio e no mesmo loop do projeto, inclusive com acordes e durações que se sobrepõem.
- A nota pedal manual/sustentada que existe hoje continua disponível e independente; ativar o piano roll não pode quebrar o botão de início/parada nem os parâmetros tímbricos atuais.
- O gerador precisa aceitar várias vozes agendadas com início e fim absolutos no AudioContext, com limpeza segura das vozes ao parar o transporte. A síntese e os parâmetros atuais do DJERIDUNG serão preservados.

### 4. Pistas e patches

- O modelo compartilhado será disponibilizado às pistas SYNTH e aos patches BIOACOUSTIC ou DRUM que exponham um parâmetro de afinação. Fontes sem altura definida não exibem piano roll.
- Uma pista pode continuar usando a matriz de passos tradicional ou ativar o piano roll; os dois modos não disparam simultaneamente.
- O pitch individual da pista será respeitado em normalização, edição, geração e agendamento. A normalização global não pode sobrescrever escalas individuais.
- Pistas existentes e arquivos de sessão antigos devem continuar carregando sem alteração audível: na ausência de eventos MIDI, mantém-se o caminho legado.

### 5. Persistência e compatibilidade

- Estender o modelo normalizado da sessão e das pistas sem remover `steps` ou `stepPitches`.
- Dados novos recebem defaults inativos para não mudar sessões antigas.
- Eventos inválidos, fora da faixa MIDI ou fora do loop são saneados na normalização.
- Salvar/carregar preset e sessão preserva notas, duração, velocity, ativação e fonte de teoria.
- Não alterar teoria existente, serialismo, atonalismo, bateria, gravação, PWA, idioma, ajuda rápida ou áudio iOS fora do necessário para conectar o novo recurso.

## Não objetivos / critérios de não regressão

- Não redesenhar a interface geral nem substituir a matriz de passos.
- Não mudar a sonoridade dos patches existentes quando o piano roll estiver desativado.
- Não alterar o motor de áudio iOS, saída de áudio, gravação ou cadeia de efeitos existente.
- Não converter automaticamente padrões legados em notas MIDI nem impor a escala global a eventos individuais.
- Não publicar na `main` nesta etapa.

## Verificação planejada

- Testes unitários para normalização/persistência de eventos, acordes e sobreposição, durações, limites do loop e herança vs. teoria individual.
- Testes do scheduler verificando horários de início/fim, notas simultâneas, duração com swing e parada/limpeza.
- Testes do DJERIDUNG para múltiplas vozes agendadas sem quebrar o modo pedal contínuo.
- Rodar `npm test` e `npm run check`; comparar a saída e revisar o diff da branch antes de abrir PR.
- Teste manual no Safari do iPhone e desktop para edição touch, sincronismo, acordes e manutenção do áudio atual.

## Decisões de implementação deixadas ao executor

- Reutilizar a grade de passos existente como unidade temporal e converter beats para essa grade usando os valores já normalizados pela sessão.
- Manter o editor e o modelo de eventos independentes do motor específico; cada motor recebe os eventos pela sua interface de agendamento.
- Implementar em etapas pequenas e test-first, sem alterar `main`.
