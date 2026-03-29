const API_URL = "http://localhost:7001/api/patienten"; // Port anpassen falls nötig

// Robust: akzeptiert Schlüssel ODER Klartext, erzeugt Container notfalls automatisch
function showToast(messageOrKey) {
  const dict = (typeof translations !== "undefined" && translations[currentLang]) || {};
  const msg = dict[messageOrKey] || messageOrKey; // "saved" -> übersetzt, sonst roher Text

  let el = document.getElementById("toast");
  if (!el) {
    el = document.createElement("div");
    el.id = "toast";
    el.className = "toast";
    document.body.appendChild(el);
  }

  el.textContent = msg;
  el.classList.add("show");
  clearTimeout(el._hideTimer);
  el._hideTimer = setTimeout(() => el.classList.remove("show"), 3000);
}
function updateLanguage() {
  const t = translations[currentLang];

  // 🔹 Titel vom Formular
  document.getElementById("formTitle").textContent = t.formTitle;

  // 🔹 Labels vom Formular
  document.querySelector("label[for='vorname']").textContent = t.firstName + ":";
  document.querySelector("label[for='nachname']").textContent = t.lastName + ":";
  document.querySelector("label[for='alter']").textContent = t.age + ":";
  document.querySelector("label[for='therapie']").textContent = t.therapy + ":";
  document.querySelector("label[for='notizen']").textContent = t.notes + ":";

  // 🔹 Button im Formular
  document.querySelector("#patientForm button").textContent = t.save;

  // 🔹 Titel Patientenliste (rechts)
  document.querySelector("h2").textContent = t.listTitle;

  // 🔹 Filter & Sort
  document.querySelector(".filter-toggle").textContent = t.filter;
  document.querySelector("label[for='sortSelect']").textContent = t.sort;

  const sortSelect = document.getElementById("sortSelect");
  sortSelect.options[0].text = t.newest;
  sortSelect.options[1].text = t.oldest;

  // 🔹 Tabellenkopf Patientenliste
  document.querySelector("#patientTable thead tr").innerHTML = `
    <th>${t.firstName}</th>
    <th>${t.lastName}</th>
    <th>${t.age}</th>
    <th>${t.therapy}</th>
    <th>${t.notes}</th>
    <th>${t.actions}</th>
  `;
}



// Optional: hilft, JS-Fehler sofort zu sehen
window.addEventListener("error", (e) => {
  console.error("JS-Fehler:", e.message);
});

// 🌐 Sprachwörterbuch
const translations = {
  de: {
    title: "👨‍⚕️ Patientenverwaltung",
    firstName: "Vorname",
    lastName: "Nachname",
    age: "Alter",
    therapy: "Therapie",
    notes: "Notizen",
    save: "➕ Speichern",
    listTitle: "📄 Patientenliste",
    filter: "⚙️ Filter",
    sort: "Sortieren:",
    newest: "Neueste zuerst",
    oldest: "Älteste zuerst",
    actions: "Aktionen",
    saved: "✅ Patient gespeichert!",
    deleted: "🗑️ Patient gelöscht!",
    updated: "✏️ Patient aktualisiert!"
  },
  en: {
    title: "👨‍⚕️ Patient Management",
    firstName: "First Name",
    lastName: "Last Name",
    age: "Age",
    therapy: "Therapy",
    notes: "Notes",
    save: "➕ Save",
    listTitle: "📄 Patient List",
    filter: "⚙️ Filter",
    sort: "Sort:",
    newest: "Newest first",
    oldest: "Oldest first",
    actions: "Actions",
    saved: "✅ Patient saved!",
    deleted: "🗑️ Patient deleted!",
    updated: "✏️ Patient updated!"
  }
};
// 🔔 Toast anzeigen
function showToast(key) {
  const toast = document.getElementById("toast");
  toast.textContent = translations[currentLang][key]; // Sprache
  toast.classList.add("show");
  setTimeout(() => toast.classList.remove("show"), 3000);
}


let currentLang = "de"; // Standardsprache

// Toggle Filter
function toggleFilters() {
  const filters = document.getElementById("filterOptions");
  filters.style.display = filters.style.display === "block" ? "none" : "block";
}

// Patienten laden
async function loadPatients() {
  const params = new URLSearchParams();
  if (document.getElementById("search").value) params.append("search", document.getElementById("search").value);
  if (document.getElementById("minAlter").value) params.append("minAlter", document.getElementById("minAlter").value);
  if (document.getElementById("maxAlter").value) params.append("maxAlter", document.getElementById("maxAlter").value);
  if (document.getElementById("startDate").value) params.append("startDate", document.getElementById("startDate").value);
  if (document.getElementById("endDate").value) params.append("endDate", document.getElementById("endDate").value);

  const res = await fetch(`${API_URL}?${params.toString()}`);
  let data = await res.json();

  // Sortieren
  const sortValue = document.getElementById("sortSelect").value;
  data.sort((a, b) => {
    const dateA = new Date(a.createdAt);
    const dateB = new Date(b.createdAt);
    return sortValue === "asc" ? dateA - dateB : dateB - dateA;
  });

  const tbody = document.querySelector("#patientTable tbody");
  tbody.innerHTML = "";
  data.forEach(p => {
    tbody.innerHTML += `
      <tr>
        <td>${p.vorname}</td>
        <td>${p.nachname}</td>
        <td>${p.alter}</td>
        <td>${p.therapie}</td>
        <td>${p.notizen || ""}</td>
        <td>
          <button onclick="editPatient(${p.id})">✏️</button>
          <button onclick="deletePatient(${p.id})">🗑️</button>
        </td>
      </tr>
    `;
  });
}

// Formular absenden
document.getElementById("patientForm")?.addEventListener("submit", async (e) => {
  e.preventDefault();
  const data = {
    vorname: document.getElementById("vorname").value,
    nachname: document.getElementById("nachname").value,
    alter: document.getElementById("alter").value,
    therapie: document.getElementById("therapie").value,
    notizen: document.getElementById("notizen").value,
  };

  await fetch(API_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data)
  });

  e.target.reset();
  loadPatients();
});

document.getElementById("filterBtn")?.addEventListener("click", loadPatients);
document.getElementById("sortSelect")?.addEventListener("change", loadPatients);

// Patient löschen
async function deletePatient(id) {
  if (confirm("Wirklich löschen?")) {
    await fetch(`${API_URL}/${id}`, { method: "DELETE" });
    loadPatients();
  }
}

// Patient bearbeiten
async function editPatient(id) {
  const vorname = prompt("Neuer Vorname:");
  const nachname = prompt("Neuer Nachname:");
  const alter = prompt("Neues Alter:");
  const therapie = prompt("Neue Therapie:");
  const notizen = prompt("Neue Notizen:");

  await fetch(`${API_URL}/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ vorname, nachname, alter, therapie, notizen })
  });
  loadPatients();
}
function updateLanguage() {
  const t = translations[currentLang];

  document.querySelector("h1").textContent = t.title;
  document.querySelector("h2").textContent = t.listTitle;

  document.querySelector("label[for='vorname']").textContent = t.firstName + ":";
  document.querySelector("label[for='nachname']").textContent = t.lastName + ":";
  document.querySelector("label[for='alter']").textContent = t.age + ":";
  document.querySelector("label[for='therapie']").textContent = t.therapy + ":";
  document.querySelector("label[for='notizen']").textContent = t.notes + ":";

  document.querySelector("#patientForm button").textContent = t.save;
  document.querySelector(".filter-toggle").textContent = t.filter;
  document.querySelector("label[for='sortSelect']").textContent = t.sort;

  const sortSelect = document.getElementById("sortSelect");
  sortSelect.options[0].text = t.newest;
  sortSelect.options[1].text = t.oldest;

  // Tabellenkopf neu setzen
  document.querySelector("#patientTable thead tr").innerHTML = `
    <th>${t.firstName}</th>
    <th>${t.lastName}</th>
    <th>${t.age}</th>
    <th>${t.therapy}</th>
    <th>${t.notes}</th>
    <th>${t.actions}</th>
  `;
}

// Event für Dropdown
document.getElementById("langSelect")?.addEventListener("change", (e) => {
  currentLang = e.target.value;
  updateLanguage();
  loadPatients();
});

// Initial laden
loadPatients();
// 🔔 Toast anzeigen
function showToast(message) {
  const toast = document.getElementById("toast");
  toast.textContent = message;
  toast.classList.add("show");

  setTimeout(() => {
    toast.classList.remove("show");
  }, 3000); // verschwindet nach 3 Sekunden
}
