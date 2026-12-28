import { View, Text, StyleSheet, ViewStyle, TouchableOpacity } from 'react-native';
import { Badge } from '@/components/ui/Badge';

interface ZoneCardProps {
  name: string;
  baseDeliveryFee: number;
  isActive: boolean;
  onEdit: () => void;
  onDelete: () => void;
  style?: ViewStyle;
}

export const ZoneCard = ({
  name,
  baseDeliveryFee,
  isActive,
  onEdit,
  onDelete,
  style,
}: ZoneCardProps) => (
  <View style={[styles.card, style]}>
    <View style={styles.content}>
      <Text style={styles.name}>{name}</Text>
      <Text style={styles.meta}>
        ${baseDeliveryFee.toFixed(2)} delivery • {isActive ? 'Active' : 'Inactive'}
      </Text>
      <Badge variant={isActive ? 'success' : 'danger'} text={isActive ? 'Active' : 'Inactive'} />
    </View>
    <View style={styles.actions}>
      <TouchableOpacity style={styles.actionButton} onPress={onEdit}>
        <Text style={styles.actionText}>Edit</Text>
      </TouchableOpacity>
      <TouchableOpacity style={[styles.actionButton, styles.deleteButton]} onPress={onDelete}>
        <Text style={[styles.actionText, styles.deleteText]}>Delete</Text>
      </TouchableOpacity>
    </View>
  </View>
);

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  content: { flex: 1, marginRight: 12 },
  name: { fontSize: 16, fontWeight: '700', color: '#0F172A' },
  meta: { fontSize: 13, color: '#475569', marginTop: 2 },
  actions: { flexDirection: 'row', gap: 8 },
  actionButton: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 6,
    backgroundColor: '#FDF4F0',
  },
  actionText: { fontSize: 12, fontWeight: '700', color: '#EA580C' },
  deleteButton: { backgroundColor: '#FEE2E2' },
  deleteText: { color: '#FF3B30' },
});
