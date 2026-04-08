const mongoose = require('mongoose');

const DiagnosisSessionSchema = new mongoose.Schema({
  bodyPart: {
    type: String,
    required: false
  },
  gender: {
    type: String,
    enum: ['male', 'female'],
    default: 'male'
  },
  symptoms: {
    type: [String],
    default: []
  },
  imageUploaded: {
    type: Boolean,
    default: false
  },
  aiAnalysisOutput: {
    featuresDetected: [mongoose.Schema.Types.Mixed],
    likelyConditions: [{
      name: String,
      probability: Number
    }],
    visualizationPromptSent: String,
    visualImageUrl: String
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('DiagnosisSession', DiagnosisSessionSchema);
