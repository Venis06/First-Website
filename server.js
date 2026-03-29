const express = require("express");
const cors = require("cors");
const bodyParser = require("body-parser");
const XLSX = require("xlsx");
const fs = require("fs");

const app = express();
const PORT = 7000;
const FILE = "./patienten.xlsx";

app.use(cors());
app.use(bodyParser.json());

// Hilfsfunktion: Daten einlesen
function readPatients() {
  if (!fs.existsSync(FILE)) {
    const wb = XLSX.utils.book_new();
    const ws = XLSX.utils.json_to_sheet([]);
    XLSX.utils.book_append_sheet(wb, ws, "Patienten");
    XLSX.writeFile(wb, FILE);
  }
  const wb = XLSX.readFile(FILE);
  const ws = wb.Sheets["Patienten"];
  return XLSX.utils.sheet_to_json(ws);
}

// Hilfsfunktion: Daten speichern
function writePatients(data) {
  const wb = XLSX.utils.book_new();
  const ws = XLSX.utils.json_to_sheet(data);
  XLSX.utils.book_append_sheet(wb, ws, "Patienten");
  XLSX.writeFile(wb, FILE);
}

// ➕ Neuer Patient
app.post("/api/patienten", (req, res) => {
  const data = readPatients();
  const newId = data.length ? data[data.length - 1].id + 1 : 1;
  const newPatient = { id: newId, createdAt: new Date().toISOString(), ...req.body };
  data.push(newPatient);
  writePatients(data);
  res.status(201).json(newPatient);
});

// 📄 Patienten abrufen
app.get("/api/patienten", (req, res) => {
  let data = readPatients();
  const { search, minAlter, maxAlter, startDate, endDate } = req.query;

  if (search) {
    data = data.filter(p =>
      (p.vorname || "").toLowerCase().includes(search.toLowerCase()) ||
      (p.nachname || "").toLowerCase().includes(search.toLowerCase()) ||
      (p.therapie || "").toLowerCase().includes(search.toLowerCase()) ||
      (p.notizen || "").toLowerCase().includes(search.toLowerCase())
    );
  }
  if (minAlter) data = data.filter(p => parseInt(p.alter) >= parseInt(minAlter));
  if (maxAlter) data = data.filter(p => parseInt(p.alter) <= parseInt(maxAlter));
  if (startDate) data = data.filter(p => new Date(p.createdAt) >= new Date(startDate));
  if (endDate) data = data.filter(p => new Date(p.createdAt) <= new Date(endDate));

  res.json(data);
});

// ✏️ Patient bearbeiten
app.put("/api/patienten/:id", (req, res) => {
  let data = readPatients();
  const index = data.findIndex(p => p.id == req.params.id);
  if (index === -1) return res.status(404).json({ error: "Nicht gefunden" });
  data[index] = { ...data[index], ...req.body };
  writePatients(data);
  res.json(data[index]);
});

// ❌ Patient löschen
app.delete("/api/patienten/:id", (req, res) => {
  let data = readPatients();
  data = data.filter(p => p.id != req.params.id);
  writePatients(data);
  res.json({ deleted: true });
});

const server = app.listen(PORT, () => {
  console.log(`🚀 Server läuft auf http://localhost:${PORT}`);
});

server.on("error", (err) => {
  if (err.code === "EADDRINUSE") {
    console.log(`⚠️ Port ${PORT} belegt, versuche Port ${PORT + 1}...`);
    app.listen(PORT + 1, () => {
      console.log(`🚀 Server läuft jetzt auf http://localhost:${PORT + 1}`);
    });
  } else {
    console.error(err);
  }
});
