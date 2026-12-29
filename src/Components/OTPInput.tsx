import React from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';
import { useAppSelector } from '../Redux/hooks';
import { getThemePalette, radii, spacing, textStyles } from '../theme';

export interface OTPInputProps {
  value: string;
  onChange: (nextValue: string) => void;
  length?: number;
  secure?: boolean;
}

export const OTPInput: React.FC<OTPInputProps> = ({
  value,
  onChange,
  length = 6,
  secure = false,
}) => {
  const themeMode = useAppSelector(state => state.settings.themeMode);
  const palette = getThemePalette(themeMode);

  const sanitized = value.replace(/\D/g, '').slice(0, length);

  return (
    <View style={styles.container}>
      <TextInput
        value={sanitized}
        onChangeText={text => onChange(text.replace(/\D/g, '').slice(0, length))}
        keyboardType="number-pad"
        maxLength={length}
        caretHidden
        style={styles.hiddenInput}
        accessibilityLabel="One-time security code input"
      />
      <View style={styles.boxes} pointerEvents="none">
        {Array.from({ length }).map((_, index) => {
          const char = sanitized[index];
          const isFocused = index === sanitized.length;
          return (
            <View
              key={index}
              style={[
                styles.box,
                {
                  backgroundColor: palette.surfaceElevated,
                  borderColor: isFocused
                    ? palette.accent
                    : char
                      ? palette.primary
                      : palette.border,
                },
              ]}
            >
              <Text style={[textStyles.h2, { color: palette.textPrimary }]}>
                {char ? (secure ? '•' : char) : ''}
              </Text>
            </View>
          );
        })}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'relative',
    width: '100%',
  },
  hiddenInput: {
    ...StyleSheet.absoluteFillObject,
    opacity: 0.02,
    zIndex: 2,
  },
  boxes: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: spacing.xs,
  },
  box: {
    flex: 1,
    height: 54,
    borderRadius: radii.sm,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
