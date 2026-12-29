import React, { useEffect } from 'react';
import { Linking } from 'react-native';
import { NavigationContainer, DarkTheme, DefaultTheme } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useAppSelector } from '../Redux/hooks';
import {
  handleIncomingDeepLink,
  navigationRef,
  type RootNavigationParamList,
} from '../Services/NavigationService';
import { getThemePalette } from '../theme';
import { SplashScreen } from '../Screens/SplashScreen';
import { OnboardingScreen } from '../Screens/OnboardingScreen';
import { NotificationScreen } from '../Screens/NotificationScreen';
import { ProfileScreen } from '../Screens/ProfileScreen';
import { AuthStack } from './AuthStack';
import { BottomTabNavigator } from './BottomTabNavigator';

const Stack = createNativeStackNavigator<RootNavigationParamList>();

export const RootNavigator: React.FC = () => {
  const { isHydrated, hasCompletedOnboarding, isAuthenticated } = useAppSelector(
    state => state.auth,
  );
  const themeMode = useAppSelector(state => state.settings.themeMode);
  const palette = getThemePalette(themeMode);

  useEffect(() => {
    const subscription = Linking.addEventListener('url', event => {
      handleIncomingDeepLink(event.url);
    });
    void Linking.getInitialURL().then(initialUrl => {
      if (initialUrl) {
        handleIncomingDeepLink(initialUrl);
      }
    });
    return () => subscription.remove();
  }, []);

  const baseTheme = themeMode === 'dark' ? DarkTheme : DefaultTheme;
  const navigationTheme = {
    ...baseTheme,
    colors: {
      ...baseTheme.colors,
      background: palette.background,
      card: palette.surface,
      text: palette.textPrimary,
      border: palette.border,
      primary: palette.primary,
    },
  };

  return (
    <NavigationContainer ref={navigationRef} theme={navigationTheme}>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        {!isHydrated ? (
          <Stack.Screen name="Splash" component={SplashScreen} />
        ) : !hasCompletedOnboarding ? (
          <Stack.Screen name="Onboarding" component={OnboardingScreen} />
        ) : !isAuthenticated ? (
          <Stack.Screen name="AuthStack" component={AuthStack} />
        ) : (
          <>
            <Stack.Screen name="MainTabs" component={BottomTabNavigator} />
            <Stack.Screen name="Notifications" component={NotificationScreen} />
            <Stack.Screen name="Profile" component={ProfileScreen} />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
};
