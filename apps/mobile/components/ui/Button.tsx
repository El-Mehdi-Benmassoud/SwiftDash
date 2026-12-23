import { TouchableOpacity, Text, StyleSheet, ViewStyle, TextStyle } from 'react-native';

export interface ButtonProps {
  title: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'outline';
  disabled?: boolean;
  style?: ViewStyle;
}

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
  } as Record<string, ViewStyle>,
  buttonText: {
    primary: { color: '#fff', fontSize: 16, fontWeight: '600', textAlign: 'center' },
    secondary: { color: '#fff', fontSize: 16, fontWeight: '600', textAlign: 'center' },
    outline: { color: '#007AFF', fontSize: 16, fontWeight: '600', textAlign: 'center' },
    disabled: { opacity: 0.5 },
  } as Record<string, TextStyle>,
});

export function Button({
  title,
  onPress,
  variant = 'primary',
  disabled = false,
  style,
}: ButtonProps) {
  return (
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
}
