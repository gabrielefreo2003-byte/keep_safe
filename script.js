const dayInfo = document.getElementById("dayInfo");
const detailContent = document.getElementById("detailContent");

// Sintomi e quali hanno dettagli
const SYMPTOMS = [
  { name: "Alterazioni cutanee", details: false },
  { name: "Angina / Compressione del petto", details: true },
  { name: "Ansia", details: true },
  { name: "Astenia", details: false },
  { name: "Stanchezza", details: false },
  { name: "Diarrea", details: true },
  { name: "Febbre", details: false },
  { name: "Mal di gola", details: false },
  { name: "Mal di schiena", details: false },
  { name: "Nausea", details: true },
  { name: "Reflusso", details: true },
  { name: "Sensazione di ripienezza precoce", details: false },
  { name: "Stipsi", details: false },
  { name: "Tosse / Problemi respiratori", details: true },
  { name: "Vertigini", details: true },
  { name: "Vomito", details: true }
];

let selectedDate = "";
let currentSymptom = "";

// Carica dati da localStorage
function loadData() {
  return JSON.parse(localStorage.getItem("dailySymptoms")) || {};
}

// Salva dati su localStorage
function saveData(data) {
  localStorage.setItem("dailySymptoms", JSON.stringify(data));
}

// Mostra i sintomi del giorno selezionato
function showSymptoms() {
  if (!selectedDate) return;

  const data = loadData();
  if (!data[selectedDate]) data[selectedDate] = {};

  dayInfo.innerHTML = `<h2>Sintomi del ${selectedDate}</h2>`;
}

SYMPTOMS.forEach(symptom => {
  if (!data[selectedDate][symptom.name]) {
    data[selectedDate][symptom.name] = { selected: false };
  }

  const label = document.createElement("label");
  const checkbox = document.createElement("input");
  checkbox.type = "checkbox";
  checkbox.checked = data[selectedDate][symptom.name].selected;

  checkbox.addEventListener("change", () => {
    const d = loadData();
    d[selectedDate][symptom.name].selected = checkbox.checked;
    saveData(d);
  });

  label.appendChild(checkbox);

  const span = document.createElement("span");
  span.textContent = symptom.name;
  span.style.cursor = symptom.details ? "pointer" : "default";
  span.style.color = symptom.details ? "blue" : "black";

  if (symptom.name === currentSymptom) {
    span.style.fontWeight = "bold";
    span.style.textDecoration = "underline";
  }

  if (symptom.details) {
    span.addEventListener("click", () => {
      currentSymptom = symptom.name;
      showSymptoms();
      showDetails(symptom.name);
    });
  }

  label.appendChild(span);
  dayInfo.appendChild(label);
  dayInfo.appendChild(document.createElement("br"));
}); // ← chiusura corretta di forEach

// Mostra pannello dettagli per un sintomo specifico
function showDetails(symptomName) {
  if (!selectedDate) return;

  const data = loadData();
  if (!data[selectedDate][symptomName]) data[selectedDate][symptomName] = { selected: false };

  currentSymptom = symptomName;
  const details = data[selectedDate][symptomName];

  detailContent.innerHTML = `
    <label>Intensità (0-10): <input type="number" id="intensity" min="0" max="10" value="${details.intensity || 5}"></label><br>
    <label>Frequenza (1-5): <input type="number" id="frequency" min="1" max="5" value="${details.frequency || 3}"></label><br>
    <label>Note: <input type="text" id="notes" value="${details.notes || ''}"></label>
  `;

  document.getElementById("intensity").addEventListener("change", e => {
    details.intensity = parseInt(e.target.value);
    saveData(data);
  });
  document.getElementById("frequency").addEventListener("change", e => {
    details.frequency = parseInt(e.target.value);
    saveData(data);
  });
  document.getElementById("notes").addEventListener("input", e => {
    details.notes = e.target.value;
    saveData(data);
  });
}

let picker;

function initCalendar() {
  picker = new Litepicker({
    element: document.getElementById('calendar'),
    singleMode: true,

    setup: (picker) => {
      picker.on('selected', (date1) => {
        selectedDate = date1.format('YYYY-MM-DD');
        showSymptoms();
        currentSymptom = ""; 
        detailContent.textContent = "Seleziona un sintomo per vedere i dettagli";
      });
    },

    beforeShowDay: (date) => {
      const data = loadData();
      const day = date.format('YYYY-MM-DD');

      if (
        data[day] &&
        Object.values(data[day]).some(s => s.selected)
      ) {
        return { classes: 'highlight-day' };
      }
      return {};
    }
  });
}

// inizializzazione
initCalendar();