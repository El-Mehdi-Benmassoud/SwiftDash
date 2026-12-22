/// <reference types="expo" />
/// <reference types="react-native" />
/// <reference types="@testing-library/react-native" />
/// <reference types="jest" />

declare module '*.png' {
  const value: string;
  export default value;
}

declare module '*.jpg' {
  const value: string;
  export default value;
}
