// ─────────────────────────────────────────────────────────────────────────────
//  app.js — Resume Builder Express Server
// ─────────────────────────────────────────────────────────────────────────────
'use strict';

require('dotenv').config();

const express = require('express');
const cors    = require('cors');
const path    = require('path');

const app  = express();
const PORT = process.env.PORT || 3000;

// ── Middleware ─────────────────────────────────────────────────────────────
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ── Static Files (CSS, JS, images) ────────────────────────────────────────
app.use(express.static(path.join(__dirname, 'public')));

// ── Routes ─────────────────────────────────────────────────────────────────

// Serve the resume builder SPA
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'views', 'index.html'));
});

// 404 fallback
app.use((req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

// ── Start Server — auto-retries next port if busy ─────────────────────────
function startServer(port, attempts = 10) {
  const server = app.listen(port)
    .on('listening', () => {
      console.log(`\n✅  Resume Builder running at: http://localhost:${port}\n`);
    })
    .on('error', (err) => {
      if (err.code === 'EADDRINUSE' && attempts > 0) {
        console.warn(`⚠️  Port ${port} in use — trying ${port + 1}…`);
        startServer(port + 1, attempts - 1);
      } else {
        console.error('❌  Server failed to start:', err.message);
        process.exit(1);
      }
    });
  return server;
}

startServer(Number(process.env.PORT) || 3000);
