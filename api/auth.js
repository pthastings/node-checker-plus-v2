const { getConfig } = require('../lib/checker');

module.exports = async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const config = getConfig();
    const configuredPassword = config.settings?.password;

    if (!configuredPassword) {
      return res.status(200).json({ success: true });
    }

    const { password } = req.body || {};

    if (password === configuredPassword) {
      return res.status(200).json({ success: true });
    }

    return res.status(401).json({ success: false, error: 'Invalid password' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
