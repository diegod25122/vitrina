import { useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';
import { router } from 'expo-router';
import { casos } from '@/shared/di/contenedor';
import { AppError } from '@/shared/domain/AppError';
import { Aviso, Boton, Campo } from '@/shared/presentation/components/Base';
import { Encabezado } from '@/shared/presentation/components/Encabezado';
import { tema } from '@/shared/presentation/tema';
import { useSesion } from '@/features/auth/presentation/sesionStore';
import { formatearPrecio } from '../domain/Producto';

const EMOJIS = ['📱', '💻', '🎧', '⌚', '📷', '🎮', '👟', '👜', '🕶️', '🧥', '🚲', '🪴', '☕', '🎸', '📚', '🧸'];
const COLORES = ['#5B4BFF', '#FF7A59', '#12B886', '#E0A100', '#D6409F', '#0091FF', '#16133A', '#8E4EC6'];

export function NuevoProductoScreen() {
  const usuario = useSesion((s) => s.usuario);
  const [nombre, setNombre] = useState('');
  const [descripcion, setDescripcion] = useState('');
  const [precioTexto, setPrecioTexto] = useState('');
  const [emoji, setEmoji] = useState(EMOJIS[0]);
  const [color, setColor] = useState(COLORES[0]);
  const [error, setError] = useState<string | null>(null);
  const [guardando, setGuardando] = useState(false);
  const precio = Number(precioTexto.replace(',', '.'));

  const publicar = async () => {
    if (!usuario) return;
    setError(null);
    setGuardando(true);
    try {
      await casos.publicarProducto.ejecutar({
        vendedorId: usuario.id,
        vendedorNombre: usuario.nombre,
        nombre,
        descripcion,
        precio,
        emoji,
        color,
      });
      router.back();
    } catch (e) {
      setError(AppError.desde(e).message);
    } finally {
      setGuardando(false);
    }
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: tema.color.fondo }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <Encabezado titulo="Publicar producto" subtitulo="Así lo verán tus clientes" atras />
      <ScrollView contentContainerStyle={{ padding: 20, gap: 18, paddingBottom: 40 }} keyboardShouldPersistTaps="handled">
        {/* vista previa en vivo */}
        <Animated.View key={`${emoji}${color}`} entering={FadeIn.duration(250)} style={[s.preview, { backgroundColor: color }]}>
          <View style={s.brillo} />
          <Text style={{ fontSize: 72 }}>{emoji}</Text>
          <View style={s.etiquetaPreview}>
            <Text style={s.etiquetaTexto} numberOfLines={1}>
              {nombre || 'Nombre del producto'} · {Number.isFinite(precio) && precio > 0 ? formatearPrecio(precio) : '$0.00'}
            </Text>
          </View>
        </Animated.View>

        <Text style={s.seccion}>Ícono</Text>
        <View style={s.rejilla}>
          {EMOJIS.map((e) => (
            <Pressable key={e} onPress={() => setEmoji(e)} style={[s.opcion, emoji === e && { borderColor: tema.color.primario, backgroundColor: tema.color.primarioSuave }]}>
              <Text style={{ fontSize: 26 }}>{e}</Text>
            </Pressable>
          ))}
        </View>

        <Text style={s.seccion}>Color de la vitrina</Text>
        <View style={s.rejilla}>
          {COLORES.map((c) => (
            <Pressable key={c} onPress={() => setColor(c)} style={[s.color, { backgroundColor: c }, color === c && s.colorActivo]} accessibilityLabel={`Color ${c}`} />
          ))}
        </View>

        <Campo etiqueta="Nombre" value={nombre} onChangeText={setNombre} placeholder="Audífonos inalámbricos" />
        <Campo etiqueta="Descripción" value={descripcion} onChangeText={setDescripcion} placeholder="Cuéntale al cliente lo importante" multiline style={{ minHeight: 80, textAlignVertical: 'top' }} />
        <Campo etiqueta="Precio (USD)" value={precioTexto} onChangeText={setPrecioTexto} keyboardType="decimal-pad" placeholder="49.99" icono="pricetag-outline" />
        {error ? <Aviso tipo="error" texto={error} /> : null}
        <Boton titulo="Publicar" variante="coral" icono="rocket-outline" onPress={publicar} cargando={guardando} />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const s = StyleSheet.create({
  preview: { height: 190, borderRadius: tema.radio.xl, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  brillo: { position: 'absolute', width: 220, height: 220, borderRadius: 110, backgroundColor: 'rgba(255,255,255,0.2)', top: -90, left: -50 },
  etiquetaPreview: { position: 'absolute', bottom: 12, left: 12, right: 12, backgroundColor: 'rgba(22,19,58,0.75)', borderRadius: 12, paddingVertical: 8, paddingHorizontal: 12 },
  etiquetaTexto: { color: '#fff', fontWeight: '800' },
  seccion: { fontSize: 14, fontWeight: '800', color: tema.color.tinta },
  rejilla: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  opcion: { width: 52, height: 52, borderRadius: 16, borderWidth: 2, borderColor: tema.color.borde, alignItems: 'center', justifyContent: 'center', backgroundColor: tema.color.superficie },
  color: { width: 40, height: 40, borderRadius: 20 },
  colorActivo: { borderWidth: 4, borderColor: tema.color.superficie, transform: [{ scale: 1.15 }], shadowColor: '#000', shadowOpacity: 0.25, shadowRadius: 6, elevation: 4 },
});
