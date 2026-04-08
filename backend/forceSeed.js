/**
 * forceSeed.js — Raw MongoDB driver seed (no Mongoose, no dotenv issues)
 * Directly inserts images into the medicalimages collection.
 * Run: node forceSeed.js
 */

const path = require('path');
const fs   = require('fs');
const { MongoClient } = require('mongodb');

const MONGO_URI  = 'mongodb://127.0.0.1:27017';
const DB_NAME    = 'drAi';
const COLLECTION = 'medicalimages';
const IMAGES_DIR = path.join(__dirname, '../frontend/public/generated');

async function seed() {
  console.log('🔌 Connecting to MongoDB at', MONGO_URI);
  const client = new MongoClient(MONGO_URI);
  await client.connect();
  console.log('✅ Connected!\n');

  const db  = client.db(DB_NAME);
  const col = db.collection(COLLECTION);

  // Create unique index on name (safe to call repeatedly)
  await col.createIndex({ name: 1 }, { unique: true });

  const files = fs.readdirSync(IMAGES_DIR).filter(f => f.endsWith('.png'));
  console.log(`Found ${files.length} images: ${files.join(', ')}\n`);

  let ok = 0, fail = 0;

  for (const file of files) {
    const name = path.basename(file, '.png');
    const filePath = path.join(IMAGES_DIR, file);
    const sizeKB = (fs.statSync(filePath).size / 1024).toFixed(1);

    try {
      const imageBuffer = fs.readFileSync(filePath);
      const base64 = imageBuffer.toString('base64');
      const base64KB = (base64.length / 1024).toFixed(1);

      if (base64.length > 14 * 1024 * 1024) {
        console.warn(`⚠️  SKIP ${name}: ${base64KB} KB base64 exceeds 14MB safe limit`);
        fail++;
        continue;
      }

      await col.updateOne(
        { name },
        { $set: { name, imageData: base64, mimeType: 'image/png', updatedAt: new Date() } },
        { upsert: true }
      );

      console.log(`✅ ${name.padEnd(15)} | PNG: ${sizeKB} KB  →  Base64: ${base64KB} KB`);
      ok++;
    } catch (err) {
      console.error(`❌ FAILED ${name}:`, err.message);
      fail++;
    }
  }

  // Final verification
  const total = await col.countDocuments();
  const docs  = await col.find({}, { projection: { name: 1, mimeType: 1 } }).toArray();

  console.log('\n─────────────────────────────────────');
  console.log(`✅ Seeded: ${ok}  ❌ Failed: ${fail}`);
  console.log(`📦 Total docs in [${DB_NAME}/${COLLECTION}]: ${total}`);
  console.log('Documents:');
  docs.forEach(d => console.log(`  - ${d.name} (${d.mimeType})`));
  console.log('─────────────────────────────────────');

  await client.close();
  process.exit(0);
}

seed().catch(err => {
  console.error('\n💥 Seed crashed:', err.message);
  process.exit(1);
});
