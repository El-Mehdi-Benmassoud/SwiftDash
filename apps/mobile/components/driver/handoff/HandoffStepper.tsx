import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Badge } from '@/components/ui';

type Step =
  | 'created'
  | 'confirmed'
  | 'preparing'
  | 'ready_for_pickup'
  | 'picked_up'
  | 'out_for_delivery'
  | 'delivered';

const STEPS: Step[] = [
  'created',
  'confirmed',
  'preparing',
  'ready_for_pickup',
  'picked_up',
  'out_for_delivery',
  'delivered',
];

const STEP_LABEL: Record<Step, string> = {
  created: 'Created',
  confirmed: 'Confirmed',
  preparing: 'Preparing',
  ready_for_pickup: 'Ready for Pickup',
  picked_up: 'Picked Up',
  out_for_delivery: 'Out for Delivery',
  delivered: 'Delivered',
};

interface HandoffStepperProps {
  status: string;
}

export function HandoffStepper({ status }: HandoffStepperProps) {
  const currentIndex = STEPS.indexOf(status as Step);

  return (
    <View style={styles.container}>
      {STEPS.map((step, index) => {
        const isCompleted = index < currentIndex;
        const isCurrent = index === currentIndex;
        const isLast = index === STEPS.length - 1;

        return (
          <React.Fragment key={step}>
            <View style={styles.stepColumn}>
              <View
                style={[
                  styles.circle,
                  isCompleted && styles.circleCompleted,
                  isCurrent && styles.circleCurrent,
                ]}
              >
                {isCompleted ? (
                  <Text style={styles.checkText}>✓</Text>
                ) : (
                  <Text style={styles.stepText}>{index + 1}</Text>
                )}
              </View>
              <Text
                style={[
                  styles.label,
                  isCompleted && styles.labelCompleted,
                  isCurrent && styles.labelCurrent,
                ]}
              >
                {STEP_LABEL[step]}
              </Text>
            </View>
            {!isLast && <View style={styles.connector} />}
          </React.Fragment>
        );
      })}
      <Badge
        text={status.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase())}
        variant={status === 'cancelled' || status === 'payment_failed' ? 'danger' : 'info'}
        style={styles.statusBadge}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
    paddingHorizontal: 4,
  },
  stepColumn: {
    flex: 1,
    alignItems: 'center',
  },
  circle: {
    width: 26,
    height: 26,
    borderRadius: 13,
    borderWidth: 2,
    borderColor: '#8E8E93',
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 6,
  },
  circleCompleted: {
    borderColor: '#34C759',
    backgroundColor: '#34C759',
  },
  circleCurrent: {
    borderColor: '#007AFF',
    backgroundColor: '#007AFF',
  },
  checkText: { color: '#fff', fontSize: 14, fontWeight: '700' },
  stepText: { color: '#8E8E93', fontSize: 14, fontWeight: '700' },
  connector: {
    width: 2,
    height: 24,
    backgroundColor: '#8E8E93',
    alignSelf: 'center',
  },
  label: {
    fontSize: 12,
    color: '#8E8E93',
    textAlign: 'center',
    width: 70,
  },
  labelCompleted: { color: '#34C759', fontWeight: '600' },
  labelCurrent: { color: '#007AFF', fontWeight: '700' },
  statusBadge: { alignSelf: 'center', marginTop: 8 },
});
