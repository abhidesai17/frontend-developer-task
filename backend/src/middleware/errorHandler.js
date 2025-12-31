const { ZodError } = require('zod');
const fs = require('fs');
const path = require('path');

function appendServerLog(message) {
  const filePath = path.resolve(__dirname, '..', '..', '..', 'logs', 'server.log');
  const line = `[${new Date().toISOString()}] ${message}\n`;
  try {
    fs.appendFile(filePath, line, { encoding: 'utf8' }, () => {});
  } catch {
    // ignore logging errors
  }
}

function errorHandler(err, req, res, next) {
  const isProd = process.env.NODE_ENV === 'production';

  appendServerLog(
    `ERROR ${req.method} ${req.originalUrl} status=${err && err.statusCode ? err.statusCode : 'n/a'} message=${
      err && err.message ? err.message : 'Unknown error'
    }`
  );

  if (err instanceof ZodError) {
    return res.status(400).json({
      success: false,
      message: 'Validation error',
      errors: err.issues.map((i) => ({ path: i.path.join('.'), message: i.message })),
    });
  }

  if (err && (err.name === 'CastError' || err.name === 'ValidationError')) {
    return res.status(400).json({
      success: false,
      message: 'Invalid request',
    });
  }

  if (err && err.code === 11000) {
    return res.status(409).json({
      success: false,
      message: 'Duplicate key',
    });
  }

  const statusCode = err.statusCode || 500;

  if (!isProd) {
    // eslint-disable-next-line no-console
    console.error(err);
  }

  return res.status(statusCode).json({
    success: false,
    message: err.message || 'Internal server error',
    ...(!isProd ? { stack: err.stack } : {}),
  });
}

module.exports = { errorHandler };
