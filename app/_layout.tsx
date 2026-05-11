import { DarkTheme, DefaultTheme, ThemeProvider as NavThemeProvider } from '@react-navigation/native';
import { Stack, router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useRef } from 'react';
import 'react-native-reanimated';
import '@/src/i18n'  // ← just import it, no usage needed

import { useAppStore } from '@/src/store/useAppStore';
import { ThemeProvider, useTheme } from '@/src/context/ThemeContext';
import { LanguageProvider } from '@/src/context/LanguageContext';

export const unstable_settings = {
  anchor: '(tabs)',
};

function AppNavigator() {
  const { isDark } = useTheme()
  const { hasCompletedOnboarding, isAuthenticated, loadData, dataLoaded } = useAppStore()
  const isMounted = useRef(false)

  useEffect(() => {
    isMounted.current = true
    return () => { isMounted.current = false }
  }, [])

  useEffect(() => {
    const timeout = setTimeout(() => {
      if (!isMounted.current) return
      if (!hasCompletedOnboarding) {
        router.replace('/onboarding')
      } else if (!isAuthenticated) {
        router.replace('/signup')
      }
    }, 100)
    return () => clearTimeout(timeout)
  }, [hasCompletedOnboarding, isAuthenticated])

  useEffect(() => {
    if (isAuthenticated && !dataLoaded) {
      loadData()
    }
  }, [isAuthenticated, dataLoaded])

  return (
    <NavThemeProvider value={isDark ? DarkTheme : DefaultTheme}>
      <Stack>
        <Stack.Screen name="onboarding" options={{ headerShown: false }} />
        <Stack.Screen name="signup" options={{ headerShown: false }} />
        <Stack.Screen name="login" options={{ headerShown: false }} />
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="modal" options={{ presentation: 'modal', title: 'Modal' }} />
        <Stack.Screen name="EventDetails" options={{ headerShown: false }} />
        <Stack.Screen name="CreateEvent" options={{ headerShown: false }} />
        <Stack.Screen name="ContactDetails" options={{ headerShown: false }} />
        <Stack.Screen name="AddContact" options={{ headerShown: false }} />
        <Stack.Screen name="ContactSaved" options={{ headerShown: false }} />
        <Stack.Screen name="Events" options={{ headerShown: false }} />
        <Stack.Screen name="AllContacts" options={{ headerShown: false }} />
        <Stack.Screen name="Profile" options={{ headerShown: false }} />
        <Stack.Screen name="Notifications" options={{ headerShown: false }} />
        <Stack.Screen name="Privacy" options={{ headerShown: false }} />
        <Stack.Screen name="HelpCenter" options={{ headerShown: false }} />
        <Stack.Screen name="ContactUs" options={{ headerShown: false }} />
        <Stack.Screen name="AppSettings" options={{ headerShown: false }} />
      </Stack>
      <StatusBar style={isDark ? 'light' : 'dark'} />
    </NavThemeProvider>
  )
}

export default function RootLayout() {
  return (
    <ThemeProvider>
      <LanguageProvider>
        <AppNavigator />
      </LanguageProvider>
    </ThemeProvider>
  )
}