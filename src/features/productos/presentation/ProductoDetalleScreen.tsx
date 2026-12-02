import { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInUp, ZoomIn } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { router, useLocalSearchParams } from 'expo-router';
import { casos } from '@/shared/di/contenedor';
import { AppError } from '@/shared/domain/AppError';
import { Avatar, Aviso, Boton, Cargando, Vacio } from '@/shared/presentation/components/Base';
import { Encabezado } from '@/shared/presentation/components/Encabezado';
import { tema } from '@/shared/presentation/tema';
import { useSesion } from '@/features/auth/presentation/sesionStore';
import { formatearPrecio } from '../domain/Producto';
import { useProducto } from './useProductos';

export function ProductoDetalleScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const usuario = useSesion((s) => s.usuario);
  const { producto, cargando } = useProducto(id);
  const [abriendo, setAbriendo] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const insets = useSafeAreaInsets();

  const preguntar = async () => {
    if (!usuario || !producto) return;
    setError(null);
    setAbriendo(true);
    try {
      const conv = await casos.preguntar.ejecutar(usuario, producto);
      router.push({ pathname: '/chat/[id]', params: { id: conv.id } });
    } catch (e) {
      setError(AppError.desde(e).message);
    } finally {
      setAbriendo(false);
    }
  };

  if (cargando) return <View style={{ flex: 1, backgroundColor: tema.color.fondo }}><Encabezado titulo="Producto" atras /><Cargando /></View>;
  if (!producto) return <View style={{ flex: 1, backgroundColor: tema.color.fondo }}><Encabezado titulo="Producto" atras /><Vacio emoji="🔍" titulo="No encontramos este producto" /></View>;

  return (
    <View style={{ flex: 1, backgroundColor: tema.color.fondo }}>
      <Encabezado titulo={producto.nombre} subtitulo={formatearPrecio(producto.precio)} atras />
      <ScrollView contentContainerStyle={{ padding: 20, gap: 18, paddingBottom: 130 }}>
        <Animated.View entering={ZoomIn.duration(350)} style={[s.vitrina, { backgroundColor: producto.color }]}>
          <View style={s.brillo} />
          <Text style={{ fontSize: 96 }}>{producto.emoji}</Text>
        </Animated.View>
        <Animated.View entering={FadeInUp.delay(100).duration(300)} style={{ gap: 8 }}>
          <Text style={s.nombre}>{producto.nombre}</Text>
          <Text style={s.precio}>{formatearPrecio(producto.precio)}</Text>
          <Text style={s.descripcion}>{producto.descripcion}</Text>
        </Animated.View>
        <View style={[s.vendedor, tema.sombra]}>
          <Avatar nombre={producto.vendedorNombre} />
          <View style={{ flex: 1 }}>
            <Text style={s.vendedorEtiqueta}>Vendedor</Text>
            <Text style={s.vendedorNombre}>{producto.vendedorNombre}</Text>
          </View>
          <View style={s.enLinea} />
        </View>
        {error ? <Aviso tipo="error" texto={error} /> : null}
      </ScrollView>
      <View style={[s.pie, { paddingBottom: insets.bottom + 14 }]}>
        <Boton titulo="Preguntar al vendedor" icono="chatbubbles-outline" onPress={preguntar} cargando={abriendo} />
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  vitrina: { height: 240, borderRadius: tema.radio.xl, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  brillo: { position: 'absolute', width: 260, height: 260, borderRadius: 130, backgroundColor: 'rgba(255,255,255,0.2)', top: -100, left: -60 },
  nombre: { fontSize: 26, fontWeight: '900', color: tema.color.tinta },
  precio: { fontSize: 24, fontWeight: '900', color: tema.color.primario },
  descripcion: { fontSize: 16, lineHeight: 24, color: tema.color.gris },
  vendedor: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: tema.color.superficie, borderRadius: tema.radio.l, padding: 14 },
  vendedorEtiqueta: { fontSize: 12, color: tema.color.gris, fontWeight: '700' },
  vendedorNombre: { fontSize: 16, color: tema.color.tinta, fontWeight: '800' },
  enLinea: { width: 12, height: 12, borderRadius: 6, backgroundColor: tema.color.exito },
  pie: { position: 'absolute', left: 0, right: 0, bottom: 0, paddingHorizontal: 20, paddingTop: 14, backgroundColor: tema.color.superficie, borderTopWidth: 1, borderTopColor: tema.color.borde },
});
