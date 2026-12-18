# INSECTARIUM 3.0 — Unified Sound Sources & Sequencer

**Data:** 17/12/2026  
**Estado:** implementada, mergeada no `main` e publicada no GitHub Pages em 17/12/2026. PR #13: `2642f44c72e2e54c3e41eed98f7e04660c386283`; CI de push `50183809107` aprovado; deployment Pages `50183807163` aprovado. Audição humana e testes físicos continuam obrigatórios.

## Objetivo

Sintetizadores, peças de bateria sintetizadas e objetos bioacústicos podem integrar a mesma composição, programados na matriz principal, com o mesmo transporte, relógio de áudio e channel strips individuais. BioPunkPrei e Dragon Fly permanecem identidades distintas, mas podem coexistir em uma sessão.

## Modelo de fonte por pista

O descriptor aditivo `source` assume uma destas formas:

```js
{ type: 'synth', bankId: null }
{ type: 'drum', voice: 'kick', parameters: {}, bankId: 'biopunkprei' }
{ type: 'bioacoustic', objectId: 'cicada-tymbal', parameters: {}, bankId: 'dragon-fly' }
```

Sessões antigas sem descriptor continuam sendo pistas synth. A normalização preserva `sourceId` e `sourceName`, utilizados por fontes granulares, e não altera desnecessariamente o schema geral da sessão.

## Agendamento e roteamento

- Os três tipos usam o scheduler existente, o instante absoluto de `AudioContext.currentTime`, o lookahead e o transporte atual.
- Bateria e objetos bioacústicos recebem o instante exato do scheduler e a entrada do channel strip da pista.
- O motor de bateria aceita destino opcional, mantendo como padrão o bus do Drum Kit Sequencer. Pistas de bateria independentes usam `chokeGroup: null`, isolando-as do choke do kit.
- O DRUM KIT SEQUENCER dedicado continua com dez slots, padrões, level/pan, grupos de choke e bus próprios.
- O novo `BioacousticAudioEngine` gera AudioBuffers a partir do renderer procedural, normaliza parâmetros, valida destinos Web Audio, usa cache LRU limitado a 64 entradas e oferece stop/destroy.
- `STOP` encerra também fontes bioacústicas e de bateria individuais.
- A inicialização materializa os buses FX depois da criação do AudioContext. Isso cobre sessões carregadas antes do primeiro gesto de áudio.

## Fluxo de uso

### Carregar patch de banco
1. Na área SOUND BANKS, escolha BioPunkPrei ou Dragon Fly.
2. Selecione um patch e ajuste seus quatro macros, se necessário. 0,5 é neutro.
3. Selecione a pista e pressione LOAD TO TRACK.
4. Programe passos na matriz principal e pressione PLAY.

O carregamento troca a fonte/timbre, preservando os passos, mute, level, pan, pitch, referência granular e FX da pista. Kits são exceção intencional: carregam no DRUM KIT SEQUENCER, com confirmação antes de substituir padrões e métrica.

### Criar fontes individuais
- Use ADD TRACK.
- No inspector, escolha TRACK SOURCE: Synth, Drum ou Bioacoustic.
- Escolha uma voz/objeto ou modele-o no DRUM PIECE LAB / BIOACOUSTIC OBJECT LAB e pressione ASSIGN TO TRACK.
- Programe a pista na mesma matriz.

## Identidade visual e acessibilidade

- **BioPunkPrei:** roxo + verde-lima; linguagem cinética, áspera, densa e percussiva.
- **Dragon Fly:** azul + rosa; linguagem aérea, ressonante, fluida e espacial.
- As abas são distinguíveis por texto e cor, navegáveis por teclado e ligadas a um tabpanel via ARIA.
- As linhas da matriz mostram identidade do banco e tipo de fonte. O nome acessível inclui os mesmos dados, sem depender apenas de cor.
- Controles exclusivos dos motores synth são ocultados em pistas drum/bioacoustic.

## Limites conceituais

Objetos bioacústicos são sínteses procedurais inspiradas em mecanismos publicados. Não são gravações de insetos, identificação taxonômica, nem reconstruções validadas de espécimes. Wingbeat Drone é uma abstração artística de movimento/fluxo de ar, não uma “chamada de libélula”. Dragon Fly é nome autoral de banco, não afirmação zoológica.

WAVs do pacote de audition são renders offline determinísticos e não prometem identidade binária com o engine ao vivo.

## Auditoria acadêmica

A revisão de Low, Naranjo e Yack (2021) trata de sons defensivos; não deve ser usada como taxonomia universal de todos os sons de insetos. Baker e Chesmore (2020) apoiam terminologia bioacústica; Virant-Doberlet et al. (2023) discutem comunicação vibracional transmitida pelo substrato; Riede e Balakrishnan (2025) contextualizam monitoramento acústico e os desafios de atribuição taxonômica.

O nome do estudo rítmico foi refinado para **Ewe standard pattern — aplicação em contexto Agbadza**. A fórmula 2+2+1+2+2+2+1 não é exclusiva de Agbadza; Locke (2010) a discute em Yewevu e na circulação regional. Clave 3–2/2–3 mantém seu contexto; partido-alto é uma redução analítica do ponto fixo descrito por Nina Graeff, não uma transcrição universal. Tīntāl mostra 16 mātrā, vibhāg, tālī/khālī e bols; a grade 16/4 é notação técnica interna do app, não afirmação de compasso ocidental tradicional.

Hoshina (2022) é citado com escopo delimitado: os registros clássicos que analisa contêm poucas ocorrências de insetos e alguns retratos positivos específicos, sem explicar sozinha uma relação cultural universal.

## Auditoria Suno

Foram inspecionadas duas faixas já existentes com o título **INSECTARIUM — Drum Kit Reference Study**. A análise automática marcou ambas em 4/4 (62,5 BPM e 112,4 BPM); a escuta descreveu uma como percussão de mão e outra como kit, mas nenhuma confirmou inequivocamente 7/8. Nenhuma foi importada como referência validada ou material de fábrica.

A conta Suno conectada estava no plano Free e não tinha acesso ao recurso Sounds para efeitos curtos/one-shots. Nenhum crédito foi gasto tentando produzir faixas completas como substitutas de efeitos. Os sons próprios do aplicativo continuam sendo DSP local.

## Verificação automatizada local

| Verificação | Resultado |
|---|---:|
| `npm test` | 210/210 aprovados |
| `npm run check` | aprovado |
| `python -m unittest tests.test_prepare_pages -v` | 5/5 aprovados |
| Renderizador de bateria | 18 vozes |
| Renderizador bioacústico | 10 objetos |
| Renderizador de bancos | 17 patches |

A automação não substitui a audição humana.

## Checklist humano obrigatório

1. Abrir a URL de produção e confirmar atualização do cache PWA após recarga forçada/limpeza de cache, especialmente para instalações PWA antigas.
2. Criar uma composição com synth, pista BioPunkPrei, pista Dragon Fly, bateria individual, objeto bioacústico e Drum Kit.
3. Confirmar que tudo toca junto, na mesma métrica/BPM, e que STOP encerra todas as fontes.
4. Testar level, pan, mute e FX por pista, inclusive na primeira reprodução após carregar sessão salva.
5. Carregar patch sobre pista programada e conferir preservação dos dados não relacionados ao timbre.
6. Carregar kit e testar os dez slots e o choke, garantindo que pistas individuais não sejam interrompidas.
7. Escutar cada WAV do pacote de audition, verificando cliques, distorção, caudas, clipping e repetição mecânica.
8. Testar Windows 10/11 e iPhone/Safari, com PWA, cache limpo, áudio iniciado por gesto explícito.
9. Verificar teclado, foco, leitura dos nomes acessíveis e abas ARIA.

A release só pode ser chamada de validada para uso após esse checklist humano ser executado em dispositivos reais.
