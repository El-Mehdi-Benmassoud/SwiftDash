import { View, Text, StyleSheet, TextStyle, ViewStyle } from 'react-native';

export interface BadgeProps {
  text: string;
  variant?: 'success' | 'warning' | 'danger' | 'info';
  style?: ViewStyle;
}

export const Badge = ({ text, variant = 'info', style }: BadgeProps) => (
  <View style={[styles.container, styles[variant], style]}>
    <Text style={styles.text}>{text}</Text>
  </View>
);

const styles = StyleSheet.create({
  container: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 12 },
  text: { fontSize: 12, fontWeight: '600', color: '#fff' },
  success: { backgroundColor: '#34C759' },
  warning: { backgroundColor: '#FF9500' },
  danger: { backgroundColor: '#FF3B30' },
  info: { backgroundColor: '#007AFF' },
});
