'use strict';

const fs = require('fs');
const path = require('path');

/**
 * File-based database. Each collection (movies, users, comments...) is
 * one .json file in data/, no MongoDB/Postgres setup needed.
 *
 *  1) Each file is read once on startup and kept in memory.
 *  2) Reads come from memory.
 *  3) Writes go to a .tmp file first and are then renamed over the original
 *     (atomic write), so a crash mid-write can't leave half a JSON file.
 *  4) Concurrent writes are queued and run one at a time.
 */

/**
 * Write to .tmp, then rename over the real file.
 * Windows sometimes holds a short lock on the file, hence the retries.
 */
function writeAtomic(tmpPath, targetPath, contents, attempt = 0) {
  return fs.promises
    .writeFile(tmpPath, contents, 'utf8')
    .then(() => fs.promises.rename(tmpPath, targetPath))
    .catch((err) => {
      const retryable = ['EPERM', 'EACCES', 'EBUSY'].includes(err.code);
      if (retryable && attempt < 5) {
        return new Promise((resolve) => setTimeout(resolve, 25 * (attempt + 1))).then(() =>
          writeAtomic(tmpPath, targetPath, contents, attempt + 1)
        );
      }
      // Last resort: write in place (not atomic, but nothing gets lost)
      if (retryable) {
        return fs.promises.writeFile(targetPath, contents, 'utf8').then(() =>
          fs.promises.unlink(tmpPath).catch(() => {})
        );
      }
      throw err;
    });
}

class JsonDB {
  /**
   * @param {string} filePath - absolute path to the json file
   * @param {Array|Object} defaultValue - content to create the file with if it's missing
   */
  constructor(filePath, defaultValue = []) {
    this.filePath = filePath;
    this.defaultValue = defaultValue;
    this.cache = null;
    this.writeQueue = Promise.resolve();
    this.writeCounter = 0;
    // Batch mode (seed etc.): skip the disk write on every change
    this.paused = false;
    this.dirty = false;
  }

  /** Start a batch: save() only marks the data as dirty. */
  pause() {
    this.paused = true;
  }

  /** End the batch and write pending changes once. */
  resume() {
    this.paused = false;
    if (!this.dirty) return Promise.resolve();
    this.dirty = false;
    return this.save();
  }

  /** Read the file into memory, creating it if needed. */
  load() {
    const dir = path.dirname(this.filePath);
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });

    if (!fs.existsSync(this.filePath)) {
      this.cache = JSON.parse(JSON.stringify(this.defaultValue));
      fs.writeFileSync(this.filePath, JSON.stringify(this.cache, null, 2), 'utf8');
      return this.cache;
    }

    const raw = fs.readFileSync(this.filePath, 'utf8');
    try {
      this.cache = raw.trim() ? JSON.parse(raw) : JSON.parse(JSON.stringify(this.defaultValue));
    } catch (err) {
      throw new Error(`Bozuk JSON dosyasi: ${this.filePath} -> ${err.message}`);
    }
    return this.cache;
  }

  /** In-memory data (loads it on first access). */
  getAll() {
    if (this.cache === null) this.load();
    return this.cache;
  }

  /** Replace the data and save. */
  setAll(value) {
    this.cache = value;
    return this.save();
  }

  /**
   * Write the in-memory data to disk.
   * Atomic write + queue, so parallel writes can't corrupt each other.
   */
  save() {
    if (this.paused) {
      this.dirty = true;
      return Promise.resolve();
    }

    const snapshot = JSON.stringify(this.cache, null, 2);
    this.writeCounter += 1;
    const tmpPath = `${this.filePath}.${process.pid}.${this.writeCounter}.tmp`;

    this.writeQueue = this.writeQueue.then(
      () => writeAtomic(tmpPath, this.filePath, snapshot),
      // keep the queue going even if the previous write failed
      () => writeAtomic(tmpPath, this.filePath, snapshot)
    );
    return this.writeQueue;
  }
}

module.exports = JsonDB;
