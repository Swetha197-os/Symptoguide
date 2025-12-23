# SymptoGuide – Free‑Text Symptom Interpreter

SymptoGuide is a full‑stack web app that turns natural‑language symptom descriptions into broad, non‑diagnostic condition groups with confidence tags, self‑care tips, and red‑flag warnings.

> ⚠️ Educational project only. Not for real medical diagnosis or treatment.

## Features

- Type symptoms in plain English (no checkboxes or forms).
- Rule‑based matching to condition groups with **High / Medium / Low** match badges.
- Condition‑specific guidance sections with safe, general wellness tips.
- Red‑flag detection for phrases like “chest pain” or “shortness of breath”.
- Dark glassmorphism UI with 🩺 logo and author credit.
- Recent checks stored in **LocalStorage** so history survives refresh.

## Tech Stack

- Frontend: HTML, CSS, Vanilla JavaScript  
- Backend: Node.js, Express  
- Data: In‑memory rules (`CONDITIONS` with keywords, info, remedies)  
- Storage: Browser LocalStorage (no server‑side health data)

## Run locally

### Backend

cd C:\Symptoguide\backend
npm install
node server.js


Backend: `http://localhost:5000` (test: `/api/health`).

### Frontend

cd C:\Symptoguide\frontend
python -m http.server 5500

Open `frontend/index.html` in your browser  
(or use the Live Server extension in VS Code).

Then type a symptom description (for example  
“high fever, body pain and chills since yesterday”) and click **Analyze Symptoms**.

## Safety

This app is for learning and portfolio use only.  
Always consult a qualified doctor for medical advice.

## Website :
http://localhost:5500

## Author

Built by **Swetha.R** – creator of SymptoGuide.
