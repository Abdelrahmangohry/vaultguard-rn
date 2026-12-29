import React from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { useAppSelector } from '../Redux/hooks';
import { getThemePalette, radii, spacing, textStyles } from '../theme';

export type AppButtonVariant = 'primary' | 'secondary' | 'outline' | 'danger' | 'ghost';

export interface AppButtonProps {
  title: string;
  onPress: () => void;
  variant?: AppButtonVariant;
  disabled?: boolean;
  loading?: boolean;
  style?: StyleProp<ViewStyle>;
  accessibilityLabel?: string;
}

export const AppButton: React.FC<AppButtonProps> = ({
  title,
  onPress,
  variant = 'primary',
  disabled = false,
  loading = false,
  style,
  accessibilityLabel,
}) => {
  const themeMode = useAppSelector(state => state.settings.themeMode);
  const palette = getThemePalette(themeMode);

  const backgroundColor =
    variant === 'primary'
      ? palette.primary
      : variant === 'secondary'
        ? palette.surfaceElevated
        : variant === 'danger'
          ? palette.danger
          : 'transparent';

  const borderColor =
    variant === 'outline'
      ? palette.borderStrong
      : variant === 'secondary'
        ? palette.border
        : 'transparent';

  const textColor =
    variant === 'primary' || variant === 'danger'
      ? palette.white
      : variant === 'ghost'
        ? palette.accent
        : palette.textPrimary;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? title}
      disabled={disabled || loading}
      onPress={onPress}
      style={({ pressed }) => [
        styles.base,
        {
          backgroundColor,
          borderColor,
          borderWidth: variant === 'outline' || variant === 'secondary' ? 1 : 0,
          opacity: disabled ? 0.45 : pressed ? 0.85 : 1,
        },
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator size="small" color={textColor} />
      ) : (
        <Text style={[textStyles.bodyMedium, { color: textColor }]}>{title}</Text>
      )}
    </Pressable>
  );
};

const styles = StyleSheet.create({
  base: {
    minHeight: 50,
    borderRadius: radii.sm,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
