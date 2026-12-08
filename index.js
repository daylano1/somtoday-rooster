const express = require('express');
const ical = require('node-ical');
const cors = require('cors');
const app = express();

app.use(cors());
app.use(express.static('public'));

// Jouw werkende Google Apps Script tussenserver
const GOOGLE_SCRIPT_URL = "https://script.google.com/macros/s/AKfycbwawAMQ8JKH6PUel8QI2k4zl2gqRBE7dvgrx6-9RbaHo872Id9-sK2G0wqDlr04Gks/exec";

app.get('/api/rooster', async (req, res) => {
  const token = req.query.token;
  if (!token) return res.status(400).json({ error: "Geen pas-token." });

  try {
    const response = await fetch(`${GOOGLE_SCRIPT_URL}?token=${token}`);
    const data = await response.json();

    if (data.error) return res.status(404).json({ error: data.error });

    const events = ical.sync.parseICS(data.ics);
    const vandaag = new Date().toLocaleDateString('nl-NL', { timeZone: 'Europe/Amsterdam' });
    const lessen = [];

    for (let k in events) {
      const ev = events[k];
      if (ev.type === 'VEVENT' && ev.start) {
        const startDatum = new Date(ev.start);
        const lesDatum = startDatum.toLocaleDateString('nl-NL', { timeZone: 'Europe/Amsterdam' });

        if (lesDatum === vandaag) {
          lessen.push({
            vak: ev.summary,
            lokaal: ev.location || "Geen lokaal",
            start: startDatum.toLocaleTimeString('nl-NL', { hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Amsterdam' }),
            eind: new Date(ev.end).toLocaleTimeString('nl-NL', { hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Amsterdam' }),
            timestamp: startDatum.getTime()
          });
        }
      }
    }

    lessen.sort((a, b) => a.timestamp - b.timestamp);
    res.json({ naam: data.naam, lessen });
  } catch (e) {
    res.status(500).json({ error: "Fout: " + e.message });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server draait op poort ${PORT}`));
