import { Text, View, StyleSheet } from 'react-native';
import { Badge, Button, Card } from '@/components/ui';
import { User } from '@swiftdash/shared';

interface DriverProfileCardProps {
  driver: User | null;
  isOnline: boolean;
  isToggling: boolean;
  onToggle: () => void;
}

export function DriverProfileCard({
  driver,
  isOnline,
  isToggling,
  onToggle,
}: DriverProfileCardProps) {
  return (
    <Card style={styles.card}>
      <View style={styles.headerRow}>
        <View style={styles.info}>
          <Text style={styles.title}>{driver?.firstName ?? 'Driver'}</Text>
          <Text style={styles.subtitle}>{driver?.email}</Text>
        </View>
        <Badge text={isOnline ? 'Online' : 'Offline'} variant={isOnline ? 'success' : 'danger'} />
      </View>
      {driver && (
        <View style={styles.metaRow}>
          <Text style={styles.meta}>
            {driver.role} \u2022 {driver.phone}
          </Text>
        </View>
      )}
      <Button
        title={isOnline ? 'Go Offline' : 'Go Online'}
        onPress={onToggle}
        disabled={isToggling}
        variant={isOnline ? 'outline' : 'secondary'}
        style={styles.toggleButton}
      />
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { marginBottom: 16 },
  headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  info: { flex: 1 },
  title: { fontSize: 20, fontWeight: '700', color: '#111' },
  subtitle: { fontSize: 14, color: '#8E8E93', marginTop: 2 },
  metaRow: { marginTop: 8 },
  meta: { fontSize: 14, color: '#333' },
  toggleButton: { marginTop: 16, alignSelf: 'center' },
});
