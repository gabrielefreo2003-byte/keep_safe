const dayInfo = document.getElementById("dayInfo");
const detailContent = document.getElementById("detailContent");

// Lista sintomi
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

// Salva dati
function saveData(data) {
  localStorage.setItem("dailySymptoms", JSON.stringify(data));
}

// Mostra sintomi del giorno selezionato
function showSymptoms() {
  if (!selectedDate) return;

  const data = loadData();
  if (!data[selectedDate]) data[selectedDate] = {};

  dayInfo.innerHTML = `<h2>Sintomi del ${selectedDate}</h2>`;

  SYMPTOMS.forEach(symptom => {
    if (!data[selectedDate][symptom.name]) {
      data[selectedDate][symptom.name] = {
        selected: false,
        intensity: 5,
        frequency: 3,
        notes: ""
      };
    }

    const label = document.createElement("label");

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.checked = data[selectedDate][symptom.name].selected;

    // Cambia stato sintomo
    checkbox.addEventListener("change", () => {
      data[selectedDate][symptom.name].selected = checkbox.checked;
      saveData(data);
      picker.draw(); // ridisegna il calendario per evidenziare i giorni
    });

    const span = document.createElement("span");
    span.textContent = " " + symptom.name;
    span.style.cursor = symptom.details ? "pointer" : "default";
    span.style.color = symptom.details ? "blue" : "black";

    // Evidenzia sintomo corrente
    if (symptom.name === currentSymptom) {
      span.classList.add("current-symptom");
    }

    // Mostra dettagli solo cliccando sul nome, non tocca checkbox
    if (symptom.details) {
      span.addEventListener("click", () => {
        currentSymptom = symptom.name;
        showDetails(symptom.name);
        showSymptoms(); // aggiorna evidenziazione
      });
    }

    label.appendChild(checkbox);
    label.appendChild(span);
    dayInfo.appendChild(label);
  });

  saveData(data);
}

// Mostra dettagli sintomo
function showDetails(symptomName) {
  if (!selectedDate) return;

  const data = loadData();
  const details = data[selectedDate][symptomName];

  currentSymptom = symptomName;

  detailContent.innerHTML = `
    <label>Intensità (0-10):
      <input type="number" id="intensity" min="0" max="10" value="${details.intensity}">
    </label>
    <label>Frequenza (1-5):
      <input type="number" id="frequency" min="1" max="5" value="${details.frequency}">
    </label>
    <label>Note:
      <input type="text" id="notes" value="${details.notes}">
    </label>
  `;

  document.getElementById("intensity").oninput = e => {
    details.intensity = +e.target.value;
    saveData(data);
  };
  document.getElementById("frequency").oninput = e => {
    details.frequency = +e.target.value;
    saveData(data);
  };
  document.getElementById("notes").oninput = e => {
    details.notes = e.target.value;
    saveData(data);
  };
}

// Inizializza Litepicker
const picker = new Litepicker({
  element: document.getElementById("calendar"),
  inlineMode: true,
  singleMode: true,

  setup: (picker) => {
    picker.on("selected", (date) => {
      selectedDate = date.format("DD-MM-YYYY");
      detailContent.textContent = "Seleziona un sintomo per vedere i dettagli";
      showSymptoms();

      // Se c'è un sintomo corrente, mostra i dettagli
      const data = loadData();
      if (currentSymptom && data[selectedDate][currentSymptom]) {
        showDetails(currentSymptom);
      }
    });
  },

  beforeShowDay: (date) => {
    const data = loadData();
    const day = date.format("DD-MM-YYYY");

    if (data[day] && Object.values(data[day]).some(s => s.selected)) {
      return { classes: "highlight-day" };
    }
    return {};
  }
});