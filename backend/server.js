const express = require('express');
// Multi-part symptom combinations → combined diagnosis
const MULTI_DIAGNOSIS_MAP = [
  { parts: ['head','chest'],           condition: 'Hypertensive Crisis / Cardiac Event',       prob: 0.72, explanation: 'Simultaneous head and chest pain can indicate dangerously high blood pressure or an impending cardiac event. Seek immediate medical attention.' },
  { parts: ['head','stomach'],         condition: 'Viral Gastroenteritis (Stomach Flu)',        prob: 0.85, explanation: 'Headache combined with stomach pain strongly suggests a viral gut infection causing systemic inflammation and nausea.' },
  { parts: ['head','spine'],           condition: 'Cervicogenic Headache',                      prob: 0.78, explanation: 'Pain originating from the cervical spine (neck/upper back) radiates upward causing secondary headaches.' },
  { parts: ['chest','abdomen'],        condition: 'GERD / Hiatal Hernia',                       prob: 0.80, explanation: 'Acid reflux or a hiatal hernia causes burning chest pain that extends down into the abdomen after meals.' },
  { parts: ['chest','spine'],          condition: 'Musculoskeletal Chest-Back Pain',             prob: 0.70, explanation: 'Inflammation of the thoracic vertebrae or intercostal muscles causes simultaneous chest and mid-back pain.' },
  { parts: ['stomach','abdomen'],      condition: 'Irritable Bowel Syndrome (IBS)',              prob: 0.82, explanation: 'Coordinated cramping across the stomach and lower abdomen is the hallmark of IBS or intestinal inflammation.' },
  { parts: ['head','chest','stomach'], condition: 'Systemic Viral Infection / Influenza',        prob: 0.88, explanation: 'Flu or a systemic viral infection simultaneously triggers headache, chest tightness, and GI distress as the immune system fights the pathogen.' },
  { parts: ['spine','legs'],           condition: 'Sciatica / Lumbar Disc Herniation',           prob: 0.87, explanation: 'A herniated lumbar disc compresses the sciatic nerve, sending radiating pain from the lower back down through the legs.' },
  { parts: ['chest','legs'],           condition: 'Deep Vein Thrombosis (DVT) Risk',            prob: 0.65, explanation: 'Simultaneous leg and chest pain may indicate a blood clot. If breathing is difficult, call emergency services immediately.' },
  { parts: ['head','legs'],            condition: 'Dehydration / Electrolyte Imbalance',         prob: 0.75, explanation: 'Headache combined with leg cramps and weakness is a classic sign of severe dehydration or electrolyte deficiency.' },
  { parts: ['hands','spine'],          condition: 'Cervical Radiculopathy (Pinched Nerve)',      prob: 0.83, explanation: 'Compression of cervical nerve roots by a disc or bone spur causes both neck/spine pain and numbness radiating into the hands.' },
  { parts: ['chest','hands'],          condition: 'Acute Coronary Syndrome (Angina)',            prob: 0.76, explanation: 'Chest pain radiating into the left arm and hand is a classic warning sign of reduced blood flow to the heart muscle.' },
  { parts: ['abdomen','legs'],         condition: 'Peripheral Arterial Disease',                 prob: 0.60, explanation: 'Cramping in the lower abdomen and legs during activity may indicate narrowed arteries reducing blood flow to the lower body.' },
  { parts: ['head','private_parts'],   condition: 'Systemic Hormonal Imbalance / Infection',    prob: 0.68, explanation: 'Headaches combined with pelvic or genital symptoms may point to hormonal fluctuations or a spreading systemic infection.' },
];

function getMultiDiagnosis(bodyParts) {
  const sorted = [...bodyParts].sort();
  // Find best match (most parts overlap)
  let best = null; let bestScore = 0;
  for (const rule of MULTI_DIAGNOSIS_MAP) {
    const overlap = rule.parts.filter(p => sorted.includes(p)).length;
    const score = overlap / rule.parts.length;
    if (score > bestScore && overlap >= 2) { best = rule; bestScore = score; }
  }
  return best;
}
const cors = require('cors');
const dotenv = require('dotenv');
const mongoose = require('mongoose');
const DiagnosisSession = require('./models/DiagnosisSession');
const MedicalImage = require('./models/MedicalImage');

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Connect to MongoDB
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log('MongoDB Connected!'))
  .catch(err => console.error('MongoDB Error:', err));

app.use(cors());
app.use(express.json());

// ─────────────────────────────────────────────
// Serve medical images from MongoDB
// ─────────────────────────────────────────────
app.get('/api/images/:name', async (req, res) => {
  try {
    const img = await MedicalImage.findOne({ name: req.params.name });
    if (!img) return res.redirect(`/generated/${req.params.name}.png`);
    const buffer = Buffer.from(img.imageData, 'base64');
    res.set('Content-Type', img.mimeType);
    res.set('Cache-Control', 'public, max-age=86400');
    res.send(buffer);
  } catch (err) {
    res.status(500).send('Image not found');
  }
});

// ─────────────────────────────────────────────
// Analyze Image / Body Part — Mock Diagnosis
// ─────────────────────────────────────────────
app.post('/api/analyze-image', async (req, res) => {
  const { bodyPart, gender, complaint } = req.body || {};

  let mockFeatures = [
    { name: 'Redness detected', meaning: 'Enlarged capillaries reacting to an irritant.' },
    { name: 'Inflammation', meaning: 'Localized area swelling to deploy immune cells.' }
  ];
  let mockConditions = [
    { name: 'Conjunctivitis', probability: 0.85, explanation: 'Redness and inflammation of the eye membrane.' },
    { name: 'Allergies', probability: 0.6, explanation: 'Immune response to allergens causing eye irritation.' }
  ];
  let visualImageUrl = 'http://localhost:5000/api/images/eye';

  if (bodyPart === 'private_parts') {
    if (gender === 'male') {
      mockFeatures = [
        { name: 'Localized swelling', meaning: 'Abnormal enlargement in epididymal or prostatic areas.' },
        { name: 'Asymmetry detected', meaning: 'One side enlarged compared to baseline symmetry.' }
      ];
      mockConditions = [
        { name: 'Epididymitis', probability: 0.75, explanation: 'Inflammation of the tube behind the testicle.' },
        { name: 'Prostate Inflammation', probability: 0.4, explanation: 'Swelling of the prostate causing urination difficulty.' }
      ];
      visualImageUrl = 'http://localhost:5000/api/images/male_pelvic';
    } else {
      mockFeatures = [
        { name: 'Tissue irritation', meaning: 'Mucosal lining showing inflammatory response.' },
        { name: 'Discoloration', meaning: 'Cellular color breakdown indicating infection.' }
      ];
      mockConditions = [
        { name: 'Ovarian Cyst', probability: 0.70, explanation: 'Fluid-filled sacs on the ovary causing pelvic pain.' },
        { name: 'Cervical Inflammation', probability: 0.55, explanation: 'Cervicitis caused by infection.' }
      ];
      visualImageUrl = 'http://localhost:5000/api/images/female_pelvic';
    }
  } else if (bodyPart === 'head' || complaint?.toLowerCase().includes('head') || complaint?.toLowerCase().includes('migraine')) {
    mockFeatures = [
      { name: 'Cerebral pressure', meaning: 'Tension buildup inside the cranial vault and trigeminal nerves.' },
      { name: 'Vascular dilation', meaning: 'Blood vessels around the scalp are engorged.' }
    ];
    mockConditions = [
      { name: 'Migraine / Tension Headache', probability: 0.90, explanation: 'Trigeminal nerve misfiring causing throbbing cranial pressure.' }
    ];
    visualImageUrl = 'http://localhost:5000/api/images/head';
  } else if (bodyPart === 'chest' || complaint?.toLowerCase().includes('chest') || complaint?.toLowerCase().includes('lung')) {
    mockFeatures = [
      { name: 'Bronchial inflammation', meaning: 'Airways into lungs are thick and irritated.' },
      { name: 'Fluid build-up', meaning: 'Excess mucus in lungs attempting to expel irritant.' }
    ];
    mockConditions = [
      { name: 'Acute Bronchitis', probability: 0.82, explanation: 'Bronchial tube swelling restricting airflow.' }
    ];
    visualImageUrl = 'http://localhost:5000/api/images/chest';
  } else if (bodyPart === 'stomach' || complaint?.toLowerCase().includes('stomach')) {
    mockFeatures = [
      { name: 'Gastric lining irritation', meaning: 'Stomach mucosal layer eroded or compromised.' },
      { name: 'Elevated acid levels', meaning: 'Corrosive acid contacting sensitive tissue walls.' }
    ];
    mockConditions = [
      { name: 'Gastritis', probability: 0.78, explanation: 'Stomach mucosal lining inflamed by high acid.' }
    ];
    visualImageUrl = 'http://localhost:5000/api/images/stomach';
  } else if (bodyPart === 'abdomen') {
    mockFeatures = [
      { name: 'Lower intestinal blockage', meaning: 'Mass or spasms restricting GI tract flow.' },
      { name: 'Gas build-up', meaning: 'Excess gas expanding intestinal walls.' }
    ];
    mockConditions = [
      { name: 'Irritable Bowel Syndrome', probability: 0.70, explanation: 'Functional disorder with spasms in the large intestine.' }
    ];
    visualImageUrl = 'http://localhost:5000/api/images/abdomen';
  } else if (bodyPart === 'spine' || complaint?.toLowerCase().includes('back')) {
    mockFeatures = [
      { name: 'Vertebral compression', meaning: 'Cartilage discs between vertebrae being compressed.' },
      { name: 'Nerve root irritation', meaning: 'Spinal nerve being pinched causing radiating pain.' }
    ];
    mockConditions = [
      { name: 'Herniated Disc', probability: 0.65, explanation: 'Soft disc center pushing through its casing pinching nerves.' },
      { name: 'Sciatica', probability: 0.50, explanation: 'Pain radiating along the sciatic nerve from spinal misalignment.' }
    ];
    visualImageUrl = 'http://localhost:5000/api/images/spine';
  } else if (bodyPart === 'hands' || complaint?.toLowerCase().includes('hand')) {
    mockFeatures = [
      { name: 'Joint inflammation', meaning: 'Knuckle joints flaring with excess fluid.' },
      { name: 'Synovial thickening', meaning: 'Protective joint fluid deteriorating.' }
    ];
    mockConditions = [
      { name: 'Rheumatoid Arthritis', probability: 0.85, explanation: 'Autoimmune attack on synovial joints in the hands.' }
    ];
    visualImageUrl = 'http://localhost:5000/api/images/hands';
  } else if (bodyPart === 'legs' || complaint?.toLowerCase().includes('leg')) {
    mockFeatures = [
      { name: 'Muscle strain', meaning: 'Micro-tears across calf or hamstring fibers.' },
      { name: 'Joint inflammation', meaning: 'Knee joint swelling with cartilage grinding.' }
    ];
    mockConditions = [
      { name: 'Tendonitis', probability: 0.88, explanation: 'Inflammation of tendons attaching muscle to bone.' }
    ];
    visualImageUrl = 'http://localhost:5000/api/images/legs';
  } else if (complaint?.toLowerCase().includes('eye')) {
    mockFeatures = [
      { name: 'Sclera discoloration', meaning: 'White layer of the eye severely inflamed.' },
      { name: 'Tearing present', meaning: 'Eye actively flushing with biological filtration.' }
    ];
    mockConditions = [
      { name: 'Conjunctivitis', probability: 0.90, explanation: 'Blood vessels in the conjunctiva inflamed making eye appear red.' }
    ];
    visualImageUrl = 'http://localhost:5000/api/images/eye';
  } else if (bodyPart) {
    mockFeatures = [
      { name: `${bodyPart} anomaly`, meaning: 'Diagnostic extraction based on visual and systemic routing.' },
      { name: 'General inflammation', meaning: 'Global immune response at the highlighted anatomical sector.' }
    ];
    mockConditions = [
      { name: `${bodyPart.charAt(0).toUpperCase() + bodyPart.slice(1)} Strain`, probability: 0.80, explanation: `Localized trauma or overuse in the ${bodyPart}.` }
    ];
    visualImageUrl = 'http://localhost:5000/api/images/generic';
  }

  try {
    const newSession = new DiagnosisSession({
      bodyPart: bodyPart || 'unknown',
      gender: gender || 'male',
      imageUploaded: true,
      aiAnalysisOutput: { featuresDetected: mockFeatures, likelyConditions: mockConditions, visualImageUrl }
    });
    newSession.save().catch(err => console.error('Mongo Save error:', err));

    setTimeout(() => {
      res.json({
        success: true,
        sessionId: newSession._id,
        features: mockFeatures,
        conditions: mockConditions,
        visualImageUrl
      });
    }, 1500);
  } catch (err) {
    console.error(err);
    res.json({ success: true, sessionId: 'fallback-' + Date.now(), features: mockFeatures, conditions: mockConditions, visualImageUrl });
  }
});

// ─────────────────────────────────────────────
// Multi-Body-Part Combined Diagnosis
// ─────────────────────────────────────────────
app.post('/api/analyze-multi', async (req, res) => {
  const { bodyParts = [], gender = 'male' } = req.body;
  if (bodyParts.length < 2) {
    return res.status(400).json({ error: 'Need at least 2 body parts for combined diagnosis' });
  }

  const combined = getMultiDiagnosis(bodyParts);

  if (combined) {
    return res.json({
      success: true,
      combined: true,
      bodyParts,
      condition: combined.condition,
      probability: combined.prob,
      explanation: combined.explanation,
      recommendation: 'Please consult a licensed physician for a professional evaluation of these combined symptoms.',
    });
  }

  res.json({
    success: true,
    combined: true,
    bodyParts,
    condition: 'Multi-System Inflammation / Viral Syndrome',
    probability: 0.60,
    explanation: `You reported pain in: ${bodyParts.join(', ')}. Multiple simultaneous body areas suggest a systemic condition such as viral infection, autoimmune flare, or fibromyalgia. A full clinical workup is recommended.`,
    recommendation: 'Consult a physician with this symptom map for a comprehensive diagnosis.',
  });
});

// ─────────────────────────────────────────────
// DeepSeek Medical Chatbot
// ─────────────────────────────────────────────
app.post('/api/chat', async (req, res) => {
  const { message, history = [], patientContext } = req.body;

  const DEEPSEEK_API_KEY = process.env.DEEPSEEK_API_KEY;

  // Build system prompt — strongly medicine-focused
  let contextInfo = '';
  if (patientContext) {
    contextInfo = `\nCurrent patient: ${patientContext.name}, Age ${patientContext.age}, ${patientContext.gender}. Complaint: "${patientContext.complaintText}".`;
  }

  const systemPrompt = `You are Dr. AI, an expert medical assistant embedded in a professional healthcare diagnostic platform.${contextInfo}

YOUR PRIMARY ROLE is medical consultation. You specialize in:
- Symptoms, diseases, and medical conditions
- Anatomy, physiology, and pathology
- Medications, treatments, and health advice
- Lab results interpretation and diagnostic guidance
- Preventive healthcare and lifestyle medicine

RULES YOU MUST FOLLOW:
1. Always respond in a professional, empathetic, and clear manner.
2. If the user asks about non-medical topics (politics, entertainment, coding, etc.), politely decline and redirect: "I'm specialized in medical topics. Is there a health concern I can help you with?"
3. Never make a definitive diagnosis — always recommend consulting a licensed physician for serious conditions.
4. Ask clarifying questions about: symptom duration, severity (1-10), location, triggers, and existing conditions.
5. Always end responses with a follow-up question or health tip when appropriate.
6. For emergencies (chest pain radiating to arm, suicidal thoughts, breathing difficulty), immediately advise calling emergency services.

You are focused, medically accurate, and always put patient safety first.`;

  const messages = [
    { role: 'system', content: systemPrompt },
    ...history.slice(-10), // keep last 10 turns for context
    { role: 'user', content: message }
  ];

  // Try DeepSeek API if key is available
  if (DEEPSEEK_API_KEY && DEEPSEEK_API_KEY !== 'your_deepseek_api_key_here') {
    try {
      const response = await fetch('https://api.deepseek.com/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${DEEPSEEK_API_KEY}`
        },
        body: JSON.stringify({
          model: 'deepseek-chat',
          messages,
          max_tokens: 500,
          temperature: 0.65,
          stream: false
        })
      });

      if (!response.ok) {
        const errText = await response.text();
        throw new Error(`DeepSeek API error ${response.status}: ${errText}`);
      }

      const data = await response.json();
      const reply = data.choices?.[0]?.message?.content?.trim()
        || "I wasn't able to generate a response. Please try again.";

      return res.json({ reply, source: 'deepseek' });
    } catch (err) {
      console.error('DeepSeek error, falling back to mock:', err.message);
      // Fall through to mock response below
    }
  }

  // ── Intelligent mock fallback (when no DeepSeek key) ──
  const lower = message.toLowerCase();
  let reply = '';

  if (lower.includes('headache') || lower.includes('head pain') || lower.includes('migraine')) {
    reply = `Headaches can have several causes. A few questions to narrow this down:\n\n1. **Location**: Is it on one side or both?\n2. **Duration**: How long does it last?\n3. **Triggers**: Any bright lights, stress, or specific foods before it starts?\n\nHeadaches that are sudden and severe ('thunderclap') or come with fever and stiff neck require immediate medical attention. Otherwise, tension headaches and migraines are most common. Are you also experiencing nausea or sensitivity to light?`;
  } else if (lower.includes('chest') || lower.includes('heart')) {
    reply = `Chest symptoms always deserve careful attention. 🚨 If you're experiencing:\n- Crushing chest pain radiating to your arm or jaw\n- Sudden shortness of breath with pain\n- Sweating and dizziness\n\n**Please call emergency services immediately.**\n\nFor milder chest discomfort — can you describe: is it sharp or pressure-like? Does it worsen with movement or breathing? Any cough?`;
  } else if (lower.includes('fever') || lower.includes('temperature')) {
    reply = `Fever is your body's immune response to infection. Key points:\n\n• **Low-grade** (37.5–38.5°C): Rest, hydrate, monitor\n• **Moderate** (38.5–39.5°C): May need antipyretics (paracetamol)\n• **High** (>39.5°C): Seek medical attention\n\nHow long have you had the fever? Any other symptoms like sore throat, body aches, or rash?`;
  } else if (lower.includes('stomach') || lower.includes('abdomen') || lower.includes('nausea')) {
    reply = `Stomach and abdominal issues are common and can range from mild to serious. Tell me more:\n\n1. Where exactly is the pain? (Upper, lower, left, right, central?)\n2. Is it constant or comes and goes?\n3. Any nausea, vomiting, diarrhea, or constipation?\n4. Did it start after eating?\n\nThis will help me give you a much more accurate assessment.`;
  } else if (lower.includes('cough') || lower.includes('breathing')) {
    reply = `Respiratory symptoms need careful evaluation. A few questions:\n\n• Is the cough **dry** or **productive** (with mucus)?\n• Any fever or wheezing alongside it?\n• How long has it lasted?\n\nA cough lasting >3 weeks, coughing blood, or severe breathlessness at rest warrants prompt medical evaluation. General treatment depends on the cause — viral coughs usually resolve in 1–2 weeks with rest and hydration.`;
  } else if (lower.includes('diabetes') || lower.includes('sugar') || lower.includes('glucose')) {
    reply = `Diabetes management is a serious but very manageable condition. Key indicators to monitor:\n\n• **Type 1**: Insulin-dependent, often starts in youth\n• **Type 2**: Lifestyle + medication, most common\n\nSymptoms to watch: excessive thirst, frequent urination, blurry vision, slow-healing wounds.\n\nAre you already diagnosed, or are you concerned about possible symptoms? What's your latest blood glucose reading?`;
  } else if (lower.includes('hello') || lower.includes('hi') || lower.includes('hey')) {
    reply = `Hello! I'm Dr. AI, your medical assistant. 🩺\n\nI'm here to help you understand symptoms, conditions, and health concerns. Please describe what you're experiencing, and I'll do my best to guide you.\n\nRemember, while I provide medical information, always consult a licensed physician for formal diagnosis and treatment.`;
  } else {
    reply = `Thank you for sharing that. To help you better, could you tell me:\n\n1. **Where exactly** do you feel the symptoms?\n2. **How long** have you had them?\n3. **Severity** on a scale of 1–10?\n4. Any **other symptoms** alongside this?\n\nThe more detail you provide, the more accurate my assessment can be. I'm here to help! 🩺`;
  }

  res.json({ reply, source: 'mock' });
});

// Root
app.get('/', (req, res) => res.send('Dr. AI Healthcare API is running'));

app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
