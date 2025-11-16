// Minimal Node server for static hosting + disk persistence
const express = require('express');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 8080;
const DATA_DIR = path.join(__dirname, 'data');
const STATE_FILE = path.join(DATA_DIR, 'state.json');

if (!fs.existsSync(DATA_DIR)) {
	fs.mkdirSync(DATA_DIR, { recursive: true });
}

app.use(express.json({ limit: '1mb' }));
app.use(express.static(__dirname));

app.get('/api/ping', (_req, res) => {
	res.json({ ok: true });
});

app.get('/api/state', (_req, res) => {
	try {
		if (fs.existsSync(STATE_FILE)) {
			const raw = fs.readFileSync(STATE_FILE, 'utf-8');
			return res.type('application/json').send(raw);
		}
		return res.json(null);
	} catch (err) {
		console.error('Failed to read state:', err);
		res.status(500).json({ error: 'Failed to read state' });
	}
});

app.post('/api/state', (req, res) => {
	try {
		fs.writeFileSync(STATE_FILE, JSON.stringify(req.body, null, 2));
		res.json({ ok: true });
	} catch (err) {
		console.error('Failed to write state:', err);
		res.status(500).json({ error: 'Failed to write state' });
	}
});

app.listen(PORT, () => {
	console.log(`Server running on http://localhost:${PORT}`);
});


