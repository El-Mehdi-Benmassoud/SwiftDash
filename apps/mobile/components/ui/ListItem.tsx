import { View, Text, StyleSheet, TextStyle, ViewStyle } from 'react-native';
import { Pressable } from 'react-native';

export interface ListItemProps {
  title: string;
  subtitle?: string;
  onPress?: () => void;
  style?: ViewStyle;
  titleStyle?: TextStyle;
  subtitleStyle?: TextStyle;
  rightElement?: React.ReactNode;
}

export const ListItem = ({
  title,
  subtitle,
  onPress,
  style,
  titleStyle,
  subtitleStyle,
  rightElement,
}: ListItemProps) => (
  <Pressable style={[styles.container, style]} onPress={onPress}>
    <View style={styles.content}>
      <Text style={[styles.title, titleStyle]}>{title}</Text>
      {subtitle && <Text style={[styles.subtitle, subtitleStyle]}>{subtitle}</Text>}
    </View>
    {rightElement && <View style={styles.right}>{rightElement}</View>}
  </Pressable>
);

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  content: { flex: 1 },
  title: { fontSize: 16, fontWeight: '500', color: '#000' },
  subtitle: { fontSize: 14, color: '#8E8E93', marginTop: 2 },
  right: { marginLeft: 12 },
});
