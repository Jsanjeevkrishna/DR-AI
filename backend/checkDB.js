const mongoose = require('mongoose');

async function check() {
  await mongoose.connect('mongodb://127.0.0.1:27017');
  const admin = mongoose.connection.db.admin();
  const dbs = await admin.listDatabases();
  
  for(let db of dbs.databases) {
    const dbObj = mongoose.connection.useDb(db.name);
    const cols = await dbObj.listCollections().toArray();
    for (let c of cols) {
      if (c.name.includes('medical')) {
         console.log(`FOUND ${c.name} in database: ${db.name}`);
      }
      if (c.name.includes('diag')) {
         console.log(`FOUND ${c.name} in database: ${db.name}`);
      }
    }
  }
  process.exit(0);
}

check().catch(e => { console.error(e); process.exit(1); });
