import { StyleSheet, Text, View } from 'react-native';
import { Card } from '@/components/ui/Card';
import { ListItem } from '@/components/ui/ListItem';
import { type DriverEarnings } from './useDriverEarnings';

interface EarningsSummaryProps {
  earnings: DriverEarnings;
}

interface BreakdownItem {
  label: string;
  trips: number;
  earned: number;
}

/**
 * Renders the earnings summary: total paid stat card plus daily and weekly
 * per-trip payout breakdowns.
 */
export function EarningsSummary({ earnings }: EarningsSummaryProps) {
  const { totalPaid, daily, weekly } = earnings;

  const renderBreakdown = (items: BreakdownItem[]) => {
    if (items.length === 0) {
      return <Text style={styles.empty}>No trips</Text>;
    }
    return items.map(item => (
      <ListItem
        key={item.label}
        title={item.label}
        subtitle={`${item.trips} trip${item.trips === 1 ? '' : 's'} · $${item.earned.toFixed(2)}`}
        rightElement={<Text style={styles.payout}>{`+$${item.earned.toFixed(2)}`}</Text>}
      />
    ));
  };

  return (
    <View style={styles.container}>
      <Card style={styles.statCard}>
        <Text style={styles.statLabel}>Total Paid</Text>
        <Text style={styles.statAmount}>{'$' + totalPaid.toFixed(2)}</Text>
      </Card>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Daily Payouts</Text>
        {renderBreakdown(daily.map(d => ({ label: d.date, trips: d.trips, earned: d.earned })))}
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Weekly Summary</Text>
        {renderBreakdown(weekly.map(w => ({ label: w.week, trips: w.trips, earned: w.earned })))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: 16, padding: 16 },
  statCard: { marginBottom: 8 },
  statLabel: { fontSize: 14, color: '#8E8E93', marginBottom: 4 },
  statAmount: { fontSize: 32, fontWeight: '700', color: '#111' },
  section: { gap: 8 },
  sectionTitle: { fontSize: 16, fontWeight: '600', color: '#111', marginBottom: 4 },
  empty: { fontSize: 14, color: '#8E8E93' },
  payout: { fontWeight: '600', color: '#007AFF' },
});
