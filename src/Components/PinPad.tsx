import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useAppSelector } from '../Redux/hooks';
import { getThemePalette, radii, spacing, textStyles } from '../theme';

export interface PinPadProps {
  value: string;
  maxLength?: number;
  onChange: (nextPin: string) => void;
  onBiometricPress?: () => void;
}

const KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'BIO', '0', 'DEL'] as const;

export const PinPad: React.FC<PinPadProps> = ({
  value,
  maxLength = 6,
  onChange,
  onBiometricPress,
}) => {
  const themeMode = useAppSelector(state => state.settings.themeMode);
  const palette = getThemePalette(themeMode);

  const handleKey = (key: (typeof KEYS)[number]): void => {
    if (key === 'DEL') {
      onChange(value.slice(0, -1));
      return;
    }
    if (key === 'BIO') {
      onBiometricPress?.();
      return;
    }
    if (value.length < maxLength) {
      onChange(`${value}${key}`);
    }
  };

  return (
    <View style={styles.grid}>
      {KEYS.map(key => {
        const disabled = key === 'BIO' && !onBiometricPress;
        return (
          <Pressable
            key={key}
            disabled={disabled}
            onPress={() => handleKey(key)}
            style={({ pressed }) => [
              styles.key,
              {
                backgroundColor:
                  key === 'BIO' || key === 'DEL'
                    ? palette.surfaceMuted
                    : palette.surfaceElevated,
                borderColor: palette.border,
                opacity: disabled ? 0.3 : pressed ? 0.75 : 1,
              },
            ]}
          >
            <Text style={[textStyles.h3, { color: palette.textPrimary }]}>
              {key === 'DEL' ? '⌫' : key === 'BIO' ? '◎' : key}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
};

const styles = StyleSheet.create({
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    rowGap: spacing.sm,
  },
  key: {
    width: '31%',
    height: 54,
    borderRadius: radii.sm,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
