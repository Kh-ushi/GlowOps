const { getDb } = require('../config/db');

const COLLECTION = 'products';

// In-memory cache (write-through)
let cache = {
  data: [],
  analysisCache: null,
  lastUpdated: null,
};

// --- Write-through: MongoDB + memory ---

async function storeData(records) {
  const db = getDb();
  await db.collection(COLLECTION).deleteMany({});
  if (records.length > 0) {
    await db.collection(COLLECTION).insertMany(records.map((r) => ({ ...r })));
  }
  cache.data = records;
  cache.analysisCache = null;
  cache.lastUpdated = new Date();
}

async function getData() {
  if (cache.data.length > 0) return cache.data;
  // Fallback to MongoDB
  const db = getDb();
  const docs = await db.collection(COLLECTION).find({}, { projection: { _id: 0 } }).toArray();
  cache.data = docs;
  return docs;
}

async function clearData() {
  const db = getDb();
  const result = await db.collection(COLLECTION).deleteMany({});
  cache.data = [];
  cache.analysisCache = null;
  cache.lastUpdated = null;
  return result.deletedCount;
}

function getCachedAnalysis() {
  return cache.analysisCache;
}

function setCachedAnalysis(analysis) {
  cache.analysisCache = analysis;
}

async function getCategories() {
  const data = await getData();
  return [...new Set(data.map((d) => d.category))].sort();
}

module.exports = { storeData, getData, clearData, getCachedAnalysis, setCachedAnalysis, getCategories };
