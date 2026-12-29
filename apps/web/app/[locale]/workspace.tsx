'use client';
import { useEffect, useState, type ReactNode } from 'react';
import { useSettingsStore, type AppLanguage } from '@/lib/store/useSettingsStore';
import WorkspacePage from '../page';
export function LocalizedWorkspace({
  language,
  children,
}: {
  language: AppLanguage;
  children: ReactNode;
}) {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    useSettingsStore.getState().setLanguage(language);
    setReady(true);
  }, [language]);
  return ready ? <WorkspacePage /> : children;
}
