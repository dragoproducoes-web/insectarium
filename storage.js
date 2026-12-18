const DB_NAME = 'insectarium-local-library';
const DB_VERSION = 2;

function requestResult(request) {
  return new Promise((resolve, reject) => {
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error || new Error('Local storage request failed.'));
  });
}

function transactionDone(transaction) {
  return new Promise((resolve, reject) => {
    transaction.oncomplete = () => resolve();
    transaction.onerror = () => reject(transaction.error || new Error('Local storage transaction failed.'));
    transaction.onabort = () => reject(transaction.error || new Error('Local storage transaction was cancelled.'));
  });
}

export class InsectariumStore {
  constructor() {
    this.db = null;
    this.available = false;
    this.storageMode = 'closed';
    this.storageError = null;
    this.memory = null;
  }

  async open() {
    if (this.db || this.memory) return this;
    try {
      if (!('indexedDB' in globalThis)) throw new Error('IndexedDB indisponível neste contexto.');
      const request = indexedDB.open(DB_NAME, DB_VERSION);
      request.onupgradeneeded = () => {
        const db = request.result;
        if (!db.objectStoreNames.contains('settings')) db.createObjectStore('settings', { keyPath: 'key' });
        if (!db.objectStoreNames.contains('samples')) db.createObjectStore('samples', { keyPath: 'id' });
        if (!db.objectStoreNames.contains('recordings')) db.createObjectStore('recordings', { keyPath: 'id' });
        if (!db.objectStoreNames.contains('presets')) db.createObjectStore('presets', { keyPath: 'id' });
      };
      this.db = await requestResult(request);
      this.available = true;
      this.storageMode = 'indexeddb';
      try { await navigator.storage?.persist?.(); } catch { /* best effort only */ }
    } catch (error) {
      // Safari private mode, about:blank previews and restricted browser contexts
      // can deny IndexedDB. Keep the instrument usable, but label this as temporary.
      this.db = null;
      this.available = false;
      this.storageMode = 'memory';
      this.storageError = error;
      this.memory = { settings: new Map(), samples: new Map(), recordings: new Map(), presets: new Map() };
    }
    return this;
  }

  async #put(storeName, value) {
    await this.open();
    if (this.memory) {
      const key = storeName === 'settings' ? value.key : value.id;
      this.memory[storeName].set(key, value);
      return value;
    }
    const tx = this.db.transaction(storeName, 'readwrite');
    const done = transactionDone(tx);
    tx.objectStore(storeName).put(value);
    await done;
    return value;
  }

  async #get(storeName, key) {
    await this.open();
    if (this.memory) return this.memory[storeName].get(key);
    const tx = this.db.transaction(storeName, 'readonly');
    return requestResult(tx.objectStore(storeName).get(key));
  }

  async #all(storeName) {
    await this.open();
    if (this.memory) return Array.from(this.memory[storeName].values());
    const tx = this.db.transaction(storeName, 'readonly');
    const values = await requestResult(tx.objectStore(storeName).getAll());
    return values || [];
  }

  async #delete(storeName, key) {
    await this.open();
    if (this.memory) { this.memory[storeName].delete(key); return; }
    const tx = this.db.transaction(storeName, 'readwrite');
    const done = transactionDone(tx);
    tx.objectStore(storeName).delete(key);
    await done;
  }

  async saveSession(session) {
    return this.#put('settings', { key: 'session', value: session, updatedAt: Date.now() });
  }

  async loadSession() {
    const item = await this.#get('settings', 'session');
    return item?.value ?? null;
  }

  async saveSample({ id, name, blob, sampleRate, channels, duration }) {
    return this.#put('samples', { id, name, blob, sampleRate, channels, duration, createdAt: Date.now() });
  }

  async getSample(id) {
    return this.#get('samples', id);
  }

  async listSamples() {
    return (await this.#all('samples')).sort((a, b) => b.createdAt - a.createdAt);
  }

  async deleteSample(id) {
    return this.#delete('samples', id);
  }

  async addRecording({ id, name, blob, duration, sampleRate = 44100, kind = 'take' }) {
    return this.#put('recordings', { id, name, blob, duration, sampleRate, kind, createdAt: Date.now() });
  }

  async getRecording(id) {
    return this.#get('recordings', id);
  }

  async listRecordings() {
    return (await this.#all('recordings')).sort((a, b) => b.createdAt - a.createdAt);
  }

  async deleteRecording(id) {
    return this.#delete('recordings', id);
  }

  async savePreset(preset) {
    const copy = typeof structuredClone === 'function' ? structuredClone(preset) : JSON.parse(JSON.stringify(preset));
    return this.#put('presets', copy);
  }

  async getPreset(id) {
    const preset = await this.#get('presets', id);
    if (!preset) return null;
    return typeof structuredClone === 'function' ? structuredClone(preset) : JSON.parse(JSON.stringify(preset));
  }

  async listPresets() {
    const presets = await this.#all('presets');
    const ordered = presets.sort((a, b) => String(b.updatedAt || '').localeCompare(String(a.updatedAt || '')));
    return ordered.map(preset => typeof structuredClone === 'function' ? structuredClone(preset) : JSON.parse(JSON.stringify(preset)));
  }

  async deletePreset(id) {
    return this.#delete('presets', id);
  }

  close() {
    this.db?.close();
    this.db = null;
    this.memory = null;
    this.storageMode = 'closed';
  }
}
