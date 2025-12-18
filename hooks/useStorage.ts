
import { useState, useEffect } from 'react';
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
        return MOCK_DATA;
      }
    }
    return MOCK_DATA;
  });

  // Enhanced setter to support functional updates: setX(prev => next)
  const createSetter = <K extends keyof AppState>(key: K) => {
    return (newValue: AppState[K] | ((prev: AppState[K]) => AppState[K])) => {
      setData(prev => {
        const actualValue = typeof newValue === 'function' 
          ? (newValue as any)(prev[key]) 
          : newValue;
        
        const next = { ...prev, [key]: actualValue };
        localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
        
        // FIX: Check if the property is an array before accessing .length to avoid TS error on settings object
        const beforeCount = Array.isArray(prev[key]) ? (prev[key] as any[]).length : 'N/A';
        const afterCount = Array.isArray(actualValue) ? (actualValue as any[]).length : 'N/A';
        console.log(`[STORAGE_UPDATE] ${key}:`, { before: beforeCount, after: afterCount });
        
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
    factoryReset
  };
};
