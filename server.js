require("dotenv").config();
const express = require("express");
const pool = require("./db");

const app = express();
app.use(express.json());

/* ---------- Validation ---------- */
function validate(body) {
  const errors = [];
  const { name, email, phone, course, year } = body || {};
  if (!name || name.trim().length < 3) errors.push("name must be at least 3 characters");
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errors.push("email is invalid");
  if (!phone || !/^[6-9]\d{9}$/.test(phone)) errors.push("phone must be a 10-digit number starting with 6-9");
  if (!course || !course.trim()) errors.push("course is required");
  if (!year || !year.trim()) errors.push("year is required");
  return errors;
}

/* ---------- Routes ---------- */

// Home: quick check that the server is running
app.get("/", (req, res) => {
  res.json({ message: "Student Management REST API is running" });
});

// Database connectivity check
app.get("/health", async (req, res) => {
  try {
    await pool.query("SELECT 1");
    res.json({ status: "ok", database: "connected" });
  } catch (err) {
    res.status(500).json({ status: "error", database: "not connected", detail: err.message });
  }
});

// REGISTER a student  (POST /students)
app.post("/students", async (req, res) => {
  const errors = validate(req.body);
  if (errors.length) return res.status(400).json({ errors });

  const { name, email, phone, course, year } = req.body;
  try {
    const [result] = await pool.query(
      "INSERT INTO students (name, email, phone, course, year) VALUES (?, ?, ?, ?, ?)",
      [name.trim(), email.trim(), phone, course.trim(), year.trim()]
    );
    res.status(201).json({ message: "Student registered", id: result.insertId });
  } catch (err) {
    if (err.code === "ER_DUP_ENTRY") return res.status(409).json({ error: "Email already registered" });
    res.status(500).json({ error: err.message });
  }
});

// RETRIEVE all students  (GET /students, optional ?search=text)
app.get("/students", async (req, res) => {
  try {
    const search = req.query.search ? `%${req.query.search}%` : null;
    const [rows] = search
      ? await pool.query(
          "SELECT * FROM students WHERE name LIKE ? OR email LIKE ? OR course LIKE ? ORDER BY id DESC",
          [search, search, search]
        )
      : await pool.query("SELECT * FROM students ORDER BY id DESC");
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// RETRIEVE one student  (GET /students/:id)
app.get("/students/:id", async (req, res) => {
  try {
    const [rows] = await pool.query("SELECT * FROM students WHERE id = ?", [req.params.id]);
    if (rows.length === 0) return res.status(404).json({ error: "Student not found" });
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// UPDATE a student  (PUT /students/:id)
app.put("/students/:id", async (req, res) => {
  const errors = validate(req.body);
  if (errors.length) return res.status(400).json({ errors });

  const { name, email, phone, course, year } = req.body;
  try {
    const [result] = await pool.query(
      "UPDATE students SET name = ?, email = ?, phone = ?, course = ?, year = ? WHERE id = ?",
      [name.trim(), email.trim(), phone, course.trim(), year.trim(), req.params.id]
    );
    if (result.affectedRows === 0) return res.status(404).json({ error: "Student not found" });
    res.json({ message: "Student updated" });
  } catch (err) {
    if (err.code === "ER_DUP_ENTRY") return res.status(409).json({ error: "Email already registered" });
    res.status(500).json({ error: err.message });
  }
});

// DELETE a student  (DELETE /students/:id)
app.delete("/students/:id", async (req, res) => {
  try {
    const [result] = await pool.query("DELETE FROM students WHERE id = ?", [req.params.id]);
    if (result.affectedRows === 0) return res.status(404).json({ error: "Student not found" });
    res.json({ message: "Student deleted" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/* ---------- Start server ---------- */
const PORT = process.env.PORT || 3000;
app.listen(PORT, async () => {
  console.log(`Server running on http://localhost:${PORT}`);
  try {
    await pool.query("SELECT 1");
    console.log("MySQL connected");
  } catch (err) {
    console.error("MySQL connection failed:", err.message);
  }
});
