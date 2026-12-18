import { StyleSheet } from 'react-native';
import { theme } from '../../global/styles/theme';

export const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: theme.colors.backgroundColor, paddingHorizontal: 16 },
  header: { flexDirection: 'row', alignItems: 'center', paddingVertical: 12 },
  title: { color: theme.colors.heading, fontSize: 28, fontWeight: 'bold' },
  folder: { color: theme.colors.muted, fontSize: 13 },
  smallButton: { borderColor: theme.colors.primary, borderWidth: 1, borderRadius: 6, padding: 8 },
  smallButtonText: { color: theme.colors.heading },
  search: {
    backgroundColor: theme.colors.card,
    color: theme.colors.text,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 16,
    marginBottom: 8,
  },
  item: { paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: theme.colors.card },
  itemTitle: { color: theme.colors.text, fontSize: 18 },
  itemHit: { color: theme.colors.chord, fontSize: 14, marginTop: 2, fontStyle: 'italic' },
  indexing: { color: theme.colors.muted, fontSize: 12, marginBottom: 6 },
  itemSub: { color: theme.colors.muted, fontSize: 12, marginTop: 2 },
  empty: { color: theme.colors.muted, textAlign: 'center', marginTop: 40, fontSize: 16 },
});
