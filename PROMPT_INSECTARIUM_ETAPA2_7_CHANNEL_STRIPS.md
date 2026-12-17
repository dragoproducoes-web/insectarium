# PROMPT MESTRE — INSECTARIUM 2.7
## Channel Strips, Master Bus e efeitos de mixagem

Trabalhe exclusivamente sobre o pacote local verificado da Etapa 2.6, em branch isolada `feat/insectarium-stage-2-7-channel-strips`. Não substitua o projeto por uma reimplementação. Antes de cada mudança, entenda a arquitetura existente e prove a alteração com TDD RED→GREEN.

### Objetivo
Entregar seis processadores de áudio intuitivos e integrados: EQ, compressor, limiter, reverb, delay e peak meter. Criar channel strips independentes para cada pista de síntese, um drum bus e o master bus.

### Direção de produto
Pense como engenheiro de plugins nativos de DAW (Logic Pro X como referência de ergonomia, não como formato/compatibilidade AU). Priorize controles legíveis, parâmetros com unidades claras, feedback visual imediato, defaults seguros, bypass por módulo e resposta musical previsível. O painel deve servir tanto a quem está começando quanto a quem sabe mixar.

### Arquitetura obrigatória
- Cada pista tonal possui strip independente.
- Todas as dez vozes do kit passam por um drum bus próprio com strip independente.
- Master recebe as pistas e drum bus, possui seu próprio strip, limiter opcional e peak meter estéreo.
- EQ → compressor; reverb e delay em sends paralelos com dry path preservado; limiter no fim do master chain.
- EQ: HPF, low shelf, três bell/parametric bands, high shelf e LPF; frequências em escala logarítmica, ganho e Q limitados.
- Compressor: threshold, ratio, attack, release, knee, makeup e medição de gain reduction real.
- Reverb: impulso estéreo procedural determinístico, decay, pre-delay, damping/tone e wet return level.
- Delay: tempo livre ou sincronizado ao BPM, feedback abaixo de 1, tone e wet return level; feedback nunca pode crescer sem limite.
- Limiter: AudioWorklet com look-ahead e detecção linked-stereo; fallback explícito com DynamicsCompressor quando AudioWorklet não existir/falhar. Não alegar brickwall no fallback.
- Peak meter: peak sample dBFS e RMS, peak hold e indicação de overload. Não chamar de true peak sem interpolação/oversampling em conformidade com ITU-R BS.1770. O limiter desta etapa também controla sample peaks, não promete ceiling dBTP.

### Compatibilidade
- Atualize o schema da sessão para v4 com FX por pista, `drumFx` e `masterFx`.
- Migre v1, v2 e v3 sem perder padrões, métrica, kits, instrumentos, gravações, referências de áudio ou presets.
- Não introduza dependências runtime.
- Atualize o cache PWA.
- Preservar engines, `#scheduleAhead`, `#scheduleStep`, clock, swing, `stepDurationSeconds`, choke groups, renderer de drums, bioacoustics, sound banks e recorder.
- Não permitir NaN/Infinity, parâmetros fora de faixa, feedback instável, clipping interno por ganho descontrolado, vazamento de nós ou conexões duplicadas.

### Método
1. Auditar o baseline 2.6 e registrar antes.
2. Pesquisar fundamentos e documentar referências (RBJ Audio EQ Cookbook; W3C Web Audio API; ITU-R BS.1770-5; AES Loudness Project; AudioWorklet; ConvolverNode/DelayNode).
3. Escrever testes antes do código e observar falha real.
4. Implementar em degraus pequenos, validar cada etapa e corrigir regressões antes de avançar.
5. Fazer auditoria final adversarial: sessões antigas, valores malformados, track add/duplicate/delete durante playback, áudio silencioso, feedback máximo, reverb tails, worklet indisponível, suspensão do contexto, import/export, recording e mobile.
6. Atualizar documentação, changelog, roadmap, auditoria e relatório de limitações.
7. Só declarar concluído após testes, syntax check, render regressions, clean extraction, HTTP checks e diff audit.

### Critérios de aceitação
- FX independentes por pista, drum bus e master.
- Flat/bypass é neutro; wet 0 preserva dry path.
- Limiter linked-stereo com look-ahead, fallback identificado.
- Peak meter estéreo com peak hold, overload e unidades dBFS.
- Migrações e round-trip preservam conteúdo.
- Nenhuma alteração nos mecanismos centrais de síntese e scheduler fora do roteamento de saída.
- Suíte completa, check, renders e auditoria passam.
- Browser/device smoke só é declarado quando realmente executado.

### Release gate
Não publicar GitHub Pages, nem alegar atualização remota, enquanto o source tree executável das etapas 2.4 e 2.5 não estiver sincronizado e verificado no GitHub. O trabalho local não equivale a publicação.
