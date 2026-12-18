import React, { useEffect, useMemo, useState } from 'react';
import { BackHandler, FlatList, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import type { Song } from '../../lib/storage';
import { findLine, norm } from '../../lib/slides';
import { styles } from './styles';

type Props = {
  folderName: string;
  songs: Song[];
  onOpen: (song: Song) => void;
  onRefresh: () => void;
  onBack: () => void; // volta para a tela inicial
  refreshing: boolean;
  lyrics: Map<string, string>; // uri -> letra sem acordes (para busca por trecho)
};


export function Musicas({ folderName, songs, onOpen, onRefresh, onBack, refreshing, lyrics }: Props) {
  const [query, setQuery] = useState('');
  // botão voltar do Android: limpa a busca primeiro, depois volta ao início
  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      if (query) setQuery('');
      else onBack();
      return true;
    });
    return () => sub.remove();
  }, [query, onBack]);
  // busca no título e, se não achar, dentro da letra (mostra o trecho encontrado)
  const filtered = useMemo(() => {
    const q = norm(query.trim());
    if (!q) return songs.map((song) => ({ song, hit: null as string | null }));
    const byTitle: { song: Song; hit: string | null }[] = [];
    const byLyrics: { song: Song; hit: string | null }[] = [];
    for (const song of songs) {
      if (norm(song.subfolder + ' ' + song.title).includes(q)) byTitle.push({ song, hit: null });
      else {
        const text = lyrics.get(song.file.uri);
        const hit = text ? findLine(text, q) : null;
        if (hit) byLyrics.push({ song, hit });
      }
    }
    return [...byTitle, ...byLyrics];
  }, [songs, query, lyrics]);
  const indexing = lyrics.size < songs.length;

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={onBack} hitSlop={12} style={{ marginRight: 12 }}>
          <Ionicons name="arrow-back" size={26} color={styles.title.color} />
        </TouchableOpacity>
        <View style={{ flex: 1 }}>
          <Text style={styles.title}>Músicas</Text>
          <Text style={styles.folder} numberOfLines={1}>
            {folderName} · {songs.length} arquivo(s)
          </Text>
        </View>
      </View>

      <TextInput
        style={styles.search}
        placeholder="Buscar por título ou trecho da letra..."
        placeholderTextColor="#7d86a8"
        value={query}
        onChangeText={setQuery}
      />

      {indexing && query.trim() ? (
        <Text style={styles.indexing}>
          Lendo as letras para a busca... {lyrics.size}/{songs.length}
        </Text>
      ) : null}

      <FlatList
        data={filtered}
        keyExtractor={(r) => r.song.file.uri}
        refreshing={refreshing}
        onRefresh={onRefresh}
        ListEmptyComponent={
          <Text style={styles.empty}>
            {songs.length === 0 ? 'Nenhum arquivo .txt encontrado nesta pasta.' : 'Nada encontrado.'}
          </Text>
        }
        renderItem={({ item: { song, hit } }) => (
          <TouchableOpacity style={styles.item} onPress={() => onOpen(song)} activeOpacity={0.6}>
            <Text style={styles.itemTitle}>{song.title}</Text>
            {hit ? (
              <Text style={styles.itemHit} numberOfLines={2}>
                “{hit}”
              </Text>
            ) : null}
            {song.subfolder ? <Text style={styles.itemSub}>{song.subfolder}</Text> : null}
          </TouchableOpacity>
        )}
      />
    </View>
  );
}
