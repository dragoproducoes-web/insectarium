export const SUPPORTED_LANGUAGES = Object.freeze(['pt', 'en', 'es', 'zh', 'ja', 'fr', 'it']);
export const LANGUAGE_TAGS = Object.freeze({
  pt: 'pt-BR', en: 'en', es: 'es', zh: 'zh-CN', ja: 'ja-JP', fr: 'fr-FR', it: 'it-IT',
});

export const LANGUAGE_OPTIONS = Object.freeze([
  { value: 'pt', label: 'Português' },
  { value: 'en', label: 'English' },
  { value: 'es', label: 'Español' },
  { value: 'zh', label: '中文' },
  { value: 'ja', label: '日本語' },
  { value: 'fr', label: 'Français' },
  { value: 'it', label: 'Italiano' },
]);

const PT = Object.freeze({
  'header.quickHelp': 'AJUDA RÁPIDA', 'header.language': 'IDIOMA', 'header.manual': 'MANUAL',
  'workspace.sequence': 'SEQUENCIADOR', 'workspace.sound': 'LABORATÓRIO DE SOM', 'workspace.mixer': 'MIXER',
    'header.palette': "PALETA",
    'palette.bioluminescent': "COPA BIOLUMINESCENTE",
    'palette.neon': "NOITE NEON",
    'palette.forest': "FLORESTA CLÁSSICA",
    'djeridung.title': "DJERIDUNG · NOTA PEDAL",
    'djeridung.description': "Um som sustentado e independente do sequenciador. Todos os controles afetam o áudio enquanto ele toca.",
    'djeridung.note': "NOTA PEDAL",
    'djeridung.waveform': "FORMA DE ONDA",
    'djeridung.followTheory': "SEGUIR ESCALA / COLEÇÃO GLOBAL",
    'djeridung.level': "NÍVEL GERAL",
    'djeridung.sub': "SUB · OITAVA INFERIOR",
    'djeridung.fifth': "QUINTA",
    'djeridung.octave': "OITAVA SUPERIOR",
    'djeridung.cutoff': "CORTE DO FILTRO",
    'djeridung.resonance': "RESSONÂNCIA",
    'djeridung.vibratoRate': "VELOCIDADE DO VIBRATO",
    'djeridung.vibratoDepth': "PROFUNDIDADE DO VIBRATO",
    'djeridung.pan': "PANORAMA",
    'djeridung.fadeIn': "FADE-IN · ENTRADA",
    'djeridung.fadeOut': "FADE-OUT · SAÍDA",
    'djeridung.partial3': "3º PARCIAL",
    'djeridung.partial4': "4º PARCIAL",
    'djeridung.partial5': "5º PARCIAL",
    'djeridung.breath': "SOPRO / RUÍDO",
    'djeridung.breathCutoff': "FILTRO DO SOPRO",
    'djeridung.body': "CORPO / FORMANTES",
    'djeridung.formant1Frequency': "FORMANTE 1 · FREQUÊNCIA",
    'djeridung.formant1Q': "FORMANTE 1 · LARGURA (Q)",
    'djeridung.formant2Frequency': "FORMANTE 2 · FREQUÊNCIA",
    'djeridung.formant2Q': "FORMANTE 2 · LARGURA (Q)",
    'djeridung.randomize': "⚄ ALEATORIZAR TIMBRE",
    'djeridung.start': "▶ INICIAR PEDAL",
    'djeridung.stop': "■ PARAR PEDAL",
  'help.title': 'Ajuda rápida', 'help.inactive': 'Ative o botão ? e toque ou aponte para qualquer controle para entender sua função. O controle não será acionado enquanto a ajuda estiver ativa.',
  'help.active': 'MODO AJUDA ATIVO · toque, aponte ou navegue com Tab até um controle. Pressione ? ou Esc para voltar a editar.',
  'help.close': 'FECHAR AJUDA', 'manual.open': 'ABRIR MANUAL', 'manual.close': 'FECHAR', 'transport.clear': 'LIMPAR', 'transport.cleared': 'SEQUENCIADOR LIMPO',
  'transport.resetAll': 'RESET ALL', 'transport.resetAllConfirm': 'Isso vai substituir a sessão de trabalho atual pelos padrões de fábrica do INSECTARIUM. Presets, amostras e gravações locais serão preservados. Continuar?', 'transport.resetAllDone': 'SESSÃO RESTAURADA · BIBLIOTECA PRESERVADA', 'transport.resetAllBusy': 'Finalize ou salve a gravação/captura atual antes de RESET ALL.',
    'transport.resetAllSaveError': 'NÃO FOI POSSÍVEL SALVAR A SESSÃO RESTAURADA',
  'transport.tempo': 'TEMPO', 'transport.meter': 'COMPASSO', 'transport.swing': 'SWING', 'transport.master': 'VOLUME GERAL',
  'transport.play': 'REPRODUZIR', 'transport.stop': 'PARAR', 'transport.rec': 'GRAVAR', 'transport.save': 'SALVAR', 'transport.load': 'CARREGAR', 'transport.saveTake':'SALVAR TOMADA', 'transport.recordings': 'GRAVAÇÕES',
  'preset.title': 'BIBLIOTECA DE PRESETS', 'preset.kind': 'TIPO DE PRESET', 'preset.name': 'Nome do preset', 'preset.saved': 'PRESETS LOCAIS', 'preset.save': 'SALVAR PRESET', 'preset.apply': 'APLICAR', 'preset.duplicate': 'DUPLICAR', 'preset.export': 'EXPORTAR', 'preset.import': 'IMPORTAR',
  'bank.title': 'BANCOS DE SONS', 'bank.description': 'Duas famílias sonoras autorais que podem coexistir na mesma composição.', 'bank.patch': 'PATCH', 'bank.load': 'CARREGAR NA PISTA', 'bank.loadKit': 'CARREGAR KIT',
  'drum.title': 'LABORATÓRIO DE PEÇAS DE BATERIA', 'drum.family': 'FAMÍLIA', 'drum.voice': 'PEÇA', 'drum.presets': 'PRESETS DE FÁBRICA / LOCAIS', 'drum.load': 'CARREGAR', 'drum.preview': 'OUVIR', 'drum.stop': 'PARAR', 'drum.captureA': 'CAPTURAR A', 'drum.playA': 'OUVIR A', 'drum.captureB': 'CAPTURAR B', 'drum.playB': 'OUVIR B', 'drum.reset': 'REINICIAR', 'drum.save': 'SALVAR', 'drum.apply': 'APLICAR NO EDITOR', 'drum.assignKit': 'ATRIBUIR AO KIT', 'drum.assignTrack': 'ATRIBUIR À PISTA', 'drum.duplicate': 'DUPLICAR', 'drum.export': 'EXPORTAR JSON', 'drum.import': 'IMPORTAR JSON',
  'kit.title': 'SEQUENCIADOR DE KIT DE BATERIA', 'kit.piece': 'SELECIONAR PEÇA', 'kit.name': 'NOME DO KIT', 'kit.local': 'KITS LOCAIS', 'kit.load': 'CARREGAR', 'kit.save': 'SALVAR KIT', 'kit.duplicate': 'DUPLICAR', 'kit.export': 'EXPORTAR JSON', 'kit.import': 'IMPORTAR JSON',
  'rhythm.title': 'ESTUDOS RÍTMICOS DOCUMENTADOS', 'rhythm.study': 'ESTUDO', 'rhythm.load': 'CARREGAR NO KIT',
  'bio.title': 'LABORATÓRIO DE OBJETOS BIOACÚSTICOS', 'bio.object': 'OBJETO SONORO', 'bio.preview': 'OUVIR', 'bio.stop': 'PARAR', 'bio.assign': 'ATRIBUIR À PISTA', 'bio.export': 'EXPORTAR WAV', 'bio.duration': 'DURAÇÃO',
  'matrix.add': '＋ PISTA', 'matrix.duplicate': 'DUPLICAR', 'matrix.remove': '− REMOVER', 'matrix.empty': 'PISTA',
  'track.engine': 'MOTOR', 'track.randomize': 'ALEATORIZAR', 'track.randomizeAll': '↻ ALEATORIZAR TUDO', 'track.rate': 'VELOCIDADE', 'track.audition': 'OUVIR PISTA', 'track.source': 'FONTE DA PISTA', 'track.voice': 'PEÇA / OBJETO',
  'track.synth': 'MOTOR DE SÍNTESE', 'track.drum': 'PEÇA DE BATERIA', 'track.bio': 'OBJETO BIOACÚSTICO',
  'tabs.voice': 'VOZ / ENVELOPE', 'tabs.spectrum': 'ESPECTRO / MODULAÇÃO', 'tabs.granular': 'GRANULAR / ÁUDIO DE CAMPO', 'tabs.pitch': 'ALTURA / TEORIA',
  'granular.import': '＋ IMPORTAR ÁUDIO', 'granular.record': '● GRAVAR MICROFONE', 'granular.stop': '■ PARAR E REVISAR', 'granular.cancel': 'DESCARTAR CAPTURA', 'granular.use': 'SALVAR E USAR COMO FONTE GRANULAR', 'granular.save': 'SALVAR SOMENTE A TOMADA', 'granular.discard': 'DESCARTAR TOMADA', 'granular.audition': 'OUVIR GRÃOS','granular.layerStart':'▶ INICIAR CAMADA CONTÍNUA','granular.layerStop':'■ PARAR CAMADA','granular.layerTitle':'CAMADA GRANULAR CONTÍNUA','granular.layerRunning':'CAMADA CONTÍNUA · ATIVA','granular.layerStopped':'CAMADA CONTÍNUA · PARADA', 'granular.render': 'RENDERIZAR AMBIÊNCIA',
  'pitch.title': 'ORGANIZAÇÃO DAS ALTURAS', 'pitch.generate': 'GERAR SEQUÊNCIA DE ALTURAS', 'pitch.clear': 'LIMPAR NOTAS',
  'mixer.title': 'CANAIS DO MIXER', 'mixer.channel': 'CANAL', 'mixer.reset': 'ZERAR RETENÇÃO', 'mixer.peak': 'MEDIDOR DE PICO MASTER',
  'library.title': 'GRAVAÇÕES', 'library.close': 'Fechar gravações', 'library.intro': 'Tomadas e ambiências ficam armazenadas neste dispositivo. Exporte WAV para guardar uma cópia externa.',
  'param.frequency':'FREQUÊNCIA','param.decay':'DECAY / CAUDA','param.attack':'ATAQUE','param.velocity':'VELOCIDADE','param.pan':'PANORAMA','param.trackLevel':'NÍVEL DA PISTA','param.partials':'PARCIAIS','param.harmonicTilt':'INCLINAÇÃO HARMÔNICA','param.fmRatio':'PROPORÇÃO FM','param.fmIndex':'ÍNDICE FM','param.filterCutoff':'CORTE DO FILTRO','param.resonance':'RESSONÂNCIA','param.noiseColor':'COR DO RUÍDO','param.partialProfile':'PERFIL DE PARCIAIS','param.grainSize':'TAMANHO DO GRÃO','param.grainDensity':'DENSIDADE DE GRÃOS','param.pitchJitter':'VARIAÇÃO DE ALTURA','param.positionSpread':'ESPALHAMENTO DE POSIÇÃO','param.grainLayerLevel':'NÍVEL DA CAMADA','param.grainRandomness':'PROFUNDIDADE ALEATÓRIA','param.grainHarmonics':'DRIVE HARMÔNICO','param.pitchMode':'ORGANIZAÇÃO DAS ALTURAS','param.root':'TÔNICA / RAIZ','param.scale':'ESCALA / COLEÇÃO','param.lowOctave':'OITAVA INFERIOR','param.highOctave':'OITAVA SUPERIOR','param.atonalMethod':'MÉTODO ATONAL','param.pitchCollection':'COLEÇÃO DE CLASSES DE ALTURA','param.serialForm':'FORMA SERIAL','param.transposition':'TRANSPOSIÇÃO','param.ambienceLength':'DURAÇÃO DA AMBIÊNCIA', 'common.preview': 'PRÉ-OUVIR', 'common.stop': 'PARAR', 'common.save': 'SALVAR', 'common.load': 'CARREGAR', 'common.export': 'EXPORTAR', 'common.import': 'IMPORTAR',
});

const TRANSLATIONS = Object.freeze({
  pt: PT,
  en: Object.freeze({
    'header.quickHelp':'QUICK HELP','header.language':'LANGUAGE','header.manual':'MANUAL',
    'workspace.sequence': 'SEQUENCER', 'workspace.sound': 'SOUND LAB', 'workspace.mixer': 'MIXER',
    'header.palette': "PALETTE",
    'palette.bioluminescent': "BIOLUMINESCENT CANOPY",
    'palette.neon': "NEON NIGHT",
    'palette.forest': "FOREST CLASSIC",
    'djeridung.title': "DJERIDUNG · PEDAL TONE",
    'djeridung.description': "A sustained tone independent of the sequencer. Every control updates the sound while it plays.",
    'djeridung.note': "PEDAL NOTE",
    'djeridung.waveform': "WAVEFORM",
    'djeridung.followTheory': "FOLLOW GLOBAL SCALE / COLLECTION",
    'djeridung.level': "MASTER LEVEL",
    'djeridung.sub': "SUB · LOWER OCTAVE",
    'djeridung.fifth': "FIFTH",
    'djeridung.octave': "UPPER OCTAVE",
    'djeridung.cutoff': "LOW-PASS CUTOFF",
    'djeridung.resonance': "RESONANCE",
    'djeridung.vibratoRate': "VIBRATO RATE",
    'djeridung.vibratoDepth': "VIBRATO DEPTH",
    'djeridung.pan': "PAN",
    'djeridung.fadeIn': "FADE-IN",
    'djeridung.fadeOut': "FADE-OUT",
    'djeridung.partial3': "3RD PARTIAL",
    'djeridung.partial4': "4TH PARTIAL",
    'djeridung.partial5': "5TH PARTIAL",
    'djeridung.breath': "BREATH / NOISE",
    'djeridung.breathCutoff': "BREATH FILTER",
    'djeridung.body': "RESONANT BODY",
    'djeridung.formant1Frequency': "FORMANT 1 · FREQUENCY",
    'djeridung.formant1Q': "FORMANT 1 · BANDWIDTH (Q)",
    'djeridung.formant2Frequency': "FORMANT 2 · FREQUENCY",
    'djeridung.formant2Q': "FORMANT 2 · BANDWIDTH (Q)",
    'djeridung.randomize': "⚄ RANDOMIZE TIMBRE",
    'djeridung.start': "▶ START PEDAL",
    'djeridung.stop': "■ STOP PEDAL",'help.title':'Quick Help','help.inactive':'Turn on ? and point to or tap any control to learn what it does. The control will not activate while help is on.','help.active':'QUICK HELP ON · tap, point or use Tab to inspect a control. Press ? or Esc to return to editing.','help.close':'CLOSE HELP','manual.open':'OPEN MANUAL','manual.close':'CLOSE','transport.clear':'CLEAR','transport.cleared':'SEQUENCER CLEARED',
    'transport.resetAll':'RESET ALL', 'transport.resetAllConfirm':'This will replace the current working session with INSECTARIUM factory defaults. Local presets, samples, and recordings will be preserved. Continue?', 'transport.resetAllDone':'SESSION RESTORED · LIBRARY PRESERVED', 'transport.resetAllBusy':'Finish or save the current recording/capture before using RESET ALL.',
    'transport.resetAllSaveError':'COULD NOT SAVE THE RESTORED SESSION',
    'transport.tempo':'TEMPO','transport.meter':'METER','transport.swing':'SWING','transport.master':'MASTER','transport.play':'PLAY','transport.stop':'STOP','transport.rec':'REC','transport.save':'SAVE','transport.load':'LOAD','transport.saveTake':'SAVE TAKE', 'transport.recordings':'RECORDINGS',
    'preset.title':'PRESET LIBRARY','preset.kind':'PRESET TYPE','preset.name':'Preset name','preset.saved':'LOCAL PRESETS','preset.save':'SAVE PRESET','preset.apply':'APPLY','preset.duplicate':'DUPLICATE','preset.export':'EXPORT','preset.import':'IMPORT',
    'bank.title':'SOUND BANKS','bank.description':'Two original sound families that can coexist in one composition.','bank.patch':'PATCH','bank.load':'LOAD TO TRACK','bank.loadKit':'LOAD KIT',
    'drum.title':'DRUM PIECE LAB','drum.family':'FAMILY','drum.voice':'VOICE','drum.presets':'FACTORY / LOCAL PRESETS','drum.load':'LOAD','drum.preview':'PREVIEW','drum.stop':'STOP','drum.captureA':'CAPTURE A','drum.playA':'PLAY A','drum.captureB':'CAPTURE B','drum.playB':'PLAY B','drum.reset':'RESET','drum.save':'SAVE','drum.apply':'APPLY TO EDITOR','drum.assignKit':'ASSIGN TO KIT SLOT','drum.assignTrack':'ASSIGN TO TRACK','drum.duplicate':'DUPLICATE','drum.export':'EXPORT JSON','drum.import':'IMPORT JSON',
    'kit.title':'DRUM KIT SEQUENCER','kit.piece':'SELECT PIECE','kit.name':'KIT NAME','kit.local':'LOCAL KITS','kit.load':'LOAD','kit.save':'SAVE KIT','kit.duplicate':'DUPLICATE','kit.export':'EXPORT JSON','kit.import':'IMPORT JSON',
    'rhythm.title':'DOCUMENTED RHYTHM STUDIES','rhythm.study':'STUDY','rhythm.load':'LOAD INTO KIT',
    'bio.title':'BIOACOUSTIC OBJECT LAB','bio.object':'SOUND OBJECT','bio.preview':'PREVIEW','bio.stop':'STOP','bio.assign':'ASSIGN TO TRACK','bio.export':'EXPORT WAV','bio.duration':'DURATION',
    'matrix.add':'＋ TRACK','matrix.duplicate':'DUPLICATE','matrix.remove':'− REMOVE','matrix.empty':'TRACK',
    'track.engine':'ENGINE','track.randomize':'RANDOMIZE','track.randomizeAll':'↻ LIVE ALL','track.rate':'RATE','track.audition':'AUDITION','track.source':'TRACK SOURCE','track.voice':'VOICE / OBJECT',
    'track.synth':'SYNTH ENGINE','track.drum':'DRUM PIECE','track.bio':'BIOACOUSTIC OBJECT','tabs.voice':'VOICE / ENVELOPE','tabs.spectrum':'SPECTRUM / MODULATION','tabs.granular':'GRANULAR / FIELD AUDIO','tabs.pitch':'PITCH / THEORY',
    'granular.import':'＋ IMPORT AUDIO','granular.record':'● RECORD MIC','granular.stop':'■ STOP & REVIEW','granular.cancel':'DISCARD CAPTURE','granular.use':'SAVE + USE AS GRANULAR SOURCE','granular.save':'SAVE TAKE ONLY','granular.discard':'DISCARD TAKE','granular.audition':'AUDITION GRAINS','granular.layerStart':'▶ START CONTINUOUS LAYER','granular.layerStop':'■ STOP LAYER','granular.layerTitle':'CONTINUOUS GRAIN BED','granular.layerRunning':'CONTINUOUS LAYER · RUNNING','granular.layerStopped':'CONTINUOUS LAYER · STOPPED','granular.render':'RENDER AMBIENCE',
    'pitch.title':'PITCH ORGANIZATION','pitch.generate':'GENERATE PITCH SEQUENCE','pitch.clear':'CLEAR NOTES','mixer.title':'CHANNEL STRIPS','mixer.channel':'CHANNEL','mixer.reset':'RESET HOLD','mixer.peak':'MASTER PEAK METER',
    'library.title':'RECORDINGS','library.close':'Close recordings','library.intro':'Takes and rendered ambiences are stored on this device. Export WAV files to keep an external copy.',
    'param.frequency':'FREQUENCY','param.decay':'DECAY / TAIL','param.attack':'ATTACK','param.velocity':'VELOCITY','param.pan':'PAN','param.trackLevel':'TRACK LEVEL','param.partials':'PARTIALS','param.harmonicTilt':'HARMONIC TILT','param.fmRatio':'FM RATIO','param.fmIndex':'FM INDEX','param.filterCutoff':'FILTER CUTOFF','param.resonance':'RESONANCE','param.noiseColor':'NOISE COLOR','param.partialProfile':'PARTIAL PROFILE','param.grainSize':'GRAIN SIZE','param.grainDensity':'GRAIN DENSITY','param.pitchJitter':'PITCH JITTER','param.positionSpread':'POSITION SPREAD','param.grainLayerLevel':'LAYER LEVEL','param.grainRandomness':'RANDOMNESS DEPTH','param.grainHarmonics':'HARMONIC DRIVE','param.pitchMode':'PITCH ORGANIZATION','param.root':'TONIC / ROOT','param.scale':'SCALE / COLLECTION','param.lowOctave':'LOW OCTAVE','param.highOctave':'HIGH OCTAVE','param.atonalMethod':'ATONAL METHOD','param.pitchCollection':'PITCH-CLASS COLLECTION','param.serialForm':'SERIAL FORM','param.transposition':'TRANSPOSITION','param.ambienceLength':'AMBIENCE LENGTH', 'common.preview':'PREVIEW','common.stop':'STOP','common.save':'SAVE','common.load':'LOAD','common.export':'EXPORT','common.import':'IMPORT',
  }),
  es: Object.freeze({
    'header.quickHelp':'AYUDA RÁPIDA','header.language':'IDIOMA','header.manual':'MANUAL',
    'workspace.sequence': 'SECUENCIADOR', 'workspace.sound': 'LABORATORIO DE SONIDO', 'workspace.mixer': 'MEZCLADOR',
    'header.palette': "PALETA",
    'palette.bioluminescent': "COPA BIOLUMINISCENTE",
    'palette.neon': "NOCHE NEÓN",
    'palette.forest': "BOSQUE CLÁSICO",
    'djeridung.title': "DJERIDUNG · NOTA PEDAL",
    'djeridung.description': "Un tono sostenido e independiente del secuenciador. Todos los controles cambian el sonido mientras se reproduce.",
    'djeridung.note': "NOTA PEDAL",
    'djeridung.waveform': "FORMA DE ONDA",
    'djeridung.followTheory': "SEGUIR ESCALA / COLECCIÓN GLOBAL",
    'djeridung.level': "NIVEL GENERAL",
    'djeridung.sub': "SUB · OCTAVA INFERIOR",
    'djeridung.fifth': "QUINTA",
    'djeridung.octave': "OCTAVA SUPERIOR",
    'djeridung.cutoff': "CORTE DEL FILTRO",
    'djeridung.resonance': "RESONANCIA",
    'djeridung.vibratoRate': "VELOCIDAD DEL VIBRATO",
    'djeridung.vibratoDepth': "PROFUNDIDAD DEL VIBRATO",
    'djeridung.pan': "PANORAMA",
    'djeridung.fadeIn': "FUNDIDO DE ENTRADA",
    'djeridung.fadeOut': "FUNDIDO DE SALIDA",
    'djeridung.partial3': "3ER PARCIAL",
    'djeridung.partial4': "CUARTO PARCIAL",
    'djeridung.partial5': "QUINTO PARCIAL",
    'djeridung.breath': "SOPLO / RUIDO",
    'djeridung.breathCutoff': "FILTRO DEL SOPLO",
    'djeridung.body': "CUERPO RESONANTE",
    'djeridung.formant1Frequency': "FORMANTE 1 · FRECUENCIA",
    'djeridung.formant1Q': "FORMANTE 1 · ANCHO (Q)",
    'djeridung.formant2Frequency': "FORMANTE 2 · FRECUENCIA",
    'djeridung.formant2Q': "FORMANTE 2 · ANCHO (Q)",
    'djeridung.randomize': "⚄ ALEATORIZAR TIMBRE",
    'djeridung.start': "▶ INICIAR PEDAL",
    'djeridung.stop': "■ DETENER PEDAL",'help.title':'Ayuda rápida','help.inactive':'Activa ? y apunta o toca cualquier control para saber qué hace. El control no se activará mientras la ayuda esté encendida.','help.active':'AYUDA ACTIVA · toca, apunta o usa Tab para inspeccionar. Pulsa ? o Esc para volver a editar.','help.close':'CERRAR AYUDA','manual.open':'ABRIR MANUAL','manual.close':'CERRAR','transport.clear':'LIMPIAR','transport.cleared':'SECUENCIADOR LIMPIO',
    'transport.resetAll':'RESTABLECER TODO', 'transport.resetAllConfirm':'Esto reemplazará la sesión de trabajo actual por los valores de fábrica de INSECTARIUM. Se conservarán los presets, muestras y grabaciones locales. ¿Continuar?', 'transport.resetAllDone':'SESIÓN RESTAURADA · BIBLIOTECA CONSERVADA', 'transport.resetAllBusy':'Finaliza o guarda la grabación/captura actual antes de usar RESTABLECER TODO.',
    'transport.resetAllSaveError':'NO SE PUDO GUARDAR LA SESIÓN RESTAURADA',
    'transport.tempo':'TEMPO','transport.meter':'COMPÁS','transport.swing':'SWING','transport.master':'VOLUMEN GENERAL','transport.play':'REPRODUCIR','transport.stop':'DETENER','transport.rec':'GRABAR','transport.save':'GUARDAR','transport.load':'CARGAR','transport.saveTake':'GUARDAR TOMA', 'transport.recordings':'GRABACIONES',
    'preset.title':'BIBLIOTECA DE PRESETS','preset.kind':'TIPO DE PRESET','preset.name':'Nombre del preset','preset.saved':'PRESETS LOCALES','preset.save':'GUARDAR PRESET','preset.apply':'APLICAR','preset.duplicate':'DUPLICAR','preset.export':'EXPORTAR','preset.import':'IMPORTAR',
    'bank.title':'BANCOS DE SONIDO','bank.description':'Dos familias sonoras originales que pueden coexistir en una composición.','bank.patch':'PATCH','bank.load':'CARGAR EN PISTA','bank.loadKit':'CARGAR KIT',
    'drum.title':'LABORATORIO DE PIEZAS DE BATERÍA','drum.family':'FAMILIA','drum.voice':'PIEZA','drum.presets':'PRESETS DE FÁBRICA / LOCALES','drum.load':'CARGAR','drum.preview':'ESCUCHAR','drum.stop':'DETENER','drum.captureA':'CAPTURAR A','drum.playA':'ESCUCHAR A','drum.captureB':'CAPTURAR B','drum.playB':'ESCUCHAR B','drum.reset':'REINICIAR','drum.save':'GUARDAR','drum.apply':'APLICAR AL EDITOR','drum.assignKit':'ASIGNAR AL KIT','drum.assignTrack':'ASIGNAR A PISTA','drum.duplicate':'DUPLICAR','drum.export':'EXPORTAR JSON','drum.import':'IMPORTAR JSON',
    'kit.title':'SECUENCIADOR DE KIT DE BATERÍA','kit.piece':'SELECCIONAR PIEZA','kit.name':'NOMBRE DEL KIT','kit.local':'KITS LOCALES','kit.load':'CARGAR','kit.save':'GUARDAR KIT','kit.duplicate':'DUPLICAR','kit.export':'EXPORTAR JSON','kit.import':'IMPORTAR JSON',
    'rhythm.title':'ESTUDIOS RÍTMICOS DOCUMENTADOS','rhythm.study':'ESTUDIO','rhythm.load':'CARGAR EN EL KIT',
    'bio.title':'LABORATORIO DE OBJETOS BIOACÚSTICOS','bio.object':'OBJETO SONORO','bio.preview':'ESCUCHAR','bio.stop':'DETENER','bio.assign':'ASIGNAR A PISTA','bio.export':'EXPORTAR WAV','bio.duration':'DURACIÓN',
    'matrix.add':'＋ PISTA','matrix.duplicate':'DUPLICAR','matrix.remove':'− ELIMINAR','matrix.empty':'PISTA',
    'track.engine':'MOTOR','track.randomize':'ALEATORIZAR','track.randomizeAll':'↻ TODO EN VIVO','track.rate':'VELOCIDAD','track.audition':'ESCUCHAR PISTA','track.source':'FUENTE DE PISTA','track.voice':'PIEZA / OBJETO',
    'track.synth':'MOTOR DE SÍNTESIS','track.drum':'PIEZA DE BATERÍA','track.bio':'OBJETO BIOACÚSTICO','tabs.voice':'VOZ / ENVOLVENTE','tabs.spectrum':'ESPECTRO / MODULACIÓN','tabs.granular':'GRANULAR / AUDIO DE CAMPO','tabs.pitch':'ALTURA / TEORÍA',
    'granular.import':'＋ IMPORTAR AUDIO','granular.record':'● GRABAR MICRÓFONO','granular.stop':'■ DETENER Y REVISAR','granular.cancel':'DESCARTAR CAPTURA','granular.use':'GUARDAR Y USAR COMO FUENTE GRANULAR','granular.save':'GUARDAR SOLO LA TOMA','granular.discard':'DESCARTAR TOMA','granular.audition':'ESCUCHAR GRANOS','granular.layerStart':'▶ INICIAR CAPA CONTINUA','granular.layerStop':'■ DETENER CAPA','granular.layerTitle':'CAPA GRANULAR CONTINUA','granular.layerRunning':'CAPA CONTINUA · ACTIVA','granular.layerStopped':'CAPA CONTINUA · DETENIDA','granular.render':'RENDERIZAR AMBIENTE',
    'pitch.title':'ORGANIZACIÓN DE ALTURAS','pitch.generate':'GENERAR SECUENCIA DE ALTURAS','pitch.clear':'BORRAR NOTAS','mixer.title':'CANALES DEL MEZCLADOR','mixer.channel':'CANAL','mixer.reset':'REINICIAR RETENCIÓN','mixer.peak':'MEDIDOR DE PICO MASTER',
    'library.title':'GRABACIONES','library.close':'Cerrar grabaciones','library.intro':'Las tomas y ambientes renderizados se guardan en este dispositivo. Exporta WAV para conservar una copia externa.',
    'param.frequency':'FRECUENCIA','param.decay':'CAÍDA / COLA','param.attack':'ATAQUE','param.velocity':'VELOCIDAD','param.pan':'PANORAMA','param.trackLevel':'NIVEL DE PISTA','param.partials':'PARCIALES','param.harmonicTilt':'INCLINACIÓN ARMÓNICA','param.fmRatio':'RELACIÓN FM','param.fmIndex':'ÍNDICE FM','param.filterCutoff':'CORTE DEL FILTRO','param.resonance':'RESONANCIA','param.noiseColor':'COLOR DEL RUIDO','param.partialProfile':'PERFIL DE PARCIALES','param.grainSize':'TAMAÑO DEL GRANO','param.grainDensity':'DENSIDAD DE GRANOS','param.pitchJitter':'VARIACIÓN DE ALTURA','param.positionSpread':'DISTRIBUCIÓN DE POSICIÓN','param.grainLayerLevel':'NIVEL DE CAPA','param.grainRandomness':'PROFUNDIDAD ALEATORIA','param.grainHarmonics':'DRIVE ARMÓNICO','param.pitchMode':'ORGANIZACIÓN DE ALTURAS','param.root':'TÓNICA / RAÍZ','param.scale':'ESCALA / COLECCIÓN','param.lowOctave':'OCTAVA INFERIOR','param.highOctave':'OCTAVA SUPERIOR','param.atonalMethod':'MÉTODO ATONAL','param.pitchCollection':'COLECCIÓN DE CLASES DE ALTURA','param.serialForm':'FORMA SERIAL','param.transposition':'TRANSPOSICIÓN','param.ambienceLength':'DURACIÓN DEL AMBIENTE', 'common.preview':'ESCUCHAR','common.stop':'DETENER','common.save':'GUARDAR','common.load':'CARGAR','common.export':'EXPORTAR','common.import':'IMPORTAR',
  }),
  zh: Object.freeze({
    'header.quickHelp':'快速帮助','header.language':'语言','header.manual':'使用手册',
    'workspace.sequence': '音序器', 'workspace.sound': '声音实验室', 'workspace.mixer': '混音器',
    'header.palette': "配色",
    'palette.bioluminescent': "生物荧光树冠",
    'palette.neon': "霓虹之夜",
    'palette.forest': "经典森林",
    'djeridung.title': "DJERIDUNG · 持续低音",
    'djeridung.description': "独立于音序器持续发声。播放时所有控制都会实时改变声音。",
    'djeridung.note': "持续音符",
    'djeridung.waveform': "波形",
    'djeridung.followTheory': "跟随全局音阶 / 音集",
    'djeridung.level': "总电平",
    'djeridung.sub': "次低音 · 低八度",
    'djeridung.fifth': "五度",
    'djeridung.octave': "高八度",
    'djeridung.cutoff': "低通截止",
    'djeridung.resonance': "共振",
    'djeridung.vibratoRate': "颤音速率",
    'djeridung.vibratoDepth': "颤音深度",
    'djeridung.pan': "声像",
    'djeridung.fadeIn': "渐入",
    'djeridung.fadeOut': "渐出",
    'djeridung.partial3': "三次谐波",
    'djeridung.partial4': "四次谐波",
    'djeridung.partial5': "五次谐波",
    'djeridung.breath': "气流 / 噪声",
    'djeridung.breathCutoff': "气流滤波",
    'djeridung.body': "共振腔体",
    'djeridung.formant1Frequency': "共振峰 1 · 频率",
    'djeridung.formant1Q': "共振峰 1 · 带宽 Q",
    'djeridung.formant2Frequency': "共振峰 2 · 频率",
    'djeridung.formant2Q': "共振峰 2 · 带宽 Q",
    'djeridung.randomize': "⚄ 随机音色",
    'djeridung.start': "▶ 启动持续音",
    'djeridung.stop': "■ 停止持续音",'help.title':'快速帮助','help.inactive':'启用 ?，然后指向或轻触任意控件以了解其功能。帮助模式开启时不会执行控件操作。','help.active':'帮助模式已开启 · 轻触、指向或按 Tab 检查控件。按 ? 或 Esc 返回编辑。','help.close':'关闭帮助','manual.open':'打开手册','manual.close':'关闭','transport.clear':'清空','transport.cleared':'音序器已清空',
    'transport.resetAll':'全部重置', 'transport.resetAllConfirm':'这将把当前工作会话替换为 INSECTARIUM 出厂默认设置。本地预设、采样和录音将被保留。是否继续？', 'transport.resetAllDone':'会话已恢复 · 资源库已保留', 'transport.resetAllBusy':'请先完成或保存当前录音/采集，再执行全部重置。',
    'transport.resetAllSaveError':'无法保存已恢复的会话',
    'transport.tempo':'速度','transport.meter':'拍号','transport.swing':'摇摆','transport.master':'主音量','transport.play':'播放','transport.stop':'停止','transport.rec':'录音','transport.save':'保存','transport.load':'载入','transport.saveTake':'保存录音', 'transport.recordings':'录音文件',
    'preset.title':'预设库','preset.kind':'预设类型','preset.name':'预设名称','preset.saved':'本地预设','preset.save':'保存预设','preset.apply':'应用','preset.duplicate':'复制','preset.export':'导出','preset.import':'导入',
    'bank.title':'声音库','bank.description':'两个原创声音系列可以同时用于同一作品。','bank.patch':'音色补丁','bank.load':'载入到音轨','bank.loadKit':'载入鼓组',
    'drum.title':'鼓件合成实验室','drum.family':'类别','drum.voice':'鼓件','drum.presets':'工厂 / 本地预设','drum.load':'载入','drum.preview':'试听','drum.stop':'停止','drum.captureA':'捕捉 A','drum.playA':'播放 A','drum.captureB':'捕捉 B','drum.playB':'播放 B','drum.reset':'重置','drum.save':'保存','drum.apply':'应用到编辑器','drum.assignKit':'分配到鼓组','drum.assignTrack':'分配到音轨','drum.duplicate':'复制','drum.export':'导出 JSON','drum.import':'导入 JSON',
    'kit.title':'鼓组音序器','kit.piece':'选择鼓件','kit.name':'鼓组名称','kit.local':'本地鼓组','kit.load':'载入','kit.save':'保存鼓组','kit.duplicate':'复制','kit.export':'导出 JSON','kit.import':'导入 JSON',
    'rhythm.title':'有文献记录的节奏研究','rhythm.study':'研究','rhythm.load':'载入到鼓组',
    'bio.title':'生物声学对象实验室','bio.object':'声音对象','bio.preview':'试听','bio.stop':'停止','bio.assign':'分配到音轨','bio.export':'导出 WAV','bio.duration':'时长',
    'matrix.add':'＋ 音轨','matrix.duplicate':'复制','matrix.remove':'− 删除','matrix.empty':'音轨',
    'track.engine':'引擎','track.randomize':'随机化','track.randomizeAll':'↻ 全部实时随机','track.rate':'速率','track.audition':'试听音轨','track.source':'音轨声源','track.voice':'鼓件 / 对象',
    'track.synth':'合成引擎','track.drum':'鼓件','track.bio':'生物声学对象','tabs.voice':'音色 / 包络','tabs.spectrum':'频谱 / 调制','tabs.granular':'颗粒 / 现场录音','tabs.pitch':'音高 / 乐理',
    'granular.import':'＋ 导入音频','granular.record':'● 录制麦克风','granular.stop':'■ 停止并检查','granular.cancel':'放弃录音','granular.use':'保存并用作颗粒声源','granular.save':'仅保存录音','granular.discard':'放弃录音','granular.audition':'试听颗粒','granular.layerStart':'▶ 启动连续颗粒层','granular.layerStop':'■ 停止颗粒层','granular.layerTitle':'连续颗粒层','granular.layerRunning':'连续层 · 正在运行','granular.layerStopped':'连续层 · 已停止','granular.render':'渲染氛围',
    'pitch.title':'音高组织','pitch.generate':'生成音高序列','pitch.clear':'清除音符','mixer.title':'混音通道','mixer.channel':'通道','mixer.reset':'重置峰值保持','mixer.peak':'主峰值表',
    'library.title':'录音','library.close':'关闭录音','library.intro':'录音片段和渲染的氛围音保存在本设备。导出 WAV 以保留外部副本。',
    'param.frequency':'频率','param.decay':'衰减 / 尾音','param.attack':'起音','param.velocity':'力度','param.pan':'声像','param.trackLevel':'音轨电平','param.partials':'泛音分音','param.harmonicTilt':'谐波倾斜','param.fmRatio':'FM 比率','param.fmIndex':'FM 指数','param.filterCutoff':'滤波截止频率','param.resonance':'共振','param.noiseColor':'噪声颜色','param.partialProfile':'分音轮廓','param.grainSize':'颗粒大小','param.grainDensity':'颗粒密度','param.pitchJitter':'音高抖动','param.positionSpread':'位置扩散','param.grainLayerLevel':'颗粒层电平','param.grainRandomness':'随机深度','param.grainHarmonics':'谐波驱动','param.pitchMode':'音高组织','param.root':'主音 / 根音','param.scale':'音阶 / 音集','param.lowOctave':'低八度','param.highOctave':'高八度','param.atonalMethod':'无调性方法','param.pitchCollection':'音级集合','param.serialForm':'序列形式','param.transposition':'移调','param.ambienceLength':'环境音长度', 'common.preview':'试听','common.stop':'停止','common.save':'保存','common.load':'载入','common.export':'导出','common.import':'导入',
  }),
  ja: Object.freeze({
    'header.quickHelp':'クイックヘルプ','header.language':'言語','header.manual':'マニュアル',
    'workspace.sequence': 'シーケンサー', 'workspace.sound': 'サウンドラボ', 'workspace.mixer': 'ミキサー',
    'header.palette': "パレット",
    'palette.bioluminescent': "生物発光の樹冠",
    'palette.neon': "ネオンナイト",
    'palette.forest': "フォレストクラシック",
    'djeridung.title': "DJERIDUNG · ペダルトーン",
    'djeridung.description': "シーケンサーから独立して持続する音です。再生中もすべての操作が音に反映されます。",
    'djeridung.note': "ペダル音",
    'djeridung.waveform': "波形",
    'djeridung.followTheory': "全体の音階 / 音集合に従う",
    'djeridung.level': "マスターレベル",
    'djeridung.sub': "サブ · 低オクターブ",
    'djeridung.fifth': "5度",
    'djeridung.octave': "高オクターブ",
    'djeridung.cutoff': "ローパスカットオフ",
    'djeridung.resonance': "レゾナンス",
    'djeridung.vibratoRate': "ビブラート速度",
    'djeridung.vibratoDepth': "ビブラート深度",
    'djeridung.pan': "パン",
    'djeridung.fadeIn': "フェードイン",
    'djeridung.fadeOut': "フェードアウト",
    'djeridung.partial3': "第3倍音",
    'djeridung.partial4': "第4倍音",
    'djeridung.partial5': "第5倍音",
    'djeridung.breath': "ブレス / ノイズ",
    'djeridung.breathCutoff': "ブレスフィルター",
    'djeridung.body': "共鳴ボディ",
    'djeridung.formant1Frequency': "フォルマント1 · 周波数",
    'djeridung.formant1Q': "フォルマント1 · 帯域幅 Q",
    'djeridung.formant2Frequency': "フォルマント2 · 周波数",
    'djeridung.formant2Q': "フォルマント2 · 帯域幅 Q",
    'djeridung.randomize': "⚄ 音色をランダム化",
    'djeridung.start': "▶ ペダル開始",
    'djeridung.stop': "■ ペダル停止",'help.title':'クイックヘルプ','help.inactive':'? を有効にして、コントロールにカーソルを合わせるかタップすると機能を確認できます。ヘルプ中は操作されません。','help.active':'ヘルプモード中 · タップ、ポイント、または Tab で確認します。? または Esc で編集に戻ります。','help.close':'ヘルプを閉じる','manual.open':'マニュアルを開く','manual.close':'閉じる','transport.clear':'クリア','transport.cleared':'シーケンサーをクリアしました',
    'transport.resetAll':'すべてリセット', 'transport.resetAllConfirm':'現在の作業セッションを INSECTARIUM の初期設定に置き換えます。ローカルのプリセット、サンプル、録音は保持されます。続行しますか？', 'transport.resetAllDone':'セッションを復元 · ライブラリは保持', 'transport.resetAllBusy':'すべてリセットする前に、現在の録音／キャプチャを完了または保存してください。',
    'transport.resetAllSaveError':'復元したセッションを保存できませんでした',
    'transport.tempo':'テンポ','transport.meter':'拍子','transport.swing':'スウィング','transport.master':'マスター音量','transport.play':'再生','transport.stop':'停止','transport.rec':'録音','transport.save':'保存','transport.load':'読み込み','transport.saveTake':'テイクを保存', 'transport.recordings':'録音',
    'preset.title':'プリセットライブラリ','preset.kind':'プリセット種別','preset.name':'プリセット名','preset.saved':'ローカルプリセット','preset.save':'プリセットを保存','preset.apply':'適用','preset.duplicate':'複製','preset.export':'書き出し','preset.import':'読み込み',
    'bank.title':'サウンドバンク','bank.description':'2つのオリジナル音色ファミリーを同じ作品で併用できます。','bank.patch':'パッチ','bank.load':'トラックへ読み込む','bank.loadKit':'キットを読み込む',
    'drum.title':'ドラム音源ラボ','drum.family':'ファミリー','drum.voice':'音色','drum.presets':'工場 / ローカルプリセット','drum.load':'読み込み','drum.preview':'試聴','drum.stop':'停止','drum.captureA':'Aを記録','drum.playA':'Aを再生','drum.captureB':'Bを記録','drum.playB':'Bを再生','drum.reset':'リセット','drum.save':'保存','drum.apply':'エディターに適用','drum.assignKit':'キットスロットに割り当て','drum.assignTrack':'トラックに割り当て','drum.duplicate':'複製','drum.export':'JSONを書き出し','drum.import':'JSONを読み込み',
    'kit.title':'ドラムキットシーケンサー','kit.piece':'音色を選択','kit.name':'キット名','kit.local':'ローカルキット','kit.load':'読み込み','kit.save':'キットを保存','kit.duplicate':'複製','kit.export':'JSONを書き出し','kit.import':'JSONを読み込み',
    'rhythm.title':'記録されたリズム研究','rhythm.study':'研究','rhythm.load':'キットに読み込む',
    'bio.title':'バイオアコースティック・オブジェクトラボ','bio.object':'サウンドオブジェクト','bio.preview':'試聴','bio.stop':'停止','bio.assign':'トラックに割り当て','bio.export':'WAVを書き出し','bio.duration':'長さ',
    'matrix.add':'＋ トラック','matrix.duplicate':'複製','matrix.remove':'− 削除','matrix.empty':'トラック',
    'track.engine':'エンジン','track.randomize':'ランダム化','track.randomizeAll':'↻ 全体をライブでランダム化','track.rate':'速度','track.audition':'トラックを試聴','track.source':'トラック音源','track.voice':'音色 / オブジェクト',
    'track.synth':'シンセエンジン','track.drum':'ドラム音色','track.bio':'バイオアコースティック音源','tabs.voice':'音色 / エンベロープ','tabs.spectrum':'スペクトル / 変調','tabs.granular':'グラニュラー / フィールド音源','tabs.pitch':'音高 / 理論',
    'granular.import':'＋ オーディオを読み込む','granular.record':'● マイク録音','granular.stop':'■ 停止して確認','granular.cancel':'録音を破棄','granular.use':'保存してグラニュラー音源にする','granular.save':'録音のみ保存','granular.discard':'録音を破棄','granular.audition':'粒子を試聴','granular.layerStart':'▶ 連続グレイン層を開始','granular.layerStop':'■ グレイン層を停止','granular.layerTitle':'連続グレイン層','granular.layerRunning':'連続レイヤー · 再生中','granular.layerStopped':'連続レイヤー · 停止中','granular.render':'アンビエンスをレンダー',
    'pitch.title':'音高の構成','pitch.generate':'音高シーケンスを生成','pitch.clear':'音符を消去','mixer.title':'ミキサーチャンネル','mixer.channel':'チャンネル','mixer.reset':'ピーク保持をリセット','mixer.peak':'マスターピークメーター',
    'library.title':'録音','library.close':'録音を閉じる','library.intro':'録音テイクとレンダーした環境音はこの端末に保存されます。外部コピー用に WAV を書き出してください。',
    'param.frequency':'周波数','param.decay':'ディケイ / 余韻','param.attack':'アタック','param.velocity':'ベロシティ','param.pan':'パン','param.trackLevel':'トラックレベル','param.partials':'部分音','param.harmonicTilt':'倍音の傾き','param.fmRatio':'FM比','param.fmIndex':'FM指数','param.filterCutoff':'フィルターカットオフ','param.resonance':'レゾナンス','param.noiseColor':'ノイズカラー','param.partialProfile':'部分音プロファイル','param.grainSize':'グレインサイズ','param.grainDensity':'グレイン密度','param.pitchJitter':'音高揺らぎ','param.positionSpread':'位置の広がり','param.grainLayerLevel':'レイヤーレベル','param.grainRandomness':'ランダム深度','param.grainHarmonics':'倍音ドライブ','param.pitchMode':'音高の構成','param.root':'主音 / ルート','param.scale':'音階 / 音集合','param.lowOctave':'低いオクターブ','param.highOctave':'高いオクターブ','param.atonalMethod':'無調の方法','param.pitchCollection':'音高クラス集合','param.serialForm':'セリー形式','param.transposition':'移調','param.ambienceLength':'アンビエンスの長さ', 'common.preview':'試聴','common.stop':'停止','common.save':'保存','common.load':'読み込み','common.export':'書き出し','common.import':'読み込み',
  }),
  fr: Object.freeze({
    'header.quickHelp':'AIDE RAPIDE','header.language':'LANGUE','header.manual':'MANUEL',
    'workspace.sequence': 'SÉQUENCEUR', 'workspace.sound': 'LABORATOIRE SONORE', 'workspace.mixer': 'MIXEUR',
    'header.palette': "PALETTE",
    'palette.bioluminescent': "CANOPÉE BIOLUMINESCENTE",
    'palette.neon': "NUIT NÉON",
    'palette.forest': "FORÊT CLASSIQUE",
    'djeridung.title': "DJERIDUNG · NOTE PÉDALE",
    'djeridung.description': "Un son tenu indépendant du séquenceur. Chaque commande modifie le son pendant la lecture.",
    'djeridung.note': "NOTE PÉDALE",
    'djeridung.waveform': "FORME D’ONDE",
    'djeridung.followTheory': "SUIVRE LA GAMME / COLLECTION GLOBALE",
    'djeridung.level': "NIVEAU GÉNÉRAL",
    'djeridung.sub': "SUB · OCTAVE INFÉRIEURE",
    'djeridung.fifth': "QUINTE",
    'djeridung.octave': "OCTAVE SUPÉRIEURE",
    'djeridung.cutoff': "COUPURE PASSE-BAS",
    'djeridung.resonance': "RÉSONANCE",
    'djeridung.vibratoRate': "VITESSE DU VIBRATO",
    'djeridung.vibratoDepth': "PROFONDEUR DU VIBRATO",
    'djeridung.pan': "PANORAMIQUE",
    'djeridung.fadeIn': "FONDU D’ENTRÉE",
    'djeridung.fadeOut': "FONDU DE SORTIE",
    'djeridung.partial3': "3E PARTIELLE",
    'djeridung.partial4': "4E PARTIELLE",
    'djeridung.partial5': "5E PARTIELLE",
    'djeridung.breath': "SOUFFLE / BRUIT",
    'djeridung.breathCutoff': "FILTRE DU SOUFFLE",
    'djeridung.body': "CORPS RÉSONANT",
    'djeridung.formant1Frequency': "FORMANT 1 · FRÉQUENCE",
    'djeridung.formant1Q': "FORMANT 1 · LARGEUR (Q)",
    'djeridung.formant2Frequency': "FORMANT 2 · FRÉQUENCE",
    'djeridung.formant2Q': "FORMANT 2 · LARGEUR (Q)",
    'djeridung.randomize': "⚄ ALÉATOIRISER LE TIMBRE",
    'djeridung.start': "▶ DÉMARRER LA PÉDALE",
    'djeridung.stop': "■ ARRÊTER LA PÉDALE",'help.title':'Aide rapide','help.inactive':'Activez ? puis pointez ou touchez un contrôle pour connaître sa fonction. Le contrôle ne sera pas activé pendant ce mode.','help.active':'AIDE ACTIVE · touchez, pointez ou utilisez Tab pour inspecter. Appuyez sur ? ou Échap pour reprendre.','help.close':'FERMER L’AIDE','manual.open':'OUVRIR LE MANUEL','manual.close':'FERMER','transport.clear':'EFFACER','transport.cleared':'SÉQUENCEUR EFFACÉ',
    'transport.resetAll':'TOUT RÉINITIALISER', 'transport.resetAllConfirm':'La session de travail actuelle sera remplacée par les réglages d’usine d’INSECTARIUM. Les préréglages, échantillons et enregistrements locaux seront conservés. Continuer ?', 'transport.resetAllDone':'SESSION RESTAURÉE · BIBLIOTHÈQUE CONSERVÉE', 'transport.resetAllBusy':'Terminez ou enregistrez la capture en cours avant de tout réinitialiser.',
    'transport.resetAllSaveError':'IMPOSSIBLE D’ENREGISTRER LA SESSION RESTAURÉE',
    'transport.tempo':'TEMPO','transport.meter':'MESURE','transport.swing':'SWING','transport.master':'VOLUME GÉNÉRAL','transport.play':'LECTURE','transport.stop':'ARRÊT','transport.rec':'ENREG.','transport.save':'ENREGISTRER','transport.load':'CHARGER','transport.saveTake':'ENREGISTRER LA PRISE', 'transport.recordings':'ENREGISTREMENTS',
    'preset.title':'BIBLIOTHÈQUE DE PRÉRÉGLAGES','preset.kind':'TYPE DE PRÉRÉGLAGE','preset.name':'Nom du préréglage','preset.saved':'PRÉRÉGLAGES LOCAUX','preset.save':'ENREGISTRER LE PRÉRÉGLAGE','preset.apply':'APPLIQUER','preset.duplicate':'DUPLIQUER','preset.export':'EXPORTER','preset.import':'IMPORTER',
    'bank.title':'BANQUES DE SONS','bank.description':'Deux familles sonores originales pouvant coexister dans une même composition.','bank.patch':'PATCH','bank.load':'CHARGER SUR LA PISTE','bank.loadKit':'CHARGER LE KIT',
    'drum.title':'LABORATOIRE DES PIÈCES DE BATTERIE','drum.family':'FAMILLE','drum.voice':'PIÈCE','drum.presets':'PRÉRÉGLAGES USINE / LOCAUX','drum.load':'CHARGER','drum.preview':'ÉCOUTER','drum.stop':'ARRÊT','drum.captureA':'CAPTURER A','drum.playA':'LIRE A','drum.captureB':'CAPTURER B','drum.playB':'LIRE B','drum.reset':'RÉINITIALISER','drum.save':'ENREGISTRER','drum.apply':'APPLIQUER À L’ÉDITEUR','drum.assignKit':'ASSIGNER AU KIT','drum.assignTrack':'ASSIGNER À LA PISTE','drum.duplicate':'DUPLIQUER','drum.export':'EXPORTER JSON','drum.import':'IMPORTER JSON',
    'kit.title':'SÉQUENCEUR DE KIT DE BATTERIE','kit.piece':'CHOISIR LA PIÈCE','kit.name':'NOM DU KIT','kit.local':'KITS LOCAUX','kit.load':'CHARGER','kit.save':'ENREGISTRER LE KIT','kit.duplicate':'DUPLIQUER','kit.export':'EXPORTER JSON','kit.import':'IMPORTER JSON',
    'rhythm.title':'ÉTUDES RYTHMIQUES DOCUMENTÉES','rhythm.study':'ÉTUDE','rhythm.load':'CHARGER DANS LE KIT',
    'bio.title':'LABORATOIRE D’OBJETS BIOACOUSTIQUES','bio.object':'OBJET SONORE','bio.preview':'ÉCOUTER','bio.stop':'ARRÊT','bio.assign':'ASSIGNER À LA PISTE','bio.export':'EXPORTER WAV','bio.duration':'DURÉE',
    'matrix.add':'＋ PISTE','matrix.duplicate':'DUPLIQUER','matrix.remove':'− SUPPRIMER','matrix.empty':'PISTE',
    'track.engine':'MOTEUR','track.randomize':'ALÉATOIRE','track.randomizeAll':'↻ TOUT EN DIRECT','track.rate':'VITESSE','track.audition':'ÉCOUTER LA PISTE','track.source':'SOURCE DE LA PISTE','track.voice':'PIÈCE / OBJET',
    'track.synth':'MOTEUR DE SYNTHÈSE','track.drum':'PIÈCE DE BATTERIE','track.bio':'OBJET BIOACOUSTIQUE','tabs.voice':'SON / ENVELOPPE','tabs.spectrum':'SPECTRE / MODULATION','tabs.granular':'GRANULAIRE / AUDIO DE TERRAIN','tabs.pitch':'HAUTEUR / THÉORIE',
    'granular.import':'＋ IMPORTER AUDIO','granular.record':'● ENREGISTRER LE MICRO','granular.stop':'■ ARRÊTER ET VÉRIFIER','granular.cancel':'ANNULER LA CAPTURE','granular.use':'ENREGISTRER ET UTILISER COMME SOURCE GRANULAIRE','granular.save':'ENREGISTRER LA PRISE SEULE','granular.discard':'SUPPRIMER LA PRISE','granular.audition':'ÉCOUTER LES GRAINS','granular.layerStart':'▶ DÉMARRER LA COUCHE CONTINUE','granular.layerStop':'■ ARRÊTER LA COUCHE','granular.layerTitle':'COUCHE GRANULAIRE CONTINUE','granular.layerRunning':'COUCHE CONTINUE · EN COURS','granular.layerStopped':'COUCHE CONTINUE · ARRÊTÉE','granular.render':'GÉNÉRER UNE AMBIANCE',
    'pitch.title':'ORGANISATION DES HAUTEURS','pitch.generate':'GÉNÉRER UNE SÉQUENCE DE HAUTEURS','pitch.clear':'EFFACER LES NOTES','mixer.title':'TRANCHES DE MIXAGE','mixer.channel':'CANAL','mixer.reset':'RÉINITIALISER LA MÉMOIRE','mixer.peak':'VU-MÈTRE DE CRÊTE MASTER',
    'library.title':'ENREGISTREMENTS','library.close':'Fermer les enregistrements','library.intro':'Les prises et ambiances rendues sont stockées sur cet appareil. Exportez les WAV pour conserver une copie externe.',
    'param.frequency':'FRÉQUENCE','param.decay':'DÉCROISSANCE / QUEUE','param.attack':'ATTAQUE','param.velocity':'VÉLOCITÉ','param.pan':'PANORAMIQUE','param.trackLevel':'NIVEAU DE PISTE','param.partials':'PARTIELS','param.harmonicTilt':'PENTE HARMONIQUE','param.fmRatio':'RATIO FM','param.fmIndex':'INDEX FM','param.filterCutoff':'COUPURE DU FILTRE','param.resonance':'RÉSONANCE','param.noiseColor':'COULEUR DU BRUIT','param.partialProfile':'PROFIL DES PARTIELS','param.grainSize':'TAILLE DU GRAIN','param.grainDensity':'DENSITÉ DES GRAINS','param.pitchJitter':'VARIATION DE HAUTEUR','param.positionSpread':'ÉTENDUE DE POSITION','param.grainLayerLevel':'NIVEAU DE COUCHE','param.grainRandomness':'PROFONDEUR ALÉATOIRE','param.grainHarmonics':'DRIVE HARMONIQUE','param.pitchMode':'ORGANISATION DES HAUTEURS','param.root':'TONIQUE / FONDAMENTALE','param.scale':'GAMME / COLLECTION','param.lowOctave':'OCTAVE INFÉRIEURE','param.highOctave':'OCTAVE SUPÉRIEURE','param.atonalMethod':'MÉTHODE ATONALE','param.pitchCollection':'COLLECTION DE CLASSES DE HAUTEUR','param.serialForm':'FORME SÉRIELLE','param.transposition':'TRANSPOSITION','param.ambienceLength':'DURÉE DE L’AMBIANCE', 'common.preview':'ÉCOUTER','common.stop':'ARRÊT','common.save':'ENREGISTRER','common.load':'CHARGER','common.export':'EXPORTER','common.import':'IMPORTER',
  }),
  it: Object.freeze({
    'header.quickHelp':'AIUTO RAPIDO','header.language':'LINGUA','header.manual':'MANUALE',
    'workspace.sequence': 'SEQUENCER', 'workspace.sound': 'LABORATORIO AUDIO', 'workspace.mixer': 'MIXER',
    'header.palette': "PALETTA",
    'palette.bioluminescent': "CHIOMA BIOLUMINESCENTE",
    'palette.neon': "NOTTE NEON",
    'palette.forest': "FORESTA CLASSICA",
    'djeridung.title': "DJERIDUNG · NOTA PEDALE",
    'djeridung.description': "Un suono sostenuto e indipendente dal sequencer. Ogni controllo modifica l’audio durante la riproduzione.",
    'djeridung.note': "NOTA PEDALE",
    'djeridung.waveform': "FORMA D’ONDA",
    'djeridung.followTheory': "SEGUI SCALA / COLLEZIONE GLOBALE",
    'djeridung.level': "LIVELLO GENERALE",
    'djeridung.sub': "SUB · OTTAVA INFERIORE",
    'djeridung.fifth': "QUINTA",
    'djeridung.octave': "OTTAVA SUPERIORE",
    'djeridung.cutoff': "TAGLIO PASSA-BASSO",
    'djeridung.resonance': "RISONANZA",
    'djeridung.vibratoRate': "VELOCITÀ VIBRATO",
    'djeridung.vibratoDepth': "PROFONDITÀ VIBRATO",
    'djeridung.pan': "PANORAMICA",
    'djeridung.fadeIn': "FADE-IN",
    'djeridung.fadeOut': "FADE-OUT",
    'djeridung.partial3': "3ª PARZIALE",
    'djeridung.partial4': "4ª PARZIALE",
    'djeridung.partial5': "5ª PARZIALE",
    'djeridung.breath': "RESPIRO / RUMORE",
    'djeridung.breathCutoff': "FILTRO DEL RESPIRO",
    'djeridung.body': "CORPO RISONANTE",
    'djeridung.formant1Frequency': "FORMANTE 1 · FREQUENZA",
    'djeridung.formant1Q': "FORMANTE 1 · LARGHEZZA (Q)",
    'djeridung.formant2Frequency': "FORMANTE 2 · FREQUENZA",
    'djeridung.formant2Q': "FORMANTE 2 · LARGHEZZA (Q)",
    'djeridung.randomize': "⚄ RANDOMIZZA TIMBRO",
    'djeridung.start': "▶ AVVIA PEDALE",
    'djeridung.stop': "■ FERMA PEDALE",'help.title':'Aiuto rapido','help.inactive':'Attiva ? e indica o tocca un controllo per scoprirne la funzione. Il controllo non verrà attivato mentre l’aiuto è attivo.','help.active':'AIUTO ATTIVO · tocca, indica o usa Tab per esaminare un controllo. Premi ? o Esc per tornare alla modifica.','help.close':'CHIUDI AIUTO','manual.open':'APRI MANUALE','manual.close':'CHIUDI','transport.clear':'PULISCI','transport.cleared':'SEQUENZIATORE SVUOTATO',
    'transport.resetAll':'REIMPOSTA TUTTO', 'transport.resetAllConfirm':'La sessione di lavoro attuale verrà sostituita con le impostazioni di fabbrica di INSECTARIUM. Preset, campioni e registrazioni locali saranno conservati. Continuare?', 'transport.resetAllDone':'SESSIONE RIPRISTINATA · LIBRERIA CONSERVATA', 'transport.resetAllBusy':'Completa o salva la registrazione/acquisizione corrente prima di REIMPOSTA TUTTO.',
    'transport.resetAllSaveError':'IMPOSSIBILE SALVARE LA SESSIONE RIPRISTINATA',
    'transport.tempo':'TEMPO','transport.meter':'METRO','transport.swing':'SWING','transport.master':'VOLUME MASTER','transport.play':'RIPRODUCI','transport.stop':'STOP','transport.rec':'REGISTRA','transport.save':'SALVA','transport.load':'CARICA','transport.saveTake':'SALVA RIPRESA', 'transport.recordings':'REGISTRAZIONI',
    'preset.title':'LIBRERIA PRESET','preset.kind':'TIPO PRESET','preset.name':'Nome del preset','preset.saved':'PRESET LOCALI','preset.save':'SALVA PRESET','preset.apply':'APPLICA','preset.duplicate':'DUPLICA','preset.export':'ESPORTA','preset.import':'IMPORTA',
    'bank.title':'BANCHI SONORI','bank.description':'Due famiglie sonore originali che possono coesistere nella stessa composizione.','bank.patch':'PATCH','bank.load':'CARICA NELLA TRACCIA','bank.loadKit':'CARICA KIT',
    'drum.title':'LABORATORIO DELLE PARTI DI BATTERIA','drum.family':'FAMIGLIA','drum.voice':'PARTE','drum.presets':'PRESET DI FABBRICA / LOCALI','drum.load':'CARICA','drum.preview':'ASCOLTA','drum.stop':'STOP','drum.captureA':'ACQUISISCI A','drum.playA':'RIPRODUCI A','drum.captureB':'ACQUISISCI B','drum.playB':'RIPRODUCI B','drum.reset':'REIMPOSTA','drum.save':'SALVA','drum.apply':'APPLICA ALL’EDITOR','drum.assignKit':'ASSEGNA AL KIT','drum.assignTrack':'ASSEGNA ALLA TRACCIA','drum.duplicate':'DUPLICA','drum.export':'ESPORTA JSON','drum.import':'IMPORTA JSON',
    'kit.title':'SEQUENZIATORE DRUM KIT','kit.piece':'SELEZIONA PARTE','kit.name':'NOME KIT','kit.local':'KIT LOCALI','kit.load':'CARICA','kit.save':'SALVA KIT','kit.duplicate':'DUPLICA','kit.export':'ESPORTA JSON','kit.import':'IMPORTA JSON',
    'rhythm.title':'STUDI RITMICI DOCUMENTATI','rhythm.study':'STUDIO','rhythm.load':'CARICA NEL KIT',
    'bio.title':'LABORATORIO DI OGGETTI BIOACUSTICI','bio.object':'OGGETTO SONORO','bio.preview':'ASCOLTA','bio.stop':'STOP','bio.assign':'ASSEGNA ALLA TRACCIA','bio.export':'ESPORTA WAV','bio.duration':'DURATA',
    'matrix.add':'＋ TRACCIA','matrix.duplicate':'DUPLICA','matrix.remove':'− RIMUOVI','matrix.empty':'TRACCIA',
    'track.engine':'MOTORE','track.randomize':'CASUALIZZA','track.randomizeAll':'↻ TUTTO LIVE','track.rate':'VELOCITÀ','track.audition':'ASCOLTA TRACCIA','track.source':'SORGENTE TRACCIA','track.voice':'PARTE / OGGETTO',
    'track.synth':'MOTORE SINTETIZZATORE','track.drum':'PARTE DI BATTERIA','track.bio':'OGGETTO BIOACUSTICO','tabs.voice':'VOCE / INVILUPPO','tabs.spectrum':'SPETTRO / MODULAZIONE','tabs.granular':'GRANULARE / AUDIO DI CAMPO','tabs.pitch':'ALTEZZA / TEORIA',
    'granular.import':'＋ IMPORTA AUDIO','granular.record':'● REGISTRA MICROFONO','granular.stop':'■ FERMA E RIVEDI','granular.cancel':'SCARTA ACQUISIZIONE','granular.use':'SALVA E USA COME SORGENTE GRANULARE','granular.save':'SALVA SOLO LA RIPRESA','granular.discard':'SCARTA RIPRESA','granular.audition':'ASCOLTA I GRANI','granular.layerStart':'▶ AVVIA LIVELLO CONTINUO','granular.layerStop':'■ FERMA LIVELLO','granular.layerTitle':'LIVELLO GRANULARE CONTINUO','granular.layerRunning':'LIVELLO CONTINUO · IN ESECUZIONE','granular.layerStopped':'LIVELLO CONTINUO · FERMO','granular.render':'RENDERIZZA AMBIENTE',
    'pitch.title':'ORGANIZZAZIONE DELLE ALTEZZE','pitch.generate':'GENERA SEQUENZA DI ALTEZZE','pitch.clear':'CANCELLA NOTE','mixer.title':'CANALI DEL MIXER','mixer.channel':'CANALE','mixer.reset':'AZZERA PICCO MANTENUTO','mixer.peak':'MISURATORE PICCO MASTER',
    'library.title':'REGISTRAZIONI','library.close':'Chiudi registrazioni','library.intro':'Le riprese e le ambientazioni renderizzate vengono salvate su questo dispositivo. Esporta WAV per conservarne una copia esterna.',
    'param.frequency':'FREQUENZA','param.decay':'DECAY / CODA','param.attack':'ATTACCO','param.velocity':'VELOCITÀ','param.pan':'PANORAMICA','param.trackLevel':'LIVELLO TRACCIA','param.partials':'PARZIALI','param.harmonicTilt':'INCLINAZIONE ARMONICA','param.fmRatio':'RAPPORTO FM','param.fmIndex':'INDICE FM','param.filterCutoff':'TAGLIO FILTRO','param.resonance':'RISONANZA','param.noiseColor':'COLORE DEL RUMORE','param.partialProfile':'PROFILO PARZIALI','param.grainSize':'DIMENSIONE GRANO','param.grainDensity':'DENSITÀ GRANI','param.pitchJitter':'VARIAZIONE ALTEZZA','param.positionSpread':'DIFFUSIONE POSIZIONE','param.grainLayerLevel':'LIVELLO STRATO','param.grainRandomness':'PROFONDITÀ CASUALE','param.grainHarmonics':'DRIVE ARMONICO','param.pitchMode':'ORGANIZZAZIONE ALTEZZE','param.root':'TONICA / RADICE','param.scale':'SCALA / COLLEZIONE','param.lowOctave':'OTTAVA BASSA','param.highOctave':'OTTAVA ALTA','param.atonalMethod':'METODO ATONALE','param.pitchCollection':'COLLEZIONE CLASSI DI ALTEZZA','param.serialForm':'FORMA SERIALE','param.transposition':'TRASPOSIZIONE','param.ambienceLength':'DURATA AMBIENTE', 'common.preview':'ASCOLTA','common.stop':'STOP','common.save':'SALVA','common.load':'CARICA','common.export':'ESPORTA','common.import':'IMPORTA',
  }),
});

export function normalizeLanguage(locale) {
  const code = String(locale || '').trim().toLowerCase().split(/[-_]/, 1)[0];
  return SUPPORTED_LANGUAGES.includes(code) ? code : null;
}

export function detectInitialLanguage(storedLanguage, browserLanguage) {
  return normalizeLanguage(storedLanguage) || normalizeLanguage(browserLanguage) || 'pt';
}

export function translate(key, language = 'pt') {
  const locale = normalizeLanguage(language) || 'pt';
  return TRANSLATIONS[locale][key] ?? PT[key] ?? key;
}

function safeStorageRead(storage) {
  try { return storage?.getItem?.('insectarium-language') ?? null; } catch { return null; }
}

function safeStorageWrite(storage, language) {
  try { storage?.setItem?.('insectarium-language', language); } catch { /* private browsing may block storage */ }
}

function preserveLeadingGlyphs(current, translated) {
  const prefix = String(current || '').match(/^[\s▶■●＋＋−↻⚄▤]+/)?.[0] || '';
  const cleanPrefix = prefix.trim();
  const next = String(translated ?? '');
  if (cleanPrefix && next.trimStart().startsWith(cleanPrefix)) return next;
  return `${prefix}${next}`;
}

function applyTranslatedText(element, translated) {
  const textNodes = Array.from(element?.childNodes || []).filter(node => node.nodeType === 3);
  if (textNodes.length) {
    const target = textNodes.find(node => String(node.nodeValue || '').trim()) || textNodes[0];
    if (target) {
      const current = String(target.nodeValue || '');
      const leading = current.match(/^\s*/)?.[0] || '';
      const trailing = current.match(/\s*$/)?.[0] || '';
      target.nodeValue = `${leading}${preserveLeadingGlyphs(current.trim(), translated)}${trailing}`;
    }
    return;
  }
  if (!element?.children?.length) element.textContent = preserveLeadingGlyphs(element.textContent, translated);
}

function applyDocumentLanguage(root, language) {
  const dictionary = TRANSLATIONS[language] || PT;
  for (const element of root?.querySelectorAll?.('[data-i18n]') || []) {
    const key = element.dataset?.i18n || element.getAttribute?.('data-i18n');
    if (!key) continue;
    applyTranslatedText(element, dictionary[key] ?? PT[key] ?? key);
  }
  for (const [datasetKey, attribute] of [['i18nTitle', 'title'], ['i18nPlaceholder', 'placeholder'], ['i18nAriaLabel', 'aria-label']]) {
    for (const element of root?.querySelectorAll?.(`[data-${datasetKey.replace(/[A-Z]/g, letter => `-${letter.toLowerCase()}`)}]`) || []) {
      const key = element.dataset?.[datasetKey] || element.getAttribute?.(`data-${datasetKey.replace(/[A-Z]/g, letter => `-${letter.toLowerCase()}`)}`);
      if (key) element.setAttribute(attribute, dictionary[key] ?? PT[key] ?? key);
    }
  }
  if (root?.documentElement) root.documentElement.lang = LANGUAGE_TAGS[language];
  const selector = root?.getElementById?.('languageSelect');
  if (selector) selector.value = language;
}

function safeDefaultStorage() {
  try { return globalThis.localStorage; } catch { return null; }
}

export function createI18nController({ root = globalThis.document, storage, browserLanguage = globalThis.navigator?.language } = {}) {
  const persistence = storage === undefined ? safeDefaultStorage() : storage;
  let language = detectInitialLanguage(safeStorageRead(persistence), browserLanguage);
  const apply = nextLanguage => {
    language = normalizeLanguage(nextLanguage) || 'pt';
    applyDocumentLanguage(root, language);
    safeStorageWrite(persistence, language);
    if (typeof root?.dispatchEvent === 'function' && typeof globalThis.CustomEvent === 'function') {
      root.dispatchEvent(new CustomEvent('insectarium:languagechange', { detail: { language } }));
    }
    return language;
  };
  apply(language);
  return Object.freeze({
    get language() { return language; },
    setLanguage: apply,
    refresh: () => apply(language),
    t: key => translate(key, language),
  });
}
