const React = require('react');

module.exports = {
  View: ({ children, ...props }) => React.createElement('div', props, children),
  Text: ({ children, ...props }) => React.createElement('span', props, children),
  Image: ({ children, ...props }) => React.createElement('img', props, children),
  ScrollView: ({ children, ...props }) => React.createElement('div', props, children),
  TouchableOpacity: ({ children, onPress, ...props }) =>
    React.createElement('div', { onClick: onPress, ...props }, children),
  ActivityIndicator: ({ ...props }) => React.createElement('div', props),
  Button: ({ children, onPress, ...props }) =>
    React.createElement('button', { onClick: onPress, ...props }, children),
  StyleSheet: {
    create: styles => styles,
  },
  Platform: {
    OS: 'ios',
    select: obj => obj.ios,
  },
  StatusBar: ({ children, ...props }) => React.createElement('div', props, children),
  KeyboardAvoidingView: ({ children, ...props }) =>
    React.createElement('div', props, children),
  SafeAreaView: ({ children, ...props }) => React.createElement('div', props, children),
  TextInput: ({ children, ...props }) => React.createElement('input', props, children),
  Pressable: ({ children, onPress, ...props }) =>
    React.createElement('div', { onClick: onPress, ...props }, children),
  FlatList: ({ children, data, renderItem, keyExtractor, ...props }) =>
    React.createElement('div', props, null),
  SectionList: ({ children, data, renderItem, keyExtractor, ...props }) =>
    React.createElement('div', props, null),
  Modal: ({ children, ...props }) => React.createElement('div', props, children),
  Dimensions: {
    get: () => ({ width: 375, height: 812 }),
  },
  PixelRatio: {
    get: () => 1,
    getFontScale: () => 1,
    roundToNearestPixel: v => v,
  },
  UIManager: {},
  LayoutAnimation: {},
  InteractionManager: {
    runAfterInteractions: cb => cb(),
  },
  NativeModules: {},
  findNodeHandle: node => node,
  measure: () => {},
  measureInWindow: () => {},
  measureLayout: () => {},
};