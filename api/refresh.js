const { getConfig, checkSite } = require('../lib/checker');
const { getDevices } = require('../lib/tailscale');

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
    const hasTailscale = config.sites.some(s => s.type === 'tailscale');
    const tailscaleDevices = hasTailscale ? await getDevices() : null;

    const sites = await Promise.all(
      config.sites.map(site => checkSite(site, tailscaleDevices))
    );

    res.status(200).json({
      checkedAt: new Date().toISOString(),
      sites
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
