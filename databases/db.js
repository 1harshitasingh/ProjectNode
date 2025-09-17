// databases/db.js
const { MongoClient } = require("mongodb");
const mongodb = require("mongodb")
const myClient = mongodb.MongoClient

const url = process.env.MONGODB_URL;
const dbName = process.env.DB_NAME;

let db;

async function connectionToDBs(){
  try{
    const result = await myClient.connect("mongodb://127.0.0.1:27017/")
    db = result.db("myProject")
  }catch(error){
    db = null
  }
}

function getConnection(){
  if (!db){ throw new Error("Db not connected")}
  return db
}

async function connectToDb() {
  if (db) return db;
  const client = new MongoClient(url);
  await client.connect();
  console.log("✅ Connected to MongoDB");
  db = client.db(dbName);
  return db;
}
module.exports = { connectToDb, connectionToDBs, getConnection };
