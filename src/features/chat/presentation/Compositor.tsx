import { useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, TextInput, View } from 'react-native';
import Animated, { useAnimatedStyle, withTiming } from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import { tema } from '@/shared/presentation/tema';
import { MAX_CARACTERES } from '../application/casosChat';

export function Compositor({ onEnviar, sugerencias }: { onEnviar: (t: string) => Promise<void>; sugerencias?: string[] }) {
  const [texto, setTexto] = useState('');
  const [enviando, setEnviando] = useState(false);
  const listo = texto.trim().length > 0 && !enviando;
  const estiloBoton = useAnimatedStyle(() => ({
    backgroundColor: withTiming(listo ? tema.color.primario : '#C8C4EE', { duration: 180 }),
    transform: [{ scale: withTiming(listo ? 1 : 0.92, { duration: 180 }) }],
  }));

  const enviar = async (valor = texto) => {
    if (!valor.trim() || enviando) return;
    setEnviando(true);
    setTexto('');
    try {
      await onEnviar(valor);
    } catch {
      setTexto(valor); // se devuelve el texto si falló
    } finally {
      setEnviando(false);
    }
  };

  return (
    <View style={s.caja}>
      {sugerencias?.length ? (
        <View style={s.sugerencias}>
          {sugerencias.map((t) => (
            <Pressable key={t} onPress={() => enviar(t)} style={s.chip}>
              <Animated.Text style={s.chipTexto}>{t}</Animated.Text>
            </Pressable>
          ))}
        </View>
      ) : null}
      <View style={s.fila}>
        <TextInput
          value={texto}
          onChangeText={setTexto}
          placeholder="Escribe tu mensaje…"
          placeholderTextColor="#A6A3C2"
          style={s.input}
          multiline
          maxLength={MAX_CARACTERES}
        />
        <Pressable onPress={() => enviar()} disabled={!listo} accessibilityLabel="Enviar">
          <Animated.View style={[s.boton, estiloBoton]}>
            {enviando ? <ActivityIndicator color="#fff" /> : <Ionicons name="send" size={20} color="#fff" />}
          </Animated.View>
        </Pressable>
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  caja: { backgroundColor: tema.color.superficie, borderTopWidth: 1, borderTopColor: tema.color.borde, paddingHorizontal: 12, paddingTop: 10, gap: 8 },
  sugerencias: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { backgroundColor: tema.color.primarioSuave, borderRadius: 999, paddingHorizontal: 12, paddingVertical: 7 },
  chipTexto: { color: tema.color.primario, fontWeight: '700', fontSize: 13 },
  fila: { flexDirection: 'row', alignItems: 'flex-end', gap: 10 },
  input: { flex: 1, minHeight: 46, maxHeight: 120, backgroundColor: tema.color.fondo, borderRadius: 23, paddingHorizontal: 16, paddingTop: 12, paddingBottom: 12, fontSize: 16, color: tema.color.tinta },
  boton: { width: 46, height: 46, borderRadius: 23, alignItems: 'center', justifyContent: 'center' },
});
