import type { ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { tema } from '../tema';

/** Encabezado con formas decorativas: identidad de la marca en todas las pantallas */
export function Encabezado({ titulo, subtitulo, atras, derecha, children }: { titulo: string; subtitulo?: string; atras?: boolean; derecha?: ReactNode; children?: ReactNode }) {
  const insets = useSafeAreaInsets();
  return (
    <View style={[s.caja, { paddingTop: insets.top + 12 }]}>
      <View style={[s.burbuja, { width: 150, height: 150, top: -85, right: -45, backgroundColor: tema.color.primario }]} />
      <View style={[s.burbuja, { width: 64, height: 64, top: -34, right: 82, backgroundColor: tema.color.coral, opacity: 0.85 }]} />
      <View style={s.fila}>
        {atras ? (
          <Pressable onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))} style={s.atras} accessibilityLabel="Volver">
            <Ionicons name="chevron-back" size={24} color={tema.color.blanco} />
          </Pressable>
        ) : null}
        <View style={{ flex: 1 }}>
          <Text style={s.titulo} numberOfLines={1}>
            {titulo}
          </Text>
          {subtitulo ? (
            <Text style={s.subtitulo} numberOfLines={1}>
              {subtitulo}
            </Text>
          ) : null}
        </View>
        {derecha}
      </View>
      {children}
    </View>
  );
}

const s = StyleSheet.create({
  caja: { backgroundColor: tema.color.tinta, paddingHorizontal: 20, paddingBottom: 20, overflow: 'hidden', borderBottomLeftRadius: 28, borderBottomRightRadius: 28 },
  burbuja: { position: 'absolute', borderRadius: 999, opacity: 0.9 },
  fila: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  atras: { width: 42, height: 42, borderRadius: 21, backgroundColor: 'rgba(255,255,255,0.14)', alignItems: 'center', justifyContent: 'center' },
  titulo: { color: tema.color.blanco, fontSize: 26, fontWeight: '900' },
  subtitulo: { color: '#C9C5F2', fontSize: 14, marginTop: 2 },
});
