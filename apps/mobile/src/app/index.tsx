import { formatarValor } from '@finance-app/core';
import { StyleSheet, Text, View } from 'react-native';

import { idioma, textos } from '@/textos';

const VALOR_EXEMPLO_EM_CENTAVOS = 123456;

/**
 * Tela inicial, aberta na rota "/".
 *
 * @returns Elemento com a apresentação do app e um valor formatado pelo pacote core.
 */
export default function TelaInicial() {
  return (
    <View style={estilos.tela}>
      <Text style={estilos.titulo}>{textos.inicio.titulo}</Text>
      <Text style={estilos.descricao}>{textos.inicio.descricao}</Text>
      <View style={estilos.exemplo}>
        <Text style={estilos.rotulo}>{textos.inicio.rotuloExemplo}</Text>
        <Text style={estilos.valor}>{formatarValor(VALOR_EXEMPLO_EM_CENTAVOS, 'BRL', idioma)}</Text>
      </View>
    </View>
  );
}

const estilos = StyleSheet.create({
  tela: {
    flex: 1,
    justifyContent: 'center',
    gap: 16,
    width: '100%',
    maxWidth: 480,
    alignSelf: 'center',
    padding: 24,
  },
  titulo: { fontSize: 28, fontWeight: '700', color: '#17202A' },
  descricao: { fontSize: 16, lineHeight: 24, color: '#4A5560' },
  exemplo: { gap: 4, padding: 20, borderRadius: 12, backgroundColor: '#FFFFFF' },
  rotulo: { fontSize: 14, color: '#4A5560' },
  valor: { fontSize: 32, fontWeight: '700', color: '#17202A' },
});
