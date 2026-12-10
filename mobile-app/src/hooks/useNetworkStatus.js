import { useState, useEffect } from 'react';
import NetInfo from '@react-native-community/netinfo';

export default function useNetworkStatus() {
  const [isConnected, setIsConnected] = useState(true);
  const [isWifi, setIsWifi] = useState(false);

  useEffect(() => {
    // Subscribe to network state updates
    const unsubscribe = NetInfo.addEventListener(state => {
      setIsConnected(state.isConnected && state.isInternetReachable !== false);
      setIsWifi(state.type === 'wifi');
    });

    // Cleanup subscription on unmount
    return () => unsubscribe();
  }, []);

  return { isConnected, isWifi };
}