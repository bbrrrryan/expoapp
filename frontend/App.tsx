import React from 'react';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { MD3DarkTheme, PaperProvider } from 'react-native-paper';
import AppNavigator from './src/navigation/AppNavigator';

// Custom dark theme for SmartPOS Lite
const theme = {
  ...MD3DarkTheme,
  dark: true,
  colors: {
    ...MD3DarkTheme.colors,
    primary: '#6366f1',       // Indigo
    secondary: '#10b981',     // Emerald
    background: '#0c0f17',    // Deep Navy
    surface: '#151c2c',       // Card Slate Navy
    error: '#f43f5e',         // Rose red
    outline: '#334155',       // Border slate-700
  },
};

export default function App() {
  return (
    <SafeAreaProvider>
      <PaperProvider theme={theme}>
        <StatusBar style="light" />
        <AppNavigator />
      </PaperProvider>
    </SafeAreaProvider>
  );
}
