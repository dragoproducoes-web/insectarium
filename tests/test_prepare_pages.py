import tempfile
import unittest
import zipfile
from pathlib import Path

from scripts.prepare_pages import prepare_pages


class PreparePagesTests(unittest.TestCase):
    def test_extracts_and_patches_the_application(self):
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            archive = root / "package.zip"
            with zipfile.ZipFile(archive, "w") as zf:
                zf.writestr("INSECTARIUM_WINDOWS/index.html", '<input id="ambienceSeconds" type="number" min="5" max="120" value="30">')
                zf.writestr("INSECTARIUM_WINDOWS/src/audio.js", "    output.connect(envelope);\n    const filter = this.ctx.createBiquadFilter();\n    filter.Q.setValueAtTime(params.filterResonance * 18, when);\n")
                zf.writestr("INSECTARIUM_WINDOWS/src/app.js", "import { renderGranularCloud } from './core.js';\nconst source = buffer.getChannelData(0);\n    const sampleRate = 44100;\nconst cloud = renderGranularCloud(source, sampleRate, seconds);\n")
                zf.writestr("INSECTARIUM_WINDOWS/src/core.js", "export const ready = true;\n")
                zf.writestr("INSECTARIUM_WINDOWS/src/storage.js", "export const storage = true;\n")
                zf.writestr("INSECTARIUM_WINDOWS/src/recorder-worklet.js", "export const recorder = true;\n")
                zf.writestr("INSECTARIUM_WINDOWS/styles.css", "body {}\n")
                zf.writestr("INSECTARIUM_WINDOWS/manifest.webmanifest", "{}\n")
            output = prepare_pages(archive, root / "site")
            self.assertIn('max="60"', (output / "index.html").read_text())
            audio = (output / "src/audio.js").read_text()
            self.assertNotIn("output.connect(envelope)", audio)
            self.assertIn("output.connect(filter)", audio)
            self.assertIn("filter.connect(envelope)", audio)
            self.assertIn("const sampleRate = buffer.sampleRate", (output / "src/app.js").read_text())
            self.assertTrue((output / "src/recorder-worklet.js").is_file())

    def test_rejects_archive_without_an_index(self):
        with tempfile.TemporaryDirectory() as tmp:
            archive = Path(tmp) / "empty.zip"
            with zipfile.ZipFile(archive, "w") as zf:
                zf.writestr("notes.txt", "not an app")
            with self.assertRaisesRegex(ValueError, "index.html"):
                prepare_pages(archive, Path(tmp) / "site")

    def test_rejects_zip_path_traversal(self):
        with tempfile.TemporaryDirectory() as tmp:
            archive = Path(tmp) / "unsafe.zip"
            with zipfile.ZipFile(archive, "w") as zf:
                zf.writestr("../escape.txt", "nope")
            with self.assertRaisesRegex(ValueError, "Unsafe archive path"):
                prepare_pages(archive, Path(tmp) / "site")


if __name__ == "__main__":
    unittest.main()
