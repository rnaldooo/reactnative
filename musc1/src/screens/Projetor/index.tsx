// Modo projetor (provisório): letra em slides, fundo preto, texto grande.
// Toque na metade direita = próximo slide; metade esquerda = anterior.
import React, { useEffect, useMemo, useState } from 'react';
import { BackHandler, Pressable, StatusBar, Text, View, useWindowDimensions } from 'react-native';
import { useKeepAwake } from 'expo-keep-awake';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { makeSlides } from '../../lib/slides';
import { styles } from './styles';

type Props = { title: string; text: string; onClose: () => void };

export function Projetor({ title, text, onClose }: Props) {
  useKeepAwake(); // não deixa a tela apagar durante a projeção
  const slides = useMemo(() => makeSlides(text), [text]);
  const [i, setI] = useState(0);
  const [showUi, setShowUi] = useState(true);
  const win = useWindowDimensions();
  // margens do recorte da câmera (notch) e das barras do sistema; em pé o recorte fica em cima,
  // deitado fica na lateral
  const ins = useSafeAreaInsets();
  const width = win.width - ins.left - ins.right;
  const height = win.height - ins.top - ins.bottom;

  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      onClose();
      return true;
    });
    return () => sub.remove();
  }, [onClose]);

  // esconde os controles depois de 3 s
  useEffect(() => {
    if (!showUi) return;
    const t = setTimeout(() => setShowUi(false), 3000);
    return () => clearTimeout(t);
  }, [showUi, i]);

  const current = slides[i] ?? '';
  const lines = current.split('\n');
  const longest = Math.max(1, ...lines.map((l) => l.length));
  // fonte o maior possível sem quebrar linha: ~0,55 da altura por caractere (estimativa para fontes comuns)
  const fontSize = Math.max(
    18,
    Math.min((width * 0.92) / (longest * 0.55), (height * 0.8) / (lines.length * 1.3), 96)
  );

  const go = (d: number) => {
    setI((v) => Math.min(slides.length - 1, Math.max(0, v + d)));
    setShowUi(true);
  };

  return (
    <View style={styles.container}>
      <StatusBar hidden />
      <View style={styles.touchRow}>
        <Pressable style={styles.half} onPress={() => go(-1)} />
        <Pressable style={styles.half} onPress={() => go(1)} />
      </View>
      <View
        style={[
          styles.center,
          { paddingTop: ins.top + 16, paddingBottom: ins.bottom + 16, paddingLeft: ins.left + 16, paddingRight: ins.right + 16 },
        ]}
        pointerEvents="none">
        {slides.length === 0 ? (
          <Text style={styles.text}>Sem letra para projetar.</Text>
        ) : (
          <Text style={[styles.text, { fontSize, lineHeight: fontSize * 1.25 }]}>{current}</Text>
        )}
      </View>
      {showUi ? (
        <View
          style={[styles.bar, { paddingTop: ins.top + 10, paddingLeft: ins.left + 10, paddingRight: ins.right + 10 }]}
          pointerEvents="box-none">
          <Pressable onPress={onClose} style={styles.close}>
            <Text style={styles.barText}>✕ Sair</Text>
          </Pressable>
          <Text style={styles.barText} numberOfLines={1}>
            {title} · {slides.length ? i + 1 : 0}/{slides.length}
          </Text>
        </View>
      ) : null}
    </View>
  );
}
