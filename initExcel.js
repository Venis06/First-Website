const XLSX = require("xlsx");

// Neue Arbeitsmappe
const wb = XLSX.utils.book_new();

// Erste Zeile mit Überschriften
const data = [
  { id: 1, vorname: "Max", nachname: "Müller", alter: 45, therapie: "Physiotherapie", notizen: "Test", createdAt: new Date().toISOString() }
];

// Tabelle erstellen
const ws = XLSX.utils.json_to_sheet(data);

// Tabelle anhängen
XLSX.utils.book_append_sheet(wb, ws, "Patienten");

// Datei speichern
XLSX.writeFile(wb, "patienten.xlsx");

console.log("✅ patienten.xlsx erstellt!");
