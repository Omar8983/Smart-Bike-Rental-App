module.exports = (error, req, res, next) => {
  if (res.headersSent) return next(error);
  if (error.code === '23505') return res.status(409).json({ error: 'A record with these details already exists' });
  if (error.code === '23503' || error.code === '23514') return res.status(400).json({ error: 'The request conflicts with a database rule' });
  const status = error.status || 500;
  if (status >= 500) console.error(error);
  return res.status(status).json({ error: status >= 500 ? 'Internal server error' : error.message });
};
