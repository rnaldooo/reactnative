import { StyleSheet } from 'react-native';
import { theme } from '../../global/styles/theme';

export const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: theme.colors.backgroundColor },
  header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 12 },
  back: { marginRight: 12 },
  title: { color: theme.colors.heading, fontSize: 26, fontWeight: 'bold' },
  body: { paddingHorizontal: 20, paddingBottom: 40 },
  message: {
    color: theme.colors.heading,
    backgroundColor: theme.colors.line,
    borderRadius: 8,
    padding: 12,
    marginBottom: 8,
    fontSize: 15,
  },
  section: {
    color: theme.colors.muted,
    fontSize: 13,
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginTop: 24,
    marginBottom: 8,
  },
  card: { backgroundColor: theme.colors.card, borderRadius: 8, padding: 14 },
  value: { color: theme.colors.text, fontSize: 17, fontWeight: '600' },
  hint: { color: theme.colors.muted, fontSize: 14, marginTop: 2, lineHeight: 20 },
  linkBtn: { alignSelf: 'center', padding: 12, marginTop: 4 },
  link: { color: theme.colors.muted, textDecorationLine: 'underline', fontSize: 14 },
  version: { color: theme.colors.muted, fontSize: 13, textAlign: 'center', marginTop: 40 },
});
