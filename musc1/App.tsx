import React, { useCallback, useEffect, useState } from 'react';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import type { Directory } from 'expo-file-system';
import { theme } from './src/global/styles/theme';
import { Inicial } from './src/screens/Inicial';
import { Musicas } from './src/screens/Musicas';
import { Cifras } from './src/screens/Cifras';
import { Projetor } from './src/screens/Projetor';
import { Configuracoes } from './src/screens/Configuracoes';
import { forgetFolder, listSongs, loadLyrics, pickFolder, savedFolder, type Song } from './src/lib/storage';

type Page = 'inicio' | 'livro' | 'config';

export default function App() {
  const [folder, setFolder] = useState<Directory | null>(null);
  const [songs, setSongs] = useState<Song[]>([]);
  const [current, setCurrent] = useState<Song | null>(null);
  const [loading, setLoading] = useState(true);
  const [lyrics, setLyrics] = useState<Map<string, string>>(new Map());
  const [projecting, setProjecting] = useState<{ title: string; text: string } | null>(null);
  const [page, setPage] = useState<Page>('inicio');
  const [configMsg, setConfigMsg] = useState<string | null>(null);

  // depois de listar, lê as letras em segundo plano para a busca por trecho
  useEffect(() => {
    let alive = true;
    setLyrics(new Map());
    if (songs.length) loadLyrics(songs, (m) => alive && setLyrics(m));
    return () => {
      alive = false;
    };
  }, [songs]);

  const load = useCallback((dir: Directory) => {
    setLoading(true);
    // deixa a tela de carregamento aparecer antes de ler a pasta
    setTimeout(() => {
      setSongs(listSongs(dir));
      setFolder(dir);
      setLoading(false);
    }, 50);
  }, []);

  useEffect(() => {
    const dir = savedFolder();
    if (dir) load(dir);
    else setLoading(false);
  }, [load]);

  const choose = async () => {
    const dir = await pickFolder();
    if (dir) {
      setConfigMsg(null);
      load(dir);
    }
  };

  const forget = () => {
    forgetFolder();
    setFolder(null);
    setSongs([]);
  };

  const openBook = () => {
    if (folder) setPage('livro');
    else {
      setConfigMsg('Escolha primeiro a pasta onde estão as cifras.');
      setPage('config');
    }
  };

  const goHome = useCallback(() => {
    setConfigMsg(null);
    setPage('inicio');
  }, []);

  if (projecting) {
    // fica dentro do SafeAreaProvider para saber onde estão o recorte da câmera e as barras
    return (
      <SafeAreaProvider>
        <Projetor title={projecting.title} text={projecting.text} onClose={() => setProjecting(null)} />
      </SafeAreaProvider>
    );
  }

  let screen: React.ReactNode;
  if (current) {
    screen = (
      <Cifras
        song={current}
        onBack={() => setCurrent(null)}
        onProject={(title, text) => setProjecting({ title, text })}
        onSaved={(updated) => {
          setCurrent(updated);
          if (folder) setSongs(listSongs(folder));
        }}
      />
    );
  } else if (page === 'livro' && folder) {
    screen = (
      <Musicas
        folderName={decodeURIComponent(folder.name)}
        songs={songs}
        onOpen={setCurrent}
        onRefresh={() => load(folder)}
        onBack={goHome}
        refreshing={loading}
        lyrics={lyrics}
      />
    );
  } else if (page === 'config') {
    screen = (
      <Configuracoes
        folderName={folder ? decodeURIComponent(folder.name) : null}
        songCount={songs.length}
        message={configMsg}
        onPickFolder={choose}
        onForgetFolder={forget}
        onBack={goHome}
      />
    );
  } else {
    screen = <Inicial loading={loading} onBook={openBook} onSettings={() => setPage('config')} />;
  }

  return (
    <SafeAreaProvider>
      <SafeAreaView style={{ flex: 1, backgroundColor: theme.colors.backgroundColor }}>
        <StatusBar style="light" />
        {screen}
      </SafeAreaView>
    </SafeAreaProvider>
  );
}
