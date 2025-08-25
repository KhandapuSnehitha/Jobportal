const express = require("express");
const sqlite3 = require("sqlite3").verbose();
const cors = require("cors");

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());

const db = new sqlite3.Database("./jobs.db", (err) => {
  if (err) {
    console.error("❌ Error connecting to database:", err.message);
  } else {
    console.log("✅ Connected to SQLite database.");
  }
});

db.run(
  `CREATE TABLE IF NOT EXISTS jobs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT,
    description TEXT,
    location TEXT
  )`
);

app.get("/api/jobs", (req, res) => {
  db.all("SELECT * FROM jobs", [], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});

app.post("/api/jobs", (req, res) => {
  const { title, description, location } = req.body;
  if (!title || !description || !location) {
    return res.status(400).json({ error: "All fields required" });
  }
  db.run(
    "INSERT INTO jobs (title, description, location) VALUES (?, ?, ?)",
    [title, description, location],
    function (err) {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ message: "Job added successfully", id: this.lastID });
    }
  );
});

app.put("/api/jobs/:id", (req, res) => {
  const { title, description, location } = req.body;
  db.run(
    "UPDATE jobs SET title=?, description=?, location=? WHERE id=?",
    [title, description, location, req.params.id],
    function (err) {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ message: "Job updated successfully" });
    }
  );
});

app.delete("/api/jobs/:id", (req, res) => {
  db.run("DELETE FROM jobs WHERE id=?", req.params.id, function (err) {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ message: "Job deleted successfully" });
  });
});

app.listen(PORT, () => {
  console.log(`🚀 Server running at http://localhost:${PORT}`);
});

