import { StyleSheet } from 'react-native';

export const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000' },
  touchRow: { ...StyleSheet.absoluteFill, flexDirection: 'row' },
  half: { flex: 1 },
  center: { ...StyleSheet.absoluteFill, alignItems: 'center', justifyContent: 'center', padding: 16 },
  text: { color: '#fff', textAlign: 'center', fontWeight: 'bold', fontSize: 32 },
  bar: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 10,
    backgroundColor: 'rgba(0,0,0,0.6)',
  },
  close: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 6, backgroundColor: '#333' },
  barText: { color: '#bbb', fontSize: 14, flexShrink: 1 },
});
