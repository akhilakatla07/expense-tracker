import express from "express";
import cors from "cors";
import fs from "fs";
import mongoose from "mongoose";
import dotenv from "dotenv";
dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

// --- MongoDB Setup ---
let useDB = false;
let Expense;

async function initDB() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("MongoDB Connected ✅");
    useDB = true;
    const schema = new mongoose.Schema({
      title: String, amount: Number, category: String, date: String
    });
    Expense = mongoose.model("Expense", schema);
  } catch (err) {
    console.log("MongoDB Failed - Using File Mode ✅", err.message);
    useDB = false;
  }
}
initDB();

// --- File Fallback Setup ---
let fileExpenses = [];
try { fileExpenses = JSON.parse(fs.readFileSync("expenses.json", "utf8")); } catch {}
function saveFile() { fs.writeFileSync("expenses.json", JSON.stringify(fileExpenses)); }

// --- APIs ---
app.get("/api/expenses", async (req, res) => {
  try {
    if (useDB) return res.json(await Expense.find().sort({ _id: -1 }));
    res.json(fileExpenses);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

app.post("/api/expenses", async (req, res) => {
  try {
    const { title, amount, category, date } = req.body;
    if (!title || !amount) return res.status(400).json({ error: "Title and Amount required" });
    if (useDB) {
      const exp = await Expense.create({ title, amount, category, date });
      return res.json(exp);
    }
    const exp = { ...req.body, _id: Date.now().toString() };
    fileExpenses.unshift(exp); saveFile();
    res.json(exp);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

app.delete("/api/expenses/:id", async (req, res) => {
  try {
    if (useDB) { await Expense.findByIdAndDelete(req.params.id); return res.json({ ok: true }); }
    fileExpenses = fileExpenses.filter(e => e._id !== req.params.id); saveFile();
    res.json({ ok: true });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

app.listen(5000, () => console.log("Server running on http://localhost:5000"));