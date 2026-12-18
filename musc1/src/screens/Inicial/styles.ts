import { StyleSheet } from 'react-native';
import { theme } from '../../global/styles/theme';

export const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: theme.colors.backgroundColor },
  gear: {
    position: 'absolute',
    top: 12,
    right: 16,
    zIndex: 2,
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: 'rgba(255,255,255,0.12)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  gearIcon: { color: theme.colors.highlight },
  image: { width: '100%', height: 300 },
  content: { flex: 1, paddingHorizontal: 40, marginTop: -30, alignItems: 'center' },
  title: { color: theme.colors.heading, fontSize: 44, fontWeight: 'bold', textAlign: 'center' },
  subtitle: {
    color: theme.colors.heading,
    fontSize: 17,
    textAlign: 'center',
    lineHeight: 28,
    marginTop: 8,
    marginBottom: 24,
  },
  version: { color: theme.colors.heading, fontSize: 15, textAlign: 'center', marginTop: 32 },
});
