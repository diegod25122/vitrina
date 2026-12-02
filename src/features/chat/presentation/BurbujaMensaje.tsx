import { memo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInUp } from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import { horaCorta, tema } from '@/shared/presentation/tema';
import type { Mensaje } from '../domain/Chat';

export const BurbujaMensaje = memo(function BurbujaMensaje({ mensaje, mio, agrupado }: { mensaje: Mensaje; mio: boolean; agrupado: boolean }) {
  return (
    <Animated.View entering={FadeInUp.duration(220)} style={[s.fila, { justifyContent: mio ? 'flex-end' : 'flex-start', marginTop: agrupado ? 2 : 10 }]}>
      <View style={[s.burbuja, mio ? s.mia : s.suya, agrupado && (mio ? { borderTopRightRadius: 8 } : { borderTopLeftRadius: 8 })]}>
        <Text style={[s.texto, { color: mio ? tema.color.blanco : tema.color.tinta }]}>{mensaje.contenido}</Text>
        <View style={s.meta}>
          <Text style={[s.hora, { color: mio ? '#D8D5FF' : tema.color.gris }]}>{horaCorta(mensaje.creadoEn)}</Text>
          {mio ? <Ionicons name={mensaje.pendiente ? 'time-outline' : 'checkmark-done'} size={14} color="#D8D5FF" /> : null}
        </View>
      </View>
    </Animated.View>
  );
});

const s = StyleSheet.create({
  fila: { flexDirection: 'row', paddingHorizontal: 14 },
  burbuja: { maxWidth: '80%', paddingHorizontal: 14, paddingTop: 10, paddingBottom: 6, borderRadius: 20 },
  mia: { backgroundColor: tema.color.primario, borderBottomRightRadius: 6 },
  suya: { backgroundColor: tema.color.superficie, borderBottomLeftRadius: 6, borderWidth: 1, borderColor: tema.color.borde },
  texto: { fontSize: 16, lineHeight: 22 },
  meta: { flexDirection: 'row', alignItems: 'center', gap: 4, alignSelf: 'flex-end', marginTop: 2 },
  hora: { fontSize: 11 },
});
