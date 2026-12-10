import React, { createContext, useContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

const AppContext = createContext();

const STORAGE_KEY = '@upi_recent_scans';

export function AppProvider({ children }) {
  const [recentScans, setRecentScans] = useState([]);

  useEffect(() => {
    loadScans();
  }, []);

  const loadScans = async () => {
    try {
      const stored = await AsyncStorage.getItem(STORAGE_KEY);
      if (stored) setRecentScans(JSON.parse(stored));
    } catch (e) {
      console.log('Failed to load scan history');
    }
  };

  const addScanToHistory = async (upiId, risk, confidence = null) => {
    const newScan = {
      id: Date.now().toString(),
      upiId,
      risk,
      confidence,
      date: new Date().toISOString(),
    };

    const updated = [newScan, ...recentScans.filter(s => s.upiId !== upiId)].slice(0, 10);
    setRecentScans(updated);

    try {
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    } catch (e) {
      console.log('Failed to save scan history');
    }
  };

  const clearHistory = async () => {
    setRecentScans([]);
    try {
      await AsyncStorage.removeItem(STORAGE_KEY);
    } catch (e) {
      console.log('Failed to clear scan history');
    }
  };

  return (
    <AppContext.Provider value={{ recentScans, addScanToHistory, clearHistory }}>
      {children}
    </AppContext.Provider>
  );
}

export const useAppContext = () => useContext(AppContext);