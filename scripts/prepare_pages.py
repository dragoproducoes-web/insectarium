"""Prepare and repair the INSECTARIUM archive for GitHub Pages."""
from __future__ import annotations
import shutil
import tempfile
import zipfile
from pathlib import Path

def _ensure_patch(path: Path, old: str, new: str, applied_marker: str, *, label: str) -> None:
    content = path.read_text(encoding="utf-8")
    if applied_marker in content:
        return
    count = content.count(old)
    if count != 1:
        raise ValueError(f"Expected one unapplied {label} marker in {path}, found {count}.")
    path.write_text(content.replace(old, new, 1), encoding="utf-8")

LIVE_RANDOMIZER_RUNTIME = "function liveRandomizerKey(trackId, controlKey) { return trackId + \"::\" + controlKey; }\nfunction updateLiveButtonStates() {\n  const track = session.tracks[selectedTrack];\n  if (!track) return;\n  document.querySelectorAll(\"[data-live-randomize]\").forEach(button => {\n    const active = liveRandomizers.has(liveRandomizerKey(track.id, button.dataset.liveRandomize));\n    button.classList.toggle(\"is-live\", active);\n    button.setAttribute(\"aria-pressed\", String(active));\n    button.textContent = active ? \"● ON\" : \"↻ LIVE\";\n  });\n  const all = document.getElementById(\"randomizeTrackLiveBtn\");\n  if (all) {\n    const active = liveRandomizers.has(liveRandomizerKey(track.id, \"__ALL__\"));\n    all.classList.toggle(\"is-live\", active);\n    all.setAttribute(\"aria-pressed\", String(active));\n    all.textContent = active ? \"● LIVE ALL\" : \"↻ LIVE ALL\";\n  }\n}\nfunction tickLiveRandomizers() {\n  const originalTrack = selectedTrack;\n  let changed = false;\n  for (const [key, item] of liveRandomizers) {\n    const index = session.tracks.findIndex(track => track.id === item.trackId);\n    if (index < 0) { liveRandomizers.delete(key); continue; }\n    selectedTrack = index;\n    if (item.controlKey === \"__ALL__\") randomizeWholeTrack(false);\n    else randomizeSelectedControl(item.controlKey);\n    changed = true;\n  }\n  selectedTrack = originalTrack;\n  if (changed) { updateInspector(); queueSave(); }\n  updateLiveButtonStates();\n}\nfunction restartLiveRandomizerTimer() {\n  if (liveRandomizerTimer !== null) clearInterval(liveRandomizerTimer);\n  liveRandomizerTimer = null;\n  if (liveRandomizers.size) {\n    const rate = Math.max(100, Number(document.getElementById(\"liveRate\").value) || 500);\n    liveRandomizerTimer = setInterval(tickLiveRandomizers, rate);\n  }\n}\nfunction toggleLiveRandomizer(controlKey) {\n  const track = selected();\n  const key = liveRandomizerKey(track.id, controlKey);\n  if (liveRandomizers.has(key)) liveRandomizers.delete(key);\n  else {\n    for (const [existingKey, item] of liveRandomizers) {\n      if (item.trackId === track.id && (controlKey === \"__ALL__\" || item.controlKey === \"__ALL__\")) liveRandomizers.delete(existingKey);\n    }\n    liveRandomizers.set(key, { trackId: track.id, controlKey });\n    if (controlKey === \"__ALL__\") randomizeWholeTrack(false);\n    else randomizeSelectedControl(controlKey);\n  }\n  updateInspector();\n  updateLiveButtonStates();\n  restartLiveRandomizerTimer();\n  queueSave();\n}\nfunction setupLiveRandomizers() {\n  document.querySelectorAll(\"[data-randomize]\").forEach(dice => {\n    if (dice.parentElement.querySelector('[data-live-randomize=\"' + dice.dataset.randomize + '\"]')) return;\n    const live = document.createElement(\"button\");\n    live.type = \"button\"; live.className = \"live-btn\";\n    live.dataset.liveRandomize = dice.dataset.randomize;\n    live.textContent = \"↻ LIVE\";\n    live.title = \"LIVE: randomização contínua de \" + dice.dataset.randomize;\n    live.setAttribute(\"aria-label\", \"LIVE: randomização contínua de \" + dice.dataset.randomize);\n    live.setAttribute(\"aria-pressed\", \"false\");\n    dice.insertAdjacentElement(\"afterend\", live);\n  });\n  const all = document.getElementById(\"randomizeTrackBtn\");\n  if (all && !document.getElementById(\"randomizeTrackLiveBtn\")) {\n    const liveAll = document.createElement(\"button\");\n    liveAll.type = \"button\"; liveAll.className = \"btn btn-quiet live-all-btn\";\n    liveAll.id = \"randomizeTrackLiveBtn\"; liveAll.textContent = \"↻ LIVE ALL\";\n    liveAll.setAttribute(\"aria-pressed\", \"false\");\n    all.insertAdjacentElement(\"afterend\", liveAll);\n    const label = document.createElement(\"label\");\n    label.className = \"live-rate-label\"; label.htmlFor = \"liveRate\"; label.textContent = \"RATE\";\n    liveAll.insertAdjacentElement(\"afterend\", label);\n    const rate = document.createElement(\"select\");\n    rate.id = \"liveRate\"; rate.className = \"live-rate\"; rate.setAttribute(\"aria-label\", \"Live randomizer interval\");\n    [[\"100\",\"100 ms\"],[\"250\",\"250 ms\"],[\"500\",\"500 ms\"],[\"1000\",\"1 s\"]].forEach(([value,text]) => rate.add(new Option(text,value)));\n    rate.value = \"500\"; label.insertAdjacentElement(\"afterend\", rate);\n  }\n  document.addEventListener(\"click\", event => {\n    const live = event.target.closest(\"[data-live-randomize]\");\n    if (live) { toggleLiveRandomizer(live.dataset.liveRandomize); return; }\n    if (event.target.closest(\"#randomizeTrackLiveBtn\")) toggleLiveRandomizer(\"__ALL__\");\n  });\n  document.getElementById(\"liveRate\").addEventListener(\"change\", restartLiveRandomizerTimer);\n}"

def prepare_pages(archive_path: str | Path, output_dir: str | Path) -> Path:
    """Extract, validate, patch and return the root directory for Pages."""
    archive_path, output_dir = Path(archive_path), Path(output_dir)
    if not archive_path.is_file():
        raise FileNotFoundError(f"Package archive not found: {archive_path}")
    with tempfile.TemporaryDirectory(prefix="insectarium-pages-") as temp_name:
        temp_root = Path(temp_name).resolve()
        with zipfile.ZipFile(archive_path) as archive:
            for member in archive.infolist():
                target = (temp_root / member.filename).resolve()
                if target != temp_root and temp_root not in target.parents:
                    raise ValueError(f"Unsafe archive path: {member.filename}")
            archive.extractall(temp_root)
        entrypoints = list(temp_root.rglob("index.html"))
        if len(entrypoints) != 1:
            raise ValueError(f"Expected one application index.html in archive, found {len(entrypoints)}.")
        app_root = entrypoints[0].parent
        required = (
            "src/audio.js", "src/app.js", "src/core.js", "src/music-theory.js",
            "src/storage.js", "src/recorder-worklet.js", "styles.css", "manifest.webmanifest",
        )
        for relative in required:
            if not (app_root / relative).is_file():
                raise ValueError(f"Package is incomplete: missing {relative}.")
        if output_dir.exists():
            shutil.rmtree(output_dir)
        output_dir.parent.mkdir(parents=True, exist_ok=True)
        shutil.copytree(app_root, output_dir)

    audio_js = output_dir / "src/audio.js"
    _ensure_patch(audio_js,
        "    this.ctx = new AudioContextClass({ sampleRate: this.sampleRate, latencyHint: 'interactive' });",
        "    this.ctx = new AudioContextClass({ sampleRate: this.sampleRate, latencyHint: 'interactive' });\\n    const resumePromise = this.ctx.resume();",
        "const resumePromise = this.ctx.resume();", label="resume iOS audio context inside user gesture")
    _ensure_patch(audio_js,
        "    await this.ctx.resume();",
        "    await resumePromise;",
        "await resumePromise;", label="await early iOS audio resume")
    audio_content = audio_js.read_text(encoding="utf-8")
    if "filter.connect(envelope)" not in audio_content:
        legacy_connection = "    output.connect(envelope);\\n    const filter = this.ctx.createBiquadFilter();"
        if legacy_connection in audio_content:
            audio_content = audio_content.replace(legacy_connection, "    const filter = this.ctx.createBiquadFilter();", 1)
        filter_anchor = "    filter.Q.setValueAtTime(params.filterResonance * 18, when);\\n"
        if filter_anchor not in audio_content:
            raise ValueError("Expected filter setup marker while repairing audio graph.")
        audio_content = audio_content.replace(
            filter_anchor,
            filter_anchor + "    output.connect(filter);\\n    filter.connect(envelope);\\n",
            1,
        )
        audio_js.write_text(audio_content, encoding="utf-8")
    app_js = output_dir / "src/app.js"
    app_content = app_js.read_text(encoding="utf-8")
    _ensure_patch(app_js,
        "let playingStep = -1;",
        "let playingStep = -1;\nconst liveRandomizers = new Map();\nlet liveRandomizerTimer = null;",
        "const liveRandomizers = new Map();", label="live randomizer state")

    app_content = app_js.read_text(encoding="utf-8")
    if "function randomizePitchControl(key)" in app_content:
        old_pitch = """function randomizePitchControl(key) {
  const pitch = selected().pitch;
  if (key === 'pitchMode') pitch.mode = Math.random() < 0.5 ? 'tonal' : 'atonal';
  else if (key === 'pitchRoot') pitch.root = Math.floor(Math.random() * 12);
  else if (key === 'scaleSelect') pitch.scaleId = randomChoice(SCALE_CATALOG).id;
  else if (key === 'octaveLow') pitch.octaveLow = 1 + Math.floor(Math.random() * 6);
  else if (key === 'octaveHigh') pitch.octaveHigh = Math.max(pitch.octaveLow, pitch.octaveLow + Math.floor(Math.random() * (8 - pitch.octaveLow)));
  else if (key === 'atonalMethod') pitch.method = Math.random() < 0.5 ? 'serial' : 'modal';
  else if (key === 'atonalCollection') pitch.collectionId = randomChoice(SCALE_CATALOG).id;
  else if (key === 'serialForm') pitch.serialForm = randomChoice(['P','I','R','RI']);
  else if (key === 'serialTransposition') pitch.transposition = Math.floor(Math.random() * 12);
  syncPitchEditor(); generateSelectedPitchSequence();
}"""
        new_pitch = """function randomChoiceDifferent(current, choices) {
  const alternatives = choices.filter(value => value !== current);
  return randomChoice(alternatives.length ? alternatives : choices);
}
function randomizePitchControl(key) {
  const pitch = selected().pitch;
  if (key === 'pitchMode') pitch.mode = randomChoiceDifferent(pitch.mode, ['tonal','atonal']);
  else if (key === 'pitchRoot') pitch.root = randomChoiceDifferent(pitch.root, Array.from({ length: 12 }, (_, i) => i));
  else if (key === 'scaleSelect') pitch.scaleId = randomChoiceDifferent(pitch.scaleId, SCALE_CATALOG.map(scale => scale.id));
  else if (key === 'octaveLow') pitch.octaveLow = randomChoiceDifferent(pitch.octaveLow, [1,2,3,4,5,6]);
  else if (key === 'octaveHigh') pitch.octaveHigh = randomChoiceDifferent(pitch.octaveHigh, Array.from({ length: Math.max(1, 8 - pitch.octaveLow) }, (_, i) => pitch.octaveLow + i));
  else if (key === 'atonalMethod') pitch.method = randomChoiceDifferent(pitch.method, ['serial','modal']);
  else if (key === 'atonalCollection') pitch.collectionId = randomChoiceDifferent(pitch.collectionId, SCALE_CATALOG.map(scale => scale.id));
  else if (key === 'serialForm') pitch.serialForm = randomChoiceDifferent(pitch.serialForm, ['P','I','R','RI']);
  else if (key === 'serialTransposition') pitch.transposition = randomChoiceDifferent(pitch.transposition, Array.from({ length: 12 }, (_, i) => i));
  syncPitchEditor(); generateSelectedPitchSequence();
}"""
        _ensure_patch(app_js, old_pitch, new_pitch, "function randomChoiceDifferent(current, choices)", label="avoid unchanged pitch randomization")
        _ensure_patch(app_js,
            "if (key === 'engine') track.engine = randomChoice(['PULSE','TONE','NOISE','FM','ADD','SUB','GRANULAR']);",
            "if (key === 'engine') track.engine = randomChoiceDifferent(track.engine, ['PULSE','TONE','NOISE','FM','ADD','SUB','GRANULAR']);",
            "track.engine = randomChoiceDifferent(track.engine", label="avoid unchanged engine randomization")
        _ensure_patch(app_js,
            "else if (key === 'harmonicProfile') track.params.harmonicProfile = randomChoice(['Natural','Odd','Even','Bell','Formant','Inharmonic']);",
            "else if (key === 'harmonicProfile') track.params.harmonicProfile = randomChoiceDifferent(track.params.harmonicProfile, ['Natural','Odd','Even','Bell','Formant','Inharmonic']);",
            "track.params.harmonicProfile = randomChoiceDifferent(track.params.harmonicProfile", label="avoid unchanged harmonic profile randomization")
    if "$('#addTrackBtn').disabled = session.tracks.length >= MAX_TRACKS;" in app_content:
        _ensure_patch(app_js,
            "  $('#addTrackBtn').disabled = session.tracks.length >= MAX_TRACKS;\n  $('#duplicateTrackBtn').disabled = session.tracks.length >= MAX_TRACKS;",
            "  const trackLimitReached = session.tracks.length >= MAX_TRACKS;\n  $('#addTrackBtn').disabled = trackLimitReached;\n  $('#addTrackBtn').title = trackLimitReached ? `Limite de ${MAX_TRACKS} pistas atingido.` : `Adicionar pista (${session.tracks.length}/${MAX_TRACKS})`;\n  $('#duplicateTrackBtn').disabled = trackLimitReached;\n  $('#duplicateTrackBtn').title = trackLimitReached ? `Limite de ${MAX_TRACKS} pistas atingido.` : `Duplicar pista (${session.tracks.length}/${MAX_TRACKS})`;",
            "const trackLimitReached =", label="track limit feedback")
    _ensure_patch(app_js,
        "function randomizeWholeTrack() {",
        "function randomizeWholeTrack(showMessage = true) {",
        "function randomizeWholeTrack(showMessage = true)", label="quiet whole-track randomization")
    _ensure_patch(app_js,
        "showToast(\x60\x24{track.name} · ALL PARAMETERS RANDOMIZED\x60);",
        "if (showMessage) showToast(\x60\x24{track.name} · ALL PARAMETERS RANDOMIZED\x60);",
        "if (showMessage) showToast(\x60\x24{track.name} · ALL PARAMETERS RANDOMIZED\x60);",
        label="suppress toast during live randomization")
    _ensure_patch(app_js,
        "  updateWaveform();\n}\n\nfunction updateWaveform()",
        "  updateWaveform();\n  updateLiveButtonStates();\n}\n\nfunction updateWaveform()",
        "  updateLiveButtonStates();", label="live button state on track selection")
    app_content = app_js.read_text(encoding="utf-8")
    # The newer source archives already own the LIVE randomizer event delegation.
    # Injecting the legacy helper on top of that implementation creates two click
    # listeners, which can toggle a control ON and immediately OFF in one gesture.
    if "function toggleLiveRandomizer(controlKey)" not in app_content:
        _ensure_patch(app_js,
            "function bindControls() {",
            LIVE_RANDOMIZER_RUNTIME + "\nfunction bindControls() {\n  setupLiveRandomizers();",
            "function setupLiveRandomizers()", label="live randomizer controls and timer")
    if "const sampleRate = 44100;" in app_content or "const sampleRate = buffer.sampleRate;" in app_content:
        _ensure_patch(app_js,
            "    const sampleRate = 44100;", "    const sampleRate = buffer.sampleRate;",
            "const sampleRate = buffer.sampleRate;", label="granular sample rate")
    _ensure_patch(
        app_js,
        "$('#stopBtn').addEventListener('click', () => { audio.stop(); playingStep = -1; paintPlayhead(); });",
        "$('#stopBtn').addEventListener('click', () => { audio.stop(); $('#playBtn').classList.remove('is-playing'); playingStep = -1; paintPlayhead(); });",
        "$('#stopBtn').addEventListener('click', () => { audio.stop(); $('#playBtn').classList.remove('is-playing'); playingStep = -1; paintPlayhead(); });",
        label="stop button visual state",
    )
    app_content = app_js.read_text(encoding="utf-8")
    if "const stepsPerBeat = 16 / session.beatUnit;" in app_content or "const primaryGroupSteps =" in app_content:
        _ensure_patch(app_js,
            "  const stepsPerBeat = 16 / session.beatUnit;\n  for (let stepIndex = 0; stepIndex < session.stepsPerBar; stepIndex += 1) {",
            "  const stepsPerBeat = 16 / session.beatUnit;\n  const primaryGroupSteps = session.beatUnit === 8 && session.beatsPerBar % 3 === 0 ? stepsPerBeat * 3 : stepsPerBeat;\n  for (let stepIndex = 0; stepIndex < session.stepsPerBar; stepIndex += 1) {",
            "const primaryGroupSteps =", label="compound meter grouping")
        _ensure_patch(app_js,
            "step.className = `step-header${stepIndex % stepsPerBeat === 0 ? ' beat-start' : ''}`;",
            "step.className = `step-header${stepIndex % primaryGroupSteps === 0 ? ' beat-start' : ''}`;",
            "step.className = `step-header${stepIndex % primaryGroupSteps === 0 ? ' beat-start' : ''}`;",
            label="compound meter header accents")
        _ensure_patch(app_js,
            "step.type = 'button'; step.className = `step${active ? ' active' : ''}`;",
            "step.type = 'button'; step.className = `step${active ? ' active' : ''}${stepIndex % primaryGroupSteps === 0 ? ' beat-start' : ''}`;",
            "step.type = 'button'; step.className = `step${active ? ' active' : ''}${stepIndex % primaryGroupSteps === 0 ? ' beat-start' : ''}`;",
            label="compound meter step accents")
    _ensure_patch(app_js,
        "  const item = SCALE_CATALOG.find(scale => scale.id === selected().pitch.collectionId);",
        "  const pitch = selected().pitch;\n  const item = SCALE_CATALOG.find(scale => scale.id === (pitch.mode === 'tonal' ? pitch.scaleId : pitch.collectionId));",
        "pitch.mode === 'tonal' ? pitch.scaleId : pitch.collectionId",
        label="mode-aware set analysis")
    styles = output_dir / "styles.css"
    css = styles.read_text(encoding="utf-8")
    if ".step.beat-start { border-left-color:#6b7d53; }" not in css:
        styles.write_text(css + "\n.step-header:nth-child(4n + 2) { color:#819083; font-weight:400; }\n.step-header.beat-start { color:var(--lime); font-weight:900; }\n.step:nth-child(4n + 2) { border-left-color:#3a493e; }\n.step.beat-start { border-left-color:#6b7d53; }\n", encoding="utf-8")
    live_css = "\n.live-btn { flex:0 0 auto; min-width:42px; width:auto; height:25px; display:inline-grid; place-items:center; border:1px solid #58734f; border-radius:6px; padding:0 6px; background:#24372a; color:#c0d7a0; font-size:9px; font-weight:800; letter-spacing:.035em; line-height:1; cursor:pointer; }\n.live-btn:hover { border-color:var(--lime); color:var(--lime); }\n.live-btn.is-live, .live-all-btn.is-live { background:var(--lime); color:#152017; border-color:var(--lime); box-shadow:0 0 0 2px rgba(212,237,104,.22), 0 0 14px rgba(212,237,104,.3); }\n.live-rate-label { color:var(--muted); font-size:9px; letter-spacing:.08em; }\n.live-rate { min-width:66px; max-width:76px; padding:5px 4px; border:1px solid #435846; border-radius:5px; background:#18251d; color:var(--text); font:10px ui-monospace,monospace; }\n.live-all-btn { white-space:nowrap; }\n"
    if ".live-btn.is-live" not in css:
        styles.write_text(styles.read_text(encoding="utf-8") + live_css, encoding="utf-8")
    _ensure_patch(output_dir / "index.html",
        'id="ambienceSeconds" type="number" min="5" max="120"',
        'id="ambienceSeconds" type="number" min="5" max="60"',
        'id="ambienceSeconds" type="number" min="5" max="60"', label="ambience duration limit")
    _ensure_patch(output_dir / "index.html",
        'class="control-grid pitch-tonal-only pitch-range-grid"',
        'class="control-grid pitch-range-grid"',
        'class="control-grid pitch-range-grid"', label="octave range availability in atonal modes")
    _ensure_patch(output_dir / "src/music-theory.js",
        "  const root = ((Math.trunc(Number(pitch.root) || 0) % 12) + 12) % 12;\n  const mode = pitch.mode === 'atonal' ? 'atonal' : 'tonal';",
        "  const mode = pitch.mode === 'atonal' ? 'atonal' : 'tonal';\n  const root = mode === 'tonal' ? ((Math.trunc(Number(pitch.root) || 0) % 12) + 12) % 12 : 0;",
        "const root = mode === 'tonal' ?", label="atonal collection without hidden tonal root")

    # Version 1/2 archives need the historical repair; version 3 already contains it.
    core_js = output_dir / "src/core.js"
    core_content = core_js.read_text(encoding="utf-8")
    if "version: 3" not in core_content:
        _ensure_patch(core_js,
            "function normalizeTrack(track, index) {",
            "function normalizeTrack(track, index, { migrateLegacyDefaults = false } = {}) {",
            "function normalizeTrack(track, index, { migrateLegacyDefaults = false } = {}) {",
            label="track normalizer signature")
        _ensure_patch(core_js,
            "  for (const [key, bounds] of Object.entries(TRACK_LIMITS)) params[key] = clamp(input.params?.[key] ?? input[key], ...bounds);",
            """  for (const [key, bounds] of Object.entries(TRACK_LIMITS)) {
    const explicitValue = input.params?.[key] ?? input[key];
    let value = explicitValue ?? base[key] ?? DEFAULT_PARAMS[key];
    if (migrateLegacyDefaults && explicitValue !== undefined && explicitValue !== null
      && base[key] === undefined && Number(explicitValue) === bounds[0]) value = DEFAULT_PARAMS[key];
    params[key] = clamp(value, ...bounds);
  }""",
            "const explicitValue = input.params?.[key] ?? input[key];",
            label="track parameter defaults")
        _ensure_patch(core_js,
            "export function createDefaultSession() {\n  return {\n    version: 1,",
            "export function createDefaultSession() {\n  return {\n    version: 2,",
            "export function createDefaultSession() {\n  return {\n    version: 2,",
            label="default session version")
        _ensure_patch(core_js,
            "  const fallback = createDefaultSession();\n  const tracks = Array.from({ length: 8 }, (_, index) => normalizeTrack(source.tracks?.[index], index));\n  return {\n    version: 1,",
            "  const fallback = createDefaultSession();\n  const migrateLegacyDefaults = Number(source.version ?? 1) < 2;\n  const tracks = Array.from({ length: 8 }, (_, index) => normalizeTrack(source.tracks?.[index], index, { migrateLegacyDefaults }));\n  return {\n    version: 2,",
            "const migrateLegacyDefaults = Number(source.version ?? 1) < 2;",
            label="legacy session migration")
    (output_dir / ".nojekyll").write_text("", encoding="utf-8")
    return output_dir
