import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { BaseToastProps } from 'react-native-toast-message';
import { colors, typography, spacing, radius } from '../theme';

function ToastBase({ text1, text2, style, backgroundColor }: {
  text1?: string; text2?: string; style?: object; backgroundColor: string;
}) {
  return React.createElement(View, { style: [styles.container, { backgroundColor }, style] },
    text1 ? React.createElement(Text, { style: styles.title, numberOfLines: 1 }, text1) : null,
    text2 ? React.createElement(Text, { style: styles.message, numberOfLines: 2 }, text2) : null,
  );
}

export const toastConfig = {
  success: (props: BaseToastProps) =>
    React.createElement(ToastBase, { ...props, backgroundColor: colors.successBg }),
  error: (props: BaseToastProps) =>
    React.createElement(ToastBase, { ...props, backgroundColor: colors.errorBg }),
  info: (props: BaseToastProps) =>
    React.createElement(ToastBase, { ...props, backgroundColor: colors.infoBg }),
};

const styles = StyleSheet.create({
  container: {
    width: '90%',
    borderRadius: radius.md,
    padding: spacing.base,
    borderWidth: 1,
    borderColor: colors.border.light,
  },
  title: {
    ...typography.label.large,
    color: colors.text.primary,
  },
  message: {
    ...typography.body.small,
    color: colors.text.secondary,
    marginTop: 2,
  },
});

export function showSuccessToast(title: string, message?: string) {
  const Toast = require('react-native-toast-message').default;
  Toast.show({ type: 'success', text1: title, text2: message });
}

export function showErrorToast(title: string, message?: string) {
  const Toast = require('react-native-toast-message').default;
  Toast.show({ type: 'error', text1: title, text2: message });
}

export function showInfoToast(title: string, message?: string) {
  const Toast = require('react-native-toast-message').default;
  Toast.show({ type: 'info', text1: title, text2: message });
}
