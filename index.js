const express = require('express');
const ical = require('node-ical');
const cors = require('cors');
const app = express();

app.use(cors());
app.use(express.static('public'));

const leerlingenDB = {
  "a9f8x2k1": {
    naam: "Mijn Rooster",
    icalUrl: "https://somtoday.nl"
  }
};

app.get('/api/rooster', async (req, res) => {
  const leerling = leerlingenDB[req.query.token];
  if (!leerling) return res.status(404).json({ error: "Pasje niet herkend." });

  try {
    // Haal het bestand op met een normale browser-header zodat Somtoday het niet blokkeert
    const response = await fetch(leerling.icalUrl, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
      }
    });

    if (!response.ok) {
      return res.status(500).json({ error: `Somtoday blokkeert toegang (Status: ${response.status})` });
    }

    const icsTekst = await response.text();
    const events = ical.sync.parseICS(icsTekst);

    // Bepaal de datum van vandaag in Nederlandse tijd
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
    res.json({ naam: leerling.naam, lessen });
  } catch (e) {
    res.status(500).json({ error: "Fout: " + e.message });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server draait op poort ${PORT}`));
