import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { getCurrentUser, setCurrentUser, signOut as authSignOut, type User } from './auth';
import { deleteApiKey, getApiKey, getSettings, saveSettings, setApiKey as storeApiKey, type Settings, DEFAULT_SETTINGS } from './storage';

type Ctx = {
  ready: boolean;
  apiKey: string | null;
  user: User | null;
  settings: Settings;
  setApiKey: (k: string) => Promise<void>;
  clearApiKey: () => Promise<void>;
  setUser: (u: User) => Promise<void>;
  signOut: () => Promise<void>;
  updateSettings: (patch: Partial<Settings>) => Promise<void>;
};

const AppCtx = createContext<Ctx | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [ready, setReady] = useState(false);
  const [apiKey, setKey] = useState<string | null>(null);
  const [user, setU] = useState<User | null>(null);
  const [settings, setS] = useState<Settings>(DEFAULT_SETTINGS);

  useEffect(() => {
    (async () => {
      const [k, u, s] = await Promise.all([getApiKey(), getCurrentUser(), getSettings()]);
      setKey(k);
      setU(u);
      setS(s);
      setReady(true);
    })();
  }, []);

  const setApiKey = useCallback(async (k: string) => {
    await storeApiKey(k);
    setKey(k);
  }, []);

  const clearApiKey = useCallback(async () => {
    await deleteApiKey();
    setKey(null);
  }, []);

  const setUser = useCallback(async (u: User) => {
    await setCurrentUser(u);
    setU(u);
  }, []);

  const signOut = useCallback(async () => {
    await authSignOut();
    setU(null);
  }, []);

  const updateSettings = useCallback(
    async (patch: Partial<Settings>) => {
      const next = { ...settings, ...patch };
      setS(next);
      await saveSettings(next);
    },
    [settings],
  );

  return (
    <AppCtx.Provider value={{ ready, apiKey, user, settings, setApiKey, clearApiKey, setUser, signOut, updateSettings }}>
      {children}
    </AppCtx.Provider>
  );
}

export function useApp() {
  const c = useContext(AppCtx);
  if (!c) throw new Error('useApp fuori da AppProvider');
  return c;
}
