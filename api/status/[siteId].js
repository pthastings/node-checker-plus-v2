const { getConfig, checkSite } = require('../../lib/checker');
const { getDevices } = require('../../lib/tailscale');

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
    const { siteId } = req.query;
    const config = getConfig();
    const site = config.sites.find(s => s.id === siteId);

    if (!site) {
      return res.status(404).json({ error: 'Site not found' });
    }

    const tailscaleDevices = site.type === 'tailscale' ? await getDevices() : null;
    const result = await checkSite(site, tailscaleDevices);

    res.status(200).json(result);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
