// backend/server.js

console.log("🚀 Starting SymptoGuide backend...");

require("dotenv").config();
const express = require("express");
const cors = require("cors");

const app = express();

// Allow calls from file:// and localhost
app.use(
  cors({
    origin: "*",
    methods: ["GET", "POST", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"]
  })
);

app.use(express.json());

// ---------- Knowledge base ----------

const CONDITIONS = [
  {
    name: "Viral fever / flu‑like illness",
    keywords: [
      "fever",
      "high fever",
      "temperature",
      "chills",
      "shivering",
      "body pain",
      "body ache",
      "joint pain",
      "muscle pain",
      "headache",
      "fatigue",
      "tired",
      "weakness",
      "sore throat",
      "cough"
    ],
    info: "Flu‑like viral illnesses commonly cause fever, body pain, chills and fatigue.",
    remedies: [
      "Rest in a cool, comfortable room.",
      "Drink plenty of water and oral fluids (like ORS, soups, herbal tea).",
      "Paracetamol is commonly used as an over‑the‑counter medicine for fever or mild body pain."
    ]
  },
  {
    name: "Common cold / upper respiratory infection",
    keywords: [
      "runny nose",
      "blocked nose",
      "stuffy nose",
      "sneezing",
      "sore throat",
      "scratchy throat",
      "mild fever",
      "cough",
      "congestion",
      "post nasal drip"
    ],
    info: "Colds often cause runny or blocked nose, sneezing, sore throat and mild fever.",
    remedies: [
      "Sip warm fluids such as soup or herbal tea.",
      "Use salt‑water gargles for throat discomfort.",
      "Inhale steam or use saline nasal sprays for congestion."
    ]
  },
  {
    name: "Migraine / severe headache",
    keywords: [
      "migraine",
      "headache",
      "throbbing",
      "pulsating",
      "one sided",
      "one side",
      "light sensitivity",
      "sensitivity to light",
      "sound sensitivity",
      "nausea",
      "vomiting",
      "aura"
    ],
    info: "Migraines are headaches that can be throbbing, one‑sided and linked to nausea or light sensitivity.",
    remedies: [
      "Rest in a quiet, dark room away from screens.",
      "Apply a cold or warm compress to the head or neck.",
      "Identify and avoid personal triggers such as lack of sleep or certain foods."
    ]
  },
  {
    name: "Gastritis / indigestion / acidity",
    keywords: [
      "stomach pain",
      "tummy ache",
      "abdominal pain",
      "upper abdomen",
      "burning",
      "acidity",
      "heartburn",
      "gas",
      "bloating",
      "indigestion",
      "nausea",
      "burping"
    ],
    info: "Gastritis or indigestion often causes upper abdominal burning, bloating and discomfort after food.",
    remedies: [
      "Eat small, light meals; avoid very spicy, oily or acidic foods.",
      "Avoid lying down immediately after eating.",
      "Drink water in small, frequent sips instead of large quantities at once."
    ]
  },
  {
    name: "Possible respiratory infection / bronchitis",
    keywords: [
      "cough",
      "dry cough",
      "wet cough",
      "phlegm",
      "mucus",
      "sputum",
      "chest congestion",
      "wheezing",
      "tight chest",
      "shortness of breath",
      "breathless"
    ],
    info: "Respiratory infections can cause cough, phlegm, chest congestion and sometimes breathlessness.",
    remedies: [
      "Avoid smoking and dusty or polluted environments.",
      "Sip warm fluids and consider honey in warm water for throat comfort (if not allergic).",
      "Use an extra pillow to keep your upper body slightly raised while resting."
    ]
  },
  {
    name: "General weakness / fatigue",
    keywords: [
      "weakness",
      "fatigue",
      "tired all the time",
      "exhausted",
      "low energy",
      "no energy",
      "sleepy",
      "drowsy",
      "burnout"
    ],
    info: "General fatigue can be related to lifestyle, sleep, infections or other illnesses.",
    remedies: [
      "Ensure regular sleep schedule and balanced meals.",
      "Take short breaks from screens and heavy mental work.",
      "Do light movement or stretching if tolerated to avoid deconditioning."
    ]
  },
  {
    name: "Possible allergy / hypersensitivity",
    keywords: [
      "itchy skin",
      "rash",
      "rashes",
      "hives",
      "swelling",
      "puffy eyes",
      "watery eyes",
      "sneezing after dust",
      "allergy",
      "itchy throat"
    ],
    info: "Allergic reactions often cause itching, rashes, sneezing or watery eyes after exposure to triggers.",
    remedies: [
      "Avoid known or suspected triggers such as dust, pollen or certain foods.",
      "Take a cool shower or apply cool compresses on itchy areas.",
      "Wear loose, breathable clothing to reduce skin irritation."
    ]
  },
  {
    name: "Stress / anxiety‑related symptoms",
    keywords: [
      "anxious",
      "anxiety",
      "palpitations",
      "heart racing",
      "cannot sleep",
      "insomnia",
      "restless",
      "tight chest when stressed",
      "panic",
      "shaking",
      "tremor"
    ],
    info: "Stress or anxiety can cause palpitations, restlessness, sleep problems and chest tightness.",
    remedies: [
      "Practice slow deep‑breathing or simple relaxation exercises.",
      "Limit caffeine and energy drinks, especially in the evening.",
      "Talk to a trusted person or professional if stress feels overwhelming."
    ]
  }
];

const RED_FLAGS = [
  "chest pain",
  "shortness of breath",
  "difficulty breathing",
  "severe headache",
  "sudden loss of vision",
  "confusion",
  "unconscious",
  "blue lips",
  "severe abdominal pain",
  "vomiting blood",
  "blood in stool",
  "weakness on one side"
];

// ---------- Analysis helper ----------

function analyzeText(text) {
  const input = text.toLowerCase();
  const results = [];

  CONDITIONS.forEach((cond) => {
    let score = 0;

    cond.keywords.forEach((kw) => {
      const k = kw.toLowerCase();

      if (input.includes(k)) {
        score += 3; // strong phrase match
      } else {
        const parts = k.split(" ");
        if (parts.length > 1) {
          const allParts = parts.every((p) => input.includes(p));
          if (allParts) score += 1;
        }
      }
    });

    if (score > 0) {
      let confidence = "Low match";
      if (score >= 9) confidence = "High match";
      else if (score >= 4) confidence = "Medium match";

      results.push({
        name: cond.name,
        score,
        confidence,
        info: cond.info,
        remedies: cond.remedies
      });
    }
  });

  results.sort((a, b) => b.score - a.score);

  const redFlags = RED_FLAGS.filter((rf) => input.includes(rf.toLowerCase()));

  let note = null;
  if (results.length === 0) {
    note =
      "Your description does not strongly match the limited set of condition groups in this educational demo. " +
      "Symptoms can have many possible causes. Please consider consulting a doctor for proper evaluation.";
  }

  return { conditions: results, redFlags, note };
}

// ---------- Routes ----------

app.get("/api/health", (req, res) => {
  res.json({ status: "ok", message: "SymptoGuide backend running" });
});

app.post("/api/analyze", (req, res) => {
  const { text } = req.body || {};
  if (!text || !text.trim()) {
    return res.status(400).json({ message: "Symptom description is required." });
  }

  const result = analyzeText(text);
  res.json(result);
});

// ---------- Start server ----------

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`✅ Backend listening at http://localhost:${PORT}`);
  console.log(`🔎 Test health: http://localhost:${PORT}/api/health`);
});
