/**
 * seedImages.js
 * Reads all PNG files from frontend/public/generated/ and stores
 * them as Base64 in MongoDB MedicalImage collection.
 * Run once: node seedImages.js
 */

const path = require('path');
const fs = require('fs');
const mongoose = require('mongoose');
const dotenv = require('dotenv');
const MedicalImage = require('./models/MedicalImage');

dotenv.config();

const IMAGES_DIR = path.join(__dirname, '../frontend/public/generated');
const MONGO_DOC_LIMIT_BYTES = 14 * 1024 * 1024; // 14MB safety limit (MongoDB max is 16MB)

async function seed() {
  await mongoose.connect(process.env.MONGO_URI);
  console.log('✅ Connected to MongoDB:', process.env.MONGO_URI);

  const files = fs.readdirSync(IMAGES_DIR).filter(f => f.endsWith('.png'));
  console.log(`Found ${files.length} images to seed: ${files.join(', ')}\n`);

  let successCount = 0;
  let failCount = 0;

  for (const file of files) {
    const name = path.basename(file, '.png'); // "eye", "head", etc.
    const filePath = path.join(IMAGES_DIR, file);

    try {
      const imageBuffer = fs.readFileSync(filePath);
      const base64 = imageBuffer.toString('base64');
      const sizeKB = (base64.length / 1024).toFixed(1);

      if (base64.length > MONGO_DOC_LIMIT_BYTES) {
        console.warn(`⚠️  Skipping ${name}: too large for MongoDB (${sizeKB} KB base64 > 14MB limit)`);
        failCount++;
        continue;
      }

      // Use 'returnDocument' instead of deprecated 'new: true'
      await MedicalImage.findOneAndUpdate(
        { name },
        { name, imageData: base64, mimeType: 'image/png' },
        { upsert: true, returnDocument: 'after' }
      );

      console.log(`✅ Stored: ${name} (${sizeKB} KB base64)`);
      successCount++;
    } catch (err) {
      console.error(`❌ Failed to store ${name}:`, err.message);
      failCount++;
    }
  }

  console.log(`\n🎉 Done! ${successCount} stored, ${failCount} failed.`);

  // List all images now in DB
  const all = await MedicalImage.find({}, 'name');
  console.log(`\n📦 Images now in MongoDB (${all.length} total):`);
  all.forEach(i => console.log('  -', i.name));

  process.exit(0);
}

seed().catch(err => {
  console.error('Seed failed:', err);
  process.exit(1);
});
