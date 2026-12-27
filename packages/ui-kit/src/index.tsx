import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  ViewStyle,
  TouchableOpacity,
  Pressable,
} from 'react-native';

export interface ButtonProps {
  title: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'outline';
  disabled?: boolean;
  style?: ViewStyle;
}

export const Button = ({
  title,
  onPress,
  variant = 'primary',
  disabled = false,
  style,
}: ButtonProps) => (
  <TouchableOpacity
    style={[styles.button[variant], style, disabled && styles.button.disabled]}
    onPress={onPress}
    disabled={disabled}
    activeOpacity={0.7}
  >
    <Text style={[styles.buttonText[variant], disabled && styles.buttonText.disabled]}>
      {title}
    </Text>
  </TouchableOpacity>
);

export interface InputProps {
  placeholder: string;
  value: string;
  onChangeText: (text: string) => void;
  secureTextEntry?: boolean;
  style?: ViewStyle;
  keyboardType?: 'default' | 'email-address' | 'phone-pad' | 'numeric';
  autoCapitalize?: 'none' | 'words' | 'sentences' | 'characters';
  editable?: boolean;
}

export const Input = ({
  placeholder,
  value,
  onChangeText,
  secureTextEntry = false,
  style,
  keyboardType = 'default',
  autoCapitalize = 'sentences',
  editable = true,
}: InputProps) => (
  <View style={styles.inputContainer}>
    <TextInput
      placeholder={placeholder}
      value={value}
      onChangeText={onChangeText}
      secureTextEntry={secureTextEntry}
      style={[styles.input, style]}
      keyboardType={keyboardType}
      autoCapitalize={autoCapitalize}
      editable={editable}
    />
  </View>
);

export interface CardProps {
  children: React.ReactNode;
  style?: ViewStyle;
}

export const Card = ({ children, style }: CardProps) => (
  <View style={[styles.card, style]}>{children}</View>
);

export interface ListItemProps {
  title: string;
  subtitle?: string;
  onPress?: () => void;
  style?: ViewStyle;
  rightElement?: React.ReactNode;
}

export const ListItem = ({ title, subtitle, onPress, style, rightElement }: ListItemProps) => (
  <Pressable style={[styles.listItem, style]} onPress={onPress}>
    <View style={styles.listItemContent}>
      <Text style={styles.listItemTitle}>{title}</Text>
      {subtitle && <Text style={styles.listItemSubtitle}>{subtitle}</Text>}
    </View>
    {rightElement && <View style={styles.listItemRight}>{rightElement}</View>}
  </Pressable>
);

export interface BadgeProps {
  text: string;
  variant?: 'success' | 'warning' | 'danger' | 'info';
  style?: ViewStyle;
}

export const Badge = ({ text, variant = 'info', style }: BadgeProps) => (
  <View style={[styles.badgeContainer, styles.badge[variant], style]}>
    <Text style={styles.badgeText}>{text}</Text>
  </View>
);

export const LoadingState = () => (
  <View style={styles.loading}>
    <Text>Loading...</Text>
  </View>
);

export interface ErrorStateProps {
  message: string;
  onRetry?: () => void;
  retryText?: string;
}

export const ErrorState = ({ message, onRetry, retryText = 'Retry' }: ErrorStateProps) => (
  <View style={styles.error}>
    <Text style={styles.errorText}>{message}</Text>
    {onRetry && <Button title={retryText} onPress={onRetry} variant="primary" />}
  </View>
);

export interface EmptyStateProps {
  message: string;
  icon?: React.ReactNode;
}

export const EmptyState = ({ message, icon }: EmptyStateProps) => (
  <View style={styles.empty}>
    {icon}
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
    disabled: { opacity: 0.5 },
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
  listItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  listItemContent: { flex: 1 },
  listItemTitle: { fontSize: 16, fontWeight: '500', color: '#000' },
  listItemSubtitle: { fontSize: 14, color: '#8E8E93', marginTop: 2 },
  listItemRight: { marginLeft: 12 },
  badgeContainer: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 12 },
  badgeText: { fontSize: 12, fontWeight: '600', color: '#fff' },
  badge: {
    success: { backgroundColor: '#34C759' },
    warning: { backgroundColor: '#FF9500' },
    danger: { backgroundColor: '#FF3B30' },
    info: { backgroundColor: '#007AFF' },
  },
  loading: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  error: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24 },
  errorText: { color: '#FF3B30', fontSize: 16, textAlign: 'center' },
  empty: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24 },
  emptyText: { color: '#8E8E93', fontSize: 16, textAlign: 'center' },
});
