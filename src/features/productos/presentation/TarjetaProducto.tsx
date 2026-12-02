import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { tema } from '@/shared/presentation/tema';
import { formatearPrecio, type Producto } from '../domain/Producto';

export function TarjetaProducto({ producto, indice, onPress }: { producto: Producto; indice: number; onPress: () => void }) {
  return (
    <Animated.View entering={FadeInDown.delay(Math.min(indice, 8) * 50).duration(300)} style={{ flex: 1 }}>
      <Pressable onPress={onPress} style={({ pressed }) => [s.tarjeta, tema.sombra, { opacity: pressed ? 0.85 : 1 }]}>
        <View style={[s.vitrina, { backgroundColor: producto.color }]}>
          <View style={s.brillo} />
          <Text style={s.emoji}>{producto.emoji}</Text>
        </View>
        <View style={{ padding: 12, gap: 2 }}>
          <Text style={s.nombre} numberOfLines={1}>
            {producto.nombre}
          </Text>
          <Text style={s.vendedor} numberOfLines={1}>
            por {producto.vendedorNombre}
          </Text>
          <Text style={s.precio}>{formatearPrecio(producto.precio)}</Text>
        </View>
      </Pressable>
    </Animated.View>
  );
}

const s = StyleSheet.create({
  tarjeta: { backgroundColor: tema.color.superficie, borderRadius: tema.radio.l, overflow: 'hidden' },
  vitrina: { height: 120, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  brillo: { position: 'absolute', width: 140, height: 140, borderRadius: 70, backgroundColor: 'rgba(255,255,255,0.22)', top: -50, left: -40 },
  emoji: { fontSize: 52 },
  nombre: { fontSize: 15, fontWeight: '800', color: tema.color.tinta },
  vendedor: { fontSize: 12, color: tema.color.gris },
  precio: { fontSize: 17, fontWeight: '900', color: tema.color.primario, marginTop: 4 },
});
