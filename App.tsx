import React, { useEffect } from 'react';
import { StatusBar, StyleSheet, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { Provider } from 'react-redux';
import { store } from './src/Redux/Store';
import { useAppDispatch, useAppSelector } from './src/Redux/hooks';
import { hydrateTheme, setLocale } from './src/Redux/Slices/settingsSlice';
import { getThemePalette } from './src/theme';
import { DeviceSecurityGate } from './src/Components/DeviceSecurityGate';
import { ForceUpdateGate } from './src/Components/ForceUpdateGate';
import { CheckConnectionDialog } from './src/Components/CheckConnectionDialog';
import { RootNavigator } from './src/navigations/RootNavigator';
import { PushNotificationService } from './src/Services/PushNotificationService';

const AppShell: React.FC = () => {
  const dispatch = useAppDispatch();
  const themeMode = useAppSelector(state => state.settings.themeMode);
  const locale = useAppSelector(state => state.settings.locale);
  const palette = getThemePalette(themeMode);

  useEffect(() => {
    dispatch(hydrateTheme(themeMode));
    dispatch(setLocale(locale));
    PushNotificationService.initialize();
    return () => {
      PushNotificationService.teardown();
    };
  }, [dispatch, locale, themeMode]);

  return (
    <View style={[styles.root, { backgroundColor: palette.background }]}>
      <StatusBar
        barStyle={themeMode === 'dark' ? 'light-content' : 'dark-content'}
        backgroundColor={palette.background}
      />
      <DeviceSecurityGate>
        <ForceUpdateGate>
          <RootNavigator />
        </ForceUpdateGate>
      </DeviceSecurityGate>
      <CheckConnectionDialog />
    </View>
  );
};

export const App: React.FC = () => {
  return (
    <Provider store={store}>
      <SafeAreaProvider>
        <AppShell />
      </SafeAreaProvider>
    </Provider>
  );
};

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
});

export default App;
