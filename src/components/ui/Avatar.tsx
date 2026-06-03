import React from 'react';
import { View, Text, StyleSheet, Image, ViewStyle } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { colors, typography, radius } from '../../theme';
import { initials } from '../../utils/format';

interface AvatarProps {
  name?: string;
  uri?: string;
  size?: number;
  style?: ViewStyle;
}

export default function Avatar({ name, uri, size = 44, style }: AvatarProps) {
  const fontSize = size * 0.36;
  const avatarStyle = { width: size, height: size, borderRadius: size / 2 };

  if (uri) {
    return (
      <Image
        source={{ uri }}
        style={[avatarStyle, styles.image, style]}
      />
    );
  }

  return (
    <LinearGradient
      colors={[colors.primaryLight, colors.primary]}
      style={[avatarStyle, styles.gradient, style]}
    >
      <Text style={[styles.initials, { fontSize }]}>
        {name ? initials(name) : '?'}
      </Text>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  image: {
    borderWidth: 2,
    borderColor: colors.border.light,
  },
  gradient: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  initials: {
    ...typography.heading.h4,
    color: colors.white,
  },
});
