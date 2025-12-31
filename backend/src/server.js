const http = require('http');
const mongoose = require('mongoose');
const fs = require('fs');
const path = require('path');
const app = require('./app');
const { env } = require('./config/env');

const server = http.createServer(app);

function appendLog(filePath, message) {
  const line = `[${new Date().toISOString()}] ${message}\n`;
  try {
    fs.appendFile(filePath, line, { encoding: 'utf8' }, () => {});
  } catch {
    // ignore logging errors
  }
}

async function start() {
  try {
    await mongoose.connect(env.MONGODB_URI);
    // eslint-disable-next-line no-console
    console.log('MongoDB connected');

    server.listen(env.PORT, () => {
      // eslint-disable-next-line no-console
      console.log(`API listening on http://localhost:${env.PORT}`);
      const serverLogPath = path.resolve(__dirname, '..', '..', 'logs', 'server.log');
      appendLog(serverLogPath, `Server started on port ${env.PORT}`);
    });
  } catch (err) {
    // eslint-disable-next-line no-console
    console.error('Failed to start server', err);
    const serverLogPath = path.resolve(__dirname, '..', '..', 'logs', 'server.log');
    appendLog(serverLogPath, `Startup error: ${err && err.message ? err.message : 'Unknown error'}`);
    process.exit(1);
  }
}

start();
