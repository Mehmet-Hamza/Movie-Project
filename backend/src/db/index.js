'use strict';

const path = require('path');
const config = require('../config');
const Collection = require('./Collection');

const file = (name) => path.join(config.dataDir, `${name}.json`);

/**
 * All collections, one JSON file each under data/.
 */
const db = {
  movies: new Collection('movies', file('movies'), 'mv'),
  genres: new Collection('genres', file('genres'), 'gn'),
  users: new Collection('users', file('users'), 'us'),
  comments: new Collection('comments', file('comments'), 'cm'),

  // User <-> movie relations (join tables)
  likes: new Collection('likes', file('likes'), 'lk'),
  favorites: new Collection('favorites', file('favorites'), 'fv'),
  watchlist: new Collection('watchlist', file('watchlist'), 'wl'),
  ratings: new Collection('ratings', file('ratings'), 'rt'),
  commentLikes: new Collection('commentLikes', file('comment-likes'), 'cl'),
};

/** Load every file into memory on startup. */
function loadAll() {
  Object.values(db).forEach((collection) => collection.load());
  return db;
}

/** Start a batch on every collection (seed / migrations). */
function pauseAll() {
  Object.values(db).forEach((collection) => collection.pause());
}

/** End the batch: each collection is written once. */
async function flushAll() {
  for (const collection of Object.values(db)) await collection.resume();
}

module.exports = { db, loadAll, pauseAll, flushAll };
