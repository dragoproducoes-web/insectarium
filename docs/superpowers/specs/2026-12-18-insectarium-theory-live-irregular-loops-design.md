# INSECTARIUM — teoria global, loops livres e síntese performática

## Intenção
Recuperar a interface de teoria musical e tornar a sessão um instrumento composicional global: loops de duração exata em beats, escala/atonalismo/serialismo aplicados à obra inteira e controles que alteram a voz selecionada durante a execução.

## Evidências da auditoria inicial
- HEAD 8099c5f mantém src/music-theory.js, tests/music-theory.test.mjs, o catálogo SCALE_CATALOG e os campos TONAL/ATONAL/SERIAL no index.html.
- O painel #pitchPanel aparece no DOM depois do fechamento de .inspector, apesar de ser controlado como uma aba desse editor. Isso é uma quebra estrutural da interface, não prova de que o motor teórico foi apagado.
- A sessão tem loopBars (1/2/4/8) e assinatura de compasso, mas não tem beatsInLoop independente; portanto ciclos customizados não são representáveis.
- A geração de alturas usa pitch settings por pista e gera overrides somente para a pista selecionada; isso não satisfaz uma regra tonal global.
- BioacousticAudioEngine renderiza buffer fixo e updateVoiceParameters só muda playbackRate (pitch shift), sem atualizar rate/density/decay/resonance/roughness/modulation/brightness da voz ativa.
- Drum Piece Lab edita drumEditorState e cancela preview; precisa sincronizar a fonte real da pista/slot.
- Live randomizers são gerados para controles data-randomize dentro do editor principal; os laboratórios Bioacoustic e Drum Piece não recebem a mesma cobertura completa de LIVE individual/LIVE ALL.
- O editor de pista fica depois de rhythm studies e bioacoustic lab, não imediatamente abaixo das duas matrizes.
- Os faders do Drum Kit já atualizam mix de vozes ativas, mas os parâmetros morfológicos das peças não têm a mesma conexão.

## Regras de domínio
- beatsInLoop é a duração absoluta e editável do ciclo.
- beatsPerBar/beatUnit só definem agrupamento e visualização métrica.
- stepsPerBeat deriva de beatUnit e resolução configurada; totalSteps = beatsInLoop × stepsPerBeat, com teto 128.
- loopBars é apenas um atalho derivado. Se beatsInLoop não corresponder a múltiplo inteiro de beatsPerBar, o estado é custom/irregular.
- GlobalPitchSettings pertence à sessão. Em tonal, toda fonte afinada deve selecionar pitch classes da escala/tônica. Em atonal modal, usa a coleção sem hierarquia. Em serial, usa a linha e transformação selecionadas. Padrões rítmicos permanecem independentes.
- Fontes de percussão sem controle de altura não são transpostas artificialmente.
- O inspector sempre aponta para selectedTrackId; parâmetros visuais, estado e áudio usam o mesmo objeto.
- Parâmetros com AudioParam vivo atualizam a voz atual; parâmetros que alteram o algoritmo/buffer exigem voz procedural viva ou crossfade de blocos. Sempre afetam o próximo evento.

## Abordagem
Preferir correção incremental no motor Web Audio atual, sem substituir scheduler, PWA, armazenamento, FX, captura ou identidade visual. Separar em quatro entregas: (1) estrutura da interface e fluxo do inspector; (2) beat count livre e pitch global; (3) contratos de performance para synth/drums/bioacoustic/sound banks; (4) LIVE/randomização, regressões e publicação. Não aceitar apenas uma reorganização visual: cada painel tem que estar conectado ao estado e ao som.

## Não objetivos
- Não reescrever todo o motor de áudio.
- Não remover fontes, engines, bancos, idiomas, estudos rítmicos, gravação ou presets.
- Não forçar altura em ruídos/percussões sem pitch.
- Não afirmar que o áudio do iPhone foi validado fisicamente por testes automatizados.
