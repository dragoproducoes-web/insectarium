import tempfile
import unittest
import zipfile
from pathlib import Path
from scripts.prepare_pages import prepare_pages

LEGACY_CORE = """const DEFAULT_PARAMS = { velocity: 0.72, pan: 0, attackMs: 2 };
const DEFAULT_TRACKS = [{ frequency: 52 }];
const TRACK_LIMITS = { velocity: [0, 1], pan: [-1, 1], attackMs: [0.1, 100], frequency: [30, 12000] };
function clamp(v, min, max) { return Math.max(min, Math.min(max, Number(v) || min)); }
function normalizeTrack(track, index) {
  const base = DEFAULT_TRACKS[index] ?? {};
  const input = track && typeof track === 'object' ? track : {};
  const params = { ...DEFAULT_PARAMS };
  for (const [key, bounds] of Object.entries(TRACK_LIMITS)) params[key] = clamp(input.params?.[key] ?? input[key], ...bounds);
  return { params };
}
export function createDefaultSession() {
  return {
    version: 1,
    tracks: [],
  };
}
export function normalizeSession(input) {
  const source = input && typeof input === 'object' ? input : {};
  const fallback = createDefaultSession();
  const tracks = Array.from({ length: 8 }, (_, index) => normalizeTrack(source.tracks?.[index], index));
  return {
    version: 1,
    tracks,
  };
}
"""

class PreparePagesTests(unittest.TestCase):
    def _write_archive(self, archive, *, already_patched=False, version3=False):
        with zipfile.ZipFile(archive, "w") as zf:
            zf.writestr("INSECTARIUM_WINDOWS/index.html",
                '<input id="ambienceSeconds" type="number" min="5" max="60" value="30"><div class="control-grid pitch-range-grid"></div>'
                if already_patched else
                '<input id="ambienceSeconds" type="number" min="5" max="120" value="30"><div class="control-grid pitch-tonal-only pitch-range-grid"></div>')
            audio = (
                "    this.ctx = new AudioContextClass({ sampleRate: this.sampleRate, latencyHint: 'interactive' });\\n    const resumePromise = this.ctx.resume();\\n    await resumePromise;\\n"
                if already_patched else
                "    this.ctx = new AudioContextClass({ sampleRate: this.sampleRate, latencyHint: 'interactive' });\\n    await this.ctx.resume();\\n"
            ) + (
                "    const filter = this.ctx.createBiquadFilter();\\n"
                "    filter.Q.setValueAtTime(params.filterResonance * 18, when);\\n"
                "    output.connect(filter);\\n    filter.connect(envelope);\\n"
                if already_patched or version3 else
                "    output.connect(envelope);\\n    const filter = this.ctx.createBiquadFilter();\\n"
                "    filter.Q.setValueAtTime(params.filterResonance * 18, when);\\n"
            )
            zf.writestr("INSECTARIUM_WINDOWS/src/audio.js", audio)
            app = ("    const sampleRate = buffer.sampleRate;\n  const primaryGroupSteps = session.beatUnit === 8 ? 6 : 4;\n  step.className = `step-header${stepIndex % primaryGroupSteps === 0 ? ' beat-start' : ''}`;\n  step.type = 'button'; step.className = `step${active ? ' active' : ''}${stepIndex % primaryGroupSteps === 0 ? ' beat-start' : ''}`;\n  const pitch = selected().pitch;\n  const item = SCALE_CATALOG.find(scale => scale.id === (pitch.mode === 'tonal' ? pitch.scaleId : pitch.collectionId));\n$('#stopBtn').addEventListener('click', () => { audio.stop(); $('#playBtn').classList.remove('is-playing'); playingStep = -1; paintPlayhead(); });\n" if already_patched else "    const sampleRate = 44100;\n  const stepsPerBeat = 16 / session.beatUnit;\n  for (let stepIndex = 0; stepIndex < session.stepsPerBar; stepIndex += 1) {\n  step.className = `step-header${stepIndex % stepsPerBeat === 0 ? ' beat-start' : ''}`;\n  step.type = 'button'; step.className = `step${active ? ' active' : ''}`;\n  const item = SCALE_CATALOG.find(scale => scale.id === selected().pitch.collectionId);\n$('#stopBtn').addEventListener('click', () => { audio.stop(); playingStep = -1; paintPlayhead(); });\n")
            app += (
                "\nlet playingStep = -1;\n"
                "function randomizeWholeTrack() {\n"
                "  showToast(\x60\x24{track.name} · ALL PARAMETERS RANDOMIZED\x60);\n"
                "}\n"
                "function updateInspector() {\n"
                "  syncPitchEditor();\n"
                "  updateWaveform();\n"
                "}\n\n"
                "function updateWaveform() {}\n"
                "function bindControls() {}\n"
            )
            zf.writestr("INSECTARIUM_WINDOWS/src/app.js", app)
            core = "export const session = { version: 3 };\nexport function normalizeTrack(track,index,stepCount=16) {}\n" if version3 else LEGACY_CORE
            zf.writestr("INSECTARIUM_WINDOWS/src/core.js", core)
            music = "export function generatePitchOffsets(pitch = {}) {\n  const mode = pitch.mode === 'atonal' ? 'atonal' : 'tonal';\n  const root = mode === 'tonal' ? ((Math.trunc(Number(pitch.root) || 0) % 12) + 12) % 12 : 0;\n  return [root, mode];\n}\n" if already_patched else "export function generatePitchOffsets(pitch = {}) {\n  const root = ((Math.trunc(Number(pitch.root) || 0) % 12) + 12) % 12;\n  const mode = pitch.mode === 'atonal' ? 'atonal' : 'tonal';\n  return [root, mode];\n}\n"
            zf.writestr("INSECTARIUM_WINDOWS/src/music-theory.js", music)
            zf.writestr("INSECTARIUM_WINDOWS/src/storage.js", "export const storage = true;\n")
            zf.writestr("INSECTARIUM_WINDOWS/src/recorder-worklet.js", "export const recorder = true;\n")
            zf.writestr("INSECTARIUM_WINDOWS/styles.css", "body {}\n")
            zf.writestr("INSECTARIUM_WINDOWS/manifest.webmanifest", "{}\n")

    def test_extracts_and_patches_legacy_application(self):
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp); archive = root / "package.zip"; self._write_archive(archive)
            output = prepare_pages(archive, root / "site")
            self.assertIn('max="60"', (output / "index.html").read_text())
            audio = (output / "src/audio.js").read_text()
            self.assertNotIn("output.connect(envelope)", audio)
            self.assertIn("output.connect(filter)", audio); self.assertIn("filter.connect(envelope)", audio)
            self.assertIn("buffer.sampleRate", (output / "src/app.js").read_text())
            core = (output / "src/core.js").read_text()
            self.assertIn("let value = explicitValue ?? base[key] ?? DEFAULT_PARAMS[key];", core)
            self.assertIn("migrateLegacyDefaults = false", core)
            self.assertIn("Number(source.version ?? 1) < 2", core)
            self.assertIn("version: 2", core)
            self.assertIn("const root = mode === 'tonal' ?", (output / "src/music-theory.js").read_text())
            self.assertIn(".step.beat-start", (output / "styles.css").read_text())
            app_source = (output / "src/app.js").read_text()
            self.assertIn("const liveRandomizers = new Map()", app_source)
            self.assertIn("function setupLiveRandomizers()", app_source)
            self.assertIn("setInterval(tickLiveRandomizers, rate)", app_source)
            self.assertIn("$('#stopBtn').addEventListener('click', () => { audio.stop(); $('#playBtn').classList.remove('is-playing'); playingStep = -1; paintPlayhead(); });", app_source)
            self.assertIn(".live-btn.is-live", (output / "styles.css").read_text())

    def test_accepts_already_patched_archive(self):
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp); archive = root / "package.zip"; self._write_archive(archive, already_patched=True)
            output = prepare_pages(archive, root / "site")
            self.assertIn("filter.connect(envelope)", (output / "src/audio.js").read_text())
            self.assertIn("buffer.sampleRate", (output / "src/app.js").read_text())

    def test_accepts_version3_music_theory_package_without_legacy_core_patches(self):
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp); archive = root / "package.zip"; self._write_archive(archive, version3=True)
            output = prepare_pages(archive, root / "site")
            self.assertIn("version: 3", (output / "src/core.js").read_text())
            self.assertIn("const root = mode === 'tonal' ?", (output / "src/music-theory.js").read_text())
            self.assertIn("const primaryGroupSteps =", (output / "src/app.js").read_text())
            self.assertIn("pitch.mode === 'tonal' ? pitch.scaleId : pitch.collectionId", (output / "src/app.js").read_text())
            self.assertIn(".step.beat-start", (output / "styles.css").read_text())

    def test_rejects_archive_without_an_index(self):
        with tempfile.TemporaryDirectory() as tmp:
            archive = Path(tmp) / "empty.zip"
            with zipfile.ZipFile(archive, "w") as zf: zf.writestr("notes.txt", "not an app")
            with self.assertRaisesRegex(ValueError, "index.html"): prepare_pages(archive, Path(tmp) / "site")

    def test_rejects_zip_path_traversal(self):
        with tempfile.TemporaryDirectory() as tmp:
            archive = Path(tmp) / "unsafe.zip"
            with zipfile.ZipFile(archive, "w") as zf: zf.writestr("../escape.txt", "nope")
            with self.assertRaisesRegex(ValueError, "Unsafe archive path"): prepare_pages(archive, Path(tmp) / "site")

if __name__ == "__main__":
    unittest.main()
