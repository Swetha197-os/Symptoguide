// frontend/app.js

const API_URL = "http://localhost:5000/api";
const STORAGE_KEY = "symptoguide_checks_v1";

let recentChecks = [];

// Load history on startup
document.addEventListener("DOMContentLoaded", () => {
  loadHistoryFromStorage();
  renderHistory();

  const analyzeBtn = document.getElementById("analyzeBtn");
  analyzeBtn.addEventListener("click", handleAnalyze);

  const textarea = document.getElementById("symptomInput");
  textarea.addEventListener("keydown", (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
      handleAnalyze();
    }
  });
});

async function handleAnalyze() {
  const inputEl = document.getElementById("symptomInput");
  const text = inputEl.value.trim();
  if (!text) {
    alert("Please describe your symptoms first.");
    return;
  }

  const btn = document.getElementById("analyzeBtn");
  btn.disabled = true;
  btn.textContent = "Analyzing…";

  try {
    const res = await fetch(`${API_URL}/analyze`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text })
    });

    const data = await res.json();
    if (!res.ok) {
      alert(data.message || "Something went wrong.");
      return;
    }

    showResults(text, data);
  } catch (err) {
    console.error(err);
    alert("Could not reach the backend. Make sure `node server.js` is running on port 5000.");
  } finally {
    btn.disabled = false;
    btn.textContent = "🔍 Analyze Symptoms";
  }
}

function showResults(inputText, { conditions, redFlags, note }) {
  const resultsSection = document.getElementById("results");
  resultsSection.classList.remove("hidden");

  // Conditions
  const condBox = document.getElementById("conditions");
  if (!conditions || conditions.length === 0) {
    condBox.innerHTML =
      "<p>No strong matches found with this demo’s limited condition groups.</p>";
  } else {
    condBox.innerHTML = conditions
      .map((c) => {
        let cls = "badge-low";
        if (c.confidence === "High match") cls = "badge-high";
        else if (c.confidence === "Medium match") cls = "badge-medium";

        return `
          <div class="condition-row">
            <span class="condition-name">${c.name}</span>
            <span class="badge ${cls}">${c.confidence}</span>
          </div>
        `;
      })
      .join("");
  }

  // Guidance
  const guidanceBox = document.getElementById("guidance");

  if (conditions && conditions.length > 0) {
    const topTwo = conditions.slice(0, 2);

    const sections = topTwo
      .map((c) => {
        const tips = (c.remedies || []).map((r) => `<li>${r}</li>`).join("");
        return `
          <div class="guidance-block">
            <p class="guidance-title">${c.name}</p>
            ${c.info ? `<p class="guidance-info">${c.info}</p>` : ""}
            <ul>${tips}</ul>
          </div>
        `;
      })
      .join("");

    guidanceBox.innerHTML = `
      ${sections}
      <p class="note">
        These are general self‑care ideas for learning purposes, not a prescription. 
        Medicines like paracetamol should always be used according to the label and your doctor's advice.
      </p>
    `;
  } else {
    guidanceBox.innerHTML = `
      <p>Focus on rest, hydration, and monitoring your symptoms.</p>
      <p class="note">
        Because your description did not strongly match the built‑in condition groups, 
        it is safer to talk directly to a doctor or nurse for specific advice.
      </p>
    `;
  }

  if (note) {
    guidanceBox.innerHTML += `<p class="note">${note}</p>`;
  }

  // Safety
  const safetyBox = document.getElementById("safety");
  if (redFlags && redFlags.length > 0) {
    safetyBox.innerHTML = `
      <p><strong>🚨 Red‑flag symptoms detected:</strong></p>
      <ul>
        ${redFlags
          .map(
            (rf) =>
              `<li><span class="red-flag">${rf}</span> can be serious. Please seek urgent medical help.</li>`
          )
          .join("")}
      </ul>
    `;
  } else {
    safetyBox.innerHTML =
      "<p>If symptoms persist, worsen, or you feel very unwell, please consult a doctor.</p>";
  }

  addToHistory(inputText, conditions);
  saveHistoryToStorage();
  renderHistory();
}

function addToHistory(inputText, conditions) {
  const top =
    conditions && conditions.length
      ? {
          name: conditions[0].name,
          confidence: conditions[0].confidence
        }
      : { name: "No strong match", confidence: "Low match" };

  recentChecks.unshift({
    text: inputText,
    topCondition: top.name,
    confidence: top.confidence,
    time: new Date().toLocaleString()
  });

  recentChecks = recentChecks.slice(0, 10);
}

function renderHistory() {
  const historyBox = document.getElementById("history");
  if (!historyBox) return;

  if (!recentChecks.length) {
    historyBox.innerHTML =
      '<p class="history-empty">No checks yet. Your last few analyses will appear here.</p>';
    return;
  }

  historyBox.innerHTML = recentChecks
    .map((item) => {
      const confClass =
        item.confidence === "High match"
          ? "badge-high"
          : item.confidence === "Medium match"
          ? "badge-medium"
          : "badge-low";

      return `
        <div class="history-item">
          <div class="history-main">“${item.text}”</div>
          <div class="history-meta">
            <span>${item.topCondition}</span>
            <span class="badge ${confClass}">${item.confidence}</span>
            <span>${item.time}</span>
          </div>
        </div>
      `;
    })
    .join("");
}

// localStorage helpers
function loadHistoryFromStorage() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      recentChecks = [];
      return;
    }
    const parsed = JSON.parse(raw);
    recentChecks = Array.isArray(parsed) ? parsed : [];
  } catch {
    recentChecks = [];
  }
}

function saveHistoryToStorage() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(recentChecks));
  } catch {
    // ignore
  }
}
