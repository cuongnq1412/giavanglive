import React, { createContext, useContext, useState, useEffect } from 'react';
import { DEFAULT_SITE_CONFIG, normalizeSiteConfig, applySeoConfig } from './utils/siteConfig';

const SiteConfigContext = createContext(DEFAULT_SITE_CONFIG);
const SITE_CONFIG_SYNC_KEY = 'site_config_updated_at';

export function SiteConfigProvider({ children }) {
  const [config, setConfig] = useState(DEFAULT_SITE_CONFIG);

  useEffect(() => {
    function loadConfig() {
      fetch('/api/admin_api.php?action=get_site_config')
      .then(r => r.json())
      .then(d => {
        if (d.success && d.data) {
          setConfig(normalizeSiteConfig(d.data));
        }
      })
      .catch(() => {});
    }

    function handleSiteConfigUpdated() {
      loadConfig();
    }

    function handleStorage(event) {
      if (event.key === SITE_CONFIG_SYNC_KEY) {
        loadConfig();
      }
    }

    loadConfig();
    window.addEventListener('site-config-updated', handleSiteConfigUpdated);
    window.addEventListener('storage', handleStorage);

    return () => {
      window.removeEventListener('site-config-updated', handleSiteConfigUpdated);
      window.removeEventListener('storage', handleStorage);
    };
  }, []);

  useEffect(() => {
    applySeoConfig(config);
  }, [config]);

  return (
    <SiteConfigContext.Provider value={config}>
      {children}
    </SiteConfigContext.Provider>
  );
}

export function useSiteConfig() {
  return useContext(SiteConfigContext);
}
