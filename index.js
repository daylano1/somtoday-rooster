const express = require('express');
const cors = require('cors');
const app = express();

app.use(cors());
app.use(express.static('public'));

// Jouw volledige Google Apps Script link
const GOOGLE_SCRIPT_URL = "https://script.google.com/macros/s/AKfycbwawAMQ8JKH6PUel8QI2k4zl2gqRBE7dvgrx6-9RbaHo872Id9-sK2G0wqDlr04Gks/exec";

app.get('/api/rooster', async (req, res) => {
  const token = req.query.token;
  if (!token) return res.status(400).json({ error: "Geen pas-token." });

  try {
    const response = await fetch(`${GOOGLE_SCRIPT_URL}?token=${token}`);
    const data = await response.json();
    res.json(data);
  } catch (e) {
    res.status(500).json({ error: "Fout: " + e.message });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server draait op poort ${PORT}`));
