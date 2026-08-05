'use client';

import { useState, useEffect } from 'react';
import { Tab } from '@/types';

export function useTabs() {
  const [tabs, setTabs] = useState<Tab[]>([]);
  const [activeTabId, setActiveTabId] = useState<string | null>(null);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    const savedTabs = localStorage.getItem('ai_workspace_tabs');
    const savedActiveTab = localStorage.getItem('ai_workspace_active_tab');
    if (savedTabs) {
      try {
        setTabs(JSON.parse(savedTabs));
      } catch (e) {
        console.error('Failed to parse saved tabs');
      }
    }
    if (savedActiveTab) {
      setActiveTabId(savedActiveTab);
    }
    setIsLoaded(true);
  }, []);

  useEffect(() => {
    if (isLoaded) {
      localStorage.setItem('ai_workspace_tabs', JSON.stringify(tabs));
      if (activeTabId) {
        localStorage.setItem('ai_workspace_active_tab', activeTabId);
      } else {
        localStorage.removeItem('ai_workspace_active_tab');
      }
    }
  }, [tabs, activeTabId, isLoaded]);

  const openTab = (tab: Tab) => {
    setTabs(prev => {
      const exists = prev.find(t => t.id === tab.id);
      if (exists) return prev;
      return [...prev, tab];
    });
    setActiveTabId(tab.id);
  };

  const closeTab = (id: string) => {
    setTabs(prev => {
      const newTabs = prev.filter(t => t.id !== id);
      if (activeTabId === id) {
        if (newTabs.length > 0) {
          setActiveTabId(newTabs[newTabs.length - 1].id);
        } else {
          setActiveTabId(null);
        }
      }
      return newTabs;
    });
  };

  return {
    tabs,
    activeTabId,
    setActiveTabId,
    openTab,
    closeTab
  };
}
