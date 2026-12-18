import React from 'react';
import { Text, TouchableOpacity, View, type TouchableOpacityProps } from 'react-native';
import { Entypo } from '@expo/vector-icons';
import { styles } from './styles';

type Props = TouchableOpacityProps & {
  title: string;
  icon: keyof typeof Entypo.glyphMap;
};

/** Botão vermelho com ícone à esquerda (mesmo visual da versão antiga do app). */
export function MenuButton({ title, icon, style, ...rest }: Props) {
  return (
    <TouchableOpacity style={[styles.container, style]} activeOpacity={0.7} {...rest}>
      <View style={styles.iconWrapper}>
        <Entypo name={icon} size={30} style={styles.icon} />
      </View>
      <Text style={styles.title}>{title}</Text>
    </TouchableOpacity>
  );
}
