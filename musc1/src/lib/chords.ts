// Lógica de cifras: detecção de acordes, transposição e modo "só letra".
// Não depende de React Native, para poder ser testada com Node.

const SHARPS = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
const FLATS = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'Gb', 'G', 'Ab', 'A', 'Bb', 'B'];

// Raiz + acidente + sufixo (m, 7, 7M, maj7, sus4, dim, º, °, +, add9, (9), (b5) ...) + baixo opcional (/B, /F#)
const CHORD_RE =
  /^([A-G])(#|b)?((?:maj|min|dim|aug|sus|add|m|M|º|°|\+|-|\d|\(|\)|#|b|,|\/(?=[\d#b(]))*)(?:\/([A-G])(#|b)?)?$/;

// Tokens que podem aparecer numa linha de acordes sem serem acordes
const NEUTRAL_RE = /^(\||\|\||-+|\/|%|\.+|x\d+|\(x\d+\)|\d+x|\(\d+x\))$/i;

// Linha de tablatura, ex.: "E|---3---|"
const TAB_RE = /^\s*[A-Ga-g]?\s*\|[-\d|hpbr/\\~x.()\s]*$/;

export function isChord(token: string): boolean {
  // vírgula só vale dentro de parênteses, ex.: "7(9,11)"; "A," é palavra da letra
  return CHORD_RE.test(token) && !token.endsWith(',');
}

function noteIndex(root: string, accidental?: string): number {
  let i = SHARPS.indexOf(root);
  if (accidental === '#') i += 1;
  if (accidental === 'b') i -= 1;
  return (i + 12) % 12;
}

function noteName(index: number, useFlats: boolean): string {
  const i = ((index % 12) + 12) % 12;
  return useFlats ? FLATS[i] : SHARPS[i];
}

export function transposeChord(chord: string, steps: number, useFlats: boolean): string {
  const m = CHORD_RE.exec(chord);
  if (!m || !isChord(chord)) return chord;
  const [, root, acc, suffix, bass, bassAcc] = m;
  let out = noteName(noteIndex(root, acc) + steps, useFlats) + (suffix ?? '');
  if (bass) out += '/' + noteName(noteIndex(bass, bassAcc) + steps, useFlats);
  return out;
}

/** Separa parênteses em volta do acorde: "(C/A" -> ["(", "C/A", ""]. */
function unwrap(tok: string): [string, string, string] {
  const m = /^(\(*)(.*?)(\)*)$/.exec(tok)!;
  return [m[1], m[2], m[3]];
}

function chordToken(tok: string): boolean {
  return isChord(unwrap(tok)[1]);
}

/** Quantos tokens iniciais formam um rótulo, ex.: "Intro:", "Tom:", "Estrofe 1/Refr.:", "[Intro]". */
function labelLength(tokens: string[]): number {
  if (/^\[[^\]]+\]$/.test(tokens[0]) && !chordToken(tokens[0].slice(1, -1))) return 1;
  for (let i = 0; i < Math.min(3, tokens.length); i++) {
    if (tokens[i].endsWith(':')) return i + 1;
    if (chordToken(tokens[i])) return 0;
  }
  return 0;
}

/**
 * Linha só de acordes. Aceita um rótulo no começo ("Intro:", "Tom:", "[Intro]"),
 * acordes entre parênteses "(C/A G/B)" e marcas como "|", "x2".
 */
export function isChordLine(line: string): boolean {
  const tokens = line.trim().split(/\s+/).filter(Boolean);
  if (tokens.length === 0) return false;
  const start = labelLength(tokens);
  let chords = 0;
  for (let i = start; i < tokens.length; i++) {
    const t = tokens[i];
    if (chordToken(t)) chords++;
    else if (!NEUTRAL_RE.test(t) && !/^[()]+$/.test(t)) return false;
  }
  return chords > 0;
}

export function isTabLine(line: string): boolean {
  return TAB_RE.test(line) && line.includes('-');
}

/** Transpõe uma linha de acordes mantendo, sempre que possível, as colunas originais. */
function transposeChordLine(line: string, steps: number, useFlats: boolean): string {
  const skip = labelLength(line.trim().split(/\s+/).filter(Boolean));
  let out = '';
  let n = 0;
  const re = /\S+/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(line))) {
    const tok = m[0];
    let replaced = tok;
    if (n++ >= skip) {
      const [pre, core, post] = unwrap(tok);
      if (isChord(core)) replaced = pre + transposeChord(core, steps, useFlats) + post;
    }
    if (out.length < m.index) out += ' '.repeat(m.index - out.length);
    else if (out.length > 0) out += ' ';
    out += replaced;
  }
  return out;
}

/** Acordes entre colchetes no meio da letra (formato ChordPro), ex.: "[C]Noite [G/B]feliz". */
const INLINE_RE = /\[([^\]\s]+)\]/g;

function transposeInline(line: string, steps: number, useFlats: boolean): string {
  return line.replace(INLINE_RE, (all, c: string) =>
    isChord(c) ? `[${transposeChord(c, steps, useFlats)}]` : all
  );
}

export function transposeText(text: string, steps: number, useFlats: boolean): string {
  const s = ((steps % 12) + 12) % 12;
  if (s === 0 && !useFlatsChanged(text, useFlats)) return text;
  return text
    .split('\n')
    .map((line) =>
      isChordLine(line) ? transposeChordLine(line, s, useFlats) : transposeInline(line, s, useFlats)
    )
    .join('\n');
}

// Com 0 semitons só reescrevemos se o usuário pediu outra grafia (♯/♭) diferente da do arquivo.
function useFlatsChanged(text: string, useFlats: boolean): boolean {
  return prefersFlats(text) !== useFlats;
}

/** Remove linhas de acordes, tablaturas e acordes [entre colchetes]; junta linhas em branco repetidas. */
export function lyricsOnly(text: string): string {
  const lines = text
    .split('\n')
    .filter((l) => !isChordLine(l) && !isTabLine(l))
    .map((l) => l.replace(INLINE_RE, (all, c: string) => (isChord(c) ? '' : all)));
  const out: string[] = [];
  for (const l of lines) {
    const blank = l.trim() === '';
    if (blank && (out.length === 0 || out[out.length - 1].trim() === '')) continue;
    out.push(l);
  }
  while (out.length && out[out.length - 1].trim() === '') out.pop();
  return out.join('\n');
}

/** Todos os acordes do texto, na ordem em que aparecem. */
export function allChords(text: string): string[] {
  const res: string[] = [];
  for (const line of text.split('\n')) {
    if (isChordLine(line)) {
      const toks = line.trim().split(/\s+/);
      for (const t of toks.slice(labelLength(toks))) {
        const c = unwrap(t)[1];
        if (isChord(c)) res.push(c);
      }
    } else {
      let m: RegExpExecArray | null;
      const re = new RegExp(INLINE_RE.source, 'g');
      while ((m = re.exec(line))) if (isChord(m[1])) res.push(m[1]);
    }
  }
  return res;
}

/** true se o arquivo usa mais bemóis (Bb, Eb...) do que sustenidos nas raízes. */
export function prefersFlats(text: string): boolean {
  let flats = 0;
  let sharps = 0;
  for (const c of allChords(text)) {
    if (/^[A-G]b/.test(c)) flats++;
    else if (/^[A-G]#/.test(c)) sharps++;
  }
  return flats > sharps;
}

/** Tom da música: linha "Tom: X" se existir; senão, o primeiro acorde. */
export function detectKey(text: string): string | null {
  const m = /^\s*tom\s*:\s*(\S+)/im.exec(text);
  if (m && isChord(m[1])) return m[1];
  return allChords(text)[0] ?? null;
}
