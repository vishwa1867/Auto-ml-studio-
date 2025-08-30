const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");
const multer = require("multer");
const { spawn } = require("child_process");
const path = require("path");

const app = express();
app.use(cors());
app.use(express.json());

// ✅ Connect to MongoDB
mongoose.connect("mongodb://127.0.0.1:27017/aspDB", {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
.then(() => console.log("✅ MongoDB Connected"))
.catch(err => console.error("❌ MongoDB Error:", err));

// ✅ Schema
const contactSchema = new mongoose.Schema({
  name: String,
  email: String,
  message: String,
  date: { type: Date, default: Date.now }
});
const Contact = mongoose.model("Contact", contactSchema);

// ✅ Storage config for file uploads
const upload = multer({ dest: "uploads/" });

// ✅ API: Check server
app.get("/api", (req, res) => {
  res.json({ message: "Backend is working 🚀" });
});

// ✅ Save contact form
app.post("/api/contact", async (req, res) => {
  try {
    const { name, email, message } = req.body;
    const newContact = new Contact({ name, email, message });
    await newContact.save();
    res.json({ success: true, msg: "Message saved to MongoDB ✅" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, msg: "Error saving message ❌" });
  }
});

// ✅ CSV Recognition API
app.post("/api/csv-recognize", upload.single("file"), (req, res) => {
  try {
    const filePath = req.file ? req.file.path : null;
    const userText = req.body.text || null;

    // 🔥 Run Python script
    const pyProcess = spawn("python", [
      path.join(__dirname, "csv_recognizer.py"),
      filePath || "",
      userText || ""
    ]);

    let output = "";
    pyProcess.stdout.on("data", (data) => {
      output += data.toString();
    });

    pyProcess.stderr.on("data", (data) => {
      console.error("Python error:", data.toString());
    });

    pyProcess.on("close", () => {
      res.json({ success: true, result: output.trim() });
    });

  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, msg: "CSV Recognition Failed ❌" });
  }
});

// ✅ Start Server
app.listen(5000, () => console.log("Server running on http://localhost:5000"));
