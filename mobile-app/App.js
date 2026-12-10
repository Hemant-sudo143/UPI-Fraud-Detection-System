import React from 'react';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import AppNavigator from './src/navigation/AppNavigator';
import { AppProvider } from './src/context/AppContext';

export default function App() {
  return (
    <SafeAreaProvider>
      <AppProvider>
        {/* Forces the status bar icons to be white against your dark theme */}
        <StatusBar style="light" backgroundColor="#050B18" />
        <AppNavigator />
      </AppProvider>
    </SafeAreaProvider>
  );
}