# INSECTARIUM — Mixer por fonte, mute/solo e roteamento

**Status:** aprovado para implementação incremental na branch `feat/mixer-source-registry-subgroups-20261220`.
**Base:** commit `ffd5811b10ad9eeab04137a9a4fd0684162c399f` (main).
**Objetivo:** transformar cada pista e cada peça do Drum Kit em uma fonte endereçável no Mixer, com canal próprio, FX isolados, mute/solo, roteamento principal, sends paralelos e subgrupos configuráveis.

## Abordagens consideradas

1. **Registry duplicado e manual:** manter uma lista de canais separada da sessão. Rejeitada porque fontes novas poderiam não aparecer e a lista poderia divergir dos dados persistidos.
2. **Registry derivado da sessão + roteadores de áudio por fonte:** escolhida. Um helper puro enumera pistas, dez peças, subgrupos, Drum Bus e Master a partir dos dados ativos; o motor materializa strips e roteadores persistentes para as fontes presentes.
3. **Um único grafo global reconstruído a cada alteração:** rejeitada porque recria AudioNodes, pode interromper áudio ativo e aumenta o risco de duplicação e vazamento de nós.

## Modelo de dados

- Toda pista conserva seu `id`, `fx`, `muted` e controles de volume/pan já existentes; recebe `solo: false`, `outputGroupId: null` e `sends: []`.
- Cada slot do Drum Kit conserva `id`, voz, padrão, choke, level e pan; recebe `muted: false`, `solo: false`, FX próprio em bypass, `outputGroupId: null` e `sends: []`.
- A sessão recebe `drumBusState: { muted: false, solo: false }` e `subgroups: []`.
- Cada subgrupo tem chave estável `group:<id>`, nome, mute, solo, volume, pan e FX próprios.
- IDs de fonte: `track:<trackId>`, `drum-piece:<slotId>`, `group:<groupId>`, `drum`, `master`.
- `outputGroupId` define um único destino principal opcional. Sem grupo, pista vai ao Master e peça de bateria vai ao Drum Bus.
- `sends` é uma lista de envios post-channel-strip para subgrupos. Cada envio guarda `groupId` e `level` entre 0 e 1. O sinal enviado é paralelo à rota principal.
- Subgrupos recebem canais/envios, aplicam seu próprio ganho, pan e FX, e seguem ao Master. Não há retorno de subgrupo a si próprio nem ciclos de roteamento.
- Sessões antigas recebem defaults neutros: mute/solo desligados, FX novos em bypass, sem grupos e sem sends. IDs e padrões existentes são preservados.

## Comportamento de áudio

- Registry dinâmico: pistas, slots ativos, subgrupos e buses aparecem uma única vez no seletor do Mixer; adições/remoções atualizam a seleção sem recarregar.
- Cada pista mantém seu strip existente.
- Cada peça do kit recebe strip FX independente antes do Drum Bus por padrão. A voz continua usando seu slot level/pan e choke group originais.
- Drum Bus conserva FX e estado próprios. Master conserva cadeia e limiter atuais.
- Cada fonte possui um roteador pós-strip persistente: destino principal e gains de sends independentes. Mudanças de rota/sends atualizam conexões sem recriar o DSP dos efeitos.
- Solo é cumulativo: vários canais em solo formam a união das fontes audíveis. Solo de grupo inclui fontes cuja saída principal ou send alimenta o grupo; solo do Drum Bus inclui peças que chegam a ele; solo de fonte inclui aquela fonte. Mute explícito sempre prevalece sobre solo, inclusive mute do bus de destino.
- Mutar uma fonte silencia também vozes já em execução, não apenas eventos futuros. Mute/solo de grupo ou Drum Bus atua no bus pós-processamento.
- Selecionar um canal no Mixer seleciona somente o alvo de edição; não muda silenciosamente a rota de áudio.

## Interface

- Seletor do Mixer lista todas as pistas, todas as peças do Drum Kit, subgrupos, Drum Bus e Master.
- O canal selecionado oferece controles MUTE e SOLO.
- Em fontes, o painel oferece destino principal e nível de cada send para os subgrupos existentes.
- Em subgrupos, o painel permite nome, mute/solo, volume/pan e FX. Inclui criar e remover subgrupos.
- Level/Pan das peças continuam ligados aos controles existentes do Drum Kit; os novos comandos de mute/solo/FX são independentes desses parâmetros.
- Estados e labels indicam claramente fonte, subgrupo ou bus selecionado.

## Restrições e não objetivos

- Preservar Web Audio, scheduler, relógio de áudio, choke groups, instrumentos, presets, gravação, limiter master e compatibilidade de sessões.
- Não reescrever ou reiniciar o motor ao mover um fader ou trocar roteamento.
- Não implementar ainda régua/playhead/zoom compartilhado: isso pertence ao Bloco 2.
- Não adicionar plugin hosting nativo, CV externo ou Ableton Link nesta entrega.
- Não publicar na `main`; abrir PR para teste do usuário. Merge/deploy só depois da validação explícita do usuário.

## Verificação

Automatizada: migração e round-trip do modelo; registry dinâmico sem duplicatas; strips independentes por peça; roteamento padrão; destino por subgrupo; sends paralelos; solo/mute de pistas, peças, grupos e Drum Bus; limpeza ao remover canais/grupos; ausência de ciclos e de AudioNodes duplicados; testes existentes de scheduler e choke.

Manual: ouvir uma peça isolada; ajustar FX de kick sem alterar snare; mutar e solar uma pista e uma peça enquanto soam; testar Drum Bus; criar grupo, enviar duas fontes e alterar o processamento do grupo; remover grupo/fonte e confirmar limpeza.

**Limite de validação:** testes automatizados não comprovam audição física. Desktop e iPhone continuam sujeitos ao teste humano antes do Bloco 2.
