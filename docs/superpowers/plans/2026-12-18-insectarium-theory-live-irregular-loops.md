# INSECTARIUM — Theory, Live Performance and Irregular Loops

> Execução baseada no fluxo Superpowers: auditoria → especificação → testes RED → implementação → validação → revisão → merge/publicação.

**Spec:** `docs/superpowers/specs/2026-12-18-insectarium-theory-live-irregular-loops-design.md`  
**Prompt mestre:** `docs/PROMPT_MESTRE_RESTAURACAO_TEORIA_LIVE_LOOPS_IRREGULARES.md`  
**Branch:** `fix/insectarium-theory-live-irregular-loops`  
**PR:** #20 (merged)
**Published commit:** `cf9cfad8b9e4f1447affa89367c5a7270a4e30f7`

## Restrições mantidas

- Preservar os engines, o scheduler, FX, captura, gravação, bancos, estudos rítmicos e presets existentes.
- Máximo de 128 passos por loop.
- Métrica independente de duração do loop.
- Teoria em nível da composição; alturas globais não transgridem a seleção ativa nas fontes afinadas.
- Percussão sem pitch continua sem transposição artificial.
- Cada parâmetro precisa atualizar estado e áudio, não apenas a interface.
- LIVE precisa ficar ligado ao ID estável de pista, peça, macro ou módulo.
- Não declarar teste físico de iPhone como executado sem usar o aparelho.

## Tarefas executadas

### 1. Restaurar teoria e inspector
- [x] Recolocar `#pitchPanel` dentro do inspector.
- [x] Manter TONAL, ATONAL, SERIAL, P/I/R/RI, transposição, análise de conjuntos e catálogo de escalas.
- [x] Exibir teoria independentemente da fonte de áudio.
- [x] Mover o inspector para depois dos dois sequenciadores.
- [x] Criar visualização das classes de altura a partir da teoria global.

### 2. Beats exatos e ciclos irregulares
- [x] Adicionar `beatsInLoop` separado da fórmula de compasso.
- [x] Manter atalhos de compassos simétricos e estado CUSTOM para edição livre.
- [x] Derivar passos da subdivisão e quantidade exata de beats; impor teto de 128 passos.
- [x] Migrar sessões antigas de `loopBars`.
- [x] Manter Drum Kit, Pattern Matrix e scheduler no mesmo comprimento de ciclo.
- [x] Corrigir a aplicação de estudos rítmicos para repor o ciclo métrico documentado.

### 3. Teoria global tonal, atonal e serial
- [x] Armazenar `globalPitch` na sessão.
- [x] Migrar a configuração de sessões antigas.
- [x] Propagar a regra às pistas afinadas de SYNTH, DRUM com pitch e BIOACOUSTIC.
- [x] Preservar o ritmo ao aplicar a regra de altura.
- [x] Atualizar a visualização de classes de altura com base na seleção real.
- [x] Cobrir geração global e serialismo com testes de regressão.

### 4. Editor contextual de DRUM e peças do kit
- [x] Expor parâmetros da fonte DRUM da track selecionada logo após os sequenciadores.
- [x] Expor o editor da peça do Drum Kit selecionada no mesmo fluxo.
- [x] Ligar edição, randomização e LIVE ao slot/track ID correspondente.
- [x] Atualizar vozes ativas com substituição/crossfade do buffer, preservando o scheduler.
- [x] Encaminhar track ID e step index nos eventos de bateria individuais.

### 5. BIOACOUSTIC, BioPunkPrei e Dragon Fly
- [x] Expor parâmetros específicos da fonte bioacústica da track selecionada.
- [x] Atualizar vozes ativas de bioacústica com novo buffer/crossfade.
- [x] Manter macros de bancos apontados à track que recebeu o patch, mesmo se a seleção da UI mudar.
- [x] Oferecer randomização individual, LIVE e LIVE ALL nas áreas de fonte/banco.
- [x] Preservar padrões e passos ao alterar parâmetros de timbre.

### 6. Randomização e cobertura LIVE
- [x] Adicionar controle one-shot e LIVE por parâmetro às fontes contextuais de DRUM/BIO.
- [x] Adicionar LIVE ALL e randomização geral para peça, teoria e macros de banco.
- [x] Manter o alvo de automação estável por ID.
- [x] Atualizar as expectativas de cache PWA e testes para v20.

### 7. Regressão e publicação
- [x] Rodar a suíte automatizada: 268 aprovados, 0 falhas.
- [x] Rodar verificação de sintaxe JavaScript.
- [x] Preparar e validar o artefato GitHub Pages no workflow da PR.
- [x] Revisar a ordem dos painéis, IDs duplicados, seleção e fontes de áudio.
- [x] Registrar no documento de auditoria as limitações de 12-TET e de validação física.
- [x] Mesclar PR #20 em `main` (squash commit `cf9cfad8b9e4f1447affa89367c5a7270a4e30f7`).
- [x] Confirmar workflow Pages pós-merge e SHA publicado.
- [ ] Executar teste auditivo/físico em iPhone (fora do alcance do CI).

## Pontos de revisão

- Os sistemas de afinação fora de 12-TET exigem mapeamento de pitch/frequência microtonal antes de afirmar reprodução literal; a representação atual de classes é temperada.
- Alterações nos sons de bateria e bioacústica são aplicadas à voz corrente com crossfade curto, e aos próximos eventos; isso não equivale a um sintetizador procedural contínuo em todos os parâmetros.
- O CI não confirma saída física do alto-falante no iPhone.
