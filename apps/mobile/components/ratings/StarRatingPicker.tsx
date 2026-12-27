import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import type { ViewStyle } from 'react-native';

export interface StarRatingPickerProps {
  /** Currently selected rating (1-5). Undefined means no rating selected yet. */
  value?: number;
  /** Callback fired when the user selects a new rating (1-5). */
  onChange: (value: number) => void;
  /** When true, stars cannot be toggled. */
  readOnly?: boolean;
  /** Size of each star in pixels. */
  size?: number;
  /** Color of an unselected star. */
  inactiveColor?: string;
  /** Color of a selected star. */
  activeColor?: string;
  /** testID for the root view (testing). */
  testID?: string;
}

const DEFAULT_SIZE = 32;
const INACTIVE_COLOR = '#E5E5EA';
const ACTIVE_COLOR = '#F0C419';
const RATINGS = [1, 2, 3, 4, 5] as const;

/**
 * 1-5 star rating picker. Only values 1-5 can ever be selected, which matches
 * the frozen `rateOrder` contract (orderRating/driverRating are integers 1-5).
 */
export function StarRatingPicker({
  value,
  onChange,
  readOnly = false,
  size = DEFAULT_SIZE,
  inactiveColor = INACTIVE_COLOR,
  activeColor = ACTIVE_COLOR,
  testID,
}: StarRatingPickerProps) {
  const selected = value != null ? Math.min(5, Math.max(1, value)) : 0;

  const press = (rating: number) => {
    if (readOnly) {
      return;
    }
    onChange(rating);
  };

  return (
    <View style={styles.container} testID={testID}>
      {RATINGS.map(rating => (
        <TouchableOpacity
          key={rating}
          style={styles.star}
          onPress={() => press(rating)}
          disabled={readOnly}
          activeOpacity={0.7}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          testID={`star-${rating}`}
        >
          <Text
            style={
              [
                styles.starText,
                { fontSize: size, color: rating <= selected ? activeColor : inactiveColor },
              ] as ViewStyle[]
            }
          >
            {rating <= selected ? '\u2605' : '\u2606'}
          </Text>
        </TouchableOpacity>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flexDirection: 'row', justifyContent: 'center', gap: 4 },
  star: { padding: 4 },
  starText: { textAlign: 'center' },
});
