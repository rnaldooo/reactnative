// Acesso à pasta de cifras usando a API nova do expo-file-system (File / Directory).
import { Directory, File, Paths } from 'expo-file-system';
import { decodeText } from './decode';
import { lyricsOnly } from './chords';

export type Song = {
  title: string; // nome do arquivo sem ".txt"
  subfolder: string; // subpasta relativa ("" se estiver na raiz)
  file: File;
  parent: Directory;
};

const CONFIG = () => new File(Paths.document, 'config-cifras.json');

type Config = { folderUri?: string };

function readConfig(): Config {
  try {
    const f = CONFIG();
    return f.exists ? (JSON.parse(f.textSync()) as Config) : {};
  } catch {
    return {};
  }
}

function writeConfig(c: Config) {
  const f = CONFIG();
  if (!f.exists) f.create();
  f.write(JSON.stringify(c));
}

/** Abre o seletor de pastas do sistema. No Android a permissão fica salva (persistente). */
export async function pickFolder(): Promise<Directory | null> {
  try {
    const dir = await Directory.pickDirectoryAsync();
    writeConfig({ ...readConfig(), folderUri: dir.uri });
    return dir;
  } catch (e) {
    // usuário cancelou ou o seletor não está disponível
    console.log('pickFolder', e);
    return null;
  }
}

/** Pasta usada na última vez, se ainda estiver acessível. */
export function savedFolder(): Directory | null {
  const uri = readConfig().folderUri;
  if (!uri) return null;
  try {
    const d = new Directory(uri);
    d.list(); // lança erro se a permissão foi perdida ou a pasta sumiu
    return d;
  } catch {
    return null;
  }
}

export function forgetFolder() {
  writeConfig({ ...readConfig(), folderUri: undefined });
}

/** Lista os .txt da pasta e de subpastas (até 3 níveis), em ordem alfabética. */
export function listSongs(root: Directory, maxDepth = 3): Song[] {
  const songs: Song[] = [];
  const walk = (dir: Directory, rel: string, depth: number) => {
    let entries: (File | Directory)[] = [];
    try {
      entries = dir.list();
    } catch {
      return;
    }
    for (const e of entries) {
      if (e instanceof Directory) {
        if (depth < maxDepth) walk(e, rel ? `${rel}/${e.name}` : e.name, depth + 1);
      } else if (e.name.toLowerCase().endsWith('.txt')) {
        songs.push({ title: e.name.replace(/\.txt$/i, ''), subfolder: rel, file: e, parent: dir });
      }
    }
  };
  walk(root, '', 0);
  return songs.sort((a, b) =>
    (a.subfolder + '/' + a.title).localeCompare(b.subfolder + '/' + b.title, 'pt-BR', { sensitivity: 'base' })
  );
}

export async function readSong(song: Song) {
  return decodeText(await song.file.bytes());
}

/**
 * Salva o texto (sempre em UTF-8).
 * Escreve primeiro num arquivo novo e só depois apaga o antigo e renomeia, para não perder a
 * cifra se algo falhar no meio. Também evita um problema conhecido do Android, em que gravar
 * por cima de um documento escolhido pelo seletor pode não truncar o final do arquivo antigo.
 */
export async function saveSong(song: Song, text: string): Promise<Song> {
  const finalName = song.file.name;
  const temp = song.parent.createFile(`${song.title}.salvando-${Date.now()}.txt`, 'text/plain');
  await temp.write(text);
  song.file.delete();
  temp.rename(finalName);
  // depois de renomear, procuramos o arquivo de novo para ter a referência atualizada
  const fresh =
    song.parent.list().find((e): e is File => e instanceof File && e.name === finalName) ?? temp;
  return { ...song, file: fresh };
}

/**
 * Lê a letra de todas as músicas (sem acordes) para a busca por trecho.
 * Vai entregando o resultado aos poucos via onProgress para não travar a tela.
 */
export async function loadLyrics(
  songs: Song[],
  onProgress: (map: Map<string, string>) => void
): Promise<Map<string, string>> {
  const map = new Map<string, string>();
  for (let i = 0; i < songs.length; i++) {
    try {
      const { text } = await readSong(songs[i]);
      map.set(songs[i].file.uri, lyricsOnly(text));
    } catch {
      // arquivo ilegível: fica fora da busca por letra
    }
    if (i % 25 === 24) onProgress(new Map(map));
  }
  onProgress(new Map(map));
  return map;
}
