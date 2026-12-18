import React, { useEffect } from 'react';
import { BackHandler, ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { MenuButton } from '../../components/MenuButton';
import { VERSAO } from '../Inicial';
import { styles } from './styles';

type Props = {
  folderName: string | null; // null = nenhuma pasta escolhida ainda
  songCount: number;
  message?: string | null; // aviso opcional (ex.: "escolha a pasta primeiro")
  onPickFolder: () => void;
  onForgetFolder: () => void;
  onBack: () => void;
};

/** Configurações do app. Novas opções entram como novas seções aqui. */
export function Configuracoes({ folderName, songCount, message, onPickFolder, onForgetFolder, onBack }: Props) {
  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      onBack();
      return true;
    });
    return () => sub.remove();
  }, [onBack]);

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={onBack} hitSlop={12} style={styles.back}>
          <Ionicons name="arrow-back" size={26} color={styles.title.color} />
        </TouchableOpacity>
        <Text style={styles.title}>Configurações</Text>
      </View>

      <ScrollView contentContainerStyle={styles.body}>
        {message ? <Text style={styles.message}>{message}</Text> : null}

        {/* Seção: pasta das cifras */}
        <Text style={styles.section}>Pasta das cifras</Text>
        <View style={styles.card}>
          {folderName ? (
            <>
              <Text style={styles.value} numberOfLines={2}>
                {folderName}
              </Text>
              <Text style={styles.hint}>{songCount} arquivo(s) .txt encontrados</Text>
            </>
          ) : (
            <Text style={styles.hint}>Nenhuma pasta escolhida. Escolha a pasta do celular onde estão os arquivos .txt.</Text>
          )}
        </View>
        <MenuButton title={folderName ? 'Trocar pasta' : 'Escolher pasta'} icon="folder" onPress={onPickFolder} />
        {folderName ? (
          <TouchableOpacity onPress={onForgetFolder} style={styles.linkBtn}>
            <Text style={styles.link}>Esquecer esta pasta</Text>
          </TouchableOpacity>
        ) : null}

        {/* Seção reservada para as próximas opções */}
        <Text style={styles.section}>Outras opções</Text>
        <View style={styles.card}>
          <Text style={styles.hint}>Em breve.</Text>
        </View>

        <Text style={styles.version}>Versão: {VERSAO}</Text>
      </ScrollView>
    </View>
  );
}
