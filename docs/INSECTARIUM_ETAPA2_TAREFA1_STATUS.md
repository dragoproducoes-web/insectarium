# INSECTARIUM — status da expansão sonora

Data: 2026-12-17

## Concluído no pacote local
- Biblioteca versionada de presets: instrument, drum-piece, kit, track, session.
- Validação, normalização, migração v0 e sessão JSON antiga.
- Import/export, duplicação, conflito de ID/nome e confirmação de sobrescrita.
- Persistência IndexedDB v2 com fallback em memória e isolamento de cópias.
- UI separada do SAVE/LOAD de padrão.

## Verificação
- `npm test`: 44/44 aprovados.
- `npm run check`: aprovado.
- Smoke estático: 10/10 IDs essenciais do painel presentes e referenciados; 113 IDs HTML sem duplicação.
- Chromium headless travou durante inicialização; browser smoke não aprovado.
- Nenhum teste físico Windows ou iOS Safari nesta sessão.

## Não concluído
Drum synth, dez vozes bioacústicas, scheduler integration, BioPunkPrei, Dragon Fly, efeitos por pista/master, limiter, gravação mic-to-granular, biblioteca ampliada e ritmo cultural documentado.

## Publicação
Este status e a especificação estão numa branch de feature. A aplicação Pages não foi atualizada por este commit.