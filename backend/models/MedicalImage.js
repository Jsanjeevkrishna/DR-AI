const mongoose = require('mongoose');

const MedicalImageSchema = new mongoose.Schema({
  name: { type: String, required: true, unique: true }, // e.g. "eye", "head"
  imageData: { type: String, required: true },           // Base64 encoded PNG
  mimeType: { type: String, default: 'image/png' },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('MedicalImage', MedicalImageSchema);
