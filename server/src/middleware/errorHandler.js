function notFound(_req, _res, next) {
  const error = new Error('Route not found'); error.status = 404; next(error);
}

function errorHandler(err, _req, res, _next) {
  let status = err.status || 500;
  let message = err.message || 'Internal server error';
  if (err.name === 'ValidationError') {
    status = 400; message = Object.values(err.errors).map((item) => item.message).join(', ');
  } else if (err.name === 'CastError') {
    status = 400; message = 'Invalid value for ' + err.path;
  } else if (err.type === 'entity.parse.failed') {
    status = 400; message = 'Invalid JSON body';
  }
  if (status >= 500 && process.env.NODE_ENV === 'production') message = 'Internal server error';
  res.status(status).json({ error: message });
}

module.exports = { notFound, errorHandler };
