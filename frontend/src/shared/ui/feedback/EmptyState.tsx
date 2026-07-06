import React from 'react';
import { View, Text, StyleProp, ViewStyle } from 'react-native';
import { useColors } from '@theme';

interface EmptyStateProps {
  icon?: React.ReactNode;
  title: string;
  subtitle?: string;
  action?: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  compact?: boolean;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  icon,
  title,
  subtitle,
  action,
  style,
  compact = false,
}) => {
  const colors = useColors();

  if (compact) {
    return (
      <View style={[{
        alignItems: 'center', justifyContent: 'center',
        paddingVertical: 32, paddingHorizontal: 24, gap: 8,
      }, style as any]}>
        {icon && <View style={{ marginBottom: 4, opacity: 0.5 }}>{icon}</View>}
        <Text style={{
          fontSize: 15, fontWeight: '600',
          color: colors.text.secondary, textAlign: 'center',
        }}>{title}</Text>
        {subtitle && (
          <Text style={{
            fontSize: 13, marginTop: 4,
            color: colors.text.tertiary, textAlign: 'center',
          }}>{subtitle}</Text>
        )}
        {action && <View style={{ marginTop: 8 }}>{action}</View>}
      </View>
    );
  }

  return (
    <View style={[{
      flex: 1, alignItems: 'center', justifyContent: 'center',
      paddingVertical: 48, paddingHorizontal: 32, gap: 12,
    }, style as any]}>
      {icon && <View style={{ marginBottom: 8, opacity: 0.8 }}>{icon}</View>}
      <Text style={{
        fontSize: 20, fontWeight: '700',
        color: colors.text.primary, textAlign: 'center', lineHeight: 28,
      }}>{title}</Text>
      {subtitle && (
        <Text style={{
          fontSize: 15, marginTop: 8,
          color: colors.text.secondary, textAlign: 'center', lineHeight: 22,
        }}>{subtitle}</Text>
      )}
      {action && <View style={{ marginTop: 16 }}>{action}</View>}
    </View>
  );
};