# INSECTARIUM — Expansão BioPunkPrei / Dragon Fly
Data: 17/12/2026
Status: bancos 2.6 implementados; integração 3.0 às pistas do sequenciador implementada na branch de release. Consulte docs/INSECTARIUM_ETAPA3_0_UNIFIED_SEQUENCER.md. Merge/Pages e testes humanos ainda pendentes.

## Objetivo
Evoluir o INSECTARIUM para um instrumento bioacústico e eletroacústico multitrilha, preservando a identidade visual aprovada, o formato de sessão, os sete motores existentes, granular, gravação, biblioteca e exportação. A expansão será incremental, testada por recurso e compatível com Windows, Linux, iOS/Safari e navegadores desktop.

## Princípios obrigatórios
1. Não substituir nem reescrever o motor existente sem testes de regressão e comparação A/B.
2. Presets são dados versionados, não lógica espalhada pela interface. Aplicar preset deve ser transacional, com Undo/Reset e opção de mesclar ou substituir.
3. Um preset de kit define sons por peça e mapeamento de notas/vozes; cada peça continua editável independentemente.
4. Swing = 0 deve ser matematicamente idêntico a straight timing. Sem compensações ocultas, offsets residuais ou swing aplicado duas vezes.
5. Agendamento de eventos usa AudioContext.currentTime e lookahead scheduler; timers de UI apenas alimentam a janela futura, nunca são o relógio musical.
6. Toda pista e master têm uma cadeia de processamento com bypass por plugin, parâmetros suavizados e ordem explícita.
7. Limiter é proteção contra picos, não substitui gain staging, e não deve prometer proteção absoluta contra qualquer hardware/volume.
8. Gravação e arquivos são sempre consentidos pelo usuário. Nunca tentar abrir ou gravar diretórios sem ação explícita.
9. Conteúdo cultural deve ser identificado como estudo de padrões, não como representação total de uma cultura. Distinguir transcrição, adaptação e criação inspirada.
10. iOS: AudioContext resume deve acontecer em gesto do usuário; gravação/compartilhamento e armazenamento precisam respeitar permissões e limitações do Safari.

## Arquitetura proposta
### A. Preset engine
Criar catálogo JSON versionado com:
- presetId, nome, família, skin, descrição, tags, versão, autoria/atribuição quando aplicável;
- defaults globais (tempo, métrica, swing, densidade, tonalidade opcional);
- tracks[] com motor, peça/instrumento, envelope, parâmetros de síntese, padrão rítmico, pitch behavior, panorama, sends e cadeia de efeitos;
- metadados de faixa de CPU, polifonia e duração estimada.
Separar preset de sessão: presets são templates; sessão guarda alterações do usuário. Incluir salvar preset do usuário, duplicar, renomear, exportar/importar JSON e restaurar defaults.

### B. BioPunkPrei (roxo + verde)
Preset pack de ação, aventura, tensão, grooves cadenciados e rápidos. Incluir:
- kits de bateria com Kick: sub/808, punch curto, acoustic felt, distorted/industrial, tom-like;
- Snare: acoustic tight, deep, brush/noise, clap-layer, rimshot, metallic;
- Hi-hat: closed, open, pedal, foot splash, shaker-like;
- toms, rim, clap, ride, crash, cowbell e percussão auxiliar.
Cada peça terá preset individual e macros de modelagem: pitch, decay, transient, noise, body, tone, saturation, velocity response e round-robin/jitter determinístico.
Criar pelo menos 10 vozes bioacústicas distintas com síntese procedural e/ou gravações licenciadas: mosquito, abelha, zangão, cigarra, grilo, gafanhoto, besouro, mariposa, mosca, louva-a-deus (sons de movimento/ambiente, sem inventar vocalização inexistente). Insetos sem vocalização audível não devem ser apresentados como se tivessem um canto próprio. Incluir variações de espécie apenas quando a fonte for confiável.
Criar macros de ação: pulse drive, swarm density, insect motion, grit, transient aggression, rhythmic probability, stereo orbit.

### C. Dragon Fly (azul + rosa)
Preset pack para relaxamento, ambient, meditação e exploração tímbrica:
- drones sustentados com osciladores aditivos/FM e batimentos lentos;
- glass harmonica por síntese modal/resonadores inarmônicos, com ataque suave e decaimento longo;
- sinos de vidro, harmônicos parciais, gotas, pontilhismo raro, shimmer e ruído filtrado;
- envelopes longos (ADSR/AD/curvas multi-segmento), release longo, legato e densidade controlável;
- loops sem clique, crossfade de loop e variação lenta de parâmetros.
Permitir transformar qualquer preset sem destruir sua identidade original; salvar variações do usuário.

### D. Modelagem sonora e envelopes
Padronizar envelope em segundos (não milissegundos ambíguos), com validação:
- attack, hold, decay, sustain, release, curve/shape;
- transient layer separada quando aplicável;
- pitch envelope, filter envelope e amplitude envelope independentes;
- curvas exponenciais/lineares/Bezier aproximadas por rampas AudioParam estáveis.
Implementar modelos físicos simplificados e/ou modelos espectrais para kick/snare/hat:
- Kick: senoide/triangular com pitch sweep exponencial + transient click/noise + body control.
- Snare: membrana aproximada por modos inarmônicos/ruído filtrado + snap transient + decay.
- Hi-hat: soma de parciais inarmônicos/metallic noise, filtros passa-altas e envelope curto; open/closed choke group.
Esses modelos são síntese convincente, não cópias forenses de instrumentos acústicos.

### E. Swing, groove e scheduler
- Definir um único ponto de aplicação do groove, no cálculo do instante do evento.
- Swing = 0: offset = 0 para todos os passos; testar igualdade exata do tempo esperado.
- Swing > 0: deslocar somente subdivisões elegíveis (por padrão offbeat de pares), com curva configurável e sem alterar primeiro tempo do compasso.
- Separar humanização de swing: microtiming, velocity variation e probability independentes, todos em zero por default.
- Scheduler lookahead em AudioContext.currentTime, idempotente por evento, com prevenção de eventos duplicados e de saltos ao trocar tempo/métrica.
- Testar BPM extremos, 4/4, 3/4, 5/4, 6/8, 7/8, aba/background iOS e throttling da UI.
- Criar teste que compara timestamps com swing=0 a uma grade de referência e verifica erro acumulado após muitos compassos.

### F. Mixer e efeitos
Cada track e master terá cadeia independente, com bypass, wet/dry, preset, automação futura e medidores:
1. EQ paramétrico (HP/LP + até 4 bandas bell/shelf, Q e frequência);
2. Compressor (threshold, ratio, attack, release, knee, makeup);
3. Reverb (convolution/algorithmic, size, decay, damping, pre-delay, wet/dry);
4. Delay (time sync/free, feedback limitado, filter, ping-pong opcional, wet/dry).
A ordem deve ser reordenável ou documentada. Master limiter por último, depois do bus de efeitos, com ceiling configurável (default conservador), lookahead e release; medição de peak e redução de ganho. Limitar feedback de delay e evitar realimentação descontrolada.
CPU: lazy instantiation, liberar nós ao remover pista, limitar vozes e usar sends compartilhados quando fizer sentido. Não duplicar convolvers caros sem necessidade.

### G. Áudio gravado e granular
- O campo de sample mantém seleção de arquivo existente.
- Adicionar ação "Gravar áudio" que captura microfone após gesto e permissão; botão stop; preview; trim start/end; normalize opcional; aplicar à pista.
- Após gravação, oferecer usar como fonte granular ou salvar na biblioteca local.
- Não substituir sample atual até confirmação.
- Granular: tamanho de grão, densidade, posição, jitter, pitch, scan, window, overlap, reverse, stereo spread e envelope.
- Preservar sample rate original e resamplear corretamente; evitar assumir 44.1 kHz.
- Limitar memória, informar duração/tamanho, liberar AudioBuffers/URLs não utilizados.
- iOS: tratar permissões, HTTPS, interrupção de chamadas, tela bloqueada e mudança de dispositivo.

### H. Gravações e arquivos
- Manter biblioteca interna com takes e WAV exportados.
- Botão "Mostrar gravações" deve usar File System Access API apenas em navegadores compatíveis e após autorização do usuário. Em iOS/Safari, oferecer lista interna, compartilhar/baixar arquivo e orientação para app Arquivos; não prometer abrir uma pasta arbitrária.
- Nomear takes com data/hora, nome de sessão e take number; impedir sobrescrita acidental.
- Autosave da sessão separado de exportação de áudio.
- WAV 24-bit estéreo permanece; informar quando navegador não oferece exportação direta para pasta.

### I. World rhythms — catálogo de estudo
Cada preset deve conter referência, métrica, subdivisão, instrumentos, padrão de 1–4 compassos, notas de contexto, variante e etiqueta "estudo/adaptação". Não chamar uma célula rítmica de representação integral da tradição.
Sugestões iniciais para validação musicológica:
- Brasil: samba (2/4 ou leitura em 2), maracatu de baque virado (células de alfaia/agogô), baião (2/4), ijexá (padrão de agogô e resposta).
- Cuba: son clave 3-2 e 2-3; rumba guaguancó (padrão de clave e tumbadoras).
- África Ocidental: padrão de sino Ewe/Ghana em 12/8 (com polirritmia; fonte e transcrição obrigatórias).
- Índia do Norte: tintal 16 matras com theka de tabla; mostrar sam/tali/khali e subdivisão, não apenas loop genérico.
- Mundo árabe: maqsum em 4/4 e baladi como padrões de estudo; distinguir iqa' e maqam.
- Indonésia: colotomia gamelan em ciclos; sléndro/pélog e afinação devem ser metadados do conjunto, não equalizados para 12-TET.
- Japão: padrões de taiko (descritos por fonte/estilo) e ma (espaço/respiração) como princípio, não rótulo genérico "japonês".
- Andes: huayno como família de práticas regionais, com subdivisão e instrumentação identificadas.
- Bálcãs: aksak 9/8 com agrupamento explicitado (ex.: 2+2+2+3), sem declarar universal.
- Caribe: reggae one-drop e dancehall como grooves modernos, não "ritmos étnicos".
- Hip-hop: boom bap e breakbeat como gêneros urbanos modernos.
Cada padrão precisa ser validado por fontes etnomusicológicas ou transcrições confiáveis antes de integrar o catálogo público. O app deve permitir editar acentos e agrupamentos, com visualização de subdivisão.

### J. Layout e acessibilidade
- Preservar a interface existente; adicionar navegação compacta "SOUND / KITS / PRESETS / FX" sem reestruturar toda a tela.
- LIVE em escalas deve ter largura mínima fixa, grid/flex estável e sem mudança de tamanho de select ao trocar texto. Botão não deve deslocar o layout; usar min-width, flex:0 0 auto, tabular sizing e labels truncadas com title.
- Separar "preset de instrumento", "preset de kit", "preset de pista" e "preset de sessão" para evitar ambiguidade.
- Presets de skin alteram apenas tokens de cor do tema; não mudar parâmetros sonoros ao alternar skin.
- Contraste, foco de teclado, labels e áreas de toque adequadas em iPhone.

## Plano de implementação por fases
### Fase 0 — auditoria e baseline (bloqueadora)
1. Auditar o ZIP fonte e o código real, não apenas o script de Pages.
2. Rodar testes existentes e adicionar snapshot dos padrões antigos.
3. Identificar scheduler, cálculo de swing, grafo de áudio, criação/descarte de nós, modelo de pista, sample loading, gravação e exportação.
4. Confirmar estado do deploy público antes de editar.
5. Criar testes reproduzíveis para swing=0, audio graph e migração.
### Fase 1 — correções de confiabilidade
- Corrigir swing=0 e scheduler; estabilizar layout LIVE.
- Implementar limiter master básico com testes de pico e bypass.
- Verificar iOS resume, recording permission e sample rate.
### Fase 2 — kits e presets
- Esquema de presets; peças de bateria e envelopes; 10 vozes bioacústicas.
- BioPunkPrei e Dragon Fly; modelagem por preset.
### Fase 3 — mixer e gravação
- EQ, compressor, reverb e delay por pista/master; cadeia serial; medidores.
- Gravação no campo granular; preview/trim; biblioteca.
### Fase 4 — world rhythms
- Catálogo inicial com fontes e notas culturais; padrões editáveis e agrupamentos.
### Fase 5 — auditoria final
- TDD por recurso, regressões, teste em desktop e iOS real, build e deploy; validar URL pública e arquivos servidos.

## Critérios de aceite globais
- Nenhuma regressão nos recursos anteriores.
- Swing=0 não desloca nenhum evento; desvio acumulado < 1 amostra em testes determinísticos.
- Limiter reduz picos acima do ceiling e mantém headroom sem clipping; bypass explicitamente testado.
- Cada peça de kit tem preset independente e macros editáveis.
- Pelo menos 10 vozes de insetos/animais com fonte ou método de síntese documentado.
- BioPunkPrei e Dragon Fly carregam, salvam e restauram presets sem destruir parâmetros.
- Plugins de pista e master processam áudio na ordem indicada e bypass funciona.
- Gravação de microfone é consentida, pré-visualizável e utilizável pelo granular.
- World rhythms têm fontes, métrica e contexto; sem alegações de autenticidade não demonstrada.
- LIVE de escalas não muda largura/posição ao randomizar.
- Testes automatizados, build e deploy passam; URL pública e áudio real são verificados em desktop e iPhone.

## Referências técnicas e pesquisa
- W3C, Web Audio API: AudioContext.currentTime, AudioWorklet, AudioParam automation, latency e rendering model. https://www.w3.org/TR/webaudio/
- MDN, AudioWorklet: processamento fora da main thread. https://developer.mozilla.org/en-US/docs/Web/API/Web_Audio_API/Using_AudioWorklet
- IRCAM ISMM, Timing and Scheduling: lookahead scheduler e duas referências de relógio. https://ircam-ismm.github.io/webaudio-tutorials/scheduling/timing-and-scheduling.html
- Miller Puckette, "Pure Data: another integrated computer music environment" (1997). https://msp.ucsd.edu/Publications/icmc97.pdf
- Miller Puckette, "Processes in real-time computer music" (2014). https://msp.ucsd.edu/Publications/lac14.pdf
- Bianchi, Cipriani & Giri, Pure Data: Electronic Music and Sound Design (síntese, envelopes, amostragem, gestão temporal e abstrações).
- Mapes-Riordan & Leach, "The Design of a Digital Signal Peak Limiter for Audio Signal Processing", JAES 36/7-8 (1988), pp. 562–574. https://aes.org/publications/elibrary-page/?id=5139
- Frank Foti, "Digital Peak Modulation Control" (AES Convention 106, 1999). https://aes.org/publications/elibrary-page/?id=8302
- LAPPSO-UEM: pesquisa, produção sonora, Pure Data, RTcmix, SuperCollider, DSP, espacialização e orquestração de objetos sonoros. https://dmc.uem.br/lappso/
- Marcus Alessi Bittencourt, currículo e áreas de pesquisa: microtonalidade, espacialização, timbre, polirritmia, objetos sonoros e computação musical. https://www.marcusalessi.com/site/pt-br/curriculumvitae
- Marcus Alessi Bittencourt, "Telemetry" (2005): fragmentação, recombinação e espacialização de sons de telemetria. https://www.marcusalessi.com/site/pt-br/telemetry
- Marcus Alessi Bittencourt, "Aquamarine" (2016): nuvens harmônicas sintéticas, objetos de cordas beliscadas e microtonalidade. https://www.marcusalessi.com/site/pt-br/aquamarine
- Marcus Alessi Bittencourt, "Missa Sancti Georgii de Cappadocia" (2011–2015): composição acusmática microtonal e espacialização. https://www.marcusalessi.com/site/pt-br/missasanctigeorgii

## Riscos e decisões explícitas
- Síntese não é gravação: modelos drum synth não serão anunciados como cópias idênticas de baterias acústicas.
- Limiter não substitui volume baixo e monitoramento; proteção real depende do hardware e do nível de saída.
- Navegadores móveis podem não permitir acesso arbitrário a pastas; a interface deve degradar graciosamente.
- Reverb convolution e polifonia granular podem exceder CPU móvel; aplicar limites adaptativos e presets de qualidade.
- World rhythms exigem pesquisa específica e atribuição; não publicar um catálogo extenso baseado em rótulos genéricos.
