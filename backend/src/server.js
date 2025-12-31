const http = require('http');
const mongoose = require('mongoose');
const app = require('./app');
const { env } = require('./config/env');

const server = http.createServer(app);

async function start() {
  try {
    await mongoose.connect(env.MONGODB_URI);
    // eslint-disable-next-line no-console
    console.log('MongoDB connected');

    server.listen(env.PORT, () => {
      // eslint-disable-next-line no-console
      console.log(`API listening on http://localhost:${env.PORT}`);
    });
  } catch (err) {
    // eslint-disable-next-line no-console
    console.error('Failed to start server', err);
    process.exit(1);
  }
}

start();
