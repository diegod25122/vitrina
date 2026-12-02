import { useMemo, useState } from 'react';
import { FlatList, RefreshControl, StyleSheet, TextInput, View } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Aviso, Cargando, Vacio } from '@/shared/presentation/components/Base';
import { Encabezado } from '@/shared/presentation/components/Encabezado';
import { tema } from '@/shared/presentation/tema';
import { useSesion } from '@/features/auth/presentation/sesionStore';
import { useProductos } from './useProductos';
import { TarjetaProducto } from './TarjetaProducto';

export function CatalogoScreen() {
  const usuario = useSesion((s) => s.usuario);
  const { productos, cargando, error, recargar } = useProductos();
  const [busqueda, setBusqueda] = useState('');
  const [refrescando, setRefrescando] = useState(false);

  const filtrados = useMemo(() => {
    const q = busqueda.trim().toLowerCase();
    return q ? productos.filter((p) => `${p.nombre} ${p.descripcion}`.toLowerCase().includes(q)) : productos;
  }, [busqueda, productos]);

  return (
    <View style={{ flex: 1, backgroundColor: tema.color.fondo }}>
      <Encabezado titulo={`Hola, ${usuario?.nombre.split(' ')[0] ?? ''} 👋`} subtitulo="¿Qué quieres preguntar hoy?">
        <View style={s.buscador}>
          <Ionicons name="search" size={18} color={tema.color.gris} />
          <TextInput value={busqueda} onChangeText={setBusqueda} placeholder="Buscar productos" placeholderTextColor="#A6A3C2" style={s.input} />
        </View>
      </Encabezado>
      <FlatList
        data={filtrados}
        keyExtractor={(p) => p.id}
        numColumns={2}
        columnWrapperStyle={{ gap: 14 }}
        contentContainerStyle={{ padding: 16, gap: 14, paddingBottom: 40 }}
        refreshControl={
          <RefreshControl
            refreshing={refrescando}
            onRefresh={async () => {
              setRefrescando(true);
              await recargar();
              setRefrescando(false);
            }}
          />
        }
        ListHeaderComponent={error ? <Aviso tipo="error" texto={error} /> : null}
        ListEmptyComponent={cargando ? <Cargando /> : <Vacio emoji="🛍️" titulo="Aún no hay productos" texto="Cuando un vendedor publique, aparecerá aquí." />}
        renderItem={({ item, index }) => (
          <TarjetaProducto producto={item} indice={index} onPress={() => router.push({ pathname: '/producto/[id]', params: { id: item.id } })} />
        )}
      />
    </View>
  );
}

const s = StyleSheet.create({
  buscador: { marginTop: 16, flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: tema.color.superficie, borderRadius: tema.radio.m, paddingHorizontal: 14, minHeight: 48 },
  input: { flex: 1, fontSize: 16, color: tema.color.tinta },
});
