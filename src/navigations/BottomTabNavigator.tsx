import React from 'react';
import { Text } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { useAppSelector } from '../Redux/hooks';
import { getThemePalette } from '../theme';
import { getTranslations } from '../utils/i18n';
import { HomeScreen } from '../Screens/HomeScreen';
import { TransfersScreen } from '../Screens/TransfersScreen';
import { CardsScreen } from '../Screens/CardsScreen';
import { AnalyticsScreen } from '../Screens/AnalyticsScreen';
import { SettingsScreen } from '../Screens/SettingsScreen';

export type BottomTabParamList = {
  HomeTab: undefined;
  TransfersTab: undefined;
  CardsTab: undefined;
  AnalyticsTab: undefined;
  SettingsTab: undefined;
};

const Tab = createBottomTabNavigator<BottomTabParamList>();

const TabGlyph: React.FC<{ glyph: string; color: string }> = ({ glyph, color }) => (
  <Text style={{ color, fontSize: 16, fontWeight: '700' }}>{glyph}</Text>
);

export const BottomTabNavigator: React.FC = () => {
  const themeMode = useAppSelector(state => state.settings.themeMode);
  const locale = useAppSelector(state => state.settings.locale);
  const palette = getThemePalette(themeMode);
  const t = getTranslations(locale);

  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: palette.accent,
        tabBarInactiveTintColor: palette.textMuted,
        tabBarStyle: {
          backgroundColor: palette.surface,
          borderTopColor: palette.border,
        },
      }}
    >
      <Tab.Screen
        name="HomeTab"
        component={HomeScreen}
        options={{
          title: t.tabs.home,
          tabBarIcon: ({ color }) => <TabGlyph glyph="◈" color={color} />,
        }}
      />
      <Tab.Screen
        name="TransfersTab"
        component={TransfersScreen}
        options={{
          title: t.tabs.transfers,
          tabBarIcon: ({ color }) => <TabGlyph glyph="⇄" color={color} />,
        }}
      />
      <Tab.Screen
        name="CardsTab"
        component={CardsScreen}
        options={{
          title: t.tabs.cards,
          tabBarIcon: ({ color }) => <TabGlyph glyph="⊞" color={color} />,
        }}
      />
      <Tab.Screen
        name="AnalyticsTab"
        component={AnalyticsScreen}
        options={{
          title: t.tabs.analytics,
          tabBarIcon: ({ color }) => <TabGlyph glyph="◷" color={color} />,
        }}
      />
      <Tab.Screen
        name="SettingsTab"
        component={SettingsScreen}
        options={{
          title: t.tabs.settings,
          tabBarIcon: ({ color }) => <TabGlyph glyph="⚙" color={color} />,
        }}
      />
    </Tab.Navigator>
  );
};
