import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { getDefaultPortfolioBootstrap } from '../data/defaultStudio';
import type { PortfolioBootstrap } from '../types/portfolio';

type ThemeMode = 'ivory' | 'obsidian';

interface PortfolioContextValue {
  data: PortfolioBootstrap | null;
  loading: boolean;
  error: string | null;
  theme: ThemeMode;
  setTheme: (mode: ThemeMode) => void;
  toggleTheme: () => void;
  refreshPublicData: () => Promise<void>;
  adminToken: string | null;
  setAdminToken: (token: string | null) => void;
  demoOpen: boolean;
  demoContextTitle: string | null;
  openDemo: (title?: string) => void;
  closeDemo: () => void;
}

const PortfolioContext = createContext<PortfolioContextValue | null>(null);

export const PortfolioProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [data, setData] = useState<PortfolioBootstrap | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [theme, setThemeState] = useState<ThemeMode>('ivory');
  const [hasUserToggledTheme, setHasUserToggledTheme] = useState(false);
  // Keep admin token strictly in React memory (never localStorage/sessionStorage)
  const [adminToken, setAdminToken] = useState<string | null>(null);
  const [demoOpen, setDemoOpen] = useState(false);
  const [demoContextTitle, setDemoContextTitle] = useState<string | null>(null);

  const applyThemeClass = useCallback((mode: ThemeMode) => {
    const root = document.documentElement;
    if (mode === 'obsidian') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, []);

  const setTheme = useCallback(
    (mode: ThemeMode) => {
      setHasUserToggledTheme(true);
      setThemeState(mode);
      applyThemeClass(mode);
    },
    [applyThemeClass]
  );

  const toggleTheme = useCallback(() => {
    setHasUserToggledTheme(true);
    setThemeState((prev) => {
      const next: ThemeMode = prev === 'ivory' ? 'obsidian' : 'ivory';
      applyThemeClass(next);
      return next;
    });
  }, [applyThemeClass]);

  const refreshPublicData = useCallback(async () => {
    try {
      setError(null);
      const res = await fetch('/api/public/bootstrap');
      const contentType = res.headers.get('content-type') || '';
      if (!res.ok || !contentType.includes('application/json')) {
        throw new Error('Unable to load portfolio content.');
      }
      const json = (await res.json()) as PortfolioBootstrap;
      setData(json);
      if (!hasUserToggledTheme && json.siteSettings?.default_theme) {
        const initialMode = json.siteSettings.default_theme === 'obsidian' ? 'obsidian' : 'ivory';
        setThemeState(initialMode);
        applyThemeClass(initialMode);
      }
      if (json.siteSettings?.accent_color) {
        document.documentElement.style.setProperty('--accent-copper', json.siteSettings.accent_color);
      }
    } catch {
      const fallback = getDefaultPortfolioBootstrap();
      setData(fallback);
      setError(null);
      if (!hasUserToggledTheme && fallback.siteSettings?.default_theme) {
        const initialMode = fallback.siteSettings.default_theme === 'obsidian' ? 'obsidian' : 'ivory';
        setThemeState(initialMode);
        applyThemeClass(initialMode);
      }
      if (fallback.siteSettings?.accent_color) {
        document.documentElement.style.setProperty('--accent-copper', fallback.siteSettings.accent_color);
      }
    } finally {
      setLoading(false);
    }
  }, [applyThemeClass, hasUserToggledTheme]);

  useEffect(() => {
    refreshPublicData();
  }, [refreshPublicData]);

  const openDemo = useCallback((title?: string) => {
    setDemoContextTitle(title || null);
    setDemoOpen(true);
  }, []);

  const closeDemo = useCallback(() => {
    setDemoOpen(false);
    setDemoContextTitle(null);
  }, []);

  return (
    <PortfolioContext.Provider
      value={{
        data,
        loading,
        error,
        theme,
        setTheme,
        toggleTheme,
        refreshPublicData,
        adminToken,
        setAdminToken,
        demoOpen,
        demoContextTitle,
        openDemo,
        closeDemo,
      }}
    >
      {children}
    </PortfolioContext.Provider>
  );
};

export function usePortfolio(): PortfolioContextValue {
  const ctx = useContext(PortfolioContext);
  if (!ctx) {
    throw new Error('usePortfolio must be used within PortfolioProvider');
  }
  return ctx;
}
