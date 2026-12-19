const crypto = require('crypto');

function deviceAuth(req, res, next) {
  const provided = req.get('x-device-key') || '';
  const expected = process.env.DEVICE_KEY || '';
  const providedBuffer = Buffer.from(provided);
  const expectedBuffer = Buffer.from(expected);
  const matches = providedBuffer.length === expectedBuffer.length
    && expectedBuffer.length > 0 && crypto.timingSafeEqual(providedBuffer, expectedBuffer);
  if (!matches) return res.status(401).json({ error: 'Invalid device key' });
  return next();
}

module.exports = deviceAuth;
