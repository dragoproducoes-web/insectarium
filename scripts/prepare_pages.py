"""Prepare and repair the INSECTARIUM archive for GitHub Pages."""
from __future__ import annotations

import shutil
import tempfile
import zipfile
from pathlib import Path


def _replace_once(path: Path, old: str, new: str, *, label: str) -> None:
    content = path.read_text(encoding="utf-8")
    count = content.count(old)
    if count != 1:
        raise ValueError(f"Expected exactly one {label} marker in {path}, found {count}.")
    path.write_text(content.replace(old, new, 1), encoding="utf-8")


def prepare_pages(archive_path: str | Path, output_dir: str | Path) -> Path:
    """Extract, validate, patch and return the root directory for Pages."""
    archive_path = Path(archive_path)
    output_dir = Path(output_dir)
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
            "src/audio.js", "src/app.js", "src/core.js",
            "src/storage.js", "src/recorder-worklet.js",
            "styles.css", "manifest.webmanifest",
        )
        for relative in required:
            if not (app_root / relative).is_file():
                raise ValueError(f"Package is incomplete: missing {relative}.")

        if output_dir.exists():
            shutil.rmtree(output_dir)
        output_dir.parent.mkdir(parents=True, exist_ok=True)
        shutil.copytree(app_root, output_dir)

    audio_js = output_dir / "src/audio.js"
    _replace_once(
        audio_js,
        "    output.connect(envelope);\\n    const filter = this.ctx.createBiquadFilter();",
        "    const filter = this.ctx.createBiquadFilter();",
        label="audio filter connection",
    )
    _replace_once(
        audio_js,
        "    filter.Q.setValueAtTime(params.filterResonance * 18, when);\\n",
        "    filter.Q.setValueAtTime(params.filterResonance * 18, when);\\n    output.connect(filter);\\n    filter.connect(envelope);\\n",
        label="filter setup",
    )
    _replace_once(
        output_dir / "src/app.js",
        "    const sampleRate = 44100;",
        "    const sampleRate = buffer.sampleRate;",
        label="granular sample rate",
    )
    _replace_once(
        output_dir / "index.html",
        'id="ambienceSeconds" type="number" min="5" max="120"',
        'id="ambienceSeconds" type="number" min="5" max="60"',
        label="ambience duration limit",
    )

    core_js = output_dir / "src/core.js"
    _replace_once(
        core_js,
        "function normalizeTrack(track, index) {",
        "function normalizeTrack(track, index, { migrateLegacyDefaults = false } = {}) {",
        label="track normalizer signature",
    )
    _replace_once(
        core_js,
        "  for (const [key, bounds] of Object.entries(TRACK_LIMITS)) params[key] = clamp(input.params?.[key] ?? input[key], ...bounds);",
        """  for (const [key, bounds] of Object.entries(TRACK_LIMITS)) {
    const explicitValue = input.params?.[key] ?? input[key];
    let value = explicitValue ?? base[key] ?? DEFAULT_PARAMS[key];
    // Version 1 normalized absent settings to each parameter's minimum.
    if (migrateLegacyDefaults && explicitValue !== undefined && explicitValue !== null
      && base[key] === undefined && Number(explicitValue) === bounds[0]) {
      value = DEFAULT_PARAMS[key];
    }
    params[key] = clamp(value, ...bounds);
  }""",
        label="track parameter defaults",
    )
    _replace_once(
        core_js,
        "export function createDefaultSession() {\\n  return {\\n    version: 1,",
        "export function createDefaultSession() {\\n  return {\\n    version: 2,",
        label="default session version",
    )
    _replace_once(
        core_js,
        "  const fallback = createDefaultSession();\\n  const tracks = Array.from({ length: 8 }, (_, index) => normalizeTrack(source.tracks?.[index], index));\\n  return {\\n    version: 1,",
        "  const fallback = createDefaultSession();\\n  const migrateLegacyDefaults = Number(source.version ?? 1) < 2;\\n  const tracks = Array.from({ length: 8 }, (_, index) => normalizeTrack(source.tracks?.[index], index, { migrateLegacyDefaults }));\\n  return {\\n    version: 2,",
        label="legacy session migration",
    )

    (output_dir / ".nojekyll").write_text("", encoding="utf-8")
    return output_dir
