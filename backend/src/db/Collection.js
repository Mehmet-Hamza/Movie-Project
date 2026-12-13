'use strict';

const crypto = require('crypto');
const JsonDB = require('./JsonDB');

/**
 * Small MongoDB-like collection API on top of JsonDB.
 *
 *   movies.find({ year: 2010 })
 *   movies.findById('mv_1')
 *   await movies.insert({ title: 'New movie' })
 *   await movies.updateById(id, { title: 'Updated' })
 *   await movies.removeById(id)
 */
class Collection {
  /**
   * @param {string} name - collection name (movies, users...)
   * @param {string} filePath - path to the json file
   * @param {string} idPrefix - prefix for generated ids (mv, us, cm...)
   */
  constructor(name, filePath, idPrefix = 'id') {
    this.name = name;
    this.idPrefix = idPrefix;
    this.db = new JsonDB(filePath, []);
  }

  load() {
    this.db.load();
    return this;
  }

  /** Start a batch: changes stay in memory until endBatch(). */
  pause() {
    this.db.pause();
    return this;
  }

  /** End the batch and write once. */
  resume() {
    return this.db.resume();
  }

  /** Unique id like mv_9f3a2b1c */
  generateId() {
    return `${this.idPrefix}_${crypto.randomBytes(6).toString('hex')}`;
  }

  /** The raw array, by reference. Internal use only. */
  raw() {
    return this.db.getAll();
  }

  /** Copy of every record. */
  all() {
    return this.db.getAll().map((doc) => ({ ...doc }));
  }

  count(filter) {
    return this.find(filter).length;
  }

  /**
   * Object query: fields are compared by equality (array fields match if they contain the value).
   * Function query: used as a predicate.
   */
  find(filter) {
    const items = this.db.getAll();
    if (!filter) return items.map((doc) => ({ ...doc }));
    if (typeof filter === 'function') return items.filter(filter).map((doc) => ({ ...doc }));

    return items
      .filter((doc) =>
        Object.entries(filter).every(([key, value]) => {
          const field = doc[key];
          if (Array.isArray(field)) return field.includes(value);
          return field === value;
        })
      )
      .map((doc) => ({ ...doc }));
  }

  findOne(filter) {
    return this.find(filter)[0] || null;
  }

  findById(id) {
    const doc = this.db.getAll().find((item) => item.id === id);
    return doc ? { ...doc } : null;
  }

  exists(filter) {
    return this.findOne(filter) !== null;
  }

  /** Insert one record; id, createdAt and updatedAt are filled in. */
  async insert(doc) {
    const now = new Date().toISOString();
    const record = {
      id: doc.id || this.generateId(),
      ...doc,
      createdAt: doc.createdAt || now,
      updatedAt: now,
    };
    this.db.getAll().push(record);
    await this.db.save();
    return { ...record };
  }

  /** Insert many at once (used by the seed). */
  async insertMany(docs) {
    const now = new Date().toISOString();
    const records = docs.map((doc) => ({
      id: doc.id || this.generateId(),
      ...doc,
      createdAt: doc.createdAt || now,
      updatedAt: doc.updatedAt || now,
    }));
    this.db.getAll().push(...records);
    await this.db.save();
    return records.map((r) => ({ ...r }));
  }

  /** Partial update by id: only the given fields change. */
  async updateById(id, patch) {
    const items = this.db.getAll();
    const index = items.findIndex((item) => item.id === id);
    if (index === -1) return null;

    const updated = {
      ...items[index],
      ...patch,
      id: items[index].id,
      createdAt: items[index].createdAt,
      updatedAt: new Date().toISOString(),
    };
    items[index] = updated;
    await this.db.save();
    return { ...updated };
  }

  async removeById(id) {
    const items = this.db.getAll();
    const index = items.findIndex((item) => item.id === id);
    if (index === -1) return null;
    const [removed] = items.splice(index, 1);
    await this.db.save();
    return { ...removed };
  }

  /** Remove everything matching the query, returns how many were removed. */
  async removeWhere(predicate) {
    const items = this.db.getAll();
    const kept = items.filter((item) => !predicate(item));
    const removedCount = items.length - kept.length;
    if (removedCount > 0) await this.db.setAll(kept);
    return removedCount;
  }

  /** Empty the collection (seed). */
  async clear() {
    await this.db.setAll([]);
  }

  /** Replace all records (seed). */
  async replaceAll(docs) {
    await this.db.setAll(docs);
    return docs;
  }
}

module.exports = Collection;
