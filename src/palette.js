export const DEFAULT_PALETTE = 'bioluminescent';

export const PALETTE_OPTIONS = Object.freeze([
  Object.freeze({ id: 'bioluminescent', label: 'BIOLUMINESCENT CANOPY', themeColor: '#07131b' }),
  Object.freeze({ id: 'neon', label: 'NEON NIGHT', themeColor: '#110d22' }),
  Object.freeze({ id: 'forest', label: 'FOREST CLASSIC', themeColor: '#101713' }),
]);

const PALETTE_IDS = new Set(PALETTE_OPTIONS.map(item => item.id));

export function normalizePalette(value) {
  const palette = String(value || '').trim().toLowerCase();
  return PALETTE_IDS.has(palette) ? palette : DEFAULT_PALETTE;
}

function safeLocalStorage() {
  try { return globalThis.localStorage || null; } catch { return null; }
}

export function createPaletteController({ root = globalThis.document, storage = safeLocalStorage() } = {}) {
  let palette = DEFAULT_PALETTE;

  const setPalette = (value, { persist = true } = {}) => {
    palette = normalizePalette(value);
    const option = PALETTE_OPTIONS.find(item => item.id === palette) || PALETTE_OPTIONS[0];
    (root?.documentElement || root)?.setAttribute?.('data-palette', palette);
    const meta = root?.querySelector?.('meta[name="theme-color"]') || root?.getElementById?.('themeColor');
    if (meta) meta.content = option.themeColor;
    const select = root?.getElementById?.('paletteSelect');
    if (select) select.value = palette;
    if (persist) {
      try { storage?.setItem?.('insectarium-palette', palette); } catch { /* palette remains active for this visit */ }
    }
    return palette;
  };

  const init = () => {
    let saved = null;
    try { saved = storage?.getItem?.('insectarium-palette') ?? null; } catch { /* use the vivid default */ }
    return setPalette(saved || DEFAULT_PALETTE, { persist: false });
  };

  return {
    get palette() { return palette; },
    init,
    setPalette,
  };
}
