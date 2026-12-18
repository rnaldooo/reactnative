import React from 'react';
import { ActivityIndicator, Image, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { MenuButton } from '../../components/MenuButton';
import { styles } from './styles';

type Props = {
  loading: boolean;
  onBook: () => void;
  onSettings: () => void;
};

export const VERSAO = '2026/12/08';

/** Tela inicial: escolhe entre o Livro de Músicas e as Configurações. */
export function Inicial({ loading, onBook, onSettings }: Props) {
  return (
    <View style={styles.container}>
      <TouchableOpacity style={styles.gear} onPress={onSettings} hitSlop={12}>
        <Ionicons name="settings-sharp" size={26} color={styles.gearIcon.color} />
      </TouchableOpacity>

      <Image source={require('../../assets/logo-igreja.png')} style={styles.image} resizeMode="stretch" />

      <View style={styles.content}>
        <Text style={styles.title}>Igreja</Text>
        <Text style={styles.subtitle}>Música e Cifras{'\n'}† Cristão †</Text>

        {loading ? (
          <ActivityIndicator size="large" color="#fff" style={{ marginTop: 24 }} />
        ) : (
          <>
            <MenuButton title="Livro de Músicas" icon="open-book" onPress={onBook} />
            <MenuButton title="Configurações" icon="tools" onPress={onSettings} />
          </>
        )}

        <Text style={styles.version}>Versão: {VERSAO}</Text>
      </View>
    </View>
  );
}
