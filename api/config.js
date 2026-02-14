const { getConfig } = require('../lib/checker');
const { isConfigured } = require('../lib/tailscale');

module.exports = async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const config = getConfig();

    res.status(200).json({
      settings: {
        checkInterval: config.settings?.checkInterval || 30000,
        defaultTimeout: config.settings?.defaultTimeout || 5000,
        slowThreshold: config.settings?.slowThreshold || 2000
      },
      siteCount: config.sites.length,
      tailscaleConfigured: isConfigured()
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
