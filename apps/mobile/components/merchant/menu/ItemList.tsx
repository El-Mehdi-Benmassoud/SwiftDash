import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { ListItem } from '@/components/ui/ListItem';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import type { MenuItem } from '@swiftdash/shared';

export interface ItemListProps {
  items: MenuItem[];
  onEdit: (item: MenuItem) => void;
  onDelete: (id: string) => void;
  onToggle: (item: MenuItem) => void;
}

export function ItemList({ items, onEdit, onDelete, onToggle }: ItemListProps) {
  if (items.length === 0) {
    return null;
  }

  return (
    <View style={styles.list}>
      {items.map(item => (
        <ListItem
          key={item.id}
          title={item.name}
          subtitle={`$${item.price.toFixed(2)}  •  Sort order: ${item.sortOrder}`}
          rightElement={
            <View style={styles.actions}>
              <Badge
                text={item.isAvailable ? 'Available' : 'Out of Stock'}
                variant={item.isAvailable ? 'success' : 'warning'}
              />
              <TouchableOpacity
                style={styles.toggleButton}
                onPress={() => onToggle(item)}
                activeOpacity={0.7}
              >
                <Text style={styles.toggleText}>{item.isAvailable ? 'Hide' : 'Publish'}</Text>
              </TouchableOpacity>
              <View style={styles.iconButtonRow}>
                <TouchableEdit onPress={() => onEdit(item)} />
                <TouchableDelete onPress={() => onDelete(item.id)} />
              </View>
            </View>
          }
        />
      ))}
    </View>
  );
}

function TouchableEdit({ onPress }: { onPress: () => void }) {
  return <Button title="Edit" onPress={onPress} variant="outline" style={styles.iconButton} />;
}

function TouchableDelete({ onPress }: { onPress: () => void }) {
  return <Button title="Delete" onPress={onPress} variant="outline" style={styles.iconButton} />;
}

const styles = StyleSheet.create({
  list: { gap: 8 },
  actions: { gap: 8, alignItems: 'center', flex: 1, flexWrap: 'wrap' },
  toggleButton: {
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderWidth: 1,
    borderColor: '#E5E5EA',
    borderRadius: 6,
    backgroundColor: '#fff',
  },
  toggleText: { fontSize: 12, fontWeight: '600', color: '#007AFF' },
  iconButtonRow: { gap: 6 },
  iconButton: {
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderWidth: 1,
    borderColor: '#E5E5EA',
    borderRadius: 6,
    backgroundColor: '#fff',
  },
});
