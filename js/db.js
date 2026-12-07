import { SCHEMA_VERSION } from './config.js';
import { uuid } from './utils.js';

export const DB_NAME = 'clientradar';
export const DB_VERSION = 1;
export const STORES = Object.freeze(['businesses', 'sourceRecords', 'leads', 'interactions', 'jobs', 'queryCache', 'geocache', 'reminders', 'settings', 'meta']);
const BLOCKED_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

function request(req) { return new Promise((resolve, reject) => { req.onsuccess = () => resolve(req.result); req.onerror = () => reject(req.error || new Error('Erro no IndexedDB.')); }); }
function done(transaction) { return new Promise((resolve, reject) => { transaction.oncomplete = resolve; transaction.onerror = () => reject(transaction.error || new Error('Transação recusada.')); transaction.onabort = () => reject(transaction.error || new Error('Transação abortada.')); }); }
function hasStore(db, name) { return db.objectStoreNames.contains(name); }
function createStores(db) {
  if (!hasStore(db, 'businesses')) { const store = db.createObjectStore('businesses', { keyPath: 'id' }); store.createIndex('source+sourceId', ['source', 'sourceId'], { unique: true }); store.createIndex('city', 'city'); store.createIndex('state', 'state'); store.createIndex('category', 'category'); store.createIndex('score', 'score'); store.createIndex('freshness', 'freshness'); store.createIndex('hasPhone', 'hasPhone'); store.createIndex('hasWebsite', 'hasWebsite'); store.createIndex('updatedAt', 'updatedAt'); }
  if (!hasStore(db, 'sourceRecords')) { const store = db.createObjectStore('sourceRecords', { keyPath: ['source', 'sourceId'] }); store.createIndex('businessId', 'businessId'); store.createIndex('collectedAt', 'collectedAt'); }
  if (!hasStore(db, 'leads')) { const store = db.createObjectStore('leads', { keyPath: 'businessId' }); for (const name of ['status', 'favorite', 'score', 'updatedAt']) store.createIndex(name, name); store.createIndex('tags', 'tags', { multiEntry: true }); }
  if (!hasStore(db, 'interactions')) { const store = db.createObjectStore('interactions', { keyPath: 'id' }); store.createIndex('leadId', 'leadId'); store.createIndex('createdAt', 'createdAt'); }
  if (!hasStore(db, 'jobs')) { const store = db.createObjectStore('jobs', { keyPath: 'id' }); store.createIndex('status', 'status'); store.createIndex('createdAt', 'createdAt'); }
  if (!hasStore(db, 'queryCache')) { const store = db.createObjectStore('queryCache', { keyPath: 'queryHash' }); store.createIndex('expiresAt', 'expiresAt'); }
  if (!hasStore(db, 'geocache')) db.createObjectStore('geocache', { keyPath: 'placeHash' });
  if (!hasStore(db, 'reminders')) { const store = db.createObjectStore('reminders', { keyPath: 'id' }); store.createIndex('dueAt', 'dueAt'); store.createIndex('leadId', 'leadId'); }
  if (!hasStore(db, 'settings')) db.createObjectStore('settings', { keyPath: 'key' });
  if (!hasStore(db, 'meta')) db.createObjectStore('meta', { keyPath: 'key' });
}

export async function openDatabase(name = DB_NAME, idb = globalThis.indexedDB) {
  if (!idb) throw new Error('IndexedDB indisponível. O app não pode salvar dados neste navegador/modo.');
  return new Promise((resolve, reject) => {
    let req; try { req = idb.open(name, DB_VERSION); } catch (error) { reject(error); return; }
    req.onupgradeneeded = () => { try { createStores(req.result); } catch (error) { req.transaction?.abort(); reject(error); } };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error || new Error('Falha ao abrir IndexedDB.'));
    req.onblocked = () => console.warn('IndexedDB upgrade blocked; close other tabs.');
  });
}

let databasePromise;
export async function db() { databasePromise ||= openDatabase(); return databasePromise; }
export function resetDbSingleton() { databasePromise = undefined; }

export async function getAll(storeName) { try { const database = await db(); return await request(database.transaction(storeName, 'readonly').objectStore(storeName).getAll()); } catch (error) { console.error('[storage]', storeName, error); throw error; } }
export async function get(storeName, key) { const database = await db(); return request(database.transaction(storeName, 'readonly').objectStore(storeName).get(key)); }
export async function put(storeName, value) { const database = await db(); const transaction = database.transaction(storeName, 'readwrite'); transaction.objectStore(storeName).put(value); await done(transaction); return value; }
export async function bulkPut(storeName, values = [], batchSize = 200) { let written = 0; const list = [...values]; for (let offset = 0; offset < list.length; offset += batchSize) { const database = await db(); const transaction = database.transaction(storeName, 'readwrite'); const objectStore = transaction.objectStore(storeName); for (const value of list.slice(offset, offset + batchSize)) objectStore.put(value); await done(transaction); written += Math.min(batchSize, list.length - offset); } return written; }
export async function remove(storeName, key) { const database = await db(); const transaction = database.transaction(storeName, 'readwrite'); transaction.objectStore(storeName).delete(key); await done(transaction); }
export async function clear(storeName) { const database = await db(); const transaction = database.transaction(storeName, 'readwrite'); transaction.objectStore(storeName).clear(); await done(transaction); }
export async function clearAll() { for (const store of STORES) await clear(store); }
export async function exportAll() { const result = { app: 'ClientRadar AI', schemaVersion: SCHEMA_VERSION, exportedAt: new Date().toISOString(), attribution: '© OpenStreetMap contributors (ODbL)', stores: {} }; for (const store of STORES) result.stores[store] = await getAll(store); return result; }

// JSON backup import is implemented in crm.js with per-record validation.
export function safeParseJSON(text, maxBytes = 50 * 1024 * 1024) { if (String(text).length > maxBytes) throw new Error('Arquivo excede limite.'); const value = JSON.parse(text); const dangerous = scanKeys(value); if (dangerous.length) throw new Error(`Chaves bloqueadas: ${dangerous.slice(0, 5).join(', ')}.`); return value; }
function scanKeys(value, errors = []) { if (!value || typeof value !== 'object') return errors; for (const key of Object.keys(value)) { if (BLOCKED_KEYS.has(key)) errors.push(key); scanKeys(value[key], errors); } return errors; }
export async function requestPersistence() { if (!navigator.storage?.persist) return false; return navigator.storage.persist(); }
export function newId() { return uuid(); }
