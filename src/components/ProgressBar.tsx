import React from 'react';
import { View, Text, StyleSheet, ViewStyle } from 'react-native';
import { colors, typography, spacing, borderRadius } from '../theme';

interface ProgressBarProps {
  progress: number;
  label?: string;
  value?: string;
  showPercentage?: boolean;
  color?: string;
  style?: ViewStyle;
}

export function ProgressBar({
  progress,
  label,
  value,
  showPercentage = false,
  color = colors.primary,
  style,
}: ProgressBarProps) {
  const clampedProgress = Math.min(Math.max(progress, 0), 100);

  return (
    <View style={[styles.container, style]}>
      {(label || value) && (
        <View style={styles.header}>
          {label && <Text style={styles.label}>{label}</Text>}
          {value && <Text style={styles.value}>{value}</Text>}
          {showPercentage && (
            <Text style={styles.percentage}>{Math.round(clampedProgress)}%</Text>
          )}
        </View>
      )}
      <View style={styles.track}>
        <View
          style={[
            styles.fill,
            { width: `${clampedProgress}%`, backgroundColor: color },
          ]}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.xs,
  },
  label: {
    ...typography.small,
    color: colors.textSecondary,
  },
  value: {
    ...typography.small,
    color: colors.textPrimary,
    fontWeight: '600',
  },
  percentage: {
    ...typography.caption,
    color: colors.textMuted,
  },
  track: {
    height: 8,
    backgroundColor: colors.surfaceDark,
    borderRadius: borderRadius.full,
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    borderRadius: borderRadius.full,
  },
});
