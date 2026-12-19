const HELP = Object.freeze({
  pt: {
    playBtn: ['Reproduzir', 'Inicia o sequenciador. Os passos acesos de cada pista e do kit são tocados no tempo definido.'],
    stopBtn: ['Parar', 'Interrompe a reprodução e encerra as vozes que ainda estiverem soando. Não apaga os passos.'],
    recBtn: ['Gravar a saída', 'Registra o som que sai do master. Se o sequenciador estiver parado, a reprodução começa junto com a gravação.'],
    bpm: ['Tempo (BPM)', 'Define a velocidade da música em batidas por minuto. Um número maior deixa a sequência mais rápida.'],
    beatsPerBar: ['Numerador do compasso', 'Define quantas batidas existem em cada ciclo do compasso.'],
    beatUnit: ['Unidade do compasso', 'Define qual figura musical representa uma batida: 4 para semínima, 8 para colcheia e assim por diante.'],
    swing: ['Swing', 'Atrasa alternadamente as subdivisões para criar um balanço desigual. Em zero, as subdivisões ficam regulares.'],
    master: ['Volume geral', 'Controla o nível de saída de toda a composição, depois da soma das pistas.'],
    clearSequencerBtn: ['Limpar sequenciador', 'Apaga todos os passos ativos das pistas e do kit de bateria em um único comando. Mantém instrumentos, parâmetros, nomes e configurações.'],
    saveBtn: ['Salvar padrão', 'Exporta a composição atual em um arquivo JSON que pode ser guardado e carregado depois.'],
    loadBtn: ['Carregar padrão', 'Importa um arquivo JSON de composição. O conteúdo carregado substitui a sessão atual após a confirmação do navegador.'],
    libraryBtn: ['Gravações', 'Abre a biblioteca local de tomadas gravadas e ambiências renderizadas neste dispositivo.'],
    savePresetBtn: ['Salvar preset', 'Guarda o instrumento, a pista, o kit ou a sessão na biblioteca local de presets.'],
    applyPresetBtn: ['Aplicar preset', 'Aplica o preset selecionado ao módulo correspondente. Confira a confirmação quando houver substituição.'],
    soundBankLoadBtn: ['Carregar patch', 'Aplica o timbre selecionado à pista atual. Os passos e os ajustes de mixagem da pista são preservados.'],
    drumPreviewBtn: ['Pré-ouvir peça', 'Toca uma prévia isolada da peça de bateria que está aberta no editor. Não altera o sequenciador.'],
    drumAssignTrackBtn: ['Atribuir à pista', 'Transforma a peça editada em fonte da pista selecionada na matriz principal.'],
    drumKitAssignBtn: ['Atribuir ao kit', 'Envia o timbre editado para o slot de bateria selecionado no kit de dez peças.'],
    loadRhythmStudyBtn: ['Carregar estudo rítmico', 'Carrega o ciclo documentado no sequenciador de bateria. Os padrões atuais das dez peças serão substituídos.'],
    bioacousticPreviewBtn: ['Pré-ouvir objeto', 'Toca uma prévia isolada do objeto bioacústico selecionado. A síntese é procedural, não uma gravação de campo.'],
    bioacousticAssignTrackBtn: ['Atribuir objeto à pista', 'Usa o objeto e os parâmetros atuais como fonte da pista selecionada na matriz principal.'],
    bioacousticExportBtn: ['Exportar WAV', 'Gera um arquivo WAV do objeto bioacústico com os parâmetros e a duração atuais.'],
    addTrackBtn: ['Adicionar pista', 'Cria uma nova pista independente na matriz principal. Cada pista pode usar uma fonte e um timbre próprios.'],
    duplicateTrackBtn: ['Duplicar pista', 'Cria uma cópia da pista selecionada, incluindo seus passos e parâmetros.'],
    removeTrackBtn: ['Remover pista', 'Exclui a pista selecionada e seus passos da composição. Use com atenção.'],
    engineSelect: ['Motor de síntese', 'Escolhe o método usado para gerar o som da pista: pulso, tom, ruído, FM, aditivo, subtrativo ou granular.'],
    randomizeTrackBtn: ['Aleatorizar pista', 'Gera uma nova combinação de parâmetros para a pista selecionada.'],
    randomizeTrackLiveBtn: ['Aleatorização contínua', 'Ativa ou desativa a mudança automática dos parâmetros da pista em tempo real.'],
    auditionBtn: ['Ouvir pista', 'Toca a pista selecionada uma vez, sem iniciar o sequenciador inteiro.'],
    trackSourceType: ['Fonte da pista', 'Escolhe se a pista usa um sintetizador, uma peça de bateria ou um objeto bioacústico.'],
    importBtn: ['Importar áudio', 'Carrega um arquivo de áudio do dispositivo para ser usado como material granular.'],
    micRecordBtn: ['Gravar microfone', 'Solicita permissão e começa a capturar o microfone. O navegador pode pedir autorização.'],
    micStopBtn: ['Parar e revisar', 'Encerra a captura do microfone e abre as opções para salvar, usar como fonte granular ou descartar.'],
    micCancelBtn: ['Cancelar captura', 'Descarta a captura de microfone que ainda não foi confirmada.'],
    micUseBtn: ['Salvar e usar como granular', 'Salva a tomada e a associa como fonte de áudio da pista selecionada.'],
    granularAuditionBtn: ['Ouvir grãos', 'Toca uma prévia granular usando o áudio importado e os parâmetros atuais.'],
    renderBtn: ['Renderizar ambiência', 'Gera um arquivo de áudio contínuo a partir do material granular e da duração escolhida.'],
    generatePitchBtn: ['Gerar sequência de alturas', 'Cria notas para os passos da pista de acordo com o modo tonal ou atonal e o registro escolhidos.'],
    clearPitchBtn: ['Limpar notas', 'Remove as alturas individuais dos passos. A frequência base da pista volta a ser usada.'],
    mixerChannelSelect: ['Canal do mixer', 'Seleciona qual pista, bus de bateria ou master será exibido e editado no mixer.'],
    resetPeakHoldBtn: ['Zerar retenção de pico', 'Limpa o valor de pico máximo retido pelo medidor master. Não altera o áudio.'],
    languageSelect: ['Idioma da interface', 'Muda os textos da interface e da ajuda. A escolha fica salva neste dispositivo e não altera a composição.'],
    quickHelpToggle: ['Ajuda rápida', 'Ativa o modo de consulta. Com ele ligado, toque ou aponte para qualquer controle para ler sua explicação sem acioná-lo.'],
    workspaceSequence: ["Sequenciador", "Área de padrões rítmicos, kit de bateria, matriz de passos e edição da pista selecionada."],
    workspaceSound: ["Laboratório de som", "Área de presets, bancos sonoros, instrumentos contínuos e laboratórios de fontes sonoras."],
    workspaceMixer: ["Mixer", "Área de mixagem por pista, drum bus e master, com efeitos e medidores."],
    presetPanel: ["Biblioteca de presets", "Salve, organize, importe e aplique presets de instrumentos, pistas, kits e sessões."],
    soundBankPanel: ["Bancos de sons", "Escolha uma família e um patch; ajuste macros e aplique o timbre à pista selecionada."],
    drumKitPanel: ["Sequenciador de bateria", "Programe os dez elementos do kit, selecione a peça e ajuste nível, panorama e choke."],
    matrixPanel: ["Matriz de padrões", "Cada linha é uma pista e cada célula é um passo. Selecione uma pista para editar seu som."],
    trackInspector: ["Editor da pista", "Escolha o motor, fonte e parâmetros da pista. As abas organizam envelope, espectro, granular e teoria musical."],
    sourceParameterPanel: ["Parâmetros da fonte", "Ajusta diretamente a fonte de áudio associada à pista selecionada."],
    kitPieceEditor: ["Editor da peça do kit", "Edita o timbre da peça selecionada no kit, sem alterar a prévia isolada do laboratório."],
    djeridungPanel: ["Nota pedal", "Gera um som sustentado independente do sequenciador, com harmônicos, filtro, modulação e panorama."],
    drumEditorPanel: ["Laboratório de bateria", "Crie e compare timbres de bateria, capture variações e atribua o resultado a um kit ou pista."],
    rhythmStudyPanel: ["Estudos rítmicos", "Consulte ciclos documentados e carregue um padrão para o sequenciador de bateria."],
    bioacousticPanel: ["Objetos bioacústicos", "Explore objetos sonoros procedurais, ajuste seus parâmetros, ouça e exporte WAV."],
    mixerPanel: ["Mixer e efeitos", "Selecione uma pista, drum bus ou master para ajustar níveis, processamento e ordem dos efeitos."],
    mixerMeter: ["Medidor do master", "Mostra pico de amostra e RMS em dBFS. Não é medição true-peak conforme ITU."],
  },
  en: {
    playBtn: ['Play', 'Starts the sequencer. Lit steps in every track and in the drum kit are played at the selected tempo.'],
    stopBtn: ['Stop', 'Stops playback and ends voices that are still sounding. It does not erase steps.'],
    recBtn: ['Record output', 'Records the master output. If the sequencer is stopped, playback starts with recording.'],
    bpm: ['Tempo (BPM)', 'Sets the music speed in beats per minute. A larger number makes the sequence faster.'],
    beatsPerBar: ['Meter numerator', 'Sets how many beats are in each bar.'],
    beatUnit: ['Meter denominator', 'Sets which note value counts as one beat: 4 for a quarter note, 8 for an eighth note, and so on.'],
    swing: ['Swing', 'Delays alternating subdivisions to create a lilt. At zero, subdivisions are evenly spaced.'],
    master: ['Master level', 'Controls the output level of the entire composition after all tracks are summed.'],
    clearSequencerBtn: ['Clear sequencer', 'Clears all active steps in tracks and the drum kit with one command. Keeps instruments, parameters, names and settings.'],
    saveBtn: ['Save pattern', 'Exports the current composition as a JSON file so it can be stored and loaded later.'],
    loadBtn: ['Load pattern', 'Imports a composition JSON file. The loaded content replaces the current session after browser confirmation.'],
    libraryBtn: ['Recordings', 'Opens the local library of takes and rendered ambiences stored on this device.'],
    savePresetBtn: ['Save preset', 'Stores the instrument, track, kit or session in the local preset library.'],
    applyPresetBtn: ['Apply preset', 'Applies the selected preset to its matching module. Review any replacement confirmation.'],
    soundBankLoadBtn: ['Load patch', 'Applies the selected sound to the current track. Track steps and mix settings are preserved.'],
    drumPreviewBtn: ['Preview drum piece', 'Plays an isolated preview of the drum piece currently open in the editor. It does not change the sequencer.'],
    drumAssignTrackBtn: ['Assign to track', 'Makes the edited drum piece the sound source of the selected main sequencer track.'],
    drumKitAssignBtn: ['Assign to kit', 'Sends the edited sound to the selected slot in the ten-piece drum kit.'],
    loadRhythmStudyBtn: ['Load rhythm study', 'Loads the documented cycle into the drum sequencer. Current patterns for all ten kit pieces are replaced.'],
    bioacousticPreviewBtn: ['Preview object', 'Plays an isolated preview of the selected bioacoustic object. This is procedural synthesis, not a field recording.'],
    bioacousticAssignTrackBtn: ['Assign object to track', 'Uses the current object and parameters as the sound source of the selected main sequencer track.'],
    bioacousticExportBtn: ['Export WAV', 'Creates a WAV file of the bioacoustic object using the current parameters and duration.'],
    addTrackBtn: ['Add track', 'Creates a new independent lane in the main matrix. Each track can use its own sound source and timbre.'],
    duplicateTrackBtn: ['Duplicate track', 'Creates a copy of the selected track, including its steps and parameters.'],
    removeTrackBtn: ['Remove track', 'Deletes the selected track and its steps from the composition. Use carefully.'],
    engineSelect: ['Synthesis engine', 'Chooses how this track creates sound: pulse, tone, noise, FM, additive, subtractive or granular.'],
    randomizeTrackBtn: ['Randomize track', 'Creates a new combination of parameters for the selected track.'],
    randomizeTrackLiveBtn: ['Continuous randomization', 'Turns automatic real-time parameter changes for this track on or off.'],
    auditionBtn: ['Audition track', 'Plays the selected track once without starting the full sequencer.'],
    trackSourceType: ['Track source', 'Chooses whether this track uses a synth engine, a drum piece or a bioacoustic object.'],
    importBtn: ['Import audio', 'Loads an audio file from your device to use as granular material.'],
    micRecordBtn: ['Record microphone', 'Requests permission and starts microphone capture. The browser may ask you to allow access.'],
    micStopBtn: ['Stop and review', 'Ends microphone capture and offers to save it, use it as a granular source or discard it.'],
    micCancelBtn: ['Cancel capture', 'Discards the microphone capture that has not yet been confirmed.'],
    micUseBtn: ['Save and use as granular', 'Saves the take and assigns it as the selected track audio source.'],
    granularAuditionBtn: ['Audition grains', 'Plays a granular preview using the imported audio and current parameters.'],
    renderBtn: ['Render ambience', 'Creates a continuous audio file from the granular material and selected duration.'],
    generatePitchBtn: ['Generate pitch sequence', 'Creates notes for the track steps using the selected tonal or atonal mode and register.'],
    clearPitchBtn: ['Clear notes', 'Removes per-step pitch overrides. The track base frequency is used again.'],
    mixerChannelSelect: ['Mixer channel', 'Selects which track, drum bus or master channel is shown and edited in the mixer.'],
    resetPeakHoldBtn: ['Reset peak hold', 'Clears the maximum peak value held by the master meter. It does not change the audio.'],
    languageSelect: ['Interface language', 'Changes interface and help text. Your choice is stored on this device and does not change the composition.'],
    quickHelpToggle: ['Quick Help', 'Turns inspection mode on. While enabled, point to or tap any control to read its explanation without activating it.'],
    workspaceSequence: ["Sequencer", "Workspace for rhythmic patterns, drum kit, step matrix and selected-track editing."],
    workspaceSound: ["Sound Lab", "Workspace for presets, sound banks, continuous instruments and sound-source laboratories."],
    workspaceMixer: ["Mixer", "Workspace for track, drum-bus and master mixing, effects and meters."],
    presetPanel: ["Preset Library", "Save, organize, import and apply instrument, track, kit and session presets."],
    soundBankPanel: ["Sound Banks", "Choose a family and patch, shape its macros and load the sound into the selected track."],
    drumKitPanel: ["Drum Kit Sequencer", "Program the ten kit pieces, choose a piece and adjust level, pan and choke."],
    matrixPanel: ["Pattern Matrix", "Each row is a track and each cell is a step. Select a track to edit its sound."],
    trackInspector: ["Track Editor", "Choose the engine, source and track parameters. Tabs organize envelope, spectrum, granular and musical theory."],
    sourceParameterPanel: ["Source Parameters", "Directly adjusts the audio source assigned to the selected track."],
    kitPieceEditor: ["Kit Piece Editor", "Edits the selected kit piece without changing the isolated laboratory preview."],
    djeridungPanel: ["Pedal Tone", "Generates a sustained sound independently from the sequencer, with harmonics, filter, modulation and pan."],
    drumEditorPanel: ["Drum Lab", "Create and compare drum sounds, capture variations and assign the result to a kit or track."],
    rhythmStudyPanel: ["Rhythm Studies", "Explore documented cycles and load a pattern into the drum sequencer."],
    bioacousticPanel: ["Bioacoustic Objects", "Explore procedural sound objects, adjust parameters, audition and export WAV."],
    mixerPanel: ["Mixer and Effects", "Select a track, drum bus or master to adjust levels, processing and effect order."],
    mixerMeter: ["Master Meter", "Displays sample peak and RMS in dBFS. It is not an ITU true-peak meter."],
  },
  es: {
    playBtn: ['Reproducir', 'Inicia el secuenciador. Se reproducen los pasos encendidos de cada pista y del kit al tempo elegido.'],
    stopBtn: ['Detener', 'Detiene la reproducción y termina las voces que aún suenan. No borra los pasos.'],
    recBtn: ['Grabar salida', 'Graba la salida master. Si el secuenciador está detenido, la reproducción comienza junto con la grabación.'],
    bpm: ['Tempo (BPM)', 'Define la velocidad musical en pulsos por minuto. Un número mayor acelera la secuencia.'],
    beatsPerBar: ['Numerador del compás', 'Define cuántos pulsos contiene cada compás.'], beatUnit: ['Denominador del compás', 'Define qué figura representa un pulso: 4 para negra, 8 para corchea, etc.'],
    swing: ['Swing', 'Retrasa subdivisiones alternas para crear balanceo. En cero, las subdivisiones son regulares.'], master: ['Volumen master', 'Controla el nivel de salida de toda la composición después de sumar las pistas.'],
    clearSequencerBtn: ['Limpiar secuenciador', 'Borra todos los pasos activos de las pistas y del kit de batería con un solo comando. Conserva instrumentos, parámetros, nombres y ajustes.'],
    saveBtn: ['Guardar patrón', 'Exporta la composición actual como archivo JSON para guardarla y cargarla después.'], loadBtn: ['Cargar patrón', 'Importa un archivo JSON. El contenido reemplaza la sesión actual tras la confirmación del navegador.'], libraryBtn: ['Grabaciones', 'Abre la biblioteca local de tomas y ambientes renderizados en este dispositivo.'],
    savePresetBtn: ['Guardar preset', 'Guarda el instrumento, la pista, el kit o la sesión en la biblioteca local de presets.'], applyPresetBtn: ['Aplicar preset', 'Aplica el preset seleccionado a su módulo correspondiente. Revisa las confirmaciones de sustitución.'], soundBankLoadBtn: ['Cargar patch', 'Aplica el sonido seleccionado a la pista actual. Conserva los pasos y ajustes de mezcla de la pista.'],
    drumPreviewBtn: ['Preescuchar pieza', 'Reproduce una vista previa aislada de la pieza abierta en el editor. No cambia el secuenciador.'], drumAssignTrackBtn: ['Asignar a pista', 'Convierte la pieza editada en la fuente sonora de la pista seleccionada en la matriz principal.'], drumKitAssignBtn: ['Asignar al kit', 'Envía el sonido editado al slot seleccionado del kit de diez piezas.'], loadRhythmStudyBtn: ['Cargar estudio rítmico', 'Carga el ciclo documentado en el secuenciador de batería. Sustituye los patrones actuales de las diez piezas.'],
    bioacousticPreviewBtn: ['Preescuchar objeto', 'Reproduce una vista previa aislada del objeto bioacústico seleccionado. Es síntesis procedural, no grabación de campo.'], bioacousticAssignTrackBtn: ['Asignar objeto a pista', 'Usa el objeto y los parámetros actuales como fuente sonora de la pista seleccionada.'], bioacousticExportBtn: ['Exportar WAV', 'Crea un WAV del objeto bioacústico con los parámetros y duración actuales.'],
    addTrackBtn: ['Añadir pista', 'Crea una nueva línea independiente en la matriz principal. Cada pista puede usar su propia fuente y timbre.'], duplicateTrackBtn: ['Duplicar pista', 'Crea una copia de la pista seleccionada, incluidos sus pasos y parámetros.'], removeTrackBtn: ['Eliminar pista', 'Elimina la pista seleccionada y sus pasos de la composición. Úsalo con cuidado.'],
    engineSelect: ['Motor de síntesis', 'Elige cómo se genera el sonido: pulso, tono, ruido, FM, aditivo, sustractivo o granular.'], randomizeTrackBtn: ['Aleatorizar pista', 'Crea una nueva combinación de parámetros para la pista seleccionada.'], randomizeTrackLiveBtn: ['Aleatorización continua', 'Activa o desactiva los cambios automáticos en tiempo real de los parámetros.'], auditionBtn: ['Escuchar pista', 'Reproduce la pista seleccionada una vez sin iniciar todo el secuenciador.'], trackSourceType: ['Fuente de pista', 'Elige si la pista usa un sintetizador, una pieza de batería o un objeto bioacústico.'],
    importBtn: ['Importar audio', 'Carga un archivo de audio del dispositivo para utilizarlo como material granular.'], micRecordBtn: ['Grabar micrófono', 'Solicita permiso e inicia la captura del micrófono. El navegador puede pedir autorización.'], micStopBtn: ['Detener y revisar', 'Termina la captura y permite guardarla, usarla como fuente granular o descartarla.'], micCancelBtn: ['Cancelar captura', 'Descarta la captura de micrófono que aún no se ha confirmado.'], micUseBtn: ['Guardar y usar como granular', 'Guarda la toma y la asigna como fuente de audio de la pista seleccionada.'], granularAuditionBtn: ['Escuchar granos', 'Reproduce una vista granular con el audio importado y los parámetros actuales.'], renderBtn: ['Renderizar ambiente', 'Crea un archivo de audio continuo a partir del material granular y la duración elegida.'],
    generatePitchBtn: ['Generar secuencia de alturas', 'Crea notas para los pasos según el modo tonal o atonal y el registro elegidos.'], clearPitchBtn: ['Borrar notas', 'Elimina las alturas individuales de los pasos. Vuelve a utilizarse la frecuencia base.'], mixerChannelSelect: ['Canal del mezclador', 'Selecciona qué pista, bus de batería o master se muestra en el mezclador.'], resetPeakHoldBtn: ['Reiniciar retención de pico', 'Limpia el pico máximo retenido por el medidor master. No cambia el audio.'], languageSelect: ['Idioma de la interfaz', 'Cambia los textos de la interfaz y la ayuda. La elección se guarda en este dispositivo.'], quickHelpToggle: ['Ayuda rápida', 'Activa el modo de consulta. Toca o apunta a un control para leer su explicación sin activarlo.'],
    workspaceSequence: ["Secuenciador", "Área de patrones rítmicos, kit de batería, matriz de pasos y edición de la pista seleccionada."],
    workspaceSound: ["Laboratorio de sonido", "Área de presets, bancos sonoros, instrumentos continuos y laboratorios de fuentes."],
    workspaceMixer: ["Mezclador", "Área de mezcla por pista, drum bus y master, con efectos y medidores."],
    presetPanel: ["Biblioteca de presets", "Guarda, organiza, importa y aplica presets de instrumentos, pistas, kits y sesiones."],
    soundBankPanel: ["Bancos de sonido", "Elige una familia y un patch, ajusta sus macros y carga el sonido en la pista seleccionada."],
    drumKitPanel: ["Secuenciador de batería", "Programa las diez piezas del kit, elige una pieza y ajusta nivel, panorama y choke."],
    matrixPanel: ["Matriz de patrones", "Cada fila es una pista y cada celda es un paso. Selecciona una pista para editar su sonido."],
    trackInspector: ["Editor de pista", "Elige motor, fuente y parámetros. Las pestañas organizan envolvente, espectro, granular y teoría musical."],
    sourceParameterPanel: ["Parámetros de fuente", "Ajusta directamente la fuente de audio asignada a la pista seleccionada."],
    kitPieceEditor: ["Editor de pieza del kit", "Edita la pieza seleccionada sin cambiar la vista previa aislada del laboratorio."],
    djeridungPanel: ["Nota pedal", "Genera un sonido sostenido independiente del secuenciador, con armónicos, filtro, modulación y panorama."],
    drumEditorPanel: ["Laboratorio de batería", "Crea y compara sonidos de batería, captura variaciones y asigna el resultado a un kit o pista."],
    rhythmStudyPanel: ["Estudios rítmicos", "Explora ciclos documentados y carga un patrón en el secuenciador de batería."],
    bioacousticPanel: ["Objetos bioacústicos", "Explora objetos sonoros procedurales, ajusta parámetros, escucha y exporta WAV."],
    mixerPanel: ["Mezclador y efectos", "Selecciona una pista, drum bus o master para ajustar niveles, procesamiento y orden de efectos."],
    mixerMeter: ["Medidor master", "Muestra pico de muestra y RMS en dBFS. No mide true-peak según ITU."],
  },
  zh: {
    playBtn: ['播放', '启动音序器。所有音轨和鼓组中已点亮的步骤都会按当前速度播放。'], stopBtn: ['停止', '停止播放并结束仍在发声的音色，不会删除步骤。'], recBtn: ['录制输出', '录制主输出。如果音序器已停止，录音时会同时开始播放。'], bpm: ['速度（BPM）', '设置每分钟拍数。数字越大，序列播放越快。'], beatsPerBar: ['拍号分子', '设置每小节包含多少拍。'], beatUnit: ['拍号分母', '设置哪种音符代表一拍：4 代表四分音符，8 代表八分音符。'], swing: ['摇摆', '交替延后部分细分节拍以产生摇摆感。设为零时节拍均匀。'], master: ['主音量', '控制所有音轨合并后的整体输出音量。'],
    clearSequencerBtn: ['清空音序器', '一次清除所有音轨和鼓组中的活动步骤，同时保留乐器、参数、名称和设置。'], saveBtn: ['保存音序', '将当前作品导出为 JSON 文件，以便保存和再次载入。'], loadBtn: ['载入音序', '导入 JSON 作品文件。确认后会替换当前会话。'], libraryBtn: ['录音库', '打开保存在本设备上的录音和渲染环境音。'], savePresetBtn: ['保存预设', '将乐器、音轨、鼓组或会话保存到本地预设库。'], applyPresetBtn: ['应用预设', '将所选预设应用到对应模块。替换前请检查确认信息。'], soundBankLoadBtn: ['载入音色补丁', '将所选声音应用到当前音轨，并保留音轨步骤和混音设置。'],
    drumPreviewBtn: ['试听鼓件', '单独试听编辑器中打开的鼓件，不会更改音序器。'], drumAssignTrackBtn: ['分配到音轨', '将编辑后的鼓件设为主音序器当前音轨的声源。'], drumKitAssignBtn: ['分配到鼓组', '将编辑后的声音发送到十件鼓组中选定的槽位。'], loadRhythmStudyBtn: ['载入节奏研究', '将有文献记录的节奏周期载入鼓音序器，并替换十件鼓的现有节奏。'],
    bioacousticPreviewBtn: ['试听生物声学对象', '单独试听所选对象。它是程序合成声音，不是野外录音。'], bioacousticAssignTrackBtn: ['将对象分配到音轨', '使用当前对象和参数作为所选主音序器音轨的声源。'], bioacousticExportBtn: ['导出 WAV', '使用当前参数和时长生成对象的 WAV 文件。'],
    addTrackBtn: ['添加音轨', '在主矩阵中创建独立音轨。每条音轨可以有自己的声源和音色。'], duplicateTrackBtn: ['复制音轨', '复制所选音轨，包括步骤和参数。'], removeTrackBtn: ['删除音轨', '从作品中删除所选音轨和步骤。请谨慎使用。'], engineSelect: ['合成引擎', '选择声音生成方式：脉冲、音调、噪声、FM、加法、减法或颗粒合成。'], randomizeTrackBtn: ['随机化音轨', '为所选音轨生成一组新的参数组合。'], randomizeTrackLiveBtn: ['连续随机化', '开启或关闭该音轨参数的实时自动变化。'], auditionBtn: ['试听音轨', '单独播放所选音轨一次，不启动整个音序器。'], trackSourceType: ['音轨声源', '选择此音轨使用合成引擎、鼓件或生物声学对象。'],
    importBtn: ['导入音频', '从设备载入音频文件，作为颗粒合成素材。'], micRecordBtn: ['录制麦克风', '请求权限并开始麦克风录音。浏览器可能会要求授权。'], micStopBtn: ['停止并检查', '结束录音，并选择保存、用作颗粒声源或丢弃。'], micCancelBtn: ['取消录音', '丢弃尚未确认的麦克风录音。'], micUseBtn: ['保存并用作颗粒声源', '保存录音并将其设为当前音轨的音频源。'], granularAuditionBtn: ['试听颗粒', '使用导入音频和当前参数播放颗粒试听。'], renderBtn: ['渲染环境音', '根据颗粒素材和所选时长生成连续音频文件。'], generatePitchBtn: ['生成音高序列', '根据所选调性/无调性模式和音域为步骤生成音符。'], clearPitchBtn: ['清除音符', '删除每个步骤的音高覆盖，恢复使用音轨基础频率。'], mixerChannelSelect: ['混音通道', '选择要在混音器中显示和编辑的音轨、鼓总线或主通道。'], resetPeakHoldBtn: ['重置峰值保持', '清除主电平表保持的最大峰值，不会改变声音。'], languageSelect: ['界面语言', '更改界面和帮助文字。此选择保存在本设备上，不会改变作品。'], quickHelpToggle: ['快速帮助', '启用检查模式。触摸或指向控件即可阅读说明，不会执行该控件。'],
    workspaceSequence: ["音序器", "节奏型、鼓组、步进矩阵和所选音轨编辑区。"],
    workspaceSound: ["声音实验室", "预设、音色库、持续音色和声音源实验区。"],
    workspaceMixer: ["混音器", "音轨、鼓总线和主通道的混音、效果与电平表。"],
    presetPanel: ["预设库", "保存、整理、导入和应用乐器、音轨、鼓组及会话预设。"],
    soundBankPanel: ["音色库", "选择音色家族和补丁，调整宏参数并加载到当前音轨。"],
    drumKitPanel: ["鼓组音序器", "编排十个鼓件，选择鼓件并调整电平、声像和制音组。"],
    matrixPanel: ["步进矩阵", "每一行是一条音轨，每个方格是一个步骤。选择音轨以编辑声音。"],
    trackInspector: ["音轨编辑器", "选择合成引擎、声源和参数。选项卡分别管理包络、频谱、颗粒合成和音乐理论。"],
    sourceParameterPanel: ["声源参数", "直接调整分配给当前音轨的音频声源。"],
    kitPieceEditor: ["鼓件编辑器", "编辑鼓组中选定的鼓件，不影响实验室中的独立试听。"],
    djeridungPanel: ["持续音", "生成独立于音序器的持续声音，可调谐波、滤波、调制和声像。"],
    drumEditorPanel: ["鼓件实验室", "创建并比较鼓声，捕捉变化，并将结果分配给鼓组或音轨。"],
    rhythmStudyPanel: ["节奏研究", "查看有文献依据的节奏周期，并将模式载入鼓组音序器。"],
    bioacousticPanel: ["生物声学对象", "探索程序合成的声音对象，调整参数、试听并导出 WAV。"],
    mixerPanel: ["混音与效果", "选择音轨、鼓总线或主通道，调整电平、处理和效果顺序。"],
    mixerMeter: ["主电平表", "以 dBFS 显示采样峰值和 RMS，不是 ITU true-peak 真峰值表。"],
  },
  ja: {
    playBtn: ['再生', 'シーケンサーを開始します。各トラックとドラムキットの点灯ステップが設定テンポで再生されます。'], stopBtn: ['停止', '再生を停止し、鳴っている音を終了します。ステップは消去されません。'], recBtn: ['出力を録音', 'マスター出力を録音します。停止中なら録音と同時に再生を開始します。'], bpm: ['テンポ（BPM）', '1分あたりの拍数を設定します。数値が大きいほど速く再生されます。'], beatsPerBar: ['拍子の分子', '1小節に含まれる拍数を設定します。'], beatUnit: ['拍子の分母', '1拍を表す音符を設定します。4は四分音符、8は八分音符です。'], swing: ['スウィング', '交互の細分音符を遅らせ、揺れを作ります。0では均等です。'], master: ['マスターレベル', 'すべてのトラックを合算した後の全体出力レベルを調整します。'],
    clearSequencerBtn: ['シーケンサーをクリア', 'すべてのトラックとドラムキットの有効なステップを一度に消去します。音源、パラメーター、名前、設定は保持します。'], saveBtn: ['パターンを保存', '現在の作品をJSONファイルとして書き出し、後で保存・読み込みできます。'], loadBtn: ['パターンを読み込む', 'JSON作品ファイルを読み込みます。確認後、現在のセッションを置き換えます。'], libraryBtn: ['録音ライブラリ', 'この端末に保存された録音とレンダーした環境音を開きます。'], savePresetBtn: ['プリセットを保存', '楽器、トラック、キットまたはセッションをローカルプリセットライブラリに保存します。'], applyPresetBtn: ['プリセットを適用', '選択したプリセットを対応するモジュールに適用します。置き換えの確認を確認してください。'], soundBankLoadBtn: ['パッチを読み込む', '選択した音色を現在のトラックに適用します。ステップとミックス設定は保持されます。'],
    drumPreviewBtn: ['ドラム音色を試聴', 'エディターで選択中のドラム音色を単独で試聴します。シーケンサーは変更しません。'], drumAssignTrackBtn: ['トラックに割り当て', '編集したドラム音色をメインマトリクスで選択中のトラック音源にします。'], drumKitAssignBtn: ['キットに割り当て', '編集した音色を10ピースのドラムキットの選択スロットへ送ります。'], loadRhythmStudyBtn: ['リズム研究を読み込む', '文献付きのリズム周期をドラムシーケンサーに読み込み、10ピースのパターンを置き換えます。'],
    bioacousticPreviewBtn: ['オブジェクトを試聴', '選択した生物音響オブジェクトを単独で再生します。野外録音ではなく手続き的合成です。'], bioacousticAssignTrackBtn: ['オブジェクトをトラックに割り当て', '現在のオブジェクトとパラメーターを選択中のトラック音源にします。'], bioacousticExportBtn: ['WAVを書き出す', '現在のパラメーターと長さでオブジェクトのWAVファイルを作成します。'],
    addTrackBtn: ['トラックを追加', 'メインマトリクスに独立したトラックを作成します。各トラックは別の音源と音色を使用できます。'], duplicateTrackBtn: ['トラックを複製', 'ステップとパラメーターを含め、選択中のトラックを複製します。'], removeTrackBtn: ['トラックを削除', '選択中のトラックとステップを作品から削除します。慎重に使用してください。'], engineSelect: ['シンセエンジン', 'パルス、トーン、ノイズ、FM、加算、減算、グラニュラーから音の生成方法を選びます。'], randomizeTrackBtn: ['トラックをランダム化', '選択中のトラックに新しいパラメーターの組み合わせを作ります。'], randomizeTrackLiveBtn: ['連続ランダム化', 'トラックのパラメーターをリアルタイムで自動変更する機能を切り替えます。'], auditionBtn: ['トラックを試聴', 'シーケンサー全体を開始せず、選択中のトラックだけを一度再生します。'], trackSourceType: ['トラック音源', 'このトラックがシンセ、ドラム音色、生物音響オブジェクトのどれを使うか選びます。'],
    importBtn: ['オーディオを読み込む', '端末から音声ファイルを読み込み、グラニュラー素材として使用します。'], micRecordBtn: ['マイク録音', '許可を求めてマイク録音を開始します。ブラウザーがアクセス許可を尋ねる場合があります。'], micStopBtn: ['停止して確認', 'マイク録音を終了し、保存、グラニュラー音源として使用、破棄を選べます。'], micCancelBtn: ['録音をキャンセル', 'まだ確定していないマイク録音を破棄します。'], micUseBtn: ['保存してグラニュラーに使用', '録音を保存し、選択中のトラック音源に割り当てます。'], granularAuditionBtn: ['グレインを試聴', '読み込んだ音声と現在のパラメーターでグラニュラー音を試聴します。'], renderBtn: ['アンビエンスをレンダー', 'グラニュラー素材と指定時間から連続した音声ファイルを作成します。'], generatePitchBtn: ['音高シーケンスを生成', '選択した調性/無調性モードと音域に従ってステップに音符を作成します。'], clearPitchBtn: ['音符を消去', '各ステップの音高指定を消去し、トラックの基本周波数に戻します。'], mixerChannelSelect: ['ミキサーチャンネル', 'ミキサーで表示・編集するトラック、ドラムバス、マスターを選びます。'], resetPeakHoldBtn: ['ピーク保持をリセット', 'マスターメーターの最大ピーク表示を消去します。音声は変わりません。'], languageSelect: ['インターフェース言語', '画面とヘルプの言語を変更します。この端末に保存され、作品は変更しません。'], quickHelpToggle: ['クイックヘルプ', '確認モードを有効にします。コントロールを指すかタップすると、操作せず説明を表示します。'],
    workspaceSequence: ["シーケンサー", "リズムパターン、ドラムキット、ステップマトリクス、選択トラックの編集エリア。"],
    workspaceSound: ["サウンドラボ", "プリセット、サウンドバンク、持続音源、音源ラボのエリア。"],
    workspaceMixer: ["ミキサー", "トラック、ドラムバス、マスターのミックス、エフェクト、メーター。"],
    presetPanel: ["プリセットライブラリ", "楽器、トラック、キット、セッションのプリセットを保存、整理、読み込み、適用します。"],
    soundBankPanel: ["サウンドバンク", "ファミリーとパッチを選び、マクロを調整して選択中のトラックに読み込みます。"],
    drumKitPanel: ["ドラムキットシーケンサー", "10種類のドラムをプログラムし、音色を選んでレベル、パン、チョークを調整します。"],
    matrixPanel: ["パターンマトリクス", "各行がトラック、各セルがステップです。トラックを選んで音を編集します。"],
    trackInspector: ["トラックエディター", "エンジン、音源、パラメーターを選びます。タブでエンベロープ、スペクトル、グラニュラー、音楽理論を編集します。"],
    sourceParameterPanel: ["音源パラメーター", "選択中のトラックに割り当てられた音源を直接調整します。"],
    kitPieceEditor: ["キット音色エディター", "ラボの単独プレビューを変えずに、選択中のキット音色を編集します。"],
    djeridungPanel: ["ペダルトーン", "シーケンサーと独立した持続音を生成し、倍音、フィルター、変調、パンを調整します。"],
    drumEditorPanel: ["ドラムラボ", "ドラム音色を作成・比較し、変化を記録してキットまたはトラックに割り当てます。"],
    rhythmStudyPanel: ["リズム研究", "資料に基づく周期を確認し、パターンをドラムシーケンサーに読み込みます。"],
    bioacousticPanel: ["生物音響オブジェクト", "手続き的な音オブジェクトを調整、試聴し、WAVで書き出します。"],
    mixerPanel: ["ミキサーとエフェクト", "トラック、ドラムバス、マスターを選び、レベル、処理、エフェクト順を調整します。"],
    mixerMeter: ["マスターメーター", "サンプルピークと RMS を dBFS で表示します。ITU true-peak メーターではありません。"],
  },
  fr: {
    playBtn: ['Lecture', 'Démarre le séquenceur. Les pas allumés de chaque piste et du kit sont joués au tempo choisi.'], stopBtn: ['Arrêter', 'Arrête la lecture et termine les sons encore actifs. Les pas ne sont pas effacés.'], recBtn: ['Enregistrer la sortie', 'Enregistre la sortie master. Si le séquenceur est arrêté, la lecture démarre avec l’enregistrement.'], bpm: ['Tempo (BPM)', 'Définit la vitesse en battements par minute. Une valeur plus élevée accélère la séquence.'], beatsPerBar: ['Numérateur de mesure', 'Définit le nombre de temps dans chaque mesure.'], beatUnit: ['Dénominateur de mesure', 'Définit la valeur de note qui représente un temps : 4 pour une noire, 8 pour une croche, etc.'], swing: ['Swing', 'Retarde certaines subdivisions en alternance pour créer un balancement. À zéro, elles sont régulières.'], master: ['Niveau master', 'Contrôle le niveau de sortie de toute la composition après la somme des pistes.'],
    clearSequencerBtn: ['Effacer le séquenceur', 'Efface en une seule action tous les pas actifs des pistes et du kit de batterie. Conserve les instruments, paramètres, noms et réglages.'],
    saveBtn: ['Enregistrer le motif', 'Exporte la composition actuelle en fichier JSON pour la conserver et la recharger plus tard.'], loadBtn: ['Charger le motif', 'Importe un fichier JSON de composition. Le contenu remplace la session après confirmation du navigateur.'], libraryBtn: ['Enregistrements', 'Ouvre la bibliothèque locale des prises et ambiances rendues sur cet appareil.'], savePresetBtn: ['Enregistrer le préréglage', 'Enregistre l’instrument, la piste, le kit ou la session dans la bibliothèque locale.'], applyPresetBtn: ['Appliquer le préréglage', 'Applique le préréglage sélectionné au module correspondant. Vérifiez toute confirmation de remplacement.'], soundBankLoadBtn: ['Charger le patch', 'Applique le son sélectionné à la piste actuelle. Les pas et les réglages de mixage sont conservés.'],
    drumPreviewBtn: ['Préécouter la pièce', 'Joue un aperçu isolé de la pièce de batterie ouverte dans l’éditeur. Le séquenceur n’est pas modifié.'], drumAssignTrackBtn: ['Assigner à la piste', 'Utilise la pièce éditée comme source sonore de la piste sélectionnée dans la matrice principale.'], drumKitAssignBtn: ['Assigner au kit', 'Envoie le son édité au slot sélectionné du kit de dix pièces.'], loadRhythmStudyBtn: ['Charger l’étude rythmique', 'Charge le cycle documenté dans le séquenceur de batterie. Les motifs des dix pièces sont remplacés.'],
    bioacousticPreviewBtn: ['Préécouter l’objet', 'Joue un aperçu isolé de l’objet bioacoustique sélectionné. Il s’agit de synthèse procédurale, pas d’un enregistrement de terrain.'], bioacousticAssignTrackBtn: ['Assigner l’objet à la piste', 'Utilise l’objet et les paramètres actuels comme source sonore de la piste sélectionnée.'], bioacousticExportBtn: ['Exporter WAV', 'Crée un fichier WAV de l’objet bioacoustique avec les paramètres et la durée actuels.'],
    addTrackBtn: ['Ajouter une piste', 'Crée une nouvelle piste indépendante dans la matrice principale. Chaque piste peut avoir sa propre source et son propre timbre.'], duplicateTrackBtn: ['Dupliquer la piste', 'Crée une copie de la piste sélectionnée, avec ses pas et ses paramètres.'], removeTrackBtn: ['Supprimer la piste', 'Supprime la piste sélectionnée et ses pas de la composition. À utiliser avec prudence.'], engineSelect: ['Moteur de synthèse', 'Choisit la méthode de génération sonore : impulsion, tonalité, bruit, FM, additive, soustractive ou granulaire.'], randomizeTrackBtn: ['Aléatiser la piste', 'Crée une nouvelle combinaison de paramètres pour la piste sélectionnée.'], randomizeTrackLiveBtn: ['Aléatisation continue', 'Active ou désactive les changements automatiques en temps réel des paramètres de la piste.'], auditionBtn: ['Écouter la piste', 'Joue une fois la piste sélectionnée sans démarrer tout le séquenceur.'], trackSourceType: ['Source de la piste', 'Choisit si la piste utilise un synthétiseur, une pièce de batterie ou un objet bioacoustique.'],
    importBtn: ['Importer audio', 'Charge un fichier audio de l’appareil pour l’utiliser comme matériau granulaire.'], micRecordBtn: ['Enregistrer le micro', 'Demande l’autorisation et démarre la capture du microphone. Le navigateur peut demander l’accès.'], micStopBtn: ['Arrêter et vérifier', 'Termine la capture et propose de l’enregistrer, de l’utiliser comme source granulaire ou de la supprimer.'], micCancelBtn: ['Annuler la capture', 'Supprime la capture micro qui n’a pas encore été confirmée.'], micUseBtn: ['Enregistrer et utiliser en granulaire', 'Enregistre la prise et l’assigne comme source audio de la piste sélectionnée.'], granularAuditionBtn: ['Écouter les grains', 'Joue un aperçu granulaire avec l’audio importé et les paramètres actuels.'], renderBtn: ['Générer une ambiance', 'Crée un fichier audio continu à partir du matériau granulaire et de la durée choisie.'], generatePitchBtn: ['Générer une séquence de hauteurs', 'Crée des notes pour les pas selon le mode tonal ou atonal et le registre choisis.'], clearPitchBtn: ['Effacer les notes', 'Supprime les hauteurs individuelles des pas et réutilise la fréquence de base de la piste.'], mixerChannelSelect: ['Canal du mixeur', 'Choisit la piste, le bus de batterie ou le master affiché et édité dans le mixeur.'], resetPeakHoldBtn: ['Réinitialiser le pic mémorisé', 'Efface le pic maximal mémorisé par le vu-mètre master. Le son ne change pas.'], languageSelect: ['Langue de l’interface', 'Change les textes de l’interface et de l’aide. Le choix est conservé sur cet appareil.'], quickHelpToggle: ['Aide rapide', 'Active le mode inspection. Touchez ou pointez un contrôle pour lire son explication sans l’activer.'],
    workspaceSequence: ["Séquenceur", "Espace des motifs rythmiques, du kit de batterie, de la matrice et de l’édition de piste."],
    workspaceSound: ["Laboratoire sonore", "Espace des préréglages, banques de sons, instruments continus et laboratoires de sources."],
    workspaceMixer: ["Mixeur", "Espace de mixage des pistes, du bus batterie et du master, avec effets et vu-mètres."],
    presetPanel: ["Bibliothèque de préréglages", "Enregistrez, organisez, importez et appliquez des préréglages d’instrument, piste, kit et session."],
    soundBankPanel: ["Banques de sons", "Choisissez une famille et un patch, réglez les macros et chargez le son dans la piste sélectionnée."],
    drumKitPanel: ["Séquenceur de kit batterie", "Programmez les dix éléments, sélectionnez une pièce et réglez niveau, panoramique et choke."],
    matrixPanel: ["Matrice de motifs", "Chaque ligne est une piste et chaque cellule un pas. Sélectionnez une piste pour éditer son son."],
    trackInspector: ["Éditeur de piste", "Choisissez moteur, source et paramètres. Les onglets organisent enveloppe, spectre, granulaire et théorie musicale."],
    sourceParameterPanel: ["Paramètres de source", "Règle directement la source audio assignée à la piste sélectionnée."],
    kitPieceEditor: ["Éditeur de pièce du kit", "Modifie la pièce sélectionnée sans changer l’aperçu isolé du laboratoire."],
    djeridungPanel: ["Note pédale", "Génère un son continu indépendant du séquenceur, avec harmoniques, filtre, modulation et panoramique."],
    drumEditorPanel: ["Laboratoire de batterie", "Créez et comparez des sons de batterie, capturez des variations et assignez-les au kit ou à une piste."],
    rhythmStudyPanel: ["Études rythmiques", "Explorez des cycles documentés et chargez un motif dans le séquenceur de batterie."],
    bioacousticPanel: ["Objets bioacoustiques", "Explorez des objets sonores procéduraux, réglez leurs paramètres, écoutez et exportez en WAV."],
    mixerPanel: ["Mixeur et effets", "Sélectionnez une piste, un bus batterie ou le master pour régler niveaux, traitement et ordre des effets."],
    mixerMeter: ["Vu-mètre master", "Affiche le pic d’échantillon et le RMS en dBFS. Ce n’est pas un vu-mètre true-peak ITU."],
  },
  it: {
    playBtn: ['Riproduci', 'Avvia il sequencer. I passi attivi di ogni traccia e del kit vengono riprodotti al tempo selezionato.'], stopBtn: ['Stop', 'Ferma la riproduzione e chiude le voci ancora in esecuzione. I passi non vengono cancellati.'], recBtn: ['Registra uscita', 'Registra l’uscita master. Se il sequencer è fermo, la riproduzione parte insieme alla registrazione.'], bpm: ['Tempo (BPM)', 'Imposta la velocità in battiti al minuto. Un numero maggiore rende la sequenza più veloce.'], beatsPerBar: ['Numeratore del metro', 'Imposta quanti battiti sono contenuti in ogni battuta.'], beatUnit: ['Denominatore del metro', 'Imposta quale valore di nota rappresenta un battito: 4 per semiminima, 8 per croma e così via.'], swing: ['Swing', 'Ritarda suddivisioni alternate per creare un andamento oscillante. A zero le suddivisioni sono regolari.'], master: ['Livello master', 'Controlla il livello di uscita dell’intera composizione dopo la somma delle tracce.'],
    clearSequencerBtn: ['Pulisci sequenziatore', 'Cancella in un solo comando tutti i passi attivi delle tracce e del drum kit. Mantiene strumenti, parametri, nomi e impostazioni.'],
    saveBtn: ['Salva pattern', 'Esporta la composizione corrente come file JSON per conservarla e ricaricarla in seguito.'], loadBtn: ['Carica pattern', 'Importa un file JSON di composizione. Dopo la conferma il contenuto sostituisce la sessione corrente.'], libraryBtn: ['Registrazioni', 'Apre la libreria locale di riprese e ambienti renderizzati su questo dispositivo.'], savePresetBtn: ['Salva preset', 'Salva strumento, traccia, kit o sessione nella libreria locale dei preset.'], applyPresetBtn: ['Applica preset', 'Applica il preset selezionato al modulo corrispondente. Controlla le conferme di sostituzione.'], soundBankLoadBtn: ['Carica patch', 'Applica il suono selezionato alla traccia corrente. Passi e impostazioni del mixer vengono conservati.'],
    drumPreviewBtn: ['Anteprima parte batteria', 'Riproduce in modo isolato la parte di batteria aperta nell’editor. Non modifica il sequencer.'], drumAssignTrackBtn: ['Assegna alla traccia', 'Imposta la parte di batteria modificata come sorgente della traccia selezionata nella matrice principale.'], drumKitAssignBtn: ['Assegna al kit', 'Invia il suono modificato allo slot selezionato del kit da dieci parti.'], loadRhythmStudyBtn: ['Carica studio ritmico', 'Carica il ciclo documentato nel sequencer di batteria. I pattern correnti delle dieci parti vengono sostituiti.'],
    bioacousticPreviewBtn: ['Anteprima oggetto', 'Riproduce in modo isolato l’oggetto bioacustico selezionato. È sintesi procedurale, non una registrazione sul campo.'], bioacousticAssignTrackBtn: ['Assegna oggetto alla traccia', 'Usa l’oggetto e i parametri correnti come sorgente sonora della traccia selezionata.'], bioacousticExportBtn: ['Esporta WAV', 'Crea un file WAV dell’oggetto bioacustico usando i parametri e la durata correnti.'],
    addTrackBtn: ['Aggiungi traccia', 'Crea una nuova traccia indipendente nella matrice principale. Ogni traccia può usare una sorgente e un timbro propri.'], duplicateTrackBtn: ['Duplica traccia', 'Crea una copia della traccia selezionata, inclusi passi e parametri.'], removeTrackBtn: ['Rimuovi traccia', 'Elimina la traccia selezionata e i suoi passi dalla composizione. Usa con attenzione.'], engineSelect: ['Motore di sintesi', 'Sceglie il metodo che genera il suono: impulso, tono, rumore, FM, additivo, sottrattivo o granulare.'], randomizeTrackBtn: ['Randomizza traccia', 'Crea una nuova combinazione di parametri per la traccia selezionata.'], randomizeTrackLiveBtn: ['Randomizzazione continua', 'Attiva o disattiva le variazioni automatiche in tempo reale dei parametri della traccia.'], auditionBtn: ['Ascolta traccia', 'Riproduce una volta la traccia selezionata senza avviare l’intero sequencer.'], trackSourceType: ['Sorgente traccia', 'Sceglie se la traccia usa un sintetizzatore, una parte di batteria o un oggetto bioacustico.'],
    importBtn: ['Importa audio', 'Carica un file audio dal dispositivo per usarlo come materiale granulare.'], micRecordBtn: ['Registra microfono', 'Richiede il permesso e avvia la cattura del microfono. Il browser potrebbe chiedere l’autorizzazione.'], micStopBtn: ['Ferma e rivedi', 'Termina la cattura e permette di salvarla, usarla come sorgente granulare o scartarla.'], micCancelBtn: ['Annulla cattura', 'Scarta la cattura del microfono non ancora confermata.'], micUseBtn: ['Salva e usa come granulare', 'Salva la ripresa e la assegna come sorgente audio della traccia selezionata.'], granularAuditionBtn: ['Ascolta grani', 'Riproduce un’anteprima granulare con l’audio importato e i parametri correnti.'], renderBtn: ['Renderizza ambiente', 'Crea un file audio continuo dal materiale granulare e dalla durata selezionata.'], generatePitchBtn: ['Genera sequenza di altezze', 'Crea note per i passi in base alla modalità tonale o atonale e al registro scelti.'], clearPitchBtn: ['Cancella note', 'Rimuove le altezze assegnate ai singoli passi e ripristina la frequenza base della traccia.'], mixerChannelSelect: ['Canale mixer', 'Seleziona la traccia, il bus batteria o il master da visualizzare e modificare nel mixer.'], resetPeakHoldBtn: ['Azzera picco mantenuto', 'Cancella il picco massimo trattenuto dal meter master. Non modifica l’audio.'], languageSelect: ['Lingua interfaccia', 'Cambia i testi dell’interfaccia e dell’aiuto. La scelta viene salvata su questo dispositivo.'], quickHelpToggle: ['Aiuto rapido', 'Attiva la modalità di consultazione. Tocca o indica un controllo per leggerne la spiegazione senza attivarlo.'],
    workspaceSequence: ["Sequencer", "Area per pattern ritmici, drum kit, matrice dei passi e modifica della traccia selezionata."],
    workspaceSound: ["Laboratorio audio", "Area di preset, sound bank, strumenti continui e laboratori delle sorgenti sonore."],
    workspaceMixer: ["Mixer", "Area di missaggio per tracce, drum bus e master, con effetti e meter."],
    presetPanel: ["Libreria preset", "Salva, organizza, importa e applica preset di strumenti, tracce, kit e sessioni."],
    soundBankPanel: ["Sound bank", "Scegli una famiglia e una patch, regola le macro e carica il suono nella traccia selezionata."],
    drumKitPanel: ["Sequencer drum kit", "Programma i dieci elementi, seleziona una parte e regola livello, pan e choke."],
    matrixPanel: ["Matrice pattern", "Ogni riga è una traccia e ogni cella è un passo. Seleziona una traccia per modificarne il suono."],
    trackInspector: ["Editor traccia", "Scegli motore, sorgente e parametri. Le schede organizzano inviluppo, spettro, granulare e teoria musicale."],
    sourceParameterPanel: ["Parametri sorgente", "Regola direttamente la sorgente audio assegnata alla traccia selezionata."],
    kitPieceEditor: ["Editor elemento kit", "Modifica l’elemento selezionato senza cambiare l’anteprima isolata del laboratorio."],
    djeridungPanel: ["Nota pedale", "Genera un suono continuo indipendente dal sequencer, con armoniche, filtro, modulazione e pan."],
    drumEditorPanel: ["Laboratorio batteria", "Crea e confronta suoni di batteria, acquisisci variazioni e assegna il risultato a kit o traccia."],
    rhythmStudyPanel: ["Studi ritmici", "Esplora cicli documentati e carica un pattern nel sequencer del drum kit."],
    bioacousticPanel: ["Oggetti bioacustici", "Esplora oggetti sonori procedurali, regola i parametri, ascolta ed esporta WAV."],
    mixerPanel: ["Mixer ed effetti", "Seleziona una traccia, drum bus o master per regolare livelli, processing e ordine degli effetti."],
    mixerMeter: ["Meter master", "Mostra picco di campione e RMS in dBFS. Non è un meter true-peak ITU."],
  },
});

function nearestTarget(target) {
  if (!target) return null;
  if (typeof target.closest === 'function') {
    const found = target.closest('[data-help-id],button,input,select,textarea,[role="button"],.step,a');
    if (found) return found;
  }
  return target;
}

function isIgnored(target) {
  let node = target;
  while (node) {
    const attribute = node.getAttribute?.('data-help-ignore');
    if (node.dataset?.helpIgnore === 'true' || (attribute !== null && attribute !== undefined)) return true;
    node = node.parentElement;
  }
  return false;
}

function controlLabel(control, suppliedLabel = '') {
  if (suppliedLabel) return String(suppliedLabel).replace(/\s+/g, ' ').trim().slice(0, 90);
  const explicit = control?.dataset?.helpLabel || control?.getAttribute?.('aria-label') || control?.getAttribute?.('title');
  if (explicit) return String(explicit).trim();
  if (control?.labels?.length) return String(control.labels[0].textContent || '').trim();
  const text = String(control?.textContent || '').replace(/[▶■●＋−↻⚄▤]/g, '').replace(/\s+/g, ' ').trim();
  const looksLikeCode = text.length > 90 || /[{}]|=>|<\/?[A-Za-z]|\b(function|const|let|import|export)\b/.test(text);
  return looksLikeCode ? (control?.id || 'Controle') : (text || control?.id || 'Controle');
}

export function describeControl({ id = '', label = '', tagName = 'BUTTON', type = '' } = {}, language = 'pt') {
  const locale = HELP[language] ? language : 'pt';
  const key = String(id || '').replace(/^#/, '');
  const entry = HELP[locale][key] || HELP.pt[key];
  if (entry) return { title: entry[0], description: entry[1] };
  const name = String(label || key || 'Controle').trim();
  const templates = {
    pt: { range: 'Ajusta {name}. Arraste o controle para mudar o valor; a leitura numérica mostra o ajuste atual.', select: 'Escolhe {name}. Abra a lista e selecione uma das opções disponíveis.', button: 'Executa a ação “{name}”. Leia o resultado indicado na própria interface depois de usar.', other: 'Este controle configura {name}. O valor escolhido afeta o módulo ou a pista indicada ao lado.' },
    en: { range: 'Adjusts {name}. Drag the control to change its value; the number shows the current setting.', select: 'Chooses {name}. Open the list and select one of the available options.', button: 'Runs the “{name}” action. Check the interface message after using it.', other: 'This control configures {name}. Its value affects the module or track shown beside it.' },
    es: { range: 'Ajusta {name}. Arrastra el control para cambiar su valor; el número muestra el ajuste actual.', select: 'Elige {name}. Abre la lista y selecciona una de las opciones disponibles.', button: 'Ejecuta la acción «{name}». Revisa el mensaje de la interfaz después de usarla.', other: 'Este control configura {name}. El valor afecta al módulo o pista indicada junto a él.' },
    zh: { range: '调整{name}。拖动控件更改数值；旁边的数字显示当前设置。', select: '选择{name}。打开列表并选择一个可用选项。', button: '执行“{name}”操作。使用后请查看界面提示。', other: '此控件用于设置{name}。该数值影响旁边显示的模块或音轨。' },
    ja: { range: '{name}を調整します。スライダーを動かすと値が変わり、数値に現在の設定が表示されます。', select: '{name}を選択します。リストを開き、使用する項目を選びます。', button: '「{name}」の操作を実行します。使用後は画面のメッセージを確認してください。', other: '{name}を設定します。この値は隣に表示されたモジュールまたはトラックに影響します。' },
    fr: { range: 'Règle {name}. Faites glisser le contrôle pour modifier sa valeur ; le nombre affiche le réglage actuel.', select: 'Choisit {name}. Ouvrez la liste et sélectionnez une option disponible.', button: 'Exécute l’action « {name} ». Consultez le message de l’interface après utilisation.', other: 'Ce contrôle règle {name}. Sa valeur agit sur le module ou la piste affiché à côté.' },
    it: { range: 'Regola {name}. Trascina il controllo per modificare il valore; il numero mostra l’impostazione attuale.', select: 'Sceglie {name}. Apri l’elenco e seleziona una delle opzioni disponibili.', button: 'Esegue l’azione “{name}”. Dopo l’uso controlla il messaggio nell’interfaccia.', other: 'Questo controllo configura {name}. Il valore influisce sul modulo o sulla traccia indicata accanto.' },
  }[locale];
  const kind = String(type || tagName).toLowerCase();
  const template = kind === 'range' || kind === 'number' ? templates.range : kind === 'select' ? templates.select : kind === 'button' ? templates.button : templates.other;
  return { title: name, description: template.replace('{name}', name) };
}

export class QuickHelpController {
  constructor({ root = globalThis.document, getLanguage = () => 'pt', onHelp = () => {}, onModeChange = () => {} } = {}) {
    this.root = root;
    this.getLanguage = getLanguage;
    this.onHelp = onHelp;
    this.onModeChange = onModeChange;
    this.enabled = false;
    this.currentTarget = null;
    this.handlers = {
      pointerover: event => this.#inspect(event, false),
      focusin: event => this.#inspect(event, false),
      pointerdown: event => this.#inspect(event, true),
      click: event => this.#inspect(event, true),
      keydown: event => this.#keyDown(event),
    };
    for (const [name, handler] of Object.entries(this.handlers)) root?.addEventListener?.(name, handler, true);
  }

  setEnabled(value) {
    const next = Boolean(value);
    if (next === this.enabled) return this.enabled;
    this.enabled = next;
    this.onModeChange(next);
    return this.enabled;
  }

  #inspect(event, intercept) {
    if (!this.enabled) return false;
    const target = nearestTarget(event.target);
    if (!target || isIgnored(target)) return false;
    const id = target.dataset?.helpId || target.id || '';
    const label = controlLabel(target);
    this.currentTarget = target;
    const help = describeControl({ id, label, tagName: target.tagName, type: target.type }, this.getLanguage());
    this.onHelp(help, target);
    if (intercept && typeof event.preventDefault === 'function') {
      event.preventDefault();
      event.stopImmediatePropagation?.();
      event.stopPropagation?.();
    }
    return true;
  }

  #keyDown(event) {
    if (!this.enabled) return;
    if (event.key === 'Escape') {
      event.preventDefault?.();
      event.stopImmediatePropagation?.();
      this.setEnabled(false);
      return;
    }
    // Tab remains available so keyboard users can inspect the next control.
    // All normal editing keys are blocked: arrows alter sliders/selects and
    // printable/paste keys can edit text fields. Browser shortcuts are retained
    // only when focus is not inside a form control.
    const target = nearestTarget(event.target);
    const formControl = /^(INPUT|SELECT|TEXTAREA)$/.test(String(target?.tagName || '').toUpperCase()) || target?.isContentEditable;
    const hasBrowserModifier = event.ctrlKey || event.metaKey || event.altKey;
    if (event.key !== 'Tab' && (!hasBrowserModifier || formControl)) this.#inspect(event, true);
  }

  refresh() {
    if (!this.enabled || !this.currentTarget) return false;
    const target = this.currentTarget;
    const id = target.dataset?.helpId || target.id || '';
    const help = describeControl({ id, label: controlLabel(target), tagName: target.tagName, type: target.type }, this.getLanguage());
    this.onHelp(help, target);
    return true;
  }

  destroy() {
    this.currentTarget = null;
    for (const [name, handler] of Object.entries(this.handlers)) this.root?.removeEventListener?.(name, handler, true);
    this.setEnabled(false);
  }
}
