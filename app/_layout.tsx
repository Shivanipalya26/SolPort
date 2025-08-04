// app/_layout.tsx
import { DarkTheme, DefaultTheme, ThemeProvider } from '@react-navigation/native';
import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import 'react-native-reanimated';

import { useColorScheme } from '@/hooks/useColorScheme';
import { useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { WalletProvider } from '@/context/WalletContext';


export default function RootLayout() {
  const colorScheme = useColorScheme();
  const [loaded] = useFonts({
    SpaceMono: require('../assets/fonts/SpaceMono-Regular.ttf'),
  });

  const [isLoading, setIsLoading] = useState(true);
  const [hasLaunched, setHasLaunched] = useState<boolean | null>(null);

  useEffect(() => {
    const checkLaunch = async () => {
      const value = await AsyncStorage.getItem('hasLaunched');
      setHasLaunched(value === 'true');
      setIsLoading(false);
    };
    checkLaunch();
  }, []);

  if (isLoading) return null;

  if (!loaded) {
    // Async font loading only occurs in development.
    return null;
  }

  return (
    <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
      <WalletProvider>
        <Stack>
          {!hasLaunched && <Stack.Screen name="WelcomeScreen" />}
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
          <Stack.Screen name="+not-found" />
          
          {/* Add your new wallet screens */}
          <Stack.Screen 
            name="SendScreen" 
            options={{ 
              headerShown: false,
              presentation: 'modal',
              gestureEnabled: true,
            }} 
          />
          <Stack.Screen 
            name="ReceiveScreen" 
            options={{ 
              headerShown: false,
              presentation: 'modal',
              gestureEnabled: true,
            }} 
          />
          <Stack.Screen 
            name="SwapScreen" 
            options={{ 
              headerShown: false,
              presentation: 'modal',
              gestureEnabled: true,
            }} 
          />
          <Stack.Screen 
            name="StakeScreen" 
            options={{ 
              headerShown: false,
              presentation: 'modal',
              gestureEnabled: true,
            }} 
          />
        </Stack>
      </WalletProvider>
      <StatusBar style="auto" />
    </ThemeProvider>
  );
}