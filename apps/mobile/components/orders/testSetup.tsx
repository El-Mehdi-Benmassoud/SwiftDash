/**
 * Test setup for order-history component tests.
 *
 * The repository's manual react-native mock (apps/mobile/__mocks__/react-native.js)
 * omits two APIs that @testing-library/react-native requires:
 *  1. StyleSheet.flatten (used by accessibility queries) -> patched in here.
 *  2. Switch (used by RNTL's host-component auto-detection) -> detection is bypassed
 *     by explicitly configuring host component names.
 *
 * Importing this file once per test file applies both fixes to the shared mocked
 * react-native module (moduleNameMapper routes react-native to the manual mock).
 */

import { StyleSheet } from 'react-native';
import { configure } from '@testing-library/react-native';

// RNTL accessibility queries call StyleSheet.flatten on every styled element.
if (!(StyleSheet as unknown as { flatten?: unknown }).flatten) {
  (StyleSheet as unknown as { flatten: (style: unknown) => unknown }).flatten = (style: unknown) =>
    style;
}

// Bypass RNTL host-component auto-detection (the mock does not define Switch).
configure({
  hostComponentNames: {
    text: 'span',
    textInput: 'input',
    image: 'img',
    switch: 'input',
    scrollView: 'div',
    modal: 'div',
  } as unknown as Record<string, string>,
} as any);
