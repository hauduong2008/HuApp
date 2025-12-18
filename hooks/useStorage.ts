
import { useState, useCallback } from 'react';
import { AppState } from '../types';
import { MOCK_DATA } from '../constants';

const STORAGE_KEY = 'huapp_db';

export const useStorage = () => {
  const [data, setData] = useState<AppState>(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error("[STORAGE] Initial load parse error:", e);
        return MOCK_DATA;
      }
    }
    return MOCK_DATA;
  });

  const refreshData = useCallback(() => {
    console.log("[STORAGE] refreshData triggered");
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        setData(parsed);
        console.log("[STORAGE] refreshData success");
      } catch (e) {
        console.error("[STORAGE] refreshData parse error:", e);
      }
    }
  }, []);

  const createSetter = <K extends keyof AppState>(key: K) => {
    return (newValue: AppState[K] | ((prev: AppState[K]) => AppState[K])) => {
      setData(prev => {
        const actualValue = typeof newValue === 'function' 
          ? (newValue as any)(prev[key]) 
          : newValue;
        
        const next = { ...prev, [key]: actualValue };
        
        try {
          const stringified = JSON.stringify(next);
          localStorage.setItem(STORAGE_KEY, stringified);
          
          const beforeCount = Array.isArray(prev[key]) ? (prev[key] as any[]).length : 'N/A';
          const afterCount = Array.isArray(actualValue) ? (actualValue as any[]).length : 'N/A';
          
          console.group(`[STORAGE_UPDATE] Key: ${key}`);
          console.log(`LS Key: ${STORAGE_KEY}`);
          console.log(`Items: ${beforeCount} -> ${afterCount}`);
          console.log(`Payload size: ${Math.round(stringified.length / 1024)} KB`);
          console.groupEnd();
        } catch (e) {
          console.error(`[STORAGE_UPDATE] Failed to save ${key}:`, e);
        }
        
        return next;
      });
    };
  };

  const updateState = (updates: Partial<AppState>) => {
    setData(prev => {
      const next = { ...prev, ...updates };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      return next;
    });
  };

  const setRooms = createSetter('rooms');
  const setTenants = createSetter('tenants');
  const setContracts = createSetter('contracts');
  const setInvoices = createSetter('invoices');
  const setMaintenance = createSetter('maintenance');
  const setSettings = createSetter('settings');

  const factoryReset = () => {
    console.warn("[STORAGE] factoryReset called");
    localStorage.removeItem(STORAGE_KEY);
    setData(MOCK_DATA);
  };

  return {
    data,
    setRooms,
    setTenants,
    setContracts,
    setInvoices,
    setMaintenance,
    setSettings,
    updateState,
    factoryReset,
    refreshData
  };
};
