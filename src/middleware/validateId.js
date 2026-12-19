module.exports = (req, res, next) => {
  if (!/^\d+$/.test(req.params.id) || Number(req.params.id) < 1) {
    return res.status(400).json({ error: 'id must be a positive integer' });
  }
  return next();
};
