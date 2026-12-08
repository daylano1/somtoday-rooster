const express = require('express');
const ical = require('node-ical');
const cors = require('cors');
const app = express();

app.use(cors());
app.use(express.static('public'));

const leerlingenDB = {
  "a9f8x2k1": {
    naam: "Mijn Rooster",
    icalUrl: "https://leerling.somtoday.nl/rooster"
  }
};

app.get('/api/rooster', async (req, res) => {
  const leerling = leerlingenDB[req.query.token];
  if (!leerling) return res.status(404).json({ error: "Pasje niet herkend." });

  try {
    const events = await ical.async.fromURL(leerling.icalUrl);
    const vandaag = new Date().toDateString();
    const lessen = [];

    for (let k in events) {
      const ev = events[k];
      if (ev.type === 'VEVENT' && ev.start && new Date(ev.start).toDateString() === vandaag) {
        lessen.push({
          vak: ev.summary,
          lokaal: ev.location || "Geen lokaal",
          start: new Date(ev.start).toLocaleTimeString('nl-NL', { hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Amsterdam' }),
          eind: new Date(ev.end).toLocaleTimeString('nl-NL', { hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Amsterdam' }),
          timestamp: new Date(ev.start).getTime()
        });
      }
    }

    lessen.sort((a, b) => a.timestamp - b.timestamp);
    res.json({ naam: leerling.naam, lessen });
  } catch (e) {
    res.status(500).json({ error: "Fout bij laden." });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server draait op poort ${PORT}`));
