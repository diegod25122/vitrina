import { StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BACKEND } from '@/shared/di/contenedor';
import { tema } from '@/shared/presentation/tema';

/** Portada de las pantallas de acceso. Muestra con qué backend está conectada la app. */
export function Portada({ titulo, texto }: { titulo: string; texto: string }) {
  const insets = useSafeAreaInsets();
  return (
    <View style={[s.caja, { paddingTop: insets.top + 28 }]}>
      <View style={[s.forma, { width: 260, height: 260, top: -110, right: -90, backgroundColor: tema.color.primario }]} />
      <View style={[s.forma, { width: 110, height: 110, top: -40, right: 120, backgroundColor: tema.color.coral }]} />
      <View style={[s.forma, { width: 70, height: 70, bottom: -30, right: 40, backgroundColor: '#2A2563' }]} />
      <Animated.View entering={FadeInDown.duration(500)} style={{ gap: 10 }}>
        <View style={s.logo}>
          <Text style={{ fontSize: 30 }}>🛍️</Text>
        </View>
        <Text style={s.marca}>Vitrina</Text>
        <Text style={s.titulo}>{titulo}</Text>
        <Text style={s.texto}>{texto}</Text>
        <View style={s.backend}>
          <View style={[s.punto, { backgroundColor: BACKEND === 'appwrite' ? '#FD366E' : '#3ECF8E' }]} />
          <Text style={s.backendTexto}>Conectado a {BACKEND === 'appwrite' ? 'Appwrite' : 'Supabase'}</Text>
        </View>
      </Animated.View>
    </View>
  );
}

const s = StyleSheet.create({
  caja: { backgroundColor: tema.color.tinta, paddingHorizontal: 24, paddingBottom: 32, overflow: 'hidden', borderBottomLeftRadius: 36, borderBottomRightRadius: 36 },
  forma: { position: 'absolute', borderRadius: 999 },
  logo: { width: 58, height: 58, borderRadius: 18, backgroundColor: tema.color.blanco, alignItems: 'center', justifyContent: 'center' },
  marca: { color: '#C9C5F2', fontSize: 15, fontWeight: '800', letterSpacing: 1 },
  titulo: { color: tema.color.blanco, fontSize: 32, fontWeight: '900', lineHeight: 36 },
  texto: { color: '#D8D5F7', fontSize: 16, maxWidth: 300 },
  backend: { flexDirection: 'row', alignItems: 'center', gap: 8, alignSelf: 'flex-start', backgroundColor: 'rgba(255,255,255,0.12)', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 999, marginTop: 4 },
  punto: { width: 9, height: 9, borderRadius: 5 },
  backendTexto: { color: tema.color.blanco, fontSize: 13, fontWeight: '700' },
});
