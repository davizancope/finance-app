import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';

import { textos } from '@/textos';

/**
 * Moldura comum a todas as telas: barra de status e navegação em pilha.
 *
 * @returns Elemento que envolve a tela da rota atual.
 */
export default function LayoutRaiz() {
  return (
    <>
      <StatusBar style="dark" />
      <Stack screenOptions={{ title: textos.nomeDoApp }} />
    </>
  );
}
