import { formatMoney } from '@finance-app/core';
import { StyleSheet, Text, View } from 'react-native';

import { locale, texts } from '@/i18n';

const EXAMPLE_AMOUNT_IN_CENTS = 123456;

/**
 * Home screen, shown at the "/" route.
 *
 * @returns Element with the app introduction and an amount formatted by the core package.
 */
export default function HomeScreen() {
  return (
    <View style={styles.screen}>
      <Text style={styles.title}>{texts.home.title}</Text>
      <Text style={styles.description}>{texts.home.description}</Text>
      <View style={styles.example}>
        <Text style={styles.label}>{texts.home.exampleLabel}</Text>
        <Text style={styles.amount}>{formatMoney(EXAMPLE_AMOUNT_IN_CENTS, 'BRL', locale)}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    justifyContent: 'center',
    gap: 16,
    width: '100%',
    maxWidth: 480,
    alignSelf: 'center',
    padding: 24,
  },
  title: { fontSize: 28, fontWeight: '700', color: '#17202A' },
  description: { fontSize: 16, lineHeight: 24, color: '#4A5560' },
  example: { gap: 4, padding: 20, borderRadius: 12, backgroundColor: '#FFFFFF' },
  label: { fontSize: 14, color: '#4A5560' },
  amount: { fontSize: 32, fontWeight: '700', color: '#17202A' },
});
