import { TextInput, View, Text, StyleSheet, TextStyle } from 'react-native';

export interface PinEntryProps {
  value: string;
  onChangeText: (text: string) => void;
  disabled?: boolean;
  error?: string;
}

const DIGIT_COUNT = 4;

/**
 * 4-digit customer PIN entry for proof of delivery.
 *
 * Accepts only digits, capped at DIGIT_COUNT characters, and validates that the
 * entered value is exactly 4 digits before submission.
 */
export function PinEntry({ value, onChangeText, disabled = false, error }: PinEntryProps) {
  const handleChangeText = (text: string) => {
    // Only allow digits.
    const digits = text.replace(/\D/g, '');
    onChangeText(digits.slice(0, DIGIT_COUNT));
  };

  const isComplete = value.length === DIGIT_COUNT;
  const labelStyle: TextStyle = {
    fontSize: 15,
    fontWeight: '600',
    color: '#111',
    marginBottom: 6,
  };

  return (
    <View style={styles.container}>
      <Text style={labelStyle}>Customer PIN</Text>
      <TextInput
        value={value}
        onChangeText={handleChangeText}
        keyboardType="numeric"
        maxLength={DIGIT_COUNT}
        autoCapitalize="none"
        autoCorrect={false}
        editable={!disabled}
        style={[styles.input, disabled ? { color: '#ADB5BD' } : undefined]}
        placeholder="1234"
      />
      <Text style={styles.hint}>{`${value.length}/${DIGIT_COUNT} digits`}</Text>
      {error && <Text style={styles.errorText}>{error}</Text>}
      {!error && !isComplete && (
        <Text style={styles.hint}>Enter the 4-digit PIN shown to you by the customer.</Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { marginBottom: 16 },
  hint: { fontSize: 13, color: '#8E8E93', marginTop: 4, marginBottom: 8 },
  errorText: { fontSize: 13, color: '#FF3B30', marginTop: 4, marginBottom: 8 },
  input: {
    borderWidth: 2,
    borderColor: '#DDD',
    borderRadius: 10,
    paddingVertical: 16,
    paddingHorizontal: 16,
    fontSize: 24,
    fontWeight: '600',
    letterSpacing: 8,
    textAlign: 'center',
    color: '#111',
    backgroundColor: '#fff',
  },
});
