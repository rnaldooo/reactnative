// Divide a letra em "slides" para o modo projetor: uma estrofe por slide,
// quebrando estrofes longas em blocos de no máximo `maxLines` linhas.
import { lyricsOnly } from './chords';

export function makeSlides(text: string, maxLines = 4): string[] {
  const lyrics = lyricsOnly(text);
  const slides: string[] = [];
  for (const stanza of lyrics.split(/\n\s*\n/)) {
    const lines = stanza.split('\n').map((l) => l.trim().replace(/\s{2,}/g, ' ')).filter(Boolean);
    if (!lines.length) continue;
    // divide em partes de tamanho parecido (ex.: 6 linhas -> 3 + 3, e não 4 + 2)
    const parts = Math.ceil(lines.length / maxLines);
    const size = Math.ceil(lines.length / parts);
    for (let i = 0; i < lines.length; i += size) slides.push(lines.slice(i, i + size).join('\n'));
  }
  return slides;
}

/** Texto sem acentos e em minúsculas, para busca. */
export const norm = (s: string) =>
  s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/\s+/g, ' ');

/** Primeira linha da letra que contém o trecho buscado (já normalizado), ou null. */
export function findLine(lyrics: string, q: string): string | null {
  for (const line of lyrics.split('\n')) if (norm(line).includes(q)) return line.trim().replace(/\s{2,}/g, ' ');
  // trecho que atravessa duas linhas
  const lines = lyrics.split('\n').map((l) => l.trim()).filter(Boolean);
  for (let i = 0; i + 1 < lines.length; i++)
    if (norm(lines[i] + ' ' + lines[i + 1]).includes(q)) return lines[i] + ' / ' + lines[i + 1];
  return null;
}
