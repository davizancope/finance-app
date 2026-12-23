import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';

import { texts } from '@/i18n';

/**
 * Frame shared by every screen: status bar and stack navigation.
 *
 * @returns Element that wraps the screen of the current route.
 */
export default function RootLayout() {
  return (
    <>
      <StatusBar style="dark" />
      <Stack screenOptions={{ title: texts.appName }} />
    </>
  );
}
