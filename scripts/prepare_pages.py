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
        "    output.connect(envelope);\n    const filter = this.ctx.createBiquadFilter();",
        "    const filter = this.ctx.createBiquadFilter();",
        "    output.connect(filter);", label="audio filter connection")
    _ensure_patch(audio_js,
        "    filter.Q.setValueAtTime(params.filterResonance * 18, when);\n",
        "    filter.Q.setValueAtTime(params.filterResonance * 18, when);\n    output.connect(filter);\n    filter.connect(envelope);\n",
        "    filter.connect(envelope);", label="filter setup")
    app_js = output_dir / "src/app.js"
    app_content = app_js.read_text(encoding="utf-8")
    if "const sampleRate = 44100;" in app_content or "const sampleRate = buffer.sampleRate;" in app_content:
        _ensure_patch(app_js,
            "    const sampleRate = 44100;", "    const sampleRate = buffer.sampleRate;",
            "const sampleRate = buffer.sampleRate;", label="granular sample rate")
    _ensure_patch(
        app_js,
        "$('#stopBtn').addEventListener('click', () => { audio.stop(); playingStep = -1; paintPlayhead(); });",
        "$('#stopBtn').addEventListener('click', () => { audio.stop(); $('#playBtn').classList.remove('is-playing'); playingStep = -1; paintPlayhead(); });",
        "$('#playBtn').classList.remove('is-playing'); playingStep = -1;",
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
