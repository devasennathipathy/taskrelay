// Wrap async controllers so thrown errors reach the error handler (DRY).
export const asyncHandler = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

export function notFound(req, res) {
  res.status(404).json({ message: `Route not found: ${req.originalUrl}` });
}

export function errorHandler(err, req, res, _next) {
  const status = err.status || (err.name === 'ValidationError' ? 400 : err.code === 11000 ? 409 : 500);
  const message = err.code === 11000 ? 'Email already registered' : err.message || 'Server error';
  if (status === 500) console.error(err);
  res.status(status).json({ message });
}

// Small helper for services/controllers to throw HTTP errors.
export const httpError = (status, message) => Object.assign(new Error(message), { status });
