require("dotenv").config();
const express = require("express");
const path = require("path");

const fetchLeads = require("./index"); // ✅ THIS IS IMPORTANT

const app = express();
app.use(express.json());
app.use(express.static("public"));

app.post("/generate-leads", async (req, res) => {
  const { profession, city } = req.body;

  try {
    const fileName = await fetchLeads(city, profession); // ✅ now defined
    res.download(path.join(__dirname, fileName));
  } catch (err) {
    console.error("❌ Backend error:", err);
    res.status(500).json({ error: "Error generating leads" });
  }
});



const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});

