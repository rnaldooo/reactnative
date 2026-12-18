import React, { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  BackHandler,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import {
  detectKey,
  isChordLine,
  lyricsOnly,
  prefersFlats,
  transposeChord,
  transposeText,
} from '../../lib/chords';
import { readSong, saveSong, type Song } from '../../lib/storage';
import { styles } from './styles';

type Props = {
  song: Song;
  onBack: () => void;
  onSaved: (song: Song) => void;
  onProject: (title: string, text: string) => void;
};
type Mode = 'cifra' | 'letra' | 'editar';

export function Cifras({ song, onBack, onSaved, onProject }: Props) {
  const [original, setOriginal] = useState<string | null>(null);
  const [encoding, setEncoding] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [mode, setMode] = useState<Mode>('cifra');
  const [steps, setSteps] = useState(0);
  const [showKey, setShowKey] = useState(false); // linha de troca de tom visível
  const [useFlats, setUseFlats] = useState(false);
  const [fontSize, setFontSize] = useState(15);
  const [draft, setDraft] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let alive = true;
    readSong(song)
      .then(({ text, encoding }) => {
        if (!alive) return;
        setOriginal(text);
        setEncoding(encoding);
        setUseFlats(prefersFlats(text));
      })
      .catch((e) => alive && setError(String(e?.message ?? e)));
    return () => {
      alive = false;
    };
  }, [song]);

  const dirty = mode === 'editar' && draft !== original;

  const goBack = () => {
    if (mode === 'editar') {
      if (!dirty) {
        setMode('cifra');
        return true;
      }
      Alert.alert('Descartar alterações?', 'O texto editado ainda não foi salvo.', [
        { text: 'Continuar editando', style: 'cancel' },
        { text: 'Descartar', style: 'destructive', onPress: () => setMode('cifra') },
      ]);
      return true;
    }
    onBack();
    return true;
  };

  // botão "voltar" do Android
  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', goBack);
    return () => sub.remove();
  });

  const shown = useMemo(() => {
    if (original === null) return '';
    if (mode === 'letra') return lyricsOnly(original);
    return transposeText(original, steps, useFlats);
  }, [original, mode, steps, useFlats]);

  const originalKey = original ? detectKey(original) : null;
  const currentKey = originalKey ? transposeChord(originalKey, ((steps % 12) + 12) % 12, useFlats) : null;

  const save = async (text: string) => {
    setSaving(true);
    try {
      const updated = await saveSong(song, text);
      setOriginal(text);
      setEncoding('utf-8');
      onSaved(updated);
      return true;
    } catch (e: any) {
      Alert.alert('Não foi possível salvar', String(e?.message ?? e));
      return false;
    } finally {
      setSaving(false);
    }
  };

  const saveCurrentKey = () => {
    Alert.alert(
      'Gravar neste tom?',
      `O arquivo será regravado com os acordes no tom ${currentKey ?? ''} (${steps > 0 ? '+' : ''}${steps} semitom/semitons).`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Gravar',
          onPress: async () => {
            if (await save(transposeText(original!, steps, useFlats))) setSteps(0);
          },
        },
      ]
    );
  };

  if (error) {
    return (
      <View style={styles.center}>
        <Text style={styles.error}>Erro ao abrir: {error}</Text>
        <TouchableOpacity style={styles.btn} onPress={onBack}>
          <Text style={styles.btnText}>Voltar</Text>
        </TouchableOpacity>
      </View>
    );
  }
  if (original === null) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#fff" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={goBack} style={styles.back}>
          <Text style={styles.backText}>‹</Text>
        </TouchableOpacity>
        <Text style={styles.title} numberOfLines={1}>
          {song.title}
        </Text>
      </View>

      {mode === 'editar' ? (
        <>
          <View style={styles.toolbar}>
            <TouchableOpacity style={styles.btn} onPress={goBack}>
              <Text style={styles.btnText}>Cancelar</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.btn, styles.btnPrimary, !dirty && styles.btnDisabled]}
              disabled={!dirty || saving}
              onPress={async () => {
                if (await save(draft)) setMode('cifra');
              }}>
              <Text style={styles.btnText}>{saving ? 'Salvando...' : 'Salvar'}</Text>
            </TouchableOpacity>
          </View>
          {encoding === 'windows-1252' ? (
            <Text style={styles.note}>
              Este arquivo está em Windows-1252 (ANSI). Ao salvar, ele será gravado em UTF-8.
            </Text>
          ) : null}
          <ScrollView horizontal style={{ flex: 1 }} contentContainerStyle={{ flexGrow: 1 }}>
            <TextInput
              style={[styles.editor, { fontSize }]}
              value={draft}
              onChangeText={setDraft}
              multiline
              autoCorrect={false}
              autoCapitalize="none"
              spellCheck={false}
              textAlignVertical="top"
              scrollEnabled
            />
          </ScrollView>
        </>
      ) : (
        <>
          <View style={styles.toolbar}>
            {/* Cifra ligada = letra com acordes; desligada = só a letra */}
            <Seg
              label="Cifra"
              active={mode === 'cifra'}
              onPress={() => setMode((m) => (m === 'cifra' ? 'letra' : 'cifra'))}
            />
            <IconBtn
              icon="pencil"
              label="Editar"
              onPress={() => {
                setDraft(original);
                setMode('editar');
              }}
            />
            <IconBtn
              icon="music-note"
              label="Tom"
              active={showKey && mode === 'cifra'}
              disabled={mode !== 'cifra'}
              badge={steps !== 0 ? `${steps > 0 ? '+' : ''}${steps}` : undefined}
              onPress={() => setShowKey((v) => !v)}
            />
            <View style={{ flex: 1 }} />
            <TouchableOpacity style={styles.btn} onPress={() => setFontSize((f) => Math.max(10, f - 1))}>
              <Text style={styles.btnText}>A−</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.btn} onPress={() => setFontSize((f) => Math.min(30, f + 1))}>
              <Text style={styles.btnText}>A+</Text>
            </TouchableOpacity>
            <IconBtn icon="projector-screen" label="Projetar" onPress={() => onProject(song.title, original)} />
          </View>

          {mode === 'cifra' && showKey ? (
            <View style={styles.toolbar}>
              <TouchableOpacity style={styles.btn} onPress={() => setSteps((s) => s - 1)}>
                <Text style={styles.btnText}>− ½ tom</Text>
              </TouchableOpacity>
              <Text style={styles.key}>
                {currentKey ? `Tom: ${currentKey}` : 'Tom'}
                {steps !== 0 ? `  (${steps > 0 ? '+' : ''}${steps})` : ''}
              </Text>
              <TouchableOpacity style={styles.btn} onPress={() => setSteps((s) => s + 1)}>
                <Text style={styles.btnText}>+ ½ tom</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.btn} onPress={() => setUseFlats((f) => !f)}>
                <Text style={styles.btnText}>{useFlats ? '♭' : '♯'}</Text>
              </TouchableOpacity>
              {steps !== 0 ? (
                <TouchableOpacity style={styles.btn} onPress={() => setSteps(0)}>
                  <Text style={styles.btnText}>Original</Text>
                </TouchableOpacity>
              ) : null}
              {steps !== 0 ? (
                <TouchableOpacity style={[styles.btn, styles.btnPrimary]} onPress={saveCurrentKey}>
                  <Text style={styles.btnText}>Gravar</Text>
                </TouchableOpacity>
              ) : null}
            </View>
          ) : null}

          <ScrollView style={{ flex: 1 }} contentContainerStyle={styles.content}>
            <ScrollView horizontal>
              <View>
                {shown.split('\n').map((line, i) => {
                  const chord = mode === 'cifra' && isChordLine(line);
                  return (
                    <Text
                      key={i}
                      style={[
                        styles.line,
                        { fontSize, lineHeight: Math.round(fontSize * 1.35) },
                        chord && styles.chordLine,
                      ]}>
                      {line.length ? line : ' '}
                    </Text>
                  );
                })}
              </View>
            </ScrollView>
          </ScrollView>
        </>
      )}
    </View>
  );
}

type IconName = React.ComponentProps<typeof MaterialCommunityIcons>['name'];

function IconBtn(props: {
  icon: IconName;
  label: string; // lido pelo leitor de tela (acessibilidade)
  onPress: () => void;
  active?: boolean;
  disabled?: boolean;
  badge?: string;
}) {
  return (
    <TouchableOpacity
      style={[styles.btn, styles.iconBtn, props.active && styles.btnPrimary, props.disabled && styles.btnDisabled]}
      onPress={props.onPress}
      disabled={props.disabled}
      accessibilityLabel={props.label}>
      <MaterialCommunityIcons name={props.icon} size={22} color="#dde3f0" />
      {props.badge ? <Text style={styles.badge}>{props.badge}</Text> : null}
    </TouchableOpacity>
  );
}

function Seg({ label, active, onPress }: { label: string; active: boolean; onPress: () => void }) {
  return (
    <TouchableOpacity style={[styles.btn, active && styles.btnPrimary]} onPress={onPress}>
      <Text style={styles.btnText}>{label}</Text>
    </TouchableOpacity>
  );
}
