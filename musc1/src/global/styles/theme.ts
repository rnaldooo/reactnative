import { Platform } from 'react-native';

export const theme = {
  colors: {
    backgroundColor: '#0d133d',
    card: '#161d4f',
    heading: '#dde3f0',
    text: '#eef1f8',
    muted: '#9aa3c2',
    primary: '#e51c44',
    line: '#991f36',
    chord: '#ffb347',
    highlight: '#abb1cc',
  },
  mono: Platform.select({ ios: 'Menlo', default: 'monospace' }),
};
