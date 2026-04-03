const { MongoClient } = require('mongodb');
const config = require('./index');

let db = null;
let client = null;

async function connect() {
  if (db) return db;
  client = new MongoClient(config.mongoUrl);
  await client.connect();
  db = client.db(config.dbName);
  console.log(`[db] connected to ${config.dbName}`);
  return db;
}

function getDb() {
  if (!db) throw new Error('Database not connected');
  return db;
}

async function close() {
  if (client) {
    await client.close();
    db = null;
    client = null;
  }
}

module.exports = { connect, getDb, close };
