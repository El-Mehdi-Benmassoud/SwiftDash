import { View, StyleSheet } from 'react-native';
import { ListItem } from '@/components/ui/ListItem';
import { Badge } from '@/components/ui/Badge';

export interface AlertItem {
  type: string;
  driverUserId?: string | null;
  orderId?: string | null;
  message?: string | null;
}

interface AlertsListProps {
  alerts: AlertItem[];
}

export const AlertsList = ({ alerts }: AlertsListProps) => {
  if (alerts.length === 0) {
    return null;
  }
  return (
    <View style={styles.list}>
      {alerts.map((alert, idx) => (
        <ListItem
          key={idx}
          title={alert.type}
          subtitle={alert.message || undefined}
          rightElement={<Badge variant="danger" text="ACTIVE" />}
        />
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  list: { gap: 8 },
});
