import { View, StyleSheet } from 'react-native';
import { ListItem } from '@/components/ui/ListItem';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import type { MenuCategory } from '@swiftdash/shared';

export interface CategoryListProps {
  categories: MenuCategory[];
  onEdit: (category: MenuCategory) => void;
  onDelete: (id: string) => void;
}

export function CategoryList({ categories, onEdit, onDelete }: CategoryListProps) {
  if (categories.length === 0) {
    return null;
  }

  return (
    <View style={styles.list}>
      {categories.map(category => (
        <ListItem
          key={category.id}
          title={category.name}
          subtitle={`Sort order: ${category.sortOrder}`}
          rightElement={
            <View style={styles.actions}>
              <Badge
                text={category.isAvailable ? 'Available' : 'Hidden'}
                variant={category.isAvailable ? 'success' : 'info'}
              />
              <View style={styles.iconButtonRow}>
                <TouchableEdit onPress={() => onEdit(category)} />
                <TouchableDelete onPress={() => onDelete(category.id)} />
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
  actions: { gap: 8, alignItems: 'center' },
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
