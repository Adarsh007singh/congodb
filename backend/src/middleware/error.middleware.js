export function notFound(req, res) {
  res.status(404).json({ message: `Route not found: ${req.method} ${req.originalUrl}` });
}

export function errorHandler(error, req, res, next) {
  const status = error.status || (isDatabaseError(error) ? 503 : 500);

  if (status >= 500) {
    console.error(error);
  }

  res.status(status).json({
    message:
      status === 503
        ? 'The graph database is currently unavailable. Please try again shortly.'
        : error.message || 'Something went wrong'
  });
}

function isDatabaseError(error) {
  return Boolean(
    error?.code?.startsWith?.('Neo.') ||
    error?.name?.includes?.('Neo4j') ||
    error?.message?.toLowerCase?.().includes('connect')
  );
}
