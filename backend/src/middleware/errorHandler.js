const { ZodError } = require('zod');

function errorHandler(err, req, res, next) {
  const isProd = process.env.NODE_ENV === 'production';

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
