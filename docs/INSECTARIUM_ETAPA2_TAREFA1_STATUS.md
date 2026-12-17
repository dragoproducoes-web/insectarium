# INSECTARIUM — status da expansão sonora

Data: 2026-12-17

## Etapa 2.1 — presets versionados
- Biblioteca versionada: instrument, drum-piece, kit, track, session.
- Validação, migração, import/export, duplicação, conflitos e confirmação de sobrescrita.
- IndexedDB v2 com fallback em memória.
- UI separada do SAVE/LOAD de padrão.
- Verificação da entrega local: 44/44 testes.

## Etapas 2.2A/B — síntese DSP de bateria
- Dez vozes DSP determinísticas e 18 presets de fábrica.
- `createDrumPiecePreset` usa o schema versionado existente.
- Testes incluem parâmetros de cada voz, seed, envelopes, diferenças tímbricas, limites, sample rates e compatibilidade de preset.
- Verificação do pacote Windows completo extraído: 67/67 testes e `npm run check` aprovado.
- Pacote DSP isolado: 23/23 testes e syntax check aprovado.
- Audition: 18 WAVs individuais e uma sequência de aproximadamente 11,845 s, estéreo PCM 24-bit/44.1 kHz.

## Não concluído
- Editor/preview de peça, composição de kit, choke em tempo real e integração ao scheduler.
- Dez objetos bioacústicos, BioPunkPrei, Dragon Fly, efeitos por pista/master, limiter, gravação mic-to-granular, biblioteca ampliada e ritmo cultural documentado.
- Browser smoke e testes físicos Windows/iPhone não realizados.
- GitHub Pages não foi atualizado nesta etapa.

## Suno
Conta Free. `Sounds` exige Pro; nenhum sample Suno foi gerado. O DSP é síntese original e determinística.

## Publicação
Código completo desta etapa está nos pacotes de desenvolvimento anexados à conversa. Esta branch contém planejamento, auditoria e roadmap. O site publicado permanece na versão anterior.
