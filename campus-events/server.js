const express = require('express');
const { mkdirSync, readFileSync, renameSync, writeFileSync } = require('node:fs');
const { join } = require('node:path');
const events = require('./events.json');

const app = express();
const host = '127.0.0.1';
const port = Number(process.env.PORT ?? '3000');
const dataDir = join(__dirname, 'data');
const registrationsFile = join(dataDir, 'registrations.json');

if (!Number.isInteger(port) || port < 1 || port > 65535) {
  console.error('PORT must be a whole number from 1 to 65535.');
  process.exit(1);
}

function readRegistrations() {
  try {
    return JSON.parse(readFileSync(registrationsFile, 'utf8'));
  } catch (error) {
    if (error.code === 'ENOENT') return [];
    throw error;
  }
}

function saveRegistrations(registrations) {
  mkdirSync(dataDir, { recursive: true });
  const nextFile = `${registrationsFile}.tmp`;
  writeFileSync(nextFile, `${JSON.stringify(registrations, null, 2)}\n`);
  renameSync(nextFile, registrationsFile);
}

function escapeHtml(value) {
  const entities = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
  return value.replace(/[&<>"']/g, character => entities[character]);
}

app.use((req, res, next) => {
  const route = ['/', '/health', '/register'].includes(req.path) ? req.path : '(other route)';
  res.on('finish', () => console.log(`${req.method} ${route} ${res.statusCode}`));
  next();
});

app.get('/', (_req, res) => {
  const registrations = readRegistrations();
  const eventList = events.map(event => `
    <section>
      <h2>${escapeHtml(event.title)}</h2>
      <p>Location: ${escapeHtml(event.location)}</p>
      <p>Registrations:</p>
      <ul>${registrations
        .filter(registration => registration.eventId === event.id)
        .map(registration => `<li>${escapeHtml(registration.name)}</li>`)
        .join('') || '<li>No registrations yet.</li>'}</ul>
      <form action="/register" method="post">
        <input type="hidden" name="eventId" value="${escapeHtml(event.id)}">
        <label>Fictional name <input name="name" maxlength="60" required></label>
        <button type="submit">Register</button>
      </form>
    </section>`).join('');

  res.send(`<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Campus Events</title>
</head>
<body>
  <main>
    <h1>Campus Events</h1>
    <p>Course practice site. Register using an invented name.</p>
    ${eventList}
  </main>
</body>
</html>`);
});

app.post('/register', express.urlencoded({ extended: false, limit: '4kb' }), (req, res) => {
  const { name, eventId } = req.body ?? {};
  const cleanedName = typeof name === 'string' ? name.trim() : '';
  if (!cleanedName || cleanedName.length > 60 || !events.some(event => event.id === eventId)) {
    return res.status(400).type('text/plain').send('Choose an event and enter a fictional name (1–60 characters).');
  }

  const registrations = readRegistrations();
  registrations.push({ name: cleanedName, eventId });
  saveRegistrations(registrations);
  res.redirect(303, '/');
});

app.get('/health', (_req, res) => res.json({ status: 'ok' }));

app.use((_req, res) => res.status(404).type('text/plain').send('Not found.'));

app.use((error, _req, res, _next) => {
  if (error.status === 413) return res.status(413).type('text/plain').send('Registration form is too large.');
  if (error.status === 400) return res.status(400).type('text/plain').send('Could not read the registration form.');
  console.error('Campus Events could not read or save registration data.');
  res.status(500).type('text/plain').send('Could not read or save registrations.');
});

const server = app.listen(port, host, () => {
  console.log(`Campus Events is listening on port ${port} (PID ${process.pid}): http://localhost:${port}`);
});

server.on('error', error => {
  if (error.code === 'EADDRINUSE') {
    console.error(`Port ${port} is already in use. Stop the other program or choose another PORT.`);
  } else {
    console.error(`Campus Events could not start on port ${port}.`);
  }
  process.exitCode = 1;
});
