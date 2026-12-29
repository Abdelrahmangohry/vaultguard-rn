import { createNavigationContainerRef } from '@react-navigation/native';
import { parseDeepLink, type ParsedDeepLink } from '../utils/deepLinkService';

export type RootNavigationParamList = {
  Splash: undefined;
  Onboarding: undefined;
  AuthStack: undefined;
  MainTabs: {
    screen?: 'HomeTab' | 'TransfersTab' | 'CardsTab' | 'AnalyticsTab' | 'SettingsTab';
    params?: Record<string, unknown>;
  } | undefined;
  Notifications: undefined;
  Profile: undefined;
  ForceUpdate: undefined;
};

export const navigationRef = createNavigationContainerRef<RootNavigationParamList>();

export function navigateTo<RouteName extends keyof RootNavigationParamList>(
  name: RouteName,
  params?: RootNavigationParamList[RouteName],
): void {
  if (navigationRef.isReady()) {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (navigationRef.navigate as any)(name, params);
  }
}

export function handleIncomingDeepLink(url: string): ParsedDeepLink | null {
  const parsed = parseDeepLink(url);
  if (!parsed || !navigationRef.isReady()) {
    return parsed;
  }

  switch (parsed.route) {
    case 'Transfers':
      navigateTo('MainTabs', { screen: 'TransfersTab', params: parsed.params });
      break;
    case 'Cards':
      navigateTo('MainTabs', { screen: 'CardsTab', params: parsed.params });
      break;
    case 'Notifications':
      navigateTo('Notifications');
      break;
    case 'Settings':
      navigateTo('MainTabs', { screen: 'SettingsTab', params: parsed.params });
      break;
    case 'ReceiptDetail':
      navigateTo('MainTabs', { screen: 'HomeTab', params: parsed.params });
      break;
  }

  return parsed;
}
