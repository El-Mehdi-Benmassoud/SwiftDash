const React = require('react');

module.exports = {
  ...React,
  View: ({ children }) => React.createElement('View', null, children),
  Text: ({ children }) => React.createElement('Text', null, children),
  FlatList: ({ data, renderItem, keyExtractor }) => React.createElement('FlatList', null),
  Image: ({ source }) => React.createElement('Image', null),
  TouchableOpacity: ({ children }) => React.createElement('TouchableOpacity', null, children),
  StyleSheet: {
    create: styles => styles,
  },
  ActivityIndicator: ({ size, color }) => React.createElement('ActivityIndicator', null),
  Alert: {
    alert: jest.fn(),
  },
  ScrollView: ({ children }) => React.createElement('ScrollView', null, children),
};