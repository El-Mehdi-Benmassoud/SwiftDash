import React from 'react';
import { View, Text, StyleSheet, TextInput, ViewStyle } from 'react-native';

export const Button = ({
  title,
  onPress,
  variant = 'primary',
  disabled = false,
  style,
}: {
  title: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'outline';
  disabled?: boolean;
  style?: ViewStyle;
}) => (
  <View style={[styles.button[variant], style]}>
    <Text
      style={[styles.buttonText[variant], disabled && styles.buttonText.disabled]}
      onPress={onPress}
    >
      {title}
    </Text>
  </View>
);

export const Input = ({
  placeholder,
  value,
  onChangeText,
  secureTextEntry = false,
  style,
}: {
  placeholder: string;
  value: string;
  onChangeText: (text: string) => void;
  secureTextEntry?: boolean;
  style?: ViewStyle;
}) => (
  <View style={styles.inputContainer}>
    <TextInput
      placeholder={placeholder}
      value={value}
      onChangeText={onChangeText}
      secureTextEntry={secureTextEntry}
      style={[styles.input, style]}
    />
  </View>
);

export const Card = ({ children, style }: { children: React.ReactNode; style?: ViewStyle }) => (
  <View style={[styles.card, style]}>{children}</View>
);

export const LoadingState = () => (
  <View style={styles.loading}>
    <Text>Loading...</Text>
  </View>
);

export const ErrorState = ({ message }: { message: string }) => (
  <View style={styles.error}>
    <Text style={styles.errorText}>{message}</Text>
  </View>
);

export const EmptyState = ({ message }: { message: string }) => (
  <View style={styles.empty}>
    <Text style={styles.emptyText}>{message}</Text>
  </View>
);

const styles = StyleSheet.create({
  button: {
    primary: {
      backgroundColor: '#007AFF',
      paddingVertical: 14,
      paddingHorizontal: 24,
      borderRadius: 8,
    },
    secondary: {
      backgroundColor: '#34C759',
      paddingVertical: 14,
      paddingHorizontal: 24,
      borderRadius: 8,
    },
    outline: {
      backgroundColor: 'transparent',
      borderWidth: 2,
      borderColor: '#007AFF',
      paddingVertical: 12,
      paddingHorizontal: 24,
      borderRadius: 8,
    },
  },
  buttonText: {
    primary: { color: '#fff', fontSize: 16, fontWeight: '600', textAlign: 'center' },
    secondary: { color: '#fff', fontSize: 16, fontWeight: '600', textAlign: 'center' },
    outline: { color: '#007AFF', fontSize: 16, fontWeight: '600', textAlign: 'center' },
    disabled: { opacity: 0.5 },
  },
  inputContainer: { marginBottom: 16 },
  input: { borderWidth: 1, borderColor: '#ccc', borderRadius: 8, padding: 16, fontSize: 16 },
  card: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  loading: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  error: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24 },
  errorText: { color: '#FF3B30', fontSize: 16, textAlign: 'center' },
  empty: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24 },
  emptyText: { color: '#8E8E93', fontSize: 16, textAlign: 'center' },
});
