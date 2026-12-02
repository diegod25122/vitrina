import { useCallback } from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Aviso, Cargando, Vacio, Boton } from '@/shared/presentation/components/Base';
import { Encabezado } from '@/shared/presentation/components/Encabezado';
import { tema } from '@/shared/presentation/tema';
import { useSesion } from '@/features/auth/presentation/sesionStore';
import { formatearPrecio } from '../domain/Producto';
import { useProductos } from './useProductos';

export function MisProductosScreen() {
  const usuario = useSesion((s) => s.usuario);
  const { productos, cargando, error, recargar } = useProductos(usuario?.id);
  const insets = useSafeAreaInsets();

  // Al volver de "Publicar producto" la lista se actualiza
  useFocusEffect(
    useCallback(() => {
      recargar();
    }, [recargar]),
  );

  return (
    <View style={{ flex: 1, backgroundColor: tema.color.fondo }}>
      <Encabezado titulo="Mis productos" subtitulo={`${productos.length} publicados`} />
      <FlatList
        data={productos}
        keyExtractor={(p) => p.id}
        contentContainerStyle={{ padding: 16, gap: 12, paddingBottom: 120 }}
        ListHeaderComponent={error ? <Aviso tipo="error" texto={error} /> : null}
        ListEmptyComponent={
          cargando ? (
            <Cargando />
          ) : (
            <Vacio emoji="📦" titulo="Publica tu primer producto" texto="Tus clientes podrán preguntarte por él en tiempo real." />
          )
        }
        renderItem={({ item }) => (
          <View style={[s.fila, tema.sombra]}>
            <View style={[s.mini, { backgroundColor: item.color }]}>
              <Text style={{ fontSize: 30 }}>{item.emoji}</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={s.nombre} numberOfLines={1}>
                {item.nombre}
              </Text>
              <Text style={s.descripcion} numberOfLines={2}>
                {item.descripcion}
              </Text>
            </View>
            <Text style={s.precio}>{formatearPrecio(item.precio)}</Text>
          </View>
        )}
      />
      <View style={[s.flotante, { bottom: insets.bottom + 16 }]}>
        <Boton titulo="Publicar producto" variante="coral" icono="add-circle-outline" onPress={() => router.push('/producto-nuevo')} />
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  fila: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: tema.color.superficie, borderRadius: tema.radio.l, padding: 12 },
  mini: { width: 62, height: 62, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  nombre: { fontSize: 16, fontWeight: '800', color: tema.color.tinta },
  descripcion: { fontSize: 13, color: tema.color.gris },
  precio: { fontSize: 16, fontWeight: '900', color: tema.color.primario },
  flotante: { position: 'absolute', left: 16, right: 16 },
});
