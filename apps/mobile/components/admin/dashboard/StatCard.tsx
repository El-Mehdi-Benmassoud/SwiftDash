import { View, Text, StyleSheet, TextStyle, ViewStyle } from 'react-native';

interface StatCardProps {
  label: string;
  value: number | string;
  style?: ViewStyle;
  labelStyle?: TextStyle;
  valueStyle?: TextStyle;
}

export const StatCard = ({ label, value, style, labelStyle, valueStyle }: StatCardProps) => (
  <View style={[styles.card, style]}>
    <Text style={[styles.label, labelStyle]}>{label}</Text>
    <Text style={[styles.value, valueStyle]}>{value}</Text>
  </View>
);

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    minWidth: 140,
  },
  label: { fontSize: 13, color: '#475569', marginBottom: 6 },
  value: { fontSize: 22, fontWeight: '700', color: '#0F172A' },
});
