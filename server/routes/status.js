const express = require('express');
const router = express.Router();
const { checkAllSites, checkSiteById, loadConfig } = require('../services/checker');

router.get('/status', async (req, res) => {
  try {
    const data = await checkAllSites();
    res.json(data);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/status/:id', async (req, res) => {
  try {
    const result = await checkSiteById(req.params.id);
    if (!result) {
      return res.status(404).json({ error: 'Site not found' });
    }
    res.json(result);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.post('/refresh', async (req, res) => {
  try {
    const data = await checkAllSites();
    res.json(data);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/config', (req, res) => {
  try {
    const config = loadConfig();
    res.json({
      settings: {
        checkInterval: config.settings.checkInterval,
        defaultTimeout: config.settings.defaultTimeout,
        slowThreshold: config.settings.slowThreshold
      },
      siteCount: config.sites.length,
      tailscaleConfigured: false
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.post('/auth', (req, res) => {
  try {
    const config = loadConfig();
    const configuredPassword = config.settings?.password;

    if (!configuredPassword) {
      return res.json({ success: true });
    }

    const { password } = req.body || {};

    if (password === configuredPassword) {
      return res.json({ success: true });
    }

    return res.status(401).json({ success: false, error: 'Invalid password' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
