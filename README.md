# 🩺 Dr. AI — Healthcare Assistant

<div align="center">

![Dr. AI Banner](https://img.shields.io/badge/Dr.%20AI-Healthcare%20Assistant-10b981?style=for-the-badge&logo=react&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-18+-339933?style=flat-square&logo=nodedotjs&logoColor=white)
![React](https://img.shields.io/badge/React-18-61DAFB?style=flat-square&logo=react&logoColor=black)
![MongoDB](https://img.shields.io/badge/MongoDB-6.0-47A248?style=flat-square&logo=mongodb&logoColor=white)
![Three.js](https://img.shields.io/badge/Three.js-3D-black?style=flat-square&logo=threedotjs&logoColor=white)

**An AI-powered medical diagnostic simulation with an interactive 3D human body model, multi-symptom analysis, and DeepSeek AI chatbot.**

</div>

---

## 📸 Screenshots

### Patient Intake Form
![Intake Form](screenshots/01_intake_form.png)

### Main Dashboard — 3D Body Model + Diagnosis Panel
![Dashboard](screenshots/02_dashboard.png)

### Body Part Click — Ripple Pulse + Diagnosis
![Body Click](screenshots/03_body_click.png)

### Multi-Point Symptom Tracking
![Multi Tracking](screenshots/04_multi_tracking.png)

### Dr. AI Medical Chatbot
![Chatbot](screenshots/05_chatbot.png)

---

## ✨ Features

- 🧍 **Interactive 3D Body Model** — Click any body part to get a visual diagnosis (Head, Chest, Stomach, Abdomen, Spine, Legs, Pelvic, Hands)
- 🔵 **Glass Sphere UI** — 3D model enclosed in a glowing holographic sphere with wireframe grid and particle ring
- 💥 **Ripple Pulse on Click** — Animated expanding rings appear at every clicked point
- 📍 **Multi-Point Tracking** — Mark multiple pain areas with unique colored persistent markers
- 🔬 **Combined Multi-Symptom Diagnosis** — Mark 2+ body parts → AI cross-analyzes symptoms → returns combined condition
- 🖼️ **Medical Image Reference** — Real anatomical images served from MongoDB for each body part (click to fullscreen)
- 🤖 **DeepSeek AI Chatbot** — Medical-focused AI assistant (refuses non-medical questions)
- 🎨 **Emerald Dark Theme** — Professional medical UI with green/teal palette

---

## 🏗️ Tech Stack

### Frontend
| Tech | Purpose |
|------|---------|
| React 18 + Vite | UI framework |
| Three.js + React Three Fiber | 3D body model rendering |
| @react-three/drei | OrbitControls, GLTF loader, Html overlay |
| Vanilla CSS | Custom emerald theme |

### Backend
| Tech | Purpose |
|------|---------|
| Node.js + Express | REST API server |
| MongoDB + Mongoose | Database for images & sessions |
| DeepSeek API | AI chatbot (`deepseek-chat` model) |
| dotenv | Environment variable management |
| cors | Cross-origin request handling |

---

## 🚀 Getting Started

### Prerequisites
- Node.js 18+
- MongoDB running locally (`mongod`)
- DeepSeek API key (from [platform.deepseek.com](https://platform.deepseek.com))

### 1. Clone the Repository
```bash
git clone https://github.com/Jsanjeevkrishna/DR-AI.git
cd DR-AI
```

### 2. Setup Backend
```bash
cd backend
npm install
```

Create `.env` file in `backend/`:
```env
MONGO_URI=mongodb://127.0.0.1:27017/drAi
PORT=5000
DEEPSEEK_API_KEY=your_deepseek_api_key_here
```

Seed the medical images database:
```bash
node forceSeed.js
```

Start the backend server:
```bash
node server.js
```
> Backend runs at `http://localhost:5000`

### 3. Setup Frontend
```bash
cd ../frontend
npm install
npm run dev
```
> Frontend runs at `http://localhost:5173`

### 4. Open the App
Visit **http://localhost:5173** in your browser.

---

## 📁 Project Structure

```
DR-AI/
├── backend/
│   ├── server.js              # Express API server + all routes
│   ├── forceSeed.js           # Seeds medical images into MongoDB
│   ├── seedImages.js          # Alternative seed script
│   ├── .env                   # Environment variables (not committed)
│   └── models/
│       ├── MedicalImage.js    # MongoDB schema for images
│       └── DiagnosisSession.js# MongoDB schema for sessions
│
└── frontend/
    ├── public/
    │   └── models/            # 3D GLB model files
    │       ├── male.glb
    │       └── female.glb
    └── src/
        ├── App.jsx            # Main app layout + state
        ├── App.css            # Layout styles
        ├── index.css          # Global emerald theme
        └── components/
            ├── HumanBodyMap.jsx       # 3D model + sphere + tracking
            ├── DrAIChatbot.jsx        # DeepSeek chatbot UI
            ├── VisualDiagnosisPanel.jsx# Diagnosis results + lightbox
            └── IntakeForm.jsx         # Patient intake form
```

---

## 🔌 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/images/:name` | Serve medical image from MongoDB |
| `POST` | `/api/analyze-image` | Single body-part diagnosis |
| `POST` | `/api/analyze-multi` | Multi-symptom combined diagnosis |
| `POST` | `/api/chat` | DeepSeek AI medical chatbot |

### Example — Multi Symptom Diagnosis
```bash
POST http://localhost:5000/api/analyze-multi
Content-Type: application/json

{
  "bodyParts": ["head", "chest"],
  "gender": "male"
}
```

**Response:**
```json
{
  "condition": "Hypertensive Crisis / Cardiac Event",
  "probability": 0.72,
  "explanation": "Simultaneous head and chest pain can indicate dangerously high blood pressure...",
  "recommendation": "Please consult a licensed physician..."
}
```

---

## 🧠 How the 3D Body Mapping Works

The body part detection uses **Bounding Box Normalization**:

1. When the 3D model loads, its full height is measured using `THREE.Box3`
2. When you click, the Y coordinate is normalized: `(clickY - modelBottom) / modelHeight`  
   → gives a value from `0` (feet) to `1` (head)
3. That value is matched against predefined zones:

```
0.85 – 1.00  →  Head
0.70 – 0.85  →  Chest
0.55 – 0.70  →  Stomach
0.42 – 0.55  →  Abdomen
0.30 – 0.42  →  Pelvic
0.00 – 0.30  →  Legs
```

---

## 🤖 DeepSeek Chatbot Configuration

The chatbot uses a **medical system prompt** that:
- Restricts responses to health and medical topics only
- Asks clarifying questions (duration, severity 1-10, location)
- Alerts for emergencies (chest + arm pain → call emergency services)
- Maintains last 10 messages of conversation history

**To enable real DeepSeek AI:**
1. Sign up at [platform.deepseek.com](https://platform.deepseek.com)
2. Add credits to your account
3. Set `DEEPSEEK_API_KEY=sk-xxx` in `backend/.env`

> Without a key, the chatbot uses intelligent mock responses for common symptoms.

---

## ⚠️ Disclaimer

> Dr. AI is a **simulation/prototype** for educational and portfolio purposes only.  
> It is **NOT** a real medical device and should **NOT** be used for actual medical diagnosis.  
> Always consult a licensed physician for real medical advice.

---

## 👨‍💻 Author

**Sanjeev Krishna J**  
GitHub: [@Jsanjeevkrishna](https://github.com/Jsanjeevkrishna)

---

## 📄 License

MIT License — free to use, modify, and distribute.
