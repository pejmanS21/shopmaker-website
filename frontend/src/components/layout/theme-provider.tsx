'use client';

import { createContext, useContext, useEffect, useState } from 'react';
import { api } from '@/lib/api';
import type { WebsiteSettings } from '@/lib/types';

const fallback: WebsiteSettings = {
  site_name: 'ShopMaker',
  logo: null,
  favicon: null,
  primary_color: '#0f766e',
  secondary_color: '#f59e0b',
  font_family: 'Avenir Next, Trebuchet MS, sans-serif',
  homepage_banner_image: null,
  homepage_title: 'Build a beautiful shop in minutes',
  homepage_subtitle: 'Configurable storefront, cart, checkout, admin dashboard, and branding.',
  footer_text: 'Powered by ShopMaker',
};

const SettingsContext = createContext<WebsiteSettings>(fallback);
export const useSettings = () => useContext(SettingsContext);

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [settings, setSettings] = useState<WebsiteSettings>(fallback);
  useEffect(() => {
    api<WebsiteSettings>('/settings/').then((data) => {
      setSettings(data);
      document.documentElement.style.setProperty('--brand-primary', data.primary_color);
      document.documentElement.style.setProperty('--brand-secondary', data.secondary_color);
      document.documentElement.style.setProperty('--site-font', data.font_family || fallback.font_family);
      document.title = data.site_name;
    }).catch(() => undefined);
  }, []);
  return <SettingsContext.Provider value={settings}>{children}</SettingsContext.Provider>;
}
